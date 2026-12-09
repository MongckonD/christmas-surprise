// คอมไพล์ TypeScript แล้วติดเลขเวอร์ชันให้ไฟล์ .js
// เพื่อให้เบราว์เซอร์โหลดไฟล์ใหม่ทุกครั้งที่ deploy (ไม่ใช้ของเก่าในแคช)
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

execSync("npx tsc", { stdio: "inherit" });

const v = Date.now().toString(36);
const tag = (s) => s.replace(/(["']\.\/[\w-]+\.js)(["'])/g, `$1?v=${v}$2`);

for (const f of readdirSync("dist").filter((f) => f.endsWith(".js"))) {
  writeFileSync(`dist/${f}`, tag(readFileSync(`dist/${f}`, "utf8")));
}
writeFileSync("dist/index.html", readFileSync("index.html", "utf8").replace('src="main.js"', `src="./main.js?v=${v}"`));
console.log(`built version ${v}`);
