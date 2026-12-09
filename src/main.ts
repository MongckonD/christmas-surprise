/* =========================================================
   ✏️ แก้ข้อความตรงนี้ได้เลย
   ========================================================= */
type Who = "raccoon" | "otter";
type IconName = "heart" | "star" | "snow";

interface DialogueLine { who: Who; text: string }
interface Card { icon: IconName; title: string; text: string }
interface Config {
  toName: string;
  names: Record<Who, string>;
  dialogue: DialogueLine[];
  cards: Card[];
  finalMessage: string;
  question: string;
  yesLabel: string;
  yesReply: string;
  noLabel: string;
  noReply: string;
}

const CONFIG: Config = {
  toName: "พี่มุก", // ชื่อคนที่เราจะเซอร์ไพรส์
  names: { raccoon: "แรคคูน", otter: "ออตเตอร์" },
  dialogue: [
    { who: "raccoon", text: "สวัสดีครับพี่มุก! เราสองตัวเดินฝ่าหิมะมาส่งของขวัญชิ้นนี้ให้เลยนะ 🎄" },
    { who: "otter", text: "มีคนคนนึงฝากมาบอกว่า... ช่วงนี้เขาคิดถึงพี่มุกมากเลย" },
    { who: "raccoon", text: "เขาบอกว่าช่วงที่ได้คุยกับพี่มุก เป็นช่วงที่เขายิ้มบ่อยที่สุดแล้ว" },
    { who: "otter", text: "เขาเลยฝากเรื่องที่อยากบอกมาด้วย ลองเปิดดูนะ" },
  ],
  cards: [
    { icon: "heart", title: "ตอนที่ได้คุยกัน", text: "ข้อความของพี่มุกทำให้วันธรรมดากลายเป็นวันที่ดีได้เสมอ" },
    { icon: "star", title: "สิ่งที่คิดถึง", text: "คิดถึงเรื่องเล็ก ๆ ที่เราคุยกันจนดึก แล้วหัวเราะกับเรื่องไร้สาระ" },
    { icon: "snow", title: "คริสต์มาสนี้", text: "ไม่ว่าพี่มุกจะตอบว่าอะไร ขอให้พี่มุกมีความสุขมาก ๆ นะครับ" },
  ],
  finalMessage: "ขอให้คริสต์มาสนี้อบอุ่นสำหรับพี่มุกนะครับ 🤍",
  question: "กลับมาคุยกันอีกได้ไหมครับ?",
  yesLabel: "ได้สิ",
  yesReply: "ขอบคุณนะครับพี่มุก ดีใจที่สุดเลย 🤍",
  noLabel: "ขอคิดก่อนนะ",
  noReply: "ไม่เป็นไรเลยครับ รอได้เสมอ ขอให้พี่มุกมีความสุขนะ 🤍",
};

/* ---------- helpers ---------- */
function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} not found`);
  return el as T;
}
function ctx2d(cv: HTMLCanvasElement): CanvasRenderingContext2D {
  const c = cv.getContext("2d");
  if (!c) throw new Error("canvas 2d not supported");
  return c;
}

/* ---------- Pixel art ---------- */
type Sprite = string[];

const PAL: Record<string, string> = {
  k: "#2a1f36", w: "#ffffff", h: "#e0384f", e: "#1d1626", n: "#1d1626", p: "#f59ab0",
  g: "#bdb8d6", l: "#f6f2ff", d: "#77729a", // แรคคูน
  b: "#8a5a3c", c: "#f6e6cf", D: "#5a3826", // ออตเตอร์
  r: "#e63950", R: "#b8243f", y: "#ffd166", s: "#cfe3ff",
};

/** ครึ่งซ้าย 10 คอลัมน์ → สะท้อนเป็น sprite เต็ม 20 คอลัมน์ */
const mirror = (half: Sprite): Sprite =>
  half.map((row) => {
    const r = row.padEnd(10, ".").slice(0, 10);
    return r + [...r].reverse().join("");
  });

function paint(ctx: CanvasRenderingContext2D, rows: Sprite, ox = 0, oy = 0): void {
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const col = PAL[ch];
      if (col) { ctx.fillStyle = col; ctx.fillRect(ox + x, oy + y, 1, 1); }
    }),
  );
}

const RACCOON: Sprite = mirror([
  ".........w", "........kh", ".......khh", "......khhh", ".kk..khhhh",
  "kgdkwwwwww", "kgdgwwwwww", ".kgggggggg", "kggllllggg", "kgddddddgg",
  "kgddweddgl", "kgddeeddll", "kgpgddllll", "kgglllllln", ".kgllllkll",
  ".kglllllkk", "..kkgggggg", ".kggggllll",".kgggllrrl",
  "kgggddrrrr", "kgggddrrrr", "kggllllrrr", "kgllllllrr",
  "kglllllllr", ".kglllllll", ".kgggggggg", "..kddkkkkk", "..kkkk....",
]);
const RACCOON_TAIL: Sprite = ["...kk.", "..kddk", ".kgggk", ".kdddk", "kgggk.", "kdddk.", "kggk..", ".kk..."];

const OTTER: Sprite = mirror([
  ".........w", "........kh", ".......khh", "......khhh", ".....khhhh",
  "..kkwwwwww", ".kbkwwwwww", ".kbbbbbbbb", "kbbbbbbbbb", "kbbbbbbbbb",
  "kbbwebbbbb", "kbbeebbbbb", "kbpbbbcccc", "kbbcccccnn", "kbbcckcccc",
  ".kbcccckpp", "..kbcccccc", "..kbbccccc", ".kbbDDcccc", "kbbbDDcccc",
  "kbbbbccccc", "kbbbcccccc", "kbbbcccccc", ".kbbcccccc", ".kbbbccccc",
  "..kDDkbbbb", "..kDDkkkkk", "..kkk.....",
]);
const OTTER_TAIL: Sprite = ["....kk", "...kbk", "...kbk", "..kbbk", ".kbbk.", "kbbk..", "kbk...", ".k...."];

const ICONS: Record<IconName, Sprite> = {
  heart: [".kk.kk.", "krrkrrk", "krrrrrk", ".krrrk.", "..krk..", "...k..."],
  star: ["...y...", "...y...", "yyyyyyy", ".yyyyy.", "..yyy..", ".yy.yy.", "y.....y"],
  snow: ["s..s..s", ".s.s.s.", "..sss..", "sssssss", "..sss..", ".s.s.s.", "s..s..s"],
};

// กล่องของขวัญ 16 คอลัมน์ (ครึ่งละ 8)
const mirror8 = (half: Sprite): Sprite => half.map((r) => r + [...r].reverse().join(""));
const GIFT_LID: Sprite = mirror8([".kkk....", "kyyyk.kk", "kyyyykyy", ".kkyyyyy", "kkkkkkyy", "krrrrryy", "krrrrryy", "kkkkkkkk"]);
const GIFT_BOX: Sprite = mirror8([".kRRRRyy", ".kRRRRyy", ".kRRRRyy", ".kRRRRyy", ".kRRRRyy", ".kkkkkkk"]);

function drawChar(canvas: HTMLCanvasElement, body: Sprite, tail: Sprite, tx: number, ty: number): void {
  const c = ctx2d(canvas);
  c.clearRect(0, 0, canvas.width, canvas.height);
  paint(c, tail, tx, ty);
  paint(c, body);
}
function iconCanvas(name: IconName, cls?: string): HTMLCanvasElement {
  const rows = ICONS[name];
  const cv = document.createElement("canvas");
  cv.width = rows[0].length;
  cv.height = rows.length;
  if (cls) cv.className = cls;
  paint(ctx2d(cv), rows);
  return cv;
}

document.querySelectorAll<HTMLCanvasElement>("#raccoon canvas,#raccoon2 canvas")
  .forEach((cv) => drawChar(cv, RACCOON, RACCOON_TAIL, 18, 17));
document.querySelectorAll<HTMLCanvasElement>("#otter canvas,#otter2 canvas")
  .forEach((cv) => drawChar(cv, OTTER, OTTER_TAIL, 18, 19));
paint(ctx2d($<HTMLCanvasElement>("lid")), GIFT_LID);
paint(ctx2d($<HTMLCanvasElement>("box")), GIFT_BOX);
paint(ctx2d($<HTMLCanvasElement>("bigheart")), ICONS.heart);

/* ---------- ฉากหลัง pixel: ท้องฟ้า หิมะ ต้นสน ---------- */
interface Star { x: number; y: number; t: number }
interface Flake { x: number; y: number; v: number; o: number; z: number }

const bg = $<HTMLCanvasElement>("bg");
const bx = ctx2d(bg);
const P = 4;
let W = 0, H = 0, tick = 0;
let stat: HTMLCanvasElement = document.createElement("canvas");
let stars: Star[] = [];
let flakes: Flake[] = [];

function tree(s: CanvasRenderingContext2D, x: number, base: number, h: number): void {
  const tier = Math.ceil(h / 3);
  for (let r = 0; r < h; r++) {
    const w = Math.floor((r % tier) * 0.9) + 1 + Math.floor(r / tier);
    s.fillStyle = r % tier === 0 ? "#e8f0ff" : r % tier === 1 ? "#3b6e5e" : "#2d5a4f";
    s.fillRect(x - w, base - h + r, w * 2 + 1, 1);
  }
  s.fillStyle = "#5b3a2e";
  s.fillRect(x, base, 1, 2);
}

function setupBg(): void {
  W = Math.ceil(innerWidth / P);
  H = Math.ceil(innerHeight / P);
  bg.width = W; bg.height = H;
  stat = document.createElement("canvas");
  stat.width = W; stat.height = H;
  const s = ctx2d(stat);

  const bands = ["#121838", "#19214a", "#222b5c", "#2d3470", "#3b3f82", "#4d4b92", "#625898"];
  const skyH = H * 0.75, bh = skyH / bands.length;
  bands.forEach((col, i) => { s.fillStyle = col; s.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1); });
  for (let i = 1; i < bands.length; i++) { // dither ระหว่างแถบสี
    const y = Math.floor(i * bh);
    s.fillStyle = bands[i];
    for (let x = 0; x < W; x += 2) { s.fillRect(x, y - 1, 1, 1); s.fillRect(x + 1, y - 2, 1, 1); }
  }
  s.fillStyle = bands[bands.length - 1];
  s.fillRect(0, skyH, W, H);

  // พระจันทร์
  const mx = Math.floor(W * 0.82), my = Math.floor(H * 0.16);
  const mr = Math.max(6, Math.floor(Math.min(W, H) * 0.06));
  for (let dy = -mr; dy <= mr; dy++) for (let dx = -mr; dx <= mr; dx++) {
    if (dx * dx + dy * dy <= mr * mr) {
      s.fillStyle = dx + dy > mr * 0.6 ? "#e9dcb6" : "#fff4d6";
      s.fillRect(mx + dx, my + dy, 1, 1);
    }
  }
  s.fillStyle = "#e9dcb6";
  s.fillRect(mx - 2, my - 2, 2, 2); s.fillRect(mx + 2, my + 1, 1, 1);

  // เนินหิมะไกล + ต้นสน
  const far = (x: number) => Math.floor(H * 0.74 + Math.sin(x * 0.045) * 4 + Math.sin(x * 0.13) * 2);
  s.fillStyle = "#b9c4e6";
  for (let x = 0; x < W; x++) s.fillRect(x, far(x), 1, H);
  for (let x = 6; x < W; x += Math.floor(9 + ((x * 7) % 11))) tree(s, x, far(x) + 1, 10 + (x % 7));

  // เนินหิมะใกล้
  const near = (x: number) => Math.floor(H * 0.86 + Math.sin(x * 0.03 + 2) * 3 + Math.sin(x * 0.11) * 1.5);
  s.fillStyle = "#e6edff";
  for (let x = 0; x < W; x++) s.fillRect(x, near(x), 1, H);
  s.fillStyle = "#ffffff";
  for (let x = 0; x < W; x++) s.fillRect(x, near(x), 1, 1);
  for (let x = 3; x < W; x += Math.floor(24 + ((x * 13) % 19))) tree(s, x, near(x) + 2, 16 + (x % 9));

  stars = Array.from({ length: Math.floor((W * H) / 160) }, () => ({
    x: (Math.random() * W) | 0, y: (Math.random() * H * 0.6) | 0, t: Math.random() * 6,
  }));
  flakes = Array.from({ length: Math.floor(W / 2.5) }, () => ({
    x: Math.random() * W, y: Math.random() * H, v: 0.15 + Math.random() * 0.35,
    o: Math.random() * 6, z: Math.random() < 0.2 ? 2 : 1,
  }));
}

function loop(): void {
  tick++;
  bx.drawImage(stat, 0, 0);
  for (const st of stars) {
    const a = (Math.sin(tick * 0.04 + st.t) + 1) / 2;
    if (a > 0.35) { bx.fillStyle = a > 0.85 ? "#fff" : "#aab3e8"; bx.fillRect(st.x, st.y, 1, 1); }
  }
  bx.fillStyle = "#fff";
  for (const f of flakes) {
    f.y += f.v * f.z;
    f.x += Math.sin(tick * 0.02 + f.o) * 0.15;
    if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
    bx.fillRect(Math.round(f.x), Math.round(f.y), f.z, f.z);
  }
  requestAnimationFrame(loop);
}
setupBg();
loop();
addEventListener("resize", setupBg);

// ไฟประดับ
{
  const cols = ["#ff4d6d", "#ffd166", "#4fd1a5", "#6ec8ff"];
  const el = $("lights");
  const n = Math.max(8, Math.floor(innerWidth / 48));
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i");
    b.style.setProperty("--c", cols[i % 4]);
    b.style.setProperty("--d", (i % 2) * 0.6 + "s");
    el.appendChild(b);
  }
}

/* ---------- เสียง chiptune ---------- */
type Note = "C" | "D" | "E" | "F" | "G";
const NOTE: Record<Note, number> = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
const SONG: [Note, number][] = [
  ["E", 1], ["E", 1], ["E", 2], ["E", 1], ["E", 1], ["E", 2], ["E", 1], ["G", 1], ["C", 1.5], ["D", 0.5], ["E", 4],
  ["F", 1], ["F", 1], ["F", 1.5], ["F", 0.5], ["F", 1], ["E", 1], ["E", 1], ["E", 0.5], ["E", 0.5], ["E", 1],
  ["D", 1], ["D", 1], ["E", 1], ["D", 2], ["G", 2],
];

let AC: AudioContext | null = null;
let soundOn = true;
let musicTimer: number | undefined;

function tone(ac: AudioContext, f: number, t: number, d: number, vol = 0.05): void {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = "square";
  o.frequency.value = f;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d * 0.95);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + d);
}
function playSong(): void {
  if (!AC || !soundOn) return;
  const ac = AC, beat = 0.24;
  let t = ac.currentTime + 0.05;
  for (const [n, b] of SONG) { tone(ac, NOTE[n], t, b * beat * 0.9, 0.035); t += b * beat; }
  musicTimer = window.setTimeout(playSong, (t - ac.currentTime) * 1000 + 900);
}
function blip(): void {
  if (AC && soundOn) tone(AC, 880 + Math.random() * 200, AC.currentTime, 0.04, 0.02);
}
function sfx(notes: number[]): void {
  if (!AC || !soundOn) return;
  const ac = AC;
  notes.forEach((f, i) => tone(ac, f, ac.currentTime + i * 0.08, 0.12, 0.05));
}
const muteBtn = $<HTMLButtonElement>("mute");
muteBtn.onclick = () => {
  soundOn = !soundOn;
  muteBtn.textContent = soundOn ? "♪ ON" : "♪ OFF";
  clearTimeout(musicTimer);
  if (soundOn && AC) playSong();
};

/* ---------- การเปลี่ยนฉาก ---------- */
type SceneId = "s1" | "s2" | "s3" | "s4";
const go = (id: SceneId): void => {
  document.querySelectorAll(".scene").forEach((s) => s.classList.toggle("active", s.id === id));
};
$("toName").textContent = CONFIG.toName;

// ฉาก 1 → เปิดกล่อง
const gift = $("gift");
gift.onclick = () => {
  if (gift.classList.contains("open")) return;
  AC = AC ?? new AudioContext();
  gift.classList.add("open");
  sfx([523, 659, 784, 1047]);
  setTimeout(() => $("flash").classList.add("go"), 350);
  setTimeout(() => { go("s2"); startDialog(); playSong(); }, 650);
};

// ฉาก 2 → บทสนทนา
const R = $("raccoon"), O = $("otter");
const whoEl = $("who"), textEl = $("text");
let dIdx = 0, typing = false, typeTimer: number | undefined;

function stopTalking(): void { R.classList.remove("talk"); O.classList.remove("talk"); }

function startDialog(): void {
  for (const c of [R, O]) {
    c.classList.add("pop");
    setTimeout(() => { c.classList.remove("pop"); c.classList.add("bob"); }, 900);
  }
  setTimeout(showLine, 900);
}
function showLine(): void {
  const line = CONFIG.dialogue[dIdx];
  whoEl.textContent = CONFIG.names[line.who];
  whoEl.className = "who " + line.who;
  R.classList.toggle("talk", line.who === "raccoon");
  O.classList.toggle("talk", line.who === "otter");
  textEl.textContent = "";
  typing = true;
  const chars = [...line.text];
  let i = 0;
  clearInterval(typeTimer);
  typeTimer = window.setInterval(() => {
    textEl.textContent += chars[i++];
    if (i % 2) blip();
    if (i >= chars.length) { clearInterval(typeTimer); typing = false; stopTalking(); }
  }, 45);
}
$("dialog").onclick = () => {
  if (typing) {
    clearInterval(typeTimer);
    textEl.textContent = CONFIG.dialogue[dIdx].text;
    typing = false;
    stopTalking();
    return;
  }
  dIdx++;
  if (dIdx < CONFIG.dialogue.length) showLine();
  else { sfx([659, 784]); go("s3"); }
};

// ฉาก 3 → การ์ด
const cardsEl = $("cards");
const toFinal = $<HTMLButtonElement>("toFinal");
let flipped = 0;
for (const cd of CONFIG.cards) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `<div class="inner"><div class="face front"><b>?</b></div><div class="face back"></div></div>`;
  const back = card.querySelector(".back") as HTMLElement;
  back.append(iconCanvas(cd.icon));
  const h3 = document.createElement("h3"); h3.textContent = cd.title;
  const p = document.createElement("p"); p.textContent = cd.text;
  back.append(h3, p);
  card.onclick = () => {
    if (card.classList.contains("flip")) return;
    card.classList.add("flip");
    sfx([784, 988]);
    if (++flipped === CONFIG.cards.length) toFinal.classList.remove("hidden");
  };
  cardsEl.append(card);
}
toFinal.onclick = () => {
  go("s4");
  sfx([523, 659, 784, 1047, 1319]);
  burst(innerWidth / 2, innerHeight / 3, 24);
};

// ฉาก 4 → คำถาม (ทั้งสองคำตอบได้รับการเคารพ)
$("finalMsg").textContent = CONFIG.finalMessage;
const question = $("question");
question.textContent = CONFIG.question;
const yesBtn = $<HTMLButtonElement>("yesBtn");
const noBtn = $<HTMLButtonElement>("noBtn");
yesBtn.textContent = CONFIG.yesLabel;
noBtn.textContent = CONFIG.noLabel;

function answer(reply: string): void {
  const row = document.querySelector("#ask .row");
  if (row) row.innerHTML = "";
  question.textContent = reply;
}
yesBtn.onclick = () => {
  answer(CONFIG.yesReply);
  sfx([784, 988, 1175, 1568]);
  for (let i = 0; i < 4; i++) {
    setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * 0.6 + 60, 14), i * 300);
  }
};
noBtn.onclick = () => {
  answer(CONFIG.noReply);
  sfx([659, 784]);
  burst(innerWidth / 2, innerHeight / 2, 8);
};

function burst(x: number, y: number, n: number): void {
  const kinds: IconName[] = ["heart", "heart", "star", "snow"];
  for (let i = 0; i < n; i++) {
    const p = iconCanvas(kinds[i % kinds.length], "particle");
    const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 180;
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.setProperty("--tx", Math.cos(a) * d + "px");
    p.style.setProperty("--ty", Math.sin(a) * d + 60 + "px");
    p.style.setProperty("--r", Math.random() * 360 - 180 + "deg");
    document.body.append(p);
    setTimeout(() => p.remove(), 1700);
  }
}
