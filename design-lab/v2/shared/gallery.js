const get = (f) => fetch(f, { cache: "no-store" }).then((r) => r.json());
const [{ versions }, roasts] = await Promise.all([get("versions.json"), get("roasts.json").catch(() => ({}))]);
let last = 0;
document.getElementById("list").innerHTML = versions.map((v) => {
  const s = roasts["r" + v.round]?.versions?.[v.id]?.score, first = v.round !== last; last = v.round;
  return `<tr class="${first ? "first" : ""}"><td>${first ? v.round : ""}</td><td><a href="${v.file}">${v.title}</a></td><td>${v.concept}</td><td class="k">${v.kind === "core" ? "Kern" : "Alternative"}</td><td class="n">${s ?? "offen"}</td></tr>`;
}).join("");
