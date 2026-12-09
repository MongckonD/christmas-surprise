/* ---------- วอลเปเปอร์ pixel art พื้นชมพูพาสเทล ----------
   ตัวละครชุดนี้วาดจากวงรีทีละพิกเซล ให้ตัวกลม ๆ แบบชิบิ
   (คนละแบบกับตัวละครในหน้าแรก) */
import { ctx2d } from "./sprites.js";

export type Device = "iphone" | "ipad";
interface DeviceSpec { w: number; h: number; px: number; label: string }

/** iPhone: ขนาดจอ Pro Max (รุ่นเล็กกว่าจะย่อให้อัตโนมัติ)
 *  iPad: จัตุรัส เพื่อให้หมุนจอแนวตั้ง/แนวนอนแล้วตัวละครยังอยู่กลางจอ */
export const DEVICES: Record<Device, DeviceSpec> = {
  iphone: { w: 1290, h: 2796, px: 10, label: "iPhone" },
  ipad: { w: 2732, h: 2732, px: 16, label: "iPad" },
};

const OL = "#7a4b5c";     // เส้นขอบสีน้ำตาลอมม่วง นุ่มกว่าสีดำ
const PINK = "#ff9fb8";
const BLUSH = "#ffb3c6";
const WHITE = "#ffffff";

type Fill = string | ((x: number, y: number) => string | null);

/** mulberry32: สุ่มแบบกำหนด seed ให้ภาพออกมาเหมือนเดิมทุกครั้ง */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeDraw(c: CanvasRenderingContext2D) {
  const px = (x: number, y: number, col: string, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const inE = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) =>
    ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  /** วงรีพิกเซล พร้อมเส้นขอบ 1px */
  const ell = (cx: number, cy: number, rx: number, ry: number, fill: Fill, outline: string | null = OL) => {
    for (let y = cy - ry - 1; y <= cy + ry + 1; y++) {
      for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
        if (inE(x, y, cx, cy, rx + 0.4, ry + 0.4)) {
          const col = typeof fill === "string" ? fill : fill(x, y);
          if (col) px(x, y, col);
        } else if (outline && inE(x, y, cx, cy, rx + 1.4, ry + 1.4)) {
          px(x, y, outline);
        }
      }
    }
  };
  /** ตาโต ๆ 2x3 มีจุดวิบวับ */
  const eye = (x: number, y: number) => { px(x, y, OL, 2, 3); px(x, y, WHITE); };
  /** ปาก ω รอบคอลัมน์ x */
  const mouth = (x: number, y: number) => {
    px(x - 2, y, OL); px(x - 1, y + 1, OL); px(x, y, OL); px(x + 1, y + 1, OL); px(x + 2, y, OL);
  };
  const heart = (x: number, y: number, col: string, outline = true) => {
    const rows = [".kk.kk.", "kffkffk", "kfffffk", ".kfffk.", "..kfk..", "...k..."];
    rows.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch === "f") px(x + i, y + j, col);
      else if (ch === "k" && outline) px(x + i, y + j, OL);
      else if (ch === "k") px(x + i, y + j, col);
    }));
  };
  const sparkle = (x: number, y: number, col: string, big = false) => {
    px(x, y - 1, col); px(x - 1, y, col, 3, 1); px(x, y + 1, col);
    if (big) { px(x, y - 2, col); px(x - 2, y, col); px(x + 2, y, col); px(x, y + 2, col); }
  };
  return { px, ell, eye, mouth, heart, sparkle };
}
type Draw = ReturnType<typeof makeDraw>;

/* ---------- ตัวละครชิบิ (x = กึ่งกลาง, b = ปลายเท้า) ---------- */

function raccoon(d: Draw, x: number, b: number): void {
  const G = "#cdc6e2", GD = "#948caf", W = "#fdfbff";
  // หางลายทาง ชี้ขึ้นด้านขวา
  d.ell(x + 11, b - 9, 4, 8, (_, y) => ((y - b) & 3) < 2 ? GD : G);
  // หู
  d.ell(x - 8, b - 29, 3, 3, G); d.ell(x + 8, b - 29, 3, 3, G);
  d.ell(x - 8, b - 29, 1, 1, BLUSH, null); d.ell(x + 8, b - 29, 1, 1, BLUSH, null);
  // ตัว + พุง + เท้า
  d.ell(x, b - 8, 9, 7, G);
  d.ell(x, b - 6, 5, 4, W, null);
  d.ell(x - 5, b - 1, 3, 1, GD); d.ell(x + 5, b - 1, 3, 1, GD);
  // หัว + หน้ากากรอบตา + ปาก
  d.ell(x, b - 20, 12, 9, G);
  d.ell(x - 6, b - 21, 4, 3, GD, null); d.ell(x + 6, b - 21, 4, 3, GD, null);
  d.px(x - 1, b - 28, W, 3, 5);
  d.ell(x, b - 16, 5, 3, W, null);
  d.eye(x - 7, b - 23); d.eye(x + 5, b - 23);
  d.px(x - 1, b - 19, OL, 3, 1); d.px(x, b - 18, OL);
  d.mouth(x, b - 16);
  d.px(x - 10, b - 17, BLUSH, 2, 1); d.px(x + 9, b - 17, BLUSH, 2, 1);
  // ผ้าพันคอลายทาง แดง-ขาว
  for (let i = -8; i <= 8; i++) d.px(x + i, b - 13, (i + 8) % 3 === 0 ? WHITE : "#ff6b8b", 1, 2);
  for (let j = 0; j < 5; j++) d.px(x + 4, b - 11 + j, j % 2 ? WHITE : "#ff6b8b", 3, 1);
  // กอดหัวใจ
  d.heart(x - 3, b - 10, "#ff6b8b");
  d.ell(x - 5, b - 8, 1, 1, GD); d.ell(x + 5, b - 8, 1, 1, GD);
}

function otter(d: Draw, x: number, b: number): void {
  const B = "#c08b68", BD = "#966646", C = "#fff0e0", GREEN = "#86d4ad";
  // หางแบน ๆ ด้านซ้าย
  d.ell(x - 11, b - 3, 6, 2, B);
  // หูเล็ก ๆ
  d.ell(x - 10, b - 25, 2, 2, B); d.ell(x + 10, b - 25, 2, 2, B);
  // ตัว + พุง + เท้า
  d.ell(x, b - 8, 9, 7, B);
  d.ell(x, b - 6, 6, 5, C, null);
  d.ell(x - 5, b - 1, 3, 1, BD); d.ell(x + 5, b - 1, 3, 1, BD);
  // หัว + ปากสีครีม
  d.ell(x, b - 19, 11, 9, B);
  d.ell(x, b - 15, 6, 4, C, null);
  d.eye(x - 7, b - 21); d.eye(x + 5, b - 21);
  d.px(x - 1, b - 18, OL, 3, 1); d.px(x, b - 17, OL);
  d.mouth(x, b - 15);
  d.px(x - 10, b - 16, BLUSH, 2, 1); d.px(x + 9, b - 16, BLUSH, 2, 1);
  d.px(x - 13, b - 17, "#e3b89a", 3, 1); d.px(x + 11, b - 17, "#e3b89a", 3, 1); // หนวด
  // หมวกไหมพรมสีเขียวมิ้นต์ + ปอมปอม
  d.ell(x, b - 19, 11, 9, (_, y) => (y < b - 24 ? (y === b - 25 ? WHITE : (y & 1 ? GREEN : "#a3e2c2")) : null), null);
  for (let i = -10; i <= 10; i++) d.px(x + i, b - 25, WHITE);
  d.ell(x, b - 30, 2, 2, WHITE);
  // ถือแก้วโกโก้ลายหัวใจ
  d.px(x - 4, b - 12, OL, 9, 7); d.px(x - 3, b - 11, WHITE, 7, 5);
  d.px(x - 3, b - 11, "#a86f52", 7, 1);
  d.px(x - 1, b - 9, PINK, 1, 1); d.px(x + 1, b - 9, PINK, 1, 1); d.px(x - 1, b - 8, PINK, 3, 1); d.px(x, b - 7, PINK);
  d.ell(x - 6, b - 9, 1, 1, BD); d.ell(x + 6, b - 9, 1, 1, BD);
}

function girl(d: Draw, x: number, b: number): void {
  const H = "#6b4433", HL = "#8f5f48", S = "#ffe3d4", DR = "#ff7b98", HAT = "#ff6b8b";
  // ผมยาวด้านหลัง
  d.ell(x, b - 25, 13, 11, H);
  d.ell(x, b - 15, 12, 8, H);
  // ชุดเดรส + ขอบขนเฟอร์ + รองเท้า
  d.ell(x - 3, b, 2, 1, "#9c6a52"); d.ell(x + 3, b, 2, 1, "#9c6a52");
  d.ell(x, b - 6, 8, 6, (_, y) => (y >= b - 2 ? WHITE : DR));
  d.ell(x - 8, b - 8, 2, 3, DR); d.ell(x + 8, b - 8, 2, 3, DR);
  d.ell(x - 8, b - 5, 1, 1, S); d.ell(x + 8, b - 5, 1, 1, S);
  d.ell(x, b - 12, 5, 1, WHITE);
  for (let i = -2; i <= 2; i += 2) d.px(x + i, b - 8, WHITE); // กระดุมเกล็ดหิมะ
  // หน้า
  d.ell(x, b - 23, 10, 9, S);
  // หน้าม้า + ผมข้างแก้ม
  d.ell(x, b - 23, 10, 9, (px, y) => {
    const wave = (Math.abs(px - x) % 4 === 0) ? 1 : 0;
    if (y < b - 27 + wave) return Math.abs(px - x) === 3 && y === b - 29 ? HL : H;
    if (Math.abs(px - x) >= 9 && y < b - 17) return H;
    return null;
  }, null);
  d.eye(x - 5, b - 24); d.eye(x + 4, b - 24);
  d.px(x - 6, b - 25, OL); d.px(x + 6, b - 25, OL); // ขนตา
  d.px(x - 8, b - 20, BLUSH, 2, 1); d.px(x + 7, b - 20, BLUSH, 2, 1);
  d.px(x - 1, b - 19, OL); d.px(x, b - 18, OL); d.px(x + 1, b - 19, OL);
  // หมวกซานต้าเอียง ๆ
  for (let i = 0; i < 8; i++) {
    const half = 8 - i, shift = Math.floor(i * 1.2);
    d.px(x - half + shift - 1, b - 33 - i, OL, half * 2 + 3, 1);
  }
  for (let i = 0; i < 8; i++) {
    const half = 8 - i, shift = Math.floor(i * 1.2);
    d.px(x - half + shift, b - 33 - i, HAT, half * 2 + 1, 1);
  }
  d.ell(x, b - 32, 10, 1, WHITE);
  d.ell(x + 10, b - 41, 2, 2, WHITE);
}

/* ---------- ฉากหลัง ---------- */

function cloud(d: Draw, x: number, y: number, s: number): void {
  const col = "#fff8fb";
  d.ell(x, y, 6 * s, 3 * s, col, null);
  d.ell(x - 5 * s, y + s, 4 * s, 2 * s, col, null);
  d.ell(x + 5 * s, y + s, 4 * s, 2 * s, col, null);
  d.ell(x - 1 * s, y - 2 * s, 3 * s, 2 * s, col, null);
}

function pineTree(d: Draw, x: number, b: number, h: number): void {
  const tiers = 3, th = Math.floor(h / tiers);
  for (let t = 0; t < tiers; t++) {
    const top = b - h + t * th;
    for (let r = 0; r < th + 2; r++) {
      const w = Math.floor(r * 0.8) + 1 + t;
      d.px(x - w, top + r, r < 2 ? WHITE : (r % 3 ? "#9ad9bb" : "#7ccaa5"), w * 2 + 1, 1);
    }
  }
  d.px(x - 1, b, "#c49a85", 3, 2);
  d.sparkle(x, b - h - 1, "#ffd98a");
}

function present(d: Draw, x: number, b: number, box: string, ribbon: string): void {
  d.px(x - 1, b - 8, OL, 10, 9);
  d.px(x, b - 7, box, 8, 7);
  d.px(x + 3, b - 7, ribbon, 2, 7); d.px(x, b - 5, ribbon, 8, 1);
  d.px(x + 1, b - 10, ribbon, 2, 2); d.px(x + 5, b - 10, ribbon, 2, 2);
}

function candyCane(d: Draw, x: number, b: number): void {
  for (let j = 0; j < 12; j++) d.px(x, b - j, j % 3 === 0 ? "#ff6b8b" : WHITE, 2, 1);
  d.px(x + 1, b - 13, "#ff6b8b", 2, 1); d.px(x + 3, b - 12, WHITE, 1, 2); d.px(x + 3, b - 10, "#ff6b8b");
}

export function renderWallpaper(device: Device): HTMLCanvasElement {
  const { w, h, px } = DEVICES[device];
  const lw = Math.round(w / px), lh = Math.round(h / px);
  const low = document.createElement("canvas");
  low.width = lw; low.height = lh;
  const c = ctx2d(low);
  const d = makeDraw(c);
  const rnd = seeded(1225);

  // ท้องฟ้าลาเวนเดอร์ → ชมพู
  const bands = ["#fde8f3", "#ffe2ee", "#ffdbe8", "#ffd3e2", "#ffcadc", "#ffc1d6"];
  const bh = lh / bands.length;
  bands.forEach((col, i) => d.px(0, Math.floor(i * bh), col, lw, Math.ceil(bh) + 1));
  for (let i = 1; i < bands.length; i++) {
    const y = Math.floor(i * bh);
    for (let x = 0; x < lw; x += 2) { d.px(x, y, bands[i - 1]); d.px(x + 1, y + 1, bands[i - 1]); }
  }
  // ลายจุดเล็ก ๆ
  for (let y = 4; y < lh; y += 10) for (let x = (y / 10) % 2 ? 9 : 4; x < lw; x += 10) d.px(x, y, "#fff4f8");

  const cx = lw >> 1;
  const groundY = Math.round(lh * (device === "iphone" ? 0.8 : 0.77));

  // เมฆ
  cloud(d, Math.round(lw * 0.2), Math.round(groundY - 62), 1);
  cloud(d, Math.round(lw * 0.82), Math.round(groundY - 78), 1);
  if (device === "iphone") cloud(d, Math.round(lw * 0.7), Math.round(lh * 0.42), 1);

  // ดาววิบ หัวใจลอย หิมะ
  for (let i = 0; i < Math.floor(lw / 12); i++) {
    d.sparkle(Math.floor(rnd() * lw), Math.floor(lh * 0.05 + rnd() * (groundY - 40 - lh * 0.05)), rnd() < 0.5 ? WHITE : "#ffe9a8", rnd() < 0.3);
  }
  for (let i = 0; i < Math.floor(lw / 20); i++) {
    d.heart(Math.floor(rnd() * (lw - 7)), Math.floor(lh * 0.08 + rnd() * (groundY - 50 - lh * 0.08)), rnd() < 0.5 ? PINK : "#ffc2d4", false);
  }
  for (let i = 0; i < (lw * lh) / 90; i++) d.px(Math.floor(rnd() * lw), Math.floor(rnd() * lh), WHITE);

  // สายไฟประดับโค้ง ๆ
  const gy = groundY - 52;
  const lightCols = ["#ff8fab", "#ffd98a", "#8fd8b5", "#a9c8ff", "#d6b3ff"];
  for (let x = 0; x < lw; x++) {
    const t = (x - cx) / (lw / 2);
    const y = Math.round(gy + (1 - t * t) * 10);
    d.px(x, y, "#c98fa3");
    if (x % 9 === 4) {
      const col = lightCols[(x / 9 | 0) % lightCols.length];
      d.px(x - 1, y + 1, col, 3, 3); d.px(x, y + 4, col); d.px(x, y + 1, WHITE);
    }
  }

  // พื้นหิมะนุ่ม ๆ
  const hill = (x: number) => groundY + Math.round(Math.sin(x * 0.06) * 2 + Math.sin(x * 0.021 + 1) * 3);
  for (let x = 0; x < lw; x++) {
    const y = hill(x);
    d.px(x, y, "#fffafc", 1, lh - y);
    d.px(x, y, WHITE);
    for (let yy = y + 5; yy < lh; yy += 3) if ((x + yy) % 5 === 0) d.px(x, yy, "#f9dfe9");
  }

  // ต้นสนสีพาสเทลด้านข้าง + ของขวัญ + ลูกกวาด
  pineTree(d, Math.round(lw * 0.09), hill(Math.round(lw * 0.09)) + 2, 30);
  pineTree(d, Math.round(lw * 0.91), hill(Math.round(lw * 0.91)) + 2, 26);
  candyCane(d, cx - 49, groundY + 6);
  present(d, cx + 44, groundY + 7, "#a9c8ff", WHITE);
  present(d, cx - 46, groundY + 9, "#ffd98a", "#ff8fab");

  // ตัวละคร
  raccoon(d, cx - 28, groundY + 4);
  otter(d, cx + 28, groundY + 4);
  girl(d, cx, groundY + 5);
  d.heart(cx - 3, groundY - 46, "#ff6b8b");
  d.sparkle(cx - 18, groundY - 40, WHITE, true);
  d.sparkle(cx + 19, groundY - 36, "#ffe9a8", true);

  // ขยายแบบคมชัด (nearest neighbor)
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  const o = ctx2d(out);
  o.imageSmoothingEnabled = false;
  o.drawImage(low, 0, 0, w, h);
  return out;
}
