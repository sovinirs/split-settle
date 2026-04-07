import type { SplitwiseFriend } from "@/lib/splitwise/api";

/**
 * Splitwise friend `balance` amounts: positive ⇒ they owe you; negative ⇒ you owe them.
 */
export function friendDisplayName(f: SplitwiseFriend): string {
  return [f.first_name, f.last_name].filter(Boolean).join(" ").trim() || "Friend";
}

export type CurrencyTotals = {
  currency: string;
  /** Sum of positive friend balances (others owe you). */
  owedToYou: number;
  /** Sum of absolute negative balances (you owe others). */
  youOwe: number;
};

export function totalsByCurrency(friends: SplitwiseFriend[]): CurrencyTotals[] {
  const map = new Map<string, { owedToYou: number; youOwe: number }>();

  for (const f of friends) {
    for (const b of f.balance ?? []) {
      const code = b.currency_code || "USD";
      const raw = parseFloat(String(b.amount));
      if (Number.isNaN(raw)) continue;
      const cur = map.get(code) ?? { owedToYou: 0, youOwe: 0 };
      if (raw > 0) cur.owedToYou += raw;
      else if (raw < 0) cur.youOwe += Math.abs(raw);
      map.set(code, cur);
    }
  }

  return [...map.entries()].map(([currency, v]) => ({
    currency,
    owedToYou: roundMoney(v.owedToYou),
    youOwe: roundMoney(v.youOwe),
  }));
}

export function primaryBalanceLine(
  friend: SplitwiseFriend,
  preferredCurrency: string,
): { currency: string; amount: number } | null {
  const balances = friend.balance ?? [];
  if (!balances.length) return null;
  const preferred = balances.find(
    (b) => b.currency_code === preferredCurrency,
  );
  const pick = preferred ?? balances[0];
  const amt = parseFloat(String(pick.amount));
  if (Number.isNaN(amt)) return null;
  return { currency: pick.currency_code, amount: roundMoney(amt) };
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: currency.length === 3 ? currency : "USD",
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}
