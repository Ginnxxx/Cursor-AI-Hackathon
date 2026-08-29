import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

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

const DEFAULT_OPENAI_MODEL = "gpt-5.5";

export async function analyzeWithOpenAI(
  images: GuidedImage[],
  apiKey: string,
  model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL,
): Promise<{ content: ClothingAssessmentContent; model: string }> {
  const client = new OpenAI({ apiKey });
  const imageContent = images.flatMap((image) => [
    {
      type: "input_text" as const,
      text: IMAGE_GUIDANCE[image.key],
    },
    {
      type: "input_image" as const,
      detail: "high" as const,
      image_url: `data:${image.mimeType};base64,${Buffer.from(image.bytes).toString("base64")}`,
    },
  ]);

  const response = await client.responses.parse({
    model,
    instructions: CLOTHING_ANALYSIS_SYSTEM_PROMPT,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: CLOTHING_ANALYSIS_USER_PROMPT,
          },
          ...imageContent,
        ],
      },
    ],
    text: {
      format: zodTextFormat(
        ClothingAssessmentContentSchema,
        "clothing_assessment",
      ),
    },
  });

  if (!response.output_parsed) {
    throw new Error("OpenAI returned no structured assessment content.");
  }

  return {
    content: ClothingAssessmentContentSchema.parse(response.output_parsed),
    model,
  };
}

