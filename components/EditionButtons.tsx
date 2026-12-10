"use client";
/* Edicionet ne meny: Te gjitha / Kosove / Lugina / Diaspora -> hap ballinen e Tempullit me ate edicion */
import { useRouter } from "next/navigation";
import { EDITIONS, setEdition, useEdition } from "../lib/edition";

export default function EditionButtons({ onPick, tech = false }: { onPick?: () => void; tech?: boolean }) {
  const router = useRouter();
  const [cur] = useEdition();
  return (
    <div className="grid grid-cols-2 gap-2">
      {EDITIONS.map((e) => {
        const on = !tech && cur === e.key;
        return (
          <button
            key={e.key}
            type="button"
            onClick={() => {
              setEdition(e.key);
              onPick?.();
              router.push("/");
            }}
            className={`rounded-xl border px-2.5 py-2 text-left sm:px-3 sm:py-2.5 transition-colors ${
              tech ? "tp-t-card" : on ? "border-[#D41C3D] bg-[#D41C3D]/15" : "border-white/10 hover:bg-white/10"
            }`}
          >
            <span className={`block text-[13px] font-bold sm:text-[14px] ${tech ? "tp-t-title" : "text-white"}`}>{e.label}</span>
            <span className={`block text-[11px] leading-tight ${tech ? "tp-t-muted" : "text-white/50"}`}>{e.desc}</span>
          </button>
        );
      })}
    </div>
  );
}
