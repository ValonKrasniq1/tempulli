/* Faqja e telefonit (si GSMArena): specifikat, krahaso, ku ta blesh, lajmet */
import type { Metadata } from "next";
import DeviceCard from "../../../../components/DeviceCard";
import DeviceImage from "../../../../components/DeviceImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeviceView from "../../../../components/DeviceView";
import FaqBlock from "../../../../components/FaqBlock";
import TechProductCard from "../../../../components/TechProductCard";
import { supabase } from "../../../../lib/supabase";
import { SITE_URL } from "../../../../lib/site";
import { DEVICE_GROUPS, deviceName, getDevice, getDevices, type TechProduct } from "../../../../lib/tech";

import LineIcon, { EmojiText } from "../../../../components/LineIcon";
export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDevice(slug);
  if (!d) return { title: "Telefoni nuk u gjet", robots: { index: false } };
  const n = deviceName(d);
  const description = `${n}: specifikat e plota në shqip. ${[d.display_size && `Ekran ${d.display_size}″`, d.chipset, d.battery_mah && `bateri ${d.battery_mah} mAh`, d.main_camera && `kamera ${d.main_camera}`].filter(Boolean).join(", ")}.`.slice(0, 158);
  return { title: `${n} – Specifikat dhe çmimi`, description, alternates: { canonical: `/teknologji/telefona/${d.slug}` }, openGraph: { title: `${n} – Specifikat`, description, images: [d.image_url || "/og-default.png"] } };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const d = await getDevice(slug);
  if (!d) notFound();
  const n = deviceName(d);
  const safe = d.model.replace(/[%,()]/g, " ").trim();
  const [all, prodRes, newsRes] = await Promise.all([
    getDevices(500, "all"),
    supabase.from("tech_products").select("*, tech_partners(name,slug,city,phone,whatsapp)").eq("status", "active").ilike("title", `%${safe}%`).limit(8),
    supabase.from("posts").select("id,title,slug,created_at").eq("status", "published").ilike("title", `%${safe}%`).order("created_at", { ascending: false }).limit(5),
  ]);
  const products = (prodRes.data as TechProduct[] | null) || [];
  const news = (newsRes.data as { id: string; title: string; slug: string }[] | null) || [];
  const others = all.filter((x) => x.slug !== d.slug && (x.kind || "telefon") === (d.kind || "telefon"));
  const similar = others.filter((x) => x.brand === d.brand).slice(0, 4);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: n,
    brand: { "@type": "Brand", name: d.brand },
    url: `${SITE_URL}/teknologji/telefona/${d.slug}`,
    ...(d.image_url ? { image: d.image_url } : {}),
    category: d.kind === "laptop" ? "Laptop" : "Telefon",
  };
  const quick = [
    ["📱", d.display_size ? `${d.display_size}″` : null, d.resolution],
    ["📷", d.main_camera?.split(" ")[0] ? `${d.main_camera.split(" ")[0]} MP` : null, "kamera"],
    ["⚙️", d.ram_gb ? `${d.ram_gb} GB` : null, d.chipset],
    ["🔋", d.battery_mah ? `${d.battery_mah} mAh` : d.battery_wh ? `${d.battery_wh} Wh` : null, d.charging],
  ].filter((x) => x[1]) as [string, string, string | null][];

  return (
    <main className="mx-auto max-w-[1180px] px-4 pb-16 pt-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <DeviceView slug={d.slug} />
      <nav className="tp-t-muted text-sm">
        {d.kind === "laptop" ? <Link href="/teknologji/kompjutera" className="tp-t-neon font-bold">Kompjutera</Link> : <Link href="/teknologji/telefona" className="tp-t-neon font-bold">Telefonat</Link>} / {d.brand}
      </nav>

      <section className="mt-4 grid gap-6 md:grid-cols-[280px_minmax(0,1fr)]">
        <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-3xl border p-6" style={{ background: "#fff", borderColor: "#e6e8eb" }}>
          <DeviceImage d={d} />
        </div>
        <div>
          <p className="tp-t-kicker">{d.brand}{d.released ? ` · ${d.released}` : ""}</p>
          <h1 className="tp-t-mega tp-t-title mt-2 text-4xl sm:text-6xl">{n}</h1>
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {quick.map(([i, v, s]) => (
              <div key={i} className="tp-t-card rounded-2xl p-4">
                <p className="tp-t-accent text-2xl"><EmojiText text={i} /></p>
                <p className="tp-t-title mt-1 text-xl font-black">{v}</p>
                {s && <p className="tp-t-muted mt-0.5 line-clamp-2 text-xs">{s}</p>}
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={`/teknologji/krahaso?a=${d.slug}${similar[0] ? `&b=${similar[0].slug}` : ""}`} className="tp-t-btn rounded-full px-5 py-3 font-bold">⇄ Krahaso</Link>
            <a href="#ku-ta-blesh" className="tp-t-btn2 rounded-full px-5 py-3 font-bold"><LineIcon name="cart" /> Ku ta blesh</a>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="tp-t-mega tp-t-title text-3xl">Specifikat</h2>
        <table className="tp-t-spec mt-4 w-full text-left text-sm sm:text-base">
          <tbody>
            {DEVICE_GROUPS.map((g) => {
              const rows = g.rows.filter(([k]) => d[k] !== null && d[k] !== undefined && d[k] !== "");
              return rows.map(([k, label, f], i) => (
                <tr key={String(k)}>
                  {i === 0 && <th rowSpan={rows.length} className="tp-t-grp w-[90px] py-3 pr-3 align-top text-xs font-black uppercase tracking-wider sm:w-[130px]">{g.title}</th>}
                  <th className="w-[110px] py-3 pr-3 align-top sm:w-[160px]">{label}</th>
                  <td className="tp-t-title py-3 font-semibold">{f(d[k])}</td>
                </tr>
              ));
            })}
          </tbody>
        </table>
        <p className="tp-t-muted mt-3 text-xs">Specifikat merren nga burimet zyrtare të prodhuesit. Çmimi në Kosovë ndryshon sipas dyqanit.</p>
      </section>

      <section id="ku-ta-blesh" className="mt-12 scroll-mt-28">
        <h2 className="tp-t-mega tp-t-title text-3xl">Ku ta blesh</h2>
        {products.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {products.map((x) => <TechProductCard key={x.id} x={x} />)}
          </div>
        ) : (
          <div className="tp-t-surface mt-4 rounded-2xl p-5">
            <p className="tp-t-text">Ende asnjë dyqan partner s&apos;e ka në Tech Shop.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/teknologji/partneret" className="tp-t-btn rounded-full px-4 py-2 text-sm font-bold">Pyet serviset & dyqanet</Link>
              <Link href="/teknologji/partneret/regjistrohu" className="tp-t-btn2 rounded-full px-4 py-2 text-sm font-bold">Ke dyqan? Shite këtu</Link>
            </div>
          </div>
        )}
      </section>

      <FaqBlock
        tech
        className="mt-12"
        title={`Pyetje për ${n}`}
        items={[
          d.battery_mah ? { q: `Sa e madhe është bateria e ${n}?`, a: `${n} ka bateri ${d.battery_mah.toLocaleString("de-DE")} mAh${d.charging ? `, me karikim ${d.charging}` : ""}.` } : null,
          !d.battery_mah && d.battery_wh ? { q: `Sa e madhe është bateria e ${n}?`, a: `${n} ka bateri ${d.battery_wh} Wh.` } : null,
          d.display_size ? { q: `Sa i madh është ekrani i ${n}?`, a: `${n} ka ekran ${d.display_size}″${d.display_type ? ` ${d.display_type}` : ""}${d.resolution ? ` me rezolucion ${d.resolution}` : ""}${d.refresh_hz ? ` dhe rifreskim ${d.refresh_hz} Hz` : ""}.` } : null,
          d.chipset ? { q: `Çfarë procesori ka ${n}?`, a: `${n} punon me procesorin ${d.chipset}${d.ram_gb ? ` dhe ${d.ram_gb} GB RAM` : ""}.` } : null,
          d.main_camera ? { q: `Sa megapiksel është kamera e ${n}?`, a: `Kamera kryesore e ${n}: ${d.main_camera}${d.front_camera ? `; kamera selfie ${d.front_camera}` : ""}.` } : null,
          d.released ? { q: `Kur doli ${n}?`, a: `${n} doli në ${d.released}.` } : null,
        ].filter((x): x is { q: string; a: string } => !!x)}
      />

      {news.length > 0 && (
        <section className="mt-12">
          <h2 className="tp-t-mega tp-t-title text-3xl">Lajme për {n}</h2>
          <ul className="mt-3">
            {news.map((p) => (
              <li key={p.id} className="tp-t-rule border-t py-3">
                <Link href={`/${p.slug}`} className="tp-t-title font-bold hover:opacity-75">{p.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="tp-t-mega tp-t-title text-3xl">Të tjerë nga {d.brand}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {similar.map((x) => (
              <DeviceCard key={x.id} d={x} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
