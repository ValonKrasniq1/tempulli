"use client";
/* "Shtëpiza" e PC-së: kutia e hapur nga ana. Klikon pjesen -> ndrizon dhe "hyn" ne vendin e saj,
   me hapat si montohet. "Monto hap pas hapi" i vendos pjeset me radhe, si ne realitet. */
import { useEffect, useState } from "react";

export type PartKey = "board" | "cpu" | "cooler" | "ram" | "disk" | "psu" | "gpu" | "cables";

export const STEPS: { key: PartKey; title: string; where: string; how: string[] }[] = [
  { key: "board", title: "Pllaka amë", where: "Në pjesën e sipërme të kutisë, e vidhosur te shtyllat metalike (standoffs).", how: ["Vendos pllakën e mbrojtjes (I/O shield) mbrapa kutisë, nëse s'është e integruar.", "Ule pllakën që portat (USB, rrjeti) të dalin nga vrima mbrapa.", "Vidhose me 6–9 vida te shtyllat. Mos e shtrëngo shumë."] },
  { key: "cpu", title: "Procesori (CPU)", where: "Në soketin katror në mes të pllakës amë.", how: ["Ngrije levën metalike të soketit.", "Gjej trekëndëshin e artë në cep të procesorit dhe përputhe me trekëndëshin në soket.", "Lëshoje lehtë pa e shtyrë, pastaj ule levën. Mos i prek kunjat."] },
  { key: "cooler", title: "Ftohësi i procesorit", where: "Mbi procesor, i vidhosur rreth soketit.", how: ["Nëse ftohësi s'ka pastë termike të vendosur, vendos një pikë sa një kokërr bizele në mes të procesorit.", "Vendose ftohësin drejt mbi procesor dhe vidhose kryq (si X), pak nga pak.", "Lidhe kabllon e ventilatorit te porta CPU_FAN në pllakë."] },
  { key: "ram", title: "RAM", where: "Në slotet e gjata djathtas procesorit.", how: ["Hapi kapëset në skajet e sloteve.", "Me 2 module, përdor slotet 2 dhe 4 (shiko manualin).", "Përputhe prerjen në RAM me slotin dhe shtyp fort derisa kapëset të bëjnë 'klik'."] },
  { key: "disk", title: "Disku SSD NVMe (M.2)", where: "Në slotin e vogël M.2 poshtë procesorit, shpesh nën një pllakë ftohëse.", how: ["Hiqe pllakën ftohëse të slotit M.2 (nëse ka).", "Fute SSD-në pjerrtas (rreth 30°) në slot.", "Shtype poshtë dhe fiksoje me vidën e vogël ose kapësen."] },
  { key: "psu", title: "Furnizuesi (PSU)", where: "Poshtë, në fund të kutisë, me ventilatorin nga poshtë.", how: ["Fute furnizuesin nga mbrapa ose anash, me ventilatorin poshtë (nëse kutia ka filtër poshtë).", "Vidhose me 4 vida nga mbrapa.", "Çelësi i furnizuesit mbetet në 0 deri në fund."] },
  { key: "gpu", title: "Kartela grafike (GPU)", where: "Në slotin e gjatë PCIe x16, i pari poshtë procesorit.", how: ["Hiq 2–3 pllakëzat metalike mbrapa kutisë, përballë slotit.", "Shtyje kartelën drejt në slotin PCIe x16 derisa të bëjë 'klik'.", "Vidhose mbrapa dhe lidhe kabllon e rrymës PCIe nga furnizuesi."] },
  { key: "cables", title: "Kabllot", where: "Nga furnizuesi te pllaka, procesori dhe kartela grafike.", how: ["Kablloja e madhe 24-pin → anash pllakës amë.", "Kablloja 8-pin CPU → lart majtas pllakës.", "Kabllot e butonit Power dhe USB të kutisë → poshtë djathtas pllakës (shiko manualin). Pastaj ndize!"] },
];

export default function PcCase({ focus, names, noGpu = false }: { focus?: PartKey | null; names: Partial<Record<PartKey, string>>; noGpu?: boolean }) {
  const steps = STEPS.filter((s) => !(noGpu && s.key === "gpu"));
  const [step, setStep] = useState(steps.length - 1); // te gjitha te montuara
  const [active, setActive] = useState<PartKey | null>(null);

  useEffect(() => {
    if (!focus) return;
    const i = steps.findIndex((s) => s.key === focus);
    if (i >= 0) {
      setStep(Math.max(i, 0));
      setActive(focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  const shown = (k: PartKey) => steps.findIndex((s) => s.key === k) <= step;
  const cur = steps.find((s) => s.key === active) || steps[step];
  const cls = (k: PartKey) => `tp-pc-part ${shown(k) ? "tp-pc-in" : "tp-pc-out"} ${cur.key === k ? "tp-pc-on" : ""}`;
  const pick = (k: PartKey) => {
    const i = steps.findIndex((s) => s.key === k);
    setStep((v) => Math.max(v, i));
    setActive(k);
  };

  return (
    <div className="tp-pc grid gap-4 rounded-3xl p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <svg viewBox="0 0 400 470" className="h-auto w-full" role="img" aria-label="Kutia e kompjuterit me pjesët">
        {/* KUTIA */}
        <rect x="10" y="10" width="380" height="450" rx="18" className="tp-pc-case" />
        <rect x="24" y="24" width="352" height="422" rx="10" className="tp-pc-inside" />
        <text x="372" y="40" textAnchor="end" className="tp-pc-small">mbrapa →</text>
        {/* ventilatori i perparme (dekor) */}
        <circle cx="58" cy="120" r="22" className="tp-pc-fan" /><circle cx="58" cy="175" r="22" className="tp-pc-fan" />

        {/* PLLAKA AME */}
        <g className={cls("board")} onClick={() => pick("board")} style={{ "--dx": "-60px" } as React.CSSProperties}>
          <rect x="100" y="40" width="250" height="290" rx="8" className="tp-pc-board" />
          {[[112, 52], [338, 52], [112, 318], [338, 318], [225, 52], [225, 318]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" className="tp-pc-screw" />)}
          <rect x="342" y="60" width="14" height="80" rx="2" className="tp-pc-io" />
          {/* soketi */}
          <rect x="150" y="80" width="70" height="70" rx="4" className="tp-pc-socket" />
          {/* slotet RAM */}
          {[0, 1, 2, 3].map((i) => <rect key={i} x={242 + i * 12} y="66" width="6" height="110" rx="2" className="tp-pc-slot" />)}
          {/* M.2 */}
          <rect x="140" y="182" width="95" height="14" rx="3" className="tp-pc-slot" />
          {/* PCIe */}
          <rect x="112" y="226" width="200" height="9" rx="2" className="tp-pc-slot" />
          <rect x="112" y="272" width="200" height="7" rx="2" className="tp-pc-slot" />
        </g>

        {/* CPU */}
        <g className={cls("cpu")} onClick={() => pick("cpu")} style={{ "--dy": "-70px" } as React.CSSProperties}>
          <rect x="160" y="90" width="50" height="50" rx="4" className="tp-pc-cpu" />
          <path d="M163 93 l8 0 l-8 8z" className="tp-pc-mark" />
          <text x="185" y="120" textAnchor="middle" className="tp-pc-chip">CPU</text>
        </g>

        {/* FTOHESI */}
        <g className={cls("cooler")} onClick={() => pick("cooler")} style={{ "--dy": "-90px" } as React.CSSProperties}>
          <rect x="142" y="72" width="86" height="86" rx="10" className="tp-pc-cooler" />
          <circle cx="185" cy="115" r="32" className="tp-pc-fan2" />
          <path d="M185 115 l0 -28 M185 115 l26 14 M185 115 l-26 14" className="tp-pc-blade" />
        </g>

        {/* RAM */}
        <g className={cls("ram")} onClick={() => pick("ram")} style={{ "--dy": "-80px" } as React.CSSProperties}>
          {[1, 3].map((i) => <rect key={i} x={240 + i * 12} y="62" width="10" height="118" rx="2" className="tp-pc-ram" />)}
        </g>

        {/* SSD M.2 */}
        <g className={cls("disk")} onClick={() => pick("disk")} style={{ "--dx": "70px" } as React.CSSProperties}>
          <rect x="142" y="180" width="90" height="18" rx="3" className="tp-pc-ssd" />
          <text x="187" y="193" textAnchor="middle" className="tp-pc-chip">SSD</text>
        </g>

        {/* GPU */}
        {!noGpu && (
          <g className={cls("gpu")} onClick={() => pick("gpu")} style={{ "--dx": "80px" } as React.CSSProperties}>
            <rect x="104" y="222" width="250" height="44" rx="6" className="tp-pc-gpu" />
            <circle cx="170" cy="244" r="16" className="tp-pc-fan2" />
            <circle cx="250" cy="244" r="16" className="tp-pc-fan2" />
            <text x="322" y="249" textAnchor="middle" className="tp-pc-chip">GPU</text>
          </g>
        )}

        {/* PSU */}
        <g className={cls("psu")} onClick={() => pick("psu")} style={{ "--dx": "90px" } as React.CSSProperties}>
          <rect x="200" y="362" width="168" height="76" rx="6" className="tp-pc-psu" />
          <circle cx="250" cy="400" r="26" className="tp-pc-fan2" />
          <text x="330" y="405" textAnchor="middle" className="tp-pc-chip">PSU</text>
        </g>

        {/* KABLLOT */}
        <g className={cls("cables")} onClick={() => pick("cables")}>
          <path d="M290 362 C 300 330, 360 330, 358 250 L 358 190" className="tp-pc-cable" />
          <path d="M240 362 C 230 330, 330 300, 330 270" className="tp-pc-cable" />
          <path d="M220 362 C 120 360, 90 120, 120 48 L 150 48" className="tp-pc-cable" />
        </g>
      </svg>

      <div className="flex flex-col">
        <p className="tp-t-kicker">Hapi {steps.findIndex((s) => s.key === cur.key) + 1} nga {steps.length}</p>
        <h3 className="tp-t-title mt-1 text-2xl font-black">{cur.title}</h3>
        {names[cur.key] && <p className="tp-t-neon mt-0.5 text-sm font-bold">{names[cur.key]}</p>}
        <p className="tp-t-text mt-3 text-sm"><b className="tp-t-title">Ku vendoset:</b> {cur.where}</p>
        <ol className="mt-3 grid gap-2">
          {cur.how.map((h, i) => (
            <li key={h} className="tp-t-text flex gap-2 text-sm">
              <span className="tp-t-chip flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black">{i + 1}</span>
              {h}
            </li>
          ))}
        </ol>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <button type="button" onClick={() => { setStep(0); setActive(steps[0].key); }} className="tp-t-btn2 rounded-full px-4 py-2 text-sm font-bold">↺ Fillo nga zero</button>
          <button
            type="button"
            disabled={step >= steps.length - 1 && cur.key === steps[steps.length - 1].key}
            onClick={() => {
              const i = steps.findIndex((s) => s.key === cur.key);
              const n = Math.min(i + 1, steps.length - 1);
              setStep((v) => Math.max(v, n));
              setActive(steps[n].key);
            }}
            className="tp-t-btn rounded-full px-4 py-2 text-sm font-bold disabled:opacity-40"
          >
            Hapi tjetër →
          </button>
        </div>
        <p className="tp-t-muted mt-3 text-xs">Kliko çdo pjesë në vizatim për të parë ku dhe si vendoset. Para montimit hiqe kabllon e rrymës dhe prek diçka metalike për të shkarkuar elektricitetin statik.</p>
      </div>
    </div>
  );
}
