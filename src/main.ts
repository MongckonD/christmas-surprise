import { ctx2d, paint, paintOtter, paintRaccoon, ICONS, GIFT_BOX, GIFT_LID, type IconName } from "./sprites.js";
import { renderWallpaper, DEVICES, type Device } from "./wallpaper.js";

/* =========================================================
   ✏️ แก้ข้อความตรงนี้ได้เลย
   ========================================================= */
type Who = "raccoon" | "otter";

interface DialogueLine { who: Who; text: string }
interface Config {
  toName: string;
  names: Record<Who, string>;
  dialogue: DialogueLine[];
  letter: { to: string; paragraphs: string[]; from: string };
  music: { youtubeId: string; title: string };
}

const CONFIG: Config = {
  toName: "พี่มุก", // ชื่อคนที่เราจะเซอร์ไพรส์
  names: { raccoon: "แรคคูน", otter: "ออตเตอร์" },
  dialogue: [
    { who: "raccoon", text: "สวัสดีครับพี่มุก! เราสองตัวเดินฝ่าหิมะมาส่งของขวัญชิ้นนี้ให้เลยนะ 🎄" },
    { who: "otter", text: "มีคนคนนึงฝากมาบอกว่า... ช่วงนี้เขาคิดถึงพี่มุกมากเลย" },
    { who: "raccoon", text: "เขาบอกว่าช่วงที่ได้คุยกับพี่มุก เป็นช่วงที่เขายิ้มบ่อยที่สุดแล้ว" },
    { who: "otter", text: "เขาเลยวาดรูปพี่มุกกับพวกเรามาให้ด้วย เอาไปตั้งเป็นพื้นหลังได้นะ!" },
  ],
  letter: {
    to: "ถึง พี่มุก",
    paragraphs: [
      "ถึงตอนนี้แล้วพี่มุกยังคงไม่เปลี่ยนใจกลับมาหาเด็ก เด็กเองก็ไม่รู้ว่าจะมีวันไหนมั้ยที่เราจะได้คบกัน เด็กคงจะรอต่อไปเรื่อยๆ บางครั้งการรอของเด็กก็ยิ่งจะทำร้ายตัวของเด็กไปเรื่อยๆเช่นกัน",
      "ในตอนนี้เด็กก็คงหวังได้แต่เพียงให้พี่มุกกลับมาหาเด็กอย่างเคย หวังให้เราได้รักกันจริงๆ ได้ไปเที่ยวด้วยกันจริงๆ ดั่งที่เด็กหวังไว้",
      "เด็กไม่เคยมีความสุขเลยนับตั้งแต่วันนั้น วันที่พี่มุกเดินออกจากชีวิตของเด็ก ถึงพี่มุกจะคิดว่าใช่รึป่าวที่เดินออกมาจริงๆ แต่ความจริงคือเด็กมีแค่พี่มุก แต่พี่มุกเลือกที่จะเดินไปกับคนนั้น ซึ่งเด็กก็เข้าใจดีว่าเด็กไม่ดีพอ",
      "เด็กอยากมีความสุขอีกครั้ง เด็กอยากยิ้ม อยากมีพี่มุกในชีวิตอีกครั้งนึง หวังว่าพี่มุกจะอ่านข้อความนี้นะ เด็กคงจะรออยู่ตรงนี้ไม่ไปไหน",
    ],
    from: "เด็ก",
  },
  // เพลงจาก YouTube: เปลี่ยนได้โดยใส่ id ของวิดีโอ (ตัวอักษรหลัง v= ในลิงก์)
  music: { youtubeId: "nlR0MkrRklg", title: "Santa Tell Me" },
};

/* ---------- helpers ---------- */
function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} not found`);
  return el as T;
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

paintRaccoon(ctx2d($<HTMLCanvasElement>("raccoonCv")));
paintOtter(ctx2d($<HTMLCanvasElement>("otterCv")));
paint(ctx2d($<HTMLCanvasElement>("lid")), GIFT_LID);
paint(ctx2d($<HTMLCanvasElement>("box")), GIFT_BOX);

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
/* ---------- เพลงจาก YouTube (ถ้าโหลดไม่ได้ จะใช้เพลง 8-bit แทน) ---------- */
interface YTPlayer { playVideo(): void; mute(): void; unMute(): void }
interface YTStateEvent { data: number }
declare global {
  interface Window {
    YT?: { Player: new (el: string, opts: object) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}
let yt: YTPlayer | null = null;
let ytPlaying = false;
const tv = $("tv");
$("tvTitle").textContent = "♪ " + CONFIG.music.title;
window.onYouTubeIframeAPIReady = () => {
  if (!window.YT) return;
  yt = new window.YT.Player("ytPlayer", {
    videoId: CONFIG.music.youtubeId,
    width: "200",
    height: "113",
    playerVars: { loop: 1, playlist: CONFIG.music.youtubeId, playsinline: 1, rel: 0 },
    events: {
      onStateChange: (e: YTStateEvent) => {
        ytPlaying = e.data === 1;
        if (ytPlaying) { tv.classList.remove("ask"); tv.classList.add("mini"); }
      },
    },
  });
};
{
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.head.append(s);
}
$("tvToggle").onclick = () => tv.classList.toggle("mini");

function startMusic(): void {
  if (!yt) { playSong(); return; } // ออฟไลน์/โหลด YouTube ไม่ได้
  tv.classList.add("on");
  yt.unMute();
  yt.playVideo();
  // iPhone มักไม่ยอมให้เล่นเอง → โชว์ตัวเล่นให้แตะ ▶ เอง
  setTimeout(() => { if (!ytPlaying) tv.classList.add("ask"); }, 2500);
}

const muteBtn = $<HTMLButtonElement>("mute");
muteBtn.onclick = () => {
  soundOn = !soundOn;
  muteBtn.textContent = soundOn ? "♪ ON" : "♪ OFF";
  if (yt) { if (soundOn) yt.unMute(); else yt.mute(); return; }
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
  startMusic();
  setTimeout(() => $("flash").classList.add("go"), 350);
  setTimeout(() => { go("s2"); startDialog(); }, 650);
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
  else {
    sfx([523, 659, 784, 1047, 1319]);
    go("s3");
    burst(innerWidth / 2, innerHeight / 3, 24);
    const isIpad = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    void showWallpaper(isIpad ? "ipad" : "iphone");
  }
};

// ฉาก 3 → วอลเปเปอร์ให้ดาวน์โหลด
const wpImg = $<HTMLImageElement>("wpImg");
const wpDownload = $<HTMLAnchorElement>("wpDownload");
const wpTabs = document.querySelectorAll<HTMLButtonElement>(".wp-tabs button");
let wpUrl = "";

async function showWallpaper(device: Device): Promise<void> {
  wpTabs.forEach((b) => b.classList.toggle("on", b.dataset.device === device));
  wpImg.classList.add("loading");
  const canvas = renderWallpaper(device);
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) return;
  if (wpUrl) URL.revokeObjectURL(wpUrl);
  wpUrl = URL.createObjectURL(blob);
  wpImg.src = wpUrl;
  wpImg.className = device;
  const { w, h } = DEVICES[device];
  wpDownload.href = wpUrl;
  wpDownload.download = `christmas-wallpaper-${device}-${w}x${h}.png`;
}
wpTabs.forEach((b) => { b.onclick = () => { sfx([784]); void showWallpaper(b.dataset.device as Device); }; });
$("toLetter").onclick = () => { sfx([659, 784]); go("s4"); };

// ฉาก 4 → จดหมาย
{
  // ซองจดหมาย pixel 22x15 พร้อมตราหัวใจ
  const cv = $<HTMLCanvasElement>("envCv");
  const c = ctx2d(cv);
  const W = cv.width, H = cv.height, mid = W / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
    const flapY = Math.round((x < mid ? x : W - 1 - x) * 0.8); // เส้นทแยงของฝาซอง
    c.fillStyle = edge || y === flapY ? "#7a4b5c" : y < flapY ? "#ffd3df" : "#ffb3c6";
    c.fillRect(x, y, 1, 1);
  }
  paint(c, ICONS.heart, Math.floor(mid) - 4, 6);

  const L = CONFIG.letter;
  $("letterTo").textContent = L.to;
  $("letterFrom").textContent = L.from;
  const body = $("letterBody");
  L.paragraphs.forEach((t, i) => {
    const p = document.createElement("p");
    p.textContent = t;
    p.style.animationDelay = 0.6 + i * 0.9 + "s";
    body.append(p);
  });
  $("letterFrom").style.animationDelay = 0.6 + L.paragraphs.length * 0.9 + "s";

  const env = $("envelope");
  env.onclick = () => {
    if (env.classList.contains("open")) return;
    env.classList.add("open");
    sfx([523, 659, 784]);
    setTimeout(() => { env.classList.add("hidden"); $("paper").classList.add("show"); }, 700);
  };
}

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
