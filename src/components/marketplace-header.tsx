"use client";

import {
  Bell,
  Plus,
  Search,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import type { MarketplaceUser } from "@/features/marketplace/types";

import { Logo } from "./logo";

type MarketplaceHeaderProps = {
  user: MarketplaceUser | null;
  authPending: boolean;
  authError: string | null;
  query: string;
  onQueryChange: (value: string) => void;
  onSell: () => void;
  onAccount: () => void;
};

export function MarketplaceHeader({
  user,
  authPending,
  authError,
  query,
  onQueryChange,
  onSell,
  onAccount,
}: MarketplaceHeaderProps) {
  return (
    <header className="marketplace-header">
      <div className="mobile-brand">
        <Logo />
      </div>

      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Search clothes</span>
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search shirts, pants, brands..."
        />
      </label>

      <button type="button" className="filter-button" aria-label="Open filters">
        <SlidersHorizontal size={19} />
      </button>
      <button
        type="button"
        className="icon-button desktop-only"
        aria-label="Notifications"
      >
        <Bell size={19} />
        <span className="notification-dot" />
      </button>
      <button
        type="button"
        className="account-button"
        onClick={onAccount}
        aria-label={
          authPending
            ? "Authentication in progress"
            : user
              ? `Open ${user.name}'s profile`
              : "Open sign in"
        }
        title={user ? `Open ${user.name}'s profile` : "Sign in or create account"}
        style={
          user?.avatarUrl
            ? {
                backgroundImage: `url("${user.avatarUrl}")`,
                backgroundPosition: "center",
                backgroundSize: "cover",
              }
            : undefined
        }
      >
        {!user?.avatarUrl && <UserRound size={19} />}
      </button>
      <button
        type="button"
        className="sell-button desktop-only"
        onClick={onSell}
      >
        <Plus size={18} />
        Sell an item
      </button>

      {authError && (
        <p className="auth-error">{authError}</p>
      )}
    </header>
  );
}
