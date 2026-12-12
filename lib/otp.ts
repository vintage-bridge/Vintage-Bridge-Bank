export const OTP_PURPOSES = ['signup', 'login', 'recovery'] as const
export type OtpPurpose = (typeof OTP_PURPOSES)[number]

export function isOtpPurpose(value: unknown): value is OtpPurpose {
  return typeof value === 'string' && (OTP_PURPOSES as readonly string[]).includes(value)
}

export const OTP_TTL_MINUTES = 10
export const OTP_MAX_ATTEMPTS = 5
export const OTP_RESEND_COOLDOWN_SECONDS = 60
