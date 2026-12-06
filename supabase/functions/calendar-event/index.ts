// Printella planner: "Add to iPhone calendar".
// GET ?t=<title>&d=<YYYY-MM-DD work day>&due=<YYYY-MM-DD deadline, optional>&x=<details, optional>&id=<plan id>
// Returns a real .ics file (text/calendar). iPhone Safari opens it and shows "Add to Calendar".
// (Safari blocks data: links, so the page can't make the file by itself.)
// Nothing is saved: the event is built from the link and sent straight back.

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const clip = (s: string | null, n: number) => String(s || '').slice(0, n);
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[;,]/g, (x) => '\\' + x).replace(/\r?\n/g, '\\n');
const ymd = (s: string) => s.replace(/-/g, '');
const next = (s: string) => {
  const d = new Date(s + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
};
// Lines longer than 75 bytes are folded, as the calendar format asks.
const fold = (line: string) => {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    if (enc.encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = ''; }
    cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
};

Deno.serve((req) => {
  const q = new URL(req.url).searchParams;
  const title = clip(q.get('t'), 200).trim();
  const day = clip(q.get('d'), 10);
  const due = clip(q.get('due'), 10);
  const details = clip(q.get('x'), 1500);
  const id = clip(q.get('id'), 60).replace(/[^\w-]/g, '') || 'plan' + Date.now();
  if (!title || !DAY.test(day) || isNaN(Date.parse(day))) {
    return new Response('Missing plan title or day.', { status: 400, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = (uid: string, d: string, summary: string) => [
    'BEGIN:VEVENT', 'UID:' + uid + '@printellatemplate.site', 'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + ymd(d), 'DTEND;VALUE=DATE:' + next(d),
    'SUMMARY:' + esc(summary), ...(details ? ['DESCRIPTION:' + esc(details)] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(summary), 'TRIGGER:-PT15H', 'END:VALARM',
    'END:VEVENT'
  ];
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Printella//Planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    ...ev(id + '-work', day, title),
    ...(DAY.test(due) && !isNaN(Date.parse(due)) && due !== day ? ev(id + '-due', due, '🚩 Deadline: ' + title) : []),
    'END:VCALENDAR'
  ];
  const name = (title.replace(/[^\w -]+/g, '').trim().slice(0, 40) || 'plan') + '.ics';
  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${name}"`,
      'Cache-Control': 'no-store'
    }
  });
});
