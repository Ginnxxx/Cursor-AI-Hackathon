import { Repeat2 } from "lucide-react";

export function Logo() {
  return (
    <a className="brand-lockup" href="#discover" aria-label="Pyan Thone home">
      <span className="brand-mark" aria-hidden="true">
        <Repeat2 size={21} strokeWidth={2.3} />
      </span>
      <span className="brand-name">
        Pyan <em>Thone</em>
      </span>
    </a>
  );
}
