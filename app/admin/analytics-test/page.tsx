"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase";

export default function AnalyticsTestPage() {
  const [status, setStatus] = useState("Gati për testim");
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);

  async function recordTestView() {
    if (loading) return;

    setLoading(true);
    setStatus("Duke regjistruar vizitën...");

    try {
      const { data: userData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !userData.user) {
        setStatus("Gabim: Nuk je i kyçur në Supabase.");
        return;
      }

      if (userData.user.app_metadata?.role !== "admin") {
        setStatus("Gabim: Llogaria nuk ka rolin admin.");
        return;
      }

      let visitorId = localStorage.getItem("visitor_id");

      if (!visitorId) {
        visitorId = crypto.randomUUID();
        localStorage.setItem("visitor_id", visitorId);
      }

      let sessionId = sessionStorage.getItem(
        "tempulli_test_session_id"
      );

      if (!sessionId) {
        sessionId = crypto.randomUUID();
        sessionStorage.setItem(
          "tempulli_test_session_id",
          sessionId
        );
      }

      const { error } = await supabase.rpc(
        "record_analytics_test_view",
        {
          p_path: "/analytics-test",
          p_visitor_id: visitorId,
          p_session_id: sessionId,
          p_page_title: "TEMPULLI Analytics Test",
          p_platform: "info",
          p_device_type:
            /Mobile|Android|iPhone/i.test(navigator.userAgent)
              ? "mobile"
              : "desktop",
          p_browser: "Chrome",
          p_operating_system: navigator.platform,
          p_traffic_source: "Test",
        }
      );

      if (error) {
        setStatus("Gabim Supabase: " + error.message);
        return;
      }

      setCount((previous) => previous + 1);
      setStatus("Vizita u regjistrua me sukses!");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : "Gabim i panjohur"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#0b0b0d] p-8 text-white">
      <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#171719] p-8">
        <p className="mb-2 text-sm uppercase tracking-widest text-gray-400">
          TEMPULLI 2.0
        </p>

        <h1 className="mb-3 text-3xl font-bold text-rose-500">
          Analytics Test
        </h1>

        <p className="mb-6 text-gray-400">
          Testim i izoluar i regjistrimit të vizitave.
          Nuk ndryshon statistikat publike.
        </p>

        <div className="mb-6 rounded-xl bg-black/30 p-6 text-center">
          <p className="text-sm text-gray-400">
            Vizita të regjistruara nga ky test
          </p>
          <p className="mt-2 text-5xl font-bold">{count}</p>
        </div>

        <button
          onClick={recordTestView}
          disabled={loading}
          className="w-full rounded-xl bg-rose-600 px-6 py-4 font-semibold hover:bg-rose-500 disabled:opacity-50"
        >
          {loading ? "Duke regjistruar..." : "Regjistro 1 vizitë"}
        </button>

        <p className="mt-5 text-center text-sm text-gray-300">
          {status}
        </p>
      </div>
    </main>
  );
}
