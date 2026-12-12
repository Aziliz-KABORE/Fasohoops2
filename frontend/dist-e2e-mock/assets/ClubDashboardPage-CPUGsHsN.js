import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { a as t, i as n, o as r, r as i, t as a } from './vendor-BQReJcZM.js';
import { l as o } from './ui-vendor-CvCqjRbQ.js';
import { f as s, t as c } from './react-vendor-B2Bxnvr1.js';
import { a as l, i as u, r as d, s as f, u as p } from './index-tCJX2I7T.js';
import { t as m } from './Input-CF8XWf_W.js';
var h = e(s(), 1),
  g = c();
function _({ children: e }) {
  let { user: t } = p();
  return t?.role === `CLUB` && t.validationStatus !== `APPROVED`
    ? (0, g.jsxs)(d, {
        className: `border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30`,
        children: [
          (0, g.jsx)(l, { tone: `gold`, children: f.statuses.PENDING }),
          (0, g.jsx)(`p`, {
            className: `mt-2 text-sm text-brand-navy dark:text-slate-200`,
            children: `Votre club est en attente d'homologation par la FEBBA. La publication d'offres et la création d'événements seront débloquées dès validation.`,
          }),
        ],
      })
    : (0, g.jsx)(g.Fragment, { children: e });
}
var v = i({
  title: n().trim().min(4, `Titre requis (4 caractères minimum).`).max(120),
  position: a([`POINT_GUARD`, `SHOOTING_GUARD`, `SMALL_FORWARD`, `POWER_FORWARD`, `CENTER`]),
  level: a([`DEBUTANT`, `INTERMEDIAIRE`, `AVANCE`, `SEMI_PRO`, `PRO`]),
  description: n().trim().min(10, `Description requise (10 caractères minimum).`).max(1e3),
});
function y() {
  let { user: e } = p(),
    [n, i] = (0, h.useState)([]),
    {
      register: a,
      reset: s,
      handleSubmit: c,
      formState: { errors: y, isSubmitting: b },
    } = r({ resolver: t(v), defaultValues: { position: `POWER_FORWARD`, level: `PRO` } }),
    x = (e) => {
      (i((t) => [e.title, ...t]), s());
    };
  return (0, g.jsxs)(`div`, {
    className: `space-y-6`,
    children: [
      (0, g.jsx)(`div`, {
        className: `flex flex-wrap items-center justify-between gap-4`,
        children: (0, g.jsxs)(`div`, {
          children: [
            (0, g.jsxs)(`div`, {
              className: `flex items-center gap-2.5`,
              children: [
                (0, g.jsx)(`h1`, {
                  className: `font-sans text-2xl font-extrabold text-brand-navy dark:text-white`,
                  children: `Espace Représentant Club`,
                }),
                e?.validationStatus === `APPROVED`
                  ? (0, g.jsxs)(l, {
                      tone: `success`,
                      children: [
                        (0, g.jsx)(o, { className: `h-3.5 w-3.5`, 'aria-hidden': `true` }),
                        `Club Homologué FEBBA`,
                      ],
                    })
                  : (0, g.jsx)(l, { tone: `gold`, children: f.statuses.PENDING }),
              ],
            }),
            (0, g.jsx)(`p`, {
              className: `mt-1 text-sm text-slate-600 dark:text-slate-400`,
              children: `Gestion du recrutement, événements, demandes de licences et effectifs.`,
            }),
          ],
        }),
      }),
      (0, g.jsx)(_, {
        children: (0, g.jsxs)(d, {
          className: `space-y-4`,
          children: [
            (0, g.jsx)(`h2`, {
              className: `font-sans text-lg font-bold text-brand-navy dark:text-white`,
              children: `Publier une Offre de Recrutement`,
            }),
            (0, g.jsxs)(`form`, {
              onSubmit: (e) => void c(x)(e),
              className: `space-y-4`,
              noValidate: !0,
              children: [
                (0, g.jsx)(m, {
                  label: `Titre de l'offre`,
                  placeholder: `Ex. Ailier Fort Senior Élite LNBB`,
                  error: y.title?.message,
                  ...a(`title`),
                }),
                (0, g.jsxs)(`div`, {
                  className: `grid gap-3 sm:grid-cols-2`,
                  children: [
                    (0, g.jsxs)(`select`, {
                      'aria-label': `Poste recherché`,
                      className: `min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-surface-cardDark`,
                      ...a(`position`),
                      children: [
                        (0, g.jsx)(`option`, { value: `POINT_GUARD`, children: `Meneur` }),
                        (0, g.jsx)(`option`, { value: `SHOOTING_GUARD`, children: `Arrière` }),
                        (0, g.jsx)(`option`, { value: `SMALL_FORWARD`, children: `Ailier` }),
                        (0, g.jsx)(`option`, { value: `POWER_FORWARD`, children: `Ailier Fort` }),
                        (0, g.jsx)(`option`, { value: `CENTER`, children: `Pivot` }),
                      ],
                    }),
                    (0, g.jsxs)(`select`, {
                      'aria-label': `Niveau requis`,
                      className: `min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-surface-cardDark`,
                      ...a(`level`),
                      children: [
                        (0, g.jsx)(`option`, { value: `DEBUTANT`, children: `Débutant` }),
                        (0, g.jsx)(`option`, { value: `INTERMEDIAIRE`, children: `Espoir` }),
                        (0, g.jsx)(`option`, { value: `AVANCE`, children: `U18 / Avancé` }),
                        (0, g.jsx)(`option`, { value: `SEMI_PRO`, children: `Semi-Pro` }),
                        (0, g.jsx)(`option`, { value: `PRO`, children: `Pro / Élite` }),
                      ],
                    }),
                  ],
                }),
                (0, g.jsxs)(`div`, {
                  className: `flex flex-col gap-1.5`,
                  children: [
                    (0, g.jsx)(`label`, {
                      htmlFor: `offer-desc`,
                      className: `text-sm font-medium text-brand-navy dark:text-slate-200`,
                      children: `Description du profil recherché`,
                    }),
                    (0, g.jsx)(`textarea`, {
                      id: `offer-desc`,
                      rows: 3,
                      placeholder: `Temps de jeu, conditions du club...`,
                      className: `rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark`,
                      ...a(`description`),
                    }),
                    y.description
                      ? (0, g.jsx)(`p`, {
                          role: `alert`,
                          className: `text-xs font-medium text-red-600`,
                          children: y.description.message,
                        })
                      : null,
                  ],
                }),
                (0, g.jsx)(u, {
                  type: `submit`,
                  loading: b,
                  children: `Publier l'offre de recrutement`,
                }),
              ],
            }),
          ],
        }),
      }),
      (0, g.jsxs)(d, {
        className: `space-y-3`,
        children: [
          (0, g.jsx)(`h2`, {
            className: `font-sans text-lg font-bold text-brand-navy dark:text-white`,
            children: `Mes Offres Publiées`,
          }),
          n.length === 0
            ? (0, g.jsx)(`p`, {
                className: `text-sm text-slate-500`,
                children: `Aucune offre publiée pour le moment.`,
              })
            : (0, g.jsx)(`ul`, {
                className: `space-y-2 text-sm`,
                children: n.map((e, t) =>
                  (0, g.jsx)(
                    `li`,
                    {
                      className: `rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700`,
                      children: e,
                    },
                    `${e}-${String(t)}`,
                  ),
                ),
              }),
        ],
      }),
    ],
  });
}
export { y as default };
