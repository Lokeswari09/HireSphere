export function escapeIcs(value = '') {
  return String(value)
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\r\n', '\\n')
    .replaceAll('\n', '\\n');
}

export function formatIcsDate(iso) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function toIcs(events) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HireSphere//Interview Calendar//EN'];
  for (const event of events) {
    const end = new Date(Date.parse(event.scheduledAt) + event.durationMinutes * 60000).toISOString();
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeIcs(event.id)}@hiresphere`,
      `DTSTAMP:${formatIcsDate(event.createdAt)}`,
      `DTSTART:${formatIcsDate(event.scheduledAt)}`,
      `DTEND:${formatIcsDate(end)}`,
      `SUMMARY:${escapeIcs(event.summary ?? 'HireSphere Interview')}`,
      `LOCATION:${escapeIcs(event.location ?? '')}`,
      `STATUS:${event.status === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
