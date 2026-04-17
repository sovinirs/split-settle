"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

function MockUi() {
  return (
    <Card className="overflow-hidden rounded-lg border-2 border-border bg-background">
      <CardHeader className="border-b-2 border-border bg-muted/40 pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-black">Preview</CardTitle>
          <span className="rounded-md border-2 border-border bg-[hsl(var(--secondary))] px-2.5 py-0.5 text-xs font-black text-[hsl(var(--secondary-foreground))] shadow-[2px_2px_0_0_hsl(var(--border))]">
            Built for Splitwise users
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="rounded-md border-2 border-border bg-card p-4 shadow-[6px_6px_0_0_hsl(var(--border))]">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Balance
          </p>
          <p className="mt-1 text-lg font-black">You owe $240</p>
          <div className="mt-3 grid gap-2">
            <div className="flex items-center justify-between rounded-md border-2 border-border bg-background px-3 py-2 text-sm">
              <span className="font-semibold">Pay now</span>
              <span className="font-black tabular-nums">$247</span>
            </div>
            <div className="flex items-center justify-between rounded-md border-2 border-border bg-background px-3 py-2 text-sm">
              <span className="font-semibold">Status</span>
              <span className="font-black">Settled</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          They get paid instantly. You pay your card later.
        </p>
      </CardContent>
    </Card>
  );
}

export function LandingPage({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const primaryHref = signedIn ? "/dashboard" : "/auth/sign-up";
  const connectHref = signedIn ? "/dashboard" : "/auth/sign-up";

  return (
    <div className="min-h-svh bg-[hsl(var(--background))] text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-foreground"
          >
            Split Settle
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#how"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              How it works
            </a>
            <a
              href="#why"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Why use it
            </a>
            <a
              href="#pricing"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Pricing
            </a>
            <Button asChild size="sm" className="rounded-md px-5">
              <Link href={primaryHref}>Settle a balance</Link>
            </Button>
          </nav>
          <button
            type="button"
            className="rounded-md p-2.5 text-muted-foreground hover:bg-muted md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
        {open ? (
          <div className="border-t border-border/60 px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <a
                href="#how"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                How it works
              </a>
              <a
                href="#why"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                Why use it
              </a>
              <a
                href="#pricing"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                Pricing
              </a>
              <Button asChild className="mt-2 h-12 rounded-xl">
                <Link href={primaryHref} onClick={() => setOpen(false)}>
                  Settle a balance
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-16">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="size-3.5" />
                Built for Splitwise users
              </p>
              <h1 className="text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.35rem]">
                Settle Splitwise with your credit card
              </h1>
              <p className="max-w-xl text-lg font-semibold text-foreground/90 sm:text-xl">
                Pay friends instantly. Pay your card later.
              </p>
              <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
                No awkward reminders. No bank transfers. Just one tap.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="h-14 rounded-md px-8 text-base font-black"
                >
                  <Link href={primaryHref}>
                    Settle a balance
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-md border-border/80 px-8 text-base"
                >
                  <a href="#how">See how it works</a>
                </Button>
              </div>
            </div>

            <MockUi />
          </div>
        </section>

        <section
          id="how"
          className="border-y border-border/60 bg-muted/25 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              They get paid instantly. You pay your card later.
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                "Connect Splitwise",
                "Choose who to settle",
                "Pay with your credit card",
              ].map((text, i) => (
                <li key={text}>
                  <div className="flex h-full flex-col rounded-md border-2 border-border bg-background p-5 shadow-[6px_6px_0_0_hsl(var(--border))]">
                    <span className="mb-3 inline-flex w-fit items-center rounded-md border-2 border-border bg-[hsl(var(--secondary))] px-2.5 py-1 text-xs font-black text-[hsl(var(--secondary-foreground))]">
                      Step {i + 1}
                    </span>
                    <p className="text-base font-black leading-snug">{text}</p>
                    {i === 2 ? (
                      <p className="mt-2 text-sm text-muted-foreground">
                        They get paid instantly. You pay your card later.
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="why" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              Why Split Settle
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                {
                  title: "No cash? No problem",
                  body: "Use your credit card instead of your bank.",
                },
                {
                  title: "Settle instantly",
                  body: "Your friend gets paid right away.",
                },
                {
                  title: "Avoid awkward follow-ups",
                  body: "Clear balances in seconds.",
                },
              ].map((c) => (
                <Card key={c.title} className="rounded-lg border-2 border-border bg-card">
                  <CardContent className="p-5">
                    <p className="text-lg font-black">{c.title}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border/60 bg-muted/20 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              A real scenario
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              You choose who covers the fee.
            </p>

            <div className="mt-10 grid gap-4 lg:grid-cols-2">
              <Card className="rounded-lg border-2 border-border bg-background">
                <CardContent className="p-6">
                  <p className="text-sm font-semibold text-muted-foreground">
                    Example
                  </p>
                  <p className="mt-1 text-xl font-black">
                    You owe <span className="tabular-nums">$240</span> for a trip
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Splitwise says you owe. Split Settle lets you pay with your credit card.
                  </p>
                </CardContent>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="rounded-lg border-2 border-border bg-card">
                  <CardContent className="p-6">
                    <p className="text-xs font-black uppercase tracking-wide">
                      Option A
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      You pay
                    </p>
                    <p className="text-2xl font-black tabular-nums">$247</p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      They receive
                    </p>
                    <p className="text-xl font-black tabular-nums">$240</p>
                  </CardContent>
                </Card>

                <Card className="rounded-lg border-2 border-border bg-card">
                  <CardContent className="p-6">
                    <p className="text-xs font-black uppercase tracking-wide">
                      Option B
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      You pay
                    </p>
                    <p className="text-2xl font-black tabular-nums">$240</p>
                    <p className="mt-3 text-sm text-muted-foreground">
                      They receive
                    </p>
                    <p className="text-xl font-black tabular-nums">$233</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr] lg:items-center">
              <div>
                <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                  Simple pricing
                </h2>
                <p className="mt-2 max-w-xl text-muted-foreground">
                  3% + $0.50 per transaction. No subscriptions. No hidden fees.
                </p>
              </div>
              <Card className="rounded-lg border-2 border-border bg-background">
                <CardContent className="p-6">
                  <p className="text-sm font-semibold text-muted-foreground">
                    Processing fee
                  </p>
                  <p className="mt-1 text-3xl font-black tabular-nums">3% + $0.50</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    You choose who covers it per settlement.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="pb-20 pt-4 sm:pb-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Card className="rounded-lg border-2 border-border bg-secondary p-8 sm:p-10">
              <div className="mx-auto max-w-xl text-center">
                <h2 className="text-2xl font-black sm:text-3xl">
                  Stop waiting. Settle now.
                </h2>
                <p className="mt-3 text-muted-foreground">Takes less than 30 seconds.</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Button
                    asChild
                    size="lg"
                    className="h-14 rounded-md px-10 text-base font-black"
                  >
                    <Link href={connectHref}>Connect Splitwise</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="h-14 rounded-md px-10 text-base"
                  >
                    <Link href={primaryHref}>Settle a balance</Link>
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-black">Split Settle</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Settle Splitwise with your credit card.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <a href="mailto:hello@splitsettle.app" className="hover:text-foreground">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
