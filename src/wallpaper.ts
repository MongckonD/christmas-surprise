/* ---------- วอลเปเปอร์ pixel art พื้นชมพูพาสเทล ---------- */
import { ctx2d, paint, paintOtter, paintRaccoon, GIRL, ICONS, GIFT_BOX, GIFT_LID } from "./sprites.js";

export type Device = "iphone" | "ipad";
interface DeviceSpec { w: number; h: number; px: number; label: string }

/** iPhone: ขนาดจอ Pro Max (รุ่นเล็กกว่าจะย่อให้อัตโนมัติ)
 *  iPad: จัตุรัส เพื่อให้หมุนจอแนวตั้ง/แนวนอนแล้วตัวละครยังอยู่กลางจอ */
export const DEVICES: Record<Device, DeviceSpec> = {
  iphone: { w: 1290, h: 2796, px: 9, label: "iPhone" },
  ipad: { w: 2732, h: 2732, px: 16, label: "iPad" },
};

const PINK_PAL: Record<string, string> = { r: "#ff8fab", k: "#ff8fab", y: "#ffffff", s: "#ffffff" };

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

function xmasTree(c: CanvasRenderingContext2D, cx: number, base: number, h: number, rnd: () => number): void {
  const tiers = 4, tierH = Math.floor(h / tiers);
  const orn = ["#ff6b8b", "#ffd166", "#8ecbff", "#ffffff"];
  for (let t = 0; t < tiers; t++) {
    const top = base - h + t * tierH + 4;
    for (let r = 0; r < tierH + 3; r++) {
      const w = Math.floor(r * 0.9) + 1 + t * 2;
      c.fillStyle = r === 0 ? "#ffffff" : r === 1 ? "#e9fff4" : r % 4 === 2 ? "#7cc8a6" : "#62b391";
      c.fillRect(cx - w, top + r, w * 2 + 1, 1);
      if (r > 2 && rnd() < 0.45) { // ไฟ/ลูกบอลประดับ
        c.fillStyle = orn[Math.floor(rnd() * orn.length)];
        c.fillRect(cx - w + 1 + Math.floor(rnd() * (w * 2 - 1)), top + r, 1, 1);
      }
    }
  }
  c.fillStyle = "#a06a52"; c.fillRect(cx - 2, base, 5, 3);
  paint(c, ICONS.star, cx - 3, base - h - 3);
}

export async function renderWallpaper(device: Device, name: string): Promise<HTMLCanvasElement> {
  const { w, h, px } = DEVICES[device];
  const lw = Math.round(w / px), lh = Math.round(h / px);
  const low = document.createElement("canvas");
  low.width = lw; low.height = lh;
  const c = ctx2d(low);
  const rnd = seeded(1225);

  // พื้นหลังชมพูไล่สีเป็นแถบ + dither
  const bands = ["#fff0f5", "#ffe6ee", "#ffdce8", "#ffd2e1", "#ffc8da", "#ffbfd4"];
  const bh = lh / bands.length;
  bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, Math.floor(i * bh), lw, Math.ceil(bh) + 1); });
  for (let i = 1; i < bands.length; i++) {
    const y = Math.floor(i * bh);
    c.fillStyle = bands[i - 1];
    for (let x = 0; x < lw; x += 2) { c.fillRect(x, y, 1, 1); c.fillRect(x + 1, y + 1, 1, 1); }
  }

  // หิมะ ดาววิบ และหัวใจลอย
  for (let i = 0; i < (lw * lh) / 110; i++) {
    c.fillStyle = rnd() < 0.7 ? "#ffffff" : "#fff7fb";
    const z = rnd() < 0.15 ? 2 : 1;
    c.fillRect(Math.floor(rnd() * lw), Math.floor(rnd() * lh), z, z);
  }
  for (let i = 0; i < Math.floor(lw / 18); i++) {
    const x = Math.floor(rnd() * lw), y = Math.floor(rnd() * lh * 0.75);
    c.fillStyle = "#ffffff";
    c.fillRect(x, y - 2, 1, 5); c.fillRect(x - 2, y, 5, 1);
  }
  for (let i = 0; i < Math.floor(lw / 22); i++) {
    paint(c, ICONS.heart, Math.floor(rnd() * (lw - 7)), Math.floor(lh * 0.08 + rnd() * lh * 0.6), PINK_PAL);
  }

  // พื้นหิมะ
  const cx = lw >> 1;
  const groundY = Math.round(lh * (device === "iphone" ? 0.8 : 0.78));
  const hill = (x: number) => groundY + Math.round(Math.sin(x * 0.05) * 2 + Math.sin(x * 0.017 + 1) * 3);
  for (let x = 0; x < lw; x++) {
    const y = hill(x);
    c.fillStyle = "#fff8fb"; c.fillRect(x, y, 1, lh - y);
    c.fillStyle = "#ffffff"; c.fillRect(x, y, 1, 1);
    c.fillStyle = "#f7dbe6";
    for (let yy = y + 6; yy < lh; yy += 3) if ((x + yy) % 4 === 0) c.fillRect(x, yy, 1, 1);
  }

  // ต้นคริสต์มาสด้านหลัง + ตัวละคร + ของขวัญ
  xmasTree(c, cx, groundY + 1, 66, rnd);
  const feet = groundY + 2;
  paintRaccoon(c, cx - 31, feet - 28);
  paint(c, GIRL, cx - 10, feet - 31);
  paintOtter(c, cx + 11, feet - 28);
  paint(c, GIFT_LID, cx - 50, feet - 14); paint(c, GIFT_BOX, cx - 50, feet - 6);
  paint(c, GIFT_LID, cx + 37, feet - 14); paint(c, GIFT_BOX, cx + 37, feet - 6);
  paint(c, ICONS.heart, cx - 16, feet - 40);
  paint(c, ICONS.heart, cx + 11, feet - 44);

  // ขยายแบบคมชัด (nearest neighbor)
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  const o = ctx2d(out);
  o.imageSmoothingEnabled = false;
  o.drawImage(low, 0, 0, w, h);

  // ข้อความ
  const titleSize = Math.round(Math.min(w, h * 0.6) * 0.055);
  const nameSize = Math.round(titleSize * 1.15);
  await Promise.all([
    document.fonts.load(`${titleSize}px "Press Start 2P"`),
    document.fonts.load(`700 ${nameSize}px Mali`),
  ]);
  const textY = (groundY - 66 - 12) * px;
  o.textAlign = "center";
  const shadowed = (text: string, font: string, y: number, fill: string) => {
    o.font = font;
    const d = Math.max(4, Math.round(px * 0.8));
    o.fillStyle = "#ffffff"; o.fillText(text, w / 2 + d, y + d);
    o.fillStyle = fill; o.fillText(text, w / 2, y);
  };
  shadowed("MERRY CHRISTMAS", `${titleSize}px "Press Start 2P"`, textY - nameSize * 1.6, "#e35d82");
  shadowed(`♡ ${name} ♡`, `700 ${nameSize}px Mali, sans-serif`, textY, "#c2456a");
  return out;
}
