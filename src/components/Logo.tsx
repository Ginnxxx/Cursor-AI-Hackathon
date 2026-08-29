import { Repeat2 } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand-lockup" aria-label="Pyan Thone home">
      <span className="brand-mark" aria-hidden="true">
        <Repeat2 size={compact ? 18 : 21} strokeWidth={2.3} />
      </span>
      {!compact && (
        <span className="brand-name">
          Pyan <em>Thone</em>
        </span>
      )}
    </div>
  );
}
