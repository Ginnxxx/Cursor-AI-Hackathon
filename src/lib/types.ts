import { z } from "zod";

const shortText = z.string().trim().min(1).max(160);
const observationText = z.string().trim().min(1).max(500);

export const GuidedImageKeySchema = z.enum([
  "front",
  "back",
  "label",
  "detail",
]);
export type GuidedImageKey = z.infer<typeof GuidedImageKeySchema>;

export const ListingSchema = z
  .object({
    title: z.string().trim().min(1).max(90),
    description: z.string().trim().min(1).max(1_200),
  })
  .strict()
  .superRefine(({ title, description }, context) => {
    const certificationClaim =
      /\b(authenticated|certified authentic|guaranteed authentic|authenticity (?:is )?(?:confirmed|verified|certified))\b/i;

    if (certificationClaim.test(`${title} ${description}`)) {
      context.addIssue({
        code: "custom",
        message: "Listing copy must not claim or certify authenticity.",
      });
    }
  });
export type Listing = z.infer<typeof ListingSchema>;

export const ClothingAssessmentContentSchema = z
  .object({
    category: z.enum(["shirt", "pants"]),
    observedDetails: z
      .object({
        garmentType: shortText.nullable(),
        brand: shortText.nullable(),
        size: shortText.nullable(),
        material: shortText.nullable(),
        colors: z.array(shortText).max(8),
        features: z.array(shortText).max(16),
        labelText: z.array(shortText).max(16),
      })
      .strict(),
    evidence: z
      .object({
        front: z.array(observationText).max(12),
        back: z.array(observationText).max(12),
        label: z.array(observationText).max(12),
        detail: z.array(observationText).max(12),
      })
      .strict(),
    confidence: z
      .object({
        overall: z.number().min(0).max(1),
        attributes: z.number().min(0).max(1),
        condition: z.number().min(0).max(1),
        rationale: z.string().trim().min(1).max(500),
      })
      .strict(),
    condition: z
      .object({
        grade: z.enum(["like_new", "excellent", "good", "fair", "poor"]),
        score: z.number().int().min(0).max(100),
        summary: z.string().trim().min(1).max(500),
        signsOfWear: z.array(observationText).max(16),
      })
      .strict(),
    defects: z
      .array(
        z
          .object({
            type: shortText,
            severity: z.enum(["minor", "moderate", "major"]),
            location: shortText,
            description: observationText,
            visibleIn: z.array(GuidedImageKeySchema).min(1).max(4),
          })
          .strict(),
      )
      .max(20),
    missingEvidence: z.array(observationText).max(16),
    retakeInstructions: z
      .array(
        z
          .object({
            image: GuidedImageKeySchema,
            reason: observationText,
            instruction: observationText,
          })
          .strict(),
      )
      .max(12),
    listing: ListingSchema,
  })
  .strict();
export type ClothingAssessmentContent = z.infer<
  typeof ClothingAssessmentContentSchema
>;

export const ClothingAssessmentSchema = ClothingAssessmentContentSchema.extend({
  provider: z
    .object({
      name: z.enum(["gemini", "openai"]),
      model: z.string().trim().min(1).max(120),
    })
    .strict(),
  authenticity: z
    .object({
      status: z.literal("not_assessed"),
      disclaimer: z.literal(
        "Visual assessment only; not an authenticity certification.",
      ),
    })
    .strict(),
}).strict();
export type ClothingAssessment = z.infer<typeof ClothingAssessmentSchema>;

export const AnalyzeResponseSchema = z
  .object({ assessment: ClothingAssessmentSchema })
  .strict();
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;

export const AnalyzeErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: z.string().trim().min(1).max(80),
        message: z.string().trim().min(1).max(500),
        issues: z
          .array(
            z
              .object({
                field: z.string().trim().min(1).max(120),
                message: z.string().trim().min(1).max(500),
              })
              .strict(),
          )
          .max(20)
          .optional(),
      })
      .strict(),
  })
  .strict();
export type AnalyzeErrorResponse = z.infer<typeof AnalyzeErrorResponseSchema>;

