import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_PATH = path.join(ROOT, 'agenda-eventos.json');
const OUTPUT_PATH = path.join(ROOT, 'agenda-gonexus.ics');

function fromISO(iso) {
  return new Date(`${iso}T12:00:00Z`);
}

function toISO(d) {
  return d.toISOString().slice(0, 10);
}

function nextDay(iso) {
  const d = fromISO(iso);
  d.setUTCDate(d.getUTCDate() + 1);
  return toISO(d);
}

function monthsBetween(minMonth, maxMonth) {
  const out = [];
  let [y, m] = minMonth.split('-').map(Number);
  const [ey, em] = maxMonth.split('-').map(Number);
  while (y < ey || (y === ey && m <= em)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

function expandRoutines(rules, month) {
  const result = [];
  const [y, m] = month.split('-').map(Number);
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  for (let day = 1; day <= total; day += 1) {
    const iso = `${month}-${String(day).padStart(2, '0')}`;
    const wd = fromISO(iso).getUTCDay();
    for (const r of rules) {
      if (Number(r.weekday) !== wd) continue;
      if (Array.isArray(r.skip_dates) && r.skip_dates.includes(iso)) continue;
      const topic = r.topics && r.topics[iso];
      const meetups = (topic && Array.isArray(topic.meetups)) ? topic.meetups : [];
      result.push({
        id: `${r.id}-${iso}`,
        title: topic && topic.theme ? `${r.title}: ${topic.theme}` : r.title,
        kind: r.kind,
        start: iso,
        end: iso,
        from: r.game_from || null,
        to: r.game_to || null,
        game_time_label: r.game_time_label || null,
        location: r.location || null,
        meetups,
        description: [
          r.description || 'Rotina semanal da comunidade.',
          topic && topic.bonus ? `Bônus: ${topic.bonus}` : ''
        ].filter(Boolean).join(' | '),
        source: (topic && topic.source) || null
      });
    }
  }
  return result;
}

function icsEscape(s) {
  return String(s || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/[,;]/g, c => `\\${c}`);
}

function foldLine(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const parts = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch, 'utf8');
    if (currentBytes + b > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + b;
    } else {
      current += ch;
      currentBytes += b;
    }
  }
  if (current) parts.push(current);
  return parts.join('\r\n');
}

function buildFeed() {
  const doc = JSON.parse(fs.readFileSync(SOURCE_PATH, 'utf8'));
  const tz = doc.timezone || 'America/Fortaleza';
  const singleEvents = Array.isArray(doc.events)
    ? doc.events.filter(e => e && e.id && e.start && e.end && e.kind)
    : [];
  const seasonDates = Array.isArray(doc.season_dates)
    ? doc.season_dates.filter(e => e && e.id && e.start && e.end && e.kind)
    : [];
  const weeklyRoutines = Array.isArray(doc.weekly_routines) ? doc.weekly_routines : [];

  const nonDupSeason = seasonDates
    .filter(e => !singleEvents.some(ex => ex.start === e.start && ex.end === e.end && ex.kind === e.kind))
    .map(e => ({
      ...e,
      description: e.description || e.note || 'Data anunciada para a Temporada; detalhes a confirmar.',
      game_time_label: e.game_time_label || 'Horário e detalhes a confirmar'
    }));

  const monthCandidates = [
    ...singleEvents.flatMap(e => [e.start.slice(0, 7), e.end.slice(0, 7)]),
    ...nonDupSeason.flatMap(e => [e.start.slice(0, 7), e.end.slice(0, 7)])
  ].sort();

  const minMonth = monthCandidates[0] || doc.month || '2026-11';
  const maxMonth = monthCandidates[monthCandidates.length - 1] || minMonth;
  const expandedRoutines = monthsBetween(minMonth, maxMonth).flatMap(m => expandRoutines(weeklyRoutines, m));

  const allEvents = [...singleEvents, ...nonDupSeason, ...expandedRoutines]
    .sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));

  const stamp = new Date(`${doc.updated_at || '2026-12-01'}T12:00:00Z`)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GO Nexus//Agenda GO 3.0//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:GO Nexus - Agenda Pokémon GO',
    `X-WR-TIMEZONE:${tz}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
    'X-PUBLISHED-TTL:PT6H',
    'BEGIN:VTIMEZONE',
    `TZID:${tz}`,
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:-0300',
    'TZOFFSETTO:-0300',
    'TZNAME:-03',
    'END:STANDARD',
    'END:VTIMEZONE'
  ];

  for (const e of allEvents) {
    const descParts = [];
    if (e.game_time_label) {
      descParts.push(`Horário: ${e.game_time_label}`);
    } else if (e.from && e.to) {
      if (e.start !== e.end && e.from === e.to) {
        descParts.push(`Horário no jogo: de ${e.start.slice(8, 10)}/${e.start.slice(5, 7)} (${e.from}) até ${e.end.slice(8, 10)}/${e.end.slice(5, 7)} (${e.to})`);
      } else {
        descParts.push(`Horário no jogo: ${e.from}–${e.to}`);
      }
    }
    if (e.description) descParts.push(e.description);
    if (Array.isArray(e.meetups) && e.meetups.length) {
      const checkins = e.meetups.map(m => `Check-in Campfire: ${m.from || 'a conferir'}${m.location_short || m.location ? ` (${m.location_short || m.location})` : ''}`).join(' | ');
      descParts.push(checkins);
    }
    if (e.campfire) descParts.push(`Campfire: ${e.campfire}`);
    if (e.source) descParts.push(`Fonte: ${e.source}`);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${e.id}@gonexus`);
    lines.push(`DTSTAMP:${stamp}`);
    lines.push(foldLine(`SUMMARY:${icsEscape(e.title)}`));
    lines.push(foldLine(`DESCRIPTION:${icsEscape(descParts.join(' | '))}`));
    if (e.location) lines.push(foldLine(`LOCATION:${icsEscape(e.location)}`));
    if (e.from && e.to) {
      lines.push(`DTSTART;TZID=${tz}:${e.start.replace(/-/g, '')}T${e.from.replace(':', '')}00`);
      lines.push(`DTEND;TZID=${tz}:${e.end.replace(/-/g, '')}T${e.to.replace(':', '')}00`);
    } else {
      lines.push(`DTSTART;VALUE=DATE:${e.start.replace(/-/g, '')}`);
      lines.push(`DTEND;VALUE=DATE:${nextDay(e.end).replace(/-/g, '')}`);
    }
    const url = e.campfire || e.source;
    if (url) lines.push(foldLine(`URL:${url}`));
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR', '');
  fs.writeFileSync(OUTPUT_PATH, lines.join('\r\n'), 'utf8');
  console.log(`Generated ${OUTPUT_PATH} with ${allEvents.length} VEVENT entries (${minMonth}..${maxMonth}).`);
}

buildFeed();
