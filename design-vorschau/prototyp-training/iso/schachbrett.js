/**
 * Schachbrett: 64 plates on a rounded plinth. The pointer is projected back onto
 * the board, and each plate floats up by its distance to it, on its own spring.
 * Dark squares carry a hatch. At rest the board swells around e4, the one bright
 * square. The slider is the radius, in squares.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS,
  mk, pointer, put, register, disposer, seg, solid,
} = HL;

const N = 8, CELL = 16, GAP = 0.8, THICK = 3.4, LIFT = 21, EXT = N * CELL, PB = 7;
/** The share of the full lift at u radii from the pointer; a small floor keeps the far end alive. */
const falloff = (u) => (u >= 1 ? 0.02 : 0.02 + 0.98 * (1 - u * u) ** 2);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.68);
  fit(C, [[-6, -6, -PB], [EXT + 6, EXT + 6, -PB], [EXT + 6, -6, -PB], [-6, EXT + 6, -PB], [8, 8, LIFT + THICK]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;

  const g = mk("g", {}, svg), tiles = [];
  const [pr, pi] = rings(-6, -6, EXT + 6, EXT + 6, 7, 2);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));
  // Diagonal by diagonal from the far corner. White sits at the lower left: files run along x, ranks up against y.
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const d = Math.hypot(i - 4, j - 4);
    const h0 = 11 * Math.exp(-(d * d) / 1.5) + 4 * Math.exp(-((i - 1.5) ** 2 + (j - 2) ** 2) / 3);
    const x0 = i * CELL + GAP, y0 = j * CELL + GAP, x1 = (i + 1) * CELL - GAP, y1 = (j + 1) * CELL - GAP;
    const [ring, inner] = rings(x0, y0, x1, y1, 1.4, 0.9);
    const el = solid(g);
    const hatch = (i + j) % 2 ? mk("path", { class: "nf" }, el.g) : null;
    tiles.push({ i, j, x0, y0, x1, y1, h0, ring, inner, el, hatch, sp: spring(h0, { eps: 0.04 }), drawn: NaN });
  }
  const home = tiles.find((t) => t.i === 4 && t.j === 4);
  let lit = null;

  function draw(t) {
    const h = Math.max(0, t.sp.x);
    if (h === t.drawn) return;
    t.drawn = h;
    put(t.el, prism(P, front, t.ring, t.inner, h, h + THICK));
    if (!t.hatch) return;
    const z = h + THICK;
    let d = "";
    for (let k = 1; k <= 5; k++) {
      const x = t.x0 + ((t.x1 - t.x0) * k) / 6;
      d += seg(P(x, t.y0 + 2.4, z), P(x, t.y1 - 2.4, z));
    }
    t.hatch.setAttribute("d", d);
  }
  function light(t) {
    if (t === lit) return;
    if (lit) lit.el.sil.classList.remove("hi");
    lit = t;
    lit.el.sil.classList.add("hi");
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const t of tiles) { if (stepS(t.sp, dt)) m = true; draw(t); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    // The hit test is the resting board, which never moves.
    const on = over && over[0] > -6 && over[1] > -6 && over[0] < EXT + 6 && over[1] < EXT + 6;
    for (const t of tiles)
      t.sp.t = on ? LIFT * falloff(Math.hypot((t.i + 0.5) * CELL - over[0], (t.j + 0.5) * CELL - over[1]) / (R * CELL)) : t.h0;
    if (on) {
      const i = clamp(Math.floor(over[0] / CELL), 0, N - 1), j = clamp(Math.floor(over[1] / CELL), 0, N - 1);
      light(tiles.find((t) => t.i === i && t.j === j));
      read.textContent = "abcdefgh"[i] + (N - j);
    } else { light(home); read.textContent = "rest"; }
    B.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], THICK); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "schachbrett",
  means: "A chessboard whose squares lift under the pointer, the nearest one highest.",
  rules: [1, 3, 5, 6],
  range: [1.4, 2.4, 4],
  tour: [[200, 190], [130, 160], [250, 120], null],
  mount,
});
