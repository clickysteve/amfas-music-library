/* Lips: one pair, drawn from a few proportions, at any size and as open as you like.
   From ECHOLALIA (src/ui/soft/lips.ts), with the types taken out. */

/** What a path is made with: a Path2D for a canvas, or a D for an SVG. */
class D                {
          s = '';
          add(c        , ...n          )       {
    this.s += c + n.map((v) => v.toFixed(1)).join(' ');
  }
  moveTo(...p                  )       {
    this.add('M', ...p);
  }
  lineTo(...p                  )       {
    this.add('L', ...p);
  }
  quadraticCurveTo(...p                                  )       {
    this.add('Q', ...p);
  }
  bezierCurveTo(...p                                                  )       {
    this.add('C', ...p);
  }
  closePath()       {
    this.s += 'Z';
  }
  toString()         {
    return this.s;
  }
}
const TAU = Math.PI * 2;
const mix = (a        , b        , t        )         => a + (b - a) * t;
/** A line through points. */
function trace               (p   , pts               , close = false)    {
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (close) p.closePath();
  return p;
}
const path = (pts               , close = false)         => trace(new Path2D(), pts, close);
/** upper lip, lower lip, creases, shine */
/** `hw`: half the width. `open`: 0 shut, 1 singing. */
function lips               (pen         , cx        , cy        , hw        , open        , colours            , shape                    = {})          {
  const o = open;
  const s           = { H: 0.5 + 0.2 * o, D: 0.13, L: 0.54 + 0.4 * o, a: 0.03 + 0.36 * o, b: 0.03 + 0.56 * o, iw: 0.8, p: 2.5, q: 0.7, ip: 2.6, iq: 0.7, smile: 0.1, bead: 0.035, teeth: 8, tl: 0.19, ll: 0.12, keep: false, dry: false, ...shape };
  const w = hw * (s.keep ? 1 : 1.04 - 0.16 * o);
  const smile = (x        )         => -s.smile * x * x;
  const bump = (x        , k        )         => Math.exp(-((x / k) ** 2));
  const arch = (x        , p        , q        )         => Math.max(0, 1 - Math.abs(x) ** p) ** q;
  const ou = (x        )         => smile(x) - s.H * arch(x, s.p, s.q) + s.D * bump(x, 0.15);
  const ol = (x        )         => smile(x) + s.L * arch(x, s.p, s.q);
  const iu = (x        )         => smile(x) - s.a * arch(x / s.iw, s.ip, s.iq) + s.bead * bump(x, 0.13);
  const il = (x        )         => smile(x) + s.b * arch(x / s.iw, s.ip, s.iq) + s.bead * bump(x, 0.13) * (o < 0.2 ? 1 : 0.3);
  const P = (x        , y        )     => [cx + x * w, cy + y * hw];
  // points are closer together towards the corners, where the curves turn
  const n = hw > 300 ? 120 : hw > 120 ? 72 : hw > 40 ? 36 : 24;
  const xs = Array.from({ length: n + 1 }, (_, i) => Math.sin((i / n - 0.5) * Math.PI));
  const back = [...xs].reverse();
  const edge = (f                       , k = 1, l = xs)       => l.map((x) => P(x * k, f(x * k)));
  const crease = pen();
  for (let j = -9; j <= 9; j++) {
    const x = j / 10.4;
    const r = 0.5 + 0.5 * Math.sin(j * 7.3);
    const fold = (f0                       , f1                       , a        , b        )       => {
      const [ax, ay] = P(x * 0.93, mix(f0(x * 0.93), f1(x), a));
      const [bx, by] = P(x * 1.02, mix(f0(x), f1(x * 1.02), b));
      crease.moveTo(ax, ay);
      crease.quadraticCurveTo(mix(ax, bx, 0.3) + x * 3, mix(ay, by, 0.5), bx, by);
    };
    fold(iu, ou, 0.14, 0.42 + 0.24 * r);
    fold(il, ol, 0.1, 0.34 + 0.22 * (1 - r));
  }
  const up = pen();
  const lo = pen();
  const tooth = (p     , x0        , x1        , y0        , y1        )       => {
    const [l, top] = P(x0, y0);
    const [r, end] = P(x1, y1);
    const round = Math.min((r - l) * 0.38, Math.abs(end - top) * 0.5);
    const d = Math.sign(end - top);
    p.moveTo(l, top);
    p.lineTo(l, end - d * round);
    p.quadraticCurveTo(l, end, l + round, end);
    p.lineTo(r - round, end);
    p.quadraticCurveTo(r, end, r, end - d * round);
    p.lineTo(r, top);
    p.closePath();
  };
  for (let j = 0; j < s.teeth; j++) {
    const at = (k        )         => {
      const u = (k / s.teeth) * 2 - 1;
      return s.iw * 0.94 * Math.sign(u) * Math.abs(u) ** 1.12;
    };
    const a = at(j) + 0.006;
    const b = at(j + 1) - 0.006;
    const m = (a + b) / 2;
    if (s.tl) tooth(up, a, b, iu(m) - 0.2, iu(m) + s.tl * (1 - 0.35 * Math.abs(m)));
    if (s.ll) tooth(lo, a, b, il(m) + 0.2, il(m) - s.ll * (1 - 0.3 * Math.abs(m)));
  }
  const shine = pen();
  const gleam = (f0                       , f1                       , t        , a        , b        )       =>
    void trace(shine, Array.from({ length: 7 }, (_, i) => { const x = mix(a, b, i / 6); return P(x, mix(f0(x), f1(x), t)); }));
  if (!s.dry) {
    gleam(il, ol, 0.42, -0.5, -0.18);
    gleam(il, ol, 0.4, -0.08, -0.03);
  }
  gleam(iu, ou, 0.68, 0.22, 0.42);
  const [tx, ty] = P(0, il(0) + 0.04);
  const rise = Math.max(0, s.b + s.a - 0.1) * 0.62 * hw;
  const tongue = pen();
  tongue.moveTo(tx - 0.4 * w, ty + 9);
  tongue.bezierCurveTo(tx - 0.4 * w, ty - rise * 1.2, tx - 0.06 * w, ty - rise * 1.1, tx, ty - rise * 0.8);
  tongue.bezierCurveTo(tx + 0.06 * w, ty - rise * 1.1, tx + 0.4 * w, ty - rise * 1.2, tx + 0.4 * w, ty + 9);
  tongue.closePath();
  const groove = trace(pen(), [[tx, ty - rise * 0.8], [tx, ty]]);
  return {
    outer: trace(pen(), [...edge(ou), ...edge(ol, 1, back)], true),
    lower: trace(pen(), [...edge(ol, 1, back), ...edge(il, s.iw)], true),
    inner: trace(pen(), [...edge(iu, s.iw), ...edge(il, s.iw, back)], true),
    crease, shine, up, lo, tongue, groove, hw, colours,
    sw: Math.max(2, hw * 0.032),
    cw: Math.max(1, hw * 0.013),
    hl: Math.max(2, hw * 0.045),
    iu, il, ol,
  };
}
const mouth = (cx        , cy        , hw        , open        , colours            , shape                    )       => lips(() => new Path2D(), cx, cy, hw, open, colours, shape);
function drawLips(g                          , l      , { ink, dark = ink, teeth = '#fff6e2', bare }       )       {
  const [c1, c2, c3, c4] = l.colours;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.fillStyle = c1;
  g.fill(l.outer);
  g.fillStyle = c2;
  g.fill(l.lower);
  g.strokeStyle = c3;
  g.lineWidth = l.cw;
  g.stroke(l.crease);
  g.strokeStyle = c4;
  g.lineWidth = l.hl;
  g.stroke(l.shine);
  g.strokeStyle = ink;
  g.lineWidth = l.sw;
  g.stroke(l.outer);
  g.fillStyle = dark;
  g.fill(l.inner);
  if (!bare) {
    g.save();
    g.clip(l.inner);
    g.fillStyle = '#ff7f9f';
    g.fill(l.tongue);
    g.strokeStyle = '#c93a68';
    g.lineWidth = l.cw;
    g.stroke(l.groove);
    g.strokeStyle = ink;
    g.fillStyle = teeth;
    for (const t of [l.lo, l.up]) {
      g.fill(t);
      g.stroke(t);
    }
    g.restore();
  }
  g.strokeStyle = ink;
  g.lineWidth = l.sw;
  g.stroke(l.inner);
}