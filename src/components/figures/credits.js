/* eslint-disable */
// Page.ma figure on the Hairline engine. Source: Homepage-Avenira/figures/credits.js
import HL from "./kernel.js";

/**
 * Credits: a tall stack of tokens behind three destinations. A raised tile is
 * visibility, a plate with two sliders is the campaign settings, a plate with
 * request cards is the opportunities. The destination under the pointer draws
 * tokens from the stack, one after another, each hopping across.
 */
const {
  Cam, clamp, facing, fit, proj, rings, prism, seg, circ, poly,
  tdone, tset, tval, tween, disposer, mk, put, solid, pointer, register,
} = HL;

const R = 15, TH = 5, N = 12, MOVE = 7, HOP = 42;
const BANK = [36, 36];
// pads in a row across the front: [x0, y0]
const PADS = [[136, 6], [76, 66], [16, 126]];
const PW = 58, PD = 58;
const REST = [2, 1, 1];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value, act = -1;
  const C = Cam(45, 0.5, 1.3);
  fit(C, [[BANK[0] - 23, BANK[1] - 23, 0], [194, 6, -8], [16, 184, -8], [194, 64, -8], [74, 184, -8], [BANK[0], BANK[1], N * TH + 12], [170, 40, 56]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const stat = mk("g", {}, g);
  const plate = (x0, y0, x1, y1, z0, z1, r) => {
    const [o, n] = rings(x0, y0, x1, y1, r, 1.4), s = solid(stat);
    put(s, prism(P, front, o, n, z0, z1));
    return s;
  };
  const line = (cls, d) => mk("path", { class: cls, d }, stat);
  plate(BANK[0] - 23, BANK[1] - 23, BANK[0] + 23, BANK[1] + 23, -8, 0, 8);
  const pads = PADS.map(([x, y]) => plate(x, y, x + PW, y + PD, -8, 0, 8));
  // each destination's own feature stands to the left, clear of where tokens land
  const [ax, ay] = PADS[0];
  plate(ax + 7, ay + 33, ax + 23, ay + 49, 0, 28, 4);
  line("nf", poly(circ(5, 16).map((q) => P(ax + 15 + q.u, ay + 41 + q.v, 28))));
  const [bx, by] = PADS[1];
  for (const [dy, at] of [[34, 4], [48, 20]]) {
    line("nf", seg(P(bx + 5, by + dy, 0), P(bx + 38, by + dy, 0)));
    plate(bx + 6 + at, by + dy - 5, bx + 16 + at, by + dy + 5, 0, 9, 3);
  }
  const [cx0, cy0] = PADS[2];
  for (let k = 0; k < 3; k++) plate(cx0 + 6, cy0 + 32, cx0 + 32, cy0 + 50, k * 7, k * 7 + 4, 3);
  line("nf", seg(P(cx0 + 11, cy0 + 38, 18), P(cx0 + 27, cy0 + 38, 18)) + seg(P(cx0 + 11, cy0 + 44, 18), P(cx0 + 21, cy0 + 44, 18)));

  const layer = mk("g", {}, g);
  const spot = (a) => [PADS[a][0] + PW - 18, PADS[a][1] + 18];
  const coins = [];
  const add = (p) => {
    const grp = mk("g", {}, layer);
    const c = { grp, s: solid(grp), dot: mk("path", { class: "nf lo" }, grp), from: p, to: p, t: tween(1), at: p };
    coins.push(c);
    return c;
  };
  const bankAt = (k) => [BANK[0], BANK[1], k * (TH + 0.6)];
  const padAt = (a, k) => [...spot(a), k * (TH + 0.6)];
  for (let k = 0; k < N - MOVE; k++) add(bankAt(k));
  REST.forEach((n, a) => { for (let k = 0; k < n; k++) add(padAt(a, k)); });
  const movers = [];
  for (let k = 0; k < MOVE; k++) movers.push(add(bankAt(N - MOVE + k)));

  function draw(c, p, on) {
    const [x, y, z] = p, [o, n] = rings(x - R, y - R, x + R, y + R, R, 2.4);
    put(c.s, prism(P, front, o, n, z, z + TH));
    c.dot.setAttribute("d", poly(circ(5, 16).map((q) => P(x + q.u, y + q.v, z + TH))));
    c.s.sil.classList.toggle("hi", on);
    c.dot.classList.toggle("hi", on);
    c.at = p;
  }
  /** Paint order: farther first, and within a stack the lower first. */
  const key = (c) => Math.round((c.at[0] + c.at[1]) / 6) * 1000 + c.at[2];
  let order = "";
  function sort() {
    const next = coins.slice().sort((a, b) => key(a) - key(b));
    const id = next.map((c) => coins.indexOf(c)).join();
    if (id === order) return;
    order = id;
    for (const c of next) layer.appendChild(c.grp);
  }

  const top = () => movers[MOVE - 1];
  function frame(_dt, now) {
    let moving = false;
    for (const c of coins) {
      const u = tval(c.t, now), mover = movers.includes(c);
      const far = Math.hypot(c.to[0] - c.from[0], c.to[1] - c.from[1]) > 1 ? 1 : 0;
      const p = [0, 1, 2].map((i) => c.from[i] + (c.to[i] - c.from[i]) * u);
      p[2] += far * HOP * 4 * clamp(u, 0, 1) * (1 - clamp(u, 0, 1));
      draw(c, p, act < 0 ? c === top() : mover);
      if (!tdone(c.t, now)) moving = true;
    }
    sort();
    return moving;
  }
  const B = register(stage, frame);
  bag.add(B.unregister);

  function choose(a) {
    if (a === act) return;
    act = a;
    const now = performance.now();
    movers.forEach((c, k) => {
      const to = a < 0 ? bankAt(N - MOVE + k) : padAt(a, REST[a] + k);
      c.from = c.at; c.to = to; c.t = tween(0);
      // the top token leaves first
      tset(c.t, 1, now, (MOVE - 1 - k) * stag);
    });
    read.textContent = a < 0 ? "rest" : "use " + (a + 1) + " · " + (REST[a] + MOVE);
    B.wake();
  }

  /** The destination whose resting middle is nearest the pointer; the bank side reads as rest. */
  function hit([sx, sy]) {
    let best = -1, d = 78;
    PADS.forEach(([x, y], a) => {
      const q = P(x + PW / 2, y + PD / 2, 4), m = Math.hypot(sx - q[0], (sy - q[1]) * 1.3);
      if (m < d) { d = m; best = a; }
    });
    return best;
  }
  bag.add(pointer(stage, { move: (p) => choose(hit(p)), leave: () => choose(-1) }));
  bag.add(() => svg.replaceChildren());
  frame(0, performance.now());
  read.textContent = "rest";

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

export default {
  name: "credits",
  means: "A stack of credits: point at visibility, settings or opportunities and they hop there.",
  rules: [1, 2, 4, 8],
  range: [25, 70, 120],
  tour: [[310, 195], [205, 215], [100, 205], null],
  mount,
};
