/* "Në 3 pika": përmbledhja e shkurtër në krye të lajmit (fusha key_points, një pikë për rresht) */
export default function KeyPoints({ text, accent = "#D41C3D", className = "" }: { text: string | null | undefined; accent?: string; className?: string }) {
  const points = (text || "")
    .split(/\n+/)
    .map((l) => l.replace(/^\s*[-•*\d.)]+\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 4);
  if (!points.length) return null;
  return (
    <aside className={`tp-keypoints rounded-2xl border p-5 ${className}`} style={{ borderColor: `${accent}55`, background: `${accent}0d` }} aria-label="Lajmi në pika">
      <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.16em]" style={{ color: accent }}>Në {points.length} pika</p>
      <ul className="grid gap-2.5">
        {points.map((p, i) => (
          <li key={i} className="flex gap-3 font-semibold leading-snug">
            <span className="mt-[0.45em] h-2 w-2 shrink-0 rounded-full" style={{ background: accent }} aria-hidden="true" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
