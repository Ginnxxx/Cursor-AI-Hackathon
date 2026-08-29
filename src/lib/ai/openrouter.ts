import OpenAI from "openai";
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

const DEFAULT_OPENROUTER_MODEL = "openrouter/free";

function parseJsonResponse(content: string): unknown {
  const trimmed = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < start) {
    throw new Error("OpenRouter returned no JSON assessment.");
  }
  return JSON.parse(trimmed.slice(start, end + 1));
}

export async function analyzeWithOpenRouter(
  images: GuidedImage[],
  apiKey: string,
  model = process.env.OPENROUTER_MODEL?.trim() || DEFAULT_OPENROUTER_MODEL,
): Promise<{ content: ClothingAssessmentContent; model: string }> {
  const client = new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
    defaultHeaders: {
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "Reworn",
    },
  });
  const schema = z.toJSONSchema(ClothingAssessmentContentSchema, {
    target: "draft-07",
    reused: "inline",
  });
  const imageContent = images.flatMap((image) => [
    {
      type: "text" as const,
      text: IMAGE_GUIDANCE[image.key],
    },
    {
      type: "image_url" as const,
      image_url: {
        url: `data:${image.mimeType};base64,${Buffer.from(image.bytes).toString("base64")}`,
      },
    },
  ]);

  const response = await client.chat.completions.create({
    model,
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `${CLOTHING_ANALYSIS_SYSTEM_PROMPT}\nReturn only valid JSON matching this schema:\n${JSON.stringify(schema)}`,
      },
      {
        role: "user",
        content: [
          { type: "text", text: CLOTHING_ANALYSIS_USER_PROMPT },
          ...imageContent,
        ],
      },
    ],
  });

  const content = response.choices[0]?.message.content;
  if (!content) {
    throw new Error("OpenRouter returned no assessment content.");
  }

  return {
    content: ClothingAssessmentContentSchema.parse(parseJsonResponse(content)),
    model: response.model || model,
  };
}
