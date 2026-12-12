// Shared by client forms and server route handlers so both enforce identical rules.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const NAME_RE = /^[\p{L}][\p{L}' .-]*$/u

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function validateName(value: string, label: string) {
  const v = value.trim()
  if (!v) return `${label} is required.`
  if (v.length < 2) return `${label} must be at least 2 characters.`
  if (v.length > 50) return `${label} must be 50 characters or fewer.`
  if (!NAME_RE.test(v)) return `${label} can only contain letters, spaces, hyphens, and apostrophes.`
  return null
}

export function validateEmail(value: string) {
  const v = value.trim()
  if (!v) return 'Email address is required.'
  if (v.length > 254 || !EMAIL_RE.test(v)) return 'Enter a valid email address, like name@example.com.'
  return null
}

export const PASSWORD_MAX_LENGTH = 128

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 10 characters', test: (p: string) => p.length >= 10 },
  { id: 'upper', label: 'An uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'A lowercase letter', test: (p: string) => /[a-z]/.test(p) },
  { id: 'number', label: 'A number', test: (p: string) => /\d/.test(p) },
  { id: 'symbol', label: 'A symbol', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const

export function validatePassword(password: string, context: { email?: string; firstName?: string } = {}) {
  if (!password) return 'Create a password.'
  if (password.length > PASSWORD_MAX_LENGTH) return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`
  const failing = PASSWORD_RULES.filter((r) => !r.test(password))
  if (failing.length) return `Password needs: ${failing.map((r) => r.label.toLowerCase()).join(', ')}.`
  const lower = password.toLowerCase()
  const local = normalizeEmail(context.email ?? '').split('@')[0]
  if (local.length >= 3 && lower.includes(local)) return "Password shouldn't contain your email name."
  const first = (context.firstName ?? '').trim().toLowerCase()
  if (first.length >= 3 && lower.includes(first)) return "Password shouldn't contain your first name."
  return null
}

export function validateConfirmPassword(password: string, confirm: string) {
  if (!confirm) return 'Re-enter your password.'
  if (confirm !== password) return 'Passwords do not match.'
  return null
}

export function passwordScore(password: string) {
  return PASSWORD_RULES.filter((r) => r.test(password)).length + (password.length >= 14 ? 1 : 0)
}

export const VERIFICATION_CODE_LENGTH = 6

export function validateVerificationCode(code: string) {
  if (!code) return 'Enter the 6-digit code from your email.'
  if (!new RegExp(`^\\d{${VERIFICATION_CODE_LENGTH}}$`).test(code)) return 'The code is 6 digits, numbers only.'
  return null
}

export const PROFILE_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const PROFILE_PHOTO_EXTENSIONS: Record<(typeof PROFILE_PHOTO_TYPES)[number], string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}
export const PROFILE_PHOTO_MAX_BYTES = 5 * 1024 * 1024
export const PROFILE_PHOTO_MIN_BYTES = 1024

export function validateProfilePhoto(file: { type: string; size: number } | null) {
  if (!file) return null
  if (!(PROFILE_PHOTO_TYPES as readonly string[]).includes(file.type)) return 'Choose a JPG, JPEG, PNG, or WebP image.'
  if (file.size > PROFILE_PHOTO_MAX_BYTES) return 'Your photo must be 5 MB or smaller.'
  if (file.size < PROFILE_PHOTO_MIN_BYTES) return 'That file is too small to be a photo. Try another image.'
  return null
}

/** Server-side magic-byte check so a renamed file cannot pose as an image. */
export function detectImageType(bytes: Uint8Array): (typeof PROFILE_PHOTO_TYPES)[number] | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return 'image/png'
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.slice(start, end))
  if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp'
  return null
}
