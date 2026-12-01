import { countries } from './CountryCodeSelector';

export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

/**
 * Version of the privacy notice shown beside the forms (see pages/Privacy.tsx).
 * It is sent with every submission so each enquiry records which notice the
 * person saw. Change it whenever the notice or the privacy policy changes.
 */
export const PRIVACY_NOTICE_VERSION = '2026-11-29';

export const RETENTION = {
  enquiries: '12 months',
  applications: '6 months',
} as const;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function dialCode(iso: string): string {
  return countries.find((c) => c.iso === iso)?.code ?? '';
}

/** Returns an error message, or null when the number looks valid for the chosen country. */
export function phoneError(digits: string, iso: string): string | null {
  if (!digits) return 'Phone number is required.';
  if (iso === 'IN') {
    return /^[6-9]\d{9}$/.test(digits) ? null : 'Enter a valid 10-digit Indian mobile number.';
  }
  return /^\d{6,14}$/.test(digits) ? null : 'Enter a valid phone number (6–14 digits, without the country code).';
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.hostname.includes('.');
  } catch {
    return false;
  }
}

type SubmitResult = { ok: boolean; message?: string };

export async function submitToWeb3Forms(fields: Record<string, string>): Promise<SubmitResult> {
  const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
  if (!accessKey) {
    return { ok: false, message: 'The form is not configured yet. Please email contact@orbytrixx.com.' };
  }
  try {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: accessKey, ...fields }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.success) return { ok: true };
    return { ok: false, message: 'Something went wrong while sending. Please try again or email contact@orbytrixx.com.' };
  } catch {
    return { ok: false, message: 'Network error. Check your connection and try again, or email contact@orbytrixx.com.' };
  }
}
