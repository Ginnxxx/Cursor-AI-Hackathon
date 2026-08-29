import {
  AnalyzeResponseSchema,
  ClothingAssessmentSchema,
  GuidedImageKeySchema,
  ListingSchema,
  type ClothingAssessment,
  type GuidedImageKey,
  type Listing,
} from "@/lib/types";

import type { FeedListing, GuidedFiles } from "./types";

export class MarketplaceRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "MarketplaceRequestError";
  }
}

const SAMPLE_IMAGE_BASE =
  "https://images.unsplash.com/photo-";

const SAMPLE_LINEN_IMAGE = `${SAMPLE_IMAGE_BASE}1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85`;
const SAMPLE_DENIM_IMAGE = `${SAMPLE_IMAGE_BASE}1542272604-787c3835535d?auto=format&fit=crop&w=900&q=85`;

const SAMPLE_LINEN_ASSESSMENT = ClothingAssessmentSchema.parse({
  category: "shirt",
  observedDetails: {
    garmentType: "Long-sleeve button-front shirt",
    brand: null,
    size: null,
    material: "Linen or linen-blend appearance",
    colors: ["warm sand"],
    features: ["Point collar", "Button front", "Long sleeves"],
    labelText: [],
  },
  evidence: {
    front: [
      "The front view shows an even warm-sand color and a complete button placket.",
      "No obvious holes, tears, or dark stains are visible on the photographed front.",
      "Light natural creasing is visible around the lower torso and sleeves.",
    ],
    back: [],
    label: [],
    detail: [],
  },
  confidence: {
    overall: 0.72,
    attributes: 0.68,
    condition: 0.76,
    rationale:
      "The front is clear enough for broad style and condition observations, but the back, care label, and close detail are not available.",
  },
  condition: {
    grade: "excellent",
    score: 91,
    summary:
      "The visible front appears clean and well kept, with light creasing and no obvious structural damage in this view.",
    signsOfWear: ["Light creasing across the visible front and sleeves."],
  },
  defects: [
    {
      type: "Creasing",
      severity: "minor",
      location: "Lower front and sleeves",
      description:
        "Shallow fabric creases are visible and appear consistent with normal handling.",
      visibleIn: ["front"],
    },
  ],
  missingEvidence: [
    "The back is not shown, so rear-panel and collar wear cannot be assessed.",
    "No label view is available to confirm brand, tagged size, or fiber content.",
    "No close detail is available for cuffs, seams, and button attachment.",
  ],
  retakeInstructions: [
    {
      image: "back",
      reason: "Rear condition is not visible.",
      instruction: "Photograph the full back laid flat in even daylight.",
    },
    {
      image: "label",
      reason: "Brand, size, and material labels are not visible.",
      instruction: "Add a sharp close-up of the neck and care labels.",
    },
    {
      image: "detail",
      reason: "High-wear construction points are not shown closely.",
      instruction: "Add a close-up of a cuff, seam, and button area.",
    },
  ],
  listing: {
    title: "Sun-washed linen shirt",
    description: "Relaxed linen shirt with a soft, lived-in finish.",
  },
  provider: {
    name: "gemini",
    model: "sample-visual-review",
  },
  authenticity: {
    status: "not_assessed",
    disclaimer: "Visual assessment only; not an authenticity certification.",
  },
});

const SAMPLE_DENIM_ASSESSMENT = ClothingAssessmentSchema.parse({
  category: "pants",
  observedDetails: {
    garmentType: "Straight-leg denim jeans",
    brand: null,
    size: null,
    material: "Denim appearance",
    colors: ["mid-wash blue"],
    features: ["Straight leg", "Five-pocket styling", "Zip-fly appearance"],
    labelText: [],
  },
  evidence: {
    front: [
      "The front view shows a consistent mid-blue wash with lighter wear through the thighs.",
      "The waistband, fly area, and visible pocket openings appear intact.",
      "No obvious holes or large stains are visible on the photographed front.",
    ],
    back: [],
    label: [],
    detail: [],
  },
  confidence: {
    overall: 0.7,
    attributes: 0.66,
    condition: 0.74,
    rationale:
      "The full front supports broad wear observations, while absent back, label, and close-up views limit verification of hems, seams, and sizing.",
  },
  condition: {
    grade: "good",
    score: 84,
    summary:
      "Visible areas appear serviceable with expected wash fading and no obvious major damage in the supplied view.",
    signsOfWear: [
      "Moderate tonal fading is visible through the thighs and knees.",
    ],
  },
  defects: [
    {
      type: "Color fading",
      severity: "minor",
      location: "Front thighs and knees",
      description:
        "The wash is lighter in high-contact areas, consistent with regular wear.",
      visibleIn: ["front"],
    },
  ],
  missingEvidence: [
    "The seat and back pockets are not shown.",
    "The size, brand, and fabric-composition labels are not visible.",
    "Hem edges, crotch seams, and pocket corners need close detail.",
  ],
  retakeInstructions: [
    {
      image: "back",
      reason: "Seat and rear-pocket condition cannot be reviewed.",
      instruction: "Photograph the full back laid flat without folds.",
    },
    {
      image: "label",
      reason: "Tagged size and composition cannot be read.",
      instruction: "Add a focused image of the waistband and care labels.",
    },
    {
      image: "detail",
      reason: "Common denim stress points are not visible closely.",
      instruction: "Show the hems, crotch seam, and one pocket corner up close.",
    },
  ],
  listing: {
    title: "Vintage straight-leg denim",
    description: "Mid-wash denim with a classic straight silhouette.",
  },
  provider: {
    name: "gemini",
    model: "sample-visual-review",
  },
  authenticity: {
    status: "not_assessed",
    disclaimer: "Visual assessment only; not an authenticity certification.",
  },
});

export const SAMPLE_LISTINGS: FeedListing[] = [
  {
    id: "sample-1",
    title: "Sun-washed linen shirt",
    description: "Relaxed linen shirt with a soft, lived-in finish.",
    category: "shirt",
    conditionGrade: "excellent",
    conditionScore: 91,
    publishedAt: "2026-08-28T09:00:00.000Z",
    sellerName: "Maya",
    sellerAvatarUrl: null,
    images: [
      {
        id: "sample-1-front",
        kind: "front",
        url: SAMPLE_LINEN_IMAGE,
        width: null,
        height: null,
      },
    ],
    assessment: SAMPLE_LINEN_ASSESSMENT,
    isSample: true,
  },
  {
    id: "sample-2",
    title: "Vintage straight-leg denim",
    description: "Mid-wash denim with a classic straight silhouette.",
    category: "pants",
    conditionGrade: "good",
    conditionScore: 84,
    publishedAt: "2026-08-27T14:30:00.000Z",
    sellerName: "Noah",
    sellerAvatarUrl: null,
    images: [
      {
        id: "sample-2-front",
        kind: "front",
        url: SAMPLE_DENIM_IMAGE,
        width: null,
        height: null,
      },
    ],
    assessment: SAMPLE_DENIM_ASSESSMENT,
    isSample: true,
  },
  {
    id: "sample-3",
    title: "Crisp everyday oxford",
    description: "A dependable blue oxford with minimal signs of wear.",
    category: "shirt",
    conditionGrade: "like_new",
    conditionScore: 96,
    publishedAt: "2026-08-26T11:15:00.000Z",
    sellerName: "Ari",
    sellerAvatarUrl: null,
    images: [
      {
        id: "sample-3-front",
        kind: "front",
        url: `${SAMPLE_IMAGE_BASE}1596755389378-c31d21fd1273?auto=format&fit=crop&w=900&q=85`,
        width: null,
        height: null,
      },
    ],
    isSample: true,
  },
  {
    id: "sample-4",
    title: "Pleated wool trousers",
    description: "Tailored charcoal trousers in a soft wool blend.",
    category: "pants",
    conditionGrade: "excellent",
    conditionScore: 89,
    publishedAt: "2026-08-25T16:45:00.000Z",
    sellerName: "Em",
    sellerAvatarUrl: null,
    images: [
      {
        id: "sample-4-front",
        kind: "front",
        url: `${SAMPLE_IMAGE_BASE}1506629082955-511b1aa562c8?auto=format&fit=crop&w=900&q=85`,
        width: null,
        height: null,
      },
    ],
    isSample: true,
  },
];

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function errorMessage(payload: unknown, fallback: string): string {
  const body = asRecord(payload);
  const error = body ? body.error : null;

  if (typeof error === "string") return error;

  const structured = asRecord(error);
  return typeof structured?.message === "string"
    ? structured.message
    : fallback;
}

function normalizeConditionGrade(
  value: unknown,
): FeedListing["conditionGrade"] {
  return value === "like_new" ||
    value === "excellent" ||
    value === "good" ||
    value === "fair" ||
    value === "poor"
    ? value
    : "good";
}

function normalizeListing(value: unknown): FeedListing | null {
  const item = asRecord(value);
  if (!item || typeof item.id !== "string" || typeof item.title !== "string") {
    return null;
  }

  const rawProfiles = Array.isArray(item.profiles)
    ? item.profiles[0]
    : item.profiles;
  const profile = asRecord(rawProfiles);
  const rawAssessment = Array.isArray(item.ai_assessments)
    ? item.ai_assessments[0]
    : item.ai_assessments;
  const assessmentRow = asRecord(rawAssessment);
  const assessmentResult = ClothingAssessmentSchema.safeParse(
    assessmentRow?.payload,
  );
  const assessment = assessmentResult.success
    ? assessmentResult.data
    : undefined;
  const images = Array.isArray(item.listing_images)
    ? item.listing_images
        .map(asRecord)
        .filter((image): image is Record<string, unknown> => Boolean(image))
        .sort(
          (a, b) =>
            (typeof a.sort_order === "number" ? a.sort_order : 99) -
            (typeof b.sort_order === "number" ? b.sort_order : 99),
        )
        .flatMap((image) => {
          const kind = GuidedImageKeySchema.safeParse(image.kind);
          if (!kind.success || typeof image.public_url !== "string") return [];

          return [
            {
              id: typeof image.id === "string" ? image.id : `${item.id}-${kind.data}`,
              kind: kind.data,
              url: image.public_url,
              width: typeof image.width === "number" ? image.width : null,
              height: typeof image.height === "number" ? image.height : null,
            },
          ];
        })
    : [];

  return {
    id: item.id,
    title: item.title,
    description:
      typeof item.description === "string" ? item.description : "",
    category:
      item.category === "pants" || assessment?.category === "pants"
        ? "pants"
        : "shirt",
    conditionGrade: normalizeConditionGrade(
      item.condition_grade ?? assessment?.condition.grade,
    ),
    conditionScore:
      typeof item.condition_score === "number"
        ? item.condition_score
        : (assessment?.condition.score ?? 0),
    publishedAt:
      typeof item.published_at === "string"
        ? item.published_at
        : typeof item.created_at === "string"
          ? item.created_at
          : new Date().toISOString(),
    sellerName:
      typeof profile?.display_name === "string"
        ? profile.display_name
        : "Community seller",
    sellerAvatarUrl:
      typeof profile?.avatar_url === "string" ? profile.avatar_url : null,
    images,
    assessment,
  };
}

export async function fetchListings(): Promise<FeedListing[]> {
  const response = await fetch("/api/listings?limit=24&offset=0", {
    cache: "no-store",
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new MarketplaceRequestError(
      errorMessage(payload, "Unable to load the marketplace right now."),
      response.status,
    );
  }

  const body = asRecord(payload);
  const listings = Array.isArray(body?.listings) ? body.listings : [];
  return listings
    .map(normalizeListing)
    .filter((item): item is FeedListing => item !== null);
}

function appendImages(formData: FormData, files: GuidedFiles) {
  (Object.keys(files) as GuidedImageKey[]).forEach((key) => {
    const file = files[key];
    if (file) formData.append(key, file);
  });
}

export async function analyzeGuidedImages(
  files: GuidedFiles,
): Promise<ClothingAssessment> {
  const formData = new FormData();
  appendImages(formData, files);

  const response = await fetch("/api/analyze", {
    method: "POST",
    body: formData,
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new MarketplaceRequestError(
      errorMessage(payload, "The photos could not be analyzed."),
      response.status,
    );
  }

  const parsed = AnalyzeResponseSchema.safeParse(payload);
  if (!parsed.success) {
    throw new MarketplaceRequestError(
      "The analysis response was incomplete. Please try again.",
      502,
    );
  }

  return parsed.data.assessment;
}

export async function publishListing(
  listing: Listing,
  assessment: ClothingAssessment,
  files: GuidedFiles,
): Promise<void> {
  const validListing = ListingSchema.parse(listing);
  const validAssessment = ClothingAssessmentSchema.parse(assessment);
  const formData = new FormData();
  formData.append("listing", JSON.stringify(validListing));
  formData.append("assessment", JSON.stringify(validAssessment));
  appendImages(formData, files);

  const response = await fetch("/api/listings", {
    method: "POST",
    body: formData,
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new MarketplaceRequestError(
      errorMessage(payload, "Your listing could not be published."),
      response.status,
    );
  }
}
