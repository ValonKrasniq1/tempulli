/* Krahaso telefona e laptopë krah per krah */
import type { Metadata } from "next";
import Link from "next/link";
import CompareSelect from "../../../components/CompareSelect";
import { DEVICE_GROUPS, deviceName, getDevices, type Device } from "../../../lib/tech";

import LineIcon from "../../../components/LineIcon";
export const revalidate = 300;
type Props = { searchParams: Promise<{ a?: string; b?: string; c?: string }> };

const HIGHER_BETTER = new Set(["battery_mah", "battery_wh", "refresh_hz", "display_size"]);
const LOWER_BETTER = new Set(["weight_g", "price_eur"]);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const all = await getDevices(500, "all");
  const picked = [sp.a, sp.b, sp.c].map((s) => all.find((d) => d.slug === s)).filter(Boolean) as Device[];
  if (picked.length >= 2) {
    return {
      title: `${picked.map(deviceName).join(" vs ")} – Krahasimi`,
      description: `${picked.map(deviceName).join(" apo ")}? Krahaso ekranin, procesorin, kamerën dhe baterinë krah për krah.`,
      alternates: { canonical: `/teknologji/krahaso?a=${picked[0].slug}&b=${picked[1].slug}` },
    };
  }
  return { title: "Krahaso telefonat dhe laptopët", description: "Zgjidh 2 ose 3 telefona apo laptopë dhe shiko kush fiton te ekrani, procesori, kamera dhe bateria.", alternates: { canonical: "/teknologji/krahaso" } };
}

export default async function Page({ searchParams }: Props) {
  const sp = await searchParams;
  const all = await getDevices(500, "all");
  const picked = [sp.a, sp.b, sp.c].map((s) => all.find((d) => d.slug === s)).filter(Boolean) as Device[];
  const cols = picked.length;
  const lite = all.map(({ slug, brand, model, image_url, kind }) => ({ slug, brand, model, image_url, kind }));

  // Krahasimet e gatshme: me te rinjte e markave te ndryshme
  const phones = all.filter((d) => (d.kind || "telefon") === "telefon");
  const byBrand = new Map<string, Device[]>();
  phones.forEach((d) => byBrand.set(d.brand, [...(byBrand.get(d.brand) || []), d]));
  const tops = [...byBrand.values()].map((l) => l.slice(0, 2)).flat();
  const ready: [Device, Device][] = [];
  for (let i = 0; i < tops.length && ready.length < 6; i++)
    for (let j = i + 1; j < tops.length && ready.length < 6; j++) if (tops[i].brand !== tops[j].brand) ready.push([tops[i], tops[j]]);

  return (
    <main className="mx-auto max-w-[1100px] px-4 pb-16 pt-8 sm:px-6">
      <p className="tp-t-kicker">Telefona & laptopë</p>
      <h1 className="tp-t-mega tp-t-title mt-2 text-5xl sm:text-6xl">Krahaso</h1>
      <p className="tp-t-text mt-2">Zgjidh dy ose tre pajisje. Vlera më e mirë në çdo rresht shënohet me të gjelbër.</p>

      <div className="mt-6">
        <CompareSelect devices={lite} picked={[sp.a, sp.b, sp.c]} />
      </div>

      {cols < 2 ? (
        ready.length > 0 && (
          <section className="mt-10">
            <h2 className="tp-t-title text-xl font-black">Krahasimet më të kërkuara</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ready.map(([x, y]) => (
                <Link key={x.slug + y.slug} href={`/teknologji/krahaso?a=${x.slug}&b=${y.slug}`} className="tp-t-card flex items-center justify-between gap-3 rounded-2xl p-4">
                  <span className="tp-t-title text-sm font-extrabold leading-tight">{deviceName(x)}</span>
                  <span className="tp-t-neon shrink-0 text-xs font-black">VS</span>
                  <span className="tp-t-title text-right text-sm font-extrabold leading-tight">{deviceName(y)}</span>
                </Link>
              ))}
            </div>
          </section>
        )
      ) : (
        <div className="mt-8 grid gap-4">
          {DEVICE_GROUPS.map((g) => {
            const rows = g.rows.filter(([k]) => picked.some((d) => d[k] !== null && d[k] !== undefined && d[k] !== ""));
            if (!rows.length) return null;
            return (
              <section key={g.title} className="tp-t-card overflow-hidden rounded-3xl">
                <h2 className="tp-t-label !mb-0 px-4 pt-4 sm:px-5">{g.title}</h2>
                {rows.map(([k, label, f]) => {
                  const nums = picked.map((d) => (typeof d[k] === "number" ? (d[k] as number) : null));
                  const valid = nums.filter((x): x is number => x !== null);
                  let best: number | null = null;
                  if (valid.length >= 2 && new Set(valid).size > 1) {
                    if (HIGHER_BETTER.has(String(k))) best = Math.max(...valid);
                    if (LOWER_BETTER.has(String(k))) best = Math.min(...valid);
                  }
                  return (
                    <div key={String(k)} className="tp-t-rule border-t px-4 py-3 first-of-type:border-t-0 sm:px-5">
                      <p className="tp-t-muted text-[11px] font-bold uppercase tracking-wider">{label}</p>
                      <div className={`mt-1 grid gap-3 ${cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                        {picked.map((d, i) => {
                          const win = best !== null && nums[i] === best;
                          const v = d[k];
                          return (
                            <p key={d.slug} className={`text-sm font-bold sm:text-base ${win ? "tp-t-neon" : "tp-t-title"}`}>
                              {v === null || v === undefined || v === "" ? <span className="tp-t-muted">—</span> : f(v)}
                              {win && <span className="ml-1 text-xs">▲</span>}
                            </p>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </section>
            );
          })}
          <div className={`grid gap-3 ${cols === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
            {picked.map((d) => (
              <Link key={d.slug} href={`/teknologji/telefona/${d.slug}#ku-ta-blesh`} className="tp-t-btn rounded-xl px-3 py-3 text-center text-sm font-bold"><LineIcon name="cart" /> Ku ta blej</Link>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
