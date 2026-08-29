"use client";

import {
  Bell,
  Plus,
  Search,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";

import { Logo } from "./logo";

type MarketplaceHeaderProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onSell: () => void;
};

export function MarketplaceHeader({
  query,
  onQueryChange,
  onSell,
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
        aria-label="Guest profile"
        title="Guest demo"
      >
        <UserRound size={19} />
      </button>
      <button
        type="button"
        className="sell-button desktop-only"
        onClick={onSell}
      >
        <Plus size={18} />
        Sell an item
      </button>
    </header>
  );
}
