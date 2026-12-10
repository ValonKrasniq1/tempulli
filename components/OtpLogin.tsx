"use client";
/* Kycja pa fjalekalim: kod 6-shifror me email ose SMS (Shit–Bli, Punë, Autosallone). */
import { useState } from "react";
import { supabase } from "../lib/supabase";

const field = "tp-mk-field w-full rounded-xl border border-[#353940] bg-[#171A1F] p-3 text-white outline-none focus:border-[#D41C3D]";
const btn = "rounded-xl bg-[#D41C3D] px-5 py-3 font-semibold text-white disabled:opacity-40";

export default function OtpLogin() {
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const address = () => (method === "phone" ? contact.replace(/\s+/g, "") : contact.trim());

  async function send() {
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithOtp(
      method === "email" ? { email: address(), options: { shouldCreateUser: true } } : { phone: address(), options: { shouldCreateUser: true } }
    );
    setBusy(false);
    if (error) return setMsg(error.message);
    setSent(true);
    setMsg("Kodi u dërgua. Kontrollo " + (method === "email" ? "emailin" : "SMS-in") + ".");
  }

  async function verify() {
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.verifyOtp(
      method === "email" ? { email: address(), token: code, type: "email" } : { phone: address(), token: code, type: "sms" }
    );
    setBusy(false);
    if (error) setMsg(error.message);
  }

  return (
    <div className="max-w-lg space-y-3">
      <p className="tp-box-text text-sm">Pa fjalëkalim: të dërgojmë një kod 6-shifror.</p>
      <div className="flex gap-2">
        <button type="button" className={method === "email" ? btn : "tp-box-btn2 rounded-xl px-5 py-3"} onClick={() => { setMethod("email"); setSent(false); }}>Me email</button>
        <button type="button" className={method === "phone" ? btn : "tp-box-btn2 rounded-xl px-5 py-3"} onClick={() => { setMethod("phone"); setSent(false); }}>Me SMS</button>
      </div>
      <input className={field} type={method === "email" ? "email" : "tel"} placeholder={method === "email" ? "Emaili yt" : "+38344123456 ose +38163…"} value={contact} onChange={(e) => setContact(e.target.value)} />
      {sent && <input className={field} inputMode="numeric" maxLength={6} placeholder="Kodi 6-shifror" value={code} onChange={(e) => setCode(e.target.value)} />}
      <button type="button" className={btn} disabled={busy || (!sent && !contact) || (sent && code.length !== 6)} onClick={sent ? verify : send}>
        {busy ? "Duke pritur..." : sent ? "Verifiko kodin" : "Dërgo kodin"}
      </button>
      {msg && <p className="tp-box-text text-sm">{msg}</p>}
    </div>
  );
}
