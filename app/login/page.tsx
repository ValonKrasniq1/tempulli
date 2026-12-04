"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    if (loading) return;

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Shkruaj emailin dhe fjalëkalimin.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setErrorMessage("Email ose fjalëkalim i pasaktë.");
        return;
      }

      const { data: verified, error: verifyError } =
        await supabase.auth.getUser();

      if (
        verifyError ||
        verified.user?.app_metadata?.role !== "admin"
      ) {
        await supabase.auth.signOut();
        setErrorMessage("Nuk keni autorizim për administrim.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Hyrja dështoi. Provo përsëri.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-extrabold text-[#d41c3d]">
            TEMPULLI
          </h1>
          <p className="mt-2 text-sm font-medium text-gray-600">
            Hyr në panelin e administrimit
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-xl bg-white p-8 shadow"
        >
          <label
            htmlFor="admin-email"
            className="mb-2 block text-sm font-bold text-black"
          >
            Email
          </label>

          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@tempulli.info"
            className="mb-5 w-full rounded border p-3 text-black outline-none focus:border-[#d41c3d]"
          />

          <label
            htmlFor="admin-password"
            className="mb-2 block text-sm font-bold text-black"
          >
            Fjalëkalimi
          </label>

          <div className="mb-5 flex rounded border focus-within:border-[#d41c3d]">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Shkruaj fjalëkalimin"
              className="w-full rounded-l p-3 text-black outline-none"
            />

            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="px-4 text-sm font-bold text-[#d41c3d]"
            >
              {showPassword ? "Fsheh" : "Shfaq"}
            </button>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-[#d41c3d] px-4 py-3 font-extrabold text-white disabled:opacity-60"
          >
            {loading ? "Duke hyrë..." : "Hyr"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <Link href="/" className="font-bold text-gray-700">
            ← Shko te Tempulli
          </Link>
        </div>
      </div>
    </main>
  );
}
