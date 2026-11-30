"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ShieldCheck } from "lucide-react";

const LEGAL_LINKS = [
  { href: "/privacy-policy", label: "מדיניות פרטיות" },
  { href: "/terms", label: "תנאי שימוש" },
  { href: "/accessibility", label: "הצהרת נגישות" },
];

/**
 * Compact, non-intrusive cookie notice.
 * Fixed near the bottom, horizontally centered, small system-notification feel.
 * DOM order matches visual/keyboard order (no row-reverse focus mismatches).
 */
export default function CookieConsentBanner({
  open,
  onAcceptAll,
  onRejectNonEssential,
  onOpenSettings,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          role="region"
          aria-label="הודעת עוגיות"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={[
            "fixed inset-x-0 z-[65]",
            "bottom-[calc(env(safe-area-inset-bottom,0px)+var(--siudit-sticky-cta-h,0px))]",
            "border-t border-slate-200/90 bg-white/97 shadow-[0_-8px_28px_-12px_rgba(10,31,68,0.25)] backdrop-blur-md",
          ].join(" ")}
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-start gap-2.5 sm:items-center">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1851d8] sm:mt-0" strokeWidth={2.2} aria-hidden />
              <p className="text-[12px] font-bold leading-snug text-slate-700 sm:text-[12.5px]">
                עוגיות להפעלת האתר ולמדידה — לפי בחירתך.{" "}
                {LEGAL_LINKS.map((l, i) => (
                  <span key={l.href}>
                    {i > 0 ? " · " : ""}
                    <Link href={l.href} className="text-[#1851d8] underline-offset-2 hover:underline">
                      {l.label}
                    </Link>
                  </span>
                ))}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:justify-end">
              <button
                type="button"
                onClick={onRejectNonEssential}
                className="h-9 flex-1 rounded-full px-3 text-[12.5px] font-bold text-slate-600 transition hover:bg-slate-100 hover:text-[#0a1f44] focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 sm:flex-none"
              >
                דחה לא-הכרחיות
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="h-9 flex-1 rounded-full border border-slate-200 bg-white px-3 text-[12.5px] font-bold text-[#0a1f44] transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1f6bff]/45 sm:flex-none"
              >
                הגדרות עוגיות
              </button>
              <button
                type="button"
                onClick={onAcceptAll}
                className="h-9 flex-1 rounded-full bg-[#1f6bff] px-4 text-[12.5px] font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(31,107,255,0.7)] transition hover:bg-[#1851d8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1f6bff]/50 focus-visible:ring-offset-2 sm:flex-none"
              >
                קבל הכל
              </button>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
