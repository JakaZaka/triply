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
  const { eventId, name, dates } = body
  if (!eventId || !name || !dates || !Array.isArray(dates)) return NextResponse.json({ error: 'missing' }, { status: 400 })
  // upsert participant by event and name (case-insensitive)
  const up = await supabaseServer.from('participants').select('*').eq('event_id', eventId).ilike('name', name).limit(1)
  let participant
  if (up.data && up.data.length>0) participant = up.data[0]
  else {
    const ins = await supabaseServer.from('participants').insert({ event_id: eventId, name }).select().single()
    if (ins.error) return NextResponse.json({ error: ins.error.message }, { status: 500 })
    participant = ins.data
  }
  // delete old availability
  await supabaseServer.from('availability').delete().eq('participant_id', participant.id)
  // insert new availability rows
  const rows = dates.map((d: string) => ({ participant_id: participant.id, date: d }))
  const ins = await supabaseServer.from('availability').insert(rows)
  if (ins.error) return NextResponse.json({ error: ins.error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
