// Amounts and times as the page shows them. One NX is the smallest unit
// Nexus has; a price is in sat per 1,000,000 NX.

import type { Offer } from './types';

const SAT = 100_000_000n;
/** The NX a price is quoted for. */
export const NX_PER_PRICE = 1_000_000;
/** About ten minutes a Bitcoin block, as the driver times its deadlines. */
const BLOCK_MS = 600_000;

function decimal(value: bigint, unit: bigint, places: number): string {
  const whole = value / unit;
  const frac = (value % unit).toString().padStart(places, '0');
  return `${whole}.${frac}`;
}

/** `sats` as BTC, all eight places. */
export function btc(sats: number): string {
  return decimal(BigInt(sats), SAT, 8);
}

/** `amount` NX, with thousands separators. */
export function nx(amount: number | bigint): string {
  return BigInt(amount).toLocaleString('en-US');
}

/** A BTC amount typed in, as sat; null if it is not one. */
export function parseBtc(text: string): number | null {
  const m = text.trim().match(/^(\d*)(?:\.(\d{0,8}))?$/);
  if (!m || (m[1] === '' && !m[2])) return null;
  const sats = BigInt(m[1] || '0') * SAT + BigInt((m[2] ?? '').padEnd(8, '0'));
  return sats <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(sats) : null;
}

/** The NX `sats` buys at `price`, rounded down, as the driver's
 * `prepare` says; 0 at a price of 0, as `Quote::nex_amount` gives. */
export function nexFor(sats: number, price: number): bigint {
  return price === 0 ? 0n : (BigInt(sats) * BigInt(NX_PER_PRICE)) / BigInt(price);
}

/** Roughly how long `ms` is. */
export function duration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  if (minutes < 120) return `~${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `~${hours} hours`;
  return `~${Math.round(hours / 24)} days`;
}

/** How long until the BTC is back if the seller vanishes, with the page
 * open for the refund: the lock in a block, cancel `t1` blocks after it,
 * the refund once cancel is `btc_confirmations` deep, and the refund that
 * deep in turn. */
export function refundAfter(offer: Offer): string {
  const { t1, btc_confirmations } = offer.template;
  return duration((1 + t1 + 2 * btc_confirmations) * BLOCK_MS);
}

/** `url`'s host, or `url` if it is none. */
export function host(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

/** What a server or the driver said, cut to a length a page can show. */
export function bounded(text: string, max = 240): string {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}

export function when(eta: number): string {
  return new Date(eta).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}
