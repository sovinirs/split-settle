import { LogoutButton } from "@/components/logout-button";
import Link from "next/link";

export function AuthenticatedHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-border bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 md:px-6">
        <Link
          href="/dashboard"
          className="text-lg font-black tracking-tight text-foreground"
        >
          Split Settle
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/saved-card"
            className="rounded-md border-2 border-transparent px-2 py-1 text-sm font-semibold text-foreground hover:border-border hover:bg-secondary"
          >
            Saved card
          </Link>
          <Link
            href="/"
            className="rounded-md border-2 border-transparent px-2 py-1 text-sm font-semibold text-foreground hover:border-border hover:bg-secondary"
          >
            Home
          </Link>
          <LogoutButton variant="outline" className="h-10 rounded-md px-4 text-sm font-semibold" />
        </div>
      </div>
    </header>
  );
}
