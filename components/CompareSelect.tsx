"use client";
/* Krahasimi: 2–3 "vende" me foton dhe emrin e pajisjes; ndrysho ose hiq me nje klik */
import { useRouter } from "next/navigation";
import DeviceImage from "./DeviceImage";
import { deviceName, type Device } from "../lib/tech";

type Lite = Pick<Device, "slug" | "brand" | "model" | "image_url" | "kind">;

export default function CompareSelect({ devices, picked }: { devices: Lite[]; picked: (string | undefined)[] }) {
  const router = useRouter();
  const go = (slots: (string | undefined)[]) => {
    const p = new URLSearchParams();
    slots.filter(Boolean).forEach((s, i) => p.set(["a", "b", "c"][i], s!));
    router.push(`/teknologji/krahaso${p.toString() ? `?${p}` : ""}`, { scroll: false });
  };
  const slots = [picked[0], picked[1], picked[2]];
  const n = slots[1] ? 3 : 2;
  const brands = [...new Set(devices.map((d) => d.brand))];

  return (
    <div className={`grid gap-3 ${n === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {slots.slice(0, n).map((slug, i) => {
        const d = devices.find((x) => x.slug === slug);
        return (
          <div key={i} className={`relative rounded-3xl p-3 sm:p-5 ${d ? "tp-t-card" : "tp-t-slot"}`}>
            {d && (
              <button type="button" aria-label="Hiq" onClick={() => go(slots.map((s, k) => (k === i ? undefined : s)))} className="tp-t-muted absolute right-3 top-3 text-lg leading-none">
                ×
              </button>
            )}
            <div className="mx-auto flex aspect-[3/4] w-full max-w-[150px] items-center justify-center overflow-hidden rounded-2xl">
              {d ? <DeviceImage d={d} /> : <span className="text-5xl opacity-30">+</span>}
            </div>
            <p className="tp-t-title mt-3 min-h-[2.5em] text-center text-sm font-black leading-tight sm:text-lg">{d ? deviceName(d) : i === 2 ? "Shto të tretin" : "Zgjidh pajisjen"}</p>
            <select
              value={slug || ""}
              onChange={(e) => go(slots.map((s, k) => (k === i ? e.target.value || undefined : s)))}
              className="tp-t-field mt-2 w-full rounded-xl px-2 py-2 text-xs font-bold sm:text-sm"
              aria-label={`Pajisja ${i + 1}`}
            >
              <option value="">{d ? "Ndrysho…" : "Zgjidh…"}</option>
              {brands.map((b) => (
                <optgroup key={b} label={b}>
                  {devices.filter((x) => x.brand === b).map((x) => <option key={x.slug} value={x.slug}>{deviceName(x)}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
}
