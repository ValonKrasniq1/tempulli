"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;
    let verification = 0;

    async function checkUser() {
      const currentVerification = ++verification;

      try {
        const { data, error } = await supabase.auth.getUser();

        if (!active || currentVerification !== verification) {
          return;
        }

        if (error || !data.user) {
          setAuthorized(false);
          router.replace("/login");
          return;
        }

        if (data.user.app_metadata?.role !== "admin") {
          setAuthorized(false);
          router.replace("/");
          return;
        }

        // Kjo pajisje eshte e redaksise: vizitat e saj nuk numerohen ne statistika
        try {
          localStorage.setItem("tp-no-track", "1");
        } catch {}
        setAuthorized(true);
      } catch {
        if (!active || currentVerification !== verification) {
          return;
        }

        setAuthorized(false);
        router.replace("/login");
      }
    }

    void checkUser();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === "SIGNED_OUT") {
          verification++;
          setAuthorized(false);
          router.replace("/login");
          return;
        }

        if (
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED" ||
          event === "USER_UPDATED"
        ) {
          void checkUser();
        }
      }
    );

    return () => {
      active = false;
      verification++;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#d41c3d]" />
          <h2 className="text-xl font-extrabold text-[#d41c3d]">
            TEMPULLI
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Duke verifikuar qasjen...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
