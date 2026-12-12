'use client'

import useSWR from 'swr'
import { SESSION_ENDPOINT, type SessionResponse } from '@/lib/auth'

async function fetchSession(url: string): Promise<SessionResponse> {
  const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store' })
  if (!res.ok) throw new Error('Could not load session')
  return res.json()
}

export function useSession() {
  const { data, error } = useSWR(SESSION_ENDPOINT, fetchSession, { revalidateOnFocus: true })
  if (!data && !error) return { ready: false, configured: true, account: null } as const
  return { ready: true, configured: data?.configured ?? true, account: data?.account ?? null } as const
}
