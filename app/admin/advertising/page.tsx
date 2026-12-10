import Link from "next/link";
import { AD_POSITIONS } from "../../../lib/adPositions";
import AdsOverview from "../../../components/advertising/AdsOverview";

import LineIcon from "../../../components/LineIcon";
export default function AdvertisingPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-[#d41c3d]">Advertising Manager</h1>
        <p className="mt-2 text-gray-500">
          Menaxho të gjitha reklamat e portalit. Çdo baner ka <b>një foto</b> për kompjuter dhe telefon –
          përgatite në madhësinë e rekomanduar. Formati: JPG, PNG ose WebP.
        </p>
      </div>

      <AdsOverview />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {AD_POSITIONS.map((p) => (
          <div
            key={p.key}
            className={`flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${p.live ? "" : "opacity-60"}`}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-bold">{p.title}</h2>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  p.live ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                }`}
              >
                {p.live ? "NË PORTAL" : "JO AKTIV"}
              </span>
            </div>

            <div className="mt-4 rounded-xl bg-[#fff4f6] px-4 py-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#d41c3d]">Madhësia e fotos</p>
              <p className="mt-0.5 text-lg font-extrabold text-gray-900">{p.size}</p>
            </div>

            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="font-semibold text-gray-700"><LineIcon name="pin" /> Ku shfaqet</dt>
                <dd className="text-gray-500">{p.description}</dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-700"><LineIcon name="monitor" /> Kompjuter</dt>
                <dd className="text-gray-500">{p.desktopSize}</dd>
              </div>
              <div>
                <dt className="font-semibold text-gray-700"><LineIcon name="smartphone" /> Telefon</dt>
                <dd className="text-gray-500">{p.mobileSize}</dd>
              </div>
              {p.tip && (
                <div>
                  <dt className="font-semibold text-gray-700"><LineIcon name="bulb" /> Këshillë</dt>
                  <dd className="text-gray-500">{p.tip}</dd>
                </div>
              )}
            </dl>

            <p className="mt-4 text-xs text-gray-400">Kodi: {p.key}</p>

            <Link
              href={`/admin/advertising/${p.key}`}
              className="mt-4 inline-block self-start rounded-lg bg-[#d41c3d] px-4 py-2 text-sm font-bold text-white"
            >
              Menaxho banerët
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
