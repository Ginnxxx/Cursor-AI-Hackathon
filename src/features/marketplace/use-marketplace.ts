"use client";

import type { User } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";

import { signInWithGoogle, signOut } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/browser";

import {
  fetchListings,
  MarketplaceRequestError,
  SAMPLE_LISTINGS,
} from "./data";
import type { FeedListing, FeedMode, MarketplaceUser } from "./types";

function toMarketplaceUser(user: User | null): MarketplaceUser | null {
  if (!user) return null;

  return {
    id: user.id,
    email: user.email ?? null,
    name:
      user.user_metadata.full_name ??
      user.user_metadata.name ??
      user.email?.split("@")[0] ??
      "Seller",
    avatarUrl:
      user.user_metadata.avatar_url ?? user.user_metadata.picture ?? null,
  };
}

export function useMarketplaceAuth(initialUser: MarketplaceUser | null) {
  const [user, setUser] = useState(initialUser);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authPending, setAuthPending] = useState(false);

  useEffect(() => {
    const client = createClient();
    if (!client) return;

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      setUser(toMarketplaceUser(session?.user ?? null));
    });

    return () => subscription.unsubscribe();
  }, []);

  const continueWithGoogle = useCallback(async () => {
    setAuthPending(true);
    setAuthError(null);
    try {
      const { error } = await signInWithGoogle("/");
      if (error) throw error;
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Unable to start sign in.",
      );
      setAuthPending(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    setAuthPending(true);
    setAuthError(null);
    try {
      const { error } = await signOut();
      if (error) throw error;
      setUser(null);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    } finally {
      setAuthPending(false);
    }
  }, []);

  return {
    user,
    authError,
    authPending,
    continueWithGoogle,
    logOut,
  };
}

export function useMarketplaceFeed() {
  const [listings, setListings] = useState<FeedListing[]>(SAMPLE_LISTINGS);
  const [mode, setMode] = useState<FeedMode>("live");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const liveListings = await fetchListings();
      setListings(liveListings);
      setMode("live");
    } catch (error) {
      setListings(SAMPLE_LISTINGS);
      setMode(
        error instanceof MarketplaceRequestError && error.status === 503
          ? "sample-setup"
          : "sample-unavailable",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchListings()
      .then((liveListings) => {
        if (!active) return;
        setListings(liveListings);
        setMode("live");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setListings(SAMPLE_LISTINGS);
        setMode(
          error instanceof MarketplaceRequestError && error.status === 503
            ? "sample-setup"
            : "sample-unavailable",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { listings, mode, loading, refresh };
}
