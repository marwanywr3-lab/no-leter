/**
 * Keys: a row of six blank keycaps in a rounded tray. The key under the pointer
 * sinks and its neighbours dip after it, staggered outwards on the 700ms lift
 * curve. One key is already pressed in at rest, bright, and refuses to move: it
 * is the banned one. The slider is the stagger, in ms.
 *
 * The pattern: discrete items. Tweens, a stagger by distance, and a hit test on
 * static bands of the ground plane at the keys' resting height.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, proj, ringAt, rrect, run, seg, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, register, solid, put, reflect, prism, rings,
} = HL;

const WS = [34, 26, 26, 26, 26, 34], GAP = 7, D = 28, H = 13, BASE = 7, PAD = 7;
const LOCKED = 3, LOCK = 7, PRESS = 10, NEAR = 3.6;
const X = [];
let run0 = 0;
for (const w of WS) { X.push(run0); run0 += w + GAP; }
const LEN = run0 - GAP;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  // fitted with the tray's four corners and both ends of the row at full height
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[-PAD, -PAD, 0], [LEN + PAD, D + PAD, 0], [LEN + PAD, -PAD, 0], [-PAD, D + PAD, 0], [0, 0, BASE + H], [LEN, D, BASE + H]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [outer, inner] = rings(-PAD, -PAD, LEN + PAD, D + PAD, 8, 2);
  reflect(svg, g, P, front, outer, 0, 12);
  put(solid(g), prism(P, front, outer, inner, 0, BASE));

  const keys = WS.map((w, i) => {
    const x0 = X[i], x1 = x0 + w;
    const foot = rrect(x0, 0, x1, D, 5, 5);
    const top = rrect(x0 + 3, 3, x1 - 3, D - 3, 3.4, 5);
    const crease = rrect(x0 + 4.6, 4.6, x1 - 4.6, D - 4.6, 1.8, 5);
    const s = solid(g);
    const bar = mk("path", { class: "nf" }, g);
    return { x0, x1, foot, top, crease, s, bar, t: tween(i === LOCKED ? LOCK : 0) };
  });

  // a key sunk by `p`: its silhouette, its one crease, and the bar a locked key carries
  function draw(i, p) {
    const k = keys[i], z = BASE + H - p;
    put(k.s, {
      sil: poly(hull(ringAt(P, k.foot, BASE).concat(ringAt(P, k.top, z)))),
      crease: open(ringAt(P, run(k.crease, front), z)),
    });
    if (i === LOCKED) k.bar.setAttribute("d", seg(P(k.x0 + 8, D / 2, z), P(k.x1 - 8, D / 2, z)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    keys.forEach((k, i) => { draw(i, tval(k.t, now)); if (!tdone(k.t, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // the bright mark: the banned key at rest, whichever key is chosen otherwise
  let act = -1;
  const light = () => keys.forEach((k, i) => {
    const on = act >= 0 ? i === act : i === LOCKED;
    k.s.sil.classList.toggle("hi", on);
    k.bar.classList.toggle("hi", on && i === LOCKED);
  });
  light();

  // hit areas: static bands of the ground at the keys' resting top, never the pose on screen
  function hit([sx, sy]) {
    const [wx, wy] = unproj(C, sx, sy, BASE + H);
    if (wy < -PAD || wy > D + PAD || wx < -PAD || wx > LEN + PAD) return -1;
    return clamp(keys.findIndex((k) => wx < k.x1 + GAP / 2), 0, keys.length - 1);
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    keys.forEach((k, i) => {
      const d = Math.abs(i - from);
      const to = i === LOCKED ? LOCK : a < 0 ? 0 : i === a ? PRESS : d === 1 ? NEAR : 0;
      tset(k.t, to, now, d * stag);
    });
    light();
    read.textContent = a < 0 ? "rest" : a === LOCKED ? "locked" : String(a + 1).padStart(2, "0");
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "keys",
  means: "A row of blank keys: the one under the pointer sinks, and the banned key stays pressed in.",
  rules: [1, 2, 4, 5, 10],
  range: [0, 40, 90],
  tour: [[75, 85], [142, 116], [210, 160], [300, 195], null],
  mount,
});
