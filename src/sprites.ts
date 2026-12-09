/* ---------- Pixel art: สี, sprite และฟังก์ชันวาด ---------- */
export type Sprite = string[];
export type IconName = "heart" | "star" | "snow";

export const PAL: Record<string, string> = {
  k: "#2a1f36", w: "#ffffff", h: "#e0384f", e: "#1d1626", n: "#1d1626", p: "#f59ab0",
  g: "#bdb8d6", l: "#f6f2ff", d: "#77729a", // แรคคูน
  b: "#8a5a3c", c: "#f6e6cf", D: "#5a3826", // ออตเตอร์
  H: "#5b3a32", S: "#ffdccb", B: "#6b3f2f", // ผู้หญิง (ผม, ผิว, รองเท้า)
  r: "#e63950", R: "#b8243f", y: "#ffd166", s: "#cfe3ff",
};

export function ctx2d(cv: HTMLCanvasElement): CanvasRenderingContext2D {
  const c = cv.getContext("2d");
  if (!c) throw new Error("canvas 2d not supported");
  return c;
}

/** ครึ่งซ้าย 10 คอลัมน์ → สะท้อนเป็น sprite เต็ม 20 คอลัมน์ */
export const mirror = (half: Sprite): Sprite =>
  half.map((row) => {
    const r = row.padEnd(10, ".").slice(0, 10);
    return r + [...r].reverse().join("");
  });
const mirror8 = (half: Sprite): Sprite => half.map((r) => r + [...r].reverse().join(""));

export function paint(ctx: CanvasRenderingContext2D, rows: Sprite, ox = 0, oy = 0, pal: Record<string, string> = PAL): void {
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const col = pal[ch];
      if (col) { ctx.fillStyle = col; ctx.fillRect(ox + x, oy + y, 1, 1); }
    }),
  );
}

export const RACCOON: Sprite = mirror([
  ".........w", "........kh", ".......khh", "......khhh", ".kk..khhhh",
  "kgdkwwwwww", "kgdgwwwwww", ".kgggggggg", "kggllllggg", "kgddddddgg",
  "kgddweddgl", "kgddeeddll", "kgpgddllll", "kgglllllln", ".kgllllkll",
  ".kglllllkk", "..kkgggggg", ".kggggllll", ".kgggllrrl",
  "kgggddrrrr", "kgggddrrrr", "kggllllrrr", "kgllllllrr",
  "kglllllllr", ".kglllllll", ".kgggggggg", "..kddkkkkk", "..kkkk....",
]);
export const RACCOON_TAIL: Sprite = ["...kk.", "..kddk", ".kgggk", ".kdddk", "kgggk.", "kdddk.", "kggk..", ".kk..."];

export const OTTER: Sprite = mirror([
  ".........w", "........kh", ".......khh", "......khhh", ".....khhhh",
  "..kkwwwwww", ".kbkwwwwww", ".kbbbbbbbb", "kbbbbbbbbb", "kbbbbbbbbb",
  "kbbwebbbbb", "kbbeebbbbb", "kbpbbbcccc", "kbbcccccnn", "kbbcckcccc",
  ".kbcccckpp", "..kbcccccc", "..kbbccccc", ".kbbDDcccc", "kbbbDDcccc",
  "kbbbbccccc", "kbbbcccccc", "kbbbcccccc", ".kbbcccccc", ".kbbbccccc",
  "..kDDkbbbb", "..kDDkkkkk", "..kkk.....",
]);
export const OTTER_TAIL: Sprite = ["....kk", "...kbk", "...kbk", "..kbbk", ".kbbk.", "kbbk..", "kbk...", ".k...."];

/** ผู้หญิงผมยาว ใส่หมวกซานต้า เสื้อไหมพรมแดง (20x31) */
export const GIRL: Sprite = mirror([
  ".........w", "........kh", ".......khh", "......khhh", "....kkhhhh",
  "..kkwwwwww", ".kHwwwwwww", "kHHHHHHHHH", "kHHHHHHHHH", "kHHHHSHHHS",
  "kHHSSSSSSS", "kHSSSSSSSS", "kHSSweSSSS", "kHSSeeSSSS", "kHSpSSSSSS",
  "kHSSSSSSSk", "kHHSSSSSSS", "kHHHkSSSSS", "kHHHkwwwww", "kHHkrrrrrr",
  "kHHkrrrrrr", "kHHkrrrrwr", "kHkSrrrrrr", ".kkwwwwwww", "..kRRRRRRR",
  "..kRRRRRRR", ".kRRRRRRRR", ".kkkkkkkkk", "...kSSk...", "...kBBk...",
  "...kkkk...",
]);

export const ICONS: Record<IconName, Sprite> = {
  heart: [".kk.kk.", "krrkrrk", "krrrrrk", ".krrrk.", "..krk..", "...k..."],
  star: ["...y...", "...y...", "yyyyyyy", ".yyyyy.", "..yyy..", ".yy.yy.", "y.....y"],
  snow: ["s..s..s", ".s.s.s.", "..sss..", "sssssss", "..sss..", ".s.s.s.", "s..s..s"],
};

// กล่องของขวัญ 16 คอลัมน์
export const GIFT_LID: Sprite = mirror8([".kkk....", "kyyyk.kk", "kyyyykyy", ".kkyyyyy", "kkkkkkyy", "krrrrryy", "krrrrryy", "kkkkkkkk"]);
export const GIFT_BOX: Sprite = mirror8([".kRRRRyy", ".kRRRRyy", ".kRRRRyy", ".kRRRRyy", ".kRRRRyy", ".kkkkkkk"]);

/** วาดแรคคูน/ออตเตอร์พร้อมหาง ลงบน ctx ที่ตำแหน่ง (x,y) */
export function paintRaccoon(c: CanvasRenderingContext2D, x = 0, y = 0): void {
  paint(c, RACCOON_TAIL, x + 18, y + 17); paint(c, RACCOON, x, y);
}
export function paintOtter(c: CanvasRenderingContext2D, x = 0, y = 0): void {
  paint(c, OTTER_TAIL, x + 18, y + 19); paint(c, OTTER, x, y);
}
