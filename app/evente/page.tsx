import type { Metadata } from "next";
import Link from "next/link";
import EditorialNav from "../../components/EditorialNav";
import Footer from "../../components/Footer";
import { EVENT_CATEGORIES, eventMonth, eventParts, eventTime, getUpcomingEvents, type EventItem } from "../../lib/events";
import { SITE_URL, absoluteUrl, jsonLd } from "../../lib/site";

import LineIcon from "../../components/LineIcon";
export const revalidate = 600;

type Props = { searchParams: Promise<{ kategoria?: string; qyteti?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { kategoria } = await searchParams;
  const cat = EVENT_CATEGORIES.find((c) => c.toLowerCase() === (kategoria || "").toLowerCase());
  return {
    title: cat ? `Evente ${cat} në Kosovë` : "Eventet në Kosovë – çka ndodh këtë javë",
    description: "Kalendari i eventeve në Kosovë dhe Luginë: tech, biznes, koncerte, festivale, kulturë dhe sport. Data, vendi dhe linku në një vend.",
    alternates: { canonical: "/evente" },
  };
}

function Card({ e }: { e: EventItem }) {
  return (
    <article className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#D41C3D]/15 py-2 text-center text-[#f04b68] sm:w-20">
        <span className="text-[11px] font-extrabold uppercase">{eventParts(e.starts_at).wd}</span>
        <span className="text-2xl font-black leading-none text-white sm:text-3xl">{eventParts(e.starts_at).day}</span>
        <span className="text-[11px] font-bold uppercase">{eventParts(e.starts_at).mon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/80">{e.category}</span>
          {e.featured && <span className="rounded-full bg-[#D41C3D] px-2.5 py-1 text-white">I veçuar</span>}
          {e.price && <span className="text-white/60">{e.price}</span>}
        </div>
        <h3 className="mt-2 text-lg font-extrabold leading-snug text-white sm:text-xl">{e.title}</h3>
        <p className="mt-1 text-sm text-white/60">
          <LineIcon name="clock" /> {eventTime(e.starts_at)} · <LineIcon name="pin" /> {[e.venue, e.city].filter(Boolean).join(", ")}
          {e.organizer ? ` · ${e.organizer}` : ""}
        </p>
        {e.description && <p className="mt-2 line-clamp-2 text-sm text-white/70">{e.description}</p>}
        {e.url && (
          <a href={e.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 inline-flex text-sm font-bold text-[#f04b68] hover:underline">
            Më shumë / Regjistrohu ↗
          </a>
        )}
      </div>
    </article>
  );
}

export default async function EventsPage({ searchParams }: Props) {
  const { kategoria, qyteti } = await searchParams;
  const cat = EVENT_CATEGORIES.find((c) => c.toLowerCase() === (kategoria || "").toLowerCase());
  const events = await getUpcomingEvents({ category: cat, city: qyteti || undefined });

  // grupuar sipas muajit
  const groups = new Map<string, EventItem[]>();
  for (const e of events) {
    const m = eventMonth(e.starts_at);
    groups.set(m, [...(groups.get(m) || []), e]);
  }

  const ld = {
    "@context": "https://schema.org",
    "@graph": events.slice(0, 30).map((e) => ({
      "@type": "Event",
      name: e.title,
      startDate: e.starts_at,
      ...(e.ends_at ? { endDate: e.ends_at } : {}),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: e.city === "Online" ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
      location: e.city === "Online" ? { "@type": "VirtualLocation", url: e.url || absoluteUrl("/evente") } : { "@type": "Place", name: e.venue || e.city, address: { "@type": "PostalAddress", addressLocality: e.city, addressCountry: e.city.match(/Preshevë|Bujanoc|Medvegjë/) ? "RS" : "XK" } },
      ...(e.image_url ? { image: [e.image_url] } : {}),
      ...(e.description ? { description: e.description } : {}),
      ...(e.organizer ? { organizer: { "@type": "Organization", name: e.organizer, ...(e.url ? { url: e.url } : {}) } } : {}),
      url: e.url || absoluteUrl("/evente"),
    })),
  };

  const chip = (href: string, on: boolean, label: string) => (
    <Link key={label} href={href} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${on ? "bg-[#D41C3D] text-white" : "border border-white/15 text-white/70 hover:text-white"}`}>
      {label}
    </Link>
  );

  return (
    <main className="min-h-screen bg-[#0B0D0F] text-white">
      {events.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />}
      <EditorialNav />
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f04b68]">Kalendari</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-4xl font-black sm:text-5xl">Eventet në Kosovë</h1>
          <Link href="/evente/propozo" className="rounded-full bg-[#D41C3D] px-5 py-3 text-sm font-bold text-white">+ Propozo një event</Link>
        </div>
        <p className="mt-3 max-w-2xl text-white/65">Tech, biznes, koncerte, festivale, kulturë dhe sport në Kosovë dhe Luginë, me datë, vend dhe link.</p>

        <div className="mt-7 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {chip("/evente", !cat, "Të gjitha")}
          {EVENT_CATEGORIES.map((c) => chip(`/evente?kategoria=${encodeURIComponent(c.toLowerCase())}`, cat === c, c))}
        </div>

        {events.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-14 text-center">
            <p className="text-lg font-extrabold">S&apos;ka evente të shpallura{cat ? ` për ${cat}` : ""} për momentin.</p>
            <p className="mx-auto mt-2 max-w-md text-white/60">Organizon një event? Shpalle falas dhe e shohin mijëra lexues të Tempullit.</p>
            <Link href="/evente/propozo" className="mt-6 inline-flex rounded-full bg-[#D41C3D] px-5 py-2.5 text-sm font-bold text-white">Propozo eventin tënd</Link>
          </div>
        ) : (
          [...groups.entries()].map(([m, list]) => (
            <section key={m} className="mt-10">
              <h2 className="mb-4 text-sm font-extrabold uppercase tracking-[0.18em] text-white/50">{m}</h2>
              <div className="grid gap-3">{list.map((e) => <Card key={e.id} e={e} />)}</div>
            </section>
          ))
        )}
        <p className="mt-12 text-xs text-white/40">Eventet shpallen pas miratimit nga redaksia. Kontrollo gjithmonë datën dhe orën te organizatori. <Link href={SITE_URL + "/evente/propozo"} className="underline">Shpall eventin tënd</Link>.</p>
      </section>
      <Footer />
    </main>
  );
}
