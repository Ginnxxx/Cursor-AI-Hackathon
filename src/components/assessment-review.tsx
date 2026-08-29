import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Info,
  RotateCcw,
  ScanSearch,
  Shirt,
} from "lucide-react";

import type { ClothingAssessment } from "@/lib/types";

function display(value: string | null) {
  return value || "Not visible";
}

function label(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}

export function AssessmentReview({
  assessment,
  compact = false,
}: {
  assessment: ClothingAssessment;
  compact?: boolean;
}) {
  const details = assessment.observedDetails;
  const confidence = Math.round(assessment.confidence.overall * 100);

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-[1fr_180px]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
            <Shirt size={15} />
            Item details
          </div>
          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Detail label="Category" value={label(assessment.category)} />
            <Detail label="Garment" value={display(details.garmentType)} />
            <Detail label="Brand" value={display(details.brand)} />
            <Detail label="Size" value={display(details.size)} />
            <Detail label="Material" value={display(details.material)} />
            <Detail
              label="Colors"
              value={details.colors.length ? details.colors.join(", ") : "Not visible"}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--ink)] p-4 text-[var(--canvas)]">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-white/55">
            Condition
          </p>
          <p className="mt-3 text-4xl font-semibold tracking-[-0.06em]">
            {assessment.condition.score}
            <span className="text-base text-white/50">/100</span>
          </p>
          <p className="mt-1 text-sm font-semibold">
            {label(assessment.condition.grade)}
          </p>
          <p className="mt-3 text-xs leading-5 text-white/65">
            {assessment.condition.summary}
          </p>
        </div>
      </section>

      {!compact && (
        <>
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
            <Eye size={15} />
            Visible evidence
          </div>
          <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--accent-strong)]">
            {confidence}% confidence
          </span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(["front", "back", "label", "detail"] as const).map((key) => (
            <div key={key} className="rounded-xl bg-[var(--surface-soft)] p-3">
              <p className="text-xs font-bold uppercase tracking-wider">
                {key}
              </p>
              {assessment.evidence[key].length ? (
                <ul className="mt-2 space-y-1.5">
                  {assessment.evidence[key].map((item) => (
                    <li
                      key={item}
                      className="flex gap-2 text-xs leading-5 text-[var(--muted)]"
                    >
                      <CheckCircle2
                        size={13}
                        className="mt-1 shrink-0 text-[var(--success)]"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  No reliable observation.
                </p>
              )}
            </div>
          ))}
        </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
            <AlertTriangle size={15} />
            Visible wear & defects
          </div>
          {assessment.defects.length || assessment.condition.signsOfWear.length ? (
            <div className="mt-3 space-y-2">
              {assessment.defects.map((defect, index) => (
                <div
                  key={`${defect.type}-${index}`}
                  className="rounded-xl bg-[var(--surface-soft)] p-3"
                >
                  <div className="flex justify-between gap-2 text-xs font-semibold">
                    <span>{label(defect.type)}</span>
                    <span className="text-[var(--muted)]">
                      {label(defect.severity)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {defect.description} · {defect.location}
                  </p>
                </div>
              ))}
              {assessment.condition.signsOfWear.map((item) => (
                <p
                  key={item}
                  className="flex gap-2 text-xs leading-5 text-[var(--muted)]"
                >
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-current" />
                  {item}
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
              No visible defects were identified in the supplied photos.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
            <RotateCcw size={15} />
            Missing evidence & retakes
          </div>
          {!assessment.missingEvidence.length &&
          !assessment.retakeInstructions.length ? (
            <p className="mt-3 flex gap-2 text-xs leading-5 text-[var(--muted)]">
              <CheckCircle2
                size={15}
                className="mt-0.5 shrink-0 text-[var(--success)]"
              />
              The four views provide enough evidence for this visual review.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {assessment.missingEvidence.map((item) => (
                <p key={item} className="text-xs leading-5 text-[var(--muted)]">
                  • {item}
                </p>
              ))}
              {assessment.retakeInstructions.map((retake, index) => (
                <div
                  key={`${retake.image}-${index}`}
                  className="rounded-xl bg-[var(--warning-soft)] p-3"
                >
                  <p className="text-xs font-bold">{label(retake.image)} retake</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                    {retake.instruction} ({retake.reason})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] p-4">
        <div className="flex gap-3">
          <ScanSearch className="mt-0.5 shrink-0 text-[var(--accent)]" size={18} />
          <div>
            <p className="text-sm font-semibold">Confidence, not certainty</p>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              {assessment.confidence.rationale} Attribute confidence{" "}
              {Math.round(assessment.confidence.attributes * 100)}%; condition
              confidence {Math.round(assessment.confidence.condition * 100)}%.
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2 border-t border-[var(--border)] pt-3 text-[11px] leading-4 text-[var(--muted)]">
          <Info size={14} className="shrink-0" />
          {assessment.authenticity.disclaimer} This review describes only
          visible evidence and does not guarantee identity, origin, or value.
        </div>
          </section>
        </>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
        {label}
      </p>
      <p className="mt-0.5 truncate font-medium">{value}</p>
    </div>
  );
}
