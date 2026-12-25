export default function ReportFiles({ photos }) {
  if (!Array.isArray(photos)) return null;
  return photos.filter(p => typeof p === 'string' && (p.startsWith('https://') || p.startsWith('http://') || p.startsWith('data:image/') || p.startsWith('data:application/'))).map((p, i) => <p key={i}>
    {p.startsWith('data:') ? <a href={p} download={'attachment-' + (i + 1) + (p.startsWith('data:image/png') ? '.png' : p.startsWith('data:image/jpeg') ? '.jpg' : p.startsWith('data:image/webp') ? '.webp' : p.startsWith('data:application/pdf') ? '.pdf' : p.startsWith('data:application/msword') ? '.doc' : '.docx')} className="underline">Download attachment {i + 1}</a> :
      <a href={p} className="underline" target="_blank" rel="noreferrer">Attachment link {i + 1}</a>}
  </p>);
}
