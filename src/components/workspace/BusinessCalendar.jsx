import Link from 'next/link';

export default function BusinessCalendar({ range, events, base, team = false }) {
  const byDay = new Map();
  for (const event of events) byDay.set(event.day, [...(byDay.get(event.day) || []), event]);
  return <section className="space-y-4">
    <div className="flex items-center justify-between gap-3">
      <Link href={`${base}?month=${range.previous}`} className="underline">Previous month</Link>
      <h3 className="font-semibold">{new Date(range.month + '-01T12:00:00Z').toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h3>
      <Link href={`${base}?month=${range.next}`} className="underline">Next month</Link>
    </div>
    <div className="grid grid-cols-1 gap-2 md:grid-cols-7">
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d} className="hidden md:block text-xs font-semibold">{d}</div>)}
      {Array.from({ length: range.offset }, (_, i) => <div key={'empty-' + i} className="hidden md:block" />)}
      {range.days.map(day => <div key={day} className="min-h-16 rounded border border-current/20 p-2 space-y-1">
        <p className="text-xs font-semibold">{day}</p>
        {(byDay.get(day) || []).map(e => <Link key={e.id} href={e.href} className="block rounded bg-blue-500/10 p-2 text-xs hover:bg-blue-500/20">
          <span className="font-semibold">{e.kind} · {e.title}</span><br />{e.subtitle}{team && e.owner && <><br />{e.owner}</>}{e.priority && <><br />{e.priority}</>}
        </Link>)}
      </div>)}
    </div>
  </section>;
}
