"use client";

import {
  ChevronDown,
  LogOut,
  Plus,
  Search,
  ShoppingBag,
} from "lucide-react";

import type { MarketplaceUser } from "@/features/marketplace/types";

type MarketplaceHeaderProps = {
  user: MarketplaceUser | null;
  authPending: boolean;
  authError: string | null;
  query: string;
  onQueryChange: (value: string) => void;
  onSell: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
};

export function MarketplaceHeader({
  user,
  authPending,
  authError,
  query,
  onQueryChange,
  onSell,
  onSignIn,
  onSignOut,
}: MarketplaceHeaderProps) {
  const initials = user?.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[color:var(--surface-glass)] backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1480px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="Reworn home"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--ink)] text-[var(--canvas)] transition-transform group-hover:-rotate-3">
            <ShoppingBag size={18} strokeWidth={2.4} />
          </span>
          <span className="text-xl font-semibold tracking-[-0.04em]">
            reworn
          </span>
        </a>

        <label className="relative mx-auto hidden w-full max-w-xl sm:block">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            size={17}
          />
          <span className="sr-only">Search listings</span>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search shirts, pants, brands..."
            className="h-11 w-full rounded-full border border-transparent bg-[var(--surface-soft)] pl-11 pr-4 text-sm outline-none transition focus:border-[var(--ink)] focus:bg-[var(--surface)]"
          />
        </label>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onSell}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(220,83,55,.2)] transition hover:-translate-y-0.5 hover:bg-[var(--accent-strong)]"
          >
            <Plus size={17} strokeWidth={2.6} />
            <span className="hidden md:inline">Sell item</span>
            <span className="md:hidden">Sell</span>
          </button>

          {user ? (
            <details className="group relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 pr-2.5 transition hover:border-[var(--border-strong)]">
                <span
                  className="grid size-8 place-items-center rounded-full bg-[var(--accent-soft)] bg-cover bg-center text-[11px] font-bold text-[var(--accent-strong)]"
                  style={
                    user.avatarUrl
                      ? { backgroundImage: `url("${user.avatarUrl}")` }
                      : undefined
                  }
                >
                  {!user.avatarUrl && initials}
                </span>
                <ChevronDown
                  size={14}
                  className="transition group-open:rotate-180"
                />
              </summary>
              <div className="absolute right-0 top-12 w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-[var(--shadow-lg)]">
                <div className="border-b border-[var(--border)] px-3 py-2.5">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-[var(--muted)]">
                    {user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={authPending}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-[var(--surface-soft)] disabled:opacity-50"
                >
                  <LogOut size={16} />
                  {authPending ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </details>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authPending}
              className="hidden h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-sm disabled:opacity-50 sm:inline-flex"
            >
              <span className="grid size-5 place-items-center rounded-full border border-[var(--border)] font-bold text-[#4285f4]">
                G
              </span>
              {authPending ? "Connecting..." : "Continue with Google"}
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pb-3 sm:hidden">
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            size={16}
          />
          <span className="sr-only">Search listings</span>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search the edit"
            className="h-10 w-full rounded-full bg-[var(--surface-soft)] pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-[var(--ink)]"
          />
        </label>
      </div>

      {authError && (
        <p className="border-t border-[var(--danger-border)] bg-[var(--danger-soft)] px-4 py-2 text-center text-xs text-[var(--danger)]">
          {authError}
        </p>
      )}
    </header>
  );
}
