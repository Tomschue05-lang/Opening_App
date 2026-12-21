// Prüft Versionen im Headless-Chrome: Konsolenfehler, Seitenfehler, Screenshot.
// Aufruf:  node check.mjs r1-a.html [weitere.html ...]  [--theme=paper] [--shots=/pfad/ordner] [--click=".sel"] [--wait=1500]
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire("/home/segudy/dev/Opening_App/frontend/package.json");
const { chromium } = require("playwright-core");
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const files = args.filter((a) => !a.startsWith("--"));
const shots = opt.shots || "/tmp/claude-1000/s/424418621203/scratchpad/shots";
fs.mkdirSync(shots, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
let bad = 0;
for (const f of files) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  p.on("requestfailed", (r) => errs.push("requestfailed: " + r.url()));
  await p.addInitScript((t) => localStorage.setItem("lab-theme", t), opt.theme || "neon");
  await p.goto("http://127.0.0.1:8000/design-lab/" + f);
  await p.waitForTimeout(+(opt.wait || 1500));
  for (const sel of (opt.click || "").split(",").filter(Boolean)) { await p.click(sel, { force: true, timeout: 5000 }).catch((e) => errs.push("click " + sel + ": " + e.message.split("\n")[0])); await p.waitForTimeout(1600); }
  const name = f.replace(".html", "") + (opt.theme ? "-" + opt.theme : "") + (opt.click ? "-click" : "") + ".png";
  await p.screenshot({ path: shots + "/" + name });
  console.log(errs.length ? "FEHLER " : "ok     ", f, errs.length ? "\n  " + [...new Set(errs)].join("\n  ") : "", "->", shots + "/" + name);
  if (errs.length) bad++;
  await p.close();
}
await b.close();
process.exit(bad ? 1 : 0);
