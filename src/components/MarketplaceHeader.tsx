"use client";

import { Bell, Plus, Search, SlidersHorizontal } from "lucide-react";
import { Logo } from "./Logo";

type MarketplaceHeaderProps = {
  onSell: () => void;
};

export function MarketplaceHeader({ onSell }: MarketplaceHeaderProps) {
  return (
    <header className="marketplace-header">
      <div className="mobile-brand">
        <Logo />
      </div>

      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">Search clothes</span>
        <input type="search" placeholder="Search shirts, pants, brands..." />
      </label>

      <button type="button" className="filter-button" aria-label="Open filters">
        <SlidersHorizontal size={19} />
      </button>
      <button type="button" className="icon-button desktop-only" aria-label="Notifications">
        <Bell size={19} />
        <span className="notification-dot" />
      </button>
      <button type="button" className="sell-button desktop-only" onClick={onSell}>
        <Plus size={18} />
        Sell an item
      </button>
    </header>
  );
}
