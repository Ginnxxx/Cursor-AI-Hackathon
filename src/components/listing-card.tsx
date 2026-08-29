import { ShieldCheck, Star } from "lucide-react";

import type { FeedListing } from "@/features/marketplace/types";

function formatGrade(grade: string) {
  return grade.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}

type ListingCardProps = {
  listing: FeedListing;
  onOpen: (listing: FeedListing) => void;
};

export function ListingCard({ listing, onOpen }: ListingCardProps) {
  const primaryImage =
    listing.images.find((image) => image.kind === "front") ?? listing.images[0];
  const condition = `${formatGrade(listing.conditionGrade)} visible condition`;
  const assessment =
    listing.assessment?.condition.summary ?? "Guided-photo condition review";
  const sellerInitials = listing.sellerName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const rating = Math.max(
    1,
    Math.min(5, Math.round(listing.conditionScore / 20)),
  );

  return (
    <article className="listing-card">
      <button
        type="button"
        onClick={() => onOpen(listing)}
        aria-label={`View details and condition evidence for ${listing.title}`}
        className="listing-open"
      >
        <div className="listing-image-wrap">
          {primaryImage && (
            <div
              role="img"
              aria-label={`${listing.title}, ${primaryImage.kind} view`}
              className="listing-image"
              style={{ backgroundImage: `url("${primaryImage.url}")` }}
            />
          )}
          <div className="listing-profile">
            <span
              className="seller-avatar"
              style={
                listing.sellerAvatarUrl
                  ? {
                      backgroundImage: `url("${listing.sellerAvatarUrl}")`,
                      backgroundPosition: "center",
                      backgroundSize: "cover",
                    }
                  : undefined
              }
            >
              {!listing.sellerAvatarUrl && sellerInitials}
            </span>
            <div>
              <strong>{listing.sellerName}</strong>
              <span
                className="profile-rating"
                aria-label={`Condition rating ${rating} out of 5`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={10}
                    fill={index < rating ? "currentColor" : "none"}
                  />
                ))}
              </span>
            </div>
          </div>
          <span className="listing-score" title="Visible condition score">
            {listing.conditionScore}
          </span>
        </div>

        <div className="listing-content">
          <div className="listing-topline">
            <span>{listing.category}</span>
            <span aria-hidden="true">•</span>
            <span>Score {listing.conditionScore}</span>
          </div>
          <h3>{listing.title}</h3>
          <p className="listing-description">{listing.description}</p>

          <div className="condition-row">
            <ShieldCheck size={16} />
            <div>
              <strong>{condition}</strong>
              <span>{assessment}</span>
            </div>
          </div>

        </div>
      </button>
    </article>
  );
}
