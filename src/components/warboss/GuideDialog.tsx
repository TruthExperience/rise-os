import type { Guide } from "@/lib/warboss/types";
import { SNAPSHOT_DATE } from "@/lib/warboss/weapons";

export default function GuideDialog({
  guide,
  onClose,
}: {
  guide: Guide | null;
  onClose: () => void;
}) {
  if (!guide) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-dialog-title"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close guide"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
      />

      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0D110C] shadow-2xl sm:max-h-[85vh] sm:rounded-3xl">
        <div
          aria-hidden
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: guide.accent }}
        />

        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-6">
          <div>
            <p
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: guide.accent }}
            >
              {guide.number} // {guide.category} // {guide.readTime} read
            </p>
            <h3
              id="guide-dialog-title"
              className="mt-3 text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl"
            >
              {guide.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/50">
              {guide.summary}
            </p>
          </div>

          <button
            autoFocus
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6">
          <div className="space-y-7">
            {guide.sections.map((section, index) => (
              <section key={section.heading}>
                <div className="flex items-baseline gap-3">
                  <span
                    className="font-mono text-[10px] font-bold"
                    style={{ color: guide.accent }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h4 className="text-base font-bold text-white sm:text-lg">
                    {section.heading}
                  </h4>
                </div>

                {section.body && (
                  <p className="mt-2 pl-7 text-sm leading-relaxed text-white/60">
                    {section.body}
                  </p>
                )}

                {section.bullets && (
                  <ul className="mt-2 space-y-2 pl-7">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex gap-2.5 text-sm leading-relaxed text-white/60"
                      >
                        <span
                          aria-hidden
                          className="mt-[7px] h-1 w-1 shrink-0 rounded-sm"
                          style={{ backgroundColor: guide.accent }}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-white/40">
              Meta snapshot: {SNAPSHOT_DATE}. Check the source pages after a
              patch.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/75 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
            >
              Back to Warboss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
