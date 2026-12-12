import { d as e, f as t, p as n } from './index-tCJX2I7T.js';
import { i as r, n as i, r as a, t as o } from './vendor-BQReJcZM.js';
async function s(r) {
  return (await e.post(`${t}${n.login}`, r)).data;
}
async function c(r) {
  return (await e.post(`${t}${n.register}`, r)).data;
}
var l = a({
    email: r()
      .trim()
      .pipe(i({ error: `Adresse e-mail invalide.` })),
    password: r().min(6, `Le mot de passe doit contenir au moins 6 caractères.`),
  }),
  u = a({
    role: o([`PLAYER`, `CLUB`, `COACH`, `AGENT`, `GUARDIAN`]),
    fullName: r().trim().min(2, `Nom complet requis (2 caractères minimum).`).max(100),
    email: r()
      .trim()
      .pipe(i({ error: `Adresse e-mail invalide.` })),
    city: r().trim().min(2, `Ville requise.`).max(60),
    password: r().min(10, `Le mot de passe doit contenir au moins 10 caractères.`).max(128),
  });
export { c as i, u as n, s as r, l as t };
