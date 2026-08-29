import { ArrowUpRight, BadgeCheck } from "lucide-react";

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

  return (
    <article className="group min-w-0">
      <button
        type="button"
        onClick={() => onOpen(listing)}
        aria-label={`View details and condition evidence for ${listing.title}`}
        className="block w-full rounded-[var(--radius-card)] text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--canvas)]"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(145deg,#eee9e0,#d8d0c2)]">
          {primaryImage && (
            <div
              role="img"
              aria-label={`${listing.title}, ${primaryImage.kind} view`}
              className="absolute inset-0 bg-cover bg-center transition duration-700 ease-out group-hover:scale-[1.035]"
              style={{ backgroundImage: `url("${primaryImage.url}")` }}
            />
          )}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
            <span className="rounded-full bg-white/88 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-700 backdrop-blur">
              {listing.category}
            </span>
            <span className="grid size-9 translate-y-1 place-items-center rounded-full bg-white/90 opacity-0 shadow-sm backdrop-blur transition group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
              <ArrowUpRight size={16} />
            </span>
          </div>
          {listing.isSample && (
            <span className="absolute bottom-3 left-3 rounded-full bg-stone-950/78 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
              Sample
            </span>
          )}
        </div>

        <div className="px-1 pt-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-semibold tracking-[-0.015em]">
                {listing.title}
              </h3>
              <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                {formatGrade(listing.conditionGrade)} · {listing.sellerName}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--success-soft)] px-2 py-1 text-[11px] font-bold text-[var(--success)]">
              <BadgeCheck size={13} />
              {listing.conditionScore}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
