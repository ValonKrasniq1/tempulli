"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Item = {
  id: string;
  title: string;
  kind: string;
  status: string;
  created_at: string;
};

export default function Page() {
  const [email, setEmail] = useState("");
  const [inputEmail, setInputEmail] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadAccount = useCallback(async () => {
    setBusy(true);

    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      setEmail("");
      setItems([]);
      setBusy(false);
      return;
    }

    const user = data.user;
    setEmail(user.email || user.phone || "");

    const result = await supabase
      .from("marketplace_listings")
      .select("id,title,kind,status,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (result.error) {
      setErrorMessage(result.error.message);
    }

    setItems((result.data as Item[]) || []);
    setBusy(false);
  }, []);

  useEffect(() => {
    void loadAccount();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void loadAccount();
    });

    return () => listener.subscription.unsubscribe();
  }, [loadAccount]);

  async function sendMagicLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");
    setMessage("");

    const address = inputEmail.trim().toLowerCase();

    if (!address || !address.includes("@")) {
      setErrorMessage("Shkruaj një email të vlefshëm.");
      return;
    }

    setSending(true);

    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: {
        emailRedirectTo: `${window.location.origin}/llogaria`,
        shouldCreateUser: true,
      },
    });

    setSending(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage(
      "Kontrollo emailin. Kliko lidhjen që të ka ardhur për t'u kyçur në TEMPULLI."
    );
  }

  async function remove(id: string) {
    if (!window.confirm("Ta fshijmë këtë shpallje?")) return;

    const { error } = await supabase
      .from("marketplace_listings")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
    } else {
      setItems((previous) => previous.filter((item) => item.id !== id));
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setEmail("");
    setItems([]);
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-[#0B0D0F] px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-[#F46B83]">
          ← TEMPULLI
        </Link>

        <div className="mt-10 mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F46B83]">
            TEMPULLI ACCOUNT
          </p>
          <h1 className="text-4xl font-bold">Llogaria ime</h1>
          <p className="mt-3 text-gray-400">
            Një llogari për TEMPULLI Punë dhe Shit-Bli.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-800 bg-red-950/40 p-4 text-sm text-red-200"
          >
            {errorMessage}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-800 bg-green-950/30 p-4 text-sm text-green-200"
          >
            {message}
          </div>
        )}

        {busy ? (
          <p className="text-gray-400">Duke ngarkuar...</p>
        ) : !email ? (
          <section className="rounded-2xl border border-[#30343A] bg-[#17191D] p-6 sm:p-8">
            <h2 className="mb-2 text-2xl font-bold">
              Kyçu ose regjistrohu
            </h2>
            <p className="mb-7 text-sm text-gray-400">
              Pa fjalëkalim. Shkruaj emailin dhe do të marrësh një lidhje
              për hyrje.
            </p>

            <form onSubmit={sendMagicLink} className="space-y-4">
              <div>
                <label
                  htmlFor="account-email"
                  className="mb-2 block text-sm font-medium"
                >
                  Adresa e emailit
                </label>
                <input
                  id="account-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={inputEmail}
                  onChange={(event) => setInputEmail(event.target.value)}
                  placeholder="emri@email.com"
                  className="w-full rounded-xl border border-[#41464F] bg-[#0B0D0F] px-4 py-3 text-white outline-none focus:border-[#F46B83]"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full rounded-xl bg-[#D41C3D] px-5 py-3 font-semibold text-white transition hover:bg-[#BB1735] disabled:opacity-50"
              >
                {sending ? "Duke dërguar..." : "Dërgo lidhjen në email →"}
              </button>
            </form>

            <p className="mt-5 text-xs leading-5 text-gray-500">
              Duke vazhduar, kërkon një lidhje të sigurt për hyrje.
              Regjistrimi nuk kërkon fjalëkalim.
            </p>
          </section>
        ) : (
          <section>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#30343A] bg-[#17191D] p-5">
              <div>
                <p className="text-xs text-gray-400">Je i kyçur si</p>
                <p className="mt-1 font-semibold">{email}</p>
              </div>

              <button
                onClick={logout}
                className="rounded-xl border border-[#555] px-4 py-2 text-sm"
              >
                Dil nga llogaria
              </button>
            </div>

            <div className="mb-8 flex flex-wrap gap-3">
              <Link
                href="/pune"
                className="rounded-xl bg-[#D41C3D] px-5 py-3 text-sm font-semibold"
              >
                + Ofertë pune
              </Link>
              <Link
                href="/shit-bli"
                className="rounded-xl border border-[#555] px-5 py-3 text-sm font-semibold"
              >
                + Shpallje Shit-Bli
              </Link>
            </div>

            <h2 className="mb-4 text-xl font-bold">Shpalljet e mia</h2>

            {items.length === 0 ? (
              <div className="rounded-2xl border border-[#30343A] bg-[#17191D] p-8 text-center text-gray-400">
                Ende nuk ke shpallje.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[#333] bg-[#17191D] p-4"
                >
                  <div>
                    <strong>{item.title}</strong>
                    <p className="mt-1 text-xs text-gray-400">
                      {item.kind === "jobs" ? "Punë" : "Shit-Bli"} ·{" "}
                      {item.status === "pending"
                        ? "Në pritje"
                        : item.status === "approved"
                        ? "Publikuar"
                        : "Refuzuar"}
                    </p>
                  </div>

                  <button
                    onClick={() => remove(item.id)}
                    className="text-sm text-[#F46B83]"
                  >
                    Fshije
                  </button>
                </div>
              ))
            )}
          </section>
        )}
      </div>
    </main>
  );
}