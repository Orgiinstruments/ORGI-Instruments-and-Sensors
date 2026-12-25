export default function StatusTimeline({ entries }) {
  return <section className="space-y-3 rounded-lg border border-current/20 p-4">
    <h3 className="font-semibold">Status timeline</h3>
    {entries.length ? <ol className="space-y-3 border-l border-current/25 pl-4">
      {entries.map(e => <li key={e.id}>
        <p className="text-xs opacity-70">{e.createdAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        <p className="font-medium">{e.action.replaceAll('_', ' ')}</p>
        {e.details && <p className="text-sm whitespace-pre-wrap opacity-80">{e.details}</p>}
      </li>)}
    </ol> : <p className="text-sm opacity-70">No recorded changes yet.</p>}
  </section>;
}
