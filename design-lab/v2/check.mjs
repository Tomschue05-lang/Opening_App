// Prüft Design-Lab 2 im Headless-Chrome. Aufruf: node check.mjs [r1-a.html ...]  (ohne Dateien: alle aus versions.json plus Galerie)
//   --shots=/ordner  Screenshots je Theme und Breite   --quick  nur 1440 px, Theme hell   --click=".a,.b"  vorher klicken
// Prüfungen: Konsolenfehler, Seiten-Scrollen (1440, 1024, 390), Bewegungsbudget, Reduced Motion, Kontrast AA,
//   Tippflächen (390), Suche ⌘K findet Najdorf, Training bis zum Abschluss, falscher Zug, HUD mit ← → rundum.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname);
const { chromium } = createRequire(path.join(here, "../../frontend/package.json"))("playwright-core");
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => { const [k, ...v] = a.slice(2).split("="); return [k, v.join("=") || true]; }));
const versions = JSON.parse(fs.readFileSync(path.join(here, "versions.json"))).versions.map((v) => v.file);
const named = args.filter((a) => !a.startsWith("--")), files = named.length ? named : ["index.html", ...versions];
const BASE = "http://127.0.0.1:8000/design-lab/v2/", THEMES = opt.quick ? ["hell"] : ["hell", "dunkel", "graphit"], SIZES = opt.quick ? [[1440, 900]] : [[1440, 900], [1024, 768], [390, 844]];
if (opt.shots) fs.mkdirSync(opt.shots, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
let bad = 0;
// fertig = Schriften da, Bewegungen zu Ende, zwei Bilder gezeichnet
const settle = (p) => p.evaluate(async () => { await document.fonts.ready; const f = () => new Promise((r) => requestAnimationFrame(r)); await f(); await f(); await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => 0))); await f(); });
async function open(f, theme, [width, height], reduced = false) {
  const ctx = await b.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" }), p = await ctx.newPage(), errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push("Konsole: " + m.text())); p.on("pageerror", (e) => errs.push("Seite: " + e.message)); p.on("requestfailed", (r) => errs.push("Anfrage: " + r.url()));
  await p.addInitScript((t) => localStorage.setItem("lab2-theme", t), theme);
  await p.goto(BASE + f); await p.waitForSelector("#lab-hud"); await settle(p);
  return { p, errs, ctx };
}
// Alles, was sich bewegen könnte: Dauer, Kurve, Eigenschaft
const motion = () => { const out = new Set(), ms = (s) => parseFloat(s) * (s.endsWith("ms") ? 1 : 1000);
  for (const e of document.querySelectorAll("body *")) { const c = getComputedStyle(e), d = c.transitionDuration.split(", ").map(ms), pr = c.transitionProperty.split(", "), tf = c.transitionTimingFunction;
    d.forEach((x, i) => { if (x > 0) out.add(`${pr[i] ?? pr[0]} ${x}`); if (x > 200) out.add("ZU LANG " + e.className + " " + x); });
    for (const m of tf.matchAll(/cubic-bezier\(([^)]+)\)/g)) { const [, y1, , y2] = m[1].split(",").map(Number); if (y1 > 1 || y2 > 1 || y1 < 0 || y2 < 0) out.add("ÜBERSCHWINGEN " + e.className); }
    if (c.animationName !== "none") { out.add(`@${c.animationName} ${ms(c.animationDuration)}`); if (c.animationIterationCount === "infinite" || ms(c.animationDuration) > 200) out.add("ZU LANG/ENDLOS " + e.className); } }
  return [...out]; };
const contrast = () => { const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = (c) => { const f = c.slice(0, 3).map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }, over = (a, z) => [0, 1, 2].map((i) => a[i] * a[3] + z[i] * (1 - a[3])).concat(1), out = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const t = w.currentNode.data.trim(), e = w.currentNode.parentElement; if (!t || e.closest("svg,script,style,:disabled,.off,[inert],.sr")) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const st = []; let bg = [255, 255, 255, 1]; for (let n = e; n; n = n.parentElement) st.unshift(rgba(getComputedStyle(n).backgroundColor)); for (const c of st) bg = over(c, bg);
    const c = getComputedStyle(e), fg = over(rgba(c.color), bg), a = lum(fg), z = lum(bg), k = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), need = parseFloat(c.fontSize) >= 24 || (parseFloat(c.fontSize) >= 18.66 && c.fontWeight >= 700) ? 3 : 4.5;
    if (k < need) out.add(`${k.toFixed(2)} „${t.slice(0, 24)}“ (${e.className || e.tagName})`); }
  return [...out].slice(0, 6); };
const overflow = () => { const d = document.documentElement, o = []; if (d.scrollHeight > innerHeight + 1 || document.body.scrollHeight > innerHeight + 1) o.push("Seite scrollt senkrecht"); if (Math.max(d.scrollWidth, document.body.scrollWidth) > innerWidth + 1) o.push("Seite scrollt waagrecht"); return o; };
const taps = () => [...new Set([...document.querySelectorAll("button, a, input, select, [role=button], [tabindex='0']")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest("[inert]")).filter((e) => { const r = (e.tagName === "INPUT" && e.closest("label") || e).getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map((e) => { const r = e.getBoundingClientRect(); return `${e.className || e.id || e.tagName} „${e.textContent.trim().slice(0, 16)}“ ${Math.round(r.width)}×${Math.round(r.height)}`; }))].slice(0, 6);
// Bedienelemente der Kopfzeilen und des Panels dürfen nicht verdeckt oder abgeschnitten sein
const covered = () => [...document.querySelectorAll(".bar button, .bar .search, .bar select, .top button, .top .search, .d-act button")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest("[inert]")).filter((e) => { const r = e.getBoundingClientRect(); return [r.left + 6, r.right - 6].some((x) => { const t = document.elementFromPoint(x, r.top + r.height / 2); return !t || !(e.contains(t) || t.contains(e) && t.closest(".bar,.top,.d-act")); }); }).map((e) => "verdeckt: " + (e.textContent.trim().slice(0, 20) || e.className));
const clicks = async (p, errs) => { for (const s of String(opt.click || "").split(",").filter((x) => x && x !== "true")) { await p.click(s, { timeout: 3000 }).catch((e) => errs.push("Klick " + s + ": " + e.message.split("\n")[0])); await settle(p); } };
/** Spielt ein Training über das Eingabefeld bis zum Abschluss, vorher zweimal falsch. */
async function train(p) {
  const r = await p.evaluate(async () => { const D = await import("./shared/data.js"); const w = async (ok) => { for (let n = 0; n < 300 && !ok(); n++) await new Promise((r) => setTimeout(r, 10)); }; const btn = document.querySelector('[data-m="train"]'); if (!btn) return "kein Üben-Knopf [data-m=train]";
    btn.click(); await w(() => document.querySelector(".tr")); const tr = document.querySelector(".tr"); if (!tr) return "Üben öffnet kein Training"; const o = D.OPENINGS.find((x) => x.name === tr.querySelector("h1").textContent), me = o.side === "white" ? 0 : 1, inp = tr.querySelector("#tr-san"), form = tr.querySelector(".tr-in");
    const send = (s) => { inp.value = s; form.requestSubmit(); }; const mine = () => /Du bist dran/.test(tr.querySelector(".tr-say").textContent); await w(mine); const ch = new D.Chess(); o.line.slice(0, me).forEach((m) => ch.move(m)); const wrong = ch.moves().find((m) => m !== o.line[me]);
    send(wrong); if (!/nicht der Repertoire/.test(tr.querySelector(".tr-say").textContent)) return "falscher Zug ohne Meldung"; send(wrong); if (!tr.querySelector(".bd-ar polygon")) return "nach zwei Fehlern kein Pfeil";
    for (let i = me; i < o.line.length; i += 2) { send(o.line[i]); await w(() => mine() || tr.querySelector(".tr-res")); } const res = tr.querySelector(".tr-res"); if (!res) return "kein Abschluss"; tr.querySelector('[data-a="close"]').click(); return document.querySelector(".tr") ? "Zurück schließt nicht" : "ok " + res.textContent; });
  return r;
}
// Drei Seiten gleichzeitig in EINEM Browser: schnell, aber schonend für den Rechner (7,6 GB RAM).
const res = new Map(files.map((f) => [f, { bugs: [], info: [] }])), jobs = [];
for (const f of files) {
  const { bugs, info } = res.get(f);
  for (const size of SIZES) for (const th of THEMES) jobs.push(async () => {
    const { p, errs, ctx } = await open(f, th, size), tag = `${th} ${size[0]}: `; await clicks(p, errs);
    bugs.push(...(await p.evaluate(overflow)).map((e) => tag + e), ...(await p.evaluate(covered)).map((e) => tag + e), ...(await p.evaluate(contrast)).map((e) => tag + "Kontrast " + e));
    if (th === "hell" && size[0] === 390) bugs.push(...(await p.evaluate(taps)).map((e) => tag + "Tippfläche " + e));
    if (opt.shots) await p.screenshot({ path: `${opt.shots}/${f.replace(".html", "")}-${th}-${size[0]}.png` });
    bugs.push(...errs.map((e) => tag + e)); await ctx.close();
  });
  jobs.push(async () => {
    const { p, errs, ctx } = await open(f, "hell", [1440, 900]); await clicks(p, errs);
    const m = await p.evaluate(motion); info.push("Bewegung: " + (m.join(", ") || "keine")); bugs.push(...m.filter((x) => /^(ZU|ÜB)/.test(x)));
    if (f !== "index.html" && !opt.click) {
      await p.keyboard.press("Control+k"); const t0 = Date.now(); await p.keyboard.type("najd"); await p.keyboard.press("Enter");
      const ok = await p.waitForFunction(() => [...document.querySelectorAll(".detail h2")].some((h) => h.textContent === "Sicilian: Najdorf"), null, { timeout: 1500 }).catch(() => null);
      if (!ok) bugs.push("Suche: Strg K, najd, Enter wählt Najdorf nicht"); else info.push(`Najdorf per Suche: 6 Tasten, Oberfläche fertig nach ${Date.now() - t0} ms`);
      const r = await train(p); (r.startsWith("ok") ? info : bugs).push("Training: " + r); bugs.push(...(await p.evaluate(overflow)).map((e) => "nach Training: " + e));
    }
    bugs.push(...errs); await ctx.close();
  });
  if (!opt.quick) jobs.push(async () => { const { p, errs, ctx } = await open(f, "hell", [1440, 900], true); await clicks(p, errs); const m = await p.evaluate(motion); if (m.length) bugs.push("Reduced Motion: noch Bewegung " + m.join(", ")); bugs.push(...errs); await ctx.close(); });
}
await Promise.all([1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
for (const [f, { bugs, info }] of res) { console.log(`${bugs.length ? "FEHLER" : "ok    "} ${f}\n  ${[...new Set([...info, ...bugs])].join("\n  ")}`); if (bugs.length) bad++; }
if (!named.length) { const { p, errs, ctx } = await open("index.html", "hell", [1440, 900]); const seen = [];
  for (let i = 0; i <= versions.length; i++) { await p.keyboard.press("ArrowRight"); await p.waitForLoadState("load"); await p.waitForSelector("#lab-hud");  seen.push(p.url().split("/").pop()); }
  const want = [...versions, "index.html"]; const ok = want.every((v, i) => seen[i] === v) && !errs.length; console.log((ok ? "ok    " : "FEHLER") + " HUD mit Pfeil rechts: " + seen.join(" ")); if (!ok) bad++; await ctx.close(); }
await b.close(); process.exit(bad ? 1 : 0);
