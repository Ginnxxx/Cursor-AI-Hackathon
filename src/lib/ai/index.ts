import {
  ClothingAssessmentSchema,
  type ClothingAssessment,
  type ClothingAssessmentContent,
} from "@/lib/types";

import type { GuidedImage } from "./images";
import { analyzeWithOpenRouter } from "./openrouter";

export class AnalysisNotConfiguredError extends Error {
  constructor() {
    super(
      "Image analysis is unavailable because no AI provider is configured.",
    );
    this.name = "AnalysisNotConfiguredError";
  }
}

export class AnalysisProviderError extends Error {
  readonly cause: unknown;

  constructor(cause: unknown) {
    super("OpenRouter could not analyze the images.");
    this.name = "AnalysisProviderError";
    this.cause = cause;
  }
}

function normalizeAssessment(
  content: ClothingAssessmentContent,
  model: string,
): ClothingAssessment {
  return ClothingAssessmentSchema.parse({
    ...content,
    provider: { name: "openrouter", model },
    authenticity: {
      status: "not_assessed",
      disclaimer:
        "Visual assessment only; not an authenticity certification.",
    },
  });
}

export async function analyzeClothingImages(
  images: GuidedImage[],
): Promise<ClothingAssessment> {
  const openRouterApiKey = process.env.OPENROUTER_API_KEY?.trim();

  if (!openRouterApiKey) {
    throw new AnalysisNotConfiguredError();
  }

  try {
    const result = await analyzeWithOpenRouter(images, openRouterApiKey);
    return normalizeAssessment(result.content, result.model);
  } catch (error) {
    throw new AnalysisProviderError(error);
  }
}

export type { GuidedImage } from "./images";

