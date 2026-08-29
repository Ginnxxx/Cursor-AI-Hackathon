"use client";

import {
  ArrowDown,
  Check,
  Leaf,
  RefreshCw,
  ShieldCheck,
  Sparkles,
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

import { ListingCard } from "./listing-card";
import { ListingDetailModal } from "./listing-detail-modal";
import { MarketplaceHeader } from "./marketplace-header";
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

  return (
    <div id="top" className="min-h-dvh bg-[var(--canvas)]">
      <MarketplaceHeader
        user={auth.user}
        authPending={auth.authPending}
        authError={auth.authError}
        query={query}
        onQueryChange={setQuery}
        onSell={() => setSellOpen(true)}
        onSignIn={() => void auth.continueWithGoogle()}
        onSignOut={() => void auth.logOut()}
      />

      <main>
        <section className="relative overflow-hidden border-b border-[var(--border)]">
          <div className="pointer-events-none absolute -right-40 -top-56 size-[620px] rounded-full bg-[radial-gradient(circle,var(--accent-soft),transparent_68%)]" />
          <div className="mx-auto grid max-w-[1480px] gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:items-end lg:px-8 lg:py-24">
            <div className="relative max-w-3xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold shadow-sm">
                <Leaf size={14} className="text-[var(--success)]" />
                Clothing worth another chapter
              </p>
              <h1 className="max-w-3xl text-[clamp(3.2rem,8vw,7.5rem)] font-semibold leading-[0.87] tracking-[-0.075em]">
                Find the
                <span className="block font-serif font-normal italic text-[var(--accent)]">
                  well worn.
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg sm:leading-8">
                A focused marketplace for pre-loved shirts and pants, with
                photo-based condition reviews that show their evidence.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#feed"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--canvas)] transition hover:-translate-y-0.5"
                >
                  Explore the edit
                  <ArrowDown size={16} />
                </a>
                <button
                  type="button"
                  onClick={() => setSellOpen(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 text-sm font-semibold transition hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <Sparkles size={16} className="text-[var(--accent)]" />
                  List with AI guidance
                </button>
              </div>
              {!auth.user && (
                <button
                  type="button"
                  onClick={() => void auth.continueWithGoogle()}
                  disabled={auth.authPending}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-50 sm:hidden"
                >
                  <span className="grid size-5 place-items-center rounded-full border border-[var(--border)] bg-white font-bold text-[#4285f4]">
                    G
                  </span>
                  Continue with Google
                </button>
              )}
            </div>

            <div className="relative lg:justify-self-end">
              <div className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-[1.15fr_.85fr]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-[#ccbca6]">
                  <div
                    role="img"
                    aria-label="Curated neutral second-hand shirt"
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                      backgroundImage:
                        'url("https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1100&q=90")',
                    }}
                  />
                  <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold backdrop-blur">
                    Shirts
                  </span>
                </div>
                <div className="flex flex-col gap-3 pt-8 sm:pt-12">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-[#4d4a48]">
                    <div
                      role="img"
                      aria-label="Curated second-hand pants"
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage:
                          'url("https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=900&q=90")',
                      }}
                    />
                  </div>
                  <div className="rounded-[22px] bg-[var(--accent)] p-4 text-white sm:p-5">
                    <ShieldCheck size={21} />
                    <p className="mt-8 text-sm font-semibold leading-5">
                      Evidence shown.
                      <br />
                      Uncertainty included.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="feed"
          className="mx-auto max-w-[1480px] scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
                Freshly listed
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.055em] sm:text-4xl">
                The current edit
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Only shirts and pants. Nothing outside the wardrobe.
              </p>
            </div>
            <div className="flex gap-1 rounded-full bg-[var(--surface-soft)] p-1">
              {(["all", "shirt", "pants"] as Category[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                    category === item
                      ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm"
                      : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item === "all" ? "All pieces" : `${item}s`}
                </button>
              ))}
            </div>
          </div>

          {feed.mode !== "live" && (
            <div
              className={`mt-8 flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                feed.mode === "sample-setup"
                  ? "border-[var(--warning-border)] bg-[var(--warning-soft)]"
                  : "border-[var(--border)] bg-[var(--surface-soft)]"
              }`}
            >
              <div>
                <p className="text-sm font-semibold">
                  {feed.mode === "sample-setup"
                    ? "Preview mode — marketplace setup needed"
                    : "Live listings are temporarily unavailable"}
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                  {feed.mode === "sample-setup"
                    ? "These local sample pieces keep the public feed useful. Add the Supabase public configuration to load and publish real listings."
                    : "We’re showing sample pieces while the listing service reconnects."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void feed.refresh()}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold sm:self-auto"
              >
                <RefreshCw size={13} />
                Try live feed
              </button>
            </div>
          )}

          {feed.loading && (
            <div className="mt-8 flex items-center gap-2 text-xs text-[var(--muted)]">
              <RefreshCw size={13} className="animate-spin" />
              Checking for fresh listings...
            </div>
          )}

          {visibleListings.length ? (
            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:gap-x-6">
              {visibleListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onOpen={setSelectedListing}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-3xl border border-dashed border-[var(--border-strong)] px-5 py-16 text-center">
              <p className="text-lg font-semibold">No pieces match that edit.</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Try a broader search or switch categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                }}
                className="mt-4 text-sm font-semibold underline underline-offset-4"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="mx-4 mb-4 overflow-hidden rounded-[32px] bg-[var(--ink)] text-[var(--canvas)] sm:mx-6 sm:mb-6 lg:mx-8 lg:mb-8">
          <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 sm:px-10 lg:grid-cols-[1fr_auto] lg:items-center lg:px-14 lg:py-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/50">
                Ready to recirculate?
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.055em] sm:text-5xl">
                Four photos. A clearer story.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-white/60">
                Our guided flow turns visible evidence into an editable listing
                while keeping uncertainty out in the open.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSellOpen(true)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--canvas)] px-6 text-sm font-semibold text-[var(--ink)] transition hover:-translate-y-0.5"
            >
              Start a listing
              <Sparkles size={16} />
            </button>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1480px] flex-col gap-2 px-4 py-8 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© 2026 Reworn. A clothing-only second-hand marketplace.</p>
        <p>Visual assessments inform; they do not certify authenticity.</p>
      </footer>

      {sellOpen && (
        <SellFlow
          user={auth.user}
          onClose={() => setSellOpen(false)}
          onPublished={handlePublished}
          onSignIn={() => void auth.continueWithGoogle()}
        />
      )}

      {selectedListing && (
        <ListingDetailModal
          listing={selectedListing}
          onClose={handleCloseListing}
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
