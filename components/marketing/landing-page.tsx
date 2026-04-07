"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowRight,
  Check,
  Menu,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const steps = [
  "Import or create an expense",
  "Group members save a card",
  "Tap Settle Now",
  "Charges are collected",
  "Payout is marked pending",
];

const why = [
  "No chasing friends for money",
  "Put your split on a credit card",
  "Built for dinners, trips, and Airbnb-style bookings",
];

const faqs = [
  {
    q: "Is this production-ready payouts?",
    a: "No. This weekend MVP collects cards with Stripe and marks payouts as pending. There is no automated bank payout to the payer yet.",
  },
  {
    q: "Do you support Splitwise OAuth?",
    a: "Not in this beta. You can create or import-style expenses inside Split Settle for the demo.",
  },
  {
    q: "What fees apply?",
    a: "Each debtor pays their share plus a processing fee (2.9% + $0.30 per charge in this demo).",
  },
  {
    q: "Who can press Settle Now?",
    a: "Only the payer on an expense. Everyone who owes must have a saved card before settlement runs.",
  },
];

export function LandingPage({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const appHref = signedIn ? "/dashboard" : "/auth/login";
  const demoHref = signedIn ? "/dashboard" : "/auth/login";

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
              href="#faq"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              FAQ
            </a>
            <Button asChild size="sm" className="rounded-full px-5">
              <Link href={appHref}>Try the beta</Link>
            </Button>
          </nav>
          <button
            type="button"
            className="rounded-full p-2.5 text-muted-foreground hover:bg-muted md:hidden"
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
                href="#faq"
                className="rounded-xl px-3 py-3 text-sm font-medium hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                FAQ
              </a>
              <Button asChild className="mt-2 h-12 rounded-xl">
                <Link href={appHref} onClick={() => setOpen(false)}>
                  Try the beta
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
                Beta · Mobile-first
              </p>
              <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.25rem]">
                Settle shared expenses instantly
              </h1>
              <p className="max-w-xl text-lg text-muted-foreground sm:text-xl">
                Split Settle helps groups repay shared expenses using saved
                cards, so the person who paid doesn’t have to chase everyone
                down.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  asChild
                  size="lg"
                  className="h-14 rounded-2xl px-8 text-base font-semibold shadow-lg shadow-primary/15"
                >
                  <Link href={appHref}>
                    Try the beta
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-14 rounded-2xl border-border/80 px-8 text-base"
                >
                  <Link href={demoHref}>View demo expense</Link>
                </Button>
              </div>
            </div>

            <Card className="overflow-hidden rounded-3xl border-border/70 shadow-xl shadow-primary/5">
              <CardHeader className="border-b border-border/60 bg-muted/30 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base font-semibold">
                    Demo preview
                  </CardTitle>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                    Ready to settle
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Expense
                  </p>
                  <p className="text-lg font-semibold">Miami Airbnb</p>
                  <p className="text-sm text-muted-foreground">
                    $800.00 · You paid
                  </p>
                </div>
                <div className="space-y-2 rounded-2xl bg-muted/40 p-4">
                  {["Sam", "Taylor", "Jordan"].map((name) => (
                    <div
                      key={name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span>{name}</span>
                      <span className="tabular-nums text-muted-foreground">
                        $200 + fee
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 rounded-2xl border border-dashed border-primary/25 bg-primary/5 px-4 py-3 text-sm text-primary">
                  <Wallet className="size-4 shrink-0" />
                  <span className="font-medium">Settle Now · Cards on file</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section
          id="how"
          className="border-y border-border/60 bg-muted/25 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              How it works
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              A simple flow built for real group trips and shared bills.
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((text, i) => (
                <li key={text}>
                  <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-background p-5 shadow-sm">
                    <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {i + 1}
                    </span>
                    <p className="font-medium leading-snug">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="why" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Why use it
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {why.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-sm"
                >
                  <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span className="text-sm font-medium leading-relaxed sm:text-base">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          id="faq"
          className="border-t border-border/60 bg-muted/20 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              FAQ
            </h2>
            <div className="mt-8 space-y-3">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-2xl border border-border/70 bg-background px-5 py-4 shadow-sm"
                >
                  <summary
                    className={cn(
                      "cursor-pointer list-none font-medium outline-none",
                      "marker:content-none [&::-webkit-details-marker]:hidden",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      {f.q}
                      <span className="text-muted-foreground transition group-open:rotate-45">
                        +
                      </span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-20 pt-4 sm:pb-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Card className="rounded-3xl border-primary/20 bg-gradient-to-br from-primary/10 via-background to-background p-8 sm:p-10">
              <div className="mx-auto max-w-xl text-center">
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  Ready to try Split Settle?
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Sign in, save a card, and run a test settlement in Stripe
                  test mode.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Button
                    asChild
                    size="lg"
                    className="h-14 rounded-2xl px-10 text-base font-semibold"
                  >
                    <Link href={appHref}>Try the beta</Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="h-14 rounded-2xl px-10 text-base"
                  >
                    <Link href="/auth/sign-up">Create account</Link>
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
            <p className="font-semibold">Split Settle</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Settlement layer for shared expenses · Beta
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <Link href="/auth/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link href="/auth/sign-up" className="hover:text-foreground">
              Sign up
            </Link>
            <a href="#faq" className="hover:text-foreground">
              FAQ
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
