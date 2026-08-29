import { Camera, Check, RefreshCw } from "lucide-react";

import {
  GUIDED_UPLOADS,
} from "@/features/marketplace/use-sell-flow";
import type {
  GuidedFiles,
  GuidedPreviews,
} from "@/features/marketplace/types";
import type { GuidedImageKey } from "@/lib/types";

type GuidedPhotoGridProps = {
  files: GuidedFiles;
  previews: GuidedPreviews;
  onChange: (key: GuidedImageKey, file: File | null) => void;
};

export function GuidedPhotoGrid({
  files,
  previews,
  onChange,
}: GuidedPhotoGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {GUIDED_UPLOADS.map(({ key, label, instruction }, index) => {
        const preview = previews[key];
        return (
          <div
            key={key}
            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <label
              htmlFor={`guided-${key}`}
              className="group relative block aspect-[4/3] cursor-pointer overflow-hidden bg-[var(--surface-soft)]"
            >
              {preview ? (
                <div
                  role="img"
                  aria-label={`${label} photo preview`}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url("${preview}")` }}
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <span className="mx-auto grid size-11 place-items-center rounded-full bg-[var(--surface)] text-[var(--muted)] shadow-sm">
                      <Camera size={19} />
                    </span>
                    <span className="mt-2 block text-xs font-semibold">
                      Add {label.toLowerCase()} photo
                    </span>
                  </div>
                </div>
              )}
              <span className="absolute left-3 top-3 grid size-7 place-items-center rounded-full bg-stone-950 text-xs font-bold text-white">
                {preview ? <Check size={14} /> : index + 1}
              </span>
              {preview && (
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1.5 text-[11px] font-semibold text-stone-900 opacity-0 shadow-sm transition group-hover:opacity-100">
                  <RefreshCw size={12} />
                  Replace
                </span>
              )}
              <input
                id={`guided-${key}`}
                name={key}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  onChange(key, event.target.files?.[0] ?? null);
                  event.currentTarget.value = "";
                }}
              />
            </label>
            <div className="flex items-start justify-between gap-3 p-3">
              <div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-[var(--muted)]">
                  {instruction}
                </p>
              </div>
              {files[key] && (
                <button
                  type="button"
                  onClick={() => onChange(key, null)}
                  className="text-[11px] font-semibold text-[var(--muted)] underline-offset-2 hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
