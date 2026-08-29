import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

import {
  ClothingAssessmentContentSchema,
  type ClothingAssessmentContent,
} from "@/lib/types";

import type { GuidedImage } from "./images";
import {
  CLOTHING_ANALYSIS_SYSTEM_PROMPT,
  CLOTHING_ANALYSIS_USER_PROMPT,
  IMAGE_GUIDANCE,
} from "./prompt";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

function geminiJsonSchema() {
  const schema = z.toJSONSchema(ClothingAssessmentContentSchema, {
    target: "draft-07",
    reused: "inline",
  });

  // Gemini accepts a JSON Schema subset. These string constraints are still
  // enforced by Zod after generation, but are omitted from the provider schema.
  const removeUnsupportedKeywords = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.map(removeUnsupportedKeywords);
    }

    if (value === null || typeof value !== "object") {
      return value;
    }

    return Object.fromEntries(
      Object.entries(value).flatMap(([key, child]) =>
        ["$schema", "minLength", "maxLength", "pattern"].includes(key)
          ? []
          : [[key, removeUnsupportedKeywords(child)]],
      ),
    );
  };

  return removeUnsupportedKeywords(schema);
}

export async function analyzeWithGemini(
  images: GuidedImage[],
  apiKey: string,
  model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
): Promise<{ content: ClothingAssessmentContent; model: string }> {
  const client = new GoogleGenAI({ apiKey });
  const imageParts = images.flatMap((image) => [
    { text: IMAGE_GUIDANCE[image.key] },
    {
      inlineData: {
        mimeType: image.mimeType,
        data: Buffer.from(image.bytes).toString("base64"),
      },
    },
  ]);

  const response = await client.models.generateContent({
    model,
    contents: [
      {
        role: "user",
        parts: [{ text: CLOTHING_ANALYSIS_USER_PROMPT }, ...imageParts],
      },
    ],
    config: {
      systemInstruction: CLOTHING_ANALYSIS_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseJsonSchema: geminiJsonSchema(),
      temperature: 0.1,
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned no assessment content.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(response.text);
  } catch {
    throw new Error("Gemini returned malformed JSON.");
  }

  return {
    content: ClothingAssessmentContentSchema.parse(parsed),
    model,
  };
}

