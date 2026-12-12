import { t as e } from './data-vendor-BtxR-XXu.js';
import { s as t } from './index-tCJX2I7T.js';
function n(e) {
  return typeof e != `object` || !e ? !1 : typeof e.code == `string`;
}
function r(r) {
  if (e.isAxiosError(r)) {
    if (r.code === `ECONNABORTED`)
      return {
        kind: `TIMEOUT`,
        status: 0,
        code: `TIMEOUT`,
        message: t.errors.timeout,
        fieldErrors: {},
      };
    if (!r.response)
      return {
        kind: `NETWORK`,
        status: 0,
        code: `NETWORK_ERROR`,
        message: t.errors.network,
        fieldErrors: {},
      };
    let e = r.response.status,
      i = r.response.data,
      a = n(i) ? i : null,
      o = {};
    if (a?.violations) for (let e of a.violations) e.field && e.message && (o[e.field] = e.message);
    if (e === 401)
      return {
        kind: `UNAUTHORIZED`,
        status: e,
        code: a?.code ?? `UNAUTHORIZED`,
        message: t.errors.unauthorized,
        fieldErrors: o,
      };
    if (e === 403)
      return {
        kind: `FORBIDDEN`,
        status: e,
        code: a?.code ?? `ACCESS_DENIED`,
        message: a?.detail ?? a?.title ?? t.errors.forbidden,
        fieldErrors: o,
      };
    if (e === 404)
      return {
        kind: `NOT_FOUND`,
        status: e,
        code: a?.code ?? `NOT_FOUND`,
        message: a?.detail ?? a?.title ?? t.errors.notFound,
        fieldErrors: o,
      };
    if (e === 400 || e === 422)
      return {
        kind: `VALIDATION`,
        status: e,
        code: a?.code ?? `VALIDATION_FAILED`,
        message: a?.detail ?? a?.title ?? t.errors.validation,
        fieldErrors: o,
      };
    if (e >= 500)
      return {
        kind: `SERVER`,
        status: e,
        code: a?.code ?? `INTERNAL_ERROR`,
        message: t.errors.generic,
        fieldErrors: {},
      };
  }
  return {
    kind: `UNKNOWN`,
    status: 0,
    code: `UNKNOWN_ERROR`,
    message: t.errors.generic,
    fieldErrors: {},
  };
}
export { r as t };
