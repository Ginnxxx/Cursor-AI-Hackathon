"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  GuidedImageKeySchema,
  ListingSchema,
  type GuidedImageKey,
} from "@/lib/types";

import {
  analyzeGuidedImages,
  MarketplaceRequestError,
  publishListing,
} from "./data";
import type {
  GuidedFiles,
  GuidedPreviews,
  SellDraft,
  SellStep,
} from "./types";

const EMPTY_FILES: GuidedFiles = {
  front: null,
  back: null,
  label: null,
  detail: null,
};

const EMPTY_PREVIEWS: GuidedPreviews = {
  front: null,
  back: null,
  label: null,
  detail: null,
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export const GUIDED_UPLOADS: Array<{
  key: GuidedImageKey;
  label: string;
  instruction: string;
}> = [
  {
    key: "front",
    label: "Front",
    instruction: "Lay flat or hang straight in even light.",
  },
  {
    key: "back",
    label: "Back",
    instruction: "Capture the whole garment edge to edge.",
  },
  {
    key: "label",
    label: "Label",
    instruction: "Make brand, size and material text readable.",
  },
  {
    key: "detail",
    label: "Detail",
    instruction: "Show wear, texture, or the most notable feature.",
  },
];

const EMPTY_DRAFT: SellDraft = {
  assessment: null,
  listing: { title: "", description: "" },
};

function errorText(error: unknown, fallback: string) {
  if (error instanceof MarketplaceRequestError || error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export function useSellFlow(onPublished: () => Promise<void> | void) {
  const [step, setStep] = useState<SellStep>("photos");
  const [files, setFiles] = useState<GuidedFiles>(EMPTY_FILES);
  const [previews, setPreviews] =
    useState<GuidedPreviews>(EMPTY_PREVIEWS);
  const [draft, setDraft] = useState<SellDraft>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const previewUrls = useRef<GuidedPreviews>(EMPTY_PREVIEWS);

  useEffect(
    () => () => {
      Object.values(previewUrls.current).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    },
    [],
  );

  const setImage = useCallback((key: GuidedImageKey, file: File | null) => {
    setError(null);

    if (file && !ACCEPTED_TYPES.has(file.type)) {
      setError(`${key}: choose a JPEG, PNG, or WebP image.`);
      return;
    }
    if (file && file.size > MAX_IMAGE_BYTES) {
      setError(`${key}: image must be 8 MB or smaller.`);
      return;
    }
    if (file && file.size === 0) {
      setError(`${key}: image cannot be empty.`);
      return;
    }

    const previous = previewUrls.current[key];
    if (previous) URL.revokeObjectURL(previous);
    const nextPreview = file ? URL.createObjectURL(file) : null;
    previewUrls.current = { ...previewUrls.current, [key]: nextPreview };
    setPreviews((current) => ({ ...current, [key]: nextPreview }));
    setFiles((current) => ({ ...current, [key]: file }));
  }, []);

  const analyze = useCallback(async () => {
    const missing = GuidedImageKeySchema.options.filter((key) => !files[key]);
    if (missing.length) {
      setError(`Add all four photos. Missing: ${missing.join(", ")}.`);
      return;
    }

    setAnalyzing(true);
    setError(null);
    try {
      const assessment = await analyzeGuidedImages(files);
      setDraft({
        assessment,
        listing: { ...assessment.listing },
      });
      setStep("review");
    } catch (requestError) {
      setError(
        errorText(
          requestError,
          "We could not analyze these photos. Please try again.",
        ),
      );
    } finally {
      setAnalyzing(false);
    }
  }, [files]);

  const updateListing = useCallback(
    (field: "title" | "description", value: string) => {
      setError(null);
      setDraft((current) => ({
        ...current,
        listing: { ...current.listing, [field]: value },
      }));
    },
    [],
  );

  const submit = useCallback(async () => {
    if (!draft.assessment) {
      setError("Analyze your photos before publishing.");
      return;
    }

    const parsedListing = ListingSchema.safeParse(draft.listing);
    if (!parsedListing.success) {
      setError(parsedListing.error.issues[0]?.message ?? "Check your listing.");
      return;
    }

    setPublishing(true);
    setError(null);
    try {
      await publishListing(parsedListing.data, draft.assessment, files);
      await onPublished();
    } catch (requestError) {
      setError(
        errorText(
          requestError,
          "Your listing could not be published. Please try again.",
        ),
      );
    } finally {
      setPublishing(false);
    }
  }, [draft, files, onPublished]);

  const reset = useCallback(() => {
    Object.values(previewUrls.current).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    previewUrls.current = EMPTY_PREVIEWS;
    setPreviews(EMPTY_PREVIEWS);
    setFiles(EMPTY_FILES);
    setDraft(EMPTY_DRAFT);
    setStep("photos");
    setError(null);
    setAnalyzing(false);
    setPublishing(false);
  }, []);

  return {
    step,
    setStep,
    files,
    previews,
    draft,
    error,
    analyzing,
    publishing,
    setImage,
    analyze,
    updateListing,
    submit,
    reset,
  };
}
