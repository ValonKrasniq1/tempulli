import { SOCIAL } from "../lib/site";
import SocialIcon from "./SocialIcon";

/* "Ndiq Tempullin" – shfaq vetem kanalet qe kane link ne lib/site.ts */


export default function FollowLinks({ title = "Ndiq Tempullin", compact = false }: { title?: string; compact?: boolean }) {
  const links = SOCIAL.filter((s) => s.url);
  if (!links.length) return null;

  return (
    <div className={compact ? "" : "rounded-xl border border-white/10 p-5"}>
      {title && <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#f04b68]">{title}</p>}
      <div className="flex flex-wrap gap-2">
        {links.map((s) => (
          <a
            key={s.key}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            <SocialIcon name={s.key} size={17} />
            {s.name}
          </a>
        ))}
      </div>
    </div>
  );
}
