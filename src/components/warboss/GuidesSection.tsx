"use client";

import type { Guide } from "@/lib/warboss/types";
import { GUIDES } from "@/lib/warboss/guides";
import SectionTag from "./SectionTag";

export default function GuidesSection({
  onOpen,
}: {
  onOpen: (guide: Guide) => void;
}) {
  return (
    <section
      id="guides"
      className="scroll-mt-24 border-b border-white/[0.07] py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionTag number="02">Field guides</SectionTag>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Short reads. Better fights.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">
              No twenty-minute videos. Each guide is a quick read with steps you
              can use in the next match.
            </p>
          </div>
          <span className="shrink-0 self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/40 sm:self-auto">
            {GUIDES.length} guides · 3-4 min each
          </span>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {GUIDES.map((guide) => (
            <button
              key={guide.id}
              type="button"
              onClick={() => onOpen(guide)}
              aria-haspopup="dialog"
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D110C] p-5 text-left transition hover:border-white/25 hover:bg-[#11160F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] motion-safe:hover:-translate-y-0.5 sm:p-6"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-0.5 opacity-80"
                style={{ backgroundColor: guide.accent }}
              />

              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                  <span style={{ color: guide.accent }}>{guide.number}</span>
                  <span aria-hidden className="h-px w-4 bg-white/20" />
                  {guide.category}
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-white/30">
                  {guide.readTime} read
                </span>
              </div>

              <h3 className="mt-5 max-w-md text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl">
                {guide.title}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/50">
                {guide.summary}
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
                <span className="text-xs font-semibold text-white/65 transition group-hover:text-white">
                  Read the guide
                </span>
                <span
                  aria-hidden
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-sm text-white/55 transition group-hover:border-white/25 group-hover:text-white"
                >
                  →
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
