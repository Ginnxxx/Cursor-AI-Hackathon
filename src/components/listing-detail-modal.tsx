"use client";

import {
  ImageOff,
  MessageCircle,
  Send,
  ShieldQuestion,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";

import type { FeedListing } from "@/features/marketplace/types";

import { AssessmentReview } from "./assessment-review";

type ListingDetailModalProps = {
  listing: FeedListing;
  onClose: () => void;
  onViewSeller: () => void;
};

function formatLabel(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}

export function ListingDetailModal({
  listing,
  onClose,
  onViewSeller,
}: ListingDetailModalProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const sellerRating = Math.max(
    1,
    Math.min(5, Math.round(listing.conditionScore / 20)),
  );

  function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextComment = comment.trim();
    if (!nextComment) return;
    setComments((current) => [...current, nextComment]);
    setComment("");
  }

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
        className="flex max-h-[96dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-[28px] bg-[var(--canvas)] shadow-[var(--shadow-lg)] sm:max-h-[92dvh] sm:rounded-[28px]"
      >
        <header className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 sm:flex-nowrap sm:gap-4 sm:px-6">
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
            type="button"
            onClick={onViewSeller}
            className="order-3 flex w-full shrink-0 items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-1.5 pr-3 text-left transition hover:border-[var(--green-200)] hover:bg-[var(--green-50)] sm:order-none sm:w-auto"
            aria-label={`View ${listing.sellerName}'s profile`}
          >
            <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent-strong)]">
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
              <p className="max-w-28 truncate text-xs font-semibold">
                {listing.sellerName}
              </p>
              <span
                className="mt-0.5 flex gap-0.5 text-[#d09a32]"
                aria-label={`Seller rating ${sellerRating} out of 5`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={10}
                    fill={index < sellerRating ? "currentColor" : "none"}
                  />
                ))}
              </span>
            </div>
          </button>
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
          <div className="grid lg:grid-cols-[minmax(0,.78fr)_minmax(0,1.22fr)]">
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
                  <AssessmentReview assessment={listing.assessment} compact />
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

              <section className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex items-center gap-2">
                  <MessageCircle size={17} className="text-[var(--accent)]" />
                  <h3 className="text-sm font-semibold">Comments</h3>
                </div>

                {comments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {comments.map((item, index) => (
                      <p
                        key={`${item}-${index}`}
                        className="rounded-xl bg-[var(--surface-soft)] px-3 py-2 text-xs leading-5 text-[var(--muted)]"
                      >
                        {item}
                      </p>
                    ))}
                  </div>
                )}

                <form
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                  onSubmit={handleCommentSubmit}
                >
                  <label className="sr-only" htmlFor={`comment-${listing.id}`}>
                    Add a comment
                  </label>
                  <textarea
                    id={`comment-${listing.id}`}
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Ask the seller or leave a comment..."
                    rows={2}
                    className="min-h-12 flex-1 resize-y rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
                  />
                  <button
                    type="submit"
                    disabled={!comment.trim()}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--green-900)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--green-700)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Send size={15} />
                    Post
                  </button>
                </form>
              </section>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
