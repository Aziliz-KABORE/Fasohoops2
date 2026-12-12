import { T as e, d as t, g as n, l as r, m as i } from './ui-vendor-CvCqjRbQ.js';
import { r as a, t as o, u as s } from './react-vendor-B2Bxnvr1.js';
import { t as c } from './errorMapper-BuITyqPy.js';
import { a as l, c as u, i as d, n as f, r as p, t as m } from './index-tCJX2I7T.js';
import { i as h, r as g, t as _ } from './usePlayersSearch-BvhDlNFi.js';
var v = o();
function y() {
  let { id: o } = s(),
    { data: y, isLoading: b, isError: x, error: S, refetch: C } = _(o);
  return b
    ? (0, v.jsxs)(`div`, {
        className: `mx-auto max-w-4xl space-y-4 px-4 py-8`,
        children: [
          (0, v.jsx)(f, { className: `h-36 w-full rounded-card` }),
          (0, v.jsx)(f, { className: `h-56 w-full rounded-card` }),
        ],
      })
    : x || !y
      ? (0, v.jsx)(`div`, {
          className: `mx-auto max-w-4xl px-4 py-8`,
          children: (0, v.jsx)(m, {
            message: S ? c(S).message : `Joueur introuvable.`,
            onRetry: () => {
              C();
            },
          }),
        })
      : (0, v.jsxs)(`div`, {
          className: `mx-auto max-w-4xl space-y-6 px-4 py-8`,
          children: [
            (0, v.jsx)(a, {
              to: u.players,
              children: (0, v.jsxs)(d, {
                variant: `ghost`,
                children: [
                  (0, v.jsx)(e, { className: `h-4 w-4`, 'aria-hidden': `true` }),
                  `Retour à l'annuaire`,
                ],
              }),
            }),
            (0, v.jsxs)(p, {
              className: `space-y-5`,
              children: [
                (0, v.jsx)(`div`, {
                  className: `flex flex-wrap items-start justify-between gap-4`,
                  children: (0, v.jsxs)(`div`, {
                    className: `flex items-center gap-4`,
                    children: [
                      (0, v.jsx)(`div`, {
                        className: `flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-orange text-2xl font-bold text-white`,
                        children: y.fullName.charAt(0).toUpperCase(),
                      }),
                      (0, v.jsxs)(`div`, {
                        children: [
                          (0, v.jsxs)(`div`, {
                            className: `flex flex-wrap items-center gap-2`,
                            children: [
                              (0, v.jsx)(`h1`, {
                                className: `font-sans text-2xl font-extrabold text-brand-navy dark:text-white`,
                                children: y.fullName,
                              }),
                              y.febbaLicensed
                                ? (0, v.jsxs)(l, {
                                    tone: `success`,
                                    children: [
                                      (0, v.jsx)(r, {
                                        className: `h-3.5 w-3.5`,
                                        'aria-hidden': `true`,
                                      }),
                                      `Profil Certifié FEBBA`,
                                    ],
                                  })
                                : null,
                            ],
                          }),
                          (0, v.jsxs)(`p`, {
                            className: `mt-1 text-sm text-slate-600 dark:text-slate-300`,
                            children: [
                              y.clubName ?? `Agent libre`,
                              ` · Licence :`,
                              ` `,
                              y.licenseNumber ?? `Non renseignée`,
                            ],
                          }),
                        ],
                      }),
                    ],
                  }),
                }),
                (0, v.jsxs)(`div`, {
                  className: `grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-[#0D111D] sm:grid-cols-4`,
                  children: [
                    (0, v.jsxs)(`div`, {
                      children: [
                        (0, v.jsx)(`span`, { className: `text-slate-400`, children: `Taille` }),
                        (0, v.jsx)(`p`, {
                          className: `mt-0.5 font-semibold text-brand-navy dark:text-white`,
                          children: h(y.heightCm),
                        }),
                      ],
                    }),
                    (0, v.jsxs)(`div`, {
                      children: [
                        (0, v.jsx)(`span`, { className: `text-slate-400`, children: `Poids` }),
                        (0, v.jsx)(`p`, {
                          className: `mt-0.5 font-semibold text-brand-navy dark:text-white`,
                          children: y.weightKg ? `${String(y.weightKg)} kg` : `—`,
                        }),
                      ],
                    }),
                    (0, v.jsxs)(`div`, {
                      children: [
                        (0, v.jsx)(`span`, { className: `text-slate-400`, children: `Ville` }),
                        (0, v.jsx)(`p`, {
                          className: `mt-0.5 font-semibold text-brand-navy dark:text-white`,
                          children: y.city,
                        }),
                      ],
                    }),
                    (0, v.jsxs)(`div`, {
                      children: [
                        (0, v.jsx)(`span`, {
                          className: `text-slate-400`,
                          children: `Nationalité`,
                        }),
                        (0, v.jsx)(`p`, {
                          className: `mt-0.5 font-semibold text-brand-navy dark:text-white`,
                          children: y.nationality,
                        }),
                      ],
                    }),
                  ],
                }),
                (0, v.jsxs)(`div`, {
                  className: `grid gap-6 md:grid-cols-2`,
                  children: [
                    (0, v.jsxs)(`div`, {
                      children: [
                        (0, v.jsx)(`h2`, {
                          className: `font-sans text-xs font-semibold uppercase tracking-wider text-slate-400`,
                          children: `Biographie sportive`,
                        }),
                        (0, v.jsx)(`p`, {
                          className: `mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300`,
                          children: y.bio,
                        }),
                      ],
                    }),
                    (0, v.jsxs)(`div`, {
                      className: `rounded-xl border border-slate-200 p-4 dark:border-slate-700`,
                      children: [
                        (0, v.jsx)(`h2`, {
                          className: `font-sans text-xs font-semibold uppercase tracking-wider text-slate-400`,
                          children: `Coordonnées & Protection`,
                        }),
                        y.contactVisible
                          ? (0, v.jsxs)(`div`, {
                              className: `mt-3 space-y-2 text-sm`,
                              children: [
                                (0, v.jsxs)(`p`, {
                                  className: `flex items-center gap-2`,
                                  children: [
                                    (0, v.jsx)(i, {
                                      className: `h-4 w-4 text-brand-orange`,
                                      'aria-hidden': `true`,
                                    }),
                                    (0, v.jsx)(`span`, {
                                      children: y.contactEmail ?? `Non renseigné`,
                                    }),
                                  ],
                                }),
                                (0, v.jsxs)(`p`, {
                                  className: `flex items-center gap-2`,
                                  children: [
                                    (0, v.jsx)(t, {
                                      className: `h-4 w-4 text-brand-orange`,
                                      'aria-hidden': `true`,
                                    }),
                                    (0, v.jsx)(`span`, {
                                      children: y.contactPhone ?? `Non renseigné`,
                                    }),
                                  ],
                                }),
                              ],
                            })
                          : (0, v.jsxs)(`div`, {
                              className: `mt-3 flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300`,
                              children: [
                                (0, v.jsx)(n, {
                                  className: `mt-0.5 h-4 w-4 shrink-0`,
                                  'aria-hidden': `true`,
                                }),
                                (0, v.jsx)(`span`, { children: g(!1) }),
                              ],
                            }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
}
export { y as default };
