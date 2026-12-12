import { c as e } from './ui-vendor-CvCqjRbQ.js';
import { r as t, t as n } from './react-vendor-B2Bxnvr1.js';
import { c as r, i, r as a } from './index-tCJX2I7T.js';
var o = n();
function s() {
  return (0, o.jsx)(`div`, {
    className: `mx-auto max-w-md px-4 py-16`,
    children: (0, o.jsxs)(a, {
      className: `flex flex-col items-center space-y-4 text-center`,
      children: [
        (0, o.jsx)(`div`, {
          className: `rounded-full bg-red-100 p-3 text-red-600 dark:bg-red-950/60 dark:text-red-400`,
          children: (0, o.jsx)(e, { className: `h-7 w-7`, 'aria-hidden': `true` }),
        }),
        (0, o.jsx)(`h1`, {
          className: `font-sans text-2xl font-extrabold text-brand-navy dark:text-white`,
          children: `Accès refusé (403)`,
        }),
        (0, o.jsx)(`p`, {
          className: `text-sm text-slate-600 dark:text-slate-300`,
          children: `Votre compte ne dispose pas des autorisations nécessaires pour accéder à cette page.`,
        }),
        (0, o.jsx)(t, {
          to: r.home,
          children: (0, o.jsx)(i, { variant: `primary`, children: `Retour à l'accueil` }),
        }),
      ],
    }),
  });
}
export { s as default };
