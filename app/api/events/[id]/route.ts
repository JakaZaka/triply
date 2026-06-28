import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '../../../../lib/supabaseServer'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let supabaseServer
  try {
    supabaseServer = createSupabaseServerClient()
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Supabase server configuration error' }, { status: 500 })
  }
  const { id } = await params
  const { data, error } = await supabaseServer.from('events').select('*').eq('id', id).single()
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json(data)
}
