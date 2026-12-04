"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import AdReportView, { type AdReport } from "../../../components/advertising/AdReportView";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ClientReport({ token }: { token: string }) {
  const [report, setReport] = useState<AdReport | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    if (!UUID.test(token)) {
      setState("missing");
      return;
    }
    let active = true;
    async function load() {
      const { data, error } = await supabase.rpc("get_client_ad_report", { p_token: token });
      if (!active) return;
      if (error || !data) {
        setState("missing");
        return;
      }
      setReport(data as AdReport);
      setState("ok");
    }
    void load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [token]);

  if (state === "missing") {
    return (
      <div className="tp-light flex min-h-screen items-center justify-center bg-[#f4f5f7] p-6 text-center">
        <div>
          <p className="text-2xl font-extrabold text-gray-900">Raporti nuk u gjet</p>
          <p className="mt-2 text-sm text-gray-500">Linku mund të jetë anuluar. Kontaktoni Tempullin për një link të ri.</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return <div className="tp-light min-h-screen bg-[#f4f5f7]" />;
  }

  return <AdReportView report={report} />;
}
