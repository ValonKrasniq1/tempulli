import { Fragment, type ReactNode } from "react";
import { InlineRead } from "./ReadNext";
import type { ReadItem } from "../lib/readNext";

/* Shfaq tekstin e lajmit. Formati (si ne editorin e adminit):
   ## Nentitull · ### Nentitull i vogel · **i trashe** · *i pjerret* · [tekst](https://link)
   - pike · 1. pike me numer · > citat · --- vije · ![pershkrim](foto) · link YouTube ne rresht te vetin
   Tekstet e vjetra (pa format) dalin si me pare: paragrafe me rreshta. Asnje HTML nuk ekzekutohet. */

const YT = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})\S*$/;
const IMG = /^!\[([^\]]*)\]\((\S+?)\)$/;

function safeHref(url: string) {
  // vetem https://, http:// ose adresa brenda portalit ("/..."), kurre "//domain-tjeter" apo javascript:
  return /^(https?:\/\/[^\s"'<>]+|\/(?!\/)[^\s"'<>]*)$/i.test(url.trim()) ? url.trim() : null;
}

function inline(text: string, key = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*\s][^*]*?)\*|_([^_\s][^_]*?)_|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[2]) out.push(<strong key={k}>{inline(m[2], k)}</strong>);
    else if (m[3] || m[4]) out.push(<em key={k}>{inline(m[3] || m[4], k)}</em>);
    else if (m[5]) {
      const href = safeHref(m[6]);
      out.push(
        href ? (
          <a key={k} href={href} {...(href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="font-semibold text-[#f04b68] underline underline-offset-2">
            {m[5]}
          </a>
        ) : (
          m[5]
        )
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function withBreaks(lines: string[], key: string) {
  return lines.flatMap((l, i) => (i ? [<br key={`${key}-br${i}`} />, ...inline(l, `${key}-${i}`)] : inline(l, `${key}-${i}`)));
}

export default function ArticleBody({ text, className = "", inlineRead = null, accent = "#D41C3D" }: { text: string | null | undefined; className?: string; inlineRead?: ReadItem | null; accent?: string }) {
  const blocks = (text || "").replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  // nje rresht i vetem me foto/YouTube/titull brenda nje blloku ndahet me vete
  const parts: string[] = [];
  for (const b of blocks) {
    let buf: string[] = [];
    for (const line of b.split("\n")) {
      const t = line.trim();
      if (YT.test(t) || IMG.test(t) || /^#{2,3}\s/.test(t) || t === "---") {
        if (buf.length) parts.push(buf.join("\n"));
        parts.push(t);
        buf = [];
      } else buf.push(line);
    }
    if (buf.length) parts.push(buf.join("\n"));
  }

  // "Lexo edhe" ne mes te tekstit: pas paragrafit te 3-te, vetem te lajmet me te gjata
  let inlineAt = -1;
  if (inlineRead && parts.length >= 6) {
    let n = 0;
    for (let i = 0; i < parts.length; i++) {
      if (!/^(#{2,3}\s|---$|!\[|>|https?:)/.test(parts[i])) n++;
      if (n === 3) { inlineAt = i + 1; break; }
    }
    if (inlineAt >= parts.length - 1) inlineAt = -1;
  }

  return (
    <div data-read-body className={`tp-article-body ${className}`}>
      {parts.map((b, i) => <Fragment key={`f${i}`}>{i === inlineAt && inlineRead ? <InlineRead item={inlineRead} accent={accent} /> : null}{((): ReactNode => {
        const k = `b${i}`;
        const lines = b.split("\n");
        let m: RegExpMatchArray | null;
        if ((m = b.match(YT)))
          return (
            <div key={k} className="my-8 aspect-video overflow-hidden rounded-xl bg-black">
              <iframe src={`https://www.youtube-nocookie.com/embed/${m[1]}?rel=0`} title="Video" className="h-full w-full border-0" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            </div>
          );
        if ((m = b.match(IMG))) {
          const src = safeHref(m[2]);
          return src ? (
            <figure key={k} className="my-8">
              <img src={src} alt={m[1]} loading="lazy" className="w-full rounded-xl" />
              {m[1] && <figcaption className="mt-2 text-sm opacity-60">{m[1]}</figcaption>}
            </figure>
          ) : null;
        }
        if (b.startsWith("### ")) return <h3 key={k} className="mb-3 mt-8 text-xl font-extrabold">{inline(b.slice(4), k)}</h3>;
        if (b.startsWith("## ")) return <h2 key={k} className="mb-4 mt-10 text-2xl font-extrabold">{inline(b.slice(3), k)}</h2>;
        if (b === "---") return <hr key={k} className="my-10 border-current opacity-15" />;
        if (lines.every((l) => /^\s*>\s?/.test(l)))
          return (
            <blockquote key={k} className="my-8 border-l-4 border-[#D41C3D] pl-5 text-[1.1em] font-semibold italic">
              {withBreaks(lines.map((l) => l.replace(/^\s*>\s?/, "")), k)}
            </blockquote>
          );
        if (lines.every((l) => /^\s*[-*•]\s+/.test(l)))
          return (
            <ul key={k} className="my-6 list-disc space-y-2 pl-6">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*•]\s+/, ""), `${k}-${j}`)}</li>)}
            </ul>
          );
        if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l)))
          return (
            <ol key={k} className="my-6 list-decimal space-y-2 pl-6">
              {lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*\d+[.)]\s+/, ""), `${k}-${j}`)}</li>)}
            </ol>
          );
        return <p key={k} className="mb-6">{withBreaks(lines, k)}</p>;
      })()}</Fragment>)}
    </div>
  );
}
