import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { a as t, o as n } from './vendor-BQReJcZM.js';
import { f as r, l as i, r as a, t as o } from './react-vendor-B2Bxnvr1.js';
import { t as s } from './errorMapper-BuITyqPy.js';
import { c, i as l, l as u, r as d, u as f } from './index-tCJX2I7T.js';
import { t as p } from './Input-CF8XWf_W.js';
import { r as m, t as h } from './authSchemas-D05kuZ8V.js';
var g = e(r(), 1),
  _ = o();
function v() {
  let e = i(),
    { setSession: r } = f(),
    [o, v] = (0, g.useState)(null),
    {
      register: y,
      handleSubmit: b,
      formState: { errors: x, isSubmitting: S },
    } = n({ resolver: t(h) }),
    C = async (t) => {
      v(null);
      try {
        let n = await m(t);
        (r(n.accessToken, n.user), await e(u(n.user.role), { replace: !0 }));
      } catch (e) {
        v(s(e).message);
      }
    };
  return (0, _.jsx)(`div`, {
    className: `mx-auto max-w-md px-4 py-12`,
    children: (0, _.jsxs)(d, {
      className: `space-y-6`,
      children: [
        (0, _.jsxs)(`div`, {
          className: `space-y-1 text-center`,
          children: [
            (0, _.jsx)(`h1`, {
              className: `font-sans text-2xl font-extrabold text-brand-navy dark:text-white`,
              children: `Connexion`,
            }),
            (0, _.jsx)(`p`, {
              className: `text-sm text-slate-600 dark:text-slate-400`,
              children: `Accédez à votre espace FasoHoops.BF`,
            }),
          ],
        }),
        o
          ? (0, _.jsx)(`div`, {
              role: `alert`,
              className: `rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300`,
              children: o,
            })
          : null,
        (0, _.jsxs)(`form`, {
          onSubmit: (e) => void b(C)(e),
          className: `space-y-4`,
          noValidate: !0,
          children: [
            (0, _.jsx)(p, {
              label: `Adresse e-mail`,
              type: `email`,
              autoComplete: `email`,
              placeholder: `amadou@fasohoops.bf`,
              error: x.email?.message,
              ...y(`email`),
            }),
            (0, _.jsx)(p, {
              label: `Mot de passe`,
              type: `password`,
              autoComplete: `current-password`,
              placeholder: `••••••••`,
              error: x.password?.message,
              ...y(`password`),
            }),
            (0, _.jsx)(l, {
              type: `submit`,
              className: `w-full`,
              loading: S,
              children: `Se connecter`,
            }),
          ],
        }),
        (0, _.jsxs)(`p`, {
          className: `text-center text-xs text-slate-600 dark:text-slate-400`,
          children: [
            `Pas encore de compte ?`,
            ` `,
            (0, _.jsx)(a, {
              to: c.register,
              className: `font-semibold text-brand-orange hover:underline`,
              children: `S'inscrire`,
            }),
          ],
        }),
      ],
    }),
  });
}
export { v as default };
