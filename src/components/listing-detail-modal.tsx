"use client";

import { ImageOff, Info, ShieldQuestion, Sparkles, X } from "lucide-react";
import { useEffect, useRef } from "react";

import type { FeedListing } from "@/features/marketplace/types";

import { AssessmentReview } from "./assessment-review";

type ListingDetailModalProps = {
  listing: FeedListing;
  onClose: () => void;
};

function formatLabel(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}

export function ListingDetailModal({
  listing,
  onClose,
}: ListingDetailModalProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 backdrop-blur-sm sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="listing-detail-title"
        aria-describedby="listing-detail-description"
        className="flex max-h-[96dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-[28px] bg-[var(--canvas)] shadow-[var(--shadow-lg)] sm:max-h-[92dvh] sm:rounded-[28px]"
      >
        <header className="flex items-start gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                Buyer trust report
              </p>
              {listing.isSample && (
                <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
                  Preview sample
                </span>
              )}
            </div>
            <h2
              id="listing-detail-title"
              className="mt-1 truncate text-xl font-semibold tracking-[-0.035em] sm:text-2xl"
            >
              {listing.title}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--surface-soft)] outline-none transition hover:bg-[var(--border)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            aria-label="Close listing details"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
            <div className="border-b border-[var(--border)] p-4 sm:p-6 lg:border-b-0 lg:border-r">
              {listing.images.length ? (
                <div className="grid grid-cols-2 gap-3">
                  {listing.images.map((image, index) => (
                    <figure
                      key={image.id}
                      className={`relative overflow-hidden rounded-2xl bg-[var(--surface-soft)] ${
                        listing.images.length === 1 || index === 0
                          ? "col-span-2 aspect-[4/5]"
                          : "aspect-square"
                      }`}
                    >
                      <div
                        role="img"
                        aria-label={`${listing.title}, ${image.kind} view`}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url("${image.url}")` }}
                      />
                      <figcaption className="absolute bottom-3 left-3 rounded-full bg-stone-950/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                        {formatLabel(image.kind)} view
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="grid aspect-[4/5] place-items-center rounded-2xl bg-[var(--surface-soft)] text-center text-[var(--muted)]">
                  <div>
                    <ImageOff className="mx-auto" size={26} />
                    <p className="mt-2 text-xs font-semibold">
                      No listing images available
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent-strong)]">
                    {listing.sellerAvatarUrl ? (
                      <span
                        role="img"
                        aria-label={`${listing.sellerName}'s avatar`}
                        className="size-full bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${listing.sellerAvatarUrl}")`,
                        }}
                      />
                    ) : (
                      listing.sellerName.charAt(0).toUpperCase()
                    )}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      Seller
                    </p>
                    <p className="text-sm font-semibold">{listing.sellerName}</p>
                  </div>
                </div>
                <p
                  id="listing-detail-description"
                  className="mt-4 text-sm leading-6 text-[var(--muted)]"
                >
                  {listing.description || "The seller did not add a description."}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              <div className="mb-5 flex flex-col gap-3 rounded-2xl bg-[var(--ink)] p-4 text-[var(--canvas)] sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
                    Listed condition
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {formatLabel(listing.conditionGrade)}
                  </p>
                </div>
                <p className="text-4xl font-semibold tracking-[-0.06em]">
                  {listing.conditionScore}
                  <span className="text-sm text-white/50">/100</span>
                </p>
              </div>

              {listing.assessment ? (
                <>
                  <div className="mb-4 flex items-center gap-2">
                    <Sparkles size={16} className="text-[var(--accent)]" />
                    <h3 className="text-sm font-semibold">
                      AI observations and photo evidence
                    </h3>
                  </div>
                  <AssessmentReview assessment={listing.assessment} />
                </>
              ) : (
                <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                  <ShieldQuestion
                    size={22}
                    className="text-[var(--accent)]"
                  />
                  <h3 className="mt-4 text-lg font-semibold">
                    No AI assessment is available
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    This listing has no validated photo-evidence report. Review
                    the seller&apos;s images and description directly before
                    making a decision.
                  </p>
                </section>
              )}

              <div className="mt-4 flex gap-2 rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-soft)] p-4 text-xs leading-5 text-[var(--muted)]">
                <Info size={16} className="mt-0.5 shrink-0" />
                <p>
                  Visual-only assessment; not an authenticity certification.
                  Findings are limited to what is visible in the supplied
                  photos and do not guarantee identity, origin, material, or
                  value.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
