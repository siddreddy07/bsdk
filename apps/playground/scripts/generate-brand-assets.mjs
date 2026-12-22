// Renders share cards (public/og/*.png) and app icons with a local Chrome.
// Run after editing src/config/seo.ts:  node scripts/generate-brand-assets.mjs
// Needs Node 22.18+ (TypeScript import). Set CHROME_PATH if Chrome isn't found.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { pages, SITE_URL } from "../src/config/seo.ts"

const publicDir = fileURLToPath(new URL("../public/", import.meta.url))
const chrome = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((candidate) => candidate && fs.existsSync(candidate))
if (!chrome) throw new Error("Chrome not found; set CHROME_PATH")

const work = fs.mkdtempSync(path.join(os.tmpdir(), "bsdk-assets-"))
const shoot = (html, width, height, file) => {
  const source = path.join(work, "page.html")
  fs.writeFileSync(source, html)
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    `--user-data-dir=${path.join(work, "profile")}`, `--window-size=${width},${height}`,
    "--virtual-time-budget=8000", `--screenshot=${path.join(publicDir, file)}`,
    pathToFileURL(source).href,
  ], { stdio: "ignore" })
  console.log(file, `${Math.round(fs.statSync(path.join(publicDir, file)).size / 1024)} KB`)
}

const logo = fs.readFileSync(path.join(publicDir, "logo.svg"), "utf8")

const card = ({ headline, label }) => `<!doctype html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree:wght@500;600;700&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #0b0d0c;
    color: #fff; font-family: "Bai Jamjuree", sans-serif; padding: 72px 80px;
    display: flex; flex-direction: column; justify-content: space-between; }
  .grid { position: absolute; inset: 0; background-size: 48px 48px;
    background-image: linear-gradient(#b8d96a14 1px, transparent 1px), linear-gradient(90deg, #b8d96a14 1px, transparent 1px);
    -webkit-mask-image: radial-gradient(ellipse 80% 90% at 85% 15%, #000, transparent 75%); }
  .glow { position: absolute; width: 640px; height: 640px; right: -220px; top: -300px; border-radius: 50%;
    background: radial-gradient(#b8d96a38, transparent 68%); }
  header, h1, footer { position: relative; }
  header { display: flex; align-items: center; gap: 18px; font-size: 34px; font-weight: 700; }
  header svg { width: 68px; height: 68px; }
  header span { margin-left: auto; font-size: 24px; font-weight: 600; color: #b8d96a;
    border: 1px solid #b8d96a55; border-radius: 99px; padding: 8px 22px; }
  h1 { font-size: 82px; line-height: 1.08; font-weight: 600; letter-spacing: -0.02em; max-width: 960px; text-wrap: balance; }
  footer { display: flex; align-items: center; justify-content: space-between; font-size: 24px; color: #ffffff80; }
  code { font: 500 24px Consolas, monospace; color: #ffffffd9; background: #ffffff0f;
    border: 1px solid #ffffff1f; border-radius: 12px; padding: 14px 22px; }
</style>
<div class="grid"></div><div class="glow"></div>
<header>${logo}BSDK${label === "BSDK" ? "" : `<span>${label}</span>`}</header>
<h1>${headline}</h1>
<footer><code>pnpm dlx @bsdk/cli init</code><div>${new URL(SITE_URL).host}</div></footer>`

for (const page of pages.filter((item) => item.headline)) {
  shoot(card(page), 1200, 630, `og/${page.card}.png`)
}

// Chrome enforces a minimum window size, so draw each icon at a fixed size and
// scale the SVG itself for the ones smaller than that.
const icon = (size) => {
  const source = fs.readFileSync(path.join(publicDir, "favicon.svg"), "utf8")
    .replace(/<rect width="24" height="24" rx="5"/, '<rect width="24" height="24"')
  return source.replace("<svg ", `<svg width="${size}" height="${size}" `)
}
for (const [file, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  const data = Buffer.from(icon(size)).toString("base64")
  shoot(`<!doctype html><body style="margin:0"><canvas></canvas><script></script>
<img src="data:image/svg+xml;base64,${data}" style="display:block;position:absolute;left:0;top:0">`, size, size, file)
}

fs.rmSync(work, { recursive: true, force: true, maxRetries: 5 })
