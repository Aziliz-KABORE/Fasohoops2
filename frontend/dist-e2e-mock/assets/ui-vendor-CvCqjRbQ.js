import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { f as t } from './react-vendor-B2Bxnvr1.js';
var n = e(t(), 1),
  r = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join(`-`).toLowerCase();
function i(e, t, n = []) {
  if (t == null) throw Error(`[lucide]: iconNode is required when icon name is used`);
  return { name: r(e), size: 24, node: t, ...(n.length > 0 ? { aliases: n } : {}) };
}
var a = (e) => {
    let t = ``,
      n = !1;
    for (let r of e)
      r === `-` || r === `_` || r <= ` `
        ? (n = t.length > 0)
        : (t.length === 0 ? (t += r.toLowerCase()) : (t += n ? r.toUpperCase() : r), (n = !1));
    return t;
  },
  o = (e) => {
    let t = a(e);
    return t.charAt(0).toUpperCase() + t.slice(1);
  },
  s = (...e) => {
    let t = new Set();
    for (let n of e) if (typeof n == `string`) for (let e of n.split(/\s+/)) e && t.add(e);
    return [...t].join(` `);
  },
  c = {
    xmlns: `http://www.w3.org/2000/svg`,
    width: 24,
    height: 24,
    viewBox: `0 0 24 24`,
    fill: `none`,
    stroke: `currentColor`,
    'stroke-width': 2,
    'stroke-linecap': `round`,
    'stroke-linejoin': `round`,
  };
function l(e) {
  return e != null;
}
function u(e, t = {}) {
  let n = t.attributeNames ?? {},
    r = (e) => n[e] ?? e,
    i = e.size ?? e.width ?? c.width,
    a = e.size ?? e.height ?? c.height,
    o =
      e.aliases?.filter((e) => typeof e == `string` && e.trim() !== ``).map((e) => `lucide-${e}`) ??
      [],
    u = [...(e.name ? [`lucide-${e.name}`] : []), ...o],
    d = t.className?.split(` `).filter(Boolean) ?? [],
    f = t.includeDefaultClasses === !1 ? s(...d) : s(`lucide`, ...u, ...d),
    p = t.strokeWidth ?? c[`stroke-width`];
  if (t.absoluteStrokeWidth) {
    let n =
      (Number(p) * Number(e.size ?? e.width ?? c.width)) / Number(t.size ?? t.width ?? c.width);
    Number.isFinite(n) && (p = n);
  }
  return [
    `svg`,
    {
      ...Object.entries(c).reduce((e, [t, n]) => ((e[r(t)] = n), e), {}),
      ...(`color` in t && t.color && { [r(`stroke`)]: t.color }),
      ...(`size` in t && l(t.size) && { [r(`width`)]: t.size, [r(`height`)]: t.size }),
      ...(`width` in t && l(t.width) && { [r(`width`)]: t.width }),
      ...(`height` in t && l(t.height) && { [r(`height`)]: t.height }),
      [r(`stroke-width`)]: p,
      ...(f && { [r(`class`)]: f }),
      [r(`viewBox`)]: `0 0 ${i} ${a}`,
      ...(t.hasA11yProp === !1 ? { [r(`aria-hidden`)]: `true` } : {}),
      ...(`attributes` in t && t.attributes),
    },
    e.node.map((e) => {
      let [n, i, a] = e,
        o = t.nonScalingStroke ? { [r(`vector-effect`)]: `non-scaling-stroke`, ...i } : i;
      return a ? [n, o, a] : [n, o];
    }),
  ];
}
function d(e, t = {}) {
  return u(e, {
    ...t,
    attributeNames: {
      ...t.attributeNames,
      class: `className`,
      'stroke-width': `strokeWidth`,
      'stroke-linecap': `strokeLinecap`,
      'stroke-linejoin': `strokeLinejoin`,
      'vector-effect': `vectorEffect`,
    },
  });
}
var f = (e) => {
    if (typeof e != `object` || !e) return !1;
    for (let t in e)
      if (
        Object.prototype.hasOwnProperty.call(e, t) &&
        (t.startsWith(`aria-`) || t === `role` || t === `title`) &&
        e[t] != null
      )
        return !0;
    return !1;
  },
  p = (0, n.createContext)({}),
  ee = () => (0, n.useContext)(p),
  m = (0, n.forwardRef)(
    (
      {
        color: e,
        size: t,
        width: r,
        height: i,
        strokeWidth: a,
        absoluteStrokeWidth: o,
        nonScalingStroke: c,
        className: l = ``,
        children: u,
        iconNode: p = [],
        icon: m = { node: p, aliases: [], size: 24 },
        ...h
      },
      g,
    ) => {
      let {
          size: _ = 24,
          strokeWidth: v = 2,
          absoluteStrokeWidth: y = !1,
          nonScalingStroke: b = !1,
          color: x = `currentColor`,
          className: S = ``,
        } = ee() ?? {},
        C = f(h),
        [w, T, E = []] = d(m, {
          color: e ?? x,
          width: r ?? t ?? _,
          height: i ?? t ?? _,
          strokeWidth: a ?? v,
          absoluteStrokeWidth: o ?? y,
          nonScalingStroke: c ?? b,
          className: s(S, l),
          hasA11yProp: C,
          attributes: h,
        });
      return (0, n.createElement)(w, { ref: g, ...T }, [
        ...E.map(([e, t]) => (0, n.createElement)(e, t)),
        ...(Array.isArray(u) ? u : [u]),
      ]);
    },
  );
function h(e, t = [], r = []) {
  let a = typeof e == `string` ? i(e, t, r) : e,
    s = (0, n.forwardRef)(({ className: e, ...t }, r) =>
      (0, n.createElement)(m, { ref: r, icon: a, className: e, ...t }),
    );
  return (a.name && (s.displayName = o(a.name)), s);
}
var g = {
  name: `arrow-left`,
  size: 24,
  node: [
    [`path`, { d: `m12 19-7-7 7-7`, key: `1l729n` }],
    [`path`, { d: `M19 12H5`, key: `x3x0zl` }],
  ],
};
g.node;
var _ = h(g),
  v = {
    name: `arrow-right`,
    size: 24,
    node: [
      [`path`, { d: `M5 12h14`, key: `1ays0h` }],
      [`path`, { d: `m12 5 7 7-7 7`, key: `xquz4c` }],
    ],
  };
v.node;
var y = h(v),
  b = {
    name: `briefcase`,
    size: 24,
    node: [
      [`path`, { d: `M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16`, key: `jecpp` }],
      [`rect`, { width: `20`, height: `14`, x: `2`, y: `6`, rx: `2`, key: `i6l2r4` }],
    ],
  };
b.node;
var x = h(b),
  S = {
    name: `building-complex`,
    size: 24,
    node: [
      [`path`, { d: `M10 12h4`, key: `a56b0p` }],
      [`path`, { d: `M10 8h4`, key: `1sr2af` }],
      [`path`, { d: `M14 21v-3a2 2 0 0 0-4 0v3`, key: `1rgiei` }],
      [
        `path`,
        {
          d: `M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2`,
          key: `secmi2`,
        },
      ],
      [`path`, { d: `M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16`, key: `16ra0t` }],
    ],
    aliases: [`building-2`],
  };
S.node;
var C = h(S),
  w = {
    name: `calendar`,
    size: 24,
    node: [
      [`path`, { d: `M8 2v3`, key: `1ioesn` }],
      [`path`, { d: `M16 2v3`, key: `otl347` }],
      [`rect`, { x: `3`, y: `3`, width: `18`, height: `18`, rx: `2`, key: `h1oib` }],
      [`path`, { d: `M3 9h18`, key: `1pudct` }],
    ],
  };
w.node;
var T = h(w),
  E = { name: `chevron-left`, size: 24, node: [[`path`, { d: `m15 18-6-6 6-6`, key: `1wnfg3` }]] };
E.node;
var D = h(E),
  O = { name: `chevron-right`, size: 24, node: [[`path`, { d: `m9 18 6-6-6-6`, key: `mthhwq` }]] };
O.node;
var te = h(O),
  k = {
    name: `clipboard-list`,
    size: 24,
    node: [
      [`rect`, { width: `8`, height: `4`, x: `8`, y: `2`, rx: `1`, ry: `1`, key: `tgr4d6` }],
      [
        `path`,
        {
          d: `M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2`,
          key: `116196`,
        },
      ],
      [`path`, { d: `M12 11h4`, key: `1jrz19` }],
      [`path`, { d: `M12 16h4`, key: `n85exb` }],
      [`path`, { d: `M8 11h.01`, key: `1dfujw` }],
      [`path`, { d: `M8 16h.01`, key: `18s6g9` }],
    ],
  };
k.node;
var A = h(k),
  j = {
    name: `inbox`,
    size: 24,
    node: [
      [`polyline`, { points: `22 12 16 12 14 15 10 15 8 12 2 12`, key: `o97t9d` }],
      [
        `path`,
        {
          d: `M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11`,
          key: `1gpv7n`,
        },
      ],
    ],
  };
j.node;
var ne = h(j),
  M = {
    name: `lock`,
    size: 24,
    node: [
      [`rect`, { width: `18`, height: `11`, x: `3`, y: `11`, rx: `2`, ry: `2`, key: `1w4ew1` }],
      [`path`, { d: `M7 11V7a5 5 0 0 1 10 0v4`, key: `fwvmzm` }],
    ],
  };
M.node;
var N = h(M),
  P = {
    name: `log-out`,
    size: 24,
    node: [
      [`path`, { d: `m16 17 5-5-5-5`, key: `1bji2h` }],
      [`path`, { d: `M21 12H9`, key: `dn1m92` }],
      [`path`, { d: `M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4`, key: `1uf3rs` }],
    ],
  };
P.node;
var F = h(P),
  I = {
    name: `mail`,
    size: 24,
    node: [
      [`path`, { d: `m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7`, key: `132q7q` }],
      [`rect`, { x: `2`, y: `4`, width: `20`, height: `16`, rx: `2`, key: `izxlao` }],
    ],
  };
I.node;
var re = h(I),
  L = {
    name: `message-square`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z`,
          key: `18887p`,
        },
      ],
    ],
  };
L.node;
var ie = h(L),
  R = {
    name: `moon`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401`,
          key: `kfwtm`,
        },
      ],
    ],
  };
R.node;
var ae = h(R),
  z = {
    name: `phone`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384`,
          key: `9njp5v`,
        },
      ],
    ],
  };
z.node;
var oe = h(z),
  B = {
    name: `search`,
    size: 24,
    node: [
      [`path`, { d: `m21 21-4.34-4.34`, key: `14j7rj` }],
      [`circle`, { cx: `11`, cy: `11`, r: `8`, key: `4ej97u` }],
    ],
  };
B.node;
var V = h(B),
  H = {
    name: `shield-check`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,
          key: `oel41y`,
        },
      ],
      [`path`, { d: `m9 12 2 2 4-4`, key: `dzmm74` }],
    ],
  };
H.node;
var U = h(H),
  W = {
    name: `shield-exclamation-point`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,
          key: `oel41y`,
        },
      ],
      [`path`, { d: `M12 8v4`, key: `1got3b` }],
      [`path`, { d: `M12 16h.01`, key: `1drbdi` }],
    ],
    aliases: [`shield-alert`],
  };
W.node;
var G = h(W),
  K = {
    name: `shield`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z`,
          key: `oel41y`,
        },
      ],
    ],
  };
K.node;
var se = h(K),
  q = {
    name: `sun`,
    size: 24,
    node: [
      [`circle`, { cx: `12`, cy: `12`, r: `4`, key: `4exip2` }],
      [`path`, { d: `M12 2v2`, key: `tus03m` }],
      [`path`, { d: `M12 20v2`, key: `1lh1kg` }],
      [`path`, { d: `m4.93 4.93 1.41 1.41`, key: `149t6j` }],
      [`path`, { d: `m17.66 17.66 1.41 1.41`, key: `ptbguv` }],
      [`path`, { d: `M2 12h2`, key: `1t8f8n` }],
      [`path`, { d: `M20 12h2`, key: `1q8mjw` }],
      [`path`, { d: `m6.34 17.66-1.41 1.41`, key: `1m8zz5` }],
      [`path`, { d: `m19.07 4.93-1.41 1.41`, key: `1shlcs` }],
    ],
  };
q.node;
var ce = h(q),
  J = {
    name: `triangle-exclamation-point`,
    size: 24,
    node: [
      [
        `path`,
        {
          d: `m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3`,
          key: `wmoenq`,
        },
      ],
      [`path`, { d: `M12 9v4`, key: `juzpu7` }],
      [`path`, { d: `M12 17h.01`, key: `p32p05` }],
    ],
    aliases: [`alert-triangle`, `triangle-alert`],
  };
J.node;
var le = h(J),
  Y = {
    name: `trophy`,
    size: 24,
    node: [
      [`path`, { d: `M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2`, key: `pwuv1l` }],
      [`path`, { d: `M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2`, key: `1y54w1` }],
      [`path`, { d: `M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3`, key: `e30mpu` }],
      [`path`, { d: `M4 22h16`, key: `57wxv0` }],
      [`path`, { d: `M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z`, key: `1mhfuq` }],
      [`path`, { d: `M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3`, key: `i0yafy` }],
    ],
  };
Y.node;
var X = h(Y),
  Z = {
    name: `user`,
    size: 24,
    node: [
      [`path`, { d: `M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2`, key: `975kel` }],
      [`circle`, { cx: `12`, cy: `7`, r: `4`, key: `17ys0d` }],
    ],
  };
Z.node;
var ue = h(Z),
  Q = {
    name: `users`,
    size: 24,
    node: [
      [`path`, { d: `M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2`, key: `1yyitq` }],
      [`path`, { d: `M16 3.128a4 4 0 0 1 0 7.744`, key: `16gr8j` }],
      [`path`, { d: `M22 21v-2a4 4 0 0 0-3-3.87`, key: `kshegd` }],
      [`circle`, { cx: `9`, cy: `7`, r: `4`, key: `nufk8` }],
    ],
  };
Q.node;
var de = h(Q),
  $ = {
    name: `wifi-off`,
    size: 24,
    node: [
      [`path`, { d: `M12 20h.01`, key: `zekei9` }],
      [`path`, { d: `M8.5 16.429a5 5 0 0 1 7 0`, key: `1bycff` }],
      [`path`, { d: `M5 12.859a10 10 0 0 1 5.17-2.69`, key: `1dl1wf` }],
      [`path`, { d: `M19 12.859a10 10 0 0 0-2.007-1.523`, key: `4k23kn` }],
      [`path`, { d: `M2 8.82a15 15 0 0 1 4.177-2.643`, key: `1grhjp` }],
      [`path`, { d: `M22 8.82a15 15 0 0 0-11.288-3.764`, key: `z3jwby` }],
      [`path`, { d: `m2 2 20 20`, key: `1ooewy` }],
    ],
  };
$.node;
var fe = h($);
export {
  x as C,
  C as S,
  _ as T,
  ne as _,
  le as a,
  D as b,
  G as c,
  oe as d,
  ae as f,
  N as g,
  F as h,
  X as i,
  U as l,
  re as m,
  de as n,
  ce as o,
  ie as p,
  ue as r,
  se as s,
  fe as t,
  V as u,
  A as v,
  y as w,
  T as x,
  te as y,
};
