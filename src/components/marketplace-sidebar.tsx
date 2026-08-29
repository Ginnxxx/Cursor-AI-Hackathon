import {
  Compass,
  Heart,
  Home,
  Settings,
  UserRound,
} from "lucide-react";

import { Logo } from "./logo";

type MarketplaceSidebarProps = {
  category: "all" | "shirt" | "pants";
  onCategoryChange: (category: "all" | "shirt" | "pants") => void;
};

const navigation = [
  { label: "Discover", icon: Home, href: "#discover", active: true },
  { label: "Browse", icon: Compass, href: "#listings" },
  { label: "Saved", icon: Heart, href: "#listings" },
];

export function MarketplaceSidebar({
  category,
  onCategoryChange,
}: MarketplaceSidebarProps) {
  return (
    <aside className="sidebar">
      <Logo />

      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ label, icon: Icon, href, active }) => (
          <a
            key={label}
            href={href}
            className={active ? "active" : ""}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={19} />
            {label}
          </a>
        ))}
      </nav>

      <div className="sidebar-category">
        <span>Category</span>
        <div className="sidebar-category-options">
          {(
            [
              ["all", "All items"],
              ["shirt", "Shirts"],
              ["pants", "Pants"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={category === value ? "active" : ""}
              aria-pressed={category === value}
              onClick={() => {
                onCategoryChange(value);
                document
                  .getElementById("listings")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        <button type="button">
          <Settings size={18} />
          Settings
        </button>
        <button type="button" aria-label="Guest profile">
          <UserRound size={18} />
          Guest demo
        </button>
      </div>
    </aside>
  );
}
