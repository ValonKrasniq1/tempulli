"use client";

import { supabase } from "./supabase";

/* Njoftimet push ne browser: kontrolli, pranimi dhe ndalimi. */

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

/** Njofton te gjitha butonat/kutite kur ndryshon gjendja e njoftimeve. */
export function announcePushState(state: PushState) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("tp-push-change", { detail: state }));
}

export type PushState = "unsupported" | "in-app" | "ios-install" | "denied" | "default" | "subscribed";

function base64ToUint8(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function isIos() {
  return typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/** Browser-i brenda Facebook / Instagram / Messenger / TikTok – nuk mbeshtet njoftimet. */
export function isInAppBrowser() {
  return typeof navigator !== "undefined" && /FBAN|FBAV|FB_IAB|Instagram|Messenger|musical_ly|TikTok/i.test(navigator.userAgent);
}

export function isStandalone() {
  return (
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

export async function registerServiceWorker() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

export async function getPushState(): Promise<PushState> {
  if (typeof window === "undefined") return "unsupported";
  if (isInAppBrowser()) return "in-app";
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!supported) return isIos() && !isStandalone() ? "ios-install" : "unsupported";
  if (!PUBLIC_KEY) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  return sub ? "subscribed" : "default";
}

export async function subscribeToPush(): Promise<PushState> {
  const reg = await registerServiceWorker();
  if (!reg || !PUBLIC_KEY) return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    const result: PushState = permission === "denied" ? "denied" : "default";
    announcePushState(result);
    return result;
  }

  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64ToUint8(PUBLIC_KEY),
    }));

  const json = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  await supabase.rpc("save_push_subscription", {
    p_endpoint: json.endpoint,
    p_p256dh: json.keys?.p256dh,
    p_auth: json.keys?.auth,
    p_device: window.innerWidth < 768 ? "mobile" : "desktop",
  });
  announcePushState("subscribed");
  return "subscribed";
}

export async function unsubscribeFromPush(): Promise<PushState> {
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (sub) {
    await supabase.rpc("remove_push_subscription", { p_endpoint: sub.endpoint });
    await sub.unsubscribe();
  }
  announcePushState("default");
  return "default";
}
