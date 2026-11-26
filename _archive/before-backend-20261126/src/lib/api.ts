// ---------------------------------------------------------------
//  Backend calls. Set VITE_API_URL (e.g. https://api.cafeanthony.com.au)
//  once the backend is running. Until then the quote form offers to
//  send the request through the visitor's email app instead.
// ---------------------------------------------------------------
import type { Quote } from './quote';
import type { Line } from './quote';

const API = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const apiConnected = !!API;

export class NotConnectedError extends Error {
  constructor() {
    super('Online quote requests are not switched on yet.');
  }
}

/** Sends a quote request. Resolves with the reference number, e.g. CAT-2026-0042. */
export async function submitQuote(answers: Partial<Quote>, estimate: { lines: Line[]; total: number | null }, files: File[], startedAt: number) {
  if (!API) throw new NotConnectedError();
  const body = new FormData();
  body.set('answers', JSON.stringify(answers));
  body.set('estimate', JSON.stringify(estimate));
  body.set('startedAt', String(startedAt));
  files.forEach((f) => body.append('files', f));
  const res = await fetch(`${API}/api/enquiries`, { method: 'POST', body });
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
  return (await res.json()) as { reference: string };
}

/** Saves a push subscription so the cafe can send enquiry updates and announcements (11.10). */
export async function savePushSubscription(sub: PushSubscription) {
  if (!API) throw new NotConnectedError();
  const res = await fetch(`${API}/api/push/subscribe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sub) });
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
}
