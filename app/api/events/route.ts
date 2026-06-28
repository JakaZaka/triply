import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '../../../lib/supabaseServer'

export async function POST(req: Request) {
  let supabaseServer
  try {
    supabaseServer = createSupabaseServerClient()
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Supabase server configuration error' }, { status: 500 })
  }
  const body = await req.json()
  const { name, start_date, end_date } = body
  if (!name || !start_date || !end_date) return NextResponse.json({ error: 'missing' }, { status: 400 })
  const { data, error } = await supabaseServer.from('events').insert({ name, start_date, end_date }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
