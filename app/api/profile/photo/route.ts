import { randomUUID } from 'node:crypto'
import { json, notConfigured } from '@/lib/api'
import { PROFILE_PHOTO_BUCKET } from '@/lib/config'
import { createClient } from '@/lib/supabase/server'
import { PROFILE_PHOTO_EXTENSIONS, PROFILE_PHOTO_MAX_BYTES, detectImageType, validateProfilePhoto } from '@/lib/validation'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (Number(request.headers.get('content-length') ?? 0) > PROFILE_PHOTO_MAX_BYTES + 16 * 1024) {
    return json({ ok: false, message: 'Your photo must be 5 MB or smaller.' }, 413)
  }

  const supabase = await createClient()
  if (!supabase) return notConfigured()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return json({ ok: false, message: 'Your session has ended. Please sign in again.' }, 401)

  const form = await request.formData().catch(() => null)
  const file = form?.get('photo')
  if (!(file instanceof File) || file.size === 0) return json({ ok: false, message: 'Choose a photo to upload.' }, 400)

  const problem = validateProfilePhoto(file)
  if (problem) return json({ ok: false, message: problem }, 422)

  const bytes = new Uint8Array(await file.arrayBuffer())
  const contentType = detectImageType(bytes)
  if (!contentType) return json({ ok: false, message: 'That file isn’t a valid JPG, PNG, or WebP image.' }, 422)

  const { data: current } = await supabase.from('customers').select('photo_path').eq('id', user.id).maybeSingle()
  const path = `${user.id}/${randomUUID()}.${PROFILE_PHOTO_EXTENSIONS[contentType]}`

  const { error: uploadError } = await supabase.storage
    .from(PROFILE_PHOTO_BUCKET)
    .upload(path, bytes, { contentType, upsert: false })
  if (uploadError) {
    console.error('[profile/photo] Upload failed:', uploadError.message)
    return json({ ok: false, message: 'We couldn’t upload your photo. Please try again.' }, 500)
  }

  const { error: updateError } = await supabase
    .from('customers')
    .update({ photo_path: path, updated_at: new Date().toISOString() })
    .eq('id', user.id)
  if (updateError) {
    await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([path])
    console.error('[profile/photo] Profile update failed:', updateError.message)
    return json({ ok: false, message: 'We couldn’t save your photo. Please try again.' }, 500)
  }

  const previous = current?.photo_path as string | null | undefined
  if (previous && previous.startsWith(`${user.id}/`)) {
    await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([previous])
  }
  return json({ ok: true })
}
