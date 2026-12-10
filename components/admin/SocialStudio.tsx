"use client";
/* 🎨 Studio i postimeve – shabllonet e Tempullit (Info + Tech) dhe shablloni i vjeter "Portali Tempulli".
   Formatet: Postim 1080×1350 dhe Story 1080×1920. Vizatohet ne shfletues (canvas) → PNG.
   Pa "Foto ilustruese", pa "Kliko linkun" / "lexo më shumë" (pervec shabllonit te vjeter, me zgjedhje). */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import LineIcon from "../LineIcon";
export type StudioPost = {
  title: string;
  slug?: string;
  category?: string;
  lead?: string | null;
  image_url?: string | null;
  is_breaking?: boolean;
  tags?: string[] | null;
};

type Format = "post" | "story";
type Tpl = "techWhite" | "techDark" | "techLime" | "techMint" | "techMintText" | "techDarkText" | "quoteTech" | "infoRed" | "infoBreaking" | "infoFigure" | "infoClassic" | "quoteInfo" | "old";

const TEMPLATES: { key: Tpl; name: string; group: "Tech" | "Info" }[] = [
  { key: "techWhite", name: "Foto + i bardhë", group: "Tech" },
  { key: "techDark", name: "Foto + i zi", group: "Tech" },
  { key: "techLime", name: "Foto + lime", group: "Tech" },
  { key: "techMint", name: "Foto + mint", group: "Tech" },
  { key: "techMintText", name: "Mint pa foto", group: "Tech" },
  { key: "techDarkText", name: "I zi pa foto", group: "Tech" },
  { key: "quoteTech", name: "Citim", group: "Tech" },
  { key: "infoRed", name: "Foto + i kuq", group: "Info" },
  { key: "infoBreaking", name: "Lajm i fundit", group: "Info" },
  { key: "infoFigure", name: "Shifër e madhe", group: "Info" },
  { key: "infoClassic", name: "Foto e plotë (klasik i ri)", group: "Info" },
  { key: "old", name: "Portali Tempulli (origjinali)", group: "Info" },
  { key: "quoteInfo", name: "Citim", group: "Info" },
];

const W = 1080;
const RED = "#D41C3D";
const GREEN = "#298B62";
const LIME = "#B8F24A";
const MINT = "#D6EFE0"; // jeshile e bute (si te @tempullitech)
const MINT_FG = "#1E6B47";
const NEON = "#3BD07A";
const QUOTE_GREEN = "#4A8A62";
const LOGO =
  "M18.7 6.73 L18.79 48.84 L19.48 52.93 L20.44 55.36 L21.74 57.27 L23.91 59.09 L26.6 60.22 L29.99 60.83 L38.24 60.65 L45.27 59.18 L44.57 49.89 L40.06 50.32 L35.63 50.23 L33.72 49.71 L32.59 48.5 L31.81 44.68 L31.81 25.66 L42.4 25.57 L42.49 15.07 L31.81 14.81 L31.81 3 Z";

const F = {
  cond: `"Barlow Condensed", "Oswald", Impact, sans-serif`,
  old: `"Oswald", "Barlow Condensed", Impact, sans-serif`,
  mono: `"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace`,
  grot: `"Space Grotesk", "Inter", sans-serif`,
  sans: `"Inter", system-ui, sans-serif`,
};

/* Rregullimet e redaktorit (madhesite, foto). Vendosen ne fillim te çdo vizatimi. */
export type Adj = { title: number; sub: number; logo: number; tag: number; fig: number; zoom: number; panX: number; panY: number; dim: number };
export const ADJ0: Adj = { title: 1, sub: 1, logo: 1, tag: 1, fig: 1, zoom: 1, panX: 0, panY: 0, dim: 0 };
let A: Adj = ADJ0;
let curTitle = "";
let curSub = "";

let fontsPromise: Promise<void> | null = null;
function loadFonts() {
  if (fontsPromise) return fontsPromise;
  fontsPromise = (async () => {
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
    const want = [`800 100px "Barlow Condensed"`, `400 34px "Inter"`, `500 34px "Inter"`, `700 40px "JetBrains Mono"`, `500 30px "JetBrains Mono"`, `600 100px "Oswald"`, `700 80px "Space Grotesk"`];
    await Promise.all(want.map((f) => document.fonts.load(f).catch(() => null)));
  })();
  return fontsPromise;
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

function fit(ctx: CanvasRenderingContext2D, text: string, font: (s: number) => string, maxW: number, maxLines: number, from: number, to: number, lhK = 1.05) {
  const k = curTitle && text.includes(curTitle.replace(/^["“”„]+|["“”„]+$/g, "").trim().slice(0, 24)) ? A.title : curSub && text === curSub ? A.sub : 1;
  from = Math.round(from * k);
  to = Math.round(to * k);
  let size = from;
  let lines: string[] = [];
  for (; size >= to; size -= 2) {
    ctx.font = font(size);
    lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines) break;
  }
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+\S*$/, "") + "…";
  }
  ctx.font = font(size);
  return { size, lines, lh: Math.round(size * lhK), h: lines.length * Math.round(size * lhK) };
}

function drawLines(ctx: CanvasRenderingContext2D, f: { lines: string[]; lh: number }, x: number, y: number) {
  ctx.textBaseline = "top";
  f.lines.forEach((l, i) => ctx.fillText(l, x, y + i * f.lh));
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height) * A.zoom;
  const iw = img.width * s;
  const ih = img.height * s;
  const ox = ((iw - w) / 2) * A.panX; // -1 … 1
  const oy = ((ih - h) / 2) * A.panY;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, x + (w - iw) / 2 - ox, y + (h - ih) / 2 - oy, iw, ih);
  if (A.dim > 0) {
    ctx.fillStyle = `rgba(0,0,0,${A.dim})`;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function logoMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, round = 0.22) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, size * round);
  ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D(LOGO));
  ctx.restore();
}

/* Pill-i me logon dhe @llogarine */
function handle(ctx: CanvasRenderingContext2D, x: number, y: number, tech: boolean, dark = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(A.logo, A.logo);
  ctx.translate(-x, -y);
  handleRaw(ctx, x, y, tech, dark);
  ctx.restore();
}
function handleRaw(ctx: CanvasRenderingContext2D, x: number, y: number, tech: boolean, dark = false) {
  const text = tech ? "@tempullitech" : "@tempulli.info";
  ctx.font = `500 ${tech ? 30 : 27}px ${F.mono}`;
  const h = tech ? 76 : 62;
  const w = ctx.measureText(text).width + h + 34;
  ctx.fillStyle = dark ? "rgba(30,32,36,.88)" : "#fff";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  if (tech) {
    ctx.fillStyle = GREEN;
    ctx.beginPath();
    ctx.arc(x + h / 2, y + h / 2, h / 2 - 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + h / 2, y + h / 2, h / 2 - 8, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(x + 8, y + 8);
    ctx.scale((h - 16) / 64, (h - 16) / 64);
    ctx.fillStyle = "#fff";
    ctx.fill(new Path2D(LOGO));
    ctx.restore();
  } else logoMark(ctx, x + 8, y + 8, h - 16, RED, 0.2);
  ctx.fillStyle = dark ? "#fff" : "#111";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + h + 6, y + h / 2 + 1);
}

/* Pill-i djathtas: "/kosova · shëndetësi" */
function tag(ctx: CanvasRenderingContext2D, text: string, right: number, y: number, bg: string, fg: string, h = 62) {
  if (!text.trim()) return;
  ctx.save();
  ctx.translate(right, y);
  ctx.scale(A.tag, A.tag);
  ctx.translate(-right, -y);
  tagRaw(ctx, text, right, y, bg, fg, h);
  ctx.restore();
}
function tagRaw(ctx: CanvasRenderingContext2D, text: string, right: number, y: number, bg: string, fg: string, h = 62) {
  ctx.font = `700 ${h > 60 ? 30 : 27}px ${F.mono}`;
  const w = ctx.measureText(text).width + 56;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(right - w, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.fillText(text, right - w + 28, y + h / 2 + 1);
}

/* Kutia me shifren: "+$100 MLD", "200 €", "04.03.27" */
function figureBox(ctx: CanvasRenderingContext2D, text: string, x: number, bottom: number, bg: string, fg: string, font: string, size: number) {
  size = Math.round(size * A.fig);
  ctx.font = `${font === F.cond ? 800 : 700} ${size}px ${font}`;
  const padX = 34;
  const w = Math.min(W - 2 * x, ctx.measureText(text).width + padX * 2);
  const h = Math.round(size * 1.22);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, bottom - h, w, h, 22);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + padX, bottom - h / 2 + size * 0.04);
}

function footer(ctx: CanvasRenderingContext2D, y: number, barColor: string | null, textColor: string) {
  if (barColor) {
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(64, y - 5, 72, 10, 5);
    ctx.fill();
  }
  ctx.font = `500 28px ${F.mono}`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = "middle";
  ctx.textAlign = "right";
  ctx.fillText("tempulli.info", W - 64, y);
  ctx.textAlign = "left";
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement | null>((res) => {
    const img = new Image();
    if (!src.startsWith("blob:") && !src.startsWith("data:")) img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = src;
  });
}

type Data = { tag: string; figure: string; title: string; sub: string; label: string; oldLink: boolean };

function render(ctx: CanvasRenderingContext2D, tpl: Tpl, H: number, story: boolean, d: Data, img: HTMLImageElement | null, adj: Adj = ADJ0) {
  A = adj;
  curTitle = d.title;
  curSub = d.sub;
  const placeholder = (x: number, y: number, w: number, h: number, c = "#1b1e23") => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };

  /* ---------- TECH: foto lart me qoshe te rrumbullakuara + fund i bardhe / i zi / lime ---------- */
  if (tpl === "techWhite" || tpl === "techDark" || tpl === "techLime") {
    const bg = tpl === "techWhite" ? "#FFFFFF" : tpl === "techDark" ? "#0D0D0D" : LIME;
    const fg = tpl === "techDark" ? "#FFFFFF" : "#0B0B0B";
    const fg2 = tpl === "techDark" ? "rgba(255,255,255,.72)" : tpl === "techLime" ? "#1d2a12" : "#3d3d3d";
    // Postimi 1080×1350: te gjitha elementet brenda katrorit qendror 1080×1080 (y 135–1215)
    const top = story ? 230 : 160;
    const foot = H - (story ? 280 : 160);
    const tf = fit(ctx, d.title, (z) => `700 ${z}px ${F.grot}`, W - 172, 3, story ? 82 : 72, 50, 1.06);
    const sf = d.sub.trim() ? fit(ctx, d.sub, (z) => `400 ${z}px ${F.sans}`, W - 172, story ? 3 : 2, story ? 34 : 30, 24, 1.32) : null;
    const textH = tf.h + (sf ? sf.h + 22 : 0);
    const ty = story ? 1060 + 62 : foot - 56 - textH;
    const photoH = story ? 1060 : ty - 46;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, W, photoH, [0, 0, 48, 48]);
    ctx.clip();
    if (img) cover(ctx, img, 0, 0, W, photoH);
    else placeholder(0, 0, W, photoH, tpl === "techWhite" ? "#d9efe3" : "#1b1e23");
    const g = ctx.createLinearGradient(0, 0, 0, 260 + top);
    g.addColorStop(0, "rgba(0,0,0,.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 260 + top);
    ctx.restore();

    handle(ctx, 48, top, true);
    const tagBg = tpl === "techDark" ? LIME : "#111";
    tag(ctx, d.tag, W - 48, top + 6, tagBg, tpl === "techDark" ? "#111" : tpl === "techLime" ? "#fff" : LIME, 64);
    if (d.figure.trim()) {
      const box = tpl === "techWhite" ? ["#111", LIME] : [LIME, "#111"];
      figureBox(ctx, d.figure.trim(), 48, photoH - 36, box[0], box[1], F.mono, story ? 92 : 80);
    }
    ctx.font = `700 ${tf.size}px ${F.grot}`;
    ctx.fillStyle = fg;
    drawLines(ctx, tf, 86, ty);
    if (sf) {
      ctx.font = `400 ${sf.size}px ${F.sans}`;
      ctx.fillStyle = fg2;
      drawLines(ctx, sf, 86, ty + tf.h + 22);
    }
    footer(ctx, foot, null, tpl === "techWhite" ? GREEN : tpl === "techDark" ? "rgba(255,255,255,.62)" : "#111");
    return;
  }

  /* ---------- TECH: foto + mint (jeshile e bute) ---------- */
  if (tpl === "techMint") {
    const top = story ? 230 : 160;
    const foot = H - (story ? 280 : 160);
    const tf = fit(ctx, d.title, (z) => `700 ${z}px ${F.grot}`, W - 172, 3, story ? 80 : 74, 50, 1.06);
    const sf = d.sub.trim() ? fit(ctx, d.sub, (z) => `400 ${z}px ${F.sans}`, W - 172, story ? 3 : 2, story ? 32 : 30, 24, 1.32) : null;
    const textH = tf.h + (sf ? sf.h + 22 : 0);
    const ty = story ? 1060 + 50 : foot - 50 - textH;
    const photoH = story ? 1060 : ty - 40;
    ctx.fillStyle = MINT;
    ctx.fillRect(0, 0, W, H);
    // foto me qoshet e poshtme te rrumbullakuara (si te "Game Pass")
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, W, photoH, [0, 0, 48, 48]);
    ctx.clip();
    if (img) cover(ctx, img, 0, 0, W, photoH);
    else placeholder(0, 0, W, photoH, "#bfe3cd");
    ctx.restore();
    handle(ctx, 48, top, true);
    tag(ctx, d.tag, W - 48, top + 6, "#3F8A5E", "#fff", 64);
    if (d.figure.trim()) figureBox(ctx, d.figure.trim(), 48, photoH - 48, MINT, MINT_FG, F.mono, story ? 92 : 84);
    ctx.font = `700 ${tf.size}px ${F.grot}`;
    ctx.fillStyle = "#0B0B0B";
    drawLines(ctx, tf, 86, ty);
    if (sf) {
      ctx.font = `400 ${sf.size}px ${F.sans}`;
      ctx.fillStyle = "#2f4a3c";
      drawLines(ctx, sf, 86, ty + tf.h + 22);
    }
    footer(ctx, foot, null, MINT_FG);
    return;
  }

  /* ---------- TECH pa foto: mint ose i zi, shifra e madhe ---------- */
  if (tpl === "techMintText" || tpl === "techDarkText") {
    const dark = tpl === "techDarkText";
    const top = story ? 230 : 160;
    ctx.fillStyle = dark ? "#0D0D0D" : MINT;
    ctx.fillRect(0, 0, W, H);
    handle(ctx, 48, top, true, dark);
    tag(ctx, d.tag, W - 48, top + 6, dark ? NEON : MINT_FG, dark ? "#0D0D0D" : "#fff", 64);
    const tf = fit(ctx, d.title, (z) => `700 ${z}px ${F.grot}`, W - 112, 4, 80, 56, 1.06);
    const sf = d.sub.trim() ? fit(ctx, d.sub, (z) => `400 ${z}px ${F.sans}`, W - 112, 3, 32, 26, 1.32) : null;
    const figH = d.figure.trim() ? 190 : 0;
    const blockH = figH + tf.h + (sf ? sf.h + 24 : 0);
    let y = Math.round((H - blockH) / 2);
    if (d.figure.trim()) {
      const ff = fit(ctx, d.figure.trim(), (z) => `700 ${z}px ${F.mono}`, W - 112, 1, Math.round(170 * A.fig), Math.round(90 * A.fig), 1);
      ctx.fillStyle = dark ? NEON : MINT_FG;
      drawLines(ctx, ff, 52, y);
      y += figH;
    }
    ctx.fillStyle = dark ? "#fff" : "#0B0B0B";
    ctx.font = `700 ${tf.size}px ${F.grot}`;
    drawLines(ctx, tf, 56, y);
    if (sf) {
      ctx.font = `400 ${sf.size}px ${F.sans}`;
      ctx.fillStyle = dark ? "rgba(255,255,255,.75)" : "#2f4a3c";
      drawLines(ctx, sf, 56, y + tf.h + 24);
    }
    footer(ctx, H - (story ? 280 : 160), null, dark ? "rgba(255,255,255,.6)" : MINT_FG);
    return;
  }

  /* ---------- CITIM: thenje + foto e rrumbullaket + emri / roli ---------- */
  if (tpl === "quoteTech" || tpl === "quoteInfo") {
    const tech = tpl === "quoteTech";
    const bg = tech ? QUOTE_GREEN : RED;
    const top = story ? 300 : 165;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#fff";
    ctx.font = `800 620px ${F.cond}`;
    ctx.textBaseline = "top";
    ctx.fillText("“", -40, -150);
    ctx.textBaseline = "bottom";
    ctx.textAlign = "right";
    ctx.fillText("”", W + 40, H + 330);
    ctx.restore();
    ctx.textAlign = "left";
    // logo ne mes: t + Tempulli / Tech (ose Info)
    const lx = (W - 226) / 2;
    ctx.fillStyle = "#fff";
    ctx.fillRect(lx, top, 64, 64);
    ctx.save();
    ctx.translate(lx, top);
    ctx.fillStyle = bg;
    ctx.fill(new Path2D(LOGO));
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "top";
    ctx.font = `700 38px ${F.cond}`;
    ctx.fillText("Tempulli", lx + 76, top - 4);
    ctx.font = `500 38px ${F.cond}`;
    ctx.fillText(tech ? "Tech" : "Info", lx + 76, top + 28);

    const q = d.title.trim().replace(/^["“”„]+|["“”„]+$/g, "");
    const qf = fit(ctx, `“${q}”`, (z) => `800 ${z}px ${F.cond}`, W - 180, story ? 6 : 4, story ? 104 : 92, 56, 1.04);
    const totalH = qf.h + 90 + 112 + 38 + 60 + 44;
    let y = Math.max(top + 180, Math.round((H - totalH) / 2) + 20);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    qf.lines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * qf.lh));
    y += qf.h + 90;
    const r = 56;
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, y + r, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.25)";
    ctx.fill();
    ctx.clip();
    if (img) cover(ctx, img, W / 2 - r, y, r * 2, r * 2);
    ctx.restore();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(W / 2, y + r, r, 0, Math.PI * 2);
    ctx.stroke();
    y += r * 2 + 22;
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.fillRect(W / 2 - 120, y, 240, 3);
    y += 16;
    ctx.fillStyle = "#fff";
    ctx.font = `800 56px ${F.cond}`;
    ctx.fillText(d.label.trim() || "Emri Mbiemri", W / 2, y);
    if (d.sub.trim()) {
      ctx.font = `500 36px ${F.cond}`;
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.fillText(d.sub.trim(), W / 2, y + 60);
    }
    ctx.textAlign = "left";
    return;
  }

  /* ---------- INFO: FOTO E PLOTE – shablloni i vjeter i pershtatur me modelin e ri ---------- */
  if (tpl === "infoClassic") {
    const top = story ? 260 : 190;
    if (img) cover(ctx, img, 0, 0, W, H);
    else placeholder(0, 0, W, H, "#1b1e23");
    const g = ctx.createLinearGradient(0, H * 0.4, 0, H * 0.74);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.96)");
    ctx.fillStyle = g;
    ctx.fillRect(0, H * 0.4, W, H * 0.6);
    ctx.fillStyle = "rgba(0,0,0,.96)";
    ctx.fillRect(0, H * 0.74, W, H * 0.26);
    const g2 = ctx.createLinearGradient(0, 0, 0, top + 200);
    g2.addColorStop(0, "rgba(0,0,0,.45)");
    g2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, top + 200);
    handle(ctx, 64, top, false);
    tag(ctx, d.tag, W - 64, top + 4, "#111", "#fff", 52);
    const foot = H - (story ? 300 : 194);
    const sf = d.sub.trim() ? fit(ctx, d.sub, (z) => `400 ${z}px ${F.sans}`, W - 128, 3, 30, 26, 1.3) : null;
    const tf = fit(ctx, d.title, (z) => `800 ${z}px ${F.cond}`, W - 128, 4, 104, 64, 1.0);
    let y = foot - 60 - (sf ? sf.h + 18 : 0) - tf.h;
    const lbl = d.label.trim();
    if (lbl) {
      ctx.font = `800 40px ${F.cond}`;
      const lw = ctx.measureText(lbl).width + 34;
      ctx.fillStyle = RED;
      ctx.fillRect(64, y - 86, lw, 64);
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 81, y - 53);
    }
    ctx.fillStyle = "#fff";
    ctx.font = `800 ${tf.size}px ${F.cond}`;
    drawLines(ctx, tf, 64, y);
    y += tf.h + 18;
    if (sf) {
      ctx.font = `400 ${sf.size}px ${F.sans}`;
      ctx.fillStyle = "rgba(255,255,255,.85)";
      drawLines(ctx, sf, 64, y);
    }
    footer(ctx, foot, RED, "rgba(255,255,255,.8)");
    return;
  }

  /* ---------- INFO: foto lart + bllok i kuq ---------- */
  if (tpl === "infoRed") {
    const top = story ? 260 : 190;
    const photoH = story ? 1000 : 695;
    ctx.fillStyle = RED;
    ctx.fillRect(0, 0, W, H);
    if (img) cover(ctx, img, 0, 0, W, photoH);
    else placeholder(0, 0, W, photoH, "#3a1018");
    handle(ctx, 64, top, false);
    tag(ctx, d.tag, W - 64, top + 4, "#111", "#fff", 52);
    if (d.figure.trim()) figureBox(ctx, d.figure.trim(), 64, photoH - 40, "#fff", RED, F.cond, 96);
    const tf = fit(ctx, d.title, (s) => `800 ${s}px ${F.cond}`, W - 128, 3, 80, 56, 1.0);
    ctx.fillStyle = "#fff";
    const ty = photoH + 48;
    drawLines(ctx, tf, 64, ty);
    if (d.sub.trim()) {
      const sf = fit(ctx, d.sub, (s) => `400 ${s}px ${F.sans}`, W - 128, 3, 30, 26, 1.3);
      ctx.fillStyle = "rgba(255,255,255,.9)";
      drawLines(ctx, sf, 64, ty + tf.h + 16);
    }
    footer(ctx, H - (story ? 300 : 190), "#fff", "#fff");
    return;
  }

  /* ---------- INFO: LAJM I FUNDIT – foto e ngjyrosur me te kuqe ---------- */
  if (tpl === "infoBreaking") {
    const top = story ? 260 : 190;
    if (img) {
      ctx.filter = "grayscale(1) contrast(1.05)";
      cover(ctx, img, 0, 0, W, H);
      ctx.filter = "none";
    } else placeholder(0, 0, W, H, "#7a1022");
    ctx.fillStyle = "rgba(212,28,61,.86)";
    ctx.fillRect(0, 0, W, H);
    handle(ctx, 64, top, false);
    tag(ctx, d.tag, W - 64, top + 4, "#111", "#fff", 52);
    ctx.font = `700 40px ${F.mono}`;
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "top";
    let x = 64;
    for (const ch of (d.label || "LAJM I FUNDIT").toUpperCase()) {
      ctx.fillText(ch, x, top + 170);
      x += ctx.measureText(ch).width + 12;
    }
    const tf = fit(ctx, d.title, (s) => `800 ${s}px ${F.cond}`, W - 128, 4, 104, 64, 1.0);
    const ty = top + 250;
    ctx.fillStyle = "#fff";
    drawLines(ctx, tf, 64, ty);
    if (d.sub.trim()) {
      const sf = fit(ctx, d.sub, (s) => `400 ${s}px ${F.sans}`, W - 128, 3, 30, 26, 1.3);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      drawLines(ctx, sf, 64, ty + tf.h + 18);
    }
    footer(ctx, H - (story ? 300 : 194), "#fff", "#fff");
    return;
  }

  /* ---------- INFO: SHIFER E MADHE – foto e errët, shifra e kuqe ---------- */
  if (tpl === "infoFigure") {
    const top = story ? 260 : 190;
    if (img) cover(ctx, img, 0, 0, W, H);
    else placeholder(0, 0, W, H, "#1b1e23");
    ctx.fillStyle = "rgba(11,13,15,.72)";
    ctx.fillRect(0, 0, W, H);
    handle(ctx, 64, top, false, true);
    tag(ctx, d.tag, W - 64, top + 4, RED, "#fff", 52);
    let y = top + 150;
    if (d.figure.trim()) {
      const big = fit(ctx, d.figure.trim(), (z) => `800 ${z}px ${F.cond}`, W - 120, 1, Math.round(210 * A.fig), 80, 1);
      ctx.fillStyle = "#FF4D63";
      ctx.textBaseline = "top";
      ctx.fillText(big.lines[0] || "", 58, y - 30);
      y += Math.round(big.size * 0.95);
    }
    const tf = fit(ctx, d.title, (s) => `800 ${s}px ${F.cond}`, W - 128, 3, 76, 54, 1.0);
    ctx.fillStyle = "#fff";
    drawLines(ctx, tf, 64, y);
    if (d.sub.trim()) {
      const sf = fit(ctx, d.sub, (s) => `400 ${s}px ${F.sans}`, W - 128, 3, 30, 26, 1.3);
      ctx.fillStyle = "rgba(255,255,255,.86)";
      drawLines(ctx, sf, 64, y + tf.h + 16);
    }
    footer(ctx, H - (story ? 300 : 194), "#FF4D63", "rgba(255,255,255,.78)");
    return;
  }

  /* ---------- SHABLLONI I VJETER: "Portali Tempulli" ---------- */
  {
    const top = story ? 250 : 170;
    if (img) cover(ctx, img, 0, 0, W, H);
    else placeholder(0, 0, W, H, "#1b1e23");
    const g = ctx.createLinearGradient(0, H * 0.42, 0, H * 0.78);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.96)");
    ctx.fillStyle = g;
    ctx.fillRect(0, H * 0.42, W, H * 0.58);
    ctx.fillStyle = "rgba(0,0,0,.96)";
    ctx.fillRect(0, H * 0.78, W, H * 0.22);
    // logo: t + Portali / Tempulli
    logoMark(ctx, 78, top, 58, RED, 0.04);
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "top";
    ctx.font = `700 31px ${F.sans}`;
    ctx.fillText("Portali", 144, top - 2);
    ctx.font = `500 31px ${F.sans}`;
    ctx.fillText("Tempulli", 144, top + 27);

    const bottom = H - (story ? 300 : 165);
    let y = bottom;
    if (d.oldLink) {
      y -= 34;
      logoMark(ctx, 78, y, 34, RED, 0.08);
      ctx.save();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(87, y + 25);
      ctx.lineTo(103, y + 9);
      ctx.stroke();
      ctx.restore();
      ctx.font = `500 30px ${F.old}`;
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      ctx.fillText("Lexo më shumë në tempulli.info", 126, y + 18);
      y -= 44;
    }
    const tf = fit(ctx, d.title, (s) => `600 ${s}px ${F.old}`, 640, 4, 108, 66, 1.08);
    y -= tf.h;
    ctx.fillStyle = "#fff";
    drawLines(ctx, tf, 78, y);
    const lbl = (d.label || "Lajme").trim();
    if (lbl) {
      ctx.font = `500 40px ${F.old}`;
      const lw = ctx.measureText(lbl).width + 34;
      const ly = y - 92;
      ctx.fillStyle = RED;
      ctx.fillRect(78, ly, lw, 66);
      ctx.fillStyle = "#fff";
      ctx.textBaseline = "middle";
      ctx.fillText(lbl, 95, ly + 35);
    }
  }
}

export default function SocialStudio({ post, onClose }: { post: StudioPost; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isTech = /tech|teknolog/i.test(post.category || "");
  const cat = (post.category || "lajme").toLowerCase();
  const [format, setFormat] = useState<Format>("post");
  const [tpl, setTpl] = useState<Tpl>(isTech ? "techDark" : post.is_breaking ? "infoBreaking" : "infoRed");
  const [tagText, setTagText] = useState(isTech ? `/lajm · ${(post.tags?.[0] || "tech").toLowerCase()}` : `/${cat === "lugina e preshevës" ? "lugina" : cat}`);
  const [figure, setFigure] = useState("");
  const [label, setLabel] = useState(post.is_breaking ? "LAJM I FUNDIT" : "Lajme");
  const [title, setTitle] = useState(post.title);
  const [sub, setSub] = useState((post.lead || "").trim());
  const [oldLink, setOldLink] = useState(true);
  const [photo, setPhoto] = useState(post.image_url || "");
  const [photoOk, setPhotoOk] = useState(true);
  const isQuote = tpl === "quoteTech" || tpl === "quoteInfo";
  const [msg, setMsg] = useState("");
  const [guide, setGuide] = useState(true);
  const [adj, setAdj] = useState<Adj>(ADJ0);
  const setA = (k: keyof Adj, v: number) => setAdj((a) => ({ ...a, [k]: v }));

  const link = post.slug ? `https://www.tempulli.info/${post.slug}` : "https://www.tempulli.info";
  const caption = useMemo(() => {
    const tags = (post.tags || []).slice(0, 6).map((t) => `#${t.replace(/[^\p{L}\p{N}]+/gu, "")}`).filter((t) => t.length > 2);
    const base = `${title.trim()}\n\n${sub.trim()}`.trim();
    const tail = `\n\n🔗 ${link}\n\n#Tempulli ${isTech ? "#TempulliTech " : ""}${tags.join(" ")}`.trimEnd();
    return (base.length + tail.length > 1998 ? base.slice(0, 1998 - tail.length - 1) + "…" : base) + tail;
  }, [title, sub, link, post.tags, isTech]);

  const H = format === "story" ? 1920 : 1350;

  const draw = useCallback(async () => {
    const c = canvasRef.current;
    if (!c) return;
    await loadFonts();
    const img = photo ? await loadImg(photo) : null;
    setPhotoOk(!photo || !!img);
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    render(ctx, tpl, H, format === "story", { tag: tagText, figure, title, sub, label, oldLink }, img, adj);
  }, [tpl, H, format, tagText, figure, title, sub, label, oldLink, photo, adj]);

  useEffect(() => {
    draw();
  }, [draw]);

  function download() {
    try {
      const a = document.createElement("a");
      a.download = `tempulli-${tpl}-${format}-${(post.slug || "postim").slice(0, 40)}.png`;
      a.href = canvasRef.current!.toDataURL("image/png");
      a.click();
    } catch {
      setMsg("Foto vjen nga një faqe tjetër që s'lejon shkarkimin. Ngarko foton nga kompjuteri (📷).");
    }
  }
  async function copy(text: string, ok: string) {
    try {
      await navigator.clipboard.writeText(text);
      setMsg(ok);
    } catch {
      setMsg(text);
    }
  }

  const chip = (on: boolean) => `rounded-xl border px-3 py-2 text-left text-sm font-bold ${on ? "border-[#d41c3d] bg-red-50 text-[#d41c3d]" : "border-gray-200 hover:bg-gray-50"}`;
  const inp = "mt-1 w-full rounded-xl border border-gray-300 p-2.5 text-sm font-semibold";

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 p-2 sm:p-6" role="dialog" aria-modal="true" aria-label="Studio i postimeve">
      <div className="grid w-full max-w-5xl gap-5 rounded-3xl bg-white p-4 text-black shadow-2xl sm:p-6 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <div>
          <div className="relative mx-auto w-full max-w-[360px]">
            <canvas ref={canvasRef} width={W} height={H} className="block w-full rounded-2xl border border-gray-200" />
            {guide && (
              <div
                className="pointer-events-none absolute inset-x-0 border-y-2 border-dashed border-cyan-400/90"
                style={format === "post" ? { top: `${(135 / 1350) * 100}%`, bottom: `${(135 / 1350) * 100}%` } : { top: `${(250 / 1920) * 100}%`, bottom: `${(340 / 1920) * 100}%` }}
                aria-hidden="true"
              />
            )}
          </div>
          <label className="mx-auto mt-2 flex max-w-[360px] items-center gap-2 text-xs font-bold text-gray-500">
            <input type="checkbox" checked={guide} onChange={(e) => setGuide(e.target.checked)} />
            Shfaq zonën e sigurt ({format === "post" ? "katrori 1080×1080" : "pa shiritat e Instagramit"}) – nuk del në foto
          </label>
          {!photoOk && <p className="mt-2 rounded-xl bg-amber-50 p-2 text-xs text-amber-900">Foto s&apos;u ngarkua nga faqja burimore. Ngarko një foto nga kompjuteri.</p>}
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold"><LineIcon name="palette" /> Postim / Story</h2>
              <p className="text-sm text-gray-500">Shabllonet e Tempullit. Zgjidh, ndrysho tekstin, shkarko.</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Mbyll" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl hover:bg-gray-100">×</button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setFormat("post")} className={chip(format === "post")}>Postim 1080×1350</button>
            <button type="button" onClick={() => setFormat("story")} className={chip(format === "story")}>Story 1080×1920</button>
          </div>

          {(["Info", "Tech"] as const).map((g) => (
            <div key={g}>
              <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: g === "Tech" ? GREEN : RED }}>
                {g === "Info" ? "Tempulli.info" : "Tempulli Tech"}
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-2 lg:grid-cols-3">
                {TEMPLATES.filter((t) => t.group === g).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setTpl(t.key);
                      if ((t.key === "quoteTech" || t.key === "quoteInfo") && (label === "Lajme" || label === "LAJM I FUNDIT")) setLabel("");
                      if ((t.key === "old" || t.key === "infoClassic") && !label.trim()) setLabel("Lajme");
                    }}
                    className={chip(tpl === t.key)}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="grid gap-3 sm:grid-cols-2">
            {tpl !== "old" && !isQuote && (
              <label className="text-sm font-bold text-gray-700">
                Etiketa lart djathtas
                <input value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="/kosova · politikë" className={inp} />
              </label>
            )}
            {tpl !== "infoBreaking" && tpl !== "old" && tpl !== "infoClassic" && !isQuote && (
              <label className="text-sm font-bold text-gray-700">
                Shifra <span className="font-medium text-gray-400">(opsionale: 200 €, +$100 MLD)</span>
                <input value={figure} onChange={(e) => setFigure(e.target.value)} className={inp} />
              </label>
            )}
            {(tpl === "infoBreaking" || tpl === "old" || tpl === "infoClassic" || isQuote) && (
              <label className="text-sm font-bold text-gray-700">
                {tpl === "old" || tpl === "infoClassic" ? "Etiketa e kuqe" : isQuote ? "Emri i personit" : "Teksti sipër titullit"}
                <input value={label} onChange={(e) => setLabel(e.target.value)} className={inp} />
              </label>
            )}
          </div>
          <label className="text-sm font-bold text-gray-700">
            {isQuote ? "Thënia (citimi)" : "Titulli"}
            <textarea value={title} onChange={(e) => setTitle(e.target.value)} rows={2} className={inp} />
          </label>
          {tpl !== "old" && (
            <label className="text-sm font-bold text-gray-700">
              {isQuote ? "Roli (p.sh. Krijuesi i World Wide Web-it)" : <>Nëntitulli <span className="font-medium text-gray-400">(deri 3 rreshta · bosh = pa nëntitull)</span></>}
              <textarea value={sub} onChange={(e) => setSub(e.target.value)} rows={2} className={inp} />
            </label>
          )}
          {tpl === "old" && (
            <label className="flex items-center gap-2 text-sm font-bold text-gray-700">
              <input type="checkbox" checked={oldLink} onChange={(e) => setOldLink(e.target.checked)} className="h-5 w-5" />
              Rreshti &quot;Lexo më shumë në tempulli.info&quot;
            </label>
          )}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="cursor-pointer rounded-xl border border-gray-300 px-3 py-2 font-bold hover:bg-gray-50">
              <LineIcon name="camera" /> {isQuote ? "Foto e personit" : "Ngarko foto"}
              <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhoto(URL.createObjectURL(f)); }} />
            </label>
            {post.image_url && photo !== post.image_url && (
              <button type="button" onClick={() => setPhoto(post.image_url || "")} className="rounded-xl border border-gray-300 px-3 py-2 font-bold hover:bg-gray-50">↺ Foto e lajmit</button>
            )}
          </div>

          {/* 🎛 Rregullimet: madhesite dhe foto */}
          <details className="rounded-2xl border border-gray-200 p-4" open>
            <summary className="cursor-pointer text-sm font-extrabold text-gray-800"><LineIcon name="sliders" /> Rregullo madhësitë dhe foton</summary>
            <div className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2">
              {(
                [
                  ["title", "Titulli", 0.6, 1.5, 0.02, "%"],
                  ["sub", "Nëntitulli", 0.6, 1.6, 0.02, "%"],
                  ["logo", "Logoja (@tempulli)", 0.6, 1.6, 0.02, "%"],
                  ["tag", "Etiketa djathtas", 0.6, 1.6, 0.02, "%"],
                  ["fig", "Shifra", 0.5, 1.8, 0.02, "%"],
                  ["zoom", "Zmadho foton", 1, 2.5, 0.02, "%"],
                  ["panX", "Foto majtas ↔ djathtas", -1, 1, 0.02, ""],
                  ["panY", "Foto lart ↕ poshtë", -1, 1, 0.02, ""],
                  ["dim", "Errëso foton", 0, 0.7, 0.02, "%"],
                ] as [keyof Adj, string, number, number, number, string][]
              ).map(([k, name, min, max, step, unit]) => (
                <label key={k} className="text-xs font-bold text-gray-600">
                  <span className="flex justify-between">
                    <span>{name}</span>
                    <span className="tabular-nums text-gray-400">{unit === "%" ? `${Math.round(adj[k] * 100)}%` : adj[k].toFixed(2)}</span>
                  </span>
                  <input type="range" min={min} max={max} step={step} value={adj[k]} onChange={(e) => setA(k, Number(e.target.value))} className="mt-1 w-full accent-[#d41c3d]" />
                </label>
              ))}
            </div>
            <button type="button" onClick={() => setAdj(ADJ0)} className="mt-3 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-bold hover:bg-gray-50">↺ Kthe si fillimisht</button>
          </details>

          <div className="grid gap-2 sm:grid-cols-3">
            <button type="button" onClick={download} className="rounded-xl bg-[#d41c3d] px-4 py-3 font-extrabold text-white">⬇ Shkarko</button>
            <button type="button" onClick={() => copy(caption, "✓ Teksti për postim u kopjua (deri 1998 shenja).")} className="rounded-xl border border-gray-300 px-4 py-3 font-extrabold"><LineIcon name="edit" /> Kopjo tekstin</button>
            <button type="button" onClick={() => copy(`${link}?utm_source=instagram&utm_medium=${format}`, "✓ Linku u kopjua. Te Story: Sticker → Link.")} className="rounded-xl border border-gray-300 px-4 py-3 font-extrabold"><LineIcon name="link" /> Kopjo linkun</button>
          </div>
          {msg && <p className="break-all rounded-xl bg-gray-50 p-3 text-sm text-gray-700">{msg}</p>}
          <details className="text-sm text-gray-500">
            <summary className="cursor-pointer font-bold">Teksti për Instagram/Facebook</summary>
            <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-gray-50 p-3 font-sans text-xs">{caption}</pre>
          </details>
        </div>
      </div>
    </div>
  );
}
