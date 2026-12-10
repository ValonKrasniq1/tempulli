"use client";
/* "Ndërto PC-në": zgjidh pjeset, kontrollohet perputhshmeria (soketi, RAM, furnizuesi) dhe hapen dyqanet */
import { useMemo, useState } from "react";
import { BOARDS, CPUS, DISKS, GPUS, PRESETS, PSUS, RAMS, recommendedPsu } from "../lib/pcParts";
import { StoreLinks } from "./PartSearch";
import PcCase, { type PartKey } from "./PcCase";

import LineIcon from "./LineIcon";
type Pick = { cpu: string; board: string; gpu: string; ram: string; disk: string; psu: number };

export default function PcBuilder() {
  const [p, setP] = useState<Pick>({ ...PRESETS[2] });
  const [open, setOpen] = useState<string | null>(null);
  const [focus, setFocus] = useState<PartKey | null>(null);
  const set = (k: keyof Pick, v: string | number) => {
    setP((x) => ({ ...x, [k]: v }));
    setFocus(k as PartKey);
  };

  const cpu = CPUS.find((c) => c.name === p.cpu)!;
  const board = BOARDS.find((b) => b.name === p.board)!;
  const gpu = GPUS.find((g) => g.name === p.gpu)!;
  const ramType = p.ram.includes("DDR5") ? "DDR5" : "DDR4";
  const need = recommendedPsu(cpu.watt, gpu.watt);

  const checks = useMemo(() => {
    const out: { ok: boolean; text: string }[] = [];
    out.push(cpu.socket === board.socket ? { ok: true, text: `Procesori dhe pllaka amë: të dyja ${cpu.socket}` } : { ok: false, text: `Procesori është ${cpu.socket}, pllaka amë ${board.socket}. Zgjidh pllakë ${cpu.socket}.` });
    out.push(board.mem === ramType ? { ok: true, text: `RAM ${ramType} përputhet me pllakën amë` } : { ok: false, text: `Pllaka amë merr ${board.mem}, ti ke zgjedhur ${ramType}.` });
    if (!cpu.mem.includes(board.mem)) out.push({ ok: false, text: `${cpu.name} nuk punon me ${board.mem}.` });
    out.push(p.psu >= need ? { ok: true, text: `Furnizuesi ${p.psu} W mjafton (rekomandohen të paktën ${need} W)` } : { ok: false, text: `Furnizuesi ${p.psu} W është i dobët. Rekomandohen të paktën ${need} W.` });
    if (gpu.watt === 0 && !cpu.igpu) out.push({ ok: false, text: `${cpu.name} s'ka grafikë të integruar: duhet kartelë grafike, përndryshe s'ka figurë.` });
    return out;
  }, [cpu, board, gpu, ramType, p.psu, need]);

  const allOk = checks.every((c) => c.ok);
  const parts: [keyof Pick, string, string[]][] = [
    ["cpu", "Procesori (CPU)", CPUS.map((c) => c.name)],
    ["board", "Pllaka amë", BOARDS.map((b) => b.name)],
    ["gpu", "Kartela grafike (GPU)", GPUS.map((g) => g.name)],
    ["ram", "RAM", RAMS],
    ["disk", "Disku", DISKS],
    ["psu", "Furnizuesi (PSU)", PSUS.map((w) => `${w} W`)],
  ];
  const label = (k: keyof Pick) => (k === "psu" ? `${p.psu} W` : String(p[k]));
  const searchTerm = (k: keyof Pick) => (k === "psu" ? `PSU ${p.psu}W 80+ Gold` : k === "board" ? board.name.replace("Pllakë amë ", "motherboard ") : label(k));
  const listText = parts.map(([k, n]) => `${n}: ${label(k)}`).join("\n");

  return (
    <div id="pc-builder" className="scroll-mt-28">
      <p className="tp-t-kicker">PC Builder</p>
      <h2 className="tp-t-mega tp-t-title mt-2 text-4xl sm:text-5xl">Ndërto PC-në tënde</h2>
      <p className="tp-t-text mt-2 max-w-2xl">Zgjidh një nisje të gatshme ose pjesët një nga një. Të tregojmë nëse përputhen dhe ku t&apos;i gjesh në Kosovë, Evropë e Amerikë.</p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {PRESETS.map((x) => (
          <button key={x.name} type="button" onClick={() => setP({ cpu: x.cpu, board: x.board, gpu: x.gpu, ram: x.ram, disk: x.disk, psu: x.psu })} className="tp-t-card shrink-0 rounded-2xl px-4 py-3 text-left">
            <span className="tp-t-title block font-extrabold">{x.name}</span>
            <span className="tp-t-muted block text-xs">{x.desc}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        <PcCase focus={focus} noGpu={gpu.watt === 0} names={{ board: board.name, cpu: cpu.name, gpu: gpu.name, ram: p.ram, disk: p.disk, psu: `${p.psu} W` }} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-2">
          {parts.map(([k, n, opts]) => (
            <div key={k} className="tp-t-card rounded-2xl p-3 sm:p-4">
              <div className="grid gap-2 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-center">
                <span className="tp-t-muted text-xs font-bold uppercase tracking-wider">{n}</span>
                <select
                  value={k === "psu" ? `${p.psu} W` : String(p[k])}
                  onChange={(e) => set(k, k === "psu" ? Number(e.target.value.replace(/\D/g, "")) : e.target.value)}
                  className="tp-t-field w-full rounded-xl px-3 py-2.5 text-sm font-bold"
                  aria-label={n}
                >
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
                {!(k === "gpu" && gpu.watt === 0) && (
                  <span className="flex gap-1.5">
                  <button type="button" onClick={() => { setFocus(null); setTimeout(() => setFocus(k as PartKey), 0); document.getElementById("pc-builder")?.scrollIntoView({ behavior: "smooth" }); }} className="tp-t-btn2 rounded-full px-3 py-2 text-xs font-bold"><LineIcon name="pin" /> Ku vendoset</button>
                  <button type="button" onClick={() => setOpen(open === k ? null : k)} className="tp-t-chip rounded-full px-3 py-2 text-xs font-bold">
                    {open === k ? "Mbyll" : <><LineIcon name="search" /> Gjej çmimin</>}
                  </button>
                  </span>
                )}
              </div>
              {open === k && (
                <div className="mt-3">
                  <StoreLinks q={searchTerm(k)} />
                </div>
              )}
            </div>
          ))}
        </div>

        <aside className="tp-t-surface h-fit rounded-3xl p-5 lg:sticky lg:top-28">
          <p className={`text-lg font-black ${allOk ? "tp-t-neon" : "text-[#f59e0b]"}`}>{allOk ? "✓ Pjesët përputhen" : "⚠ Kontrollo pjesët"}</p>
          <ul className="mt-3 grid gap-2 text-sm">
            {checks.map((c) => (
              <li key={c.text} className="flex gap-2">
                <span className={c.ok ? "tp-t-neon" : "text-[#f59e0b]"}>{c.ok ? "✓" : "✕"}</span>
                <span className="tp-t-text">{c.text}</span>
              </li>
            ))}
          </ul>
          <p className="tp-t-muted mt-4 text-xs">Konsumi i përafërt: ~{cpu.watt + gpu.watt + 100} W. Kontrollo gjithmonë edhe madhësinë e kutisë dhe të kartelës grafike.</p>
          <div className="mt-4 grid gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(`PC-ja ime (Tempulli Tech):\n${listText}\n\nhttps://www.tempulli.info/teknologji/kompjutera#pc-builder`)}`} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-4 py-3 text-center text-sm font-bold text-white tp-t-white">
              Dërgoja listën dikujt në WhatsApp
            </a>
            <a href="/teknologji/partneret" className="tp-t-btn2 rounded-xl px-4 py-3 text-center text-sm font-bold">Pyet një servis ta montojë</a>
          </div>
        </aside>
      </div>
    </div>
  );
}
