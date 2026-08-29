"use client";

import {
  ClothingAssessmentSchema,
  ListingSchema,
  type ClothingAssessment,
  type Listing,
} from "@/lib/types";

import type { FeedListing } from "./types";

export const LOCAL_LISTINGS_KEY = "reworn.demo.listings.v1";

export type PublishResult = {
  listing: FeedListing;
  persisted: boolean;
  imageStored: boolean;
};

function parseStoredListing(value: unknown): FeedListing | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Partial<FeedListing>;
  const assessment = ClothingAssessmentSchema.safeParse(item.assessment);
  const listing = ListingSchema.safeParse({
    title: item.title,
    description: item.description,
  });

  if (
    !assessment.success ||
    !listing.success ||
    typeof item.id !== "string" ||
    typeof item.publishedAt !== "string" ||
    typeof item.sellerName !== "string" ||
    !Array.isArray(item.images)
  ) {
    return null;
  }

  return {
    id: item.id,
    ...listing.data,
    category: assessment.data.category,
    conditionGrade: assessment.data.condition.grade,
    conditionScore: assessment.data.condition.score,
    publishedAt: item.publishedAt,
    sellerName: item.sellerName,
    sellerAvatarUrl: null,
    images: item.images.filter(
      (image) =>
        image &&
        typeof image.id === "string" &&
        image.kind === "front" &&
        typeof image.url === "string",
    ),
    assessment: assessment.data,
  };
}

export function readLocalListings(): FeedListing[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_LISTINGS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(parseStoredListing)
      .filter((item): item is FeedListing => item !== null)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  } catch {
    return [];
  }
}

function canvasBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

async function compressFrontImage(file: File): Promise<{
  url: string;
  width: number;
  height: number;
} | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await canvasBlob(canvas, 0.72);
    if (!blob) return null;
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    return { url, width, height };
  } catch {
    return null;
  }
}

function writeListings(listings: FeedListing[]): boolean {
  try {
    window.localStorage.setItem(LOCAL_LISTINGS_KEY, JSON.stringify(listings));
    return true;
  } catch {
    return false;
  }
}

export async function publishLocalListing(
  listingInput: Listing,
  assessmentInput: ClothingAssessment,
  sellerNameInput: string,
  frontFile: File,
): Promise<PublishResult> {
  const listing = ListingSchema.parse(listingInput);
  const assessment = ClothingAssessmentSchema.parse(assessmentInput);
  const sellerName = sellerNameInput.trim();
  if (!sellerName) throw new Error("Enter your display name before publishing.");

  const id = crypto.randomUUID();
  const compressed = await compressFrontImage(frontFile);
  const created: FeedListing = {
    id,
    ...listing,
    category: assessment.category,
    conditionGrade: assessment.condition.grade,
    conditionScore: assessment.condition.score,
    publishedAt: new Date().toISOString(),
    sellerName,
    sellerAvatarUrl: null,
    images: compressed
      ? [{ id: `${id}-front`, kind: "front", ...compressed }]
      : [],
    assessment,
  };
  const current = readLocalListings();

  if (writeListings([created, ...current])) {
    return { listing: created, persisted: true, imageStored: Boolean(compressed) };
  }

  const withoutImages = {
    ...created,
    images: [],
  };
  const compactCurrent = current.map((item) => ({ ...item, images: [] }));
  const persisted = writeListings([withoutImages, ...compactCurrent]);
  return { listing: withoutImages, persisted, imageStored: false };
}
