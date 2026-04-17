"use client";

import { BookOpen, CircleHelp, Menu, Sparkles, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const nav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/#how", label: "How it works", icon: BookOpen },
  { href: "/#why", label: "Why use it", icon: Sparkles },
  { href: "/#faq", label: "FAQ", icon: CircleHelp },
];

/** Shell for auth pages: same marketing links as the landing page. */
export function MarketingShell({
  children,
  homeHref = "/",
}: {
  children: React.ReactNode;
  homeHref?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-svh bg-[hsl(var(--background))]">
      <header className="sticky top-0 z-40 hidden border-b-2 border-border bg-background md:block">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Link
            href={homeHref}
            className="text-lg font-black tracking-tight text-foreground"
          >
            Split Settle
          </Link>
          <nav className="flex items-center gap-1">
            {nav.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="rounded-md border-2 border-transparent px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-border hover:bg-secondary"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <header className="sticky top-0 z-40 flex items-center justify-between border-b-2 border-border bg-background px-4 py-3 md:hidden">
        <Link href={homeHref} className="text-base font-black">
          Split Settle
        </Link>
        <button
          type="button"
          className="rounded-md border-2 border-border bg-background p-2.5 text-foreground shadow-[3px_3px_0_0_hsl(var(--border))] active:translate-x-[1px] active:translate-y-[1px]"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {open ? (
        <div className="fixed inset-0 z-30 bg-background px-4 pt-16 md:hidden">
          <nav className="flex flex-col gap-2">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-md border-2 border-border bg-card px-4 py-4 text-base font-semibold shadow-[4px_4px_0_0_hsl(var(--border))] active:translate-x-[1px] active:translate-y-[1px]"
              >
                <Icon className="size-5 opacity-80" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}

      <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:px-6 md:pb-10">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-border bg-background pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:hidden">
        <div className="mx-auto flex max-w-lg justify-around px-2">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex min-w-[4.5rem] flex-col items-center gap-1 rounded-md px-3 py-2 text-[11px] font-semibold text-foreground"
            >
              <Icon className="size-6" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
