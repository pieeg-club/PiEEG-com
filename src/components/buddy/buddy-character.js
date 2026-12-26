/* eslint-disable */
// Buddy character: canvas drawing and motion, taken from the approved
// PiEEG-Buddy-Motion preview. BuddyTraveler.tsx and BuddyActor.tsx run it.
var NN = {
  buddy: [
    [0, 188, 88],
    [1, 188, 88],
    [2, 189, 88],
    [3, 188, 88],
    [4, 188, 89],
    [5, 188, 89],
    [6, 188, 89],
    [7, 188, 89],
    [8, 188, 89],
    [9, 188, 88],
    [10, 188, 88],
    [11, 188, 88],
    [12, 188, 88],
    [13, 188, 88],
    [14, 188, 88],
    [15, 188, 88],
    [16, 211, 201],
    [17, 210, 200],
    [18, 207, 194],
    [19, 207, 179],
    [20, 220, 140],
    [21, 206, 117],
    [22, 207, 92],
    [23, 197, 80],
    [24, 188, 89],
    [25, 188, 89],
    [26, 188, 89],
    [27, 188, 89],
    [28, 188, 89],
    [29, 188, 89],
    [30, 189, 89],
    [31, 188, 89],
  ],
};
function wu(e, r) {
  return e === "pieeg" || e === "pieeg-16" || e === "ardeeg" ? e : r;
}
var ku = new Map();
function _l(e) {
  let r = ku.get(e);
  return (
    r ||
      ((r = new Image()),
      (r.decoding = "async"),
      (r.src = "/buddy/character/" + e + ".webp"),
      ku.set(e, r),
      (r.onerror = () => {
        ku.get(e) === r && ku.delete(e);
      })),
    r
  );
}
function Jf(e) {
  return e === "pieeg" ? null : _l(e === "pieeg-16" ? "p16-boards" : "ard-boards");
}
function Eu(e) {
  (_l("buddy"), Jf(e));
}
var hl = 336,
  fl = 384;
function d0(e, r, i) {
  let o = _l("buddy"),
    l = Jf(r);
  if (!o.complete || !o.naturalWidth || (l && (!l.complete || !l.naturalWidth))) return !1;
  if (
    (e.clearRect(0, 0, hl, fl), e.drawImage(o, (i % 4) * hl, Math.floor(i / 4) * fl, hl, fl, 0, 0, hl, fl), l)
  ) {
    let [c, u, p] = NN.buddy[i];
    (e.clearRect(u, p, 68, 48), e.drawImage(l, (c % 10) * 68, Math.floor(c / 10) * 48, 68, 48, u, p, 68, 48));
  }
  return !0;
}
export function loadBuddy(e) {
  let r = _l("buddy"),
    i = Jf(e);
  _l("palm");
  if (!r.complete || !r.naturalWidth || (i && (!i.complete || !i.naturalWidth))) return null;
  function o() {
    let b = document.createElement("canvas");
    return ((b.width = hl), (b.height = fl), b);
  }
  let l = o(),
    c = o(),
    u = l.getContext("2d"),
    p = c.getContext("2d");
  if (!u || !p || !d0(u, e, 24) || !d0(p, e, 5)) return null;
  let m = o(),
    g = m.getContext("2d");
  if (!g) return null;
  let f = -1;
  return {
    actor: l,
    clear: c,
    frame(b) {
      return (b !== f && (d0(g, e, b), (f = b)), m);
    },
  };
}
var AN = [
    [1.14, 1.22, -0.94],
    [4.14, 1.63, 0.96],
    [8.52, 1.28, 0.09],
    [11.85, 1.47, -0.8],
    [16.04, 1.61, 0.88],
    [20.31, 1.17, 0.52],
    [22.86, 1.54, -0.97],
    [27.42, 1.35, -0.14],
    [30.62, 1.24, 0.94],
    [34.11, 1.68, -0.75],
    [39.98, 1.31, 0],
  ],
  pf = (e) => Math.max(0, Math.min(1, e)),
  Yf = (e) => e * e * e * (10 + e * (6 * e - 15));
function qy(e) {
  let r = Math.max(0, e) % 44,
    i = 0,
    o = 0;
  for (let [l, c, u] of AN) {
    if (r < l) break;
    if (r >= l + c) {
      i = u;
      continue;
    }
    let p = (r - l) / c;
    ((o = Math.sin(Math.PI * p) ** 2 * Math.min(1, Math.abs(u - i))), (i += (u - i) * Yf(p)));
    break;
  }
  return { position: i, travel: o };
}
var Uy = [1.61, 6.71, 10.75, 16.42, 21.25, 27.7, 31.13, 36.99, 42.51];
function Qf(e, r = 1) {
  let i = Math.max(0, e),
    o = pf(r) * Yf(pf(i / 0.96)),
    { position: l, travel: c } = qy(i),
    u = qy(i - 0.115).position,
    p = l * o,
    m = (l - u) * o,
    g = Math.abs(p),
    f = p * (p > 0 ? 19.5 : 16.8),
    b = o * (1.4 * Math.sin(1.52 * i - 0.3) + 0.44 * Math.sin(2.29 * i + 0.5)),
    y = i % 47,
    v = Uy.find((L) => y >= L && y < L + 0.174),
    S = v === void 0 || o < 0.8 ? 0 : y - v < 0.045 || y - v > 0.113 ? 1 : 2,
    j = c > 0 || Math.abs(m) > 1e-4;
  return {
    weight: p,
    sway: f,
    roll: -0.102 * p,
    sink: 2.55 * g + 4.25 * c * o,
    shoulders: 0.031 * p - 0.068 * m + 0.0027 * b,
    neck: -0.048 * p + 0.023 * m + 0.006 * b,
    breath: b,
    wrist: -15 * m - 2.8 * p + 0.74 * b,
    eyes: S,
    interval: j || Uy.some((L) => y > L - 0.14 && y < L + 0.21) ? 24 : 92,
  };
}
var hf = Qf(0),
  IN = class {
    constructor() {
      ((this.began = null), (this.lastSide = 0), (this.direction = 1));
    }
    reset() {
      this.began = null;
    }
    get(e, r, i) {
      if (r || i > 0.79) return (this.reset(), hf);
      if (this.began === null) {
        if (i > 0) return hf;
        ((this.began = e), (this.direction = this.lastSide < 0 ? -1 : 1));
      }
      let o = Math.max(0, (e - this.began) * 0.001),
        l = Qf(o, 1 - Yf(pf(i / 0.79)));
      return (
        this.direction < 0 &&
          ((l.weight *= -1),
          (l.sway = l.weight * (l.weight > 0 ? 19.5 : 16.8)),
          (l.roll *= -1),
          (l.shoulders *= -1),
          (l.neck *= -1),
          (l.wrist *= -1)),
        Math.abs(l.weight) > 0.62 && (this.lastSide = l.weight),
        l
      );
    }
  },
  zn = (e, r = 0, i = 1) => Math.max(r, Math.min(i, e)),
  Ko = (e, r, i) => e + (r - e) * i,
  p0 = (e) => e * e * (3 - 2 * e),
  ci = (e, r) => ({ x: e, y: r });
function ml(e, r, i, o) {
  return ci(e.x + r * Math.cos(o) - i * Math.sin(o), e.y + r * Math.sin(o) + i * Math.cos(o));
}
var jN = [16, 17, 18, 19, 20, 21, 22, 23],
  ff = [8, 9, 10, 11, 12, 13, 14, 15, 15, 14, 13, 4, 4, 13, 14, 15, 14, 13, 12, 11, 10, 9, 8],
  pd = 1.64,
  mf = pd + ff.length * 0.059;
function BN(e) {
  return e < 0 || e >= mf
    ? null
    : e < pd
      ? e >= 1.47
        ? 8
        : jN[zn(Math.floor((e - 0.72) / 0.094), 0, 7)]
      : ff[Math.min(ff.length - 1, Math.floor((e - pd) / 0.059))];
}
export function poseName(e) {
  return e.welcome !== null
    ? e.welcome === 16
      ? "sit"
      : e.welcome >= 17
        ? "rise"
        : "wave"
    : e.dip > 0
      ? "dip"
      : e.grip === 0
        ? "idle"
        : e.lift > 0.012
          ? "wind"
          : "grip";
}
var Gu = class {
  constructor(e = !1) {
    ((this.impulse = 0),
      (this.flow = 0),
      (this.ends = 0),
      (this.velocity = 0),
      (this.air = 0),
      (this.speed = 0),
      (this.arm = 0),
      (this.holding = !1),
      (this.holdSeconds = 0),
      (this.angle = 0),
      (this.legs = 0),
      (this.clock = 0),
      (this.draft = 0),
      (this.cover = 0),
      (this.duck = 0),
      (this.lean = 0),
      (this.skip = !1),
      (this.stored = 0),
      (this.intro = e ? 0 : -1));
  }
  get active() {
    return (
      this.intro >= 0 ||
      this.flow !== 0 ||
      this.ends !== 0 ||
      this.impulse !== 0 ||
      this.air > 0 ||
      this.arm > 0 ||
      this.angle > 0 ||
      this.holding ||
      this.draft > 0 ||
      this.cover > 0 ||
      this.duck > 0
    );
  }
  get pose() {
    return {
      flow: this.flow,
      ends: this.ends,
      grip: p0(this.arm),
      lift: this.angle,
      trail: this.legs,
      dip: p0(this.duck),
      brace: this.lean * p0(this.duck),
      time: this.clock,
      welcome: BN(this.intro),
    };
  }
  tick(e, r, i) {
    let o = r / zn(i, 550, 1050);
    if (this.intro >= 0) {
      if (
        ((this.stored = zn(this.stored + o, -0.82, 0.82)),
        Math.abs(this.stored) > 0.012 && (this.skip = !0),
        this.skip
          ? this.intro < pd
            ? ((this.intro = Math.max(0.72, this.intro) + Math.min(0.06, e) * 3.7),
              this.intro >= 1.5 && (this.intro = mf))
            : (this.intro += Math.min(0.06, e) * 4.2)
          : (this.intro += Math.min(0.12, e)),
        this.intro < mf)
      )
        return this.pose;
      ((this.intro = -1), (o = this.stored), (this.stored = 0));
    }
    (o !== 0 &&
      (this.impulse * o < 0 && (this.impulse = 0), (this.impulse = zn(this.impulse + o, -0.49, 0.49))),
      o < 0
        ? ((this.air *= Math.exp(10 * o)),
          (this.draft = Math.min(0.9, this.draft - o)),
          this.draft > 0.048 && (this.cover = Math.max(this.cover, 0.55 + 0.25 * zn(this.draft * 3))))
        : o > 0 &&
          ((this.air = Math.min(0.85, this.air + o)),
          (this.draft *= Math.exp(-11 * o)),
          this.air > 0.024 && (this.cover = 0)),
      this.air > 0.024 && this.cover <= 0 && ((this.holding = !0), o > 0 && (this.holdSeconds = 0.56)));
    let l = Math.min(0.65, e);
    for (; l > 0;) {
      let c = Math.min(0.008, l);
      ((l -= c), (this.impulse *= Math.exp(-c / 0.22)), Math.abs(this.impulse) < 0.002 && (this.impulse = 0));
      let u = Math.max(0, Math.abs(this.impulse) - 0.0055),
        p = Math.sign(this.impulse) * Math.min(1, 1.09 * (1 - Math.exp(-u * 20)));
      ((this.flow += (p - this.flow) * (1 - Math.exp(-c / 0.054))),
        (this.velocity += (304 * (this.flow - this.ends) - 26 * this.velocity) * c),
        (this.ends = zn(this.ends + c * this.velocity, -1, 1)),
        !this.impulse &&
          Math.abs(this.flow) + Math.abs(this.ends) + Math.abs(this.velocity) * 0.08 < 0.006 &&
          (this.flow = this.ends = this.velocity = 0));
      let m = this.cover > 0;
      ((this.holdSeconds = m ? 0 : Math.max(0, this.holdSeconds - c)),
        (this.draft *= Math.exp(-c / 0.25)),
        this.draft < 0.003 && (this.draft = 0),
        (this.air *= Math.exp(-c / (m ? 0.071 : this.duck > 0 ? 0.44 : 0.29))),
        this.air < 0.003 && (this.air = 0));
      let g = 1 - Math.exp(-Math.pow(Math.max(0, this.air - 0.012) / 0.24, 1.25));
      this.arm = zn(this.arm + c * (this.holding && this.duck === 0 ? 3.45 : m ? -4.15 : -2.42));
      let f = this.arm === 1 ? g : 0,
        b = f > this.angle ? 13 : m ? 17 : 11;
      ((this.speed += (b * b * (f - this.angle) - 1.87 * b * this.speed) * c),
        (this.angle = zn(this.angle + this.speed * c)),
        (this.legs += (this.angle - this.legs) * (1 - Math.exp(-c / 0.087))),
        (this.clock += c),
        this.holdSeconds === 0 &&
          this.air < 0.012 &&
          this.angle < 0.01 &&
          this.legs < 0.018 &&
          ((this.speed = this.angle = this.legs = 0), (this.holding = !1)));
      let y = m && !this.holding && this.arm === 0;
      (y && (this.cover = Math.max(0, this.cover - c)),
        (this.duck = zn(this.duck + c * (y ? 3.3 : this.holding ? -5.4 : -2.85))));
      let v = y ? 0.21 + 0.79 * (1 - Math.exp(-this.draft * 6)) : 0;
      ((this.lean += (v - this.lean) * (1 - Math.exp(-c / 0.139))), this.duck === 0 && (this.lean = 0));
    }
    return (this.active || (this.clock = 0), this.pose);
  }
};
export function layoutBuddy(e, r, i, o) {
  let l = e < 640 ? zn(Math.min(e * 0.224, r * 0.134), 66, 87) : zn(Math.min(e * 0.113, r * 0.135), 81, 115),
    c = Math.min(l / 361, Math.max(0.12, (o - 6) / 366)),
    u = i / 2,
    p = ci(u * (1 - Math.sin(0.61)), u * (1 - Math.cos(0.61))),
    m = (i - p.y - 1) / c;
  return { ceiling: m - (o - 3) / c, scale: c, pin: p, floor: m, center: -90 - p.x / c };
}
function TN(e, r, i) {
  let o = r.x - e.x,
    l = r.y - e.y,
    c = Math.max(1, Math.hypot(o, l)),
    u = zn(c / 0.91, 108, 119),
    p = u * 0.53,
    m = u - p,
    g = (p * p - m * m + c * c) / (2 * c),
    f = Math.sqrt(Math.max(0, p * p - g * g)) * i;
  return ci(e.x + (g * o - f * l) / c, e.y + (g * l + f * o) / c);
}
function LN(e, r) {
  let { grip: i, lift: o, trail: l, time: c } = r,
    u = Math.sin(4.2 * c + 0.22) * 0.6 + Math.sin(2.6 * c) * 0.4,
    p = r.brace || 0,
    m = r.rest ?? hf,
    g = m.breath,
    f = 11 * p,
    b = m.sink,
    y = m.shoulders + 0.142 * i + (0.083 + 0.009 * u) * o + 0.067 * p,
    v = m.roll + 0.017 * i - 0.036 * l,
    S = ci(
      e.center + m.sway + 5 * i - (10 + 0.9 * u) * l,
      e.floor - 164 + b + f + 10 * i - (3.8 + 0.7 * u) * l,
    ),
    j = ml(S, 41, -102 - g, y),
    L = ci(-10, -13),
    z = ci(Ko(j.x + 9 + m.wrist, L.x, i), Ko(j.y + 103 + 0.34 * g, L.y, i) - 9 * Math.sin(i * Math.PI)),
    U = TN(j, z, 0.39 + 0.6 * i),
    B = ml(S, 1, -132 - g, y),
    H = 0.57 * m.shoulders + m.neck + 0.075 * i + (0.019 + 0.007 * u) * o + 0.092 * p,
    Z = (k) => {
      let W = k ? 1 : -1,
        J = ml(S, W * 22, 1, v),
        ae = ci(e.center + (k ? 36 : -20), e.floor - 24),
        ue = J.x - (e.center + W * 22),
        ve = Math.max(0, -W * m.weight),
        pe = ci(
          J.x +
            (k ? 8 : 2) -
            0.54 * ue -
            ve * (k ? 10 : 7) +
            (k ? 7 : -5) * (i + 0.55 * l) +
            (k ? 15 : -12) * p,
          J.y + (ae.y - J.y) * (75 / 139) - 1.6 * ve,
        ),
        de = Math.atan2(J.x - pe.x, pe.y - J.y) + Math.atan2(k ? 8 : 2, 75),
        _ = Math.atan2(pe.x - ae.x, ae.y - pe.y) + Math.atan2(k ? 6 : 0, 64),
        R = Math.hypot(J.x - pe.x, J.y - pe.y) / Math.hypot(k ? 8 : 2, 75),
        N = Math.hypot(pe.x - ae.x, pe.y - ae.y) / Math.hypot(k ? 6 : 0, 64);
      return { joint: J, knee: pe, ankle: ae, thigh: de, shin: _, ankleAngle: 0, upper: R, lower: N };
    };
  return {
    hip: S,
    chest: ml(S, 0, -g, y),
    roll: v,
    weight: m.weight,
    footPressure: m.weight + 0.26 * i - 0.5 * l,
    neck: B,
    shoulder: j,
    elbow: U,
    hand: z,
    headAngle: H,
    waistAngle: y,
    near: Z(!0),
    far: Z(!1),
  };
}
var RN = [
    [15, -39, 30.5, 15.13, -0.24, 1.3],
    [19, -33, 29, 16.91, -0.09, 2.8],
    [22, -33, 28, 15.13, 0.11, 3.9],
    [17, -36, 25.5, 14.24, 0.17, 5.4],
    [21, -41, 30, 13.35, -0.16, 1.1],
    [19, -40, 28, 12.46, 0.07, 2.35],
    [17, -38, 28.5, 8.01, 0.26, 5.35],
    [22, -37, 26.5, 6.23, 0.21, 0.35],
    [15, -38, 32.5, 3.56, 0.02, 2.85],
    [17, -36, 29, 2.05, 0.34, 3.85],
    [21, -34, 25, 1.78, -0.09, 2.13],
  ],
  _N = [
    [20, -33, 21.5, 8.7, -0.09, 3.58],
    [21, -34, 29.5, 9.57, 0.12, 4.7],
    [24, -35, 27.5, 8.7, 0.035, 2.8],
    [20, -32, 22, 6.96, -0.035, 5.65],
    [21, -35, 31, 3.48, 0.065, 1.25],
    [20, -36, 27.5, 2.61, 0.12, 3.13],
    [23, -36, 28, 1.57, -0.09, 1.72],
  ],
  ON = ["#2b1f1b", "#35251f", "#3c2a23", "#49332b", "#402d26", "#533c31"],
  $N = ["#735849", "#835f48", "#94715b", "#a47c5c", "#785849"];
function FN(e, r, i, o, l, c) {
  let [u, p, m, , g, f] = e,
    { time: b } = o,
    y = o.flow || 0,
    v = o.ends || 0,
    S = f + r * 0.69,
    j = r < 0,
    L = (m - (c ? 0 : 1)) * (1 + r * 0.052 * Math.cos(f)),
    z = 15,
    U = r * [0.07, 0.46, 0.7, 0.84, 0.2, 0.39, 0.15, 0.61, 0.94, 0.77, 0.31][i],
    B = c ? r * (u - 5.5) : U * 15.1,
    H = p - (c ? 4 : 2),
    Z = 0,
    k = [{ x: B, y: H, z: Z }],
    W = zn(Math.abs(y) * 0.4 + Math.abs(v) * 0.6),
    J = c
      ? (j ? [0.05, 0.105, 0.093, 0.05, 0.33, 0.18, 0.29] : [0.016, 0.07, 0.045, 0.02, 0.14, 0.08, 0.11])[i]
      : i === 6
        ? 0.76
        : i === 10
          ? 0.62
          : 1;
  for (let ae = 1; ae <= z; ae++) {
    let ue = (ae - 0.5) / z,
      ve = zn(Ko(y, v, 0.16 + 0.84 * ue), -1, 1),
      pe = 1 - Math.pow(1 - Math.max(0, ve), 1.48),
      de = Math.max(0, -ve),
      _ = S + ue * 11.8,
      R = Math.sin(_ + W * Math.sin(7.4 * b - 6 * ue + S) * 0.83),
      N = (c ? 0.29 : 0.94 - Math.abs(U) * 0.7) * Math.exp(-3.3 * ue),
      D = 0.16 * Math.sin(7.2 * b - 6.6 * ue + S) + 0.12 * Math.sin(4.3 * b - 4.4 * ue + r * 0.35),
      X =
        r *
        (N +
          (c ? 0.069 : 0.108) +
          g * 0.48 +
          0.44 * R +
          0.12 * Math.cos(ue * 7.1 + S) +
          0.08 * Math.sin(5.8 * ue) +
          0.39 * Math.max(0, (ue - 0.56) / 0.44)),
      le =
        r * (0.04 + g * 0.32 + 0.156 * R + 0.72 * N + D * 0.62) +
        0.63 * ue +
        0.32 * Math.sin(5 * ue + b * 6.2 - i * 0.05) * ue,
      M = c
        ? r *
          (2.38 +
            0.4 * ue -
            0.12 * g +
            0.145 * R +
            D * (0.87 + ue * 0.36) +
            0.38 * Math.cos(ue * 8.4 + b * 5.35 + r * 0.28))
        : -(
            2.63 +
            0.21 * U -
            0.26 * g -
            0.13 * Math.sin(Math.PI * ue) +
            0.15 * R +
            D * 0.61 +
            0.45 * Math.cos(ue * 7.15 + b * 5.1 + U * 0.62)
          ),
      be = pe * J * (0.97 + 0.042 * ue),
      T = Ko(Ko(X, le, de), M, be),
      w =
        (0.69 + 0.21 * Math.cos(S + i)) * Math.sin(ue * 6.08 + S) * (1.25 - 1.11 * de - 1.07 * pe) +
        pe * (0.91 + 0.073 * Math.cos(S) + (c ? 0.042 : 0)),
      ne = L / z,
      me = ne * Math.cos(w),
      Pe = me * Math.cos(T);
    Pe < 0 && (Pe *= zn((l + H) / 15));
    let Te = Math.sign(Math.sin(T)) * Math.sqrt(Math.max(0, me * me - Pe * Pe));
    (c && r * (B + Te) < 19 && H < -4 && (Te = r * 19 - B),
      (B += Te),
      (H += Pe),
      (Z += ne * Math.sin(w)),
      k.push({ x: B, y: H, z: Z }));
  }
  return k;
}
function qN(e, r, i, o, l, c) {
  let opacity = e.globalAlpha,
    u = r.length - 1,
    p = [],
    m = [],
    g = [],
    f = [];
  for (let L = 0; L <= u; L++) {
    let z = r[Math.max(0, L - 1)],
      U = r[Math.min(u, L + 1)],
      B = r[L],
      H = U.x - z.x,
      Z = U.y - z.y,
      k = 1 / (Math.hypot(H, Z) || 1),
      W = L / u,
      J = i * (1 - 0.22 * W - 0.78 * W * W) * (1 + B.z * 0.003),
      ae = Z * k * J,
      ue = -H * k * J;
    (p.push({ x: B.x + ae, y: B.y + ue }), m.push({ x: B.x - ae, y: B.y - ue }));
    let ve = 0.12 + 0.34 * Math.sin(W * 6 + c);
    (g.push({ x: B.x + ae * ve, y: B.y + ue * ve }), f.push({ x: B.x + ae * 0.72, y: B.y + ue * 0.72 }));
  }
  let b = (L) => {
    for (let z = 1; z < u; z++) {
      let U = L[z],
        B = L[z + 1];
      e.quadraticCurveTo(U.x, U.y, (U.x + B.x) * 0.5, (U.y + B.y) * 0.5);
    }
    e.lineTo(L[u].x, L[u].y);
  };
  (e.beginPath(), e.moveTo(p[0].x, p[0].y), b(p), b(m.reverse()), e.closePath());
  let y = r[0],
    v = r[u],
    S = e.createLinearGradient(y.x, y.y, v.x, v.y);
  if (
    (S.addColorStop(0, o),
    S.addColorStop(0.46, o),
    S.addColorStop(0.79, o + "b4"),
    S.addColorStop(1, o + "12"),
    (e.fillStyle = S),
    e.fill(),
    i < 1.3)
  )
    return;
  let j = (L, z, U) => {
    (e.beginPath(),
      e.moveTo(L[0].x, L[0].y),
      b(L),
      (e.lineWidth = z),
      (e.strokeStyle = l),
      (e.globalAlpha = U * opacity),
      e.stroke());
  };
  (j(g, Math.max(0.56, i * 0.24), 0.32), j(f, 0.59, 0.37), j(p, 0.56, 0.29), (e.globalAlpha = opacity));
}
var Wy = new Map();
function hd(e, r, i, o, l, c = 103, u = 1) {
  if (!o.flow && !o.ends && typeof document < "u") {
    let p = Wy.get(l);
    if (!p) {
      ((p = document.createElement("canvas")), (p.width = 184), (p.height = 162));
      let m = p.getContext("2d");
      m ? (Vy(m, { x: 92, y: 80 }, 0, o, l), Wy.set(l, p)) : (p = void 0);
    }
    if (p) {
      (e.save(), e.translate(r.x, r.y), e.rotate(i), e.scale(u, u), e.drawImage(p, -92, -80), e.restore());
      return;
    }
  }
  Vy(e, r, i, o, l, c, u);
}
function Vy(e, r, i, o, l, c = 103, u = 1) {
  (e.save(),
    e.translate(r.x, r.y),
    e.rotate(i),
    e.scale(u, u),
    (e.lineJoin = "round"),
    (e.lineCap = "round"));
  let p = l ? _N : RN;
  for (let m of [-1, 1])
    for (let g = 0; g < p.length; g++) {
      let f = p[g],
        b = FN(f, m, g, o, c, l),
        y = l ? (g + 2) % 6 : Math.min(4, g % 5);
      qN(e, b, f[3] * (l ? 0.412 : 0.47), ON[y], $N[(g + (m === 1 ? 1 : 0)) % 5], f[5]);
    }
  e.restore();
}
var gl = { w: 448, h: 562, originX: 414, originY: 309 },
  nr = (e, r, i) => ({ x: e, y: r, path: i }),
  UN = nr(
    175,
    208,
    "M157 72 Q177 84 194 70 L213 65 264 96 262 183 217 175 220 208 199 215 131 212 129 196 131 163 135 124 125 108 132 86Z",
  ),
  WN = nr(176, 76, "M132 0H217V63L192 69 191 78Q181 95 162 81L160 68 144 64Z"),
  VN = nr(175, 208, "M132 174 L218 165 219 211 Q210 229 185 225L175 226 154 225 132 216Z"),
  HN = nr(134, 106, "M136 88Q150 92 144 130L137 162Q130 173 110 164L96 155 109 97Z"),
  KN = nr(123, 161, "M110 149 Q133 144 136 157 L132 193 134 210 120 214 105 191Z"),
  XN = nr(
    125,
    209,
    "M118 202L133 202 Q133 208 138 213 Q142 219 144 231 Q143 235 140 232 L136.2 221.5 Q134.3 230 140 238 Q141 242 135 240 Q121.5 234 119 226 L118 216Z",
  ),
  JN = [
    {
      thigh: nr(197, 209, "M175 196L223 201 215 282 Q195 298 180 285L175 236Z"),
      calf: nr(195, 284, "M181 277Q197 267 210 278L216 348 205 353 177 354Z"),
      shoe: nr(195, 348, "M176 344L210 343 239 363 237 381H175Z"),
    },
    {
      thigh: nr(153, 209, "M126 191L164 189 175 200 174 237 159 283Q146 294 127 283Z"),
      calf: nr(145, 284, "M131 277 Q146 268 160 279 L156 355 116 352Z"),
      shoe: nr(139, 348, "M123 344L156 343 163 380H106Z"),
    },
  ],
  YN = nr(221, 113, "M200 100 H243 V127 H200Z");
function Jr(e, r, i, o, l, c = 1, u = !0) {
  (e.save(),
    e.translate(o.x, o.y),
    e.rotate(l),
    e.scale(u ? -1 : 1, c),
    e.translate(-i.x, -i.y),
    e.clip((i.clip ??= new Path2D(i.path))),
    e.drawImage(r, 0, 0),
    e.restore());
}
function Oi(e, r, i, o, l, c) {
  ((e.fillStyle = c), e.beginPath(), e.ellipse(r, i, o, l, 0, 0, Math.PI * 2), e.fill());
}
function Il(e, r, i, o, l, c) {
  if (c <= 0) return;
  (e.save(), e.translate(r, i), e.scale(o, l));
  let u = e.createRadialGradient(0, 0, 0, 0, 0, 1);
  (u.addColorStop(0, "rgba(12,46,46," + c + ")"),
    u.addColorStop(0.6, "rgba(18,62,64," + c * 0.42 + ")"),
    u.addColorStop(1, "rgba(18,62,64,0)"),
    (e.fillStyle = u),
    e.fillRect(-1, -1, 2, 2),
    e.restore());
}
function QN(e, r, i) {
  (e.save(),
    e.translate(r.x + 10, r.y + 13),
    e.rotate(-0.61),
    (e.globalAlpha *= i),
    Il(e, 0, 5, 20, 11, 0.5));
  let o = e.createLinearGradient(0, -15, 0, 10);
  (o.addColorStop(0, "#bb8d78"),
    o.addColorStop(0.32, "#c9957d"),
    o.addColorStop(0.57, "#dca887"),
    o.addColorStop(0.74, "#b57c60"),
    o.addColorStop(1, "#79503e"),
    (e.fillStyle = o),
    e.beginPath(),
    e.moveTo(-9, -17),
    e.quadraticCurveTo(-14, -6, -12, 1),
    e.quadraticCurveTo(0, 7, 11, 1),
    e.quadraticCurveTo(10, -12, 5, -18),
    e.closePath(),
    e.fill(),
    Oi(e, 9, -3, 4.3, 5.2, "#9c684e"),
    (e.strokeStyle = "rgba(87,47,34,.68)"),
    (e.lineWidth = 0.73));
  for (let l = 0; l < 4; l++) {
    let c = -11.8 + 5.55 * l,
      u = [9, 11.7, 12.4, 10.8][l];
    (e.beginPath(),
      e.roundRect(c, -3.9, 6, u, [1.6, 1.6, 3, 3]),
      (e.fillStyle = o),
      e.fill(),
      e.stroke(),
      Oi(e, c + 2.6, u - 6.4, 1.5, 1.75, "#daa88e"));
  }
  e.restore();
}
var ZN = [
  [174, 140, 245, 225, 36],
  [173, 142, 243, 224, 35],
  [159, 138, 240, 218, 32],
  [159, 123, 241, 202, 29],
  [178, 72, 253, 164, 22],
  [176, 46, 240, 141, 14],
  [174, 23, 241, 116, 8],
  [169, 6, 230, 104, 4],
];
function eA(e, r, i, o, l) {
  let c = o >= 16,
    [u, p, m, g, f] = c ? ZN[o - 16] : [175, 11, 221, 113, 0],
    b = r.frame(o),
    y = i.center + 175 - f,
    v = i.floor - 372;
  (Il(e, i.center - f, i.floor + 1, c ? 125 : 94, c ? 13 : 12, 0.3),
    Il(e, i.center - f, i.floor, 65, 5, 0.19));
  let S = c ? [1, 1, 1.05, 1.07, 1.04, 1, 1, 0.97][o - 16] : 1,
    j = c ? [0, -0.03, 0.115, 0.19, 0.06, 0.025, 0, 0][o - 16] : 0,
    L = { x: y - u - 1, y: v + p + 65 * S };
  (hd(e, L, j, l, !1, 102, S), e.save(), e.translate(y, v), e.scale(-1, 1), e.drawImage(b, 0, 0));
  function z(U, B, H, Z, k) {
    (e.save(),
      e.translate(2 * B, 0),
      e.scale(-1, 1),
      e.drawImage(U, B - Z / 2, H - k / 2, Z, k, B - Z / 2, H - k / 2, Z, k),
      e.restore());
  }
  return (
    e.restore(),
    hd(e, L, j, l, !0, 102, S),
    e.save(),
    e.translate(y, v),
    e.scale(-1, 1),
    (o === 15 || o === 14 || o === 4) &&
      (e.save(), e.beginPath(), e.rect(85, 39, 58, 73), e.clip(), e.drawImage(b, 0, 0), e.restore()),
    z(b, m, g, c ? 46 : 42, c ? 26 : 24),
    e.restore(),
    { neck: { x: y - u, y: v + p + 65 } }
  );
}
// The portrait is opaque over most of the hair. Anchor the shorter locks
// close to its outline and expose the moving tips, with the face above them.
const buddyShortHair = (() => {
  // x and y relative to the neck, original strand, lean, curl, half width.
  const crown = [
    [-16, -40, 1, -0.68, 0.41, 4.45],
    [-13, -45, 0, -0.66, 0.45, 5.8],
    [-11, -46, 4, -0.63, 0.64, 5.9],
    [-8, -48, 2, -0.59, 0.55, 5.55],
    [-5, -48, 0, -0.52, 0.52, 6.1],
    [-1, -49, 8, -0.42, 0.59, 5.6],
    [2, -48, 6, -0.48, 0.4, 5.7],
    [6, -47, 5, -0.39, 0.48, 5.25],
    [9, -44, 9, -0.47, 0.48, 4.35],
    [12, -41, 7, -0.29, 0.5, 4.25],
    [14, -39, 2, -0.31, 0.51, 3.15],
    [-13, -44, 8, -0.84, 0.54, 1.45],
    [-5, -49, 8, -0.69, 0.6, 1.42],
    [0, -49, 9, -0.48, 0.57, 1.26],
    [7, -46, 4, -0.17, 0.66, 1.29],
    [-15, -42, 5, -0.46, 0.57, 1.95],
    [-8, -45, 6, -0.84, 0.41, 2.33],
    [-2, -48, 2, -0.33, 0.73, 2.17],
    [5, -46, 0, -0.65, 0.36, 1.87],
  ];
  const sides = [
    [19, -38, 0, 0.32, 0.34, 4.9],
    [18, -31, 1, 0.43, 0.35, 4.6],
    [20, -29, 2, 0.2, 0.38, 4.8],
    [17, -24, 3, 0.32, 0.36, 4.25],
    [16, -23, 5, 0.24, 0.31, 3.55],
    [19, -33, 4, 0.49, 0.36, 1.45],
    [19, -26, 6, 0.17, 0.44, 1.25],
    [20, -33, 2, 0.29, 0.53, 1.5],
  ];
  function draw(ctx, neck, angle, pose, clearance) {
    const time = pose.time || 0,
      force = pose.flow || 0,
      lag = pose.ends || 0;
    const body = pose.rest;
    const sway = body ? -(body.wrist + 2.8 * body.weight - 0.74 * body.breath) * 0.062 : 0;
    const idle = body && !force && !lag ? Math.min(0.28, Math.abs(sway)) : 0;
    const pressure = Math.max(Math.abs(force), Math.abs(lag));
    if (pressure < 0.002 && idle < 0.014) return;
    const air = zn(0.35 * force + 0.65 * lag, -1, 1);
    const amplitude = 1 - (1 - Math.abs(air)) ** 2;
    const up = air > 0 ? amplitude : 0,
      down = air < 0 ? amplitude : 0;
    const swell = Math.sin(time * 7.3 - 0.65) * 0.75 + 0.25 * Math.sin(time * 12.4);
    const topRoom = zn((clearance - 61) / 20);
    const phase = time * 7.4;
    ctx.save();
    ctx.translate(neck.x, neck.y);
    ctx.rotate(angle);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // The curves use constant segment lengths. Changes in depth let wavy
    // hair lift without stretching its ends. Tips follow the roots with a lag.
    function lock(row, index, side) {
      const [x0, y0, id, lean, curl, radius] = row;
      const bank = side ? _N : RN,
        template = bank[id];
      const seed = template[5] + index * 2.41 + side * 0.77;
      const spring = 0.13 * Math.sin(seed + time * 6.3) + 0.06 * Math.sin(seed * 0.9 + time * 10);
      let x = x0 * (side || 1),
        y = y0,
        z = 0;
      const points = [{ x, y, z }],
        n = 12,
        step = template[2] / n;
      const fly = side ? 0 : zn(up * topRoom * (0.985 + 0.015 * Math.cos(seed)) + idle * 1.76);
      let base;
      if (!side) {
        base =
          lean * 0.76 +
          0.053 * Math.cos(seed) +
          up * (0.185 * swell + spring * 0.56) -
          0.77 * (1 - fly) -
          0.54 * sway;
      } else {
        base = side * (Math.PI - lean * 0.78) + down * (-0.13 + 0.12 * swell + spring * 0.56);
      }
      for (let i = 0; i < n; i++) {
        const p = (i + 0.5) / n;
        const wave = Math.sin(phase - 4.3 * p - x0 * 0.083);
        const bend = curl * Math.cos(6.4 * p + seed * 0.86 + wave * 0.77);
        const flex = (0.28 * wave + 0.14 * Math.sin(4.9 * time - 2.3 * p + seed) + 0.62 * (lag - force)) * p;
        let axis, depth;
        if (!side) {
          axis =
            base +
            bend * 0.45 +
            0.32 * Math.sin(7 * p + 0.22 + seed * 0.038) +
            0.23 -
            0.62 * p * p -
            0.89 * Math.pow(p, 5) +
            flex * up;
          depth = 0.19 + (1 - fly) * 1.17 + 0.16 * Math.sin(seed - 5.3 * p + time * 4.4) + up * 0.2 * wave;
        } else {
          const liftAngle = side * (0.235 + 0.09 * Math.cos(phase * 0.78)) - 0.18;
          axis =
            base +
            (liftAngle - base) * up +
            side * bend * 0.71 +
            flex * amplitude * 0.68 +
            side * down * 0.31 * Math.sin(6 * p + 2.5);
          depth =
            0.91 -
            0.74 * down -
            0.33 * up +
            0.16 * Math.sin(seed + 5.1 * p + wave) +
            0.59 * Math.sin(up * Math.PI);
        }
        const ds = step * Math.cos(depth);
        x += Math.sin(axis) * ds;
        y -= Math.cos(axis) * ds;
        y = Math.max(y, -clearance + 3);
        z += Math.sin(depth) * step;
        points.push({ x, y, z });
      }
      const tone = (index + (side > 0 ? 1 : 0)) % 5;
      qN(ctx, points, radius * 1.13, ON[tone], $N[(tone + 2) % 5], seed);
    }
    if (up > 0.01 || idle > 0.014) {
      for (let i = 0; i < crown.length; i++) {
        ctx.globalAlpha = zn(3.1 * up + 3 * idle);
        lock(crown[i], i, 0);
      }
    }
    if (pressure > 0.005) {
      for (const s of [-1, 1])
        for (let i = 0; i < sides.length; i++) {
          ctx.globalAlpha = zn(2.5 * amplitude);
          lock(sides[i], i, s);
        }
    }
    ctx.restore();
  }
  return draw;
})();

function buddyChinPose(body, t, grip) {
  const { shoulder: s, neck: n } = body,
    release = 1 - p0(zn(grip || 0));
  if (release === 0) return body;
  const swing = (body.hand.x - s.x - 9) * 0.55;
  const lower = body.hand.y - s.y - 103;
  const bend = p0(t);
  const elbow = ci(
    Ko(s.x + 11 + 0.2 * swing, s.x - 1.75, bend),
    Ko(s.y + 55, s.y + 37, bend) + 0.6 * Math.sin(t * Math.PI),
  );
  const drop = ci(s.x + 8.85 + swing, s.y + 103 + lower);
  const target = ml(n, 12, 16, body.headAngle + 0.04);
  const reach = Math.sin(Math.PI * t);
  const wrist = ci(
    Ko(drop.x, target.x, t) - 12.2 * reach,
    elbow.y + Ko(drop.y - s.y - 55, target.y - s.y - 37, 0.5 - 0.5 * Math.cos(Math.PI * t)),
  );
  body.elbow = ci(Ko(body.elbow.x, elbow.x, release), Ko(body.elbow.y, elbow.y, release));
  body.hand = ci(Ko(body.hand.x, wrist.x, release), Ko(body.hand.y, wrist.y, release));
  body.headAngle += 0.118 * t;
  return body;
}
let buddyHandSurface;
// Skin the wrist with the same articulated hand as the fingers gather.
// Atlas rows 0–7 are the chin gesture, rows 8–9 close around the launcher.
function buddyPalm(ctx, actor, wrist, rotation, thought, grip) {
  const img = _l("palm"),
    t = zn(thought || 0),
    reach = zn((grip - 0.31) / 0.68);
  const close = p0(reach),
    angle = Ko(rotation + 0.042, -0.61, grip * 0.65);
  if (!(img.complete && img.naturalWidth)) {
    const hold = zn((grip - 0.69) / 0.29);
    ctx.save();
    ctx.globalAlpha = 1 - hold;
    Jr(ctx, actor, XN, wrist, Ko(rotation, -0.63, grip), 1 - 0.28 * hold);
    ctx.restore();
    QN(ctx, wrist, hold);
    return;
  }
  const mix = p0(zn(t > 0 ? (t - 0.04) / 0.11 : (grip - 0.12) / 0.24));
  if (mix === 0) {
    Jr(ctx, actor, XN, wrist, rotation, 1);
    return;
  }
  const lift = t > 0;
  const tile = lift ? Math.round(t * 63) : 64 + Math.round(close * 15);
  let twist;
  if (lift) {
    const q = tile / 63;
    const ex = 52 - 12.75 * p0(q),
      ey = 161 - 18 * p0(q) + 0.6 * Math.sin(Math.PI * q);
    const wx = Ko(49.85, 1 + 12 * Math.cos(0.04) - 16 * Math.sin(0.04), q) - 12.2 * Math.sin(Math.PI * q);
    const wy =
      ey + Ko(48, 76 + 16 * Math.cos(0.04) + 12 * Math.sin(0.04) - 143, 0.5 - 0.5 * Math.cos(Math.PI * q));
    twist = rotation + 0.042 - Math.atan2(ex - wx, wy - ey);
  } else {
    twist = angle;
    if (close > 0.02) Il(ctx, wrist.x + 12, wrist.y + 18, 18, 11, 0.41 * close);
  }
  // Combine the two sides of the wrist in premultiplied color. The sleeve
  // stays opaque even when the change of pose lands between two frames.
  const composite = mix < 1;
  if (composite && !buddyHandSurface) {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 160;
    buddyHandSurface = canvas.getContext("2d");
  }
  const target = (composite && buddyHandSurface) || ctx;
  target.save();
  if (target !== ctx) {
    target.clearRect(0, 0, 160, 160);
    target.translate(80, 80);
    target.scale(2, 2);
    target.globalAlpha = 1 - mix;
    Jr(target, actor, XN, { x: 0, y: 0 }, rotation, 1);
    target.globalCompositeOperation = "lighter";
    target.globalAlpha = mix;
  } else target.translate(wrist.x, wrist.y);
  target.rotate(twist);
  target.scale(-1, 1);
  target.drawImage(img, 160 * (tile % 8), 160 * Math.floor(tile / 8), 160, 160, -40, -40, 80, 80);
  target.restore();
  if (target !== ctx) ctx.drawImage(target.canvas, wrist.x - 40, wrist.y - 40, 80, 80);
}
// Track only the real pending request. The short lead-in keeps instant replies still.
export function thinkAmount(signal, now, still) {
  const start = signal.changed + (signal.pending ? 145 : 0);
  const dt = zn(now - Math.max(start, signal.last), 0, 70);
  signal.last = now;
  signal.value = still ? 0 : zn(signal.value + dt / (signal.pending ? 590 : -490));
  return p0(signal.value);
}

export function drawBuddy(e, r, i, o, l = !1, c) {
  let { actor: u, clear: p } = r,
    m = buddyChinPose(LN(i, o), o.thought || 0, o.grip),
    { hip: g, neck: f, headAngle: b, waistAngle: y, hand: v, shoulder: S, elbow: j } = m,
    { grip: L } = o,
    { w: z, h: U, originX: B, originY: H } = gl,
    Z = c !== void 0;
  if (
    (e.clearRect(0, 0, Z ? 336 : z, Z ? 384 : U),
    e.save(),
    Z ? (e.translate(175, 0), e.scale(-1, 1)) : e.translate(B, H),
    (e.imageSmoothingEnabled = !0),
    (e.imageSmoothingQuality = "high"),
    o.welcome != null)
  ) {
    let de = eA(e, r, i, o.welcome, o);
    return (e.restore(), de);
  }
  (Z || Il(e, i.center - 1 + 4 * m.footPressure, i.floor + 1, 94, 12, 0.3));
  for (let [de, _] of [m.far, m.near].entries()) {
    let R = JN[de];
    (Z || Il(e, _.ankle.x, i.floor + 1, 35, 5, 0.29 + (de === 1 ? 1 : -1) * m.footPressure * 0.059),
      Oi(e, _.joint.x, _.joint.y, 20, 20, "#35353d"),
      Oi(e, _.knee.x, _.knee.y, 13.8, 13.8, "#33333a"),
      Oi(e, _.ankle.x, _.ankle.y, 10, 9, "#57545a"),
      Jr(e, p, R.thigh, _.joint, _.thigh, _.upper),
      Jr(e, p, R.calf, _.knee, _.shin, _.lower),
      Jr(e, p, R.shoe, _.ankle, _.ankleAngle));
  }
  let k = Math.min(106, f.y - (i.ceiling ?? -300) - 7);
  (hd(e, f, b, o, !1, k),
    Jr(e, p, VN, g, y + m.roll),
    Jr(e, p, UN, m.chest, y),
    hd(e, f, b, o, !0, k),
    Jr(e, u, YN, ml(m.chest, -46, -95, y), y, 1, Z));
  let W = c ?? o.rest?.eyes ?? 0;
  Z || buddyShortHair(e, f, b, o, k);
  Jr(e, W ? r.frame(24 + W) : u, WN, f, b, 1, Z);
  let J = Math.atan2(S.x - j.x, j.y - S.y) + 0.1974,
    ae = Math.atan2(j.x - v.x, v.y - j.y) - 0.042,
    ue = Math.hypot(j.x - S.x, j.y - S.y),
    ve = Math.hypot(v.x - j.x, v.y - j.y);
  (Oi(e, S.x, S.y, 12.5, 14, "#192e36"),
    Oi(e, j.x, j.y, 12.6, 12.6, "#192e36"),
    Jr(e, u, HN, S, J, ue / 55.9),
    Jr(e, u, KN, j, ae, (ve + 1.25) / 48.04));
  return (buddyPalm(e, u, v, ae, o.thought, L), e.restore(), m);
}
export { Gu as ScrollMotion, IN as RestMotion, gl as CANVAS, Qf as restPose, _l as characterImage };
