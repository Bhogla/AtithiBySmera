import { readUtm } from './utm';

/**
 * POST a lead to the Google Apps Script web app. If NEXT_PUBLIC_LEAD_ENDPOINT
 * is not set, we log to the console instead so dev work doesn't require a sheet.
 * The script ignores the CORS response (we send without expecting a parsable body).
 */
export type LeadPayload = {
  source: 'enquiry' | 'quote' | 'catalogue' | 'contact';
  name: string;
  phone: string;
  email?: string;
  propertyType?: string;
  message?: string;
  rooms?: number;
  categories?: string[];
  page?: string;
};

export async function sendLead(payload: LeadPayload): Promise<void> {
  const endpoint = process.env.NEXT_PUBLIC_LEAD_ENDPOINT;
  const body = {
    ...payload,
    utm: readUtm(),
    page: typeof window !== 'undefined' ? window.location.pathname : payload.page,
    at: new Date().toISOString(),
  };
  if (!endpoint) {
    // eslint-disable-next-line no-console
    console.info('[lead] NEXT_PUBLIC_LEAD_ENDPOINT not set, logging only:', body);
    return;
  }
  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' }, // Apps Script accepts text/plain cleanly
      body: JSON.stringify(body),
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[lead] POST failed, keeping the thank-you state anyway:', err);
  }
}
