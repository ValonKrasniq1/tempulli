"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import { EMPTY_SETTINGS, DEFAULT_EDITORIAL_POLICY, type SiteSettings } from "../../../lib/siteSettings";

const FIELDS: { key: keyof SiteSettings; label: string; hint?: string; rows?: number; placeholder?: string }[] = [
  { key: "about", label: "Rreth Tempullit", rows: 5, hint: "Kush jeni, çfarë mbuloni, për kë shkruani. Paragrafët ndahen me rresht bosh.", placeholder: "Tempulli është portal informativ..." },
  { key: "founded", label: "Viti i themelimit", placeholder: "P.sh. 2024" },
  { key: "city", label: "Qyteti", placeholder: "P.sh. Preshevë / Prishtinë" },
  { key: "address", label: "Adresa (opsionale)" },
  { key: "email", label: "Email-i i redaksisë", placeholder: "redaksia@tempulli.info" },
  { key: "phone", label: "Telefoni (opsional)" },
  { key: "editor_in_chief", label: "Kryeredaktori", placeholder: "Emri Mbiemri" },
  { key: "team", label: "Redaksia", rows: 5, hint: "Një person për rresht: Emri Mbiemri – Roli", placeholder: "Emri Mbiemri – Kryeredaktor\nEmri Mbiemri – Gazetar" },
  { key: "business_number", label: "Numri i biznesit (opsional)" },
  { key: "editorial_policy", label: "Politika editoriale", rows: 18, hint: "“## ” për nëntitull, “- ” për pika, rresht bosh mes paragrafëve." },
];

export default function AboutAdminPage() {
  const [form, setForm] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key,value")
      .then(({ data, error }) => {
        if (error) {
          setMessage({ ok: false, text: "Ekzekuto SQL-në 05 në Supabase që të aktivizohet kjo faqe." });
          return;
        }
        const next = { ...EMPTY_SETTINGS, editorial_policy: DEFAULT_EDITORIAL_POLICY };
        for (const row of (data as { key: string; value: string | null }[]) || []) {
          if (row.key in next && row.value) (next as Record<string, string>)[row.key] = row.value;
        }
        setForm(next);
      });
  }, []);

  async function save() {
    setSaving(true);
    setMessage(null);
    const rows = (Object.keys(form) as (keyof SiteSettings)[]).map((key) => ({
      key,
      value: form[key].trim() || null,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    setSaving(false);
    setMessage(error ? { ok: false, text: error.message } : { ok: true, text: "✓ U ruajt. Faqet përditësohen brenda 5 minutash." });
  }

  const input = "w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#d41c3d]";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-extrabold text-[#d41c3d]">Rreth nesh & Politika editoriale</h1>
        <p className="mt-2 text-gray-500">
          Këto të dhëna shfaqen te <a href="/rreth-nesh" target="_blank" className="font-bold text-[#d41c3d] underline">/rreth-nesh</a> dhe{" "}
          <a href="/politika-editoriale" target="_blank" className="font-bold text-[#d41c3d] underline">/politika-editoriale</a>. Google dhe
          Google News i shohin për të vlerësuar besueshmërinë e portalit. Fushat bosh nuk shfaqen.
        </p>
      </div>

      <div className="grid gap-5 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2">
        {FIELDS.map((f) => (
          <label key={f.key} className={`block ${f.rows ? "md:col-span-2" : ""}`}>
            <span className="mb-1 block text-sm font-bold text-gray-800">{f.label}</span>
            {f.hint && <span className="mb-1.5 block text-xs text-gray-400">{f.hint}</span>}
            {f.rows ? (
              <textarea
                rows={f.rows}
                className={`${input} font-[inherit] leading-relaxed`}
                value={form[f.key]}
                placeholder={f.placeholder}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              />
            ) : (
              <input
                className={input}
                value={form[f.key]}
                placeholder={f.placeholder}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              />
            )}
          </label>
        ))}

        <div className="flex items-center gap-4 md:col-span-2">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-xl bg-[#d41c3d] px-6 py-3 font-extrabold text-white hover:bg-[#b51632] disabled:opacity-50"
          >
            {saving ? "Duke ruajtur..." : "Ruaj"}
          </button>
          {message && <span className={`text-sm font-bold ${message.ok ? "text-green-700" : "text-red-600"}`}>{message.text}</span>}
        </div>
      </div>
    </div>
  );
}
