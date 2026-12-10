/* Pergatit foton e pajisjes ne browser para ngarkimit:
   1) heq sfondin e bardhe (vetem kur foto ka sfond te bardhe rreth e rrotull)
   2) pret hapesirat bosh rreth pajisjes
   3) e vendos ne mes te nje kanvasi 900×1200 (3:4) me pak hapesire – edhe fotot e vogla zmadhohen
   Rezultati: PNG me sfond transparent, gati per kartat e errata. */
export const DEVICE_W = 900;
export const DEVICE_H = 1200;

function load(file: File): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); res(im); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Fotoja nuk u hap.")); };
    im.src = url;
  });
}

export async function prepareDevicePhoto(file: File, landscape = false): Promise<Blob> {
  const im = await load(file);
  const W = im.naturalWidth, H = im.naturalHeight;
  // punohet ne maksimum 1600px per shpejtesi
  const k = Math.min(1, 1600 / Math.max(W, H));
  const w = Math.max(1, Math.round(W * k)), h = Math.max(1, Math.round(H * k));
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(im, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const isWhite = (i: number) => d[i + 3] > 200 && d[i] > 232 && d[i + 1] > 232 && d[i + 2] > 232 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 14;

  // 1) sfondi i bardhe: vetem nese pjesa me e madhe e skajeve eshte e bardhe
  let edge = 0, white = 0, transparent = 0;
  const visit = (x: number, y: number) => { const i = (y * w + x) * 4; edge++; if (d[i + 3] < 20) transparent++; else if (isWhite(i)) white++; };
  for (let x = 0; x < w; x++) { visit(x, 0); visit(x, h - 1); }
  for (let y = 0; y < h; y++) { visit(0, y); visit(w - 1, y); }
  if (transparent / edge < 0.5 && white / edge > 0.7) {
    const seen = new Uint8Array(w * h);
    const stack: number[] = [];
    const push = (x: number, y: number) => { const p = y * w + x; if (!seen[p] && isWhite(p * 4)) { seen[p] = 1; stack.push(p); } };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    while (stack.length) {
      const p = stack.pop()!;
      d[p * 4 + 3] = 0;
      const x = p % w, y = (p / w) | 0;
      if (x > 0) push(x - 1, y);
      if (x < w - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < h - 1) push(x, y + 1);
    }
    // skaj i bute: pikselat e celet ngjitur me sfondin e hequr behen gjysem-transparente
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p = y * w + x, i = p * 4;
      if (seen[p] || d[i + 3] === 0) continue;
      if (seen[p - 1] || seen[p + 1] || seen[p - w] || seen[p + w]) {
        const light = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (light > 200) d[i + 3] = Math.round(d[i + 3] * Math.max(0.25, (255 - light) / 55));
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 2) kufijte e pajisjes (pikselat jo-transparente)
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (d[(y * w + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;

  // 3) ne mes te kanvasit me madhesi fikse
  const OW = landscape ? DEVICE_H : DEVICE_W, OH = landscape ? DEVICE_W : DEVICE_H;
  const pad = 0.07;
  const s = Math.min((OW * (1 - 2 * pad)) / cw, (OH * (1 - 2 * pad)) / ch);
  const out = document.createElement("canvas");
  out.width = OW; out.height = OH;
  const o = out.getContext("2d")!;
  o.imageSmoothingEnabled = true;
  o.imageSmoothingQuality = "high";
  const dw = cw * s, dh = ch * s;
  o.drawImage(c, x0, y0, cw, ch, (OW - dw) / 2, (OH - dh) / 2, dw, dh);
  return await new Promise<Blob>((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error("Gabim gjatë përpunimit."))), "image/png"));
}
