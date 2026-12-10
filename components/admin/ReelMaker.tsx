"use client";
/* 🎬 Reel maker: ngarkon videon → shton elementet e Tempullit → shkarkon reel-in 1080×1920.
   Gjithcka ndodh ne shfletues (canvas + MediaRecorder), pa server dhe pa pagese.
   Elementet: @tempulli.info lart majtas, etiketa ("Pa koment") lart djathtas, titulli ne fillim,
   shiriti poshte me tempulli.info, karta e fundit. */
import { useCallback, useEffect, useRef, useState } from "react";

import LineIcon from "../LineIcon";
const W = 1080;
const H = 1920;
const RED = "#D41C3D";
const GREEN = "#298B62";
const LOGO =
  "M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z";
const F = {
  cond: `"Barlow Condensed", "Oswald", Impact, sans-serif`,
  mono: `"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`,
  sans: `"Inter", system-ui, sans-serif`,
};

let fontsReady: Promise<void> | null = null;
function loadFonts() {
  if (fontsReady) return fontsReady;
  fontsReady = (async () => {
    if (!document.getElementById("tp-studio-fonts")) {
      const l = document.createElement("link");
      l.id = "tp-studio-fonts";
      l.rel = "stylesheet";
      l.href =
        "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700;800&family=Oswald:wght@500;600;700&family=Space+Grotesk:wght@600;700&display=swap";
      document.head.appendChild(l);
      await new Promise((r) => {
        l.onload = r;
        l.onerror = r;
        setTimeout(r, 4000);
      });
    }
    await Promise.all([`800 100px "Barlow Condensed"`, `700 40px "JetBrains Mono"`, `500 30px "JetBrains Mono"`, `500 34px "Inter"`].map((f) => document.fonts.load(f).catch(() => null)));
  })();
  return fontsReady;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

type Opts = { tech: boolean; title: string; tag: string; titleSec: number; endOn: boolean; endTitle: string; endSub: string };

function logoMark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, ink = "#fff") {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, s * 0.2);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 64, s / 64);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(LOGO));
  ctx.restore();
}

/* Elementet mbi video (koha t ne sekonda) */
function overlay(ctx: CanvasRenderingContext2D, o: Opts, t: number) {
  const accent = o.tech ? GREEN : RED;
  const top = 230; // poshte shiritit te siperm te Reels (≈ 200px)
  // hije lart
  const g = ctx.createLinearGradient(0, 0, 0, top + 200);
  g.addColorStop(0, "rgba(0,0,0,.45)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, top + 200);

  // @tempulli.info / @tempullitech
  const handle = o.tech ? "@tempullitech" : "@tempulli.info";
  ctx.font = `500 30px ${F.mono}`;
  const hh = 70;
  const hw = ctx.measureText(handle).width + hh + 36;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(56, top, hw, hh, hh / 2);
  ctx.fill();
  logoMark(ctx, 64, top + 8, hh - 16, accent);
  ctx.fillStyle = "#111";
  ctx.textBaseline = "middle";
  ctx.fillText(handle, 56 + hh + 8, top + hh / 2 + 1);

  // etiketa djathtas ("Pa koment")
  if (o.tag.trim()) {
    ctx.font = `700 30px ${F.mono}`;
    const tw = ctx.measureText(o.tag).width + 56;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(W - 56 - tw, top + 4, tw, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(o.tag, W - 56 - tw + 28, top + 36);
  }

  // titulli ne fillim (me shfaqje/zhdukje te bute)
  if (o.title.trim() && t < o.titleSec) {
    const a = Math.min(1, t / 0.35, (o.titleSec - t) / 0.4);
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    let size = 96;
    let lines: string[] = [];
    for (; size >= 60; size -= 4) {
      ctx.font = `800 ${size}px ${F.cond}`;
      lines = wrap(ctx, o.title.toUpperCase(), W - 70 - 200);
      if (lines.length <= 4) break;
    }
    const lh = Math.round(size * 1.02);
    const bottom = H - 500; // mbi emrin/pershkrimin e Instagramit poshte (≈ 420px)
    const y0 = bottom - lines.length * lh;
    const gg = ctx.createLinearGradient(0, y0 - 260, 0, bottom + 140);
    gg.addColorStop(0, "rgba(0,0,0,0)");
    gg.addColorStop(0.55, "rgba(0,0,0,.65)");
    gg.addColorStop(1, "rgba(0,0,0,.8)");
    ctx.fillStyle = gg;
    ctx.fillRect(0, y0 - 260, W, bottom - y0 + 400);
    ctx.fillStyle = accent;
    ctx.fillRect(70, y0 - 34, 72, 10);
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "top";
    lines.forEach((l, i) => ctx.fillText(l, 70, y0 + i * lh));
    ctx.restore();
  }

  // shiriti poshte: tempulli.info
  ctx.fillStyle = accent;
  ctx.fillRect(0, H - 92, W, 92);
  ctx.font = `700 32px ${F.mono}`;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(o.tech ? "tempulli.info/teknologji" : "tempulli.info", 56, H - 46);
}

/* Karta e fundit */
function endCard(ctx: CanvasRenderingContext2D, o: Opts, k: number) {
  const accent = o.tech ? GREEN : RED;
  ctx.fillStyle = o.tech ? "#D6EFE0" : "#FFFFFF";
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = Math.min(1, k / 0.3);
  // logo
  const ls = 96;
  ctx.font = `800 64px ${F.cond}`;
  const name = o.tech ? "TEMPULLI TECH" : "TEMPULLI";
  const nw = ctx.measureText(name).width;
  const lx = (W - (ls + 22 + nw)) / 2;
  logoMark(ctx, lx, 520, ls, accent);
  ctx.fillStyle = "#111";
  ctx.textBaseline = "middle";
  ctx.fillText(name, lx + ls + 22, 520 + ls / 2 + 2);
  // teksti
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  let size = 128;
  let lines: string[] = [];
  for (; size >= 72; size -= 4) {
    ctx.font = `800 ${size}px ${F.cond}`;
    lines = wrap(ctx, o.endTitle.toUpperCase(), W - 180);
    if (lines.length <= 4) break;
  }
  const lh = Math.round(size * 0.98);
  const y0 = 860;
  ctx.textBaseline = "top";
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * lh));
  if (o.endSub.trim()) {
    ctx.font = `500 40px ${F.mono}`;
    ctx.fillStyle = "#333";
    ctx.fillText(o.endSub, W / 2, y0 + lines.length * lh + 70);
  }
  ctx.font = `700 40px ${F.mono}`;
  ctx.fillStyle = accent;
  ctx.fillText(o.tech ? "@tempullitech" : "@tempulli.info", W / 2, H - 520);
  ctx.textAlign = "left";
  ctx.restore();
}

function drawCover(ctx: CanvasRenderingContext2D, v: HTMLVideoElement) {
  const vw = v.videoWidth || W;
  const vh = v.videoHeight || H;
  const s = Math.max(W / vw, H / vh);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(v, (W - vw * s) / 2, (H - vh * s) / 2, vw * s, vh * s);
}

export default function ReelMaker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // AudioContext krijohet nje here per videon (createMediaElementSource lejohet vetem nje here)
  const audioRef = useRef<{ ctx: AudioContext; dest: MediaStreamAudioDestinationNode } | null>(null);
  const [src, setSrc] = useState("");
  const [tech, setTech] = useState(false);
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Pa koment");
  const [titleSec, setTitleSec] = useState(4);
  const [endOn, setEndOn] = useState(true);
  const [endTitle, setEndTitle] = useState("Na ndiq, mos humb asnjë lajm!");
  const [endSub, setEndSub] = useState("Lexo, argëtohu, reago.");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [out, setOut] = useState<{ url: string; ext: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [guide, setGuide] = useState(true);

  const opts = useCallback((): Opts => ({ tech, title, tag, titleSec, endOn, endTitle, endSub }), [tech, title, tag, titleSec, endOn, endTitle, endSub]);

  /* Pamja paraprake: kuadri i pare (ose karta e fundit kur s'ka video) */
  const preview = useCallback(async () => {
    const c = canvasRef.current;
    if (!c) return;
    await loadFonts();
    const ctx = c.getContext("2d")!;
    const v = videoRef.current;
    if (v && src && v.readyState >= 2) {
      drawCover(ctx, v);
      overlay(ctx, opts(), Math.min(1, titleSec / 2));
    } else {
      ctx.fillStyle = "#1b1e23";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.5)";
      ctx.font = `600 48px ${F.sans}`;
      ctx.textAlign = "center";
      ctx.fillText("Ngarko videon", W / 2, H / 2);
      ctx.textAlign = "left";
      overlay(ctx, opts(), Math.min(1, titleSec / 2));
    }
  }, [src, opts, titleSec]);

  useEffect(() => {
    if (!busy) preview();
  }, [preview, busy]);

  async function render() {
    const v = videoRef.current;
    const c = canvasRef.current;
    if (!v || !c || !src) return setMsg("Ngarko videon fillimisht.");
    if (typeof MediaRecorder === "undefined") return setMsg("Ky shfletues s'mund të krijojë video. Përdor Chrome ose Safari të ri.");
    setMsg("");
    setOut(null);
    setBusy(true);
    setProgress(0);
    await loadFonts();
    const ctx = c.getContext("2d")!;
    const o = opts();

    // zeri i videos (pa e degjuar ne altoparlant gjate krijimit)
    const stream = c.captureStream(30);
    try {
      if (!audioRef.current) {
        const actx = new AudioContext();
        const node = actx.createMediaElementSource(v);
        const dest = actx.createMediaStreamDestination();
        node.connect(dest);
        audioRef.current = { ctx: actx, dest };
      }
      await audioRef.current.ctx.resume();
      audioRef.current.dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch {
      /* video pa ze */
    }

    const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
    const type = types.find((t) => MediaRecorder.isTypeSupported(t)) || "";
    const ext = type.startsWith("video/mp4") ? "mp4" : "webm";
    const rec = new MediaRecorder(stream, { mimeType: type || undefined, videoBitsPerSecond: 10_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((r) => (rec.onstop = () => r()));

    v.currentTime = 0;
    v.muted = false;
    await new Promise((r) => (v.onseeked = r));
    rec.start(250);
    await v.play();
    const dur = v.duration || 1;
    const endSec = o.endOn ? 2.5 : 0;
    const total = dur + endSec;

    await new Promise<void>((resolve) => {
      let endStart = 0;
      const tick = (now: number) => {
        if (!v.ended && v.currentTime < dur - 0.03) {
          drawCover(ctx, v);
          overlay(ctx, o, v.currentTime);
          setProgress(v.currentTime / total);
          requestAnimationFrame(tick);
        } else if (endSec > 0) {
          if (!endStart) endStart = now;
          const k = (now - endStart) / 1000;
          endCard(ctx, o, k);
          setProgress((dur + k) / total);
          if (k < endSec) requestAnimationFrame(tick);
          else resolve();
        } else resolve();
      };
      requestAnimationFrame(tick);
    });

    v.pause();
    rec.stop();
    await done;
    const blob = new Blob(chunks, { type: type || "video/webm" });
    setOut({ url: URL.createObjectURL(blob), ext });
    setProgress(1);
    setBusy(false);
    if (ext === "webm") setMsg("Ky shfletues e ruajti si .webm. Për Instagram përdor Chrome të ri ose Safari (ruajnë .mp4), ose ktheje në MP4 në CapCut.");
  }

  const inp = "mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm font-semibold";
  const accent = tech ? GREEN : RED;

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <div>
        <div className="relative mx-auto w-full max-w-[340px]">
          <canvas ref={canvasRef} width={W} height={H} className="block w-full rounded-2xl border border-gray-200 bg-black" />
          {guide && !busy && (
            <>
              {/* zonat qe i mbulon Instagram Reels: lart, poshte (emri/pershkrimi) dhe djathtas (butonat) */}
              <div className="pointer-events-none absolute inset-x-0 top-0 rounded-t-2xl bg-cyan-400/25" style={{ height: `${(200 / H) * 100}%` }} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-2xl bg-cyan-400/25" style={{ height: `${(420 / H) * 100}%` }} />
              <div className="pointer-events-none absolute right-0 bg-cyan-400/25" style={{ width: `${(170 / W) * 100}%`, top: `${(1000 / H) * 100}%`, bottom: `${(420 / H) * 100}%` }} />
            </>
          )}
        </div>
        <label className="mx-auto mt-2 flex max-w-[340px] items-center gap-2 text-xs font-bold text-gray-500">
          <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} />
          Shfaq zonat që i mbulon Instagrami (s&apos;dalin në video)
        </label>
        {busy && (
          <div className="mx-auto mt-3 h-2 w-full max-w-[340px] overflow-hidden rounded-full bg-gray-200">
            <div className="h-full transition-all" style={{ width: `${Math.round(progress * 100)}%`, background: accent }} />
          </div>
        )}
        <video
          ref={videoRef}
          src={src || undefined}
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          className="hidden"
          onLoadedData={() => {
            const v = videoRef.current;
            if (v) v.currentTime = Math.min(0.5, (v.duration || 1) / 3);
          }}
          onSeeked={() => !busy && preview()}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setTech(false)} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${!tech ? "border-[#d41c3d] bg-red-50 text-[#d41c3d]" : "border-gray-200"}`}>Tempulli.info (i kuq)</button>
          <button type="button" onClick={() => setTech(true)} className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${tech ? "border-[#298B62] bg-green-50 text-[#298B62]" : "border-gray-200"}`}>Tempulli Tech (jeshil)</button>
        </div>

        <label className="cursor-pointer rounded-2xl border-2 border-dashed border-gray-300 p-5 text-center text-sm font-bold hover:bg-gray-50">
          <LineIcon name="film" /> {src ? "Ndrysho videon" : "Ngarko videon (vertikale 9:16)"}
          <input
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (src) URL.revokeObjectURL(src);
              setOut(null);
              setSrc(URL.createObjectURL(f));
            }}
          />
        </label>

        <label className="text-sm font-bold text-gray-700">
          Titulli <span className="font-medium text-gray-400">(del në fillim të videos)</span>
          <textarea value={title} onChange={(e) => setTitle(e.target.value)} rows={2} placeholder="Teknologjia përparon, Prishtina ende shpërndan kripën manualisht" className={inp} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-bold text-gray-700">
            Etiketa lart djathtas
            <input value={tag} onChange={(e) => setTag(e.target.value)} className={inp} />
            <span className="mt-1 flex flex-wrap gap-1.5">
              {["Pa koment", "Video", "LIVE", "Ekskluzive", ""].map((k) => (
                <button key={k || "pa"} type="button" onClick={() => setTag(k)} className="rounded-full border px-2.5 py-1 text-xs font-bold hover:bg-gray-100">{k || "Pa etiketë"}</button>
              ))}
            </span>
          </label>
          <label className="text-sm font-bold text-gray-700">
            Sa sekonda del titulli: {titleSec}s
            <input type="range" min={2} max={10} step={1} value={titleSec} onChange={(e) => setTitleSec(Number(e.target.value))} className="mt-3 w-full" />
          </label>
        </div>

        <div className="rounded-2xl border border-gray-200 p-4">
          <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
            <input type="checkbox" checked={endOn} onChange={(e) => setEndOn(e.target.checked)} className="h-5 w-5" />
            Karta e fundit (2.5 sekonda)
          </label>
          {endOn && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-bold text-gray-700">
                Teksti i madh
                <input value={endTitle} onChange={(e) => setEndTitle(e.target.value)} className={inp} />
              </label>
              <label className="text-sm font-bold text-gray-700">
                Teksti i vogël
                <input value={endSub} onChange={(e) => setEndSub(e.target.value)} className={inp} />
              </label>
            </div>
          )}
        </div>

        <button type="button" disabled={busy || !src} onClick={render} className="rounded-xl px-5 py-4 text-base font-extrabold text-white disabled:opacity-40" style={{ background: accent }}>
          {busy ? `Duke krijuar reel-in… ${Math.round(progress * 100)}%` : "▶ Krijo reel-in"}
        </button>
        {busy && <p className="text-xs text-gray-500">Mos e mbyll dhe mos e ndrysho skedën derisa të përfundojë (zgjat sa vetë videoja).</p>}
        {out && (
          <a href={out.url} download={`tempulli-reel.${out.ext}`} className="rounded-xl border-2 px-5 py-4 text-center text-base font-extrabold" style={{ borderColor: accent, color: accent }}>
            ⬇ Shkarko reel-in (.{out.ext})
          </a>
        )}
        {msg && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{msg}</p>}
      </div>
    </div>
  );
}
