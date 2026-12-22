/* Design-Lab 2, HUD (Kopie des Ansatzes aus ../../shared/hud.js, ruhig, mit neuen Themes). Klassisches Skript im <head>.
   Tasten: ← → T R Esc gehören dem HUD. Esc schließt den Roast, sonst geht das Ereignis "labescape" an die Seite. */
(function () {
  var THEMES = [["hell", "App hell"], ["dunkel", "App dunkel"], ["graphit", "Graphit und Blau"]], KEY = "lab2-theme", root = document.documentElement;
  var saved; try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (!THEMES.some(function (t) { return t[0] === saved; })) saved = matchMedia("(prefers-color-scheme: dark)").matches ? "dunkel" : "hell";
  root.setAttribute("data-theme", saved);
  function setTheme(t) {
    root.setAttribute("data-theme", t); try { localStorage.setItem(KEY, t); } catch (e) {}
    document.querySelectorAll("#lab-hud [data-t]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.t === t); });
    dispatchEvent(new CustomEvent("labtheme", { detail: t }));
  }
  function cycle() { var k = THEMES.findIndex(function (t) { return t[0] === root.getAttribute("data-theme"); }); setTheme(THEMES[(k + 1) % THEMES.length][0]); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function build(list, roasts) {
    var here = location.pathname.split("/").pop() || "index.html";
    var pages = [{ file: "index.html", id: "index", title: "Alle Versionen" }].concat(list), n = pages.length;
    var i = Math.max(0, pages.findIndex(function (p) { return p.file === here; })), cur = pages[i], idx = cur.id === "index";
    var kind = cur.kind === "core" ? "Kern" : "Alternative";
    var hud = document.createElement("nav"); hud.id = "lab-hud"; hud.setAttribute("aria-label", "Design-Lab");
    hud.innerHTML = '<button data-go="-1" aria-label="Vorherige Version" title="Vorherige Version (Pfeil links)">←</button><button data-go="1" aria-label="Nächste Version" title="Nächste Version (Pfeil rechts)">→</button>' +
      '<span class="t"><b>' + esc(cur.title) + "</b>" + (idx ? "" : '<span class="opt">' + kind + ", Runde " + cur.round + "</span><span>" + i + "/" + (n - 1) + "</span>") + '</span><span class="sep"></span>' +
      THEMES.map(function (t) { return '<button class="th" data-t="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '<button class="short" id="lab-th">Theme</button><span class="sep"></span>' +
      (idx ? "" : '<button id="lab-rb" aria-expanded="false" title="Kritik (R)">Opus-Roast</button><button id="lab-home" class="opt">Alle Versionen</button>');
    document.body.append(hud);
    var box = document.createElement("div"); box.id = "lab-roast"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Opus-Roast"); box.tabIndex = -1; document.body.append(box);
    var R = roasts["r" + cur.round], v = R && R.versions && R.versions[cur.id];
    box.innerHTML = "<h2>" + esc(cur.title) + (v ? ", Note " + esc(v.score) + " von 10" : "") + "</h2>" + (!v ? "<p>Für diese Version liegt noch keine Kritik vor.</p>" :
      "<p>" + esc(v.roast) + "</p><table>" + [["Finden", v.find], ["Streichen", v.cut], ["Vertrauen", v.trust], ["100 Openings", v.scale]].map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>" +
      "<h3>Bewegung</h3><table>" + v.motion.map(function (m) { return "<tr><td>" + esc(m[0]) + "</td><td>" + esc(m[1]) + "</td><td>" + esc(m[2]) + "</td></tr>"; }).join("") + "</table>" +
      "<h3>Runde " + cur.round + "</h3><p>" + esc(R.summary) + "</p><h3>Für die nächste Runde</h3><ul>" + R.carry.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>");
    function roast(on) { if (idx) return; box.classList.toggle("open", on); document.getElementById("lab-rb").setAttribute("aria-expanded", on); }
    function go(d) { location.href = pages[(i + d + n) % n].file; }
    hud.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; if (b.dataset.go) go(+b.dataset.go); else if (b.dataset.t) setTheme(b.dataset.t); else if (b.id === "lab-th") cycle(); else if (b.id === "lab-home") location.href = "index.html"; else roast(!box.classList.contains("open")); });
    setTheme(root.getAttribute("data-theme"));
    addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") { if (box.classList.contains("open")) roast(false); else dispatchEvent(new CustomEvent("labescape")); return; }
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "t" || e.key === "T") cycle(); else if (e.key === "r" || e.key === "R") roast(!box.classList.contains("open"));
    });
  }
  function get(f, d) { return fetch(f, { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return d; }); }
  function start() { Promise.all([get("versions.json", { versions: [] }), get("roasts.json", {})]).then(function (r) { build(r[0].versions, r[1]); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
