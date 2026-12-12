import { NextResponse } from 'next/server'

export const NOT_CONFIGURED_MESSAGE =
  'Online banking is not connected to its authentication service yet, so this action could not be completed.'

export function json<T>(body: T, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

export function notConfigured() {
  return json({ ok: false, code: 'not_configured', message: NOT_CONFIGURED_MESSAGE }, 503)
}

/** Only allow same-site relative redirect targets such as "/dashboard". */
export function safeNextPath(value: string | null | undefined, fallback = '/dashboard') {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback
  return value
}
