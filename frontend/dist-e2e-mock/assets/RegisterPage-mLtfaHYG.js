import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { a as t, o as n } from './vendor-BQReJcZM.js';
import { C as r, S as i, i as a, s as o, v as s } from './ui-vendor-CvCqjRbQ.js';
import { f as c, l, r as u, t as d } from './react-vendor-B2Bxnvr1.js';
import { t as f } from './errorMapper-BuITyqPy.js';
import { c as p, i as m, l as h, o as g, r as _, u as v } from './index-tCJX2I7T.js';
import { t as y } from './Input-CF8XWf_W.js';
import { i as b, n as x } from './authSchemas-D05kuZ8V.js';
var S = e(c(), 1),
  C = d(),
  w = [
    { value: `PLAYER`, title: `Joueur`, desc: `Je veux créer mon profil et être recruté`, icon: a },
    { value: `CLUB`, title: `Club`, desc: `Je recrute des joueurs pour mon équipe`, icon: i },
    {
      value: `COACH`,
      title: `Entraîneur`,
      desc: `Je cherche un poste ou je propose mes services`,
      icon: s,
    },
    { value: `AGENT`, title: `Agent`, desc: `Je gère un portefeuille de joueurs`, icon: r },
    {
      value: `GUARDIAN`,
      title: `Tuteur`,
      desc: `Je gère le consentement d’un joueur mineur`,
      icon: o,
    },
  ];
function T() {
  let e = l(),
    { setSession: r } = v(),
    [i, a] = (0, S.useState)(1),
    [o, s] = (0, S.useState)(null),
    {
      register: c,
      watch: d,
      setValue: T,
      handleSubmit: E,
      formState: { errors: D, isSubmitting: O },
    } = n({ resolver: t(x), defaultValues: { role: `PLAYER`, city: `Ouagadougou` } }),
    k = d(`role`),
    A = async (t) => {
      s(null);
      try {
        let n = await b(t);
        (r(n.accessToken, n.user), await e(h(n.user.role), { replace: !0 }));
      } catch (e) {
        s(f(e).message);
      }
    };
  return (0, C.jsxs)(`div`, {
    className: `mx-auto max-w-2xl px-4 py-10`,
    children: [
      (0, C.jsx)(`div`, {
        className: `mb-8 flex items-center justify-center gap-3`,
        children: [1, 2, 3].map((e) =>
          (0, C.jsx)(
            `span`,
            {
              className: g(
                `flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold`,
                i === e
                  ? `bg-brand-orange text-white`
                  : `bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300`,
              ),
              children: e,
            },
            e,
          ),
        ),
      }),
      (0, C.jsxs)(`div`, {
        className: `mb-6 text-center`,
        children: [
          (0, C.jsx)(`h1`, {
            className: `font-sans text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl`,
            children:
              i === 1
                ? `Quel est votre profil ?`
                : i === 2
                  ? `Vos informations`
                  : `Sécurité du compte`,
          }),
          (0, C.jsxs)(`p`, {
            className: `mt-1 text-sm text-slate-600 dark:text-slate-400`,
            children: [`Étape `, i, `/3 — Inscription sur FasoHoops.BF`],
          }),
        ],
      }),
      o
        ? (0, C.jsx)(`div`, {
            role: `alert`,
            className: `mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300`,
            children: o,
          })
        : null,
      (0, C.jsx)(`form`, {
        onSubmit: (e) => void E(A)(e),
        noValidate: !0,
        children:
          i === 1
            ? (0, C.jsxs)(`div`, {
                className: `space-y-6`,
                children: [
                  (0, C.jsx)(`div`, {
                    className: `grid gap-3 sm:grid-cols-2`,
                    children: w.map((e) => {
                      let t = e.icon,
                        n = k === e.value;
                      return (0, C.jsxs)(
                        `button`,
                        {
                          type: `button`,
                          onClick: () => {
                            T(`role`, e.value);
                          },
                          className: g(
                            `flex flex-col items-start rounded-card border p-5 text-left transition-all`,
                            n
                              ? `border-brand-orange bg-orange-50/60 shadow-sm dark:bg-orange-950/20`
                              : `border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-surface-cardDark`,
                          ),
                          children: [
                            (0, C.jsx)(t, {
                              className: `h-6 w-6 text-brand-orange`,
                              'aria-hidden': `true`,
                            }),
                            (0, C.jsx)(`span`, {
                              className: `mt-3 font-sans text-base font-bold text-brand-navy dark:text-white`,
                              children: e.title,
                            }),
                            (0, C.jsx)(`span`, {
                              className: `mt-1 text-xs text-slate-600 dark:text-slate-400`,
                              children: e.desc,
                            }),
                          ],
                        },
                        e.value,
                      );
                    }),
                  }),
                  (0, C.jsx)(`div`, {
                    className: `flex justify-end`,
                    children: (0, C.jsx)(m, {
                      type: `button`,
                      onClick: () => {
                        a(2);
                      },
                      children: `Continuer`,
                    }),
                  }),
                ],
              })
            : i === 2
              ? (0, C.jsxs)(_, {
                  className: `space-y-4`,
                  children: [
                    (0, C.jsx)(y, {
                      label: `Nom complet ou nom du club`,
                      placeholder: `Ex. Amadou Ouédraogo`,
                      error: D.fullName?.message,
                      ...c(`fullName`),
                    }),
                    (0, C.jsx)(y, {
                      label: `Adresse e-mail`,
                      type: `email`,
                      placeholder: `amadou@fasohoops.bf`,
                      error: D.email?.message,
                      ...c(`email`),
                    }),
                    (0, C.jsx)(y, {
                      label: `Ville`,
                      placeholder: `Ouagadougou`,
                      error: D.city?.message,
                      ...c(`city`),
                    }),
                    (0, C.jsxs)(`div`, {
                      className: `flex justify-between pt-2`,
                      children: [
                        (0, C.jsx)(m, {
                          type: `button`,
                          variant: `outline`,
                          onClick: () => {
                            a(1);
                          },
                          children: `Retour`,
                        }),
                        (0, C.jsx)(m, {
                          type: `button`,
                          onClick: () => {
                            a(3);
                          },
                          children: `Continuer`,
                        }),
                      ],
                    }),
                  ],
                })
              : (0, C.jsxs)(_, {
                  className: `space-y-4`,
                  children: [
                    (0, C.jsx)(y, {
                      label: `Mot de passe (10 caractères minimum)`,
                      type: `password`,
                      autoComplete: `new-password`,
                      placeholder: `••••••••••`,
                      error: D.password?.message,
                      ...c(`password`),
                    }),
                    (0, C.jsxs)(`div`, {
                      className: `flex justify-between pt-2`,
                      children: [
                        (0, C.jsx)(m, {
                          type: `button`,
                          variant: `outline`,
                          onClick: () => {
                            a(2);
                          },
                          children: `Retour`,
                        }),
                        (0, C.jsx)(m, { type: `submit`, loading: O, children: `Créer mon compte` }),
                      ],
                    }),
                  ],
                }),
      }),
      (0, C.jsxs)(`p`, {
        className: `mt-6 text-center text-xs text-slate-600 dark:text-slate-400`,
        children: [
          `Déjà inscrit ?`,
          ` `,
          (0, C.jsx)(u, {
            to: p.login,
            className: `font-semibold text-brand-orange hover:underline`,
            children: `Se connecter`,
          }),
        ],
      }),
    ],
  });
}
export { T as default };
