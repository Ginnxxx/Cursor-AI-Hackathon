import {
  BadgeCheck,
  Compass,
  Heart,
  Home,
  LogIn,
  Settings,
  Shirt,
} from "lucide-react";
import { Logo } from "./Logo";

const navigation = [
  { label: "Discover", icon: Home, active: true },
  { label: "Browse", icon: Compass },
  { label: "Shirts", icon: Shirt },
  { label: "Saved", icon: Heart },
];

export function MarketplaceSidebar() {
  return (
    <aside className="sidebar">
      <Logo />

      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ label, icon: Icon, active }) => (
          <a
            key={label}
            href={label === "Discover" ? "#discover" : "#listings"}
            className={active ? "active" : ""}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={19} />
            {label}
          </a>
        ))}
      </nav>

      <div className="trust-note">
        <span className="trust-icon">
          <BadgeCheck size={19} />
        </span>
        <strong>Buy with more context</strong>
        <p>Every listing includes a visible-condition report created from guided photos.</p>
        <a href="#how-it-works">How assessment works</a>
      </div>

      <div className="sidebar-footer">
        <button type="button">
          <Settings size={18} />
          Settings
        </button>
        <button type="button">
          <LogIn size={18} />
          Sign in
        </button>
      </div>
    </aside>
  );
}
