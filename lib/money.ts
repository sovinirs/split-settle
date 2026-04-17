export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return NaN;
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  if (!Number.isFinite(cents)) return NaN;
  return Math.round(cents) / 100;
}

export function formatUsd(amount: number): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: "USD",
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function feeCentsForBaseCents(baseCents: number): number {
  // fee = (Z * 0.03) + 0.50
  // Use cent math to avoid float drift.
  return Math.round(baseCents * 0.03) + 50;
}

