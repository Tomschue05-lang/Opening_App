fetch("versions.json", { cache: "no-store" }).then((r) => r.json()).then((d) => {
  const rounds = {};
  (d.versions || []).forEach((v) => (rounds[v.round] = rounds[v.round] || []).push(v));
  const root = document.getElementById("rounds");
  const keys = Object.keys(rounds).sort((a, b) => b - a);
  if (!keys.length) root.innerHTML = '<p class="empty">Noch keine Versionen. Runde 1 läuft …</p>';
  keys.forEach((k) => {
    const sec = document.createElement("section");
    sec.className = "round";
    sec.innerHTML = `<h2>RUNDE ${k}</h2><div class="cards">` + rounds[k].map((v) =>
      `<a class="card" href="${v.file}"><span class="n">${v.id}</span><span class="k ${v.kind}">${v.kind === "core" ? "KERN-KONZEPT" : "WILDCARD"}</span><h3>${v.title}</h3><p>${v.concept}</p></a>`).join("") + "</div>";
    root.appendChild(sec);
  });
});
