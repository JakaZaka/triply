import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '../../../../../lib/supabaseServer'

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  let supabaseServer
  try {
    supabaseServer = createSupabaseServerClient()
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Supabase server configuration error' }, { status: 500 })
  }
  const { id: eventId } = await params
  const ev = await supabaseServer.from('events').select('*').eq('id', eventId).single()
  if (ev.error) return NextResponse.json({ error: ev.error.message }, { status: 404 })
  const event = ev.data
  const participants = await supabaseServer.from('participants').select('*').eq('event_id', eventId)
  if (participants.error) return NextResponse.json({ error: participants.error.message }, { status: 500 })
  const totalParticipants = participants.data?.length || 0
  const participantIds = participants.data?.map((participant) => participant.id) ?? []
  // build date list
  const start = new Date(event.start_date)
  const end = new Date(event.end_date)
  const dates = []
  for (let d = new Date(start); d <= end; d.setDate(d.getDate()+1)) dates.push(new Date(d).toISOString().slice(0,10))
  // count availability per date
  const counts: Record<string, number> = {}
  for (const d of dates) counts[d]=0
  const availableParticipantIdsByDate: Record<string, string[]> = {}
  for (const d of dates) availableParticipantIdsByDate[d] = []

  const daysByParticipant: Record<string, number> = {}
  for (const id of participantIds) daysByParticipant[id] = 0

  if (participantIds.length > 0) {
    const avail = await supabaseServer.from('availability').select('participant_id, date')
      .in('participant_id', participantIds)
      .in('date', dates)
    if (avail.error) return NextResponse.json({ error: avail.error.message }, { status: 500 })

    for (const r of avail.data) {
      counts[r.date] = (counts[r.date]||0)+1
      daysByParticipant[r.participant_id] = (daysByParticipant[r.participant_id] || 0)+1
      availableParticipantIdsByDate[r.date] = [
        ...(availableParticipantIdsByDate[r.date] || []),
        r.participant_id,
      ]
    }
  }

  const participantsWithAvailability = participants.data?.map((participant) => ({
    ...participant,
    daysAvailable: daysByParticipant[participant.id] || 0,
  })) ?? []

  // find max and best consecutive range
  let max = 0
  for (const k of Object.keys(counts)) max = Math.max(max, counts[k])
  let bestRange: { start: string; end: string; count: number } | null = null
  let i=0
  while (i<dates.length){
    if (counts[dates[i]]===max){
      let j=i
      while (j+1<dates.length && new Date(dates[j+1]).getTime()===new Date(dates[j]).getTime()+24*3600*1000 && counts[dates[j+1]]===max) j++
      if (!bestRange || (new Date(dates[j]).getTime() - new Date(dates[i]).getTime() > new Date(bestRange.end).getTime() - new Date(bestRange.start).getTime())) bestRange = { start: dates[i], end: dates[j], count: max }
      i=j+1
    } else i++
  }
  const topDates = dates
    .map((date) => ({ date, count: counts[date], percent: totalParticipants ? Math.round((counts[date] / totalParticipants) * 100) : 0 }))
    .sort((a, b) => b.count - a.count || a.date.localeCompare(b.date))
    .slice(0, 5)

  return NextResponse.json({
    eventName: event.name,
    participants: participantsWithAvailability,
    counts,
    totalParticipants,
    start_date: event.start_date,
    end_date: event.end_date,
    bestRange,
    topDates,
    availableParticipantIdsByDate,
  })
}
