import { d as e, f as t } from './index-tCJX2I7T.js';
import { d as n, n as r } from './data-vendor-BtxR-XXu.js';
import { t as i } from './players.contract-D0_zSgOt.js';
function a(e) {
  return !e || e <= 0 ? `—` : `${String(e)} cm`;
}
function o(e) {
  return e
    ? `Coordonnées vérifiées disponibles`
    : `Coordonnées protégées (mineur ou compte non homologué)`;
}
async function s(n) {
  return (await e.get(`${t}${i.list}`, { params: n })).data;
}
async function c(n) {
  return (await e.get(`${t}${i.detail(n)}`)).data;
}
function l(e) {
  return r({ queryKey: [`players`, e], queryFn: () => s(e), placeholderData: n });
}
function u(e) {
  return r({ queryKey: [`player`, e], queryFn: () => c(e ?? ``), enabled: !!e });
}
export { a as i, l as n, o as r, u as t };
