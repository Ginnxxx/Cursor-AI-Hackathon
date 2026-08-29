"use client";

import { useCallback, useEffect, useState } from "react";

import { SAMPLE_LISTINGS } from "./data";
import {
  LOCAL_LISTINGS_KEY,
  readLocalListings,
} from "./local-listings";
import type { FeedListing, FeedMode } from "./types";

export function useMarketplaceFeed() {
  const [listings, setListings] = useState<FeedListing[]>(SAMPLE_LISTINGS);
  const [mode, setMode] = useState<FeedMode>("samples");

  const refresh = useCallback(() => {
    const local = readLocalListings();
    setListings(local.length ? local : SAMPLE_LISTINGS);
    setMode(local.length ? "local" : "samples");
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(refresh, 0);
    const syncAcrossTabs = (event: StorageEvent) => {
      if (event.key === LOCAL_LISTINGS_KEY) refresh();
    };
    window.addEventListener("storage", syncAcrossTabs);
    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener("storage", syncAcrossTabs);
    };
  }, [refresh]);

  const addListing = useCallback((listing: FeedListing) => {
    setListings((current) => [
      listing,
      ...current.filter((item) => !item.isSample && item.id !== listing.id),
    ]);
    setMode("local");
  }, []);

  return { listings, mode, refresh, addListing };
}
