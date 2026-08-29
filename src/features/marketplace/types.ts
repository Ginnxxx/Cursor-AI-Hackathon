import type { ClothingAssessment, GuidedImageKey, Listing } from "@/lib/types";

export type MarketplaceUser = {
  id: string;
  email: string | null;
  name: string;
  avatarUrl: string | null;
};

export type FeedListingImage = {
  id: string;
  kind: GuidedImageKey;
  url: string;
  width: number | null;
  height: number | null;
};

export type FeedListing = {
  id: string;
  title: string;
  description: string;
  category: "shirt" | "pants";
  conditionGrade: ClothingAssessment["condition"]["grade"];
  conditionScore: number;
  publishedAt: string;
  sellerName: string;
  sellerAvatarUrl: string | null;
  images: FeedListingImage[];
  assessment?: ClothingAssessment;
  isSample?: boolean;
};

export type FeedMode = "live" | "sample-setup" | "sample-unavailable";

export type GuidedFiles = Record<GuidedImageKey, File | null>;
export type GuidedPreviews = Record<GuidedImageKey, string | null>;

export type SellStep = "photos" | "review" | "listing";

export type SellDraft = {
  assessment: ClothingAssessment | null;
  listing: Listing;
};
