/* eslint-disable */
// Page.ma figure on the Hairline engine. Source: Homepage-Avenira/figures/listings.js
import HL from "./kernel.js";

/**
 * Listings: a directory board holding twelve company listings. One is boosted
 * above the others. The listing under the pointer is boosted instead, and its
 * neighbours rise less in turn, staggered outwards. Each listing carries what a
 * directory entry has: a round picture and two lines of text.
 */
const {
  Cam, clamp, facing, fit, proj, rings, prism, seg, unproj, ringAt, circ, poly,
  tdone, tset, tval, tween, disposer, mk, put, solid, pointer, register,
} = HL;

const NX = 3, NY = 4, W = 46, D = 26, GX = 8, GY = 8, T = 3.5, REST = 3, PICK = [1, 2], FAR = 62;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let boost = value, act = -1;
  const BW = NX * (W + GX) + GX, BD = NY * (D + GY) + GY;
  const C = Cam(45, 0.5, 1.28);
  fit(C, [[0, 0, -8], [BW, 0, 0], [0, BD, 0], [BW, BD, -8], [0, 0, FAR], [BW, 0, FAR], [0, BD, 34]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [bo, bi] = rings(0, 0, BW, BD, 9, 2);
  put(solid(g), prism(P, front, bo, bi, -8, 0));

  const cards = [];
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) {
      const x = GX + i * (W + GX), y = GY + j * (D + GY);
      const [o, n] = rings(x, y, x + W, y + D, 5, 1.2);
      const foot = mk("path", { class: "nf lo dash" }, g);
      foot.setAttribute("d", poly(ringAt(P, o, 0)));
      cards.push({ i, j, x, y, o, n, foot, last: null });
    }
  }
  // back to front, so a nearer listing covers a farther one
  cards.sort((a, b) => a.i + a.j - (b.i + b.j));
  for (const c of cards) {
    const grp = mk("g", {}, g);
    c.stem = mk("path", { class: "nf lo" }, grp);
    c.s = solid(grp);
    c.pic = mk("path", { class: "nf" }, grp);
    c.l1 = mk("path", { class: "nf" }, grp);
    c.l2 = mk("path", { class: "nf lo" }, grp);
    c.z = tween(REST);
  }

  const restZ = (c) => (c.i === PICK[0] && c.j === PICK[1] ? boost * 0.8 : REST + ((c.i * 5 + c.j * 3) % 4));
  function draw(c, z) {
    if (c.last === z) return;
    c.last = z;
    put(c.s, prism(P, front, c.o, c.n, z, z + T));
    const top = z + T, cx = c.x + 12, cy = c.y + D / 2;
    c.pic.setAttribute("d", poly(circ(6, 18).map((q) => P(cx + q.u, cy + q.v, top))));
    c.l1.setAttribute("d", seg(P(c.x + 23, c.y + 9, top), P(c.x + W - 6, c.y + 9, top)));
    c.l2.setAttribute("d", seg(P(c.x + 23, c.y + 17, top), P(c.x + W - 13, c.y + 17, top)));
    const mid = [c.x + W / 2, c.y + D / 2];
    c.stem.setAttribute("d", z > 12 ? seg(P(c.x + 4, c.y + D - 3, 0), P(c.x + 4, c.y + D - 3, z)) + seg(P(c.x + W - 3, c.y + D - 3, 0), P(c.x + W - 3, c.y + D - 3, z)) + seg(P(mid[0], mid[1], 0), P(mid[0], mid[1], z)) : "");
  }
  function light(c, on) {
    c.s.sil.classList.toggle("hi", on);
    c.pic.classList.toggle("hi", on);
    c.l1.classList.toggle("hi", on);
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const c of cards) { draw(c, tval(c.z, now)); if (!tdone(c.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  function apply() {
    const now = performance.now();
    const on = act < 0 ? PICK : [act % NX, Math.floor(act / NX)];
    for (const c of cards) {
      const dist = Math.abs(c.i - on[0]) + Math.abs(c.j - on[1]);
      const z = act < 0 ? restZ(c) : dist === 0 ? boost : dist === 1 ? REST + boost * 0.18 : REST;
      tset(c.z, z, now, dist * 45);
      light(c, dist === 0);
    }
    read.textContent = act < 0 ? "rest" : "boost " + String(act + 1).padStart(2, "0");
    B.wake();
  }

  /** The listing whose resting top is nearest the pointer: the board's plane never moves. */
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, REST + T);
    if (x < -8 || y < -8 || x > BW + 8 || y > BD + 8) return -1;
    const i = clamp(Math.floor((x - GX / 2) / (W + GX)), 0, NX - 1), j = clamp(Math.floor((y - GY / 2) / (D + GY)), 0, NY - 1);
    return j * NX + i;
  }
  const choose = (a) => { if (a !== act) { act = a; apply(); } };
  bag.add(pointer(stage, { move: (p) => choose(hit(p)), leave: () => choose(-1) }));
  bag.add(() => svg.replaceChildren());
  for (const c of cards) { c.z = tween(restZ(c)); light(c, c.i === PICK[0] && c.j === PICK[1]); draw(c, restZ(c)); }
  read.textContent = "rest";

  return { set: (v) => { boost = v; apply(); }, destroy: bag.dispose };
}

export default {
  name: "listings",
  means: "A directory of listings: the one under the pointer is boosted above the rest.",
  rules: [1, 2, 4, 5],
  range: [22, 36, 50],
  tour: [[150, 150], [230, 190], [250, 130], null],
  mount,
};
