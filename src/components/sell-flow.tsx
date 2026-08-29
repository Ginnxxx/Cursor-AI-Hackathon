"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect } from "react";

import { useSellFlow } from "@/features/marketplace/use-sell-flow";
import type { MarketplaceUser } from "@/features/marketplace/types";

import { AssessmentReview } from "./assessment-review";
import { GuidedPhotoGrid } from "./guided-photo-grid";

type SellFlowProps = {
  user: MarketplaceUser | null;
  onClose: () => void;
  onPublished: () => Promise<void>;
  onSignIn: () => void;
};

const STEPS = [
  { id: "photos", label: "Photos" },
  { id: "review", label: "AI review" },
  { id: "listing", label: "Listing" },
] as const;

export function SellFlow({
  user,
  onClose,
  onPublished,
  onSignIn,
}: SellFlowProps) {
  const flow = useSellFlow(onPublished);
  const stepIndex = STEPS.findIndex((item) => item.id === flow.step);
  const busy = flow.analyzing || flow.publishing;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [busy, onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/55 backdrop-blur-sm sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sell-flow-title"
        className="flex max-h-[96dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-[var(--canvas)] shadow-[var(--shadow-lg)] sm:max-h-[90dvh] sm:rounded-[28px]"
      >
        <header className="flex items-center gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
              Sell with confidence
            </p>
            <h2
              id="sell-flow-title"
              className="mt-0.5 text-lg font-semibold tracking-[-0.03em]"
            >
              Create a clothing listing
            </h2>
          </div>

          <ol className="hidden items-center gap-1.5 sm:flex">
            {STEPS.map((item, index) => (
              <li key={item.id} className="flex items-center gap-1.5">
                <span
                  className={`grid size-7 place-items-center rounded-full text-[11px] font-bold ${
                    index <= stepIndex
                      ? "bg-[var(--ink)] text-[var(--canvas)]"
                      : "bg-[var(--surface-soft)] text-[var(--muted)]"
                  }`}
                >
                  {index < stepIndex ? <Check size={13} /> : index + 1}
                </span>
                <span className="mr-1 text-xs font-semibold">{item.label}</span>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--surface-soft)] transition hover:bg-[var(--border)] disabled:opacity-40"
            aria-label="Close selling flow"
          >
            <X size={17} />
          </button>
        </header>

        <div className="h-1 bg-[var(--surface-soft)] sm:hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all"
            style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          {flow.step === "photos" && (
            <div>
              <div className="mb-5 max-w-xl">
                <h3 className="text-xl font-semibold tracking-[-0.035em]">
                  Four views, one honest listing.
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                  Add exactly one front, back, label and detail image. Clear
                  photos make the assessment more useful. JPEG, PNG or WebP;
                  up to 8 MB each.
                </p>
              </div>
              <GuidedPhotoGrid
                files={flow.files}
                previews={flow.previews}
                onChange={flow.setImage}
              />
            </div>
          )}

          {flow.step === "review" && flow.draft.assessment && (
            <div>
              <div className="mb-5 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  <Sparkles size={15} />
                  Evidence-based review
                </div>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.035em]">
                  Here&apos;s what the photos support.
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                  Check every observation. If anything looks wrong, go back and
                  retake the relevant view before continuing.
                </p>
              </div>
              <AssessmentReview assessment={flow.draft.assessment} />
            </div>
          )}

          {flow.step === "listing" && flow.draft.assessment && (
            <div className="mx-auto max-w-2xl">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  Final edit
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                  Make the listing sound like you.
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
                  The AI created a starting point from visible evidence. You
                  remain responsible for an accurate title and description.
                </p>
              </div>

              <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
                <label className="block">
                  <span className="flex justify-between text-sm font-semibold">
                    Title
                    <span className="text-xs font-normal text-[var(--muted)]">
                      {flow.draft.listing.title.length}/90
                    </span>
                  </span>
                  <input
                    value={flow.draft.listing.title}
                    onChange={(event) =>
                      flow.updateListing("title", event.target.value)
                    }
                    maxLength={90}
                    className="mt-2 h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--canvas)] px-4 text-sm outline-none transition focus:border-[var(--ink)]"
                  />
                </label>

                <label className="block">
                  <span className="flex justify-between text-sm font-semibold">
                    Description
                    <span className="text-xs font-normal text-[var(--muted)]">
                      {flow.draft.listing.description.length}/1200
                    </span>
                  </span>
                  <textarea
                    value={flow.draft.listing.description}
                    onChange={(event) =>
                      flow.updateListing("description", event.target.value)
                    }
                    maxLength={1200}
                    rows={8}
                    className="mt-2 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-4 text-sm leading-6 outline-none transition focus:border-[var(--ink)]"
                  />
                </label>

                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 font-semibold">
                    {flow.draft.assessment.category}
                  </span>
                  <span className="rounded-full bg-[var(--surface-soft)] px-3 py-1.5 font-semibold">
                    {flow.draft.assessment.condition.grade.replaceAll("_", " ")}
                  </span>
                  <span className="rounded-full bg-[var(--success-soft)] px-3 py-1.5 font-semibold text-[var(--success)]">
                    {flow.draft.assessment.condition.score}/100 condition
                  </span>
                </div>
              </div>

              {!user && (
                <div className="mt-4 rounded-2xl border border-[var(--warning-border)] bg-[var(--warning-soft)] p-4">
                  <p className="text-sm font-semibold">
                    Sign in to publish this listing
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    Google sign-in redirects away from this page, so you may
                    need to reselect your photos when you return.
                  </p>
                </div>
              )}
            </div>
          )}

          {flow.error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
            >
              {flow.error}
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 sm:px-6">
          {flow.step === "photos" ? (
            <p className="hidden text-xs text-[var(--muted)] sm:block">
              {Object.values(flow.files).filter(Boolean).length} of 4 added
            </p>
          ) : (
            <button
              type="button"
              onClick={() =>
                flow.setStep(flow.step === "listing" ? "review" : "photos")
              }
              disabled={busy}
              className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold transition hover:bg-[var(--surface-soft)] disabled:opacity-50"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          )}

          <div className="ml-auto">
            {flow.step === "photos" && (
              <button
                type="button"
                onClick={() => void flow.analyze()}
                disabled={busy}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--canvas)] transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
              >
                {flow.analyzing ? (
                  <LoaderCircle className="animate-spin" size={17} />
                ) : (
                  <Sparkles size={17} />
                )}
                {flow.analyzing ? "Reviewing photos..." : "Analyze item"}
              </button>
            )}
            {flow.step === "review" && (
              <button
                type="button"
                onClick={() => flow.setStep("listing")}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--canvas)] transition hover:-translate-y-0.5"
              >
                Edit listing
                <ArrowRight size={16} />
              </button>
            )}
            {flow.step === "listing" &&
              (user ? (
                <button
                  type="button"
                  onClick={() => void flow.submit()}
                  disabled={busy}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[var(--accent-strong)] disabled:translate-y-0 disabled:opacity-60"
                >
                  {flow.publishing && (
                    <LoaderCircle className="animate-spin" size={17} />
                  )}
                  {flow.publishing ? "Publishing..." : "Publish listing"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--canvas)]"
                >
                  <span className="grid size-5 place-items-center rounded-full bg-white font-bold text-[#4285f4]">
                    G
                  </span>
                  Continue with Google
                </button>
              ))}
          </div>
        </footer>
      </section>
    </div>
  );
}
