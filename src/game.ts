/* ---------- มินิเกม: ช่วยแรคคูนเก็บหัวใจ ----------
   ลากนิ้ว/เมาส์ซ้าย-ขวา (หรือปุ่มลูกศร) ให้แรคคูนรับของที่ตกลงมา
   หัวใจ = 1 แต้ม, ดาว = 2 แต้ม ครบเป้าแล้วชนะ */
import { ctx2d, paint, paintRaccoon, ICONS } from "./sprites.js";

type Kind = "heart" | "star";
interface Item { x: number; y: number; v: number; kind: Kind }
interface Spark { x: number; y: number; t: number; text: string }

export interface GameOptions {
  canvas: HTMLCanvasElement;
  scoreEl: HTMLElement;
  goal: number;
  onWin: () => void;
}

const W = 96, H = 160;
const RW = 20;            // ความกว้างตัวแรคคูน (ไม่รวมหาง)
const RY = H - 32;        // ตำแหน่งบนสุดของแรคคูน

export function setupGame(o: GameOptions): { start: () => void } {
  const cv = o.canvas;
  cv.width = W; cv.height = H;
  const c = ctx2d(cv);

  // ฉากหลังวาดครั้งเดียว
  const bg = document.createElement("canvas");
  bg.width = W; bg.height = H;
  const b = ctx2d(bg);
  const bands = ["#2a2a5e", "#363572", "#474385", "#5b5196", "#7060a3"];
  bands.forEach((col, i) => { b.fillStyle = col; b.fillRect(0, Math.floor((i * H * 0.85) / bands.length), W, H); });
  b.fillStyle = "#ffffff";
  for (let i = 0; i < 40; i++) b.fillRect((Math.random() * W) | 0, (Math.random() * H * 0.8) | 0, 1, 1);
  b.fillStyle = "#e6edff"; b.fillRect(0, H - 5, W, 5);
  b.fillStyle = "#ffffff"; b.fillRect(0, H - 5, W, 1);

  let px = W / 2 - RW / 2, target = px;
  let items: Item[] = [];
  let sparks: Spark[] = [];
  let score = 0, running = false, last = 0, spawnIn = 0;

  const toLocal = (clientX: number) => {
    const r = cv.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * W - RW / 2;
  };
  cv.addEventListener("pointerdown", (e) => { target = toLocal(e.clientX); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "mouse") target = toLocal(e.clientX); });
  addEventListener("keydown", (e) => {
    if (!running) return;
    if (e.key === "ArrowLeft") target -= 14;
    if (e.key === "ArrowRight") target += 14;
  });

  const showScore = () => { o.scoreEl.textContent = `❤ ${Math.min(score, o.goal)} / ${o.goal}`; };

  function draw(): void {
    c.drawImage(bg, 0, 0);
    for (const it of items) paint(c, ICONS[it.kind], Math.round(it.x), Math.round(it.y));
    paintRaccoon(c, Math.round(px), RY);
    for (const s of sparks) {
      c.globalAlpha = Math.max(0, 1 - s.t / 30);
      c.fillStyle = "#ffd166";
      const y = Math.round(s.y - s.t * 0.4);
      c.fillRect(s.x, y - 1, 1, 3); c.fillRect(s.x - 1, y, 3, 1);
      c.fillStyle = "#ffffff";
      c.font = "6px monospace";
      c.fillText(s.text, s.x + 3, y + 2);
      c.globalAlpha = 1;
    }
  }

  function frame(t: number): void {
    if (!running) return;
    const dt = Math.min(50, t - (last || t)) / 16.67;
    last = t;

    spawnIn -= dt * 16.67;
    if (spawnIn <= 0) {
      spawnIn = 520 + Math.random() * 380;
      items.push({
        x: 2 + Math.random() * (W - 11), y: -7,
        v: 0.55 + Math.random() * 0.45 + score * 0.03,
        kind: Math.random() < 0.2 ? "star" : "heart",
      });
    }

    target = Math.max(0, Math.min(W - RW, target));
    px += (target - px) * Math.min(1, 0.3 * dt);

    items = items.filter((it) => {
      it.y += it.v * dt;
      const cx = it.x + 3.5;
      if (it.y + 6 >= RY + 2 && it.y <= RY + 12 && cx >= px - 1 && cx <= px + RW + 1) {
        const pts = it.kind === "star" ? 2 : 1;
        score += pts;
        sparks.push({ x: Math.round(cx), y: RY, t: 0, text: "+" + pts });
        return false;
      }
      return it.y < H;
    });
    sparks = sparks.filter((s) => (s.t += dt) < 30);

    showScore();
    draw();
    if (score >= o.goal) { running = false; o.onWin(); return; }
    requestAnimationFrame(frame);
  }

  showScore();
  draw();
  return {
    start() {
      items = []; sparks = []; score = 0; last = 0; spawnIn = 300;
      running = true;
      requestAnimationFrame(frame);
    },
  };
}
