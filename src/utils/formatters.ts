export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return copy;
}

export function mondayOfWeek(date: Date = new Date()): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(d, diff);
}

export function weekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function monthGridDays(year: number, monthIndex: number): Date[] {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const gridStart = mondayOfWeek(firstDay);
  const endDow = lastDay.getDay(); // 0=Sun
  const gridEnd = endDow === 0 ? lastDay : addDays(lastDay, 7 - endDow);

  const days: Date[] = [];
  let cursor = gridStart;
  while (cursor <= gridEnd) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
}

export function formatShortDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

export function formatDurationMinutes(totalMinutes: number): string {
  if (totalMinutes <= 0) return 'No cook';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function formatTimerMillis(millis: number): string {
  const totalSeconds = Math.ceil(Math.max(0, millis) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function formatStepTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0 && mins > 0 && secs > 0) return `${hours}h ${mins}m ${secs}s`;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0 && secs > 0) return `${hours}h ${secs}s`;
  if (hours > 0) return `${hours}h`;
  if (mins > 0 && secs > 0) return `${mins}m ${secs}s`;
  if (mins > 0) return `${mins} min`;
  return `${secs} sec`;
}

export function formatQuantity(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  const whole = Math.floor(value);
  const fraction = value - whole;

  if (whole === 0 && fraction < 0.06) return '< 1/8';

  const fractions: Array<[number, string]> = [
    [0, ''],
    [0.125, '1/8'],
    [0.25, '1/4'],
    [0.333, '1/3'],
    [0.5, '1/2'],
    [0.667, '2/3'],
    [0.75, '3/4'],
    [1.0, 'WHOLE']
  ];

  let closest = fractions[0];
  let bestDiff = Math.abs(fractions[0][0] - fraction);
  for (const candidate of fractions) {
    const diff = Math.abs(candidate[0] - fraction);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = candidate;
    }
  }

  if (bestDiff < 0.055) {
    if (closest[1] === 'WHOLE') return String(whole + 1);
    if (closest[1] === '') return String(whole);
    return whole === 0 ? closest[1] : `${whole} ${closest[1]}`;
  }

  const rounded = Math.round(value * 10) / 10;
  return rounded % 1 === 0 ? String(Math.trunc(rounded)) : String(rounded);
}
