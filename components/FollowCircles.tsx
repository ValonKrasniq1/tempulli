/* "Na ndiq në Instagram": ikona te rrumbullakta per secilin edicion (si story) */
const ACCOUNTS = [
  { name: "Tempulli", handle: "tempulli.info", color: "#D41C3D" },
  { name: "Lugina", handle: "tempullilugina", color: "#EA580C" },
  { name: "Tech", handle: "tempullitech", color: "#22a35a" },
  { name: "Video", handle: "tempullivideo", color: "#7c3aed" },
];

export default function FollowCircles({ className = "" }: { className?: string }) {
  return (
    <div className={`tp-box rounded-2xl p-4 ${className}`}>
      <p className="tp-box-text mb-3.5 text-[11px] font-extrabold uppercase tracking-[0.16em]">Na ndiq në Instagram</p>
      <div className="grid grid-cols-4 gap-2 text-center">
        {ACCOUNTS.map((a) => (
          <a key={a.handle} href={`https://www.instagram.com/${a.handle}/`} target="_blank" rel="noopener noreferrer" aria-label={`@${a.handle} në Instagram`} className="group flex flex-col items-center gap-2">
            {/* Logoja origjinale e Tempullit (katror me cepa te rrumbullakta) brenda rrethit si "story" */}
            <span className="flex h-14 w-14 rounded-full border-2 p-[3px] transition-transform group-hover:scale-105" style={{ borderColor: a.color }}>
              <svg viewBox="0 0 64 64" className="h-full w-full rounded-full" aria-hidden="true">
                <circle cx="32" cy="32" r="32" fill={a.color} />
                <path d="M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z" fill="white" transform="translate(32 32) scale(.66) translate(-32 -32)" />
              </svg>
            </span>
            <span className="tp-box-title text-xs font-bold">{a.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
