import { NextResponse } from 'next/server'
import { json, notConfigured } from '@/lib/api'
import { createClient } from '@/lib/supabase/server'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  if (!supabase) return notConfigured()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return json({ ok: false, message: 'Please sign in to download statements.' }, 401)

  // RLS returns the row only when the statement belongs to the signed-in customer.
  const { data, error } = await supabase.from('statements').select('file_path').eq('id', id).maybeSingle()
  if (error || !data?.file_path) return json({ ok: false, message: 'Statement not found.' }, 404)

  const { data: signed, error: signError } = await supabase.storage
    .from('statements')
    .createSignedUrl(data.file_path as string, 60, { download: true })
  if (signError || !signed) {
    console.error('[statements] Could not sign download URL:', signError?.message)
    return json({ ok: false, message: 'This statement is unavailable right now.' }, 500)
  }
  return NextResponse.redirect(signed.signedUrl)
}
