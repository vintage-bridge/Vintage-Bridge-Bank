import 'server-only'
import emailjs, { EmailJSResponseStatus } from '@emailjs/nodejs'
import { getServerEnv } from '@/lib/env'

export class EmailServiceError extends Error {
  constructor(public status: number) {
    super(`EmailJS send failed (${status || 'network'})`)
  }
}

export interface VerificationEmail {
  toEmail: string
  userName: string
  verificationCode: string
  expirationMinutes: number
}

/**
 * Sends a verification code through EmailJS from the server, authenticated with the
 * private key. Throws EmailServiceError when EmailJS does not accept the message.
 */
export async function sendVerificationEmail(email: VerificationEmail) {
  const { emailJs } = getServerEnv()
  try {
    const result = await emailjs.send(
      emailJs.serviceId,
      emailJs.templateId,
      {
        to_email: email.toEmail,
        user_name: email.userName,
        verification_code: email.verificationCode,
        expiration_minutes: String(email.expirationMinutes),
      },
      { publicKey: emailJs.publicKey, privateKey: emailJs.privateKey },
    )
    if (result.status !== 200) throw new EmailServiceError(result.status)
  } catch (error) {
    if (error instanceof EmailServiceError) throw error
    const status = error instanceof EmailJSResponseStatus ? error.status : 0
    // Log the status and EmailJS's short reason only; never the template params.
    const reason = error instanceof EmailJSResponseStatus ? error.text.slice(0, 200) : 'network error'
    console.error('[email] EmailJS rejected the message:', status, reason)
    throw new EmailServiceError(status)
  }
}
