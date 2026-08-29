import type { GuidedImageKey } from "@/lib/types";

export const GUIDED_IMAGE_KEYS = [
  "front",
  "back",
  "label",
  "detail",
] as const satisfies readonly GuidedImageKey[];

export const ACCEPTED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AcceptedImageMimeType =
  (typeof ACCEPTED_IMAGE_MIME_TYPES)[number];

export type GuidedImage = {
  key: GuidedImageKey;
  mimeType: AcceptedImageMimeType;
  bytes: Uint8Array;
};

