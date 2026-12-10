import Link from "next/link";
import type { ReadItem } from "../lib/readNext";
import { rubrikaLabel } from "../lib/rubrikat";

/* Fundi i lajmit: "Lexo edhe" (rubrika e njejte) + "Më të lexuarat" (48 orët e fundit). */
export default function ReadNext({ related, popular, accent = "#D41C3D", className = "" }: { related: ReadItem[]; popular: ReadItem[]; accent?: string; className?: string }) {
  const cards = related.slice(0, 4);
  if (!cards.length && !popular.length) return null;
  return (
    <div className={className}>
      {cards.length > 0 && (
        <section aria-label="Lexo edhe">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-extrabold text-white">
            <span className="h-5 w-1 rounded" style={{ background: accent }} aria-hidden="true" />
            Lexo edhe
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {cards.map((r) => (
              <li key={r.slug}>
                <Link href={`/${r.slug}`} className="group flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 transition-colors hover:border-white/25 sm:flex-col sm:p-0 sm:overflow-hidden">
                  {r.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image_url} alt="" loading="lazy" className="h-20 w-28 shrink-0 rounded-lg object-cover sm:h-40 sm:w-full sm:rounded-none" />
                  ) : (
                    <span className="h-20 w-28 shrink-0 rounded-lg bg-white/10 sm:h-40 sm:w-full sm:rounded-none" />
                  )}
                  <span className="flex flex-col justify-center sm:px-3.5 sm:pb-3.5">
                    {r.category && <span className="mb-1 text-[11px] font-extrabold uppercase tracking-wide" style={{ color: accent }}>{rubrikaLabel(r.category)}</span>}
                    <span className="line-clamp-3 text-[15px] font-bold leading-snug text-white group-hover:underline">{r.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {popular.length > 0 && (
        <section aria-label="Më të lexuarat" className="mt-10">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-white">
            <span className="h-5 w-1 rounded" style={{ background: accent }} aria-hidden="true" />
            Më të lexuarat tani
          </h2>
          <ol className="divide-y divide-white/10">
            {popular.map((r, i) => (
              <li key={r.slug}>
                <Link href={`/${r.slug}`} className="group flex items-start gap-4 py-3.5">
                  <span className="w-7 shrink-0 text-3xl font-black leading-none" style={{ color: accent }}>{i + 1}</span>
                  <span className="line-clamp-2 text-[15px] font-bold leading-snug text-white group-hover:underline">{r.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}

/* Karta e vogel "LEXO EDHE" ne mes te tekstit */
export function InlineRead({ item, accent = "#D41C3D" }: { item: ReadItem; accent?: string }) {
  return (
    <aside className="not-prose my-8">
      <Link href={`/${item.slug}`} className="group flex items-center gap-3 rounded-xl border-l-4 bg-white/[0.04] p-3 pr-4" style={{ borderColor: accent }}>
        {item.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image_url} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded-lg object-cover" />
        )}
        <span className="min-w-0">
          <span className="block text-[11px] font-extrabold uppercase tracking-wide" style={{ color: accent }}>Lexo edhe</span>
          <span className="line-clamp-2 text-[15px] font-bold leading-snug text-white group-hover:underline" style={{ fontStyle: "normal" }}>{item.title}</span>
        </span>
      </Link>
    </aside>
  );
}
