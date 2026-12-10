import Link from "next/link";
import { price, techImage, type TechProduct } from "../lib/tech";

import LineIcon from "./LineIcon";
export default function TechProductCard({ x, hidePartner = false }: { x: TechProduct; hidePartner?: boolean }) {
  return (
    <Link href={`/teknologji/shop/${x.id}`} className="tp-t-card group overflow-hidden rounded-2xl">
      <div className="relative aspect-square overflow-hidden bg-black/20">
        {x.image_paths?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={techImage(x.image_paths[0])} alt={x.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <span className="flex h-full items-center justify-center text-4xl"><LineIcon name="smartphone" /></span>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white tp-t-white">{x.condition}</span>
        {x.featured && <span className="absolute right-2 top-2 rounded-full bg-[#16a34a] px-2 py-0.5 text-[10px] font-bold text-white tp-t-white">★</span>}
      </div>
      <div className="p-3 sm:p-4">
        <p className="tp-t-title text-lg font-black">{price(x.price)}</p>
        <h3 className="tp-t-title line-clamp-2 text-sm font-semibold sm:text-base">{x.title}</h3>
        {!hidePartner && x.tech_partners && <p className="tp-t-muted mt-1 text-xs">{x.tech_partners.name} · {x.tech_partners.city}</p>}
      </div>
    </Link>
  );
}
