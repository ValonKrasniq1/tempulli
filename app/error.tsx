"use client";

import Link from "next/link";
import { useEffect } from "react";
import ErrorLogger from "../components/ErrorLogger";

/* Kur nje faqe deshton, lexuesi sheh kete (jo ekran te bardhe), dhe gabimi shenohet per adminin. */
// Pas nje deploy-i te ri, kush e ka faqen te hapur prej me heret kerkon pjese (chunks) te versionit te vjeter
// qe s'ekzistojne me. Atehere faqja rifreskohet vete nje here, pa e pare lexuesi gabimin.
const isChunkError = (e?: Error) => /ChunkLoadError|Loading chunk|Failed to load chunk|dynamically imported module/i.test(`${e?.name} ${e?.message}`);

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const chunk = isChunkError(error);
  useEffect(() => {
    if (!chunk) return;
    try {
      const key = "tp-chunk-reload";
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last < 30000) return; // mos rifresko pafundesisht
      sessionStorage.setItem(key, String(Date.now()));
    } catch {}
    window.location.reload();
  }, [chunk]);
  if (chunk) return <main className="min-h-screen bg-[#0B0D0F]" />;
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B0D0F] px-6 text-white">
      <ErrorLogger kind="gabim" detail={(error?.digest ? `#${error.digest} ` : "") + (error?.message || "").slice(0, 200)} />
      <div className="max-w-lg text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f04b68]">Diçka shkoi keq</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Faqja nuk u hap si duhet</h1>
        <p className="mt-4 text-white/70">Provo sërish pas pak. Nëse vazhdon, kthehu në ballinë.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => reset()} className="rounded-lg bg-[#D41C3D] px-6 py-3 font-bold text-white">Provo sërish</button>
          <Link href="/" className="rounded-lg border border-white/20 px-6 py-3 font-bold">Ballina</Link>
        </div>
      </div>
    </main>
  );
}
