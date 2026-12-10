import Link from "next/link";
import DeviceImage from "./DeviceImage";
import { deviceName, type Device } from "../lib/tech";

/* Karta e pajisjes ne stil dyqani: e bardhe, e paster, pajisja ne qender, emri dhe cmimi poshte. */
export default function DeviceCard({ d, spec, className = "" }: { d: Device; spec?: string; className?: string }) {
  const laptop = d.kind === "laptop";
  const line =
    spec ??
    (laptop
      ? [d.chipset, d.ram_gb ? `${d.ram_gb} GB RAM` : null].filter(Boolean).join(" · ")
      : [d.display_size ? `${d.display_size}″` : null, d.storage ? d.storage.split(/[–-]/)[0].trim() : null, d.battery_mah ? `${d.battery_mah.toLocaleString("de-DE")} mAh` : null].filter(Boolean).join(" · "));
  return (
    <Link
      href={`/teknologji/telefona/${d.slug}`}
      className={`group flex flex-col rounded-2xl border p-4 text-left transition-shadow hover:shadow-[0_10px_30px_rgba(0,0,0,.22)] ${className}`}
      // sfondi inline: klasa bg-white ndryshohet nga dark-mode.css
      style={{ background: "#fff", borderColor: "#e6e8eb", color: "#1d1d1f" }}
    >
      <div className={`relative flex items-center justify-center ${laptop ? "aspect-[4/3]" : "aspect-square"}`}>
        <div className="h-[86%] w-[86%] transition-transform duration-300 group-hover:scale-[1.04]">
          {/* mix-blend-multiply: sfondi i bardhe/gri i fotos shkrihet me karten e bardhe */}
          <DeviceImage d={d} className="h-full w-full object-contain mix-blend-multiply" />
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-[15px] font-semibold leading-snug sm:text-base" style={{ color: "#1d1d1f" }}>
        {deviceName(d)}
      </p>
      {line && <p className="mt-1 line-clamp-1 text-xs" style={{ color: "#6b7280" }}>{line}</p>}
      {d.price_eur ? (
        <p className="mt-auto pt-2 text-lg font-extrabold" style={{ color: "#1d1d1f" }}>
          nga {Number(d.price_eur).toLocaleString("de-DE")} €
        </p>
      ) : null}
    </Link>
  );
}
