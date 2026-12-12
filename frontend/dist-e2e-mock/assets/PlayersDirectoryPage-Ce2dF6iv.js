import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { f as t, r as n, t as r } from './react-vendor-B2Bxnvr1.js';
import { t as i } from './errorMapper-BuITyqPy.js';
import { a, i as o, n as s, r as c, s as l, t as u } from './index-tCJX2I7T.js';
import { _ as d, b as f, l as p, u as m, y as h } from './ui-vendor-CvCqjRbQ.js';
import { i as g, n as _, r as v } from './usePlayersSearch-BvhDlNFi.js';
var y = e(t(), 1);
function b(e, t = 350) {
  let [n, r] = (0, y.useState)(e);
  return (
    (0, y.useEffect)(() => {
      let n = window.setTimeout(() => {
        r(e);
      }, t);
      return () => {
        window.clearTimeout(n);
      };
    }, [e, t]),
    n
  );
}
var x = r();
function S({ title: e = l.states.emptyTitle, description: t, action: n }) {
  return (0, x.jsxs)(c, {
    className: `flex flex-col items-center justify-center py-12 text-center`,
    children: [
      (0, x.jsx)(`div`, {
        className: `mb-3 rounded-full bg-slate-100 p-3 text-slate-500 dark:bg-slate-800 dark:text-slate-300`,
        children: (0, x.jsx)(d, { className: `h-6 w-6`, 'aria-hidden': `true` }),
      }),
      (0, x.jsx)(`h2`, {
        className: `font-serif text-2xl text-brand-navy dark:text-white`,
        children: e,
      }),
      (0, x.jsx)(`p`, {
        className: `mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300`,
        children: t,
      }),
      n ? (0, x.jsx)(`div`, { className: `mt-5`, children: n }) : null,
    ],
  });
}
function C({ page: e, totalPages: t, onPageChange: n }) {
  return t <= 1
    ? null
    : (0, x.jsxs)(`nav`, {
        'aria-label': `Pagination`,
        className: `flex items-center justify-center gap-3 pt-4`,
        children: [
          (0, x.jsxs)(o, {
            variant: `outline`,
            disabled: e <= 0,
            onClick: () => {
              n(e - 1);
            },
            children: [(0, x.jsx)(f, { className: `h-4 w-4`, 'aria-hidden': `true` }), `Précédent`],
          }),
          (0, x.jsxs)(`span`, {
            className: `text-sm font-medium text-slate-600 dark:text-slate-300`,
            children: [`Page `, e + 1, ` / `, t],
          }),
          (0, x.jsxs)(o, {
            variant: `outline`,
            disabled: e + 1 >= t,
            onClick: () => {
              n(e + 1);
            },
            children: [`Suivant`, (0, x.jsx)(h, { className: `h-4 w-4`, 'aria-hidden': `true` })],
          }),
        ],
      });
}
var w = {
    POINT_GUARD: `Meneur`,
    SHOOTING_GUARD: `Arrière`,
    SMALL_FORWARD: `Ailier`,
    POWER_FORWARD: `Ailier Fort`,
    CENTER: `Pivot`,
  },
  T = {
    DEBUTANT: { label: `Débutant`, tone: `neutral` },
    INTERMEDIAIRE: { label: `Espoir`, tone: `neutral` },
    AVANCE: { label: `U18 / Avancé`, tone: `gold` },
    SEMI_PRO: { label: `Semi-Pro`, tone: `orange` },
    PRO: { label: `Pro / Élite`, tone: `success` },
  };
function E({ player: e }) {
  let t = e.fullName.charAt(0).toUpperCase(),
    r = T[e.level];
  return (0, x.jsx)(n, {
    to: `/joueurs/${e.id}`,
    className: `block focus-visible:outline-none`,
    children: (0, x.jsxs)(c, {
      className: `group h-full transition-all duration-ui hover:-translate-y-0.5 hover:border-brand-orange/60 hover:shadow-elevated`,
      children: [
        (0, x.jsxs)(`div`, {
          className: `flex items-start justify-between gap-3`,
          children: [
            (0, x.jsxs)(`div`, {
              className: `flex items-center gap-3`,
              children: [
                (0, x.jsx)(`div`, {
                  className: `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-lg font-bold text-white shadow-sm`,
                  children: t,
                }),
                (0, x.jsxs)(`div`, {
                  children: [
                    (0, x.jsx)(`h2`, {
                      className: `font-sans text-base font-bold text-brand-navy group-hover:text-brand-orange dark:text-white`,
                      children: e.fullName,
                    }),
                    (0, x.jsx)(`p`, {
                      className: `text-xs font-medium text-slate-500 dark:text-slate-400`,
                      children: w[e.position],
                    }),
                  ],
                }),
              ],
            }),
            (0, x.jsx)(a, { tone: r.tone, children: r.label }),
          ],
        }),
        (0, x.jsx)(`p`, {
          className: `mt-4 text-xs text-slate-600 dark:text-slate-300`,
          children: [
            e.clubName ?? `Agent libre`,
            e.city,
            g(e.heightCm),
            e.age ? `${String(e.age)} ans` : null,
          ]
            .filter(Boolean)
            .join(` · `),
        }),
        (0, x.jsxs)(`div`, {
          className: `mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700/60`,
          children: [
            (0, x.jsxs)(`div`, {
              className: `flex gap-5`,
              children: [
                (0, x.jsxs)(`div`, {
                  children: [
                    (0, x.jsx)(`span`, {
                      className: `block font-sans text-base font-bold text-brand-navy dark:text-white`,
                      children: e.pts.toFixed(1),
                    }),
                    (0, x.jsx)(`span`, {
                      className: `text-[10px] font-semibold uppercase tracking-wider text-slate-400`,
                      children: `PTS`,
                    }),
                  ],
                }),
                (0, x.jsxs)(`div`, {
                  children: [
                    (0, x.jsx)(`span`, {
                      className: `block font-sans text-base font-bold text-brand-navy dark:text-white`,
                      children: e.reb.toFixed(1),
                    }),
                    (0, x.jsx)(`span`, {
                      className: `text-[10px] font-semibold uppercase tracking-wider text-slate-400`,
                      children: `REB`,
                    }),
                  ],
                }),
                (0, x.jsxs)(`div`, {
                  children: [
                    (0, x.jsx)(`span`, {
                      className: `block font-sans text-base font-bold text-brand-navy dark:text-white`,
                      children: e.ast.toFixed(1),
                    }),
                    (0, x.jsx)(`span`, {
                      className: `text-[10px] font-semibold uppercase tracking-wider text-slate-400`,
                      children: `AST`,
                    }),
                  ],
                }),
              ],
            }),
            (0, x.jsxs)(`span`, {
              title: v(e.contactVisible),
              className: `inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400`,
              children: [
                (0, x.jsx)(p, {
                  className: `h-4 w-4 ${e.febbaLicensed ? `text-emerald-500` : `text-slate-400`}`,
                  'aria-hidden': `true`,
                }),
                e.febbaLicensed ? `FEBBA` : `Libre`,
              ],
            }),
          ],
        }),
      ],
    }),
  });
}
function D({
  q: e,
  position: t,
  level: n,
  city: r,
  onSearchChange: i,
  onPositionChange: a,
  onLevelChange: o,
  onCityChange: s,
}) {
  return (0, x.jsxs)(`div`, {
    className: `grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-card dark:border-slate-800 dark:bg-surface-cardDark md:grid-cols-12`,
    children: [
      (0, x.jsxs)(`div`, {
        className: `relative md:col-span-5`,
        children: [
          (0, x.jsx)(m, {
            className: `pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400`,
            'aria-hidden': `true`,
          }),
          (0, x.jsx)(`input`, {
            type: `search`,
            'aria-label': `Rechercher un joueur par nom, club ou ville`,
            placeholder: `Rechercher un joueur, club, ville...`,
            value: e,
            onChange: (e) => {
              i(e.target.value);
            },
            className: `min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-10 text-sm text-brand-navy placeholder:text-slate-400 focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100`,
          }),
        ],
      }),
      (0, x.jsxs)(`select`, {
        'aria-label': `Filtrer par poste`,
        value: t,
        onChange: (e) => {
          a(e.target.value);
        },
        className: `min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-3`,
        children: [
          (0, x.jsx)(`option`, { value: ``, children: `Tous les postes` }),
          (0, x.jsx)(`option`, { value: `POINT_GUARD`, children: `Meneur` }),
          (0, x.jsx)(`option`, { value: `SHOOTING_GUARD`, children: `Arrière` }),
          (0, x.jsx)(`option`, { value: `SMALL_FORWARD`, children: `Ailier` }),
          (0, x.jsx)(`option`, { value: `POWER_FORWARD`, children: `Ailier Fort` }),
          (0, x.jsx)(`option`, { value: `CENTER`, children: `Pivot` }),
        ],
      }),
      (0, x.jsxs)(`select`, {
        'aria-label': `Filtrer par niveau`,
        value: n,
        onChange: (e) => {
          o(e.target.value);
        },
        className: `min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-2`,
        children: [
          (0, x.jsx)(`option`, { value: ``, children: `Tous les niveaux` }),
          (0, x.jsx)(`option`, { value: `DEBUTANT`, children: `Débutant` }),
          (0, x.jsx)(`option`, { value: `INTERMEDIAIRE`, children: `Espoir` }),
          (0, x.jsx)(`option`, { value: `AVANCE`, children: `U18 / Avancé` }),
          (0, x.jsx)(`option`, { value: `SEMI_PRO`, children: `Semi-Pro` }),
          (0, x.jsx)(`option`, { value: `PRO`, children: `Pro / Élite` }),
        ],
      }),
      (0, x.jsxs)(`select`, {
        'aria-label': `Filtrer par ville`,
        value: r,
        onChange: (e) => {
          s(e.target.value);
        },
        className: `min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-2`,
        children: [
          (0, x.jsx)(`option`, { value: ``, children: `Toutes les villes` }),
          (0, x.jsx)(`option`, { value: `Ouagadougou`, children: `Ouagadougou` }),
          (0, x.jsx)(`option`, { value: `Bobo-Dioulasso`, children: `Bobo-Dioulasso` }),
          (0, x.jsx)(`option`, { value: `Koudougou`, children: `Koudougou` }),
        ],
      }),
    ],
  });
}
function O() {
  let [e, t] = (0, y.useState)(``),
    [n, r] = (0, y.useState)(``),
    [c, l] = (0, y.useState)(``),
    [d, f] = (0, y.useState)(``),
    [p, m] = (0, y.useState)(0),
    h = b(e, 300),
    {
      data: g,
      isLoading: v,
      isError: w,
      error: T,
      refetch: O,
    } = _({
      q: h || void 0,
      position: n || void 0,
      level: c || void 0,
      city: d || void 0,
      page: p,
      size: 12,
    });
  return (0, x.jsxs)(`div`, {
    className: `mx-auto max-w-6xl space-y-6 px-4 py-8`,
    children: [
      (0, x.jsxs)(`div`, {
        className: `space-y-2`,
        children: [
          (0, x.jsx)(a, {
            tone: `orange`,
            children: g ? `${String(g.totalElements)} joueurs inscrits` : `Annuaire officiel`,
          }),
          (0, x.jsx)(`h1`, {
            className: `font-sans text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl`,
            children: `Explorez les Talents`,
          }),
          (0, x.jsx)(`p`, {
            className: `text-sm text-slate-600 dark:text-slate-400`,
            children: `Trouvez le profil idéal grâce à nos filtres avancés.`,
          }),
        ],
      }),
      (0, x.jsx)(D, {
        q: e,
        position: n,
        level: c,
        city: d,
        onSearchChange: (e) => {
          (t(e), m(0));
        },
        onPositionChange: (e) => {
          (r(e), m(0));
        },
        onLevelChange: (e) => {
          (l(e), m(0));
        },
        onCityChange: (e) => {
          (f(e), m(0));
        },
      }),
      v
        ? (0, x.jsx)(`div`, {
            className: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`,
            'aria-busy': `true`,
            children: Array.from({ length: 6 }).map((e, t) =>
              (0, x.jsx)(s, { className: `h-44 w-full rounded-card` }, t),
            ),
          })
        : w
          ? (0, x.jsx)(u, {
              message: i(T).message,
              onRetry: () => {
                O();
              },
            })
          : !g || g.content.length === 0
            ? (0, x.jsx)(S, {
                description: `Aucun joueur ne correspond à vos critères actuels.`,
                action: (0, x.jsx)(o, {
                  variant: `outline`,
                  onClick: () => {
                    (t(``), r(``), l(``), f(``), m(0));
                  },
                  children: `Réinitialiser les filtres`,
                }),
              })
            : (0, x.jsxs)(x.Fragment, {
                children: [
                  (0, x.jsx)(`div`, {
                    className: `grid gap-4 sm:grid-cols-2 lg:grid-cols-3`,
                    children: g.content.map((e) => (0, x.jsx)(E, { player: e }, e.id)),
                  }),
                  (0, x.jsx)(C, { page: g.page, totalPages: g.totalPages, onPageChange: m }),
                ],
              }),
    ],
  });
}
export { O as default };
