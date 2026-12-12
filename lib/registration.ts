export type RegistrationField = 'firstName' | 'lastName' | 'email' | 'password' | 'confirm' | 'photo'

export type RegistrationErrorCode =
  | 'validation'
  | 'not_configured'
  | 'too_large'
  | 'rate_limited'
  | 'email_failed'
  | 'server'

export type RegistrationResponse =
  | {
      ok: true
      /** A 6-digit code was emailed through EmailJS and must be verified next. */
      status: 'verify_email'
    }
  | {
      ok: false
      code: RegistrationErrorCode
      message: string
      fieldErrors?: Partial<Record<RegistrationField, string>>
    }
