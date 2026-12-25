// Macht aus einer Variation der App (API) eine Linie für den Prototyp. Texte, Pfeile und Pläne stammen aus den Inhalten,
// Fragen, umkämpfte Felder und Kapitel werden berechnet.
import { Chess } from './chess.js';
import { LINIE as MARSHALL } from './linie.js';
import { FOLGE, PLAN, TITLE, setze } from './training.js';
import { FRAGEN, IDEE, setzeIdee } from './lernen.js';
import { KAPITEL, setzeKapitel } from './designs.js';

const HAND = { linie: MARSHALL, titel: TITLE, folge: FOLGE, plan: PLAN, ich: 0, idee: IDEE, fragen: FRAGEN, kapitel: KAPITEL }; // Marshall ist von Hand geschrieben
const ALLE = 'abcdefgh'.split('').flatMap((l) => '12345678'.split('').map((r) => l + r));
const NAME = { p: 'Bauer', n: 'Springer', b: 'Läufer', r: 'Turm', q: 'Dame', k: 'König' };
const satz = (s) => s.replace(/\s*\[%[^\]]*\]/g, '').trim().replace(/([^.!?])$/, '$1.');
const cal = (s) => [...s.matchAll(/[A-Z]([a-h][1-8])([a-h][1-8])/g)].map((m) => m[1] + m[2]);
const englisch = (s) => s.replace(/0/g, 'O').replace(/^[KDTLS]/, (c) => ({ K: 'K', D: 'Q', T: 'R', L: 'B', S: 'N' })[c]).replace(/=([DTLS])/, (_, c) => '=' + { D: 'Q', T: 'R', L: 'B', S: 'N' }[c]);
/** Züge aus einem Text („1.e4 e5 2.Sf3“) in englischer Notation. */
export const zuegeAus = (t) => t.split(/\s+/).map((w) => englisch(w.replace(/^\d+\.+/, '').replace(/[!?]+$/, ''))).filter(Boolean);
const FIG = { K: 'König', D: 'Dame', T: 'Turm', L: 'Läufer', S: 'Springer' };
/** Notation in Worte: „...Le6“ wird „Läufer nach e6“, „der Lc4“ wird „der Läufer auf c4“. */
const ZUG = String.raw`(?:(?<![a-h\d])\d+\.(?:\.\.)?|\.\.\.)?(?:[KDTLS][a-h1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8]|[a-h][1-8]|0-0(?:-0)?)[+#]?[!?]*`;
const NACH = new RegExp(`\\b(N|n)ach ${ZUG}(?: ${ZUG}){2,}(?=[ ,:.])`, 'g'), REIHE = new RegExp(`(${ZUG}(?: ${ZUG})+)`);
/** Lange Zugfolgen stehen auf dem Brett: „Nach 1.d4 d5 2.c4 e5 steht …“ wird „Hier steht …“. Kürzere bleiben Notation. */
export const worte = (s) => s.replace(NACH, (_, n) => (n === 'N' ? 'Hier' : 'hier')).split(REIHE).map((t, i) => (i % 2 ? t : einzeln(t))).join('');
const einzeln = (s) => s
  .replace(/((?<![a-h\d])\d+\.(\.\.)?|\.\.\.)(?=[KDTLS]?[a-h]?[1-8]?x?[a-h][1-8]|0-0)/g, '')
  .replace(/0-0-0/g, 'lange Rochade').replace(/0-0/g, 'kurze Rochade')
  .replace(/(?<![\wäöüß])([KDTLS])[a-h1-8]?(x?)([a-h][1-8])([+#]?)(?:[!?]+(?!$))?/g, (_, f, x, sq, sch, i, ganz) => {
    if (x) return `${FIG[f]} auf ${sq}${sch === '+' ? ' mit Schach' : ''}`;
    if (sch === '+') return `${FIG[f]} nach ${sq} mit Schach`;
    return `${FIG[f]} ${/(^|\s)(de[rmns]|die|[dms]?eine?[nmrs]?|ihre?[nmr]?|zwischen|von|beide)( [a-zäöüß]+)? $/i.test(ganz.slice(0, i)) ? 'auf' : 'nach'} ${sq}`;
  })
  .replace(/(?<![\wäöüß])[a-h]x([a-h][1-8])\+?[!?]*/g, 'Bauer auf $1')
  .replace(/\b([a-h][1-8])-([a-h][1-8])\b/g, '$1 nach $2').replace(/\b([a-h][1-8])[+!?]+(?!$)/g, '$1')
  .replace(/\bvon (König|Turm|Läufer|Springer) auf/g, (_, f) => `des ${f}${f === 'Läufer' || f === 'Springer' || f === 'König' ? 's' : 'es'} auf`).replace(/\bvon Dame auf/g, 'der Dame auf');
/** Felder, die ein Satz nennt. Nur sie dürfen markiert werden, sonst fragt man sich, warum. */
export const felder = (t) => [...new Set(t.match(/[a-h][1-8](?!\d)/g) ?? [])];

const still = (m) => (m.captured ? `Schlägt auf ${m.to}.` : /^O-O/.test(m.san) ? 'Der König ist sicher.' : m.piece === 'p' ? `Der Bauer rückt nach ${m.to} vor.` : `${m.piece === 'q' ? 'Die' : 'Der'} ${NAME[m.piece]} geht nach ${m.to}.`);
// Merksatz: der erste kurze Aussagesatz, zuerst vom wichtigsten Zug, sonst aus dem Kapitel.
const merksatz = (texte) => { const s = texte.flatMap((t) => t.split(/(?<=[^\s.]{2}[.!?])\s+(?=[A-ZÄÖÜ0-9])/)).filter((x) => !x.endsWith('?')); return (s.find((x) => x.length > 14 && x.length < 72) ?? s.sort((a, b) => a.length - b.length)[0] ?? texte[0]).replace(/[.!]$/, ''); };

/** Züge der Fortsetzung („16...Tae8 17.Sd2 Dh5: …“), bis einer nicht mehr passt. */
function folge(c0, text, ideen) {
  const c = new Chess(c0.fen()), out = [];
  for (const w of text.split(':')[0].split(/\s+/)) {
    const san = englisch(w.replace(/^\d+\.+/, '').replace(/[!?]+$/, ''));
    if (!san) continue;
    let m;
    try { m = c.move(san); } catch { break; }
    const er = m.color === 'w' ? 'b' : 'w', idee = ideen.find((s) => cal(s).includes(m.from + m.to));
    // Worum es geht: was die Figur vom neuen Feld aus angreift, sonst das Feld selbst.
    const ziel = ALLE.filter((s) => c.get(s)?.color === er && c.get(s).type !== 'p' && c.attackers(s, m.color).includes(m.to)).slice(0, 2);
    const text = idee ? satz(idee).replace(/^Nach [^:,]+[:,] /, '').replace(/^\S+ /, (x) => (/[a-h][1-8]|0-0/.test(x) ? '' : x)).replace(/^./, (x) => x.toUpperCase()) : ziel.length ? `Der Zug greift ${ziel.join(' und ')} an.` : still(m), da = felder(text);
    out.push({ san: m.san, text, f: da.length ? da : [m.to], a: ziel.filter((s) => da.includes(s)).map((s) => m.to + s) });
    if (out.length === 3) break;
  }
  return out;
}

/** ab = Halbzug, mit dem das Üben beginnt. */
export function lade(v, ab = 0) {
  const auch = {};
  v.moves.forEach((m, i) => { for (const a of m.alternatives) if (a.verdict === 'ok') (auch[i] ??= {})[a.san] = satz(a.comment); });
  if (v.opening === 'ruy-lopez' && v.id === 'marshall') {
    setze({ ...HAND, ab });
    setzeIdee({ ...HAND, fragen: Object.fromEntries(Object.entries(HAND.fragen).filter(([p]) => p >= ab)), einleitung: { an: satz(v.intro), vor: 'Schwarz opfert später einen Bauern für Angriff. ' }, auch });
    return setzeKapitel(HAND.kapitel.filter((x) => x.bis > ab));
  }
  const ich = v.side === 'b' ? 1 : 0, meins = (i) => i % 2 === ich, c = new Chess(), linie = [], idee = [], fragen = {}, stellung = [new Chess()], zug = [];
  for (const [i, m] of v.moves.entries()) {
    const z = c.move(m.san), s = new Chess(c.fen());
    const a = m.arrows.map(([x, y]) => x + y).filter((x) => x !== z.from + z.to && s.get(x.slice(0, 2)));
    linie.push({ san: z.san, text: m.comment, hint: m.hint || 'Such den Zug, der zum Plan passt.', ev: 0 });
    zug.push(z);
    stellung.push(s);
    const vor = idee[i - 1]?.a[0]?.slice(2);
    // Vor dem eigenen Zug: das Feld, auf das der Gegner zielt, sonst wohin er gezogen ist. Nie das eigene Zielfeld.
    idee.push(meins(i) ? { z: linie[i].hint, w: satz(m.comment), k: [vor, zug[i - 1]?.to].find((x) => x && x !== z.to) ?? null, n: a[0]?.slice(2) ?? z.to, a } : { t: satz(m.comment), a });
    if (i < ab || meins(i) || i + 1 >= v.moves.length || s.inCheck()) continue;
    const opfer = ALLE.filter((q) => s.get(q)?.color === (ich ? 'b' : 'w') && s.attackers(q, z.color).includes(z.to));
    if (opfer.length === 1 && z.piece !== 'k') fragen[i + 1] = { q: `Was greift ${z.piece === 'q' ? 'die' : 'der'} ${NAME[z.piece]} auf ${z.to} an?`, s: [z.to], ok: opfer[0], tip: 'Folge den Feldern, die die Figur erreicht.' };
  }
  const alle = Object.keys(fragen), wahl = alle.length < 4 ? alle : [alle[0], alle[alle.length >> 1], alle.at(-1)];
  // Zwei eigene Pläne, einer vom Gegner: jeder mit seinem Satz, seinem Pfeil und nur den Feldern, die der Satz nennt.
  const plan = [...v.summary.my_ideas, ...v.summary.opponent_ideas], idee3 = (l, ich) => l.map((s) => ({ ich, text: satz(s).replace(/^\.\.\./, '…'), a: cal(s).slice(0, 1).filter((x) => c.get(x.slice(0, 2))) })).map((x) => ({ ...x, f: felder(x.text).slice(0, 3) })).filter((x) => x.a.length || x.f.length);
  // Vier gleich lange Kapitel; Merksatz ist der eigene Zug, an dem am meisten hängt.
  const eigen = linie.map((_, i) => i).filter((i) => i >= ab && meins(i)), teil = Math.ceil(eigen.length / 4), kapitel = [];
  for (let k = 0; k < eigen.length; k += teil) {
    const g = eigen.slice(k, k + teil), best = g.reduce((x, y) => (idee[y].a.length > idee[x].a.length ? y : x)), a = g[0] + 2 >> 1, b = g.at(-1) + 2 >> 1;
    kapitel.push({ bis: k + teil >= eigen.length ? linie.length : g.at(-1) + 2, titel: a === b ? `Zug ${a}` : `Züge ${a} bis ${b}`, merk: merksatz([best, ...g.filter((i) => i !== best)].map((i) => idee[i].w)) });
  }
  kapitel.push({ bis: Infinity, titel: 'So geht es weiter', merk: '' });
  setze({
    linie, titel: v.title, ich, ab, folge: folge(c, v.summary.continuation, plan),
    plan: { text: satz(v.summary.why), ideen: [...idee3(v.summary.my_ideas, true).slice(0, 2), ...idee3(v.summary.opponent_ideas, false).slice(0, 1)] },
  });
  setzeIdee({ idee, fragen: Object.fromEntries(wahl.map((p) => [p, fragen[p]])), einleitung: { an: satz(v.intro), vor: satz(v.intro) + ' ' }, auch });
  setzeKapitel(kapitel);
}
