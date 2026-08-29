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
} from "./data";
import { publishLocalListing, type PublishResult } from "./local-listings";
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

const EMPTY_DRAFT: SellDraft = {
  assessment: null,
  listing: { title: "", description: "" },
  sellerName: "",
};

function errorText(error: unknown, fallback: string) {
  if (error instanceof MarketplaceRequestError || error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export function useSellFlow(
  onPublished: (result: PublishResult) => Promise<void> | void,
) {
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
        sellerName: "",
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

  const updateSellerName = useCallback((value: string) => {
    setError(null);
    setDraft((current) => ({ ...current, sellerName: value }));
  }, []);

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
    if (!draft.sellerName.trim()) {
      setError("Enter your display name before publishing.");
      return;
    }

    const frontFile = files.front;
    if (!frontFile) {
      setError("The front photo is required to publish.");
      return;
    }

    setPublishing(true);
    setError(null);
    try {
      const result = await publishLocalListing(
        parsedListing.data,
        draft.assessment,
        draft.sellerName,
        frontFile,
      );
      await onPublished(result);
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
    updateSellerName,
    submit,
    reset,
  };
}
