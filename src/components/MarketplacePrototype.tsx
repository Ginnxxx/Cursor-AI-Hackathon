"use client";

import {
  ArrowRight,
  Camera,
  Check,
  Compass,
  Heart,
  Home,
  Plus,
  ShieldCheck,
  Shirt,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ListingCard, type Listing } from "./ListingCard";
import { MarketplaceHeader } from "./MarketplaceHeader";
import { MarketplaceSidebar } from "./MarketplaceSidebar";

const listings: Listing[] = [
  {
    id: 1,
    title: "Sage linen camp shirt",
    category: "Shirt",
    price: 38,
    condition: "Excellent visible condition",
    size: "M",
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=88",
    seller: "Maya Chen",
    sellerAvatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
    location: "Brooklyn, NY",
    assessment: "No obvious visual inconsistencies",
    featured: true,
  },
  {
    id: 2,
    title: "Vintage straight-leg denim",
    category: "Pants",
    price: 56,
    condition: "Good visible condition",
    size: "30",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=88",
    seller: "Theo Martin",
    sellerAvatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
    location: "Portland, OR",
    assessment: "Light wear near front pockets",
  },
  {
    id: 3,
    title: "Cloud white everyday tee",
    category: "Shirt",
    price: 24,
    condition: "Excellent visible condition",
    size: "S",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=88",
    seller: "Nora Bell",
    sellerAvatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
    location: "Austin, TX",
    assessment: "No visible stains or holes",
  },
  {
    id: 4,
    title: "Washed black relaxed jeans",
    category: "Pants",
    price: 44,
    condition: "Good visible condition",
    size: "32",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=88",
    seller: "Alex Rivera",
    sellerAvatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
    location: "Queens, NY",
    assessment: "Even fading, no visible defects",
  },
  {
    id: 5,
    title: "Oxford sky-blue shirt",
    category: "Shirt",
    price: 42,
    condition: "Very good visible condition",
    size: "L",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=88",
    seller: "Jules Park",
    sellerAvatar:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80",
    location: "Seattle, WA",
    assessment: "Minor collar creasing only",
  },
  {
    id: 6,
    title: "Sand tailored trousers",
    category: "Pants",
    price: 62,
    condition: "Excellent visible condition",
    size: "28",
    image:
      "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=900&q=88",
    seller: "Sam Okafor",
    sellerAvatar:
      "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=120&q=80",
    location: "Chicago, IL",
    assessment: "Clean hems and even color",
  },
];

type Category = "All" | "Shirts" | "Pants";

export function MarketplacePrototype() {
  const [category, setCategory] = useState<Category>("All");
  const [showSignIn, setShowSignIn] = useState(false);

  const visibleListings = useMemo(() => {
    if (category === "All") return listings;
    return listings.filter((listing) =>
      category === "Shirts" ? listing.category === "Shirt" : listing.category === "Pants",
    );
  }, [category]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#listings">
        Skip to listings
      </a>
      <MarketplaceSidebar />

      <div className="main-panel">
        <MarketplaceHeader onSell={() => setShowSignIn(true)} />

        <main>
          <section className="hero" id="discover">
            <div className="hero-copy">
              <span className="eyebrow">
                <Sparkles size={15} fill="currentColor" />
                A clearer way to buy pre-loved
              </span>
              <h1>Good clothes deserve another story.</h1>
              <p>
                Discover shirts and pants with guided-photo checks and transparent,
                AI-assisted condition notes.
              </p>
              <div className="hero-actions">
                <a href="#listings" className="primary-action">
                  Explore the edit
                  <ArrowRight size={17} />
                </a>
                <button type="button" className="secondary-action" onClick={() => setShowSignIn(true)}>
                  Sell from your closet
                </button>
              </div>
            </div>

            <div className="hero-visual" aria-label="How an AI-assessed listing works">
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
              <a href="#listings">
                View all <ArrowRight size={16} />
              </a>
            </div>

            <div className="category-tabs" role="group" aria-label="Filter listings by category">
              {(["All", "Shirts", "Pants"] as Category[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? "active" : ""}
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                >
                  {item === "Shirts" && <Shirt size={16} />}
                  {item}
                </button>
              ))}
            </div>

            <div className="listing-grid">
              {visibleListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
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
                Assessments describe only what is visible in the photos. They are not
                authenticity certifications, and seller notes remain clearly separate.
              </p>
            </div>
            <button type="button" onClick={() => setShowSignIn(true)}>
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
        <button type="button" className="mobile-sell" onClick={() => setShowSignIn(true)}>
          <Plus size={22} />
          <span>Sell</span>
        </button>
        <a href="#listings">
          <Heart size={20} />
          <span>Saved</span>
        </a>
        <button type="button" onClick={() => setShowSignIn(true)}>
          <UserRound size={20} />
          <span>Profile</span>
        </button>
      </nav>

      {showSignIn && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setShowSignIn(false)}>
          <section
            className="signin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signin-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Close sign in"
              onClick={() => setShowSignIn(false)}
            >
              <X size={20} />
            </button>
            <span className="modal-icon">
              <Sparkles size={22} />
            </span>
            <p className="modal-kicker">Your closet, thoughtfully listed</p>
            <h2 id="signin-title">Sign in to start selling</h2>
            <p>
              We&apos;ll guide you through four photos, then create a transparent condition
              report you can review before publishing.
            </p>
            <button type="button" className="google-button">
              <span aria-hidden="true">G</span>
              Continue with Google
            </button>
            <small>This UI prototype does not connect to authentication yet.</small>
          </section>
        </div>
      )}
    </div>
  );
}
