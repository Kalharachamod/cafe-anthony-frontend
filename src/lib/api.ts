// ---------------------------------------------------------------
//  Backend calls. Set VITE_API_URL (e.g. https://api.cafeanthony.com.au)
//  once the backend is running. Until then the quote form offers to
//  send the request through the visitor's email app instead.
// ---------------------------------------------------------------
import type { Quote } from './quote';
import type { Line } from './quote';

// "same-origin": the backend is behind this website's own address (phone testing through a tunnel)
const API_SETTING = import.meta.env.VITE_API_URL ?? '';
const API = API_SETTING === 'same-origin' ? '' : API_SETTING.replace(/\/$/, '');

export const apiConnected = !!API_SETTING;

export class NotConnectedError extends Error {
  constructor() {
    super('Online quote requests are not switched on yet.');
  }
}

/** The server refused the request; messages are keyed by question (or "_form" / "files"). */
export class QuoteRejectedError extends Error {
  constructor(public errors: Record<string, string>) {
    super('The quote request needs changes.');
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
  if (!res.ok) {
    // 4xx { errors: { field: message } }: the server's checks found something to fix (8.7, 12.6)
    const data = await res.json().catch(() => null);
    if (data?.errors && typeof data.errors === 'object') throw new QuoteRejectedError(data.errors);
    throw new Error(`Server responded ${res.status}`);
  }
  return (await res.json()) as { reference: string };
}

/** Saves a push subscription so the cafe can send enquiry updates and announcements (11.10). */
export async function savePushSubscription(sub: PushSubscription, reference?: string) {
  if (!API) throw new NotConnectedError();
  // with a reference (e.g. CAT-2026-0042) the customer also hears when that request's status changes
  const body = JSON.stringify(reference ? { ...sub.toJSON(), reference } : sub);
  const res = await fetch(`${API}/api/push/subscribe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
}

/**
 * Sends a Contact Us message. The cafe gets it by email (Reply goes to the visitor)
 * and the visitor gets a confirmation at the email address they typed.
 */
export async function sendMessage(msg: { name: string; email: string; subject: string; message: string; website: string; startedAt: number }) {
  if (!API) throw new NotConnectedError();
  const res = await fetch(`${API}/api/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(msg) });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    if (data?.errors && typeof data.errors === 'object') throw new QuoteRejectedError(data.errors);
    throw new Error(`Server responded ${res.status}`);
  }
}
