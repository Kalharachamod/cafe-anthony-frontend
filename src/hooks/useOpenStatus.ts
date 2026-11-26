import { useEffect, useState } from 'react';
import { CLOSURES, HOURS, DAY_NAMES } from '../data/site';

/** Adelaide date as YYYY-MM-DD, `offset` days from today. */
export function adelaideDate(offset = 0) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Adelaide' }).format(new Date(Date.now() + offset * 86_400_000));
}
const closedOn = (offset: number) => CLOSURES.find((c) => c.date === adelaideDate(offset));

/** Current day/hour in Adelaide, regardless of where the visitor is. */
export function adelaideNow() {
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Adelaide',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0';
  const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hour = Number(get('hour')) % 24;
  return { day: dayMap[get('weekday')] ?? new Date().getDay(), time: hour + Number(get('minute')) / 60 };
}

/** 11 -> "11 AM", 14.5 -> "2:30 PM" (half hours come from the admin as 14.5) */
export const fmtHour = (h: number) => {
  const hh = Math.floor(h);
  const mins = Math.round((h - hh) * 60);
  const suffix = hh % 24 >= 12 ? 'PM' : 'AM';
  const v = hh % 12 === 0 ? 12 : hh % 12;
  return mins ? `${v}:${String(mins).padStart(2, '0')} ${suffix}` : `${v} ${suffix}`;
};

export type OpenStatus = { open: boolean; label: string; day: number };

function compute(): OpenStatus {
  const { day, time } = adelaideNow();
  const holiday = closedOn(0);
  const today = holiday ? null : HOURS[day];
  if (holiday) {
    for (let i = 1; i <= 14; i++) {
      const h = HOURS[(day + i) % 7];
      if (h && !closedOn(i)) return { open: false, day, label: `Closed today${holiday.reason ? ` · ${holiday.reason}` : ''} · opens ${i === 1 ? 'tomorrow' : DAY_NAMES[(day + i) % 7]} ${fmtHour(h.open)}` };
    }
    return { open: false, day, label: 'Closed today' };
  }
  if (today && time >= today.open && time < today.close) {
    const left = today.close - time;
    return { open: true, day, label: left <= 1 ? `Closing soon · ${fmtHour(today.close)}` : `Open now · until ${fmtHour(today.close)}` };
  }
  if (today && time < today.open) {
    return { open: false, day, label: `Opens today ${fmtHour(today.open)}` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = closedOn(i) ? null : HOURS[d];
    if (h) return { open: false, day, label: `Opens ${i === 1 ? 'tomorrow' : DAY_NAMES[d]} ${fmtHour(h.open)}` };
  }
  return { open: false, day, label: 'Closed' };
}

export function useOpenStatus() {
  const [status, setStatus] = useState(compute);
  useEffect(() => {
    const id = window.setInterval(() => setStatus(compute()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}
