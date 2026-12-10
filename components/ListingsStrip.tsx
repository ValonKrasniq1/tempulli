"use client";
/* Blloku "Shpallje" brenda portalit: shpalljet me te reja nga Shit–Bli dhe Puna,
   te lajmet dhe ne ballinë. Lexuesi i lajmeve i sheh shpalljet pa i kerkuar,
   prandaj shpallja ne Tempulli merr me shume shikime se ne nje faqe vetem me shpallje. */
import LineIcon from "./LineIcon";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { regionOfCity } from "../lib/marketplace";

type Item = {
  id: string;
  kind: "jobs" | "market";
  title: string;
  city: string;
  price: number | null;
  image_paths: string[] | null;
  created_at: string;
  from_abroad?: boolean | null;
};

const imageUrl = (p: string) => supabase.storage.from("marketplace-images").getPublicUrl(p).data.publicUrl;

export default function ListingsStrip({
  region = "all",
  limit = 8,
  className = "",
}: {
  region?: "all" | "kosove" | "lugina";
  limit?: number;
  className?: string;
}) {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let active = true;
    supabase
      .from("marketplace_listings")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(60)
      .then(({ data }) => {
        if (!active) return;
        const now = Date.now();
        const all = ((data as (Item & { expires_at?: string | null })[]) || []).filter((x) => (!x.expires_at || Date.parse(x.expires_at) > now) && (region === "all" || regionOfCity(x.city) === region));
        setItems(all.slice(0, limit));
      });
    return () => {
      active = false;
    };
  }, [region, limit]);

  if (items === null) return null;

  const label = region === "lugina" ? "Shpallje nga Lugina" : region === "kosove" ? "Shpallje nga Kosova" : "Shpallje";
  const q = region === "all" ? "" : `?rajoni=${region}`;

  return (
    <section className={className} aria-label={label} data-listings-strip="">
      <div className="mb-5 flex items-center justify-between gap-3 border-b-2 border-[#D41C3D] pb-2.5">
        <h2 className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <span className="h-3 w-3 shrink-0 rounded-sm bg-[#D41C3D]" aria-hidden="true" />
          <Link href={`/shit-bli${q}`} className="hover:text-[#ff647e]">{label}</Link>
        </h2>
        <div className="flex shrink-0 items-center gap-4 text-sm font-semibold">
          <Link href={`/pune${q}`} className="text-white/70 hover:text-[#f04b68]">Punë</Link>
          <Link href={`/shit-bli${q}`} className="text-white/70 hover:text-[#f04b68]">Të gjitha →</Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="tp-box flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div>
            <p className="tp-box-title text-lg font-extrabold">Shit diçka falas në Tempulli</p>
            <p className="tp-box-text mt-1 text-sm">
              Vetura, banesa, telefona ose oferta pune, në Kosovë dhe në Luginë. Shpallja jote del këtu, para mijëra lexuesve të lajmeve.
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link href="/shit-bli?publiko=1" className="rounded-xl bg-[#D41C3D] px-5 py-3 text-sm font-bold text-white">+ Shit diçka</Link>
            <Link href="/pune?publiko=1" className="tp-box-btn2 rounded-xl px-5 py-3 text-sm font-bold">Posto punë</Link>
          </div>
        </div>
      ) : (
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-5 sm:overflow-visible sm:px-0">
          {items.map((x) => (
            <Link key={x.id} href={`/shpallje/${x.id}`} data-jobs-item={x.kind === "jobs" ? "" : undefined} data-market-item={x.kind === "market" ? "" : undefined} className="tp-mk-card group w-[46%] shrink-0 snap-start overflow-hidden rounded-2xl sm:w-auto">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#24272D]">
                {x.image_paths?.[0] ? (
                  x.kind === "jobs" ? (
                    <>
                      {/* oferta e punes (poster): e plote, me sfond te turbullt */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl(x.image_paths[0])} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-xl" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imageUrl(x.image_paths[0])} alt={x.title} loading="lazy" className="relative h-full w-full object-contain" />
                    </>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl(x.image_paths[0])} alt={x.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  )
                ) : (
                  <span className="flex h-full items-center justify-center text-2xl text-white/30"><LineIcon name={x.kind === "jobs" ? "briefcase" : "bag"} /></span>
                )}
                {x.kind === "jobs" && <span className="absolute left-2 top-2 rounded-md bg-[#D41C3D] px-2 py-0.5 text-[11px] font-bold text-white">PUNË</span>}
                {x.from_abroad && <span className="absolute right-2 top-2 rounded-md bg-[#E6F1FB] px-1.5 py-1 text-[#0C447C]"><LineIcon name="plane" size={13} /></span>}
              </div>
              <div className="p-3">
                {x.price !== null && (
                  <p className="text-base font-black">
                    {x.price.toLocaleString("de-DE")} €{x.kind === "jobs" && <span className="text-xs font-semibold text-white/50"> /muaj</span>}
                  </p>
                )}
                <h3 className="line-clamp-2 text-sm font-bold leading-snug">{x.title}</h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-white/50"><LineIcon name="pin" className="text-[#f04b68]" />{x.city}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
