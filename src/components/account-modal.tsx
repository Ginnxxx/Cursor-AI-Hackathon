"use client";

import {
  Check,
  LogOut,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

import type { MarketplaceUser } from "@/features/marketplace/types";

type AccountModalProps = {
  user: MarketplaceUser | null;
  authPending: boolean;
  authError: string | null;
  initialMode?: "signin" | "signup";
  previewUser?: MarketplaceUser | null;
  onClose: () => void;
  onContinueWithGoogle: () => void;
  onSignOut: () => void;
};

const BUYER_COMMENTS = [
  {
    name: "Nora B.",
    item: "Linen camp shirt",
    date: "2 days ago",
    comment: "Exactly as described and the condition notes were very helpful.",
  },
  {
    name: "Theo M.",
    item: "Straight-leg denim",
    date: "1 week ago",
    comment: "Quick response, careful packaging, and an honest listing.",
  },
  {
    name: "Alex R.",
    item: "Oxford shirt",
    date: "3 weeks ago",
    comment: "The guided photos made it easy to buy with confidence.",
  },
];

export const DEMO_MARKETPLACE_USER: MarketplaceUser = {
  id: "profile-prototype",
  name: "Maya Chen",
  email: "maya@example.com",
  avatarUrl: null,
};

const PROFILE_POSTS = [
  {
    title: "Sage linen camp shirt",
    condition: "Excellent · 94/100",
    image:
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=500&q=82",
  },
  {
    title: "Vintage straight-leg denim",
    condition: "Good · 86/100",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=500&q=82",
  },
  {
    title: "Everyday oxford shirt",
    condition: "Like new · 97/100",
    image:
      "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=500&q=82",
  },
];

export function AccountModal({
  user,
  authPending,
  authError,
  initialMode = "signin",
  previewUser = null,
  onClose,
  onContinueWithGoogle,
  onSignOut,
}: AccountModalProps) {
  const [authMode, setAuthMode] = useState<"signin" | "signup">(initialMode);
  const displayUser = user ?? previewUser;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !authPending) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [authPending, onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#142019]/65 backdrop-blur-sm sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !authPending) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        className="relative max-h-[94dvh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] border border-white/70 bg-[var(--surface)] shadow-[0_30px_90px_rgba(20,32,25,.3)] sm:rounded-[28px]"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={authPending}
          className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-[var(--surface-soft)] transition hover:bg-[var(--green-100)] disabled:opacity-50"
          aria-label="Close account"
        >
          <X size={18} />
        </button>

        {displayUser ? (
          <ProfileView
            user={displayUser}
            authPending={authPending}
            isPrototype={!user}
            onSignOut={user ? onSignOut : onClose}
          />
        ) : (
          <div className="grid min-h-[520px] md:grid-cols-[.9fr_1.1fr]">
            <div className="hidden flex-col justify-between overflow-hidden rounded-l-[28px] bg-[var(--green-900)] p-8 text-white md:flex">
              <div>
                <span className="grid size-11 place-items-center rounded-2xl bg-white/10">
                  <Sparkles size={21} />
                </span>
                <h2 className="mt-7 font-[var(--font-display)] text-3xl font-bold leading-tight tracking-[-0.05em]">
                  Give good clothes another story.
                </h2>
                <p className="mt-4 text-sm leading-6 text-white/65">
                  Join a marketplace built around clear photos, honest
                  condition notes, and thoughtful resale.
                </p>
              </div>
              <div className="space-y-3 text-xs font-semibold text-white/80">
                {[
                  "Save pieces you love",
                  "Comment and connect with sellers",
                  "Create AI-assisted listings",
                ].map((item) => (
                  <p key={item} className="flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-full bg-white/10">
                      <Check size={12} />
                    </span>
                    {item}
                  </p>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center p-6 pt-16 sm:p-10">
              <div className="inline-flex w-fit rounded-xl bg-[var(--green-50)] p-1">
                {(["signin", "signup"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAuthMode(mode)}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                      authMode === mode
                        ? "bg-white text-[var(--green-900)] shadow-sm"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    {mode === "signin" ? "Sign in" : "Create account"}
                  </button>
                ))}
              </div>

              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--green-700)]">
                {authMode === "signin" ? "Welcome back" : "Join Pyan Thone"}
              </p>
              <h2
                id="account-modal-title"
                className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-[-0.05em]"
              >
                {authMode === "signin"
                  ? "Continue your closet."
                  : "Start your next chapter."}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                {authMode === "signin"
                  ? "Sign in to save items, talk with sellers, and manage your listings."
                  : "Create your profile and start buying or selling thoughtfully assessed clothes."}
              </p>

              <button
                type="button"
                onClick={onContinueWithGoogle}
                disabled={authPending}
                className="mt-7 flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--line)] bg-white text-sm font-bold shadow-[var(--shadow-sm)] transition hover:border-[var(--green-200)] hover:bg-[var(--green-50)] disabled:cursor-wait disabled:opacity-60"
              >
                <span className="font-[Arial] text-lg font-bold text-[#4285f4]">
                  G
                </span>
                {authPending
                  ? "Connecting..."
                  : authMode === "signin"
                    ? "Continue with Google"
                    : "Sign up with Google"}
              </button>

              {authError && (
                <p className="mt-3 rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">
                  {authError}
                </p>
              )}

              <div className="mt-6 flex items-start gap-2 border-t border-[var(--line)] pt-5 text-[11px] leading-5 text-[var(--muted)]">
                <ShieldCheck size={15} className="mt-0.5 shrink-0" />
                Your account uses secure Google authentication. We never post
                without your permission.
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function ProfileView({
  user,
  authPending,
  isPrototype,
  onSignOut,
}: {
  user: MarketplaceUser;
  authPending: boolean;
  isPrototype: boolean;
  onSignOut: () => void;
}) {
  const initials = user.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="p-5 pt-16 sm:p-8">
      <div className="flex flex-col gap-5 rounded-3xl bg-[linear-gradient(135deg,var(--green-50),var(--surface-soft))] p-5 sm:flex-row sm:items-center">
        <span
          className="grid size-20 shrink-0 place-items-center rounded-3xl border-4 border-white bg-[var(--green-100)] bg-cover bg-center text-xl font-bold text-[var(--green-900)] shadow-[var(--shadow-md)]"
          style={
            user.avatarUrl
              ? { backgroundImage: `url("${user.avatarUrl}")` }
              : undefined
          }
        >
          {!user.avatarUrl && initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--green-700)]">
            {isPrototype ? "Prototype seller profile" : "Seller profile"}
          </p>
          <h2
            id="account-modal-title"
            className="mt-1 truncate font-[var(--font-display)] text-2xl font-bold tracking-[-0.04em]"
          >
            {user.name}
          </h2>
          <p className="truncate text-sm text-[var(--muted)]">{user.email}</p>
          <div className="mt-2 flex items-center gap-1 text-[#d09a32]">
            {Array.from({ length: 5 }, (_, index) => (
              <Star key={index} size={13} fill="currentColor" />
            ))}
            <span className="ml-1 text-xs font-bold text-[var(--ink)]">5.0</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          disabled={authPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-white px-4 text-xs font-bold transition hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] disabled:opacity-50"
        >
          {isPrototype ? <X size={15} /> : <LogOut size={15} />}
          {authPending
            ? "Please wait..."
            : isPrototype
              ? "Close preview"
              : "Sign out"}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { value: "12", label: "Items sold", Icon: ShoppingBag },
          { value: "5.0", label: "Seller rating", Icon: Star },
          { value: "24", label: "Helpful notes", Icon: MessageCircle },
        ].map(({ value, label, Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-[var(--line)] bg-white p-3 sm:p-4"
          >
            <Icon size={16} className="text-[var(--green-700)]" />
            <p className="mt-3 text-xl font-bold tracking-[-0.04em]">{value}</p>
            <p className="text-[10px] text-[var(--muted)] sm:text-xs">{label}</p>
          </div>
        ))}
      </div>

      <section className="mt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--green-700)]">
              Seller closet
            </p>
            <h3 className="mt-1 font-[var(--font-display)] text-xl font-bold tracking-[-0.035em]">
              Posts by {user.name.split(" ")[0]}
            </h3>
          </div>
          <span className="text-xs font-semibold text-[var(--muted)]">
            {PROFILE_POSTS.length} active
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PROFILE_POSTS.map((post) => (
            <article
              key={post.title}
              className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white"
            >
              <div
                role="img"
                aria-label={post.title}
                className="aspect-[4/3] bg-[var(--surface-soft)] bg-cover bg-center"
                style={{ backgroundImage: `url("${post.image}")` }}
              />
              <div className="p-3">
                <h4 className="truncate text-xs font-bold">{post.title}</h4>
                <p className="mt-1 text-[10px] text-[var(--green-700)]">
                  {post.condition}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--green-700)]">
              Community feedback
            </p>
            <h3 className="mt-1 font-[var(--font-display)] text-xl font-bold tracking-[-0.035em]">
              Buyer comments
            </h3>
          </div>
          <span className="rounded-full bg-[var(--green-100)] px-3 py-1 text-[11px] font-bold text-[var(--green-900)]">
            Prototype
          </span>
        </div>

        <div className="mt-3 grid gap-3">
          {BUYER_COMMENTS.map((review) => (
            <article
              key={`${review.name}-${review.item}`}
              className="rounded-2xl border border-[var(--line)] bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--green-100)] text-xs font-bold text-[var(--green-900)]">
                  {review.name.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold">{review.name}</p>
                      <p className="text-[10px] text-[var(--muted)]">
                        Purchased {review.item}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="flex text-[#d09a32]">
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star key={index} size={10} fill="currentColor" />
                        ))}
                      </span>
                      <p className="mt-1 text-[9px] text-[var(--muted)]">
                        {review.date}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                    “{review.comment}”
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
