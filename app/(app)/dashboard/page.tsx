import { DisconnectSplitwiseButton } from "@/components/splitwise/disconnect-splitwise-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  fetchSplitwiseCurrentUser,
  fetchSplitwiseFriends,
  type SplitwiseFriend,
} from "@/lib/splitwise/api";
import {
  formatMoney,
  friendDisplayName,
  primaryBalanceLine,
  totalsByCurrency,
} from "@/lib/splitwise/balances";
import { FriendSettlementActions } from "@/components/settlements/friend-settlement-actions";
import { ConnectBankBanner } from "@/components/stripe/connect-bank-banner";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function balanceLabel(amount: number): string {
  if (amount > 0) return "owes you";
  if (amount < 0) return "you owe";
  return "settled";
}

function friendHasNonZeroBalance(f: SplitwiseFriend): boolean {
  for (const b of f.balance ?? []) {
    const raw = parseFloat(String(b.amount));
    if (!Number.isNaN(raw) && raw !== 0) return true;
  }
  return false;
}

/** Primary balance amount for sorting (preferred / first currency line). */
function primaryAmountForSort(
  f: SplitwiseFriend,
  defaultCurrency: string,
): number {
  const line = primaryBalanceLine(f, defaultCurrency);
  return line?.amount ?? 0;
}

/**
 * Friends who owe you first, largest debt to you first; then friends you owe,
 * largest amount you owe first; then zero in display currency.
 */
function compareFriendsByOwedToUserFirst(
  a: SplitwiseFriend,
  b: SplitwiseFriend,
  defaultCurrency: string,
): number {
  const amtA = primaryAmountForSort(a, defaultCurrency);
  const amtB = primaryAmountForSort(b, defaultCurrency);

  const aOwesYou = amtA > 0;
  const bOwesYou = amtB > 0;
  if (aOwesYou && !bOwesYou) return -1;
  if (!aOwesYou && bOwesYou) return 1;
  if (aOwesYou && bOwesYou) return amtB - amtA;

  const aYouOwe = amtA < 0;
  const bYouOwe = amtB < 0;
  if (aYouOwe && bYouOwe) return amtA - amtB;
  if (aYouOwe && !bYouOwe) return 1;
  if (!aYouOwe && bYouOwe) return -1;
  return 0;
}

export default async function DashboardPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const splitwiseFlag = sp.splitwise;
  const splitwiseError =
    typeof sp.splitwise_error === "string" ? sp.splitwise_error : null;
  const justConnected =
    splitwiseFlag === "connected" ||
    (Array.isArray(splitwiseFlag) && splitwiseFlag.includes("connected"));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: cred } = await supabase
    .from("splitwise_credentials")
    .select("access_token")
    .eq("user_id", user.id)
    .maybeSingle();

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("stripe_account_id")
    .eq("id", user.id)
    .maybeSingle();

  const hasStripeConnectAccount = Boolean(profileRow?.stripe_account_id);

  let friends: SplitwiseFriend[] = [];
  let defaultCurrency = "USD";
  let totals: ReturnType<typeof totalsByCurrency> = [];
  let loadError: string | null = null;

  if (cred?.access_token) {
    try {
      const [{ user: swUser }, { friends: list }] = await Promise.all([
        fetchSplitwiseCurrentUser(cred.access_token),
        fetchSplitwiseFriends(cred.access_token),
      ]);
      defaultCurrency = swUser.default_currency || "USD";
      friends = list ?? [];
      totals = totalsByCurrency(friends);

      await supabase.from("profiles").upsert(
        {
          id: user.id,
          email: user.email ?? null,
          splitwise_user_id: String(swUser.id),
        },
        { onConflict: "id" },
      );
    } catch (e) {
      loadError = e instanceof Error ? e.message : "Could not load Splitwise.";
    }
  }

  const youOweFriendIds = friends
    .filter((f) => {
      const line = primaryBalanceLine(f, defaultCurrency);
      return line !== null && line.amount < 0;
    })
    .map((f) => String(f.id));

  let creditorPayoutByFriendId: Record<string, boolean> = {};
  if (youOweFriendIds.length > 0) {
    const { data: payoutRows } = await supabase.rpc("creditors_payout_ready", {
      p_splitwise_ids: youOweFriendIds,
    });
    creditorPayoutByFriendId = Object.fromEntries(
      (payoutRows ?? []).map(
        (r: { splitwise_user_id: string; has_connect: boolean }) => [
          r.splitwise_user_id,
          r.has_connect,
        ],
      ),
    );
  }

  const primaryTotals =
    totals.find((t) => t.currency === defaultCurrency) ?? totals[0];

  const friendsWithBalances = friends
    .filter(friendHasNonZeroBalance)
    .sort((a, b) => compareFriendsByOwedToUserFirst(a, b, defaultCurrency));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Dashboard
        </h1>
        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          Connect Splitwise to see friends and how much you owe vs. are owed.
        </p>
      </div>

      {justConnected ? (
        <p className="rounded-md border-2 border-border bg-[hsl(var(--accent))] px-4 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] shadow-[4px_4px_0_0_hsl(var(--border))]">
          Splitwise connected. Your friends and balances are below.
        </p>
      ) : null}

      {splitwiseError ? (
        <p className="rounded-md border-2 border-border bg-[hsl(var(--destructive))] px-4 py-3 text-sm font-semibold text-[hsl(var(--destructive-foreground))] shadow-[4px_4px_0_0_hsl(var(--border))]">
          Splitwise: {splitwiseError}
        </p>
      ) : null}

      <ConnectBankBanner hasStripeAccount={hasStripeConnectAccount} />

      {!cred?.access_token ? (
        <Card className="rounded-md border-border">
          <CardHeader>
            <CardTitle className="text-lg">Connect Splitwise</CardTitle>
            <CardDescription>
              Sign in with Splitwise (OAuth). We only store your access token
              for your account to call the Splitwise API — never share your
              consumer secret in the browser.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild className="rounded-md">
              <Link href="/api/splitwise/connect">Connect Splitwise</Link>
            </Button>
            <p className="text-xs text-muted-foreground">
              Configure{" "}
              <code className="rounded bg-muted px-1">SPLITWISE_*</code> env
              vars and run the Supabase migration for{" "}
              <code className="rounded bg-muted px-1">
                splitwise_credentials
              </code>
              .
            </p>
          </CardContent>
        </Card>
      ) : null}

      {cred?.access_token && loadError ? (
        <Card className="rounded-md border-border">
          <CardHeader>
            <CardTitle className="text-lg">Splitwise data</CardTitle>
            <CardDescription>{loadError}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild variant="secondary" className="rounded-md">
              <Link href="/api/splitwise/connect">Reconnect</Link>
            </Button>
            <DisconnectSplitwiseButton />
          </CardContent>
        </Card>
      ) : null}

      {cred?.access_token && !loadError ? (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Balances</h2>
              <p className="text-sm text-muted-foreground">
                Across all friends (per currency). Positive = others owe you.
              </p>
            </div>
            <DisconnectSplitwiseButton />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {primaryTotals ? (
              <>
                <Card className="rounded-2xl border-border/80">
                  <CardHeader className="pb-2">
                    <CardDescription>Total owed to you</CardDescription>
                    <CardTitle
                      className={cn(
                        "text-2xl tabular-nums",
                        primaryTotals.owedToYou > 0 ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {formatMoney(
                        primaryTotals.owedToYou,
                        primaryTotals.currency,
                      )}
                    </CardTitle>
                  </CardHeader>
                </Card>
                <Card className="rounded-md border-border">
                  <CardHeader className="pb-2">
                    <CardDescription>Total you owe</CardDescription>
                    <CardTitle
                      className={cn(
                        "text-2xl tabular-nums",
                        primaryTotals.youOwe > 0 ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {formatMoney(
                        primaryTotals.youOwe,
                        primaryTotals.currency,
                      )}
                    </CardTitle>
                  </CardHeader>
                </Card>
              </>
            ) : (
              <Card className="rounded-2xl border-dashed sm:col-span-2">
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  No friend balances returned (empty friends list or all
                  settled).
                </CardContent>
              </Card>
            )}
          </div>

          {totals.length > 1 ? (
            <ul className="text-xs text-muted-foreground">
              {totals
                .filter((t) => t.currency !== primaryTotals?.currency)
                .map((t) => (
                  <li key={t.currency}>
                    {t.currency}: owed to you{" "}
                    <span
                      className={
                        t.owedToYou > 0 ? "font-semibold text-foreground" : ""
                      }
                    >
                      {formatMoney(t.owedToYou, t.currency)}
                    </span>
                    , you owe{" "}
                    <span
                      className={
                        t.youOwe > 0 ? "font-semibold text-foreground" : ""
                      }
                    >
                      {formatMoney(t.youOwe, t.currency)}
                    </span>
                  </li>
                ))}
            </ul>
          ) : null}

          <div>
            <h2 className="mb-3 text-lg font-semibold">
              Friends with balances
            </h2>
            {friends.length === 0 ? (
              <Card className="rounded-2xl border-dashed">
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  No friends in Splitwise yet.
                </CardContent>
              </Card>
            ) : friendsWithBalances.length === 0 ? (
              <Card className="rounded-2xl border-dashed">
                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                  No open balances — you&apos;re all settled with your friends.
                </CardContent>
              </Card>
            ) : (
              <ul className="flex flex-col gap-2">
                {friendsWithBalances.map((f) => {
                  const line = primaryBalanceLine(f, defaultCurrency);
                  const name = friendDisplayName(f);
                  return (
                    <li key={f.id}>
                      <Card className="rounded-md border-border">
                        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                          <span className="font-medium">{name}</span>
                          {line ? (
                            <div className="flex w-full flex-col items-start gap-3 sm:w-auto sm:flex-row sm:items-center">
                              <span
                                className={cn(
                                  "text-left text-sm tabular-nums sm:text-right",
                                  line.amount !== 0 && "text-foreground",
                                  line.amount === 0 && "text-muted-foreground",
                                )}
                              >
                                <span className="opacity-90">
                                  {balanceLabel(line.amount)}{" "}
                                </span>
                                <span className="font-semibold">
                                  {formatMoney(
                                    Math.abs(line.amount),
                                    line.currency,
                                  )}
                                </span>
                              </span>
                              <FriendSettlementActions
                                friendId={f.id}
                                friendName={name}
                                currency={line.currency}
                                amount={line.amount}
                                creditorCanReceivePayout={
                                  creditorPayoutByFriendId[String(f.id)] ?? false
                                }
                              />
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Balance in other currency
                            </span>
                          )}
                        </CardContent>
                      </Card>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
