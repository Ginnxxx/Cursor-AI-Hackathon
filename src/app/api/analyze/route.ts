import {
  AnalysisNotConfiguredError,
  AnalysisProviderError,
  analyzeClothingImages,
  type GuidedImage,
} from "@/lib/ai";
import {
  ACCEPTED_IMAGE_MIME_TYPES,
  GUIDED_IMAGE_KEYS,
  type AcceptedImageMimeType,
} from "@/lib/ai/images";
import {
  AnalyzeErrorResponseSchema,
  AnalyzeResponseSchema,
} from "@/lib/types";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const acceptedMimeTypes = new Set<string>(ACCEPTED_IMAGE_MIME_TYPES);
const guidedImageKeys = new Set<string>(GUIDED_IMAGE_KEYS);

type ValidationIssue = {
  field: string;
  message: string;
};

class ImageRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly issues?: ValidationIssue[],
  ) {
    super(message);
    this.name = "ImageRequestError";
  }
}

function jsonResponse(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function errorResponse(
  status: number,
  code: string,
  message: string,
  issues?: ValidationIssue[],
) {
  const response = AnalyzeErrorResponseSchema.parse({
    error: {
      code,
      message,
      ...(issues?.length ? { issues } : {}),
    },
  });

  return jsonResponse(response, status);
}

function hasExpectedImageSignature(
  bytes: Uint8Array,
  mimeType: AcceptedImageMimeType,
) {
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return (
      bytes.length >= signature.length &&
      signature.every((byte, index) => bytes[index] === byte)
    );
  }

  return (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  );
}

async function parseGuidedImages(request: Request): Promise<GuidedImage[]> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("multipart/form-data;")) {
    throw new ImageRequestError(
      415,
      "UNSUPPORTED_CONTENT_TYPE",
      "Content-Type must be multipart/form-data.",
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    throw new ImageRequestError(
      400,
      "INVALID_MULTIPART_BODY",
      "The multipart form body could not be parsed.",
    );
  }

  const structuralIssues: ValidationIssue[] = [];
  const unexpectedKeys = [
    ...new Set(
      [...formData.keys()].filter((key) => !guidedImageKeys.has(key)),
    ),
  ];

  for (const key of unexpectedKeys) {
    structuralIssues.push({
      field: key,
      message: "Unexpected form field.",
    });
  }

  const files = new Map<(typeof GUIDED_IMAGE_KEYS)[number], File>();
  for (const key of GUIDED_IMAGE_KEYS) {
    const values = formData.getAll(key);
    if (values.length !== 1) {
      structuralIssues.push({
        field: key,
        message: `Expected exactly one image; received ${values.length}.`,
      });
      continue;
    }

    const value = values[0];
    if (typeof value === "string") {
      structuralIssues.push({
        field: key,
        message: "Expected a file upload.",
      });
      continue;
    }

    files.set(key, value);
  }

  if (structuralIssues.length) {
    throw new ImageRequestError(
      400,
      "INVALID_IMAGE_SET",
      "Submit exactly four images using front, back, label, and detail.",
      structuralIssues,
    );
  }

  const mimeIssues: ValidationIssue[] = [];
  const sizeIssues: ValidationIssue[] = [];

  for (const [key, file] of files) {
    if (!acceptedMimeTypes.has(file.type.toLowerCase())) {
      mimeIssues.push({
        field: key,
        message: "Image must be JPEG, PNG, or WebP.",
      });
    }

    if (file.size === 0) {
      sizeIssues.push({ field: key, message: "Image must not be empty." });
    } else if (file.size > MAX_IMAGE_BYTES) {
      sizeIssues.push({
        field: key,
        message: "Image exceeds the 8 MiB limit.",
      });
    }
  }

  if (mimeIssues.length) {
    throw new ImageRequestError(
      415,
      "UNSUPPORTED_IMAGE_TYPE",
      "One or more images have an unsupported MIME type.",
      mimeIssues,
    );
  }

  if (sizeIssues.length) {
    const tooLarge = sizeIssues.some((issue) =>
      issue.message.includes("exceeds"),
    );
    throw new ImageRequestError(
      tooLarge ? 413 : 400,
      tooLarge ? "IMAGE_TOO_LARGE" : "EMPTY_IMAGE",
      tooLarge
        ? "Each image must be no larger than 8 MiB."
        : "Images must not be empty.",
      sizeIssues,
    );
  }

  return Promise.all(
    GUIDED_IMAGE_KEYS.map(async (key) => {
      const file = files.get(key)!;
      const mimeType = file.type.toLowerCase() as AcceptedImageMimeType;
      const bytes = new Uint8Array(await file.arrayBuffer());

      if (!hasExpectedImageSignature(bytes, mimeType)) {
        throw new ImageRequestError(
          415,
          "INVALID_IMAGE_DATA",
          "An image's bytes do not match its declared MIME type.",
          [{ field: key, message: "MIME type and file signature do not match." }],
        );
      }

      return { key, mimeType, bytes };
    }),
  );
}

export async function POST(request: Request) {
  try {
    const images = await parseGuidedImages(request);
    const assessment = await analyzeClothingImages(images);
    const response = AnalyzeResponseSchema.parse({ assessment });

    return jsonResponse(response, 200);
  } catch (error) {
    if (error instanceof ImageRequestError) {
      return errorResponse(
        error.status,
        error.code,
        error.message,
        error.issues,
      );
    }

    if (error instanceof AnalysisNotConfiguredError) {
      return errorResponse(
        503,
        "AI_NOT_CONFIGURED",
        "Image analysis is not configured. Set GEMINI_API_KEY or OPENAI_API_KEY.",
      );
    }

    if (error instanceof AnalysisProviderError) {
      return errorResponse(
        502,
        "ANALYSIS_FAILED",
        "The configured AI providers could not analyze these images. Try again or retake clearer photos.",
      );
    }

    return errorResponse(
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred while analyzing the images.",
    );
  }
}

