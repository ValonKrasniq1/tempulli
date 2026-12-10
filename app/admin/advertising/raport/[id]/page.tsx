"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "../../../../../lib/supabase";
import AdReportView, { type AdReport } from "../../../../../components/advertising/AdReportView";

import LineIcon from "../../../../../components/LineIcon";
type Range = "campaign" | "7" | "30" | "90";

export default function AdminAdReportPage() {
  const params = useParams<{ id: string }>();
  const bannerId = Number(params?.id);
  const [range, setRange] = useState<Range>("campaign");
  const [report, setReport] = useState<AdReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    const to = new Date();
    const from = range === "campaign" ? null : new Date(to.getTime() - Number(range) * 86_400_000);
    const { data, error } = await supabase.rpc("get_ad_report", {
      p_banner_id: bannerId,
      p_from: from ? from.toISOString() : null,
      p_to: range === "campaign" ? null : to.toISOString(),
    });
    if (error) {
      setError(
        error.message.includes("get_ad_report")
          ? "Statistikat nuk janë aktivizuar ende. Ekzekuto SQL-në 03 në Supabase."
          : error.message
      );
      return;
    }
    if (!data) {
      setError("Baneri nuk u gjet.");
      return;
    }
    setReport(data as AdReport);
  }, [bannerId, range]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(load, 60_000); // rifreskim live çdo minutë
    return () => window.clearInterval(timer);
  }, [load]);

  async function createShareLink() {
    setCopied(false);
    let { data } = await supabase.from("ad_report_links").select("token").eq("banner_id", bannerId).maybeSingle();
    if (!data) {
      const inserted = await supabase.from("ad_report_links").insert({ banner_id: bannerId }).select("token").single();
      if (inserted.error) {
        setError(`Linku nuk u krijua: ${inserted.error.message}`);
        return;
      }
      data = inserted.data;
    }
    const url = `${window.location.origin}/raport/${data!.token}`;
    setShareUrl(url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {}
  }

  async function revokeShareLink() {
    await supabase.from("ad_report_links").delete().eq("banner_id", bannerId);
    setShareUrl(null);
    setCopied(false);
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link href="/admin/advertising" className="text-sm font-bold text-gray-500 hover:text-[#d41c3d]">← Reklamat</Link>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 font-bold text-red-700">{error}</div>
      </div>
    );
  }

  if (!report) {
    return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  }

  const ranges: { key: Range; label: string }[] = [
    { key: "campaign", label: "Gjithë fushata" },
    { key: "7", label: "7 ditët e fundit" },
    { key: "30", label: "30 ditë" },
    { key: "90", label: "90 ditë" },
  ];

  return (
    <div className="-m-4 overflow-hidden rounded-2xl sm:-m-6">
      <AdReportView
        report={report}
        toolbar={
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/admin/advertising/${report.banner.position}`}
                className="mr-2 text-sm font-bold text-gray-500 hover:text-[#d41c3d]"
              >
                ← Kthehu
              </Link>
              {ranges.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setRange(r.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                    range === r.key ? "bg-gray-950 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {shareUrl && (
                <span className="max-w-[260px] truncate rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-600">
                  {copied ? "✓ U kopjua: " : ""}
                  {shareUrl}
                </span>
              )}
              <button
                type="button"
                onClick={createShareLink}
                className="rounded-xl bg-[#D41C3D] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#b51632]"
              >
                <LineIcon name="link" /> {shareUrl ? "Kopjo prapë" : "Linku për klientin"}
              </button>
              {shareUrl && (
                <button
                  type="button"
                  onClick={revokeShareLink}
                  title="Linku i vjetër nuk funksionon më"
                  className="rounded-xl border border-gray-300 px-3 py-2.5 text-xs font-extrabold text-gray-600 hover:bg-gray-50"
                >
                  Anulo linkun
                </button>
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}
