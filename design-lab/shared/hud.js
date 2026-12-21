/* Design-Lab HUD. Klassisches Skript im <head> (CSP erlaubt keine Inline-Skripte).
   Setzt das Theme sofort, baut danach das HUD: ← / → zwischen Versionen, Theme-Schalter, Titel, Tag, Runde, Roast.
   Tasten gehören dem HUD: ArrowLeft, ArrowRight, T (Theme), R (Roast). Versionen dürfen sie NICHT belegen. */
(function () {
  var THEMES = [["neon", "Neon"], ["paper", "Paper"], ["obsidian", "Obsidian"]];
  var KEY = "lab-theme";
  var root = document.documentElement;
  function setTheme(t) {
    root.setAttribute("data-theme", t);
    try { localStorage.setItem(KEY, t); } catch (e) {}
    document.querySelectorAll("#lab-hud .th").forEach(function (b) { b.classList.toggle("on", b.dataset.t === t); });
    window.dispatchEvent(new CustomEvent("labtheme", { detail: t }));
  }
  var saved = "neon";
  try { saved = localStorage.getItem(KEY) || "neon"; } catch (e) {}
  if (!THEMES.some(function (t) { return t[0] === saved; })) saved = "neon";
  root.setAttribute("data-theme", saved);

  var here = location.pathname.split("/").pop() || "index.html";
  if (here === "") here = "index.html";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }

  function build(list, roasts) {
    var pages = [{ file: "index.html", id: "index", title: "Galerie (Übersicht)", kind: "core", round: 0 }].concat(list);
    var i = pages.findIndex(function (p) { return p.file === here; });
    if (i < 0) i = 0;
    var cur = pages[i];
    var prev = pages[(i - 1 + pages.length) % pages.length];
    var next = pages[(i + 1) % pages.length];

    var hud = document.createElement("div");
    hud.id = "lab-hud";
    hud.setAttribute("role", "navigation");
    hud.setAttribute("aria-label", "Design-Lab");
    hud.innerHTML =
      '<button id="lab-prev" title="Vorherige Version (←)" aria-label="Vorherige Version">←</button>' +
      '<div class="t"><b>' + esc(cur.title) + (cur.id === "index" ? "" : '<span class="tag ' + (cur.kind === "core" ? "core" : "wild") + '">' + (cur.kind === "core" ? "KERN" : "WILDCARD") + "</span>") + "</b>" +
      "<span>" + (cur.id === "index" ? pages.length - 1 + " Versionen" : "Runde " + cur.round + " · " + (i) + "/" + (pages.length - 1)) + "</span></div>" +
      '<button id="lab-next" title="Nächste Version (→)" aria-label="Nächste Version">→</button>' +
      '<span class="sep"></span>' +
      THEMES.map(function (t) { return '<button class="th hide-s" data-t="' + t[0] + '" title="Theme ' + t[1] + ' (T)">' + t[1] + "</button>"; }).join("") +
      '<span class="sep"></span>' +
      '<button id="lab-roast-btn" title="Opus-Roast (R)">Opus-Roast</button>' +
      '<button id="lab-home" title="Galerie" aria-label="Galerie">▦</button>';
    document.body.appendChild(hud);

    var box = document.createElement("div");
    box.id = "lab-roast";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Opus-Roast");
    document.body.appendChild(box);

    function renderRoast() {
      var r = roasts && roasts["r" + cur.round];
      var h = "";
      if (cur.id === "index") {
        h = "<h4>Opus-Roast</h4><p>Wähle eine Version. Der Roast zeigt die Kritik der jeweiligen Runde.</p>";
      } else if (!r) {
        h = "<h4>Opus-Roast · Runde " + cur.round + "</h4><p>Für diese Runde liegt noch kein Roast vor.</p>";
      } else {
        h = "<h4>Opus-Roast · Runde " + cur.round + "</h4>";
        var mine = r.versions && r.versions[cur.id];
        if (mine) {
          h += "<h5>" + esc(cur.title) + " · Note " + esc(mine.score) + "/10</h5><p>" + esc(mine.roast) + "</p>";
          if (mine.wow !== undefined) h += "<p><b>WOW?</b> " + esc(mine.wow) + "<br><b>50+ Openings?</b> " + esc(mine.scale) + "<br><b>Animation?</b> " + esc(mine.motion) + "</p>";
        }
        if (r.summary) h += "<h5>Runde gesamt</h5><p>" + esc(r.summary) + "</p>";
        if (r.carry && r.carry.length) h += "<h5>Nehmen wir mit in Runde " + (cur.round + 1) + "</h5><ul>" + r.carry.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>";
      }
      box.innerHTML = h;
    }
    function toggleRoast(force) {
      var open = force === undefined ? !box.classList.contains("open") : force;
      if (open) renderRoast();
      box.classList.toggle("open", open);
      hud.classList.toggle("open", open);
    }
    function go(p) { location.href = p.file; }

    document.getElementById("lab-prev").onclick = function () { go(prev); };
    document.getElementById("lab-next").onclick = function () { go(next); };
    document.getElementById("lab-home").onclick = function () { location.href = "index.html"; };
    document.getElementById("lab-roast-btn").onclick = function () { toggleRoast(); };
    hud.querySelectorAll(".th").forEach(function (b) { b.onclick = function () { setTheme(b.dataset.t); }; });
    setTheme(root.getAttribute("data-theme"));

    window.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tg = e.target && e.target.tagName;
      if (tg === "INPUT" || tg === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); go(prev); }
      else if (e.key === "ArrowRight") { e.preventDefault(); go(next); }
      else if (e.key === "t" || e.key === "T") { var k = THEMES.findIndex(function (t) { return t[0] === root.getAttribute("data-theme"); }); setTheme(THEMES[(k + 1) % THEMES.length][0]); }
      else if (e.key === "r" || e.key === "R") toggleRoast();
      else if (e.key === "Escape") toggleRoast(false);
    });
  }

  function start() {
    Promise.all([
      fetch("versions.json", { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return { versions: [] }; }),
      fetch("roasts.json", { cache: "no-store" }).then(function (r) { return r.json(); }).catch(function () { return {}; })
    ]).then(function (res) { build(res[0].versions || [], res[1]); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.LabHUD = { setTheme: setTheme };
})();
