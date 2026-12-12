import { json } from '@/lib/api'
import { setChallenge } from '@/lib/auth-challenge'
import { clientIp } from '@/lib/auth-server'
import { ServerConfigError } from '@/lib/env'
import { findAuthUserByEmail, issueOtp } from '@/lib/otp-server'
import type { RegistrationField, RegistrationResponse } from '@/lib/registration'
import { createAdminClient } from '@/lib/supabase/admin'
import {
  PROFILE_PHOTO_MAX_BYTES,
  detectImageType,
  normalizeEmail,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validateProfilePhoto,
} from '@/lib/validation'

export const runtime = 'nodejs'

const MAX_BODY_BYTES = PROFILE_PHOTO_MAX_BYTES + 64 * 1024

function reply(body: RegistrationResponse, status: number) {
  return json(body, status)
}

function text(form: FormData, key: string, max = 256) {
  const value = form.get(key)
  return typeof value === 'string' ? value.slice(0, max) : ''
}

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return reply({ ok: false, code: 'too_large', message: 'Your upload is too large. Photos must be 5 MB or smaller.' }, 413)
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return reply({ ok: false, code: 'validation', message: 'We could not read your registration. Please try again.' }, 400)
  }

  const input = {
    firstName: text(form, 'firstName').trim(),
    lastName: text(form, 'lastName').trim(),
    email: normalizeEmail(text(form, 'email', 254)),
    password: text(form, 'password', 200),
    confirm: text(form, 'confirm', 200),
  }
  const photoEntry = form.get('photo')
  const photoFile = photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null

  const errors: Partial<Record<RegistrationField, string | null>> = {
    firstName: validateName(input.firstName, 'First name'),
    lastName: validateName(input.lastName, 'Last name'),
    email: validateEmail(input.email),
    password: validatePassword(input.password, { email: input.email, firstName: input.firstName }),
    confirm: validateConfirmPassword(input.password, input.confirm),
    photo: validateProfilePhoto(photoFile),
  }

  if (photoFile && !errors.photo && !detectImageType(new Uint8Array(await photoFile.arrayBuffer()))) {
    errors.photo = 'That file isn’t a valid JPG, PNG, or WebP image.'
  }

  const fieldErrors = Object.fromEntries(Object.entries(errors).filter(([, v]) => Boolean(v))) as Partial<
    Record<RegistrationField, string>
  >
  if (Object.keys(fieldErrors).length > 0) {
    return reply({ ok: false, code: 'validation', message: 'Please correct the highlighted fields.', fieldErrors }, 422)
  }

  try {
    const admin = createAdminClient()
    const existing = await findAuthUserByEmail(input.email)

    // A verified account already exists: respond exactly as for a new sign-up so the
    // form never reveals who is registered. No email is sent and no code will verify.
    if (existing?.confirmed) {
      await setChallenge({ purpose: 'signup', email: input.email, userId: null, otpId: null, remember: false })
      return reply({ ok: true, status: 'verify_email' }, 201)
    }

    // An unverified account is replaced so the password that gets verified is always
    // the one chosen in this browser; the previous attempt's codes stop working.
    if (existing) {
      const { error } = await admin.auth.admin.deleteUser(existing.id)
      if (error) {
        console.error('[register] Could not replace unverified user:', error.code, error.status)
        return reply({ ok: false, code: 'server', message: 'We could not create your account. Please try again.' }, 500)
      }
    }

    const { data, error } = await admin.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: false,
      // The on_auth_user_created trigger in supabase/setup.sql reads these to create the
      // customers row and two $0.00 demonstration accounts.
      user_metadata: { first_name: input.firstName, last_name: input.lastName },
    })

    if (error || !data.user) {
      if (error?.code === 'email_exists' || error?.code === 'user_already_exists') {
        await setChallenge({ purpose: 'signup', email: input.email, userId: null, otpId: null, remember: false })
        return reply({ ok: true, status: 'verify_email' }, 201)
      }
      if (error?.code === 'weak_password') {
        return reply(
          { ok: false, code: 'validation', message: 'Please choose a stronger password.', fieldErrors: { password: error.message } },
          422,
        )
      }
      console.error('[register] createUser failed:', error?.code, error?.status)
      return reply({ ok: false, code: 'server', message: 'We could not create your account. Please try again.' }, 500)
    }

    const result = await issueOtp({
      email: input.email,
      purpose: 'signup',
      userId: data.user.id,
      userName: input.firstName,
      ip: clientIp(request),
    })
    if (result.status !== 'sent') {
      const message =
        result.status === 'email_failed'
          ? 'Your account was created, but we couldn’t send the verification email. Please try again in a moment.'
          : 'Too many codes have been requested for this email. Please wait a while and try again.'
      return reply(
        { ok: false, code: result.status === 'email_failed' ? 'email_failed' : 'rate_limited', message },
        result.status === 'email_failed' ? 502 : 429,
      )
    }

    await setChallenge({ purpose: 'signup', email: input.email, userId: data.user.id, otpId: result.otpId, remember: false })
    // The photo was validated above; the browser uploads it through /api/profile/photo once the
    // emailed code is verified, because storage RLS requires a signed-in session.
    return reply({ ok: true, status: 'verify_email' }, 201)
  } catch (error) {
    if (error instanceof ServerConfigError) {
      return reply({ ok: false, code: 'not_configured', message: 'Email verification isn’t configured on this server yet.' }, 503)
    }
    console.error('[register] Unexpected error:', error instanceof Error ? error.message : 'unknown')
    return reply({ ok: false, code: 'server', message: 'We could not create your account. Please try again.' }, 500)
  }
}
