/* eslint-disable */
// Page.ma figure on the Hairline engine. Source: Homepage-Avenira/figures/zone.js
import HL from "./kernel.js";

/**
 * Zone: a map slab scattered with client requests of two kinds, round and
 * square. A ring marks the intervention zone and the pointer moves it. Only the
 * square requests, the company's own trade, rise inside the ring: the nearer
 * the centre, the higher. The round ones never move.
 */
const {
  Cam, clamp, facing, fit, proj, rings, prism, seg, unproj, circ, poly, spring, stepS,
  disposer, mk, put, solid, pointer, register,
} = HL;

const W = 180, D = 150, S = 9, BASE = 4, HOME = [70, 92];
// [x, y, mine]
const REQ = [
  [20, 22, 1], [52, 18, 0], [90, 26, 1], [128, 20, 0], [160, 34, 1], [30, 52, 0], [68, 54, 1],
  [112, 58, 1], [148, 66, 0], [22, 84, 1], [54, 84, 1], [96, 92, 0], [130, 96, 1], [162, 106, 0],
  [36, 116, 0], [76, 122, 1], [112, 126, 0], [146, 132, 1],
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = false;
  const C = Cam(45, 0.5, 1.38);
  fit(C, [[0, 0, -8], [W, 0, 0], [0, D, 0], [W, D, -8], [0, 0, 36], [W, 0, 36]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [bo, bi] = rings(0, 0, W, D, 10, 2);
  put(solid(g), prism(P, front, bo, bi, -8, 0));
  // streets, painted on the slab under everything that stands on it
  const streets = [[[0, 38], [W, 38]], [[0, 104], [W, 104]], [[42, 0], [42, D]], [[122, 0], [122, D]]];
  mk("path", { class: "nf lo", d: streets.map(([a, b]) => seg(P(a[0], a[1], 0), P(b[0], b[1], 0))).join("") }, g);
  const ring = mk("path", { class: "nf" }, g), ring2 = mk("path", { class: "nf lo dash" }, g);

  const items = REQ.map(([x, y, mine]) => ({ x, y, mine, h: spring(BASE, { k: 100, c: 18 }), last: null }));
  items.sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const it of items) {
    const grp = mk("g", {}, g);
    const [o, n] = rings(it.x - S, it.y - S, it.x + S, it.y + S, it.mine ? 3 : S, 1.2);
    it.o = o; it.n = n; it.s = solid(grp);
    it.d = mk("path", { class: "nf lo" }, grp);
  }

  const cx = spring(HOME[0]), cy = spring(HOME[1]);
  const lift = (it, x, y) => {
    const d = Math.hypot(it.x - x, it.y - y);
    return it.mine && d <= R ? BASE + 8 + 18 * (1 - d / R) : BASE;
  };
  function draw(it, h, on) {
    const key = h.toFixed(2) + on;
    if (it.last === key) return;
    it.last = key;
    put(it.s, prism(P, front, it.o, it.n, 0, h));
    it.s.sil.classList.toggle("hi", on);
    it.d.classList.toggle("hi", on);
    it.d.setAttribute("d", it.mine ? seg(P(it.x - 4, it.y - 2, h), P(it.x + 4, it.y - 2, h)) + seg(P(it.x - 4, it.y + 3, h), P(it.x + 1, it.y + 3, h)) : poly(circ(3, 12).map((q) => P(it.x + q.u, it.y + q.v, h))));
  }
  function frame(dt) {
    let moving = stepS(cx, dt);
    moving = stepS(cy, dt) || moving;
    ring.setAttribute("d", poly(circ(R, 48).map((q) => P(cx.x + q.u, cy.x + q.v, 0))));
    ring2.setAttribute("d", poly(circ(R * 0.55, 36).map((q) => P(cx.x + q.u, cy.x + q.v, 0))));
    let n = 0;
    for (const it of items) {
      // chosen by the ring's target, so a moving ring cannot flicker the choice
      const to = lift(it, cx.t, cy.t), on = to > BASE;
      if (on) n++;
      it.h.t = to;
      moving = stepS(it.h, dt) || moving;
      draw(it, it.h.x, on);
    }
    read.textContent = over ? "match " + n : "rest";
    return moving;
  }
  const B = register(stage, frame);
  bag.add(B.unregister);

  function aim(p) {
    if (!p) { over = false; cx.t = HOME[0]; cy.t = HOME[1]; B.wake(); return; }
    const [x, y] = unproj(C, p[0], p[1], 0);
    over = true; cx.t = clamp(x, 40, W - 40); cy.t = clamp(y, 38, D - 38);
    B.wake();
  }
  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());
  for (const it of items) it.h = spring(lift(it, HOME[0], HOME[1]));
  frame(0);

  return { set: (v) => { R = v; B.wake(); }, destroy: bag.dispose };
}

export default {
  name: "zone",
  means: "Client requests on a map: only your trade, inside your zone, rises to you.",
  rules: [3, 4, 5, 8],
  range: [34, 48, 64],
  tour: [[200, 120], [275, 170], [140, 185], null],
  mount,
};
