"use client";

import Image from "next/image";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";

export type Listing = {
  id: number;
  title: string;
  category: "Shirt" | "Pants";
  price: number;
  condition: string;
  size: string;
  image: string;
  seller: string;
  sellerAvatar: string;
  location: string;
  assessment: string;
  featured?: boolean;
};

export function ListingCard({ listing }: { listing: Listing }) {
  const [saved, setSaved] = useState(false);

  return (
    <article className="listing-card">
      <div className="listing-image-wrap">
        <Image
          src={listing.image}
          alt={`${listing.title}, ${listing.category.toLowerCase()}`}
          fill
          sizes="(max-width: 640px) 86vw, (max-width: 1100px) 42vw, 280px"
          className="listing-image"
        />
        <div className="listing-badges">
          <span className="ai-badge">
            <Sparkles size={13} fill="currentColor" />
            AI-assessed
          </span>
          {listing.featured && <span className="featured-badge">Editor&apos;s pick</span>}
        </div>
        <button
          type="button"
          className={`save-button ${saved ? "is-saved" : ""}`}
          aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
          aria-pressed={saved}
          onClick={() => setSaved((value) => !value)}
        >
          <Heart size={19} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="listing-content">
        <div className="listing-topline">
          <span>{listing.category}</span>
          <span aria-hidden="true">•</span>
          <span>Size {listing.size}</span>
        </div>
        <h3>{listing.title}</h3>
        <p className="listing-price">${listing.price}</p>

        <div className="condition-row">
          <ShieldCheck size={16} />
          <div>
            <strong>{listing.condition}</strong>
            <span>{listing.assessment}</span>
          </div>
        </div>

        <div className="seller-row">
          <Image
            src={listing.sellerAvatar}
            alt=""
            width={30}
            height={30}
            className="seller-avatar"
          />
          <div>
            <strong>{listing.seller}</strong>
            <span>{listing.location}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
