import type { SupabaseClient, User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import {
  ClothingAssessmentSchema,
  GuidedImageKeySchema,
  ListingSchema,
  type ClothingAssessment,
  type GuidedImageKey,
  type Listing,
} from "@/lib/types";

export const runtime = "nodejs";

const STORAGE_BUCKET = "listing-images";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_KEYS = GuidedImageKeySchema.options;
const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const PaginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(24),
  offset: z.coerce.number().int().min(0).default(0),
});

type Submission = {
  listing: Listing;
  assessment: ClothingAssessment;
  images: Array<{ key: GuidedImageKey; file: File }>;
};

function jsonError(message: string, status: number, details?: unknown) {
  return NextResponse.json(
    { error: message, ...(details ? { details } : {}) },
    { status },
  );
}

function parseJson(value: FormDataEntryValue | null): unknown {
  if (typeof value !== "string") {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function parseSubmission(formData: FormData):
  | { data: Submission; error?: never }
  | { data?: never; error: NextResponse } {
  const listingResult = ListingSchema.safeParse(
    parseJson(formData.get("listing")),
  );
  const assessmentResult = ClothingAssessmentSchema.safeParse(
    parseJson(formData.get("assessment")),
  );

  if (!listingResult.success || !assessmentResult.success) {
    return {
      error: jsonError("Invalid listing submission.", 400, {
        listing: listingResult.success
          ? undefined
          : z.flattenError(listingResult.error),
        assessment: assessmentResult.success
          ? undefined
          : z.flattenError(assessmentResult.error),
      }),
    };
  }

  const images: Submission["images"] = [];

  for (const key of IMAGE_KEYS) {
    const entries = formData.getAll(key);

    if (entries.length !== 1 || !(entries[0] instanceof File)) {
      return {
        error: jsonError(`Exactly one ${key} image is required.`, 400),
      };
    }

    const file = entries[0];

    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      return {
        error: jsonError(
          `${key} image must be between 1 byte and 10 MB.`,
          400,
        ),
      };
    }

    if (!IMAGE_EXTENSIONS[file.type]) {
      return {
        error: jsonError(
          `${key} image must be JPEG, PNG, or WebP.`,
          400,
        ),
      };
    }

    images.push({ key, file });
  }

  return {
    data: {
      listing: listingResult.data,
      assessment: assessmentResult.data,
      images,
    },
  };
}

async function ensureProfile(supabase: SupabaseClient, user: User) {
  return supabase.from("profiles").upsert(
    {
      id: user.id,
      display_name:
        user.user_metadata.full_name ??
        user.user_metadata.name ??
        user.email?.split("@")[0] ??
        null,
      avatar_url:
        user.user_metadata.avatar_url ?? user.user_metadata.picture ?? null,
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
}

async function cleanUpFailedListing(
  supabase: SupabaseClient,
  listingId: string,
  storagePaths: string[],
): Promise<boolean> {
  let succeeded = true;

  if (storagePaths.length > 0) {
    try {
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .remove(storagePaths);
      succeeded = succeeded && !error;
    } catch {
      succeeded = false;
    }
  }

  try {
    const { error } = await supabase
      .from("listings")
      .delete()
      .eq("id", listingId);
    succeeded = succeeded && !error;
  } catch {
    succeeded = false;
  }

  return succeeded;
}

export async function GET(request: NextRequest) {
  const queryResult = PaginationSchema.safeParse({
    limit: request.nextUrl.searchParams.get("limit") ?? undefined,
    offset: request.nextUrl.searchParams.get("offset") ?? undefined,
  });

  if (!queryResult.success) {
    return jsonError(
      "Invalid pagination parameters.",
      400,
      z.flattenError(queryResult.error),
    );
  }

  const supabase = await createClient();

  if (!supabase) {
    return jsonError("Listing service is not configured.", 503);
  }

  const { limit, offset } = queryResult.data;
  const { data, error } = await supabase
    .from("listings")
    .select(
      `
        id,
        title,
        description,
        category,
        condition_grade,
        condition_score,
        published_at,
        created_at,
        profiles!listings_seller_id_fkey (
          display_name,
          avatar_url
        ),
        listing_images (
          id,
          kind,
          public_url,
          width,
          height,
          sort_order
        ),
        ai_assessments (
          payload
        )
      `,
    )
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return jsonError("Unable to load listings.", 500);
  }

  return NextResponse.json({ listings: data ?? [], limit, offset });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  if (!supabase) {
    return jsonError("Listing service is not configured.", 503);
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return jsonError("Authentication is required.", 401);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return jsonError("A valid multipart form body is required.", 400);
  }

  const submissionResult = parseSubmission(formData);

  if (submissionResult.error) {
    return submissionResult.error;
  }

  const { listing, assessment, images } = submissionResult.data;
  let preparedImages: Array<{
    key: GuidedImageKey;
    file: File;
    bytes: Uint8Array;
  }>;

  try {
    preparedImages = await Promise.all(
      images.map(async ({ key, file }) => ({
        key,
        file,
        bytes: new Uint8Array(await file.arrayBuffer()),
      })),
    );
  } catch {
    return jsonError("Unable to read the submitted images.", 400);
  }

  const { error: profileError } = await ensureProfile(supabase, user);

  if (profileError) {
    return jsonError("Unable to prepare the seller profile.", 500);
  }

  const { data: draft, error: draftError } = await supabase
    .from("listings")
    .insert({
      seller_id: user.id,
      title: listing.title,
      description: listing.description,
      category: assessment.category,
      condition_grade: assessment.condition.grade,
      condition_score: assessment.condition.score,
      status: "draft",
    })
    .select("id")
    .single();

  if (draftError || !draft) {
    return jsonError("Unable to create the listing.", 500);
  }

  const storagePaths: string[] = [];
  const imageRows: Array<{
    listing_id: string;
    storage_path: string;
    public_url: string;
    kind: GuidedImageKey;
    sort_order: number;
  }> = [];

  for (const [index, { key, file, bytes }] of preparedImages.entries()) {
    const extension = IMAGE_EXTENSIONS[file.type];
    const storagePath = `${user.id}/${draft.id}/${key}-${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, bytes, {
        cacheControl: "31536000",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      const cleanedUp = await cleanUpFailedListing(
        supabase,
        draft.id,
        storagePaths,
      );
      return jsonError(
        cleanedUp
          ? "Unable to upload listing images."
          : "Unable to upload listing images; cleanup is incomplete.",
        500,
      );
    }

    storagePaths.push(storagePath);
    const {
      data: { publicUrl },
    } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

    imageRows.push({
      listing_id: draft.id,
      storage_path: storagePath,
      public_url: publicUrl,
      kind: key,
      sort_order: index,
    });
  }

  const { data: persistedImages, error: imageRowsError } = await supabase
    .from("listing_images")
    .insert(imageRows)
    .select("id, kind, public_url, width, height, sort_order");

  if (imageRowsError) {
    const cleanedUp = await cleanUpFailedListing(
      supabase,
      draft.id,
      storagePaths,
    );
    return jsonError(
      cleanedUp
        ? "Unable to save listing images."
        : "Unable to save listing images; cleanup is incomplete.",
      500,
    );
  }

  const { data: persistedAssessment, error: assessmentError } = await supabase
    .from("ai_assessments")
    .insert({
      listing_id: draft.id,
      provider: assessment.provider.name,
      model: assessment.provider.model,
      payload: assessment,
      overall_confidence: assessment.confidence.overall,
      authenticity_status: assessment.authenticity.status,
    })
    .select("id")
    .single();

  if (assessmentError || !persistedAssessment) {
    const cleanedUp = await cleanUpFailedListing(
      supabase,
      draft.id,
      storagePaths,
    );
    return jsonError(
      cleanedUp
        ? "Unable to save the assessment."
        : "Unable to save the assessment; cleanup is incomplete.",
      500,
    );
  }

  const { data: publishedListing, error: publishError } = await supabase
    .from("listings")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
    })
    .eq("id", draft.id)
    .select(
      "id, title, description, category, condition_grade, condition_score, status, published_at, created_at",
    )
    .single();

  if (publishError || !publishedListing) {
    const cleanedUp = await cleanUpFailedListing(
      supabase,
      draft.id,
      storagePaths,
    );
    return jsonError(
      cleanedUp
        ? "Unable to publish the listing."
        : "Unable to publish the listing; cleanup is incomplete.",
      500,
    );
  }

  return NextResponse.json(
    {
      listing: {
        ...publishedListing,
        listing_images: persistedImages ?? [],
        assessment_id: persistedAssessment.id,
      },
    },
    { status: 201 },
  );
}
