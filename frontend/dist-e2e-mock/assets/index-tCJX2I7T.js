const __vite__mapDeps = (
  i,
  m = __vite__mapDeps,
  d = m.f ||
    (m.f = [
      'assets/PlayersDirectoryPage-Ce2dF6iv.js',
      'assets/rolldown-runtime-BLXQ4ufn.js',
      'assets/react-vendor-B2Bxnvr1.js',
      'assets/errorMapper-BuITyqPy.js',
      'assets/data-vendor-BtxR-XXu.js',
      'assets/ui-vendor-CvCqjRbQ.js',
      'assets/usePlayersSearch-BvhDlNFi.js',
      'assets/players.contract-D0_zSgOt.js',
      'assets/PlayerDetailPage-zuW96sSh.js',
      'assets/LoginPage-CcN6q6tE.js',
      'assets/vendor-BQReJcZM.js',
      'assets/Input-CF8XWf_W.js',
      'assets/authSchemas-D05kuZ8V.js',
      'assets/RegisterPage-mLtfaHYG.js',
      'assets/ForbiddenPage--nVtfBEv.js',
      'assets/ClubDashboardPage-CPUGsHsN.js',
      'assets/browser-Bv3mJ2Hp.js',
    ]),
) => i.map((i) => d[i]);
import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import {
  a as t,
  c as n,
  d as r,
  f as i,
  i as a,
  n as o,
  o as s,
  r as c,
  s as ee,
  t as te,
} from './react-vendor-B2Bxnvr1.js';
import { d as ne, f as re, u as l } from './vendor-BQReJcZM.js';
import { b as u, t as ie } from './data-vendor-BtxR-XXu.js';
import {
  a as ae,
  f as d,
  h as oe,
  i as se,
  l as ce,
  n as f,
  o as p,
  p as m,
  r as le,
  t as h,
  w as g,
  x as _,
} from './ui-vendor-CvCqjRbQ.js';
(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes) e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
var v = e(i(), 1),
  y = r(),
  b = {
    csrf: `/auth/csrf`,
    register: `/auth/register`,
    login: `/auth/login`,
    refresh: `/auth/refresh`,
    logout: `/auth/logout`,
    me: `/auth/me`,
  },
  x = `/api/v1`,
  S = ie.create({
    baseURL: ``,
    withCredentials: !0,
    withXSRFToken: !0,
    timeout: 15e3,
    headers: {
      Accept: `application/json`,
      'Content-Type': `application/json`,
      'X-Requested-With': `XMLHttpRequest`,
    },
  }),
  C = { getAccessToken: () => null, setAccessToken: () => {}, onSessionExpired: () => {} },
  w = !1,
  T = [];
function E(e, t) {
  for (let n of T) e ? n.reject(e) : n.resolve(t);
  T = [];
}
var D = !1;
function ue(e) {
  ((C = e),
    D ||
      ((D = !0),
      S.interceptors.request.use((e) => {
        let t = C.getAccessToken();
        return (t && (e.headers.Authorization = `Bearer ${t}`), e);
      }),
      S.interceptors.response.use(
        (e) => e,
        async (e) => {
          let t = e.config,
            n = e.response?.status,
            r = t?.url?.includes(b.refresh) ?? !1,
            i = t?.url?.includes(b.login) ?? !1;
          if (n !== 401 || !t || t._retry || r || i) return Promise.reject(e);
          if (w)
            return new Promise((e, t) => {
              T.push({ resolve: e, reject: t });
            }).then((e) => (e && (t.headers.Authorization = `Bearer ${e}`), S(t)));
          ((t._retry = !0), (w = !0));
          try {
            let e = (await S.post(`${x}${b.refresh}`)).data.accessToken;
            return (
              C.setAccessToken(e),
              E(null, e),
              (t.headers.Authorization = `Bearer ${e}`),
              await S(t)
            );
          } catch (e) {
            throw (
              C.setAccessToken(null),
              E(e, null),
              C.onSessionExpired(),
              e instanceof Error ? e : Error(`Session expired`)
            );
          } finally {
            w = !1;
          }
        },
      )));
}
var O = te(),
  k = (0, v.createContext)(null),
  de = new re({
    defaultOptions: { queries: { retry: 1, staleTime: 3e4, refetchOnWindowFocus: !1 } },
  });
function fe({ children: e }) {
  let t = (0, v.useRef)(null),
    [n, r] = (0, v.useState)(null),
    [i, a] = (0, v.useState)(!0),
    o = (0, v.useCallback)((e, n) => {
      ((t.current = e), r(n));
    }, []),
    s = (0, v.useCallback)(() => {
      ((t.current = null), r(null));
    }, []);
  (0, v.useEffect)(() => {
    ue({
      getAccessToken: () => t.current,
      setAccessToken: (e) => {
        t.current = e;
      },
      onSessionExpired: s,
    });
    let e = !0;
    return (
      S.get(`${x}${b.csrf}`)
        .then(() => S.post(`${x}${b.refresh}`))
        .then((n) => {
          e && ((t.current = n.data.accessToken), r(n.data.user));
        })
        .catch(() => {
          e && ((t.current = null), r(null));
        })
        .finally(() => {
          e && a(!1);
        }),
      () => {
        e = !1;
      }
    );
  }, [s]);
  let c = (0, v.useMemo)(
    () => ({ user: n, isLoadingSession: i, setSession: o, clearSession: s }),
    [n, i, o, s],
  );
  return (0, O.jsx)(k.Provider, { value: c, children: e });
}
function A() {
  let e = (0, v.useContext)(k);
  if (!e) throw Error(`useAuthSession must be used within AuthProvider`);
  return e;
}
function j({ children: e }) {
  return (0, O.jsx)(u, { client: de, children: (0, O.jsx)(fe, { children: e }) });
}
var M = {
  home: `/`,
  login: `/connexion`,
  register: `/inscription`,
  players: `/joueurs`,
  playerDetail: `/joueurs/:id`,
  offers: `/recrutement`,
  events: `/evenements`,
  stats: `/statistiques`,
  subscriptions: `/abonnements`,
  paymentReturn: `/paiement/retour`,
  consentAccept: `/consentement/accepter`,
  guardianConsents: `/tuteur/consentements`,
  profile: `/profil`,
  dashboard: `/tableau-de-bord`,
  clubDashboard: `/club/tableau-de-bord`,
  clubTeams: `/club/equipes`,
  clubOffers: `/club/offres`,
  messages: `/messages`,
  adminValidations: `/admin/validations`,
  forbidden: `/acces-refuse`,
};
function N(e) {
  switch (e) {
    case `ADMIN`:
      return M.adminValidations;
    case `CLUB`:
      return M.clubDashboard;
    case `GUARDIAN`:
      return M.guardianConsents;
    case `PLAYER`:
    case `COACH`:
    case `AGENT`:
      return M.dashboard;
  }
}
var P = {
  app: {
    name: `FasoHoops.BF`,
    tagline: `Plateforme nationale de détection et de recrutement du basketball burkinabè`,
    federation: `En partenariat avec la FEBBA`,
  },
  nav: {
    home: `Accueil`,
    players: `Joueurs`,
    offers: `Recrutement`,
    events: `Événements`,
    stats: `Statistiques`,
    subscriptions: `Abonnements`,
    messages: `Messagerie`,
    dashboard: `Tableau de bord`,
    profile: `Mon profil`,
    login: `Connexion`,
    register: `Inscription`,
    logout: `Déconnexion`,
  },
  roles: {
    PLAYER: `Joueur`,
    COACH: `Entraîneur`,
    GUARDIAN: `Tuteur`,
    CLUB: `Club`,
    AGENT: `Agent`,
    ADMIN: `Administrateur FEBBA`,
  },
  statuses: {
    PENDING: `En attente de validation FEBBA`,
    APPROVED: `Validé FEBBA`,
    REJECTED: `Refusé`,
  },
  states: {
    loadingSession: `Chargement de votre session...`,
    offline: `Connexion instable ou hors-ligne. Certaines actions sont limitées.`,
    retry: `Réessayer`,
    emptyTitle: `Aucun résultat`,
    errorTitle: `Une erreur est survenue`,
  },
  errors: {
    network: `Impossible de joindre le serveur. Vérifiez votre connexion internet.`,
    timeout: `La requête a pris trop de temps. Réessayez dans un instant.`,
    unauthorized: `Votre session a expiré. Veuillez vous reconnecter.`,
    forbidden: `Vous n'avez pas les droits nécessaires pour effectuer cette action.`,
    notFound: `La ressource demandée est introuvable.`,
    validation: `Certains champs sont invalides. Vérifiez votre saisie.`,
    generic: `Une erreur inattendue est survenue. Veuillez réessayer.`,
  },
};
function F() {
  let { user: e, isLoadingSession: r } = A(),
    i = n();
  return r
    ? (0, O.jsx)(`div`, {
        className: `flex min-h-[50vh] items-center justify-center p-8 text-sm text-slate-500`,
        children: P.states.loadingSession,
      })
    : e
      ? (0, O.jsx)(s, {})
      : (0, O.jsx)(t, { to: M.login, state: { from: i.pathname }, replace: !0 });
}
var I = `fasohoops-theme`;
function L() {
  return typeof document < `u` && document.documentElement.classList.contains(`dark`)
    ? `dark`
    : `light`;
}
function R() {
  let [e, t] = (0, v.useState)(L);
  return (
    (0, v.useEffect)(() => {
      let t = document.documentElement;
      e === `dark` ? t.classList.add(`dark`) : t.classList.remove(`dark`);
      try {
        window.localStorage.setItem(I, e);
      } catch {}
    }, [e]),
    {
      theme: e,
      toggleTheme: (0, v.useCallback)(() => {
        t((e) => (e === `dark` ? `light` : `dark`));
      }, []),
    }
  );
}
function z(...e) {
  return l(ne(e));
}
var B = {
  neutral: `bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200`,
  orange: `bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300`,
  gold: `bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300`,
  success: `bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300`,
  danger: `bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300`,
};
function V({ children: e, tone: t = `neutral`, className: n }) {
  return (0, O.jsx)(`span`, {
    className: z(
      `inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-xs font-semibold`,
      B[t],
      n,
    ),
    children: e,
  });
}
var pe = {
    primary: `bg-brand-orange text-white hover:bg-orange-700 shadow-sm disabled:bg-orange-400`,
    secondary: `bg-brand-navy text-white hover:bg-slate-800 dark:bg-brand-gold dark:text-brand-navy dark:hover:bg-amber-400`,
    outline: `border border-slate-300 bg-transparent text-brand-navy hover:bg-slate-100 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800`,
    ghost: `bg-transparent text-brand-navy hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800`,
    danger: `bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400`,
  },
  me = { md: `min-h-[44px] px-4 py-2 text-sm`, lg: `min-h-[48px] px-6 py-3 text-base` },
  H = (0, v.forwardRef)(
    (
      {
        className: e,
        variant: t = `primary`,
        size: n = `md`,
        loading: r = !1,
        disabled: i,
        children: a,
        ...o
      },
      s,
    ) =>
      (0, O.jsxs)(`button`, {
        ref: s,
        disabled: !!i || r,
        className: z(
          `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-ui focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60`,
          pe[t],
          me[n],
          e,
        ),
        ...o,
        children: [
          r
            ? (0, O.jsx)(`span`, {
                'aria-hidden': `true`,
                className: `h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent`,
              })
            : null,
          a,
        ],
      }),
  );
H.displayName = `Button`;
function U({ to: e = M.home }) {
  return (0, O.jsxs)(c, {
    to: e,
    className: `inline-flex items-center gap-2.5 focus-visible:outline-none`,
    children: [
      (0, O.jsxs)(`svg`, {
        width: `38`,
        height: `38`,
        viewBox: `0 0 40 40`,
        fill: `none`,
        xmlns: `http://www.w3.org/2000/svg`,
        'aria-hidden': `true`,
        className: `shrink-0`,
        children: [
          (0, O.jsx)(`circle`, {
            cx: `20`,
            cy: `20`,
            r: `19`,
            fill: `#FFFFFF`,
            stroke: `#E2E8F0`,
            strokeWidth: `1.5`,
          }),
          (0, O.jsx)(`circle`, { cx: `20`, cy: `17`, r: `9.5`, fill: `#E8590C` }),
          (0, O.jsx)(`path`, {
            d: `M11 17H29M20 7.5V26.5M13.5 10.5C16.5 13 16.5 21 13.5 23.5M26.5 10.5C23.5 13 23.5 21 26.5 23.5`,
            stroke: `#16192B`,
            strokeWidth: `1.2`,
            strokeLinecap: `round`,
          }),
          (0, O.jsx)(`path`, {
            d: `M13 28.5L15.5 34H24.5L27 28.5`,
            stroke: `#16192B`,
            strokeWidth: `1.5`,
            strokeLinecap: `round`,
            strokeLinejoin: `round`,
          }),
          (0, O.jsx)(`path`, { d: `M14.5 31.2H25.5`, stroke: `#16192B`, strokeWidth: `1.2` }),
        ],
      }),
      (0, O.jsxs)(`span`, {
        className: `flex flex-col leading-none`,
        children: [
          (0, O.jsx)(`span`, {
            className: `font-sans text-base font-bold tracking-tight text-brand-navy dark:text-white`,
            children: `FasoHoops`,
          }),
          (0, O.jsx)(`span`, {
            className: `text-[11px] font-bold tracking-wider text-brand-orange`,
            children: `.BF`,
          }),
        ],
      }),
    ],
  });
}
function he() {
  let [e, t] = (0, v.useState)(typeof navigator < `u` ? navigator.onLine : !0);
  return (
    (0, v.useEffect)(() => {
      let e = () => {
          t(!0);
        },
        n = () => {
          t(!1);
        };
      return (
        window.addEventListener(`online`, e),
        window.addEventListener(`offline`, n),
        () => {
          (window.removeEventListener(`online`, e), window.removeEventListener(`offline`, n));
        }
      );
    }, []),
    e
  );
}
function W() {
  return he()
    ? null
    : (0, O.jsxs)(`div`, {
        role: `status`,
        className: `flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-semibold text-brand-navy`,
        children: [
          (0, O.jsx)(h, { className: `h-4 w-4 shrink-0`, 'aria-hidden': `true` }),
          (0, O.jsx)(`span`, { children: P.states.offline }),
        ],
      });
}
function ge() {
  let { user: e, clearSession: t } = A(),
    { theme: n, toggleTheme: r } = R();
  return (0, O.jsxs)(`div`, {
    className: `flex min-h-screen flex-col bg-surface-light dark:bg-[#0B0F19]`,
    children: [
      (0, O.jsx)(W, {}),
      (0, O.jsx)(`header`, {
        className: `sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D111D]`,
        children: (0, O.jsxs)(`div`, {
          className: `mx-auto flex h-16 max-w-6xl items-center justify-between px-4`,
          children: [
            (0, O.jsx)(U, { to: e ? N(e.role) : M.home }),
            (0, O.jsxs)(`div`, {
              className: `flex items-center gap-2 sm:gap-3`,
              children: [
                (0, O.jsx)(`button`, {
                  type: `button`,
                  onClick: r,
                  'aria-label': n === `dark` ? `Activer le thème clair` : `Activer le thème sombre`,
                  className: `flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200`,
                  children:
                    n === `dark`
                      ? (0, O.jsx)(p, { className: `h-4 w-4`, 'aria-hidden': `true` })
                      : (0, O.jsx)(d, { className: `h-4 w-4`, 'aria-hidden': `true` }),
                }),
                e ? (0, O.jsx)(V, { tone: `orange`, children: P.roles[e.role] }) : null,
                (0, O.jsx)(c, {
                  to: M.messages,
                  'aria-label': P.nav.messages,
                  children: (0, O.jsxs)(H, {
                    variant: `ghost`,
                    children: [
                      (0, O.jsx)(m, { className: `h-4 w-4`, 'aria-hidden': `true` }),
                      (0, O.jsx)(`span`, {
                        className: `hidden sm:inline`,
                        children: P.nav.messages,
                      }),
                    ],
                  }),
                }),
                (0, O.jsxs)(H, {
                  variant: `outline`,
                  onClick: t,
                  children: [
                    (0, O.jsx)(oe, { className: `h-4 w-4`, 'aria-hidden': `true` }),
                    (0, O.jsx)(`span`, { className: `hidden sm:inline`, children: P.nav.logout }),
                  ],
                }),
              ],
            }),
          ],
        }),
      }),
      (0, O.jsx)(`main`, {
        className: `mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 md:pb-8`,
        children: (0, O.jsx)(s, {}),
      }),
      (0, O.jsxs)(`nav`, {
        'aria-label': `Navigation espace connecté`,
        className: `fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D111D] md:hidden`,
        children: [
          (0, O.jsxs)(c, {
            to: M.players,
            className: `flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs text-slate-600 dark:text-slate-300`,
            children: [
              (0, O.jsx)(f, { className: `h-4 w-4`, 'aria-hidden': `true` }),
              (0, O.jsx)(`span`, { children: P.nav.players }),
            ],
          }),
          (0, O.jsxs)(c, {
            to: M.messages,
            className: `flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs text-slate-600 dark:text-slate-300`,
            children: [
              (0, O.jsx)(m, { className: `h-4 w-4`, 'aria-hidden': `true` }),
              (0, O.jsx)(`span`, { children: P.nav.messages }),
            ],
          }),
          (0, O.jsxs)(c, {
            to: M.profile,
            className: `flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs text-brand-orange`,
            children: [
              (0, O.jsx)(le, { className: `h-4 w-4`, 'aria-hidden': `true` }),
              (0, O.jsx)(`span`, { children: P.nav.profile }),
            ],
          }),
        ],
      }),
    ],
  });
}
var _e = [
  { to: M.players, label: `Joueurs` },
  { to: M.offers, label: `Clubs` },
  { to: M.events, label: `Événements` },
  { to: M.offers, label: `Recrutement` },
];
function ve() {
  let { theme: e, toggleTheme: t } = R();
  return (0, O.jsxs)(`div`, {
    className: `flex min-h-screen flex-col bg-surface-light text-brand-navy dark:bg-[#0B0F19] dark:text-slate-100`,
    children: [
      (0, O.jsx)(W, {}),
      (0, O.jsx)(`header`, {
        className: `sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800/80 dark:bg-[#0D111D]/95`,
        children: (0, O.jsxs)(`div`, {
          className: `mx-auto flex h-16 max-w-6xl items-center justify-between px-4`,
          children: [
            (0, O.jsx)(U, {}),
            (0, O.jsx)(`nav`, {
              'aria-label': `Navigation principale`,
              className: `hidden items-center gap-6 md:flex`,
              children: _e.map((e) =>
                (0, O.jsx)(
                  a,
                  {
                    to: e.to,
                    className: ({ isActive: e }) =>
                      z(
                        `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors`,
                        e
                          ? `bg-orange-50 text-brand-orange dark:bg-white/10 dark:text-white`
                          : `text-slate-600 hover:text-brand-navy dark:text-slate-300 dark:hover:text-white`,
                      ),
                    children: e.label,
                  },
                  e.label,
                ),
              ),
            }),
            (0, O.jsxs)(`div`, {
              className: `flex items-center gap-2`,
              children: [
                (0, O.jsx)(`button`, {
                  type: `button`,
                  onClick: t,
                  'aria-label': e === `dark` ? `Activer le thème clair` : `Activer le thème sombre`,
                  className: `flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`,
                  children:
                    e === `dark`
                      ? (0, O.jsx)(p, { className: `h-4 w-4`, 'aria-hidden': `true` })
                      : (0, O.jsx)(d, { className: `h-4 w-4`, 'aria-hidden': `true` }),
                }),
                (0, O.jsx)(c, {
                  to: M.login,
                  children: (0, O.jsx)(H, {
                    variant: `ghost`,
                    className: `hidden sm:inline-flex`,
                    children: P.nav.login,
                  }),
                }),
                (0, O.jsx)(c, {
                  to: M.register,
                  children: (0, O.jsx)(H, {
                    variant: `primary`,
                    className: `rounded-pill px-5`,
                    children: `S'inscrire`,
                  }),
                }),
              ],
            }),
          ],
        }),
      }),
      (0, O.jsx)(`main`, { className: `flex-1 pb-20 md:pb-8`, children: (0, O.jsx)(s, {}) }),
      (0, O.jsxs)(`footer`, {
        className: `hidden border-t border-slate-200 bg-white pt-10 pb-6 text-slate-600 dark:border-slate-800 dark:bg-[#0D111D] dark:text-slate-400 md:block`,
        children: [
          (0, O.jsxs)(`div`, {
            className: `mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-4`,
            children: [
              (0, O.jsxs)(`div`, {
                className: `space-y-3`,
                children: [
                  (0, O.jsx)(U, {}),
                  (0, O.jsxs)(`p`, {
                    className: `text-xs leading-relaxed`,
                    children: [
                      `La plateforme nationale de recrutement de basketball du Burkina Faso, en partenariat avec la `,
                      (0, O.jsx)(`strong`, {
                        className: `text-brand-navy dark:text-white`,
                        children: `FEBBA`,
                      }),
                      `.`,
                    ],
                  }),
                  (0, O.jsxs)(`div`, {
                    className: `flex h-1 w-10 overflow-hidden rounded-full`,
                    children: [
                      (0, O.jsx)(`span`, { className: `w-1/2 bg-red-600` }),
                      (0, O.jsx)(`span`, { className: `w-1/2 bg-emerald-600` }),
                    ],
                  }),
                ],
              }),
              (0, O.jsxs)(`div`, {
                children: [
                  (0, O.jsx)(`h3`, {
                    className: `font-sans text-xs font-semibold uppercase tracking-wider text-slate-400`,
                    children: `Plateforme`,
                  }),
                  (0, O.jsxs)(`ul`, {
                    className: `mt-3 space-y-2 text-xs`,
                    children: [
                      (0, O.jsx)(`li`, {
                        children: (0, O.jsx)(c, {
                          to: M.players,
                          className: `hover:text-brand-orange`,
                          children: `Explorer les joueurs`,
                        }),
                      }),
                      (0, O.jsx)(`li`, {
                        children: (0, O.jsx)(c, {
                          to: M.offers,
                          className: `hover:text-brand-orange`,
                          children: `Offres de recrutement`,
                        }),
                      }),
                      (0, O.jsx)(`li`, {
                        children: (0, O.jsx)(c, {
                          to: M.events,
                          className: `hover:text-brand-orange`,
                          children: `Calendrier & Événements`,
                        }),
                      }),
                    ],
                  }),
                ],
              }),
              (0, O.jsxs)(`div`, {
                children: [
                  (0, O.jsx)(`h3`, {
                    className: `font-sans text-xs font-semibold uppercase tracking-wider text-slate-400`,
                    children: `Compte`,
                  }),
                  (0, O.jsxs)(`ul`, {
                    className: `mt-3 space-y-2 text-xs`,
                    children: [
                      (0, O.jsx)(`li`, {
                        children: (0, O.jsx)(c, {
                          to: M.register,
                          className: `hover:text-brand-orange`,
                          children: `Créer un compte`,
                        }),
                      }),
                      (0, O.jsx)(`li`, {
                        children: (0, O.jsx)(c, {
                          to: M.login,
                          className: `hover:text-brand-orange`,
                          children: `Se connecter`,
                        }),
                      }),
                      (0, O.jsx)(`li`, {
                        children: (0, O.jsx)(c, {
                          to: M.dashboard,
                          className: `hover:text-brand-orange`,
                          children: `Tableau de bord`,
                        }),
                      }),
                    ],
                  }),
                ],
              }),
              (0, O.jsxs)(`div`, {
                children: [
                  (0, O.jsx)(`h3`, {
                    className: `font-sans text-xs font-semibold uppercase tracking-wider text-slate-400`,
                    children: `Juridique`,
                  }),
                  (0, O.jsxs)(`ul`, {
                    className: `mt-3 space-y-2 text-xs`,
                    children: [
                      (0, O.jsx)(`li`, { children: `Mentions légales` }),
                      (0, O.jsx)(`li`, { children: `Politique de confidentialité` }),
                      (0, O.jsx)(`li`, { children: `Protection des données` }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          (0, O.jsxs)(`div`, {
            className: `mx-auto mt-8 flex max-w-6xl items-center justify-between border-t border-slate-200/80 px-4 pt-5 text-xs dark:border-slate-800`,
            children: [
              (0, O.jsx)(`span`, {
                children: `© 2026 FasoHoops.BF — Tous droits réservés. Partenaire officiel de la FEBBA.`,
              }),
              (0, O.jsxs)(`span`, {
                className: `flex items-center gap-1.5`,
                children: [
                  `Fait avec`,
                  (0, O.jsx)(`span`, { className: `inline-block h-2 w-2 rounded-full bg-red-600` }),
                  (0, O.jsx)(`span`, {
                    className: `inline-block h-2 w-2 rounded-full bg-amber-400`,
                  }),
                  (0, O.jsx)(`span`, {
                    className: `inline-block h-2 w-2 rounded-full bg-emerald-600`,
                  }),
                  `au Burkina Faso`,
                ],
              }),
            ],
          }),
        ],
      }),
      (0, O.jsxs)(`nav`, {
        'aria-label': `Navigation mobile`,
        className: `fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D111D] md:hidden`,
        children: [
          (0, O.jsxs)(c, {
            to: M.players,
            className: `flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-600 dark:text-slate-300`,
            children: [
              (0, O.jsx)(f, { className: `h-4 w-4`, 'aria-hidden': `true` }),
              (0, O.jsx)(`span`, { children: P.nav.players }),
            ],
          }),
          (0, O.jsxs)(c, {
            to: M.events,
            className: `flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-600 dark:text-slate-300`,
            children: [
              (0, O.jsx)(_, { className: `h-4 w-4`, 'aria-hidden': `true` }),
              (0, O.jsx)(`span`, { children: P.nav.events }),
            ],
          }),
          (0, O.jsx)(c, {
            to: M.login,
            className: `flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-brand-orange`,
            children: (0, O.jsx)(`span`, { children: P.nav.login }),
          }),
        ],
      }),
    ],
  });
}
function G({ children: e, className: t }) {
  return (0, O.jsx)(`div`, {
    className: z(
      `rounded-card border border-slate-200/80 bg-surface-cardLight p-5 shadow-card dark:border-slate-700/70 dark:bg-surface-cardDark`,
      t,
    ),
    children: e,
  });
}
function K({ className: e }) {
  return (0, O.jsx)(`div`, {
    'aria-hidden': `true`,
    className: z(`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700/70`, e),
  });
}
var ye = `modulepreload`,
  be = function (e) {
    return `/` + e;
  },
  xe = {},
  q = {},
  Se = function (e) {
    return e.pathname.endsWith(`.css`);
  },
  Ce = function (e, t, n) {
    if (t in e) return e[t];
    let r = n();
    if (!r) {
      e[t] = void 0;
      return;
    }
    let i = r.then(
      () => {
        e[t] = void 0;
      },
      (n) => {
        throw (delete e[t], n);
      },
    );
    return ((e[t] = i), i);
  },
  J = function (e, t, n) {
    let r = Promise.resolve();
    if (t && t.length > 0) {
      let e,
        i = document.querySelector(`meta[property=csp-nonce]`),
        a = i?.nonce || i?.getAttribute(`nonce`);
      function o(e) {
        return Promise.all(
          e.map((e) =>
            Promise.resolve(e).then(
              (e) => ({ status: `fulfilled`, value: e }),
              (e) => ({ status: `rejected`, reason: e }),
            ),
          ),
        );
      }
      function s(e) {
        return import.meta.resolve ? new URL(import.meta.resolve(e)) : new URL(e, import.meta.url);
      }
      r = o(
        t
          .map((t) => {
            t = be(t, n);
            let r = s(t),
              i = Se(r);
            return Ce(xe, r.href, () => {
              if (e === void 0) {
                e = { all: new Set(), styles: new Set() };
                let t = document.getElementsByTagName(`link`);
                for (let n = t.length - 1; n >= 0; n--) {
                  let r = t[n];
                  (e.all.add(r.href), r.rel === `stylesheet` && e.styles.add(r.href));
                }
              }
              let t = i ? e.styles : e.all,
                n = i ? q[r.href] : void 0;
              if (!n && t.has(r.href)) return;
              let o = document.createElement(`link`);
              if (
                ((o.rel = i ? `stylesheet` : ye),
                i || (o.as = `script`),
                (o.crossOrigin = ``),
                (o.href = r.href),
                a && o.setAttribute(`nonce`, a),
                n && delete q[r.href],
                n?.isConnected ? n.replaceWith(o) : document.head.appendChild(o),
                i)
              )
                return new Promise((e, t) => {
                  let n = (i) => {
                    (o.removeEventListener(`load`, n),
                      o.removeEventListener(`error`, n),
                      i.type === `error`
                        ? ((q[r.href] = o), t(Error(`Unable to preload CSS for ${r}`)))
                        : e(i));
                  };
                  (o.addEventListener(`load`, n), o.addEventListener(`error`, n));
                });
            });
          })
          .filter((e) => e !== void 0),
      );
    }
    function i(e) {
      let t = new Event(`vite:preloadError`, { cancelable: !0 });
      if (((t.payload = e), window.dispatchEvent(t), !t.defaultPrevented)) throw e;
    }
    return r.then((t) => {
      for (let e of t || []) e.status === `rejected` && i(e.reason);
      return e().catch(i);
    });
  },
  we = (0, v.lazy)(() =>
    J(
      () => import(`./PlayersDirectoryPage-Ce2dF6iv.js`),
      __vite__mapDeps([0, 1, 2, 3, 4, 5, 6, 7]),
    ),
  ),
  Te = (0, v.lazy)(() =>
    J(() => import(`./PlayerDetailPage-zuW96sSh.js`), __vite__mapDeps([8, 5, 1, 2, 3, 4, 6, 7])),
  ),
  Ee = (0, v.lazy)(() =>
    J(() => import(`./LoginPage-CcN6q6tE.js`), __vite__mapDeps([9, 1, 10, 2, 4, 3, 11, 12])),
  ),
  De = (0, v.lazy)(() =>
    J(() => import(`./RegisterPage-mLtfaHYG.js`), __vite__mapDeps([13, 1, 10, 2, 4, 5, 3, 11, 12])),
  ),
  Oe = (0, v.lazy)(() =>
    J(() => import(`./ForbiddenPage--nVtfBEv.js`), __vite__mapDeps([14, 5, 1, 2])),
  ),
  ke = (0, v.lazy)(() =>
    J(() => import(`./ClubDashboardPage-CPUGsHsN.js`), __vite__mapDeps([15, 1, 10, 2, 4, 5, 11])),
  );
function Ae() {
  return (0, O.jsxs)(`div`, {
    className: `mx-auto max-w-6xl space-y-10 px-4 py-8`,
    children: [
      (0, O.jsx)(`section`, {
        className: `relative overflow-hidden rounded-2xl bg-brand-navy px-6 py-12 text-white shadow-elevated sm:px-12 sm:py-16`,
        children: (0, O.jsxs)(`div`, {
          className: `max-w-2xl space-y-5`,
          children: [
            (0, O.jsx)(V, { tone: `gold`, children: P.app.federation }),
            (0, O.jsx)(`h1`, {
              className: `font-serif text-4xl leading-tight sm:text-5xl`,
              children: `Révélez les talents du basketball burkinabè.`,
            }),
            (0, O.jsx)(`p`, {
              className: `text-base text-slate-200 sm:text-lg`,
              children: `Annuaire officiel des joueurs, recrutement certifié par les clubs et suivi fédéral pensé pour les réalités du terrain.`,
            }),
            (0, O.jsxs)(`div`, {
              className: `flex flex-wrap gap-3 pt-2`,
              children: [
                (0, O.jsx)(c, {
                  to: M.players,
                  children: (0, O.jsxs)(H, {
                    size: `lg`,
                    variant: `primary`,
                    children: [
                      `Explorer les joueurs`,
                      (0, O.jsx)(g, { className: `h-4 w-4`, 'aria-hidden': `true` }),
                    ],
                  }),
                }),
                (0, O.jsx)(c, {
                  to: M.register,
                  children: (0, O.jsx)(H, {
                    size: `lg`,
                    variant: `outline`,
                    className: `border-slate-500 text-white hover:bg-slate-800`,
                    children: `Créer un compte`,
                  }),
                }),
              ],
            }),
          ],
        }),
      }),
      (0, O.jsxs)(`section`, {
        className: `grid gap-4 sm:grid-cols-3`,
        children: [
          (0, O.jsxs)(G, {
            children: [
              (0, O.jsx)(f, { className: `h-6 w-6 text-brand-orange`, 'aria-hidden': `true` }),
              (0, O.jsx)(`h2`, {
                className: `mt-3 font-serif text-2xl text-brand-navy dark:text-white`,
                children: `Détection nationale`,
              }),
              (0, O.jsx)(`p`, {
                className: `mt-1 text-sm text-slate-600 dark:text-slate-300`,
                children: `Ouagadougou, Bobo-Dioulasso, Koudougou : chaque talent gagne en visibilité.`,
              }),
            ],
          }),
          (0, O.jsxs)(G, {
            children: [
              (0, O.jsx)(ce, { className: `h-6 w-6 text-brand-gold`, 'aria-hidden': `true` }),
              (0, O.jsx)(`h2`, {
                className: `mt-3 font-serif text-2xl text-brand-navy dark:text-white`,
                children: `Protection des mineurs`,
              }),
              (0, O.jsx)(`p`, {
                className: `mt-1 text-sm text-slate-600 dark:text-slate-300`,
                children: `Consentement parental vérifié et coordonnées masquées par défaut.`,
              }),
            ],
          }),
          (0, O.jsxs)(G, {
            children: [
              (0, O.jsx)(se, { className: `h-6 w-6 text-brand-orange`, 'aria-hidden': `true` }),
              (0, O.jsx)(`h2`, {
                className: `mt-3 font-serif text-2xl text-brand-navy dark:text-white`,
                children: `Validation FEBBA`,
              }),
              (0, O.jsx)(`p`, {
                className: `mt-1 text-sm text-slate-600 dark:text-slate-300`,
                children: `Clubs, entraîneurs et agents homologués pour un recrutement fiable.`,
              }),
            ],
          }),
        ],
      }),
    ],
  });
}
function Y({ title: e }) {
  return (0, O.jsx)(`div`, {
    className: `mx-auto max-w-4xl px-4 py-10`,
    children: (0, O.jsxs)(G, {
      children: [
        (0, O.jsx)(`h1`, {
          className: `font-serif text-3xl text-brand-navy dark:text-white`,
          children: e,
        }),
        (0, O.jsx)(`p`, {
          className: `mt-2 text-sm text-slate-600 dark:text-slate-300`,
          children: `Module prêt à être branché aux Étapes 4 et 5.`,
        }),
      ],
    }),
  });
}
function X() {
  return (0, O.jsxs)(`div`, {
    className: `mx-auto max-w-6xl space-y-4 px-4 py-8`,
    children: [
      (0, O.jsx)(K, { className: `h-10 w-64` }),
      (0, O.jsx)(K, { className: `h-48 w-full` }),
    ],
  });
}
var je = ee([
  {
    element: (0, O.jsx)(ve, {}),
    children: [
      { path: M.home, element: (0, O.jsx)(Ae, {}) },
      {
        path: M.players,
        element: (0, O.jsx)(v.Suspense, {
          fallback: (0, O.jsx)(X, {}),
          children: (0, O.jsx)(we, {}),
        }),
      },
      {
        path: M.playerDetail,
        element: (0, O.jsx)(v.Suspense, {
          fallback: (0, O.jsx)(X, {}),
          children: (0, O.jsx)(Te, {}),
        }),
      },
      { path: M.offers, element: (0, O.jsx)(Y, { title: `Offres de recrutement` }) },
      { path: M.events, element: (0, O.jsx)(Y, { title: `Événements & détections` }) },
      { path: M.stats, element: (0, O.jsx)(Y, { title: `Statistiques nationales` }) },
      {
        path: M.login,
        element: (0, O.jsx)(v.Suspense, {
          fallback: (0, O.jsx)(X, {}),
          children: (0, O.jsx)(Ee, {}),
        }),
      },
      {
        path: M.register,
        element: (0, O.jsx)(v.Suspense, {
          fallback: (0, O.jsx)(X, {}),
          children: (0, O.jsx)(De, {}),
        }),
      },
      {
        path: M.forbidden,
        element: (0, O.jsx)(v.Suspense, {
          fallback: (0, O.jsx)(X, {}),
          children: (0, O.jsx)(Oe, {}),
        }),
      },
      { path: `*`, element: (0, O.jsx)(Y, { title: `Page introuvable (404)` }) },
    ],
  },
  {
    element: (0, O.jsx)(F, {}),
    children: [
      {
        element: (0, O.jsx)(v.Suspense, {
          fallback: (0, O.jsx)(X, {}),
          children: (0, O.jsx)(ge, {}),
        }),
        children: [
          { path: M.dashboard, element: (0, O.jsx)(Y, { title: `Tableau de bord` }) },
          {
            path: M.clubDashboard,
            element: (0, O.jsx)(v.Suspense, {
              fallback: (0, O.jsx)(X, {}),
              children: (0, O.jsx)(ke, {}),
            }),
          },
          { path: M.profile, element: (0, O.jsx)(Y, { title: `Mon profil` }) },
          { path: M.messages, element: (0, O.jsx)(Y, { title: `Messagerie` }) },
        ],
      },
    ],
  },
]);
function Z({ title: e = P.states.errorTitle, message: t, onRetry: n }) {
  return (0, O.jsxs)(G, {
    className: `flex flex-col items-center justify-center border-red-200 py-10 text-center dark:border-red-900/50`,
    children: [
      (0, O.jsx)(`div`, {
        className: `mb-3 rounded-full bg-red-100 p-3 text-red-600 dark:bg-red-950/60 dark:text-red-400`,
        children: (0, O.jsx)(ae, { className: `h-6 w-6`, 'aria-hidden': `true` }),
      }),
      (0, O.jsx)(`h2`, {
        className: `font-serif text-2xl text-brand-navy dark:text-white`,
        children: e,
      }),
      (0, O.jsx)(`p`, {
        className: `mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300`,
        children: t,
      }),
      n
        ? (0, O.jsx)(H, {
            variant: `outline`,
            className: `mt-5`,
            onClick: n,
            children: P.states.retry,
          })
        : null,
    ],
  });
}
var Q = class extends v.Component {
  state = { hasError: !1 };
  static getDerivedStateFromError() {
    return { hasError: !0 };
  }
  componentDidCatch() {}
  render() {
    return this.state.hasError
      ? (0, O.jsx)(`div`, {
          className: `mx-auto max-w-xl px-4 py-16`,
          children: (0, O.jsx)(Z, {
            message: `L'application a rencontré un problème d'affichage.`,
            onRetry: () => {
              window.location.reload();
            },
          }),
        })
      : this.props.children;
  }
};
function Me() {
  return (0, O.jsx)(Q, { children: (0, O.jsx)(j, { children: (0, O.jsx)(o, { router: je }) }) });
}
async function Ne() {
  {
    let { worker: e } = await J(
      async () => {
        let { worker: e } = await import(`./browser-Bv3mJ2Hp.js`);
        return { worker: e };
      },
      __vite__mapDeps([16, 10, 1, 2, 4, 7]),
    );
    await e.start();
  }
}
var $ = document.getElementById(`root`);
$ &&
  Ne().then(() => {
    (0, y.createRoot)($).render((0, O.jsx)(v.StrictMode, { children: (0, O.jsx)(Me, {}) }));
  });
export {
  V as a,
  M as c,
  S as d,
  x as f,
  H as i,
  N as l,
  K as n,
  z as o,
  b as p,
  G as r,
  P as s,
  Z as t,
  A as u,
};
