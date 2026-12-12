import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { f as t, t as n } from './react-vendor-B2Bxnvr1.js';
import { o as r } from './index-tCJX2I7T.js';
var i = e(t(), 1),
  a = n(),
  o = (0, i.forwardRef)(({ id: e, label: t, error: n, className: i, ...o }, s) => {
    let c = e ?? t.toLowerCase().replace(/\s+/g, `-`),
      l = `${c}-error`;
    return (0, a.jsxs)(`div`, {
      className: `flex flex-col gap-1.5`,
      children: [
        (0, a.jsx)(`label`, {
          htmlFor: c,
          className: `text-sm font-medium text-brand-navy dark:text-slate-200`,
          children: t,
        }),
        (0, a.jsx)(`input`, {
          ref: s,
          id: c,
          'aria-invalid': !!n,
          'aria-describedby': n ? l : void 0,
          className: r(
            `min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-brand-navy placeholder:text-slate-400 focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-slate-100`,
            n && `border-red-500 focus:border-red-500`,
            i,
          ),
          ...o,
        }),
        n
          ? (0, a.jsx)(`p`, {
              id: l,
              role: `alert`,
              className: `text-xs font-medium text-red-600 dark:text-red-400`,
              children: n,
            })
          : null,
      ],
    });
  });
o.displayName = `Input`;
export { o as t };
