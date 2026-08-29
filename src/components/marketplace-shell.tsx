"use client";

import {
  ArrowRight,
  Camera,
  Check,
  Compass,
  Heart,
  Home,
  Plus,
  RefreshCw,
  ShieldCheck,
  Shirt,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import type {
  FeedListing,
  MarketplaceUser,
} from "@/features/marketplace/types";
import {
  useMarketplaceAuth,
  useMarketplaceFeed,
} from "@/features/marketplace/use-marketplace";

import { AccountModal, DEMO_MARKETPLACE_USER } from "./account-modal";
import { ListingCard } from "./listing-card";
import { ListingDetailModal } from "./listing-detail-modal";
import { MarketplaceHeader } from "./marketplace-header";
import { MarketplaceSidebar } from "./marketplace-sidebar";
import { SellFlow } from "./sell-flow";

type Category = "all" | "shirt" | "pants";

export function MarketplaceShell({
  initialUser,
}: {
  initialUser: MarketplaceUser | null;
}) {
  const auth = useMarketplaceAuth(initialUser);
  const feed = useMarketplaceFeed();
  const refreshFeed = feed.refresh;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [sellOpen, setSellOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<"signin" | "signup">(
    "signin",
  );
  const [previewUser, setPreviewUser] = useState<MarketplaceUser | null>(null);
  const [published, setPublished] = useState(false);
  const [selectedListing, setSelectedListing] = useState<FeedListing | null>(
    null,
  );

  const visibleListings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return feed.listings.filter((listing) => {
      const categoryMatches =
        category === "all" || listing.category === category;
      const queryMatches =
        !normalizedQuery ||
        `${listing.title} ${listing.description} ${listing.sellerName}`
          .toLowerCase()
          .includes(normalizedQuery);
      return categoryMatches && queryMatches;
    });
  }, [category, feed.listings, query]);

  const handlePublished = useCallback(async () => {
    await refreshFeed();
    setSellOpen(false);
    setPublished(true);
    document.getElementById("feed")?.scrollIntoView({ behavior: "smooth" });
  }, [refreshFeed]);

  const handleCloseListing = useCallback(() => {
    setSelectedListing(null);
  }, []);

  const openAccount = (
    mode: "signin" | "signup" = "signin",
    nextPreviewUser: MarketplaceUser | null = null,
  ) => {
    setAccountMode(mode);
    setPreviewUser(nextPreviewUser);
    setAccountOpen(true);
  };

  const handleSell = () => {
    setSellOpen(true);
  };

  return (
    <div className="app-shell">
      <MarketplaceSidebar
        user={auth.user}
        authPending={auth.authPending}
        category={category}
        onCategoryChange={setCategory}
        onAccount={() =>
          openAccount("signin", auth.user ? null : DEMO_MARKETPLACE_USER)
        }
      />

      <div className="main-panel">
        <MarketplaceHeader
          user={auth.user}
          authPending={auth.authPending}
          authError={auth.authError}
          query={query}
          onQueryChange={setQuery}
          onSell={handleSell}
          onAccount={() =>
            openAccount("signin", auth.user ? null : DEMO_MARKETPLACE_USER)
          }
        />

        <main className="marketplace-main">
          <section className="hero" id="discover">
            <div className="hero-copy">
              <span className="eyebrow">
                <Sparkles size={15} fill="currentColor" />
                A clearer way to buy pre-loved
              </span>
              <h1>Good clothes deserve another story.</h1>
              <p>
                Discover shirts and pants with guided-photo checks and
                transparent, AI-assisted condition notes.
              </p>
              <div className="hero-actions">
                <a href="#listings" className="primary-action">
                  Explore the edit
                  <ArrowRight size={17} />
                </a>
                <button
                  type="button"
                  className="secondary-action"
                  onClick={handleSell}
                >
                  Sell from your closet
                </button>
              </div>
            </div>

            <div
              className="hero-visual"
              aria-label="How an AI-assessed listing works"
            >
              <div className="hero-photo">
                <div className="photo-label">
                  <Camera size={15} />
                  4 guided photos
                </div>
              </div>
              <div className="assessment-card">
                <span className="assessment-icon">
                  <ShieldCheck size={19} />
                </span>
                <div>
                  <strong>AI-assessed</strong>
                  <p>Visible condition checked</p>
                </div>
                <span className="assessment-check">
                  <Check size={14} />
                </span>
              </div>
            </div>
          </section>

          <section className="listings-section" id="listings">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Freshly assessed</span>
                <h2>Today&apos;s considered picks</h2>
              </div>
              <button type="button" onClick={() => setCategory("all")}>
                View all <ArrowRight size={16} />
              </button>
            </div>

            <div
              className="category-tabs"
              role="group"
              aria-label="Filter listings by category"
            >
              {(["all", "shirt", "pants"] as Category[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? "active" : ""}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item === "shirt" && <Shirt size={16} />}
                  {item === "all" ? "All" : `${item[0].toUpperCase()}${item.slice(1)}s`}
                </button>
              ))}
            </div>

            {feed.mode !== "live" && (
              <div className="feed-notice">
                <div>
                  <strong>
                    {feed.mode === "sample-setup"
                      ? "Preview mode — marketplace setup needed"
                      : "Live listings are temporarily unavailable"}
                  </strong>
                  <span>
                    {feed.mode === "sample-setup"
                      ? "Sample pieces are shown until Supabase is configured."
                      : "Sample pieces are shown while the listing service reconnects."}
                  </span>
                </div>
                <button type="button" onClick={() => void feed.refresh()}>
                  <RefreshCw size={13} />
                  Try live feed
                </button>
              </div>
            )}

            {feed.loading && (
              <div className="feed-notice">
                <span>Checking for fresh listings...</span>
                <RefreshCw size={14} className="animate-spin" />
              </div>
            )}

            <div className="listing-grid">
              {visibleListings.length ? (
                visibleListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    onOpen={setSelectedListing}
                  />
                ))
              ) : (
                <div className="empty-state">
                  <strong>No pieces match that search.</strong>
                  <p>Try another phrase or choose a different category.</p>
                </div>
              )}
            </div>
          </section>

          <section className="trust-strip" id="how-it-works">
            <div className="trust-strip-icon">
              <ShieldCheck size={26} />
            </div>
            <div>
              <span>Designed for honest resale</span>
              <h2>Evidence over guesswork.</h2>
              <p>
                Assessments describe only what is visible in the photos. They
                are not authenticity certifications, and seller notes remain
                clearly separate.
              </p>
            </div>
            <button type="button" onClick={handleSell}>
              Start selling
              <ArrowRight size={17} />
            </button>
          </section>
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <a href="#discover" className="active" aria-current="page">
          <Home size={20} />
          <span>Home</span>
        </a>
        <a href="#listings">
          <Compass size={20} />
          <span>Browse</span>
        </a>
        <button
          type="button"
          className="mobile-sell"
          onClick={handleSell}
        >
          <Plus size={22} />
          <span>Sell</span>
        </button>
        <a href="#listings">
          <Heart size={20} />
          <span>Saved</span>
        </a>
        <button
          type="button"
          onClick={() =>
            openAccount("signin", auth.user ? null : DEMO_MARKETPLACE_USER)
          }
        >
          <UserRound size={20} />
          <span>Profile</span>
        </button>
      </nav>

      {sellOpen && (
        <SellFlow
          user={auth.user ?? DEMO_MARKETPLACE_USER}
          onClose={() => setSellOpen(false)}
          onPublished={handlePublished}
          onSignIn={() => openAccount("signin", DEMO_MARKETPLACE_USER)}
        />
      )}

      {accountOpen && (
        <AccountModal
          user={auth.user}
          authPending={auth.authPending}
          authError={auth.authError}
          initialMode={accountMode}
          previewUser={previewUser}
          onClose={() => setAccountOpen(false)}
          onContinueWithGoogle={() => void auth.continueWithGoogle()}
          onSignOut={() => {
            void auth.logOut();
            setAccountOpen(false);
          }}
        />
      )}

      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={handleCloseListing}
          onViewSeller={() =>
            openAccount("signin", {
              id: `seller-${selectedListing.id}`,
              name: selectedListing.sellerName,
              email: null,
              avatarUrl: selectedListing.sellerAvatarUrl,
            })
          }
        />
      )}

      {published && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl bg-[var(--ink)] p-3 text-sm text-[var(--canvas)] shadow-[var(--shadow-lg)]"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--success)] text-white">
            <Check size={16} />
          </span>
          <span className="flex-1 font-semibold">
            Published — your piece is now in the edit.
          </span>
          <button
            type="button"
            onClick={() => setPublished(false)}
            className="grid size-8 place-items-center rounded-full hover:bg-white/10"
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
