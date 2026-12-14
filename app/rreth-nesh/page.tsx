import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import SimpleText from "../../components/SimpleText";
import FollowLinks from "../../components/FollowLinks";
import { getSiteSettings, teamMembers } from "../../lib/siteSettings";
import { SITE_URL, SITE_NAME, SITE_LOGO, SITE_DESCRIPTION, jsonLd } from "../../lib/site";

export const revalidate = 300;

const FOUNDED_ISO = "2019-12-26";
const FOUNDED_TEXT = "26 dhjetor 2019";
const OFFICES = [
  { city: "Prishtinë", region: "Kosovë", country: "XK" },
  { city: "Bujanoc", region: "Lugina e Preshevës", country: "RS" },
];

export const metadata: Metadata = {
  title: "Rreth nesh – Redaksia dhe kontakti",
  description: "Kush jemi, redaksia e Tempullit dhe si të na kontaktoni për lajme, korrigjime ose reklama.",
  alternates: { canonical: "/rreth-nesh" },
};

export default async function AboutPage() {
  const s = await getSiteSettings();
  const team = teamMembers(s.team);
  const about = s.about.trim() || SITE_DESCRIPTION;

  const schema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${SITE_URL}/rreth-nesh`,
    mainEntity: {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: SITE_LOGO,
      foundingDate: FOUNDED_ISO,
      location: OFFICES.map((o) => ({
        "@type": "Place",
        name: `Redaksia ${o.city}`,
        address: { "@type": "PostalAddress", addressLocality: o.city, addressRegion: o.region, addressCountry: o.country },
      })),
      ...(s.email ? { email: s.email } : {}),
      ...(s.city || s.address
        ? { address: { "@type": "PostalAddress", streetAddress: s.address || undefined, addressLocality: s.city || undefined } }
        : {}),
      publishingPrinciples: `${SITE_URL}/politika-editoriale`,
      correctionsPolicy: `${SITE_URL}/politika-editoriale`,
      ethicsPolicy: `${SITE_URL}/politika-editoriale`,
      ...(s.email ? { contactPoint: { "@type": "ContactPoint", contactType: "redaksia", email: s.email } } : {}),
      ...(team.length
        ? { employee: team.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role || undefined })) }
        : {}),
    },
  };

  const facts = [
    { label: "Themeluar", value: s.founded || FOUNDED_TEXT },
    { label: "Qyteti", value: s.city },
    { label: "Kryeredaktor", value: s.editor_in_chief },
    { label: "Nr. i biznesit", value: s.business_number },
  ].filter((f) => f.value);

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <EditorialNav />

      <div className="mx-auto max-w-3xl px-5 py-12 lg:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f04b68]">Tempulli</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight lg:text-5xl">Rreth nesh</h1>

        <div className="mt-8">
          <SimpleText text={about} />
        </div>

        {facts.length > 0 && (
          <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="rounded-xl border border-white/10 p-4">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-white/40">{f.label}</dt>
                <dd className="mt-1 font-bold text-white">{f.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {team.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-extrabold">Redaksia</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {team.map((m) => (
                <li key={m.name} className="flex items-center gap-4 rounded-xl border border-white/10 p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D41C3D] font-extrabold" style={{ color: "#fff" }}>
                    {m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <span>
                    <span className="block font-bold text-white">{m.name}</span>
                    {m.role && <span className="block text-sm text-white/50">{m.role}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="kontakt" className="mt-14 scroll-mt-28">
          <h2 className="text-2xl font-extrabold">Kontakti</h2>
          <p className="mt-2 text-sm text-white/60">Tempulli u themelua më {FOUNDED_TEXT} dhe ka dy redaksi:</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {OFFICES.map((o) => (
              <div key={o.city} className="rounded-xl border border-white/10 p-4">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">Redaksia</span>
                <span className="mt-1 block text-lg font-extrabold text-white">{o.city}</span>
                <span className="block text-sm text-white/60">{o.region}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {s.email && (
              <a href={`mailto:${s.email}`} className="rounded-xl border border-white/10 p-4 hover:bg-white/5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">Email</span>
                <span className="mt-1 block font-bold text-white">{s.email}</span>
              </a>
            )}
            {s.phone && (
              <a href={`tel:${s.phone.replace(/\s+/g, "")}`} className="rounded-xl border border-white/10 p-4 hover:bg-white/5">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">Telefon</span>
                <span className="mt-1 block font-bold text-white">{s.phone}</span>
              </a>
            )}
            {s.address && (
              <div className="rounded-xl border border-white/10 p-4 sm:col-span-2">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-white/40">Adresa</span>
                <span className="mt-1 block font-bold text-white">{s.address}{s.city ? `, ${s.city}` : ""}</span>
              </div>
            )}
          </div>
          <p className="mt-5 text-sm text-white/60">
            Për korrigjime dhe të drejtën e përgjigjes, shih{" "}
            <Link href="/politika-editoriale" className="font-bold text-[#f04b68] hover:underline">politikën editoriale</Link>.
            Për reklama:{" "}
            <Link href="/reklamo" className="font-bold text-[#f04b68] hover:underline">Reklamo në Tempulli</Link>.
          </p>
        </section>

        <div className="mt-12">
          <FollowLinks />
        </div>
      </div>

      <Footer />
    </main>
  );
}
