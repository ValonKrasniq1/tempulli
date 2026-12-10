/* Kartat e lajmeve sportive (perdoren te temat dhe te "Të gjitha lajmet") */
import Link from "next/link";
import type { SportPost } from "../lib/sport";
import { ago } from "../lib/sport";

export function SportImg({ src, alt, className = "" }: { src: string | null; alt: string; className?: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-[#0f1d3a] text-3xl font-black text-[#60a5fa]">T</div>
  );
}

export default function SportList({ posts }: { posts: SportPost[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((p) => (
        <Link key={p.id} href={`/${p.slug}`} className="tp-t-card group overflow-hidden rounded-2xl">
          <div className="aspect-[16/9] overflow-hidden bg-black/30">
            <SportImg src={p.image_url} alt={p.title} className="transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div className="p-4">
            <p className="tp-t-kicker">{ago(p.created_at)} më parë</p>
            <h2 className="tp-t-title mt-1 line-clamp-3 font-extrabold leading-snug">{p.title}</h2>
            {p.lead && <p className="tp-t-text mt-1.5 line-clamp-2 text-sm">{p.lead}</p>}
          </div>
        </Link>
      ))}
    </div>
  );
}
