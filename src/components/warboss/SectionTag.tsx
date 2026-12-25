import type { ReactNode } from "react";
import { BRAND_ACCENT } from "@/lib/warboss/weapons";

export default function SectionTag({
  number,
  children,
  accent = BRAND_ACCENT,
}: {
  number: string;
  children: ReactNode;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">
      <span style={{ color: accent }}>{number}</span>
      <span aria-hidden className="h-px w-6 bg-white/20" />
      <span>{children}</span>
    </div>
  );
}
