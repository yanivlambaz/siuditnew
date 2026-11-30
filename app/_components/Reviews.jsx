import { Star } from "lucide-react";
import { REVIEWS } from "../_data/reviews";

/**
 * כרטיסי ביקורת בסגנון Google — מוצג רק כשיש ביקורות אמיתיות בהגדרות.
 */
export default function Reviews({ className = "" }) {
  if (!REVIEWS?.length) return null;

  return (
    <section className={["space-y-4", className].join(" ")} aria-label="ביקורות לקוחות">
      <h3 className="text-[15px] font-extrabold text-[#0a1f44]">מה אומרים עלינו</h3>
      <ul className="space-y-3">
        {REVIEWS.map((r) => (
          <li
            key={`${r.name}-${r.date}-${r.sourceUrl}`}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm ring-1 ring-slate-100"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] font-bold text-[#0a1f44]">{r.name}</span>
              <span className="flex items-center gap-0.5 text-amber-500" aria-label={`דירוג ${r.rating} מתוך 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5"
                    fill={i < Math.round(r.rating) ? "currentColor" : "none"}
                    strokeWidth={2}
                  />
                ))}
              </span>
            </div>
            <p className="mt-1 text-[11px] font-medium text-slate-500">{r.date}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-slate-700">{r.text}</p>
            {r.sourceUrl ? (
              <a
                href={r.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-[12px] font-bold text-[#1f6bff] hover:underline"
              >
                מקור הביקורת
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}