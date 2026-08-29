import {
  ClothingAssessmentSchema,
  type ClothingAssessment,
  type ClothingAssessmentContent,
} from "@/lib/types";

import { analyzeWithGemini } from "./gemini";
import type { GuidedImage } from "./images";
import { analyzeWithOpenAI } from "./openai";

export class AnalysisNotConfiguredError extends Error {
  constructor() {
    super(
      "Image analysis is unavailable because no AI provider is configured.",
    );
    this.name = "AnalysisNotConfiguredError";
  }
}

export class AnalysisProviderError extends Error {
  readonly providerErrors: unknown[];

  constructor(providerErrors: unknown[]) {
    super("All configured AI providers failed to analyze the images.");
    this.name = "AnalysisProviderError";
    this.providerErrors = providerErrors;
  }
}

function normalizeAssessment(
  content: ClothingAssessmentContent,
  provider: "gemini" | "openai",
  model: string,
): ClothingAssessment {
  return ClothingAssessmentSchema.parse({
    ...content,
    provider: { name: provider, model },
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
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  const openAiApiKey = process.env.OPENAI_API_KEY?.trim();

  if (!geminiApiKey && !openAiApiKey) {
    throw new AnalysisNotConfiguredError();
  }

  const providerErrors: unknown[] = [];

  if (geminiApiKey) {
    try {
      const result = await analyzeWithGemini(images, geminiApiKey);
      return normalizeAssessment(result.content, "gemini", result.model);
    } catch (error) {
      providerErrors.push(error);
    }
  }

  if (openAiApiKey) {
    try {
      const result = await analyzeWithOpenAI(images, openAiApiKey);
      return normalizeAssessment(result.content, "openai", result.model);
    } catch (error) {
      providerErrors.push(error);
    }
  }

  throw new AnalysisProviderError(providerErrors);
}

export type { GuidedImage } from "./images";

