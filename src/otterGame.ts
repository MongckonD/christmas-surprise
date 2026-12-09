/* ---------- มินิเกมของออตเตอร์: ไถลหิมะ ----------
   ออตเตอร์ไถลไปเองอัตโนมัติ แตะจอ (หรือ spacebar) เพื่อกระโดด
   หลบตุ๊กตาหิมะ/ก้อนน้ำแข็ง แล้วเก็บปลา ชนแล้วแค่สะดุดแป๊บนึง ไม่มีแพ้ */
import { ctx2d, paint, paintOtter, PAL, type Sprite } from "./sprites.js";

interface Thing { x: number; y: number; w: number; h: number; kind: "snowman" | "ice" | "fish" }
interface Pop { x: number; y: number; t: number }

export interface OtterGameOptions {
  canvas: HTMLCanvasElement;
  scoreEl: HTMLElement;
  goal: number;
  onWin: () => void;
}

const W = 160, H = 96;
const GROUND = H - 14;          // ระดับพื้นหิมะ
const OX = 16;                  // ตำแหน่ง x ของออตเตอร์
const OH = 28;                  // ความสูง sprite ออตเตอร์

const SNOWMAN: Sprite = [
  "..kkk..", ".kwwwk.", ".kekek.", ".kwwwk.", "..kkk..",
  ".kwwwk.", "kwwrwwk", "kwwwwwk", "kwwrwwk", ".kwwwk.", "..kkk..",
];
const ICE: Sprite = ["kkkkkkkkk", "kswssssk.", "ksswsssk.", "kssssssk.", "kkkkkkkk."].map((r) => r.padEnd(9, "."));
const FISH: Sprite = ["..kkkk.kk", ".kffffkfk", "kfefffffk", ".kffffkfk", "..kkkk.kk"];
const FISH_PAL = { ...PAL, f: "#ff9a5a" };

export function setupOtterGame(o: OtterGameOptions): { start: () => void } {
  const cv = o.canvas;
  cv.width = W; cv.height = H;
  const c = ctx2d(cv);

  // ฉากหลัง (ฟ้า + เนินไกล) วาดครั้งเดียว
  const bg = document.createElement("canvas");
  bg.width = W; bg.height = H;
  const b = ctx2d(bg);
  ["#ffd9e6", "#ffcadc", "#f7bcd6", "#e9b3d6"].forEach((col, i) => { b.fillStyle = col; b.fillRect(0, i * 16, W, H); });
  b.fillStyle = "#fff6d8";
  for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) if (dx * dx + dy * dy <= 36) b.fillRect(130 + dx, 16 + dy, 1, 1);
  b.fillStyle = "#f4eaf7";
  for (let x = 0; x < W; x++) b.fillRect(x, GROUND - 10 + Math.round(Math.sin(x * 0.07) * 3), 1, H);

  let y = 0, vy = 0, onGround = true;
  let things: Thing[] = [];
  let pops: Pop[] = [];
  let score = 0, running = false, last = 0, frameNo = 0;
  let nextObstacle = 0, nextFish = 0, stun = 0, scroll = 0;

  const jump = () => { if (running && onGround && stun <= 0) { vy = -3.4; onGround = false; } };
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
  addEventListener("keydown", (e) => { if (e.code === "Space" || e.key === "ArrowUp") { if (running) e.preventDefault(); jump(); } });

  const showScore = () => { o.scoreEl.textContent = `🐟 ${Math.min(score, o.goal)} / ${o.goal}`; };

  function draw(): void {
    c.drawImage(bg, 0, 0);
    // พื้นหิมะเลื่อนได้
    c.fillStyle = "#ffffff"; c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = "#f3d9e4";
    for (let x = -((scroll | 0) % 12); x < W; x += 12) c.fillRect(x, GROUND + 5, 4, 1);
    for (let x = -((scroll * 1.5 | 0) % 20); x < W; x += 20) c.fillRect(x + 7, GROUND + 10, 3, 1);

    for (const t of things) {
      if (t.kind === "snowman") paint(c, SNOWMAN, Math.round(t.x), Math.round(t.y));
      else if (t.kind === "ice") paint(c, ICE, Math.round(t.x), Math.round(t.y));
      else paint(c, FISH, Math.round(t.x), Math.round(t.y), FISH_PAL);
    }
    // ออตเตอร์ (กระพริบตอนสะดุด, เด้งเบา ๆ ตอนไถล)
    if (!(stun > 0 && (frameNo >> 2) % 2)) {
      const bob = onGround && (frameNo >> 3) % 2 ? 1 : 0;
      paintOtter(c, OX, Math.round(GROUND - OH + y) - bob);
    }
    for (const p of pops) {
      c.globalAlpha = Math.max(0, 1 - p.t / 28);
      c.fillStyle = "#ff6b8b";
      const py = Math.round(p.y - p.t * 0.5);
      c.fillRect(p.x - 1, py, 1, 1); c.fillRect(p.x + 1, py, 1, 1); c.fillRect(p.x - 1, py + 1, 3, 1); c.fillRect(p.x, py + 2, 1, 1);
      c.globalAlpha = 1;
    }
  }

  function frame(t: number): void {
    if (!running) return;
    const dt = Math.min(50, t - (last || t)) / 16.67;
    last = t;
    frameNo++;

    const speed = (stun > 0 ? 0.6 : 1.4 + score * 0.05) * dt;
    scroll += speed;
    if (stun > 0) stun -= dt;

    // ฟิสิกส์การกระโดด
    if (!onGround) {
      vy += 0.17 * dt;
      y += vy * dt;
      if (y >= 0) { y = 0; vy = 0; onGround = true; }
    }

    // สร้างสิ่งกีดขวางกับปลา
    nextObstacle -= speed;
    if (nextObstacle <= 0) {
      const snow = Math.random() < 0.5;
      things.push(snow
        ? { x: W + 2, y: GROUND - 11, w: 7, h: 11, kind: "snowman" }
        : { x: W + 2, y: GROUND - 5, w: 9, h: 5, kind: "ice" });
      nextObstacle = 70 + Math.random() * 70;
      nextFish = Math.max(nextFish, 22);
    }
    nextFish -= speed;
    if (nextFish <= 0) {
      const high = Math.random() < 0.5;
      things.push({ x: W + 2, y: high ? GROUND - 32 : GROUND - 8, w: 9, h: 5, kind: "fish" });
      nextFish = 45 + Math.random() * 55;
    }

    // ชน / เก็บ (กล่องชนของออตเตอร์เล็กกว่าภาพนิดหน่อย ให้เล่นง่าย)
    const top = GROUND - OH + y;
    const box = { l: OX + 4, r: OX + 18, t: top + 6, b: top + OH - 1 };
    things = things.filter((th) => {
      th.x -= speed;
      const hit = th.x < box.r && th.x + th.w > box.l && th.y < box.b && th.y + th.h > box.t;
      if (hit && th.kind === "fish") {
        score++;
        pops.push({ x: Math.round(th.x + 4), y: Math.round(th.y), t: 0 });
        return false;
      }
      if (hit && stun <= 0) stun = 45;
      return th.x + th.w > -2;
    });
    pops = pops.filter((p) => (p.t += dt) < 28);

    showScore();
    draw();
    if (score >= o.goal) { running = false; o.onWin(); return; }
    requestAnimationFrame(frame);
  }

  showScore();
  draw();
  return {
    start() {
      things = []; pops = []; score = 0; last = 0; y = 0; vy = 0; onGround = true; stun = 0;
      nextObstacle = 60; nextFish = 30;
      running = true;
      requestAnimationFrame(frame);
    },
  };
}
