import { r as e } from './rolldown-runtime-BLXQ4ufn.js';
import { f as t } from './react-vendor-B2Bxnvr1.js';
import {
  _ as n,
  a as r,
  c as i,
  f as a,
  g as o,
  h as s,
  i as c,
  l,
  m as u,
  o as d,
  p as f,
  r as p,
  s as m,
  u as h,
  v as g,
  y as _,
} from './data-vendor-BtxR-XXu.js';
var ee = class extends d {
  #e;
  #t;
  #n;
  #r;
  constructor(e) {
    (super(),
      (this.#e = e.client),
      (this.mutationId = e.mutationId),
      (this.#n = e.mutationCache),
      (this.#t = []),
      (this.state = e.state || v()),
      this.setOptions(e.options),
      this.scheduleGc());
  }
  setOptions(e) {
    ((this.options = e), this.updateGcTime(this.options.gcTime));
  }
  get meta() {
    return this.options.meta;
  }
  addObserver(e) {
    this.#t.includes(e) ||
      (this.#t.push(e),
      this.clearGcTimeout(),
      this.#n.notify({ type: `observerAdded`, mutation: this, observer: e }));
  }
  removeObserver(e) {
    ((this.#t = this.#t.filter((t) => t !== e)),
      this.#n.has(this) && this.scheduleGc(),
      this.#n.notify({ type: `observerRemoved`, mutation: this, observer: e }));
  }
  optionalRemove() {
    this.#t.length || (this.state.status === `pending` ? this.scheduleGc() : this.#n.remove(this));
  }
  continue() {
    return (
      this.#r?.continue() ??
      (this.state.status === `pending` ? this.execute(this.state.variables) : Promise.resolve())
    );
  }
  async execute(e) {
    let t = () => {
        this.#i({ type: `continue` });
      },
      n = { client: this.#e, meta: this.options.meta, mutationKey: this.options.mutationKey },
      r = (this.#r = c({
        fn: () =>
          this.options.mutationFn
            ? this.options.mutationFn(e, n)
            : Promise.reject(Error(`No mutationFn found`)),
        onFail: (e, t) => {
          this.#i({ type: `failed`, failureCount: e, error: t });
        },
        onPause: () => {
          this.#i({ type: `pause` });
        },
        onContinue: t,
        retry: this.options.retry ?? 0,
        retryDelay: this.options.retryDelay,
        networkMode: this.options.networkMode,
        canRun: () => this.#n.canRun(this),
      })),
      i = this.state.status === `pending`,
      a = !r.canStart();
    try {
      if (i) t();
      else {
        (this.#i({ type: `pending`, variables: e, isPaused: a }),
          this.#n.config.onMutate && (await this.#n.config.onMutate(e, this, n)));
        let t = await this.options.onMutate?.(e, n);
        t !== this.state.context &&
          this.#i({ type: `pending`, context: t, variables: e, isPaused: a });
      }
      this.state.isPaused && r.canStart() && t();
      let o = await r.start();
      return (
        await this.#n.config.onSuccess?.(o, e, this.state.context, this, n),
        await this.options.onSuccess?.(o, e, this.state.context, n),
        await this.#n.config.onSettled?.(
          o,
          null,
          this.state.variables,
          this.state.context,
          this,
          n,
        ),
        await this.options.onSettled?.(o, null, e, this.state.context, n),
        this.#i({ type: `success`, data: o }),
        o
      );
    } catch (t) {
      try {
        await this.#n.config.onError?.(t, e, this.state.context, this, n);
      } catch (e) {
        Promise.reject(e);
      }
      try {
        await this.options.onError?.(t, e, this.state.context, n);
      } catch (e) {
        Promise.reject(e);
      }
      try {
        await this.#n.config.onSettled?.(
          void 0,
          t,
          this.state.variables,
          this.state.context,
          this,
          n,
        );
      } catch (e) {
        Promise.reject(e);
      }
      try {
        await this.options.onSettled?.(void 0, t, e, this.state.context, n);
      } catch (e) {
        Promise.reject(e);
      }
      throw (this.#i({ type: `error`, error: t }), t);
    } finally {
      (this.#r === r && (this.#r = void 0), this.#n.runNext(this));
    }
  }
  #i(e) {
    let t = (t) => {
      switch (e.type) {
        case `failed`:
          return { ...t, failureCount: e.failureCount, failureReason: e.error };
        case `pause`:
          return { ...t, isPaused: !0 };
        case `continue`:
          return { ...t, isPaused: !1 };
        case `pending`:
          return {
            ...t,
            context: e.context,
            data: void 0,
            failureCount: 0,
            failureReason: null,
            error: null,
            isPaused: e.isPaused,
            status: `pending`,
            variables: e.variables,
            submittedAt: Date.now(),
          };
        case `success`:
          return {
            ...t,
            data: e.data,
            failureCount: 0,
            failureReason: null,
            error: null,
            status: `success`,
            isPaused: !1,
          };
        case `error`:
          return {
            ...t,
            data: void 0,
            error: e.error,
            failureCount: t.failureCount + 1,
            failureReason: e.error,
            isPaused: !1,
            status: `error`,
          };
      }
    };
    ((this.state = t(this.state)),
      m.batch(() => {
        (this.#t.forEach((t) => {
          t.onMutationUpdate(e);
        }),
          this.#n.notify({ mutation: this, type: `updated`, action: e }));
      }));
  }
};
function v() {
  return {
    context: void 0,
    data: void 0,
    error: null,
    failureCount: 0,
    failureReason: null,
    isPaused: !1,
    status: `idle`,
    variables: void 0,
    submittedAt: 0,
  };
}
var te = class extends _ {
  #e;
  #t;
  #n;
  constructor(e = {}) {
    (super(), (this.config = e), (this.#e = new Set()), (this.#t = new Map()), (this.#n = 0));
  }
  build(e, t, n) {
    let r = new ee({
      client: e,
      mutationCache: this,
      mutationId: ++this.#n,
      options: e.defaultMutationOptions(t),
      state: n,
    });
    return (this.add(r), r);
  }
  add(e) {
    this.#e.add(e);
    let t = y(e);
    if (typeof t == `string`) {
      let n = this.#t.get(t);
      n ? n.push(e) : this.#t.set(t, [e]);
    }
    this.notify({ type: `added`, mutation: e });
  }
  remove(e) {
    if (this.#e.delete(e)) {
      e.destroy();
      let t = y(e);
      if (typeof t == `string`) {
        let n = this.#t.get(t);
        if (n) {
          if (n.length > 1) {
            let t = n.indexOf(e);
            t !== -1 && n.splice(t, 1);
          } else n[0] === e && this.#t.delete(t);
        }
      }
    }
    this.notify({ type: `removed`, mutation: e });
  }
  has(e) {
    return this.#e.has(e);
  }
  canRun(e) {
    let t = y(e);
    if (typeof t == `string`) {
      let n = this.#t.get(t)?.find((e) => e.state.status === `pending`);
      return !n || n === e;
    }
    return !0;
  }
  runNext(e) {
    let t = y(e);
    return typeof t == `string`
      ? (this.#t
          .get(t)
          ?.find((t) => t !== e && t.state.isPaused)
          ?.continue() ?? Promise.resolve())
      : Promise.resolve();
  }
  clear() {
    m.batch(() => {
      let e = this.getAll();
      (this.#e.clear(),
        this.#t.clear(),
        e.forEach((e) => e.destroy()),
        e.forEach((e) => {
          this.notify({ type: `removed`, mutation: e });
        }));
    });
  }
  getAll() {
    return Array.from(this.#e);
  }
  find(e) {
    let t = { exact: !0, ...e };
    return this.getAll().find((e) => a(t, e));
  }
  findAll(e = {}) {
    return this.getAll().filter((t) => a(e, t));
  }
  notify(e) {
    m.batch(() => {
      this.listeners.forEach((t) => {
        t(e);
      });
    });
  }
  resumePausedMutations() {
    let e = this.getAll().filter((e) => e.state.isPaused);
    return m.batch(() => Promise.all(e.map((e) => e.continue().catch(u))));
  }
};
function y(e) {
  return e.options.scope?.id;
}
var b = class extends _ {
    #e;
    constructor(e = {}) {
      (super(), (this.config = e), (this.#e = new Map()));
    }
    build(e, t, n) {
      let r = t.queryKey,
        i = t.queryHash ?? h(r, t),
        a = this.get(i);
      return (
        a ||
          ((a = new p({
            client: e,
            queryKey: r,
            queryHash: i,
            options: e.defaultQueryOptions(t),
            state: n,
            defaultOptions: e.getQueryDefaults(r),
          })),
          this.add(a)),
        a
      );
    }
    add(e) {
      this.#e.has(e.queryHash) ||
        (this.#e.set(e.queryHash, e), this.notify({ type: `added`, query: e }));
    }
    remove(e) {
      this.#e.get(e.queryHash) === e &&
        (e.destroy(), this.#e.delete(e.queryHash), this.notify({ type: `removed`, query: e }));
    }
    clear() {
      m.batch(() => {
        this.getAll().forEach((e) => {
          this.remove(e);
        });
      });
    }
    get(e) {
      return this.#e.get(e);
    }
    getAll() {
      return [...this.#e.values()];
    }
    find(e) {
      let t = { exact: !0, ...e };
      return this.getAll().find((e) => f(t, e));
    }
    findAll(e = {}) {
      let t = this.getAll();
      return Object.keys(e).length > 0 ? t.filter((t) => f(e, t)) : t;
    }
    notify(e) {
      m.batch(() => {
        this.listeners.forEach((t) => {
          t(e);
        });
      });
    }
    onFocus() {
      m.batch(() => {
        this.getAll().forEach((e) => {
          e.onFocus();
        });
      });
    }
    onOnline() {
      m.batch(() => {
        this.getAll().forEach((e) => {
          e.onOnline();
        });
      });
    }
  },
  ne = class {
    #e;
    #t;
    #n;
    #r;
    #i;
    #a;
    #o;
    #s;
    constructor(e = {}) {
      ((this.#e = e.queryCache || new b()),
        (this.#t = e.mutationCache || new te()),
        (this.#n = e.defaultOptions || {}),
        (this.#r = new Map()),
        (this.#i = new Map()),
        (this.#a = 0));
    }
    mount() {
      (this.#a++,
        this.#a === 1 &&
          ((this.#o = g.subscribe(async (e) => {
            e && (await this.resumePausedMutations(), this.#e.onFocus());
          })),
          (this.#s = r.subscribe(async (e) => {
            e && (await this.resumePausedMutations(), this.#e.onOnline());
          }))));
    }
    unmount() {
      (this.#a--,
        this.#a === 0 && (this.#o?.(), (this.#o = void 0), this.#s?.(), (this.#s = void 0)));
    }
    isFetching(e) {
      return this.#e.findAll({ ...e, fetchStatus: `fetching` }).length;
    }
    isMutating(e) {
      return this.#t.findAll({ ...e, status: `pending` }).length;
    }
    getQueryData(e) {
      let t = this.defaultQueryOptions({ queryKey: e });
      return this.#e.get(t.queryHash)?.state.data;
    }
    ensureQueryData(e) {
      let t = this.defaultQueryOptions(e),
        n = this.#e.build(this, t),
        r = n.state.data;
      return r === void 0
        ? this.fetchQuery(e)
        : (e.revalidateIfStale && n.isStaleByTime(o(t.staleTime, n)) && this.prefetchQuery(t),
          Promise.resolve(r));
    }
    getQueriesData(e) {
      return this.#e.findAll(e).map(({ queryKey: e, state: t }) => [e, t.data]);
    }
    setQueryData(e, t, n) {
      let r = this.defaultQueryOptions({ queryKey: e }),
        a = this.#e.get(r.queryHash)?.state.data,
        o = i(t, a);
      if (o !== void 0) return this.#e.build(this, r).setData(o, { ...n, manual: !0 });
    }
    setQueriesData(e, t, n) {
      return m.batch(() =>
        this.#e.findAll(e).map(({ queryKey: e }) => [e, this.setQueryData(e, t, n)]),
      );
    }
    getQueryState(e) {
      let t = this.defaultQueryOptions({ queryKey: e });
      return this.#e.get(t.queryHash)?.state;
    }
    removeQueries(e) {
      let t = this.#e;
      m.batch(() => {
        t.findAll(e).forEach((e) => {
          t.remove(e);
        });
      });
    }
    resetQueries(e, t) {
      let n = this.#e;
      return m.batch(() => {
        let r = n.findAll(e),
          i = new Set(r);
        return (
          r.forEach((e) => {
            e.reset();
          }),
          this.refetchQueries({ type: `active`, predicate: (e) => i.has(e) }, t)
        );
      });
    }
    cancelQueries(e, t = {}) {
      let n = { revert: !0, ...t },
        r = m.batch(() => this.#e.findAll(e).map((e) => e.cancel(n)));
      return Promise.all(r).then(u).catch(u);
    }
    invalidateQueries(e, t = {}) {
      return m.batch(
        () => (
          this.#e.findAll(e).forEach((e) => {
            e.invalidate();
          }),
          e?.refetchType === `none`
            ? Promise.resolve()
            : this.refetchQueries({ ...e, type: e?.refetchType ?? e?.type ?? `active` }, t)
        ),
      );
    }
    refetchQueries(e, t = {}) {
      let n = { ...t, cancelRefetch: t.cancelRefetch ?? !0 },
        r = m.batch(() =>
          this.#e
            .findAll(e)
            .filter((e) => !e.isDisabled() && !e.isStatic())
            .map((e) => {
              let t = e.fetch(void 0, n),
                r = e.state.fetchStatus === `paused`;
              return ((!n.throwOnError || r) && (t = t.catch(u)), r ? Promise.resolve() : t);
            }),
        );
      return Promise.all(r).then(u);
    }
    async query(e) {
      let t = this.defaultQueryOptions(e);
      t.retry === void 0 && (t.retry = !1);
      let n = this.#e.build(this, t),
        r = n.isStaleByTime(o(t.staleTime, n)) ? await n.fetch(t) : n.state.data,
        i = t.select;
      return i ? i(r) : r;
    }
    fetchQuery(e) {
      let t = this.defaultQueryOptions(e);
      t.retry === void 0 && (t.retry = !1);
      let n = this.#e.build(this, t);
      return n.isStaleByTime(o(t.staleTime, n)) ? n.fetch(t) : Promise.resolve(n.state.data);
    }
    prefetchQuery(e) {
      return this.fetchQuery(e).then(u).catch(u);
    }
    infiniteQuery(e) {
      return ((e._type = `infinite`), this.query(e));
    }
    fetchInfiniteQuery(e) {
      return ((e._type = `infinite`), this.fetchQuery(e));
    }
    prefetchInfiniteQuery(e) {
      return this.fetchInfiniteQuery(e).then(u).catch(u);
    }
    ensureInfiniteQueryData(e) {
      return ((e._type = `infinite`), this.ensureQueryData(e));
    }
    resumePausedMutations() {
      return r.isOnline() ? this.#t.resumePausedMutations() : Promise.resolve();
    }
    getQueryCache() {
      return this.#e;
    }
    getMutationCache() {
      return this.#t;
    }
    getDefaultOptions() {
      return this.#n;
    }
    setDefaultOptions(e) {
      this.#n = e;
    }
    setQueryDefaults(e, t) {
      this.#r.set(l(e), { queryKey: e, defaultOptions: t });
    }
    getQueryDefaults(e) {
      let t = [...this.#r.values()],
        n = {};
      return (
        t.forEach((t) => {
          s(e, t.queryKey) && Object.assign(n, t.defaultOptions);
        }),
        n
      );
    }
    setMutationDefaults(e, t) {
      this.#i.set(l(e), { mutationKey: e, defaultOptions: t });
    }
    getMutationDefaults(e) {
      let t = [...this.#i.values()],
        n = {};
      return (
        t.forEach((t) => {
          s(e, t.mutationKey) && Object.assign(n, t.defaultOptions);
        }),
        n
      );
    }
    defaultQueryOptions(e) {
      if (e._defaulted) return e;
      let t = { ...this.#n.queries, ...this.getQueryDefaults(e.queryKey), ...e, _defaulted: !0 };
      return (
        (t.queryHash ||= h(t.queryKey, t)),
        t.refetchOnReconnect === void 0 && (t.refetchOnReconnect = t.networkMode !== `always`),
        t.throwOnError === void 0 && (t.throwOnError = !!t.suspense),
        !t.networkMode && t.persister && (t.networkMode = `offlineFirst`),
        t.queryFn === n && (t.enabled = !1),
        t
      );
    }
    defaultMutationOptions(e) {
      return e?._defaulted
        ? e
        : {
            ...this.#n.mutations,
            ...(e?.mutationKey && this.getMutationDefaults(e.mutationKey)),
            ...e,
            _defaulted: !0,
          };
    }
    clear() {
      (this.#e.clear(), this.#t.clear());
    }
  };
function x(e) {
  var t,
    n,
    r = ``;
  if (typeof e == `string` || typeof e == `number`) r += e;
  else if (typeof e == `object`) {
    if (Array.isArray(e)) {
      var i = e.length;
      for (t = 0; t < i; t++) e[t] && (n = x(e[t])) && (r && (r += ` `), (r += n));
    } else for (n in e) e[n] && (r && (r += ` `), (r += n));
  }
  return r;
}
function S() {
  for (var e, t, n = 0, r = ``, i = arguments.length; n < i; n++)
    (e = arguments[n]) && (t = x(e)) && (r && (r += ` `), (r += t));
  return r;
}
var re = (e, t) => {
    let n = Array(e.length + t.length);
    for (let t = 0; t < e.length; t++) n[t] = e[t];
    for (let r = 0; r < t.length; r++) n[e.length + r] = t[r];
    return n;
  },
  C = (e, t) => ({ classGroupId: e, validator: t }),
  ie = (e = new Map(), t = null, n) => ({ nextPart: e, validators: t, classGroupId: n }),
  w = `-`,
  ae = [],
  oe = `arbitrary..`,
  se = (e) => {
    let t = ue(e),
      { conflictingClassGroups: n, conflictingClassGroupModifiers: r } = e;
    return {
      getClassGroupId: (e) => {
        if (e.startsWith(`[`) && e.endsWith(`]`)) return le(e);
        let n = e.split(w);
        return ce(n, +(n[0] === `` && n.length > 1), t);
      },
      getConflictingClassGroupIds: (e, t) => {
        if (t) {
          let t = r[e],
            i = n[e];
          return t ? (i ? re(i, t) : t) : i || ae;
        }
        return n[e] || ae;
      },
    };
  },
  ce = (e, t, n) => {
    if (e.length - t === 0) return n.classGroupId;
    let r = e[t],
      i = n.nextPart.get(r);
    if (i) {
      let n = ce(e, t + 1, i);
      if (n) return n;
    }
    let a = n.validators;
    if (a === null) return;
    let o = t === 0 ? e.join(w) : e.slice(t).join(w),
      s = a.length;
    for (let e = 0; e < s; e++) {
      let t = a[e];
      if (t.validator(o)) return t.classGroupId;
    }
  },
  le = (e) =>
    e.slice(1, -1).indexOf(`:`) === -1
      ? void 0
      : (() => {
          let t = e.slice(1, -1),
            n = t.indexOf(`:`),
            r = t.slice(0, n);
          return r ? oe + r : void 0;
        })(),
  ue = (e) => {
    let { theme: t, classGroups: n } = e;
    return T(n, t);
  },
  T = (e, t) => {
    let n = ie();
    for (let r in e) de(e[r], n, r, t);
    return n;
  },
  de = (e, t, n, r) => {
    let i = e.length;
    for (let a = 0; a < i; a++) fe(e[a], t, n, r);
  },
  fe = (e, t, n, r) => {
    typeof e == `string` ? pe(e, t, n) : typeof e == `function` ? me(e, t, n, r) : E(e, t, n, r);
  },
  pe = (e, t, n) => {
    let r = e === `` ? t : D(t, e);
    r.classGroupId = n;
  },
  me = (e, t, n, r) => {
    he(e)
      ? de(e(r), t, n, r)
      : (t.validators === null && (t.validators = []), t.validators.push(C(n, e)));
  },
  E = (e, t, n, r) => {
    let i = Object.entries(e),
      a = i.length;
    for (let e = 0; e < a; e++) {
      let [a, o] = i[e];
      de(o, D(t, a), n, r);
    }
  },
  D = (e, t) => {
    let n = e,
      r = t.split(w),
      i = r.length;
    for (let e = 0; e < i; e++) {
      let t = r[e],
        i = n.nextPart.get(t);
      (i || ((i = ie()), n.nextPart.set(t, i)), (n = i));
    }
    return n;
  },
  he = (e) => `isThemeGetter` in e && e.isThemeGetter === !0,
  ge = (e) => {
    if (e < 1) return { get: () => void 0, set: () => {} };
    let t = 0,
      n = Object.create(null),
      r = Object.create(null),
      i = (i, a) => {
        ((n[i] = a), t++, t > e && ((t = 0), (r = n), (n = Object.create(null))));
      };
    return {
      get(e) {
        let t = n[e];
        if (t !== void 0) return t;
        if ((t = r[e]) !== void 0) return (i(e, t), t);
      },
      set(e, t) {
        e in n ? (n[e] = t) : i(e, t);
      },
    };
  },
  O = `!`,
  _e = `:`,
  ve = [],
  ye = (e, t, n, r, i) => ({
    modifiers: e,
    hasImportantModifier: t,
    baseClassName: n,
    maybePostfixModifierPosition: r,
    isExternal: i,
  }),
  be = (e) => {
    let { prefix: t, experimentalParseClassName: n } = e,
      r = (e) => {
        let t = [],
          n = 0,
          r = 0,
          i = 0,
          a,
          o = e.length;
        for (let s = 0; s < o; s++) {
          let c = e[s];
          if (n === 0 && r === 0) {
            if (c === _e) {
              (t.push(e.slice(i, s)), (i = s + 1));
              continue;
            }
            if (c === `/`) {
              a = s;
              continue;
            }
          }
          if (c === `[`) n++;
          else if (c === `]`) n--;
          else if (c === `(`) r++;
          else if (c === `)`) r--;
          else if (c === `\\`) s++;
          else if (c === `"` || c === `'`)
            for (; ++s < o;) {
              let t = e[s];
              if (t === `\\`) s++;
              else if (t === c) break;
            }
        }
        let s = t.length === 0 ? e : e.slice(i),
          c = s,
          l = !1;
        s.endsWith(O)
          ? ((c = s.slice(0, -1)), (l = !0))
          : s.startsWith(O) && ((c = s.slice(1)), (l = !0));
        let u = l && s.startsWith(O) ? 1 : 0,
          d = a && a > i ? a - i - u : void 0;
        return ye(t, l, c, d);
      };
    if (t) {
      let e = t + _e,
        n = r;
      r = (t) => (t.startsWith(e) ? n(t.slice(e.length)) : ye(ve, !1, t, void 0, !0));
    }
    if (n) {
      let e = r;
      r = (t) => n({ className: t, parseClassName: e });
    }
    return r;
  },
  xe = (e) => {
    let t = new Map();
    return (
      e.orderSensitiveModifiers.forEach((e, n) => {
        t.set(e, 1e6 + n);
      }),
      (e) => {
        let n = [],
          r = [];
        for (let i = 0; i < e.length; i++) {
          let a = e[i],
            o = a[0] === `[`,
            s = t.has(a);
          o || s ? (r.length > 0 && (r.sort(), n.push(...r), (r = [])), n.push(a)) : r.push(a);
        }
        return (r.length > 0 && (r.sort(), n.push(...r)), n);
      }
    );
  },
  Se = (e) => ({
    cache: ge(e.cacheSize),
    parseClassName: be(e),
    sortModifiers: xe(e),
    postfixLookupClassGroupIds: Ce(e),
    ...se(e),
  }),
  Ce = (e) => {
    let t = Object.create(null),
      n = e.postfixLookupClassGroups;
    if (n) for (let e = 0; e < n.length; e++) t[n[e]] = !0;
    return t;
  },
  we = /\s+/,
  Te = (e, t) => {
    let {
        parseClassName: n,
        getClassGroupId: r,
        getConflictingClassGroupIds: i,
        sortModifiers: a,
        postfixLookupClassGroupIds: o,
      } = t,
      s = [],
      c = e.trim().split(we),
      l = ``;
    for (let e = c.length - 1; e >= 0; --e) {
      let t = c[e],
        {
          isExternal: u,
          modifiers: d,
          hasImportantModifier: f,
          baseClassName: p,
          maybePostfixModifierPosition: m,
        } = n(t);
      if (u) {
        l = t + (l.length > 0 ? ` ` + l : l);
        continue;
      }
      let h = !!m,
        g;
      if (h) {
        g = r(p.substring(0, m));
        let e = g && o[g] ? r(p) : void 0;
        e && e !== g && ((g = e), (h = !1));
      } else g = r(p);
      if (!g) {
        if (!h || ((g = r(p)), !g)) {
          l = t + (l.length > 0 ? ` ` + l : l);
          continue;
        }
        h = !1;
      }
      let _ = d.length === 0 ? `` : d.length === 1 ? d[0] : a(d).join(`:`),
        ee = f ? _ + O : _,
        v = ee + g;
      if (s.indexOf(v) > -1) continue;
      s.push(v);
      let te = i(g, h);
      for (let e = 0; e < te.length; ++e) {
        let t = te[e];
        s.push(ee + t);
      }
      l = t + (l.length > 0 ? ` ` + l : l);
    }
    return l;
  },
  Ee = (...e) => {
    let t = 0,
      n,
      r,
      i = ``;
    for (; t < e.length;) (n = e[t++]) && (r = De(n)) && (i && (i += ` `), (i += r));
    return i;
  },
  De = (e) => {
    if (typeof e == `string`) return e;
    let t,
      n = ``;
    for (let r = 0; r < e.length; r++) e[r] && (t = De(e[r])) && (n && (n += ` `), (n += t));
    return n;
  },
  Oe = (e, ...t) => {
    let n,
      r,
      i,
      a,
      o = (o) => (
        (n = Se(t.reduce((e, t) => t(e), e()))),
        (r = n.cache.get),
        (i = n.cache.set),
        (a = s),
        s(o)
      ),
      s = (e) => {
        let t = r(e);
        if (t) return t;
        let a = Te(e, n);
        return (i(e, a), a);
      };
    return ((a = o), (...e) => a(Ee(...e)));
  },
  ke = [],
  k = (e) => {
    let t = (t) => t[e] || ke;
    return ((t.isThemeGetter = !0), (t.themeKey = e), t);
  },
  Ae = /^\[(?:(\w[\w-]*):)?(.+)\]$/i,
  je = /^\((?:(\w[\w-]*):)?(.+)\)$/i,
  Me = /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/,
  Ne = /^(\d+(\.\d+)?)?(xs|sm|md|lg|xl)$/,
  Pe =
    /\d+(%|px|r?em|[sdl]?v([hwib]|min|max)|pt|pc|in|cm|mm|Q|cap|ch|ex|r?lh|cq(w|h|i|b|min|max))|\b(calc|min|max|clamp)\(.+\)|^--spacing\(.+\)|^0$/,
  Fe = /^[+-]?(?:\d*\.)?\d+(?:[eE][+-]?\d+)?(?:r?ic|r(?:cap|ch|ex))$/,
  Ie =
    /^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color-mix|color|light-dark|contrast-color|device-cmyk|--alpha)\(.+\)$/i,
  Le = /^(?:_*[+-]?(?:\d|\.\d)|[\w-]+\(|_*(?:inherit|initial|revert(?:-layer)?|unset)_*$)/i,
  Re = /^(inset_)?-?((\d+)?\.?(\d+)[a-z]+|0)_-?((\d+)?\.?(\d+)[a-z]+|0)/,
  ze =
    /^(url|image|image-set|cross-fade|element|(repeating-)?(linear|radial|conic)-gradient)\(.+\)$/,
  Be = (e) => Me.test(e),
  A = (e) => !!e && !Number.isNaN(Number(e)),
  Ve = (e) => !!e && Number.isInteger(Number(e)),
  He = (e) => e.endsWith(`%`) && A(e.slice(0, -1)),
  Ue = (e) => Ne.test(e),
  We = () => !0,
  Ge = (e) => (Pe.test(e) || Fe.test(e)) && !Ie.test(e),
  Ke = (e) => Le.test(e) && !Ie.test(e),
  qe = () => !1,
  Je = (e) => Re.test(e),
  Ye = (e) => ze.test(e),
  Xe = (e) => !j(e) && !M(e),
  Ze = (e) =>
    e.startsWith(`@container`) &&
    ((e[10] === `/` && e[11] !== void 0) ||
      (e[11] === `s` && e[16] !== void 0 && e.startsWith(`-size/`, 10)) ||
      (e[11] === `n` && e[18] !== void 0 && e.startsWith(`-normal/`, 10))),
  Qe = (e) => ht(e, yt, qe),
  j = (e) => Ae.test(e),
  $e = (e) => ht(e, bt, Ge),
  et = (e) => ht(e, xt, Ke),
  tt = (e) => ht(e, St, A),
  nt = (e) => ht(e, wt, We),
  rt = (e) => ht(e, Ct, qe),
  it = (e) => ht(e, _t, qe),
  at = (e) => ht(e, vt, Ye),
  ot = (e) => ht(e, Tt, Je),
  M = (e) => je.test(e),
  st = (e) => gt(e, bt),
  ct = (e) => gt(e, xt, !0),
  lt = (e) => gt(e, Ct),
  ut = (e) => gt(e, _t),
  dt = (e) => gt(e, yt),
  ft = (e) => gt(e, vt),
  pt = (e) => gt(e, Tt, !0),
  mt = (e) => gt(e, wt, !0),
  ht = (e, t, n) => {
    let r = Ae.exec(e);
    return r ? (r[1] ? t(r[1]) : n(r[2])) : !1;
  },
  gt = (e, t, n = !1) => {
    let r = je.exec(e);
    return r ? (r[1] ? t(r[1]) : n) : !1;
  },
  _t = (e) => e === `position` || e === `percentage`,
  vt = (e) => e === `image` || e === `url`,
  yt = (e) => e === `length` || e === `size` || e === `bg-size`,
  bt = (e) => e === `length`,
  xt = (e) => e !== `color`,
  St = (e) => e === `number`,
  Ct = (e) => e === `family-name`,
  wt = (e) => e === `number` || e === `weight`,
  Tt = (e) => e === `shadow`,
  Et = Oe(() => {
    let e = k(`color`),
      t = k(`font`),
      n = k(`text`),
      r = k(`font-weight`),
      i = k(`tracking`),
      a = k(`leading`),
      o = k(`breakpoint`),
      s = k(`container`),
      c = k(`spacing`),
      l = k(`radius`),
      u = k(`shadow`),
      d = k(`inset-shadow`),
      f = k(`text-shadow`),
      p = k(`drop-shadow`),
      m = k(`blur`),
      h = k(`perspective`),
      g = k(`aspect`),
      _ = k(`ease`),
      ee = k(`animate`),
      v = () => [`auto`, `avoid`, `all`, `avoid-page`, `page`, `left`, `right`, `column`],
      te = () => [
        `center`,
        `top`,
        `bottom`,
        `left`,
        `right`,
        `top-left`,
        `left-top`,
        `top-right`,
        `right-top`,
        `bottom-right`,
        `right-bottom`,
        `bottom-left`,
        `left-bottom`,
      ],
      y = () => [...te(), M, j],
      b = () => [`auto`, `hidden`, `clip`, `visible`, `scroll`],
      ne = () => [`auto`, `contain`, `none`],
      x = () => [M, j, c],
      S = () => [Be, `full`, `auto`, ...x()],
      re = () => [Ve, `none`, `subgrid`, M, j],
      C = () => [`auto`, { span: [`full`, Ve, M, j] }, Ve, M, j],
      ie = () => [Ve, `auto`, M, j],
      w = () => [`auto`, `min`, `max`, `fr`, A, M, j],
      ae = () => [
        `start`,
        `end`,
        `center`,
        `between`,
        `around`,
        `evenly`,
        `stretch`,
        `baseline`,
        `center-safe`,
        `end-safe`,
      ],
      oe = () => [`start`, `end`, `center`, `stretch`, `center-safe`, `end-safe`],
      se = () => [`auto`, ...x()],
      ce = () => [
        Be,
        `auto`,
        `full`,
        `dvw`,
        `dvh`,
        `lvw`,
        `lvh`,
        `svw`,
        `svh`,
        `min`,
        `max`,
        `fit`,
        ...x(),
      ],
      le = () => [s, Be, `screen`, `full`, `dvw`, `lvw`, `svw`, `min`, `max`, `fit`, ...x()],
      ue = () => [Be, `screen`, `full`, `lh`, `dvh`, `lvh`, `svh`, `min`, `max`, `fit`, ...x()],
      T = () => [e, M, j],
      de = () => [...te(), ut, it, { position: [M, j] }],
      fe = () => [`no-repeat`, { repeat: [``, `x`, `y`, `space`, `round`] }],
      pe = () => [`auto`, `cover`, `contain`, dt, Qe, { size: [M, j] }],
      me = () => [He, st, $e],
      E = () => [``, `none`, `full`, l, M, j],
      D = () => [``, A, st, $e],
      he = () => [`solid`, `dashed`, `dotted`, `double`],
      ge = () => [
        `normal`,
        `multiply`,
        `screen`,
        `overlay`,
        `darken`,
        `lighten`,
        `color-dodge`,
        `color-burn`,
        `hard-light`,
        `soft-light`,
        `difference`,
        `exclusion`,
        `hue`,
        `saturation`,
        `color`,
        `luminosity`,
      ],
      O = () => [A, He, ct, et],
      _e = () => [``, `none`, m, M, j],
      ve = () => [`none`, A, M, j],
      ye = () => [`none`, A, M, j],
      be = () => [A, M, j],
      xe = () => [Be, `full`, ...x()];
    return {
      cacheSize: 500,
      theme: {
        animate: [`spin`, `ping`, `pulse`, `bounce`],
        aspect: [`video`],
        blur: [Ue],
        breakpoint: [Ue],
        color: [We],
        container: [Ue],
        'drop-shadow': [Ue],
        ease: [`in`, `out`, `in-out`],
        font: [Xe],
        'font-weight': [
          `thin`,
          `extralight`,
          `light`,
          `normal`,
          `medium`,
          `semibold`,
          `bold`,
          `extrabold`,
          `black`,
        ],
        'inset-shadow': [Ue],
        leading: [`none`, `tight`, `snug`, `normal`, `relaxed`, `loose`],
        perspective: [`dramatic`, `near`, `normal`, `midrange`, `distant`, `none`],
        radius: [Ue],
        shadow: [Ue],
        spacing: [`px`, A],
        text: [Ue],
        'text-shadow': [Ue],
        tracking: [`tighter`, `tight`, `normal`, `wide`, `wider`, `widest`],
      },
      classGroups: {
        aspect: [{ aspect: [`auto`, `square`, Be, j, M, g] }],
        container: [`container`],
        'container-type': [{ '@container': [``, `normal`, `size`, M, j] }],
        'container-named': [Ze],
        columns: [{ columns: [A, `auto`, j, M, s] }],
        'break-after': [{ 'break-after': v() }],
        'break-before': [{ 'break-before': v() }],
        'break-inside': [{ 'break-inside': [`auto`, `avoid`, `avoid-page`, `avoid-column`] }],
        'box-decoration': [{ 'box-decoration': [`slice`, `clone`] }],
        box: [{ box: [`border`, `content`] }],
        display: [
          `block`,
          `inline-block`,
          `inline`,
          `flex`,
          `inline-flex`,
          `table`,
          `inline-table`,
          `table-caption`,
          `table-cell`,
          `table-column`,
          `table-column-group`,
          `table-footer-group`,
          `table-header-group`,
          `table-row-group`,
          `table-row`,
          `flow-root`,
          `grid`,
          `inline-grid`,
          `contents`,
          `list-item`,
          `hidden`,
        ],
        sr: [`sr-only`],
        'not-sr': [`not-sr-only`],
        float: [{ float: [`right`, `left`, `none`, `start`, `end`] }],
        clear: [{ clear: [`left`, `right`, `both`, `none`, `start`, `end`] }],
        isolation: [`isolate`, `isolation-auto`],
        contain: [{ contain: [`none`, `content`, `strict`, M, j] }],
        'contain-size': [{ contain: [`size`, `inline-size`] }],
        'contain-layout': [`contain-layout`],
        'contain-paint': [`contain-paint`],
        'contain-style': [`contain-style`],
        'object-fit': [{ object: [`contain`, `cover`, `fill`, `none`, `scale-down`] }],
        'object-position': [{ object: y() }],
        overflow: [{ overflow: b() }],
        'overflow-x': [{ 'overflow-x': b() }],
        'overflow-y': [{ 'overflow-y': b() }],
        overscroll: [{ overscroll: ne() }],
        'overscroll-x': [{ 'overscroll-x': ne() }],
        'overscroll-y': [{ 'overscroll-y': ne() }],
        position: [`static`, `fixed`, `absolute`, `relative`, `sticky`],
        inset: [{ inset: S() }],
        'inset-x': [{ 'inset-x': S() }],
        'inset-y': [{ 'inset-y': S() }],
        start: [{ 'inset-s': S(), start: S() }],
        end: [{ 'inset-e': S(), end: S() }],
        'inset-bs': [{ 'inset-bs': S() }],
        'inset-be': [{ 'inset-be': S() }],
        top: [{ top: S() }],
        right: [{ right: S() }],
        bottom: [{ bottom: S() }],
        left: [{ left: S() }],
        visibility: [`visible`, `invisible`, `collapse`],
        z: [{ z: [Ve, `auto`, M, j] }],
        basis: [{ basis: [Be, `full`, `auto`, s, ...x()] }],
        'flex-direction': [{ flex: [`row`, `row-reverse`, `col`, `col-reverse`] }],
        'flex-wrap': [{ flex: [`nowrap`, `wrap`, `wrap-reverse`] }],
        flex: [{ flex: [A, Be, `auto`, `initial`, `none`, M, j] }],
        grow: [{ grow: [``, A, M, j] }],
        shrink: [{ shrink: [``, A, M, j] }],
        order: [{ order: [Ve, `first`, `last`, `none`, M, j] }],
        'grid-cols': [{ 'grid-cols': re() }],
        'col-start-end': [{ col: C() }],
        'col-start': [{ 'col-start': ie() }],
        'col-end': [{ 'col-end': ie() }],
        'grid-rows': [{ 'grid-rows': re() }],
        'row-start-end': [{ row: C() }],
        'row-start': [{ 'row-start': ie() }],
        'row-end': [{ 'row-end': ie() }],
        'grid-flow': [{ 'grid-flow': [`row`, `col`, `dense`, `row-dense`, `col-dense`] }],
        'auto-cols': [{ 'auto-cols': w() }],
        'auto-rows': [{ 'auto-rows': w() }],
        gap: [{ gap: x() }],
        'gap-x': [{ 'gap-x': x() }],
        'gap-y': [{ 'gap-y': x() }],
        'justify-content': [{ justify: [...ae(), `normal`] }],
        'justify-items': [{ 'justify-items': [...oe(), `normal`] }],
        'justify-self': [{ 'justify-self': [`auto`, ...oe()] }],
        'align-content': [{ content: [`normal`, ...ae()] }],
        'align-items': [{ items: [...oe(), { baseline: [``, `last`] }] }],
        'align-self': [{ self: [`auto`, ...oe(), { baseline: [``, `last`] }] }],
        'place-content': [{ 'place-content': ae() }],
        'place-items': [{ 'place-items': [...oe(), `baseline`] }],
        'place-self': [{ 'place-self': [`auto`, ...oe()] }],
        p: [{ p: x() }],
        px: [{ px: x() }],
        py: [{ py: x() }],
        ps: [{ ps: x() }],
        pe: [{ pe: x() }],
        pbs: [{ pbs: x() }],
        pbe: [{ pbe: x() }],
        pt: [{ pt: x() }],
        pr: [{ pr: x() }],
        pb: [{ pb: x() }],
        pl: [{ pl: x() }],
        m: [{ m: se() }],
        mx: [{ mx: se() }],
        my: [{ my: se() }],
        ms: [{ ms: se() }],
        me: [{ me: se() }],
        mbs: [{ mbs: se() }],
        mbe: [{ mbe: se() }],
        mt: [{ mt: se() }],
        mr: [{ mr: se() }],
        mb: [{ mb: se() }],
        ml: [{ ml: se() }],
        'space-x': [{ 'space-x': x() }],
        'space-x-reverse': [`space-x-reverse`],
        'space-y': [{ 'space-y': x() }],
        'space-y-reverse': [`space-y-reverse`],
        size: [{ size: ce() }],
        'inline-size': [{ inline: [`auto`, ...le()] }],
        'min-inline-size': [{ 'min-inline': [`auto`, ...le()] }],
        'max-inline-size': [{ 'max-inline': [`none`, ...le()] }],
        'block-size': [{ block: [`auto`, ...ue()] }],
        'min-block-size': [{ 'min-block': [`auto`, ...ue()] }],
        'max-block-size': [{ 'max-block': [`none`, ...ue()] }],
        w: [{ w: [s, `screen`, ...ce()] }],
        'min-w': [{ 'min-w': [s, `screen`, `none`, ...ce()] }],
        'max-w': [{ 'max-w': [s, `screen`, `none`, `prose`, { screen: [o] }, ...ce()] }],
        h: [{ h: [`screen`, `lh`, ...ce()] }],
        'min-h': [{ 'min-h': [`screen`, `lh`, `none`, ...ce()] }],
        'max-h': [{ 'max-h': [`screen`, `lh`, `none`, ...ce()] }],
        'font-size': [{ text: [`base`, n, st, $e] }],
        'font-smoothing': [`antialiased`, `subpixel-antialiased`],
        'font-style': [`italic`, `not-italic`],
        'font-weight': [{ font: [r, mt, nt] }],
        'font-stretch': [
          {
            'font-stretch': [
              `ultra-condensed`,
              `extra-condensed`,
              `condensed`,
              `semi-condensed`,
              `normal`,
              `semi-expanded`,
              `expanded`,
              `extra-expanded`,
              `ultra-expanded`,
              He,
              M,
              j,
            ],
          },
        ],
        'font-family': [{ font: [lt, rt, t] }],
        'font-features': [{ 'font-features': [M, j] }],
        'fvn-normal': [`normal-nums`],
        'fvn-ordinal': [`ordinal`],
        'fvn-slashed-zero': [`slashed-zero`],
        'fvn-figure': [`lining-nums`, `oldstyle-nums`],
        'fvn-spacing': [`proportional-nums`, `tabular-nums`],
        'fvn-fraction': [`diagonal-fractions`, `stacked-fractions`],
        tracking: [{ tracking: [i, M, j] }],
        'line-clamp': [{ 'line-clamp': [A, `none`, M, j] }],
        leading: [{ leading: [`none`, a, ...x()] }],
        'list-image': [{ 'list-image': [`none`, M, j] }],
        'list-style-position': [{ list: [`inside`, `outside`] }],
        'list-style-type': [{ list: [`disc`, `decimal`, `none`, M, j] }],
        'text-alignment': [{ text: [`left`, `center`, `right`, `justify`, `start`, `end`] }],
        'placeholder-color': [{ placeholder: T() }],
        'text-color': [{ text: T() }],
        'text-decoration': [`underline`, `overline`, `line-through`, `no-underline`],
        'text-decoration-style': [{ decoration: [...he(), `wavy`] }],
        'text-decoration-thickness': [{ decoration: [A, `from-font`, `auto`, st, ut, $e] }],
        'text-decoration-color': [{ decoration: T() }],
        'underline-offset': [{ 'underline-offset': [A, `auto`, M, j] }],
        'text-transform': [`uppercase`, `lowercase`, `capitalize`, `normal-case`],
        'text-overflow': [`text-ellipsis`, `text-clip`],
        truncate: [`truncate`],
        'text-wrap': [{ text: [`wrap`, `nowrap`, `balance`, `pretty`] }],
        indent: [{ indent: x() }],
        'tab-size': [{ tab: [Ve, M, j] }],
        'vertical-align': [
          {
            align: [
              `baseline`,
              `top`,
              `middle`,
              `bottom`,
              `text-top`,
              `text-bottom`,
              `sub`,
              `super`,
              M,
              j,
            ],
          },
        ],
        whitespace: [
          { whitespace: [`normal`, `nowrap`, `pre`, `pre-line`, `pre-wrap`, `break-spaces`] },
        ],
        break: [{ break: [`normal`, `words`, `all`, `keep`] }],
        wrap: [{ wrap: [`break-word`, `anywhere`, `normal`] }],
        hyphens: [{ hyphens: [`none`, `manual`, `auto`] }],
        content: [{ content: [`none`, M, j] }],
        'bg-attachment': [{ bg: [`fixed`, `local`, `scroll`] }],
        'bg-clip': [{ 'bg-clip': [`border`, `padding`, `content`, `text`] }],
        'bg-origin': [{ 'bg-origin': [`border`, `padding`, `content`] }],
        'bg-position': [{ bg: de() }],
        'bg-repeat': [{ bg: fe() }],
        'bg-size': [{ bg: pe() }],
        'bg-image': [
          {
            bg: [
              `none`,
              {
                linear: [{ to: [`t`, `tr`, `r`, `br`, `b`, `bl`, `l`, `tl`] }, Ve, M, j],
                radial: [``, M, j],
                conic: [``, Ve, M, j],
              },
              ft,
              at,
            ],
          },
        ],
        'bg-color': [{ bg: T() }],
        'gradient-from-pos': [{ from: me() }],
        'gradient-via-pos': [{ via: me() }],
        'gradient-to-pos': [{ to: me() }],
        'gradient-from': [{ from: T() }],
        'gradient-via': [{ via: T() }],
        'gradient-to': [{ to: T() }],
        rounded: [{ rounded: E() }],
        'rounded-s': [{ 'rounded-s': E() }],
        'rounded-e': [{ 'rounded-e': E() }],
        'rounded-t': [{ 'rounded-t': E() }],
        'rounded-r': [{ 'rounded-r': E() }],
        'rounded-b': [{ 'rounded-b': E() }],
        'rounded-l': [{ 'rounded-l': E() }],
        'rounded-ss': [{ 'rounded-ss': E() }],
        'rounded-se': [{ 'rounded-se': E() }],
        'rounded-ee': [{ 'rounded-ee': E() }],
        'rounded-es': [{ 'rounded-es': E() }],
        'rounded-tl': [{ 'rounded-tl': E() }],
        'rounded-tr': [{ 'rounded-tr': E() }],
        'rounded-br': [{ 'rounded-br': E() }],
        'rounded-bl': [{ 'rounded-bl': E() }],
        'border-w': [{ border: D() }],
        'border-w-x': [{ 'border-x': D() }],
        'border-w-y': [{ 'border-y': D() }],
        'border-w-s': [{ 'border-s': D() }],
        'border-w-e': [{ 'border-e': D() }],
        'border-w-bs': [{ 'border-bs': D() }],
        'border-w-be': [{ 'border-be': D() }],
        'border-w-t': [{ 'border-t': D() }],
        'border-w-r': [{ 'border-r': D() }],
        'border-w-b': [{ 'border-b': D() }],
        'border-w-l': [{ 'border-l': D() }],
        'divide-x': [{ 'divide-x': D() }],
        'divide-x-reverse': [`divide-x-reverse`],
        'divide-y': [{ 'divide-y': D() }],
        'divide-y-reverse': [`divide-y-reverse`],
        'border-style': [{ border: [...he(), `hidden`, `none`] }],
        'divide-style': [{ divide: [...he(), `hidden`, `none`] }],
        'border-color': [{ border: T() }],
        'border-color-x': [{ 'border-x': T() }],
        'border-color-y': [{ 'border-y': T() }],
        'border-color-s': [{ 'border-s': T() }],
        'border-color-e': [{ 'border-e': T() }],
        'border-color-bs': [{ 'border-bs': T() }],
        'border-color-be': [{ 'border-be': T() }],
        'border-color-t': [{ 'border-t': T() }],
        'border-color-r': [{ 'border-r': T() }],
        'border-color-b': [{ 'border-b': T() }],
        'border-color-l': [{ 'border-l': T() }],
        'divide-color': [{ divide: T() }],
        'outline-style': [{ outline: [...he(), `none`, `hidden`] }],
        'outline-offset': [{ 'outline-offset': [A, M, j] }],
        'outline-w': [{ outline: [``, A, st, $e] }],
        'outline-color': [{ outline: T() }],
        shadow: [{ shadow: [``, `inner`, `none`, u, pt, ot] }],
        'shadow-color': [{ shadow: T() }],
        'inset-shadow': [{ 'inset-shadow': [`none`, d, pt, ot] }],
        'inset-shadow-color': [{ 'inset-shadow': T() }],
        'ring-w': [{ ring: D() }],
        'ring-w-inset': [`ring-inset`],
        'ring-color': [{ ring: T() }],
        'ring-offset-w': [{ 'ring-offset': [A, $e] }],
        'ring-offset-color': [{ 'ring-offset': T() }],
        'inset-ring-w': [{ 'inset-ring': D() }],
        'inset-ring-color': [{ 'inset-ring': T() }],
        'text-shadow': [{ 'text-shadow': [`none`, f, pt, ot] }],
        'text-shadow-color': [{ 'text-shadow': T() }],
        opacity: [{ opacity: [A, M, j] }],
        'mix-blend': [{ 'mix-blend': [...ge(), `plus-darker`, `plus-lighter`] }],
        'bg-blend': [{ 'bg-blend': ge() }],
        'mask-clip': [
          { 'mask-clip': [`border`, `padding`, `content`, `fill`, `stroke`, `view`] },
          `mask-no-clip`,
        ],
        'mask-composite': [{ mask: [`add`, `subtract`, `intersect`, `exclude`] }],
        'mask-image-linear-pos': [{ 'mask-linear': [A, M, j] }],
        'mask-image-linear-from-pos': [{ 'mask-linear-from': O() }],
        'mask-image-linear-to-pos': [{ 'mask-linear-to': O() }],
        'mask-image-linear-from-color': [{ 'mask-linear-from': T() }],
        'mask-image-linear-to-color': [{ 'mask-linear-to': T() }],
        'mask-image-t-from-pos': [{ 'mask-t-from': O() }],
        'mask-image-t-to-pos': [{ 'mask-t-to': O() }],
        'mask-image-t-from-color': [{ 'mask-t-from': T() }],
        'mask-image-t-to-color': [{ 'mask-t-to': T() }],
        'mask-image-r-from-pos': [{ 'mask-r-from': O() }],
        'mask-image-r-to-pos': [{ 'mask-r-to': O() }],
        'mask-image-r-from-color': [{ 'mask-r-from': T() }],
        'mask-image-r-to-color': [{ 'mask-r-to': T() }],
        'mask-image-b-from-pos': [{ 'mask-b-from': O() }],
        'mask-image-b-to-pos': [{ 'mask-b-to': O() }],
        'mask-image-b-from-color': [{ 'mask-b-from': T() }],
        'mask-image-b-to-color': [{ 'mask-b-to': T() }],
        'mask-image-l-from-pos': [{ 'mask-l-from': O() }],
        'mask-image-l-to-pos': [{ 'mask-l-to': O() }],
        'mask-image-l-from-color': [{ 'mask-l-from': T() }],
        'mask-image-l-to-color': [{ 'mask-l-to': T() }],
        'mask-image-x-from-pos': [{ 'mask-x-from': O() }],
        'mask-image-x-to-pos': [{ 'mask-x-to': O() }],
        'mask-image-x-from-color': [{ 'mask-x-from': T() }],
        'mask-image-x-to-color': [{ 'mask-x-to': T() }],
        'mask-image-y-from-pos': [{ 'mask-y-from': O() }],
        'mask-image-y-to-pos': [{ 'mask-y-to': O() }],
        'mask-image-y-from-color': [{ 'mask-y-from': T() }],
        'mask-image-y-to-color': [{ 'mask-y-to': T() }],
        'mask-image-radial': [{ 'mask-radial': [M, j] }],
        'mask-image-radial-from-pos': [{ 'mask-radial-from': O() }],
        'mask-image-radial-to-pos': [{ 'mask-radial-to': O() }],
        'mask-image-radial-from-color': [{ 'mask-radial-from': T() }],
        'mask-image-radial-to-color': [{ 'mask-radial-to': T() }],
        'mask-image-radial-shape': [{ mask: [`circle`, `ellipse`] }],
        'mask-image-radial-size': [
          { 'mask-radial': [{ closest: [`side`, `corner`], farthest: [`side`, `corner`] }] },
        ],
        'mask-image-radial-pos': [{ 'mask-radial-at': y() }],
        'mask-image-conic-pos': [{ 'mask-conic': [A, M, j] }],
        'mask-image-conic-from-pos': [{ 'mask-conic-from': O() }],
        'mask-image-conic-to-pos': [{ 'mask-conic-to': O() }],
        'mask-image-conic-from-color': [{ 'mask-conic-from': T() }],
        'mask-image-conic-to-color': [{ 'mask-conic-to': T() }],
        'mask-mode': [{ mask: [`alpha`, `luminance`, `match`] }],
        'mask-origin': [
          { 'mask-origin': [`border`, `padding`, `content`, `fill`, `stroke`, `view`] },
        ],
        'mask-position': [{ mask: de() }],
        'mask-repeat': [{ mask: fe() }],
        'mask-size': [{ mask: pe() }],
        'mask-type': [{ 'mask-type': [`alpha`, `luminance`] }],
        'mask-image': [{ mask: [`none`, M, j] }],
        filter: [{ filter: [``, `none`, M, j] }],
        blur: [{ blur: _e() }],
        brightness: [{ brightness: [A, M, j] }],
        contrast: [{ contrast: [A, M, j] }],
        'drop-shadow': [{ 'drop-shadow': [``, `none`, p, pt, ot] }],
        'drop-shadow-color': [{ 'drop-shadow': T() }],
        grayscale: [{ grayscale: [``, A, M, j] }],
        'hue-rotate': [{ 'hue-rotate': [A, M, j] }],
        invert: [{ invert: [``, A, M, j] }],
        saturate: [{ saturate: [A, M, j] }],
        sepia: [{ sepia: [``, A, M, j] }],
        'backdrop-filter': [{ 'backdrop-filter': [``, `none`, M, j] }],
        'backdrop-blur': [{ 'backdrop-blur': _e() }],
        'backdrop-brightness': [{ 'backdrop-brightness': [A, M, j] }],
        'backdrop-contrast': [{ 'backdrop-contrast': [A, M, j] }],
        'backdrop-grayscale': [{ 'backdrop-grayscale': [``, A, M, j] }],
        'backdrop-hue-rotate': [{ 'backdrop-hue-rotate': [A, M, j] }],
        'backdrop-invert': [{ 'backdrop-invert': [``, A, M, j] }],
        'backdrop-opacity': [{ 'backdrop-opacity': [A, M, j] }],
        'backdrop-saturate': [{ 'backdrop-saturate': [A, M, j] }],
        'backdrop-sepia': [{ 'backdrop-sepia': [``, A, M, j] }],
        'border-collapse': [{ border: [`collapse`, `separate`] }],
        'border-spacing': [{ 'border-spacing': x() }],
        'border-spacing-x': [{ 'border-spacing-x': x() }],
        'border-spacing-y': [{ 'border-spacing-y': x() }],
        'table-layout': [{ table: [`auto`, `fixed`] }],
        caption: [{ caption: [`top`, `bottom`] }],
        transition: [
          { transition: [``, `all`, `colors`, `opacity`, `shadow`, `transform`, `none`, M, j] },
        ],
        'transition-behavior': [{ transition: [`normal`, `discrete`] }],
        duration: [{ duration: [A, `initial`, M, j] }],
        ease: [{ ease: [`linear`, `initial`, _, M, j] }],
        delay: [{ delay: [A, M, j] }],
        animate: [{ animate: [`none`, ee, M, j] }],
        backface: [{ backface: [`hidden`, `visible`] }],
        perspective: [{ perspective: [h, M, j] }],
        'perspective-origin': [{ 'perspective-origin': y() }],
        rotate: [{ rotate: ve() }],
        'rotate-x': [{ 'rotate-x': ve() }],
        'rotate-y': [{ 'rotate-y': ve() }],
        'rotate-z': [{ 'rotate-z': ve() }],
        scale: [{ scale: ye() }],
        'scale-x': [{ 'scale-x': ye() }],
        'scale-y': [{ 'scale-y': ye() }],
        'scale-z': [{ 'scale-z': ye() }],
        'scale-3d': [`scale-3d`],
        skew: [{ skew: be() }],
        'skew-x': [{ 'skew-x': be() }],
        'skew-y': [{ 'skew-y': be() }],
        transform: [{ transform: [M, j, ``, `none`, `gpu`, `cpu`] }],
        'transform-origin': [{ origin: y() }],
        'transform-style': [{ transform: [`3d`, `flat`] }],
        'transform-box': [{ transform: [`content`, `border`, `fill`, `stroke`, `view`] }],
        translate: [{ translate: xe() }],
        'translate-x': [{ 'translate-x': xe() }],
        'translate-y': [{ 'translate-y': xe() }],
        'translate-z': [{ 'translate-z': xe() }],
        'translate-none': [`translate-none`],
        'translate-3d': [`translate-3d`],
        zoom: [{ zoom: [Ve, M, j] }],
        accent: [{ accent: T() }],
        appearance: [{ appearance: [`none`, `auto`] }],
        'caret-color': [{ caret: T() }],
        'color-scheme': [
          { scheme: [`normal`, `dark`, `light`, `light-dark`, `only-dark`, `only-light`] },
        ],
        cursor: [
          {
            cursor: [
              `auto`,
              `default`,
              `pointer`,
              `wait`,
              `text`,
              `move`,
              `help`,
              `not-allowed`,
              `none`,
              `context-menu`,
              `progress`,
              `cell`,
              `crosshair`,
              `vertical-text`,
              `alias`,
              `copy`,
              `no-drop`,
              `grab`,
              `grabbing`,
              `all-scroll`,
              `col-resize`,
              `row-resize`,
              `n-resize`,
              `e-resize`,
              `s-resize`,
              `w-resize`,
              `ne-resize`,
              `nw-resize`,
              `se-resize`,
              `sw-resize`,
              `ew-resize`,
              `ns-resize`,
              `nesw-resize`,
              `nwse-resize`,
              `zoom-in`,
              `zoom-out`,
              M,
              j,
            ],
          },
        ],
        'field-sizing': [{ 'field-sizing': [`fixed`, `content`] }],
        'pointer-events': [{ 'pointer-events': [`auto`, `none`] }],
        resize: [{ resize: [`none`, ``, `y`, `x`] }],
        'scroll-behavior': [{ scroll: [`auto`, `smooth`] }],
        'scrollbar-thumb-color': [{ 'scrollbar-thumb': T() }],
        'scrollbar-track-color': [{ 'scrollbar-track': T() }],
        'scrollbar-gutter': [{ 'scrollbar-gutter': [`auto`, `stable`, `both`] }],
        'scrollbar-w': [{ scrollbar: [`auto`, `thin`, `none`] }],
        'scroll-m': [{ 'scroll-m': x() }],
        'scroll-mx': [{ 'scroll-mx': x() }],
        'scroll-my': [{ 'scroll-my': x() }],
        'scroll-ms': [{ 'scroll-ms': x() }],
        'scroll-me': [{ 'scroll-me': x() }],
        'scroll-mbs': [{ 'scroll-mbs': x() }],
        'scroll-mbe': [{ 'scroll-mbe': x() }],
        'scroll-mt': [{ 'scroll-mt': x() }],
        'scroll-mr': [{ 'scroll-mr': x() }],
        'scroll-mb': [{ 'scroll-mb': x() }],
        'scroll-ml': [{ 'scroll-ml': x() }],
        'scroll-p': [{ 'scroll-p': x() }],
        'scroll-px': [{ 'scroll-px': x() }],
        'scroll-py': [{ 'scroll-py': x() }],
        'scroll-ps': [{ 'scroll-ps': x() }],
        'scroll-pe': [{ 'scroll-pe': x() }],
        'scroll-pbs': [{ 'scroll-pbs': x() }],
        'scroll-pbe': [{ 'scroll-pbe': x() }],
        'scroll-pt': [{ 'scroll-pt': x() }],
        'scroll-pr': [{ 'scroll-pr': x() }],
        'scroll-pb': [{ 'scroll-pb': x() }],
        'scroll-pl': [{ 'scroll-pl': x() }],
        'snap-align': [{ snap: [`start`, `end`, `center`, `align-none`] }],
        'snap-stop': [{ snap: [`normal`, `always`] }],
        'snap-type': [{ snap: [`none`, `x`, `y`, `both`] }],
        'snap-strictness': [{ snap: [`mandatory`, `proximity`] }],
        touch: [{ touch: [`auto`, `none`, `manipulation`] }],
        'touch-x': [{ 'touch-pan': [`x`, `left`, `right`] }],
        'touch-y': [{ 'touch-pan': [`y`, `up`, `down`] }],
        'touch-pz': [`touch-pinch-zoom`],
        select: [{ select: [`none`, `text`, `all`, `auto`] }],
        'will-change': [{ 'will-change': [`auto`, `scroll`, `contents`, `transform`, M, j] }],
        fill: [{ fill: [`none`, ...T()] }],
        'stroke-w': [{ stroke: [A, st, $e, tt] }],
        stroke: [{ stroke: [`none`, ...T()] }],
        'forced-color-adjust': [{ 'forced-color-adjust': [`auto`, `none`] }],
      },
      conflictingClassGroups: {
        'container-named': [`container-type`],
        overflow: [`overflow-x`, `overflow-y`],
        overscroll: [`overscroll-x`, `overscroll-y`],
        inset: [
          `inset-x`,
          `inset-y`,
          `inset-bs`,
          `inset-be`,
          `start`,
          `end`,
          `top`,
          `right`,
          `bottom`,
          `left`,
        ],
        'inset-x': [`start`, `end`, `right`, `left`],
        'inset-y': [`inset-bs`, `inset-be`, `top`, `bottom`],
        flex: [`basis`, `grow`, `shrink`],
        gap: [`gap-x`, `gap-y`],
        'place-content': [`align-content`, `justify-content`],
        'place-items': [`align-items`, `justify-items`],
        'place-self': [`align-self`, `justify-self`],
        p: [`px`, `py`, `ps`, `pe`, `pbs`, `pbe`, `pt`, `pr`, `pb`, `pl`],
        px: [`ps`, `pe`, `pr`, `pl`],
        py: [`pbs`, `pbe`, `pt`, `pb`],
        m: [`mx`, `my`, `ms`, `me`, `mbs`, `mbe`, `mt`, `mr`, `mb`, `ml`],
        mx: [`ms`, `me`, `mr`, `ml`],
        my: [`mbs`, `mbe`, `mt`, `mb`],
        size: [`w`, `h`],
        'font-size': [`leading`],
        'fvn-normal': [
          `fvn-ordinal`,
          `fvn-slashed-zero`,
          `fvn-figure`,
          `fvn-spacing`,
          `fvn-fraction`,
        ],
        'fvn-ordinal': [`fvn-normal`],
        'fvn-slashed-zero': [`fvn-normal`],
        'fvn-figure': [`fvn-normal`],
        'fvn-spacing': [`fvn-normal`],
        'fvn-fraction': [`fvn-normal`],
        'line-clamp': [`display`, `overflow`],
        truncate: [`text-overflow`, `overflow`, `overflow-x`, `overflow-y`, `whitespace`],
        sr: `not-sr.position.size.w.h.p.px.py.ps.pe.pbs.pbe.pt.pr.pb.pl.m.mx.my.ms.me.mbs.mbe.mt.mr.mb.ml.overflow.overflow-x.overflow-y.whitespace`.split(
          `.`,
        ),
        'not-sr': [`sr`],
        rounded: [
          `rounded-s`,
          `rounded-e`,
          `rounded-t`,
          `rounded-r`,
          `rounded-b`,
          `rounded-l`,
          `rounded-ss`,
          `rounded-se`,
          `rounded-ee`,
          `rounded-es`,
          `rounded-tl`,
          `rounded-tr`,
          `rounded-br`,
          `rounded-bl`,
        ],
        'rounded-s': [`rounded-ss`, `rounded-es`],
        'rounded-e': [`rounded-se`, `rounded-ee`],
        'rounded-t': [`rounded-tl`, `rounded-tr`],
        'rounded-r': [`rounded-tr`, `rounded-br`],
        'rounded-b': [`rounded-br`, `rounded-bl`],
        'rounded-l': [`rounded-tl`, `rounded-bl`],
        'border-spacing': [`border-spacing-x`, `border-spacing-y`],
        'border-w': [
          `border-w-x`,
          `border-w-y`,
          `border-w-s`,
          `border-w-e`,
          `border-w-bs`,
          `border-w-be`,
          `border-w-t`,
          `border-w-r`,
          `border-w-b`,
          `border-w-l`,
        ],
        'border-w-x': [`border-w-s`, `border-w-e`, `border-w-r`, `border-w-l`],
        'border-w-y': [`border-w-bs`, `border-w-be`, `border-w-t`, `border-w-b`],
        'border-color': [
          `border-color-x`,
          `border-color-y`,
          `border-color-s`,
          `border-color-e`,
          `border-color-bs`,
          `border-color-be`,
          `border-color-t`,
          `border-color-r`,
          `border-color-b`,
          `border-color-l`,
        ],
        'border-color-x': [`border-color-s`, `border-color-e`, `border-color-r`, `border-color-l`],
        'border-color-y': [
          `border-color-bs`,
          `border-color-be`,
          `border-color-t`,
          `border-color-b`,
        ],
        'mask-image-x-from-pos': [`mask-image-r-from-pos`, `mask-image-l-from-pos`],
        'mask-image-x-to-pos': [`mask-image-r-to-pos`, `mask-image-l-to-pos`],
        'mask-image-x-from-color': [`mask-image-r-from-color`, `mask-image-l-from-color`],
        'mask-image-x-to-color': [`mask-image-r-to-color`, `mask-image-l-to-color`],
        'mask-image-y-from-pos': [`mask-image-t-from-pos`, `mask-image-b-from-pos`],
        'mask-image-y-to-pos': [`mask-image-t-to-pos`, `mask-image-b-to-pos`],
        'mask-image-y-from-color': [`mask-image-t-from-color`, `mask-image-b-from-color`],
        'mask-image-y-to-color': [`mask-image-t-to-color`, `mask-image-b-to-color`],
        translate: [`translate-x`, `translate-y`, `translate-none`],
        'translate-none': [
          `translate`,
          `translate-x`,
          `translate-y`,
          `translate-z`,
          `translate-3d`,
        ],
        'translate-x': [`translate-none`],
        'translate-y': [`translate-none`],
        'translate-z': [`translate-none`],
        'translate-3d': [`translate-none`],
        'scroll-m': [
          `scroll-mx`,
          `scroll-my`,
          `scroll-ms`,
          `scroll-me`,
          `scroll-mbs`,
          `scroll-mbe`,
          `scroll-mt`,
          `scroll-mr`,
          `scroll-mb`,
          `scroll-ml`,
        ],
        'scroll-mx': [`scroll-ms`, `scroll-me`, `scroll-mr`, `scroll-ml`],
        'scroll-my': [`scroll-mbs`, `scroll-mbe`, `scroll-mt`, `scroll-mb`],
        'scroll-p': [
          `scroll-px`,
          `scroll-py`,
          `scroll-ps`,
          `scroll-pe`,
          `scroll-pbs`,
          `scroll-pbe`,
          `scroll-pt`,
          `scroll-pr`,
          `scroll-pb`,
          `scroll-pl`,
        ],
        'scroll-px': [`scroll-ps`, `scroll-pe`, `scroll-pr`, `scroll-pl`],
        'scroll-py': [`scroll-pbs`, `scroll-pbe`, `scroll-pt`, `scroll-pb`],
        contain: [`contain-size`, `contain-layout`, `contain-paint`, `contain-style`],
        'contain-size': [`contain`],
        'contain-layout': [`contain`],
        'contain-paint': [`contain`],
        'contain-style': [`contain`],
        touch: [`touch-x`, `touch-y`, `touch-pz`],
        'touch-x': [`touch`],
        'touch-y': [`touch`],
        'touch-pz': [`touch`],
      },
      conflictingClassGroupModifiers: { 'font-size': [`leading`] },
      postfixLookupClassGroups: [`container-type`],
      orderSensitiveModifiers: [
        `*`,
        `**`,
        `after`,
        `backdrop`,
        `before`,
        `details-content`,
        `file`,
        `first-letter`,
        `first-line`,
        `marker`,
        `placeholder`,
        `selection`,
      ],
    };
  }),
  Dt = /(:[a-zA-Z_]\w*\?(?=[/#]|\.:[a-zA-Z_]|$))|[?#].*$/g;
function Ot(e) {
  return e.replace(Dt, `$1`);
}
function kt() {
  if (typeof navigator < `u` && navigator.product === `ReactNative`) return !0;
  if (typeof process < `u`) {
    let e = process.type;
    return e === `renderer` || e === `worker` ? !1 : !!(process.versions && process.versions.node);
  }
  return !1;
}
var At = /(%?)(%([sdijo]))/g;
function jt(e, t) {
  switch (t) {
    case `s`:
      return e;
    case `d`:
    case `i`:
      return Number(e);
    case `j`:
      return JSON.stringify(e);
    case `o`: {
      if (typeof e == `string`) return e;
      let t = JSON.stringify(e);
      return t === `{}` || t === `[]` || /^\[object .+?\]$/.test(t) ? e : t;
    }
  }
}
function Mt(e, ...t) {
  if (t.length === 0) return e;
  let n = 0,
    r = e.replace(At, (e, r, i, a) => {
      let o = jt(t[n], a);
      return r ? e : (n++, o);
    });
  return (n < t.length && (r += ` ${t.slice(n).join(` `)}`), (r = r.replace(/%{2,2}/g, `%`)), r);
}
var Nt = 2;
function Pt(e) {
  if (!e.stack) return;
  let t = e.stack.split(`
`);
  (t.splice(1, Nt),
    (e.stack = t.join(`
`)));
}
var Ft = class extends Error {
    constructor(e, ...t) {
      (super(e),
        (this.message = e),
        (this.name = `Invariant Violation`),
        (this.message = Mt(e, ...t)),
        Pt(this));
    }
  },
  N = (e, t, ...n) => {
    if (!e) throw new Ft(t, ...n);
  };
N.as = (e, t, n, ...r) => {
  if (!t) {
    let t = r.length === 0 ? n : Mt(n, ...r),
      i;
    try {
      i = Reflect.construct(e, [t]);
    } catch {
      i = e(t);
    }
    throw i;
  }
};
var It = class {
    #e;
    #t;
    constructor() {
      ((this.#e = []), (this.#t = new Map()));
    }
    get [Symbol.iterator]() {
      return this.#e[Symbol.iterator].bind(this.#e);
    }
    entries() {
      return this.#t.entries();
    }
    get(e) {
      return this.#t.get(e) || [];
    }
    getAll() {
      return this.#e.map(([, e]) => e);
    }
    append(e, t) {
      (this.#e.push([e, t]), this.#n(e, (e) => e.push(t)));
    }
    prepend(e, t) {
      (this.#e.unshift([e, t]), this.#n(e, (e) => e.unshift(t)));
    }
    delete(e, t) {
      if (this.size === 0) return !1;
      let n = this.#t.get(e);
      if (!n) return !1;
      let r = n.indexOf(t);
      return (
        r !== -1 &&
        (n.splice(r, 1),
        this.#e.splice(
          this.#e.findIndex((n) => n[0] === e && n[1] === t),
          1,
        ),
        !0)
      );
    }
    deleteAll(e) {
      this.size !== 0 && ((this.#e = this.#e.filter((t) => t[0] !== e)), this.#t.delete(e));
    }
    get size() {
      return this.#e.length;
    }
    clear() {
      this.size !== 0 && ((this.#e.length = 0), this.#t.clear());
    }
    #n(e, t) {
      t(this.#t.get(e) || this.#t.set(e, []).get(e));
    }
  },
  Lt = Symbol(`kDefaultPrevented`),
  Rt = Symbol(`kPropagationStopped`),
  zt = Symbol(`kImmediatePropagationStopped`),
  Bt = class extends MessageEvent {
    [Lt];
    [Rt];
    [zt];
    constructor(...e) {
      (super(e[0], e[1] ?? {}), (this[Lt] = !1));
    }
    get defaultPrevented() {
      return this[Lt];
    }
    preventDefault() {
      (super.preventDefault(), (this[Lt] = !0));
    }
    stopImmediatePropagation() {
      (super.stopImmediatePropagation(), (this[zt] = !0));
    }
  },
  Vt = class {
    #e;
    #t;
    #n;
    #r;
    #i;
    #a;
    #o;
    hooks;
    constructor() {
      ((this.#e = new It()),
        (this.#t = new WeakMap()),
        (this.#n = new WeakMap()),
        (this.#r = new WeakSet()),
        (this.#i = new It()),
        (this.#a = new WeakMap()),
        (this.#o = new WeakMap()),
        (this.hooks = {
          on: (e, t, n) => {
            if (!n?.signal?.aborted) {
              if (n?.once) {
                let n = t,
                  r = (...t) => (this.#s(e, r), n(...t));
                t = r;
              }
              if ((this.#i.append(e, t), n && this.#a.set(t, n), n?.signal)) {
                let { signal: r } = n,
                  i = () => {
                    this.#s(e, t);
                  };
                (r.addEventListener(`abort`, i, { once: !0 }),
                  this.#o.set(t, () => {
                    r.removeEventListener(`abort`, i);
                  }));
              }
            }
          },
          removeListener: (e, t) => {
            this.#s(e, t);
          },
        }));
    }
    #s(e, t) {
      this.#i.delete(e, t);
      let n = this.#o.get(t);
      n && (n(), this.#o.delete(t));
    }
    #c(e, t) {
      let n = this.#e.delete(e, t),
        r = this.#n.get(t);
      return (r && (r(), this.#n.delete(t)), n);
    }
    on(e, t, n) {
      return (this.#l(e, t, n), this);
    }
    once(e, t, n) {
      return this.on(e, t, { ...(n || {}), once: !0 });
    }
    earlyOn(e, t, n) {
      return (this.#l(e, t, n, `prepend`), this);
    }
    earlyOnce(e, t, n) {
      return this.earlyOn(e, t, { ...(n || {}), once: !0 });
    }
    emit(e) {
      if (this.#e.size === 0) return !1;
      let t = this.listenerCount(e.type) > 0,
        n = this.#u(e);
      for (let t of this.#f(e.type)) {
        if (n.event[Rt] != null && n.event[Rt] !== this) return (n.revoke(), !1);
        if (n.event[zt]) break;
        this.#d(n.event, t);
      }
      return (n.revoke(), t);
    }
    async emitAsPromise(e) {
      if (this.#e.size === 0) return [];
      let t = [],
        n = this.#u(e);
      for (let r of this.#f(e.type)) {
        if (n.event[Rt] != null && n.event[Rt] !== this) return (n.revoke(), []);
        if (n.event[zt]) break;
        let e = await Promise.resolve(this.#d(n.event, r));
        this.#p(r) || t.push(e);
      }
      return (
        n.revoke(),
        Promise.allSettled(t).then((e) =>
          e.map((e) => (e.status === `fulfilled` ? e.value : e.reason)),
        )
      );
    }
    *emitAsGenerator(e) {
      if (this.#e.size === 0) return;
      let t = this.#u(e);
      for (let n of this.#f(e.type)) {
        if (t.event[Rt] != null && t.event[Rt] !== this) {
          t.revoke();
          return;
        }
        if (t.event[zt]) break;
        let e = this.#d(t.event, n);
        this.#p(n) || (yield e);
      }
      t.revoke();
    }
    removeListener(e, t) {
      let n = this.#t.get(t);
      if (this.#c(e, t)) for (let r of this.#i.get(`removeListener`).slice()) r(e, t, n);
    }
    removeAllListeners(e) {
      if (e == null) {
        for (let [e, t] of this.#e.entries()) for (; t.length > 0;) this.removeListener(e, t[0]);
        for (let [e, t] of [...this.#i]) this.#a.get(t)?.persist || this.#s(e, t);
        return;
      }
      let t = this.listeners(e);
      for (; t.length > 0;) this.removeListener(e, t[0]);
    }
    listeners(e) {
      return e == null ? this.#e.getAll() : this.#e.get(e);
    }
    listenerCount(e) {
      return e == null ? this.#e.size : this.listeners(e).length;
    }
    #l(e, t, n, r = `append`) {
      if (!n?.signal?.aborted) {
        for (let r of this.#i.get(`newListener`).slice()) r(e, t, n);
        if (
          (e === `*` && this.#r.add(t),
          r === `prepend` ? this.#e.prepend(e, t) : this.#e.append(e, t),
          n && (this.#t.set(t, n), n.signal))
        ) {
          let { signal: r } = n,
            i = () => {
              this.removeListener(e, t);
            };
          (r.addEventListener(`abort`, i, { once: !0 }),
            this.#n.set(t, () => {
              r.removeEventListener(`abort`, i);
            }));
        }
      }
    }
    #u(e) {
      let { stopPropagation: t } = e;
      return (
        (e.stopPropagation = () => {
          ((e[Rt] = this), t.call(e));
        }),
        {
          event: e,
          revoke() {
            e.stopPropagation = t;
          },
        }
      );
    }
    #d(e, t) {
      for (let t of this.#i.get(`beforeEmit`).slice()) if (t(e) === !1) return;
      let n = this.#t.get(t);
      if (n?.once) {
        let r = this.#p(t) ? `*` : e.type;
        if (this.#c(r, t)) for (let e of this.#i.get(`removeListener`).slice()) e(r, t, n);
      }
      return t.call(this, e);
    }
    *#f(e) {
      let t = [];
      for (let [n, r] of this.#e) (n === `*` || n === e) && t.push(r);
      yield* t;
    }
    #p(e) {
      return this.#r.has(e);
    }
  },
  Ht = Object.create,
  Ut = Object.defineProperty,
  Wt = Object.getOwnPropertyDescriptor,
  Gt = Object.getOwnPropertyNames,
  Kt = Object.getPrototypeOf,
  qt = Object.prototype.hasOwnProperty,
  Jt = (e, t) => () => (t || (e((t = { exports: {} }).exports, t), (e = null)), t.exports),
  Yt = (e, t, n, r) => {
    if ((t && typeof t == `object`) || typeof t == `function`)
      for (var i = Gt(t), a = 0, o = i.length, s; a < o; a++)
        ((s = i[a]),
          !qt.call(e, s) &&
            s !== n &&
            Ut(e, s, {
              get: ((e) => t[e]).bind(null, s),
              enumerable: !(r = Wt(t, s)) || r.enumerable,
            }));
    return e;
  },
  Xt = (e, t, n) => (
    (n = e == null ? {} : Ht(Kt(e))),
    Yt(
      t || !e || !e.__esModule || !qt.call(e, `default`)
        ? Ut(n, `default`, { value: e, enumerable: !0 })
        : n,
      e,
    )
  ),
  Zt = class {
    constructor() {
      this.subscriptions = [];
    }
    dispose() {
      let e;
      for (; (e = this.subscriptions.pop());) e();
    }
  },
  Qt = Jt((e, t) => {
    var n = 1e3,
      r = n * 60,
      i = r * 60,
      a = i * 24,
      o = a * 7,
      s = a * 365.25;
    t.exports = function (e, t) {
      t ||= {};
      var n = typeof e;
      if (n === `string` && e.length > 0) return c(e);
      if (n === `number` && isFinite(e)) return t.long ? u(e) : l(e);
      throw Error(`val is not a non-empty string or a valid number. val=` + JSON.stringify(e));
    };
    function c(e) {
      if (((e = String(e)), !(e.length > 100))) {
        var t =
          /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
            e,
          );
        if (t) {
          var c = parseFloat(t[1]);
          switch ((t[2] || `ms`).toLowerCase()) {
            case `years`:
            case `year`:
            case `yrs`:
            case `yr`:
            case `y`:
              return c * s;
            case `weeks`:
            case `week`:
            case `w`:
              return c * o;
            case `days`:
            case `day`:
            case `d`:
              return c * a;
            case `hours`:
            case `hour`:
            case `hrs`:
            case `hr`:
            case `h`:
              return c * i;
            case `minutes`:
            case `minute`:
            case `mins`:
            case `min`:
            case `m`:
              return c * r;
            case `seconds`:
            case `second`:
            case `secs`:
            case `sec`:
            case `s`:
              return c * n;
            case `milliseconds`:
            case `millisecond`:
            case `msecs`:
            case `msec`:
            case `ms`:
              return c;
            default:
              return;
          }
        }
      }
    }
    function l(e) {
      var t = Math.abs(e);
      return t >= a
        ? Math.round(e / a) + `d`
        : t >= i
          ? Math.round(e / i) + `h`
          : t >= r
            ? Math.round(e / r) + `m`
            : t >= n
              ? Math.round(e / n) + `s`
              : e + `ms`;
    }
    function u(e) {
      var t = Math.abs(e);
      return t >= a
        ? d(e, t, a, `day`)
        : t >= i
          ? d(e, t, i, `hour`)
          : t >= r
            ? d(e, t, r, `minute`)
            : t >= n
              ? d(e, t, n, `second`)
              : e + ` ms`;
    }
    function d(e, t, n, r) {
      var i = t >= n * 1.5;
      return Math.round(e / n) + ` ` + r + (i ? `s` : ``);
    }
  }),
  $t = Jt((e, t) => {
    t.exports = function (e) {
      ((t.debug = t),
        (t.default = t),
        (t.coerce = s),
        (t.disable = a),
        (t.enable = r),
        (t.enabled = o),
        (t.humanize = Qt()),
        (t.destroy = c),
        Object.keys(e).forEach((n) => {
          t[n] = e[n];
        }),
        (t.names = []),
        (t.skips = []),
        (t.formatters = {}),
        (t.selectColor = function (e) {
          let n = 0;
          for (let t = 0; t < e.length; t++) ((n = (n << 5) - n + e.charCodeAt(t)), (n |= 0));
          return t.colors[Math.abs(n) % t.colors.length];
        }));
      function t(e) {
        let r,
          i = null,
          a,
          o;
        function s(...e) {
          if (!s.enabled) return;
          let n = s,
            i = Number(new Date());
          ((n.diff = i - (r || i)),
            (n.prev = r),
            (n.curr = i),
            (r = i),
            (e[0] = t.coerce(e[0])),
            typeof e[0] != `string` && e.unshift(`%O`));
          let a = 0;
          ((e[0] = e[0].replace(/%([a-zA-Z%])/g, (r, i) => {
            if (r === `%%`) return `%`;
            a++;
            let o = t.formatters[i];
            if (typeof o == `function`) {
              let t = e[a];
              ((r = o.call(n, t)), e.splice(a, 1), a--);
            }
            return r;
          })),
            t.formatArgs.call(n, e),
            (n.log || t.log).apply(n, e));
        }
        return (
          (s.namespace = e),
          (s.useColors = t.useColors()),
          (s.color = t.selectColor(e)),
          (s.extend = n),
          (s.destroy = t.destroy),
          Object.defineProperty(s, 'enabled', {
            enumerable: !0,
            configurable: !1,
            get: () =>
              i === null ? (a !== t.namespaces && ((a = t.namespaces), (o = t.enabled(e))), o) : i,
            set: (e) => {
              i = e;
            },
          }),
          typeof t.init == `function` && t.init(s),
          s
        );
      }
      function n(e, n) {
        let r = t(this.namespace + (n === void 0 ? `:` : n) + e);
        return ((r.log = this.log), r);
      }
      function r(e) {
        (t.save(e), (t.namespaces = e), (t.names = []), (t.skips = []));
        let n = (typeof e == `string` ? e : ``)
          .trim()
          .replace(/\s+/g, `,`)
          .split(`,`)
          .filter(Boolean);
        for (let e of n) e[0] === `-` ? t.skips.push(e.slice(1)) : t.names.push(e);
      }
      function i(e, t) {
        let n = 0,
          r = 0,
          i = -1,
          a = 0;
        for (; n < e.length;)
          if (r < t.length && (t[r] === e[n] || t[r] === `*`))
            t[r] === `*` ? ((i = r), (a = n), r++) : (n++, r++);
          else if (i !== -1) ((r = i + 1), a++, (n = a));
          else return !1;
        for (; r < t.length && t[r] === `*`;) r++;
        return r === t.length;
      }
      function a() {
        let e = [...t.names, ...t.skips.map((e) => `-` + e)].join(`,`);
        return (t.enable(``), e);
      }
      function o(e) {
        for (let n of t.skips) if (i(e, n)) return !1;
        for (let n of t.names) if (i(e, n)) return !0;
        return !1;
      }
      function s(e) {
        return e instanceof Error ? e.stack || e.message : e;
      }
      function c() {
        console.warn(
          'Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.',
        );
      }
      return (t.enable(t.load()), t);
    };
  }),
  en = Xt(
    Jt((e, t) => {
      ((e.formatArgs = r),
        (e.save = i),
        (e.load = a),
        (e.useColors = n),
        (e.storage = o()),
        (e.destroy = (() => {
          let e = !1;
          return () => {
            e ||
              ((e = !0),
              console.warn(
                'Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.',
              ));
          };
        })()),
        (e.colors =
          `#0000CC.#0000FF.#0033CC.#0033FF.#0066CC.#0066FF.#0099CC.#0099FF.#00CC00.#00CC33.#00CC66.#00CC99.#00CCCC.#00CCFF.#3300CC.#3300FF.#3333CC.#3333FF.#3366CC.#3366FF.#3399CC.#3399FF.#33CC00.#33CC33.#33CC66.#33CC99.#33CCCC.#33CCFF.#6600CC.#6600FF.#6633CC.#6633FF.#66CC00.#66CC33.#9900CC.#9900FF.#9933CC.#9933FF.#99CC00.#99CC33.#CC0000.#CC0033.#CC0066.#CC0099.#CC00CC.#CC00FF.#CC3300.#CC3333.#CC3366.#CC3399.#CC33CC.#CC33FF.#CC6600.#CC6633.#CC9900.#CC9933.#CCCC00.#CCCC33.#FF0000.#FF0033.#FF0066.#FF0099.#FF00CC.#FF00FF.#FF3300.#FF3333.#FF3366.#FF3399.#FF33CC.#FF33FF.#FF6600.#FF6633.#FF9900.#FF9933.#FFCC00.#FFCC33`.split(
            `.`,
          )));
      function n() {
        if (
          typeof window < `u` &&
          window.process &&
          (window.process.type === `renderer` || window.process.__nwjs)
        )
          return !0;
        if (
          typeof navigator < `u` &&
          navigator.userAgent &&
          navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/)
        )
          return !1;
        let e;
        return (
          (typeof document < `u` &&
            document.documentElement &&
            document.documentElement.style &&
            document.documentElement.style.WebkitAppearance) ||
          (typeof window < `u` &&
            window.console &&
            (window.console.firebug || (window.console.exception && window.console.table))) ||
          (typeof navigator < `u` &&
            navigator.userAgent &&
            (e = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) &&
            parseInt(e[1], 10) >= 31) ||
          (typeof navigator < `u` &&
            navigator.userAgent &&
            navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/))
        );
      }
      function r(e) {
        if (
          ((e[0] =
            (this.useColors ? `%c` : ``) +
            this.namespace +
            (this.useColors ? ` %c` : ` `) +
            e[0] +
            (this.useColors ? `%c ` : ` `) +
            `+` +
            t.exports.humanize(this.diff)),
          !this.useColors)
        )
          return;
        let n = `color: ` + this.color;
        e.splice(1, 0, n, `color: inherit`);
        let r = 0,
          i = 0;
        (e[0].replace(/%[a-zA-Z%]/g, (e) => {
          e !== `%%` && (r++, e === `%c` && (i = r));
        }),
          e.splice(i, 0, n));
      }
      e.log = console.debug || console.log || (() => {});
      function i(t) {
        try {
          t ? e.storage.setItem(`debug`, t) : e.storage.removeItem(`debug`);
        } catch {}
      }
      function a() {
        let t;
        try {
          t = e.storage.getItem(`debug`) || e.storage.getItem(`DEBUG`);
        } catch {}
        return (!t && typeof process < `u` && `env` in process && (t = {}.DEBUG), t);
      }
      function o() {
        try {
          return localStorage;
        } catch {}
      }
      t.exports = $t()(e);
      let { formatters: s } = t.exports;
      s.j = function (e) {
        try {
          return JSON.stringify(e);
        } catch (e) {
          return `[UnexpectedJSONParseError]: ` + e.message;
        }
      };
    })(),
    1,
  ),
  tn = /\d{2}:\d{2}:\d{2}\.\d{3}/;
function nn(e) {
  return e
    .split(`:`)
    .map((e) =>
      e
        .replace(/([a-z0-9])([A-Z])/g, `$1-$2`)
        .replace(/[^a-zA-Z0-9]+/g, `-`)
        .replace(/^-|-$/g, ``)
        .toLowerCase(),
    )
    .filter(Boolean)
    .join(`:`);
}
function rn() {
  return new Date().toISOString().slice(11, 23);
}
async function an(e) {
  if (e.body == null) return null;
  try {
    return await e.clone().text();
  } catch {
    return null;
  }
}
function on(e) {
  return Array.from(e.entries()).map(([e, t]) => `${e}: ${t}`);
}
async function sn(e, t) {
  let n = [e, ...on(t.headers)],
    r = await an(t);
  return (
    n.push(``, r ?? ``),
    n.join(`
`)
  );
}
async function cn(e) {
  return sn(`${e.method} ${e.url}`, e);
}
async function ln(e) {
  let t = e.statusText ? ` ${e.statusText}` : ``;
  return sn(`HTTP ${e.status}${t}`, e);
}
function un(e) {
  let t = e[0];
  if (typeof t == `string`) {
    let n = t.replace(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z /, ``),
      r = n.match(tn);
    if (!r || r.index === void 0) {
      e[0] = n;
      return;
    }
    let i = n.slice(0, r.index).trim(),
      a = n.slice(r.index + r[0].length).trimStart();
    e[0] = `${r[0]} ${i} ${a}`;
  }
}
function dn(e) {
  e.log = (...e) => {
    (un(e), en.log(...e));
  };
}
function fn() {
  if (typeof process < `u` && {}.DEBUG_LEVEL === `verbose`) return !0;
  if (typeof document > `u`) return !1;
  try {
    return globalThis.localStorage?.getItem(`debugLevel`) === `verbose`;
  } catch {
    return !1;
  }
}
function pn(e) {
  let t = nn(e),
    n = (0, en.default)(`interceptors:${t}`);
  return (
    Reflect.set(n, `useColors`, !0),
    dn(n),
    {
      info(e, ...t) {
        n(`${rn()} ${e}`, ...t);
      },
      verbose(e, ...t) {
        fn() && n(`${rn()} ${e}`, ...t);
      },
      isEnabled(e) {
        return n.enabled && (e === 'default' || fn());
      },
    }
  );
}
var mn = (globalThis.__MSW_INTERCEPTORS_REGISTRY ??= new Map()),
  hn = class extends Zt {
    #e;
    static singleton(e) {
      let t = e.symbol,
        n = mn.get(t);
      if (n instanceof e) return n;
      let r = new e();
      return (mn.set(t, r), r);
    }
    constructor() {
      (super(),
        (this.on = (e, t, n) => this.emitter.on(e, t, n)),
        (this.once = (e, t, n) => this.emitter.once(e, t, n)),
        (this.listeners = (e) => this.emitter.listeners(e)),
        (this.listenerCount = (e) => this.emitter.listenerCount(e)),
        (this.removeListener = (e, t) => this.emitter.removeListener(e, t)),
        (this.removeAllListeners = (e) => (
          this.logger.info(`removeAllListeners %o`, { eventType: e ?? `*` }),
          this.emitter.removeAllListeners(e)
        )),
        (this.#e = new Set()),
        (this.readyState = `INACTIVE`),
        (this.emitter = new Vt()),
        (this.logger = pn(this.#t())));
    }
    apply(e = this) {
      if (
        !this.#e.has(e) &&
        (this.readyState === `ACTIVE` || this.predicate()) &&
        (this.#e.add(e), this.readyState !== `ACTIVE`)
      )
        try {
          (this.setup(), (this.readyState = `ACTIVE`), this.logger.info(`apply`));
        } catch (t) {
          throw (this.dispose(e), t);
        }
    }
    dispose(e = this) {
      this.#e.delete(e) &&
        (this.#e.size > 0 ||
          (super.dispose(),
          this.emitter.removeAllListeners(),
          (this.readyState = `DISPOSED`),
          this.logger.info(`disable`)));
    }
    #t() {
      let e = this.constructor.symbol?.description;
      return e ? e.replace(/-interceptor$/, ``) : this.constructor.name.replace(/Interceptor$/, ``);
    }
  };
function gn() {
  return Math.random().toString(16).slice(2);
}
var _n = class e extends Error {
    constructor(t) {
      (super(t), (this.name = `InterceptorError`), Object.setPrototypeOf(this, e.prototype));
    }
  },
  vn = class e {
    static {
      this.PENDING = 0;
    }
    static {
      this.PASSTHROUGH = 1;
    }
    static {
      this.RESPONSE = 2;
    }
    static {
      this.ERROR = 3;
    }
    #e;
    constructor(t, n, r) {
      ((this.request = t),
        (this.source = n),
        (this.options = r),
        (this.readyState = e.PENDING),
        (this.#e = Promise.withResolvers()),
        (this.handled = this.#e.promise));
    }
    async passthrough() {
      (N.as(
        _n,
        this.readyState === e.PENDING,
        `Failed to passthrough the "%s %s" request: the request has already been handled`,
        this.request.method,
        this.request.url,
      ),
        (this.readyState = e.PASSTHROUGH),
        this.options && this.options.logger.info(`[%s] passthrough`, this.options.requestId),
        await this.source.passthrough(),
        this.#e.resolve());
    }
    respondWith(t) {
      if (
        (N.as(
          _n,
          this.readyState === e.PENDING,
          `Failed to respond to the "%s %s" request with "%d %s": the request has already been handled (%d)`,
          this.request.method,
          this.request.url,
          t.status,
          t.statusText || `OK`,
          this.readyState,
        ),
        (this.readyState = e.RESPONSE),
        this.options?.logger.isEnabled(`default`))
      ) {
        let { logger: e, requestId: n } = this.options;
        ln(t).then((t) => {
          e.info(`[%s] mocked %s`, n, t);
        });
      }
      (this.#e.resolve(), this.source.respondWith(t));
    }
    errorWith(t) {
      (N.as(
        _n,
        this.readyState === e.PENDING,
        `Failed to error the "%s %s" request with "%s": the request has already been handled (%d)`,
        this.request.method,
        this.request.url,
        t?.toString(),
        this.readyState,
      ),
        (this.readyState = e.ERROR),
        this.options && this.options.logger.info(`[%s] error %o`, this.options.requestId, t),
        this.source.errorWith(t),
        this.#e.resolve());
    }
  },
  yn = Symbol(`kRawHeaders`);
function bn(e, t) {
  Object.defineProperty(e, yn, { value: t, enumerable: !1, configurable: !0 });
}
function xn(e) {
  if (!Reflect.has(e, yn)) return Array.from(e.entries());
  let t = Reflect.get(e, yn);
  return t.length > 0 ? t : Array.from(e.entries());
}
function Sn(e, t) {
  let n = [...xn(e)];
  if (n.length !== 0) {
    for (let [e, r] of t) n.every((t) => t[0].toLowerCase() !== e.toLowerCase()) && n.push([e, r]);
    bn(t, n);
  }
}
function Cn(e, t) {
  let n = Object.getOwnPropertySymbols(t).find((t) => t.description === e);
  if (n) return Reflect.get(t, n);
}
function wn(e, t = !1) {
  return t
    ? Object.prototype.toString.call(e).startsWith(`[object `)
    : Object.prototype.toString.call(e) === `[object Object]`;
}
function Tn(e, t) {
  try {
    return (e[t], !0);
  } catch {
    return !1;
  }
}
function En(e) {
  return new Response(
    JSON.stringify(e instanceof Error ? { name: e.name, message: e.message, stack: e.stack } : e),
    {
      status: 500,
      statusText: `Unhandled Exception`,
      headers: { 'Content-Type': `application/json` },
    },
  );
}
function Dn(e) {
  return e != null && e instanceof Response && Tn(e, `type`) && e.type === `error`;
}
function On(e) {
  return wn(e, !0) && Tn(e, `status`) && Tn(e, `statusText`) && Tn(e, `bodyUsed`);
}
var kn = class e extends Request {
    static #e(e, t = {}, n) {
      return t[n] ?? (e instanceof Request ? e[n] : void 0);
    }
    static isConfigurableMethod(e) {
      return e !== `CONNECT` && e !== `TRACE` && e !== `TRACK`;
    }
    static isMethodWithBody(t) {
      return t !== `HEAD` && t !== `GET` && e.isConfigurableMethod(t);
    }
    static isConfigurableMode(e) {
      return e !== `navigate` && e !== `websocket` && e !== `webtransport`;
    }
    constructor(t, n) {
      let r = e.#e(t, n, `method`) || `GET`,
        i = e.isConfigurableMethod(r) ? r : `GET`,
        a = n != null && `body` in n,
        o = e.isMethodWithBody(r) ? (a ? { body: n.body } : {}) : { body: void 0 },
        s = e.#e(t, n, `mode`) ?? void 0,
        c = e.isConfigurableMode(s) ? s : void 0;
      if (
        (super(t, {
          ...(n || {}),
          method: i,
          mode: c,
          duplex: n?.duplex ?? (e.isMethodWithBody(r) ? `half` : void 0),
          ...o,
        }),
        r !== i && this.#t(`method`, r),
        r === `CONNECT`)
      ) {
        let e = new URL(t instanceof Request ? t.url : t),
          n;
        ((n = e.protocol === `localhost:` ? e.href : e.pathname.replace(/^\/+/, ``)),
          Object.defineProperty(this, 'url', { get: () => n, enumerable: !0, configurable: !0 }));
      }
      s != null && s !== c && this.#t(`mode`, s);
    }
    #t(e, t) {
      let n = Cn(`state`, this);
      n
        ? Reflect.set(n, e, t)
        : Object.defineProperty(this, e, {
            value: t,
            enumerable: !0,
            configurable: !0,
            writable: !1,
          });
    }
  },
  An = Symbol(`kStatus`),
  jn = Symbol(`kUrl`),
  Mn = class e extends Response {
    static from(t, n) {
      if (t instanceof e || Dn(t)) return t;
      let r = new e(t.body, {
        url: n?.url ?? t.url,
        status: n?.status || t.status,
        statusText: n?.statusText ?? t.statusText,
        headers: n?.headers ?? t.headers,
      });
      return (Sn(t.headers, r.headers), r);
    }
    static {
      this.STATUS_CODES_WITHOUT_BODY = [101, 103, 204, 205, 304];
    }
    static {
      this.STATUS_CODES_WITH_REDIRECT = [301, 302, 303, 307, 308];
    }
    static isConfigurableStatusCode(e) {
      return e >= 200 && e <= 599;
    }
    static isRedirectResponse(t) {
      return e.STATUS_CODES_WITH_REDIRECT.includes(t);
    }
    static isResponseWithBody(t) {
      return !e.STATUS_CODES_WITHOUT_BODY.includes(t);
    }
    static setStatus(e, t) {
      let n = Cn(`state`, t);
      (n
        ? (n.status = e)
        : Object.defineProperty(t, 'status', {
            value: e,
            enumerable: !0,
            configurable: !0,
            writable: !1,
          }),
        Object.defineProperty(t, An, { value: e, enumerable: !1 }));
    }
    static setUrl(t, n) {
      if (!t || t === `about:` || !URL.canParse(t)) return;
      let r = Cn(`state`, n);
      if (r) r.urlList.push(new URL(t));
      else if (
        (Object.defineProperty(n, 'url', {
          value: t,
          enumerable: !0,
          configurable: !0,
          writable: !1,
        }),
        !(n instanceof e))
      ) {
        let r = n.clone;
        Object.defineProperty(n, 'clone', {
          value: function () {
            let n = r.call(this);
            return (e.setUrl(t, n), n);
          },
          enumerable: !1,
          configurable: !0,
          writable: !0,
        });
      }
      Object.defineProperty(n, jn, { value: t, enumerable: !1 });
    }
    static parseRawHeaders(e) {
      let t = new Headers();
      for (let n = 0; n < e.length; n += 2) t.append(e[n], e[n + 1]);
      return t;
    }
    static clone(e) {
      try {
        return e.clone();
      } catch (e) {
        return Response.json(
          e instanceof Error ? { name: e.name, message: e.message, stack: e.stack } : {},
          { status: 500, statusText: `Unclonable Response` },
        );
      }
    }
    constructor(t, n = {}) {
      let r = n.status ?? 200,
        i = e.isConfigurableStatusCode(r) ? r : 200,
        a = e.isResponseWithBody(r) ? t : null;
      (super(a, { status: i, statusText: n.statusText, headers: n.headers }),
        r !== i && e.setStatus(r, this),
        e.setUrl(n.url, this));
    }
    clone() {
      let t = super.clone(),
        n = Reflect.get(this, An);
      n && e.setStatus(n, t);
      let r = Reflect.get(this, jn);
      return (r && e.setUrl(r, t), t);
    }
  },
  Nn = new TextEncoder();
function Pn(e) {
  return Nn.encode(e);
}
function Fn(e, t) {
  return new TextDecoder(t).decode(e);
}
function In(e) {
  return e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength);
}
function Ln(e) {
  if (typeof e == `string`) return Ln(new URL(e, typeof location < `u` ? location.href : void 0));
  if (
    (e.protocol === `http:`
      ? (e.protocol = `ws:`)
      : e.protocol === `https:` && (e.protocol = `wss:`),
    e.protocol !== `ws:` && e.protocol !== `wss:`)
  )
    throw SyntaxError(
      `Failed to construct 'WebSocket': The URL's scheme must be either 'http', 'https', 'ws', or 'wss'. '${e.protocol}' is not allowed.`,
    );
  if (e.hash !== ``)
    throw SyntaxError(
      `Failed to construct 'WebSocket': The URL contains a fragment identifier ('${e.hash}'). Fragment identifiers are not allowed in WebSocket URLs.`,
    );
  return e.href;
}
function Rn(e, t, n) {
  e.on(t, n);
}
function zn(e, t, n) {
  e.removeListener(t, n);
}
var Bn = class extends hn {
  #e;
  #t;
  #n;
  constructor(e) {
    (super(),
      (this.#e = e.interceptors),
      (this.#t = new Map()),
      (this.#n = new Map()),
      this.emitter.hooks.on(
        `newListener`,
        (e) => {
          this.#r(e);
        },
        { persist: !0 },
      ),
      this.emitter.hooks.on(
        `removeListener`,
        (e) => {
          this.emitter.listenerCount(e) === 0 && this.#s(e);
        },
        { persist: !0 },
      ));
  }
  predicate() {
    for (let e of this.#e) if (e.predicate()) return !0;
    return !1;
  }
  setup() {
    let e = new Set(this.#e);
    ((this.#n = new Map()),
      this.logger.verbose(`applying batch %s with %d interceptors`, this.constructor.name, e.size),
      this.subscriptions.push(() => {
        this.#c();
      }));
    for (let t of e)
      (this.logger.verbose(`applying "%s" interceptor...`, t.constructor.name),
        t.apply(this),
        this.logger.verbose(`adding interceptor dispose subscription`),
        this.subscriptions.push(() => {
          t.dispose(this);
        }));
  }
  #r(e) {
    this.#t.has(e) || (e === `*` ? this.#a() : this.#i(e));
  }
  #i(e) {
    let t = new Set(this.#e),
      n = this.emitter,
      r = async (e) => {
        this.#o(e)
          ? this.logger.verbose(`skipping duplicate "%s" event`, e.type)
          : (this.logger.verbose(`forwarding "%s" event`, e.type), await n.emitAsPromise(e));
      };
    for (let n of t) Rn(n, e, r);
    this.#t.set(e, () => {
      for (let n of t) zn(n, e, r);
    });
  }
  #a() {
    let e = new Set(this.#e),
      t = this.emitter,
      n = (e) => {
        this.#o(e)
          ? this.logger.verbose(`skipping duplicate "%s" event`, e.type)
          : (this.logger.verbose(`forwarding wildcard "%s" event`, e.type), t.emitAsPromise(e));
      };
    for (let t of e) Rn(t, `*`, n);
    this.#t.set(`*`, () => {
      for (let t of e) zn(t, `*`, n);
    });
  }
  #o(e) {
    let t = this.#n.get(e.type);
    return t?.has(e) ? !0 : t ? (t.add(e), !1) : (this.#n.set(e.type, new WeakSet([e])), !1);
  }
  #s(e) {
    let t = this.#t.get(e);
    t && (t(), this.#t.delete(e));
  }
  #c() {
    for (let e of this.#t.values()) e();
    this.#t.clear();
  }
};
function Vn(e, t = !0) {
  return [t && e.origin, e.pathname].filter(Boolean).join(``);
}
var Hn = 42,
  Un = 47,
  Wn = 58,
  Gn = 63,
  Kn = 43,
  qn = 92,
  Jn = 95,
  Yn = 91,
  Xn = 93,
  Zn = 65,
  Qn = 90,
  $n = 8192,
  er = 1e3,
  tr = 1e5,
  nr = new Map(),
  rr = Object.freeze({ matches: !1, params: Object.freeze(Object.create(null)) });
function ir(e) {
  return (e >= 97 && e <= 122) || (e >= 65 && e <= 90) || e === Jn;
}
function ar(e) {
  return ir(e) || (e >= 48 && e <= 57);
}
function or(e) {
  let t = e.indexOf(`://`);
  if (t === -1 || e.indexOf(`/`) !== t + 1) return e;
  let n = t + 3,
    r = e.indexOf(`/`, n);
  r === -1 && (r = e.length);
  let i = !1;
  for (let t = 0; t < r; t++) {
    let n = e.charCodeAt(t);
    if ((n >= Zn && n <= Qn) || n > 127) {
      i = !0;
      break;
    }
  }
  if (!i) return e;
  let a = e.lastIndexOf(`@`, r - 1),
    o = ``,
    s = 0,
    c = !1,
    l = 0;
  for (; l < r;) {
    if (l === n && a >= n) {
      ((o += e.slice(s, l).toLowerCase()), (o += e.slice(l, a + 1)), (l = a + 1), (s = l));
      continue;
    }
    let t = e.charCodeAt(l);
    if (t === Yn) c = !0;
    else if (t === Xn) c = !1;
    else if (t === Wn && !c && l + 1 < r && ir(e.charCodeAt(l + 1))) {
      o += e.slice(s, l).toLowerCase();
      let t = l;
      for (l++; l < r && ar(e.charCodeAt(l));) l++;
      ((o += e.slice(t, l)), (s = l));
      continue;
    }
    l++;
  }
  return ((o += e.slice(s, r).toLowerCase()), (o += e.slice(r)), o);
}
function sr(e) {
  let t = nr.get(e);
  if (t === void 0) {
    let n = or(e),
      r = cr(n),
      i = n.indexOf(`\\`) === -1;
    for (let e = 0; i && e < r.length; e++) r[e].type !== 0 && (i = !1);
    let a = r[r.length - 1],
      o =
        a !== void 0 &&
        a.type === 0 &&
        a.value.length > 0 &&
        a.value.charCodeAt(a.value.length - 1) === Un;
    (nr.size >= er && nr.delete(nr.keys().next().value),
      (t = { tokens: r, isLiteralOnly: i, hasTrailingSlash: o, normalizedPattern: n }),
      nr.set(e, t));
  }
  return t;
}
function cr(e) {
  let t = [],
    n = 0,
    r = e.length,
    i = !1;
  for (; n < r;) {
    let a = e.charCodeAt(n);
    if (!(a === qn && n + 1 < r)) {
      if (a === Hn && !i) {
        (t.push({ type: 1, nextLiteral: void 0, nextLiteralWithoutSlash: void 0 }), n++);
        continue;
      }
      if (a === Wn && !i && n + 1 < r && ir(e.charCodeAt(n + 1))) {
        let i = ++n;
        for (; n < r && ar(e.charCodeAt(n));) n++;
        let a = e.slice(i, n),
          o = ``;
        if (n < r) {
          let t = e.charCodeAt(n);
          (t === Gn || t === Kn || t === Hn) && ((o = e[n]), n++);
        }
        t.push({
          type: 2,
          name: a,
          modifier: o,
          nextLiteral: void 0,
          nextLiteralWithoutSlash: void 0,
        });
        continue;
      }
    }
    let o = !1,
      s = n;
    for (; n < r;) {
      let t = e.charCodeAt(n);
      if (t === qn && n + 1 < r) ((o = !0), (n += 2));
      else if (t === Yn) ((i = !0), n++);
      else if (t === Xn) ((i = !1), n++);
      else {
        if ((t === Hn && !i) || (t === Wn && !i && n + 1 < r && ir(e.charCodeAt(n + 1)))) break;
        n++;
      }
    }
    if (o) {
      let r = ``;
      for (let t = s; t < n; t++) (e.charCodeAt(t) === qn && t + 1 < n && t++, (r += e[t]));
      t.push({ type: 0, value: r });
    } else t.push({ type: 0, value: e.slice(s, n) });
  }
  let a, o;
  for (let e = t.length - 1; e >= 0; e--) {
    let n = t[e];
    n.type === 0
      ? ((a = n.value), (o = lr(t, e) ? n.value.slice(0, -1) : void 0))
      : ((n.nextLiteral = a), (n.nextLiteralWithoutSlash = o));
  }
  return t;
}
function lr(e, t) {
  let n = e[t],
    r = e[t + 1];
  return (
    n.type === 0 &&
    n.value.charCodeAt(n.value.length - 1) === Un &&
    r !== void 0 &&
    r.type === 2 &&
    (r.modifier === `?` || r.modifier === `*`)
  );
}
function ur(e, t, n) {
  let r = Math.min(e.length - t, n.length * 3);
  for (let i = n.length; i <= r; i++) {
    let r = e.slice(t, t + i),
      a = Mr(r);
    if (a === n) return i;
    if (a.length > n.length && a !== r) return -1;
  }
  return -1;
}
var dr = ``,
  fr = 0,
  pr = [],
  mr = 0,
  hr = !1,
  gr,
  _r = 0,
  vr,
  yr = [],
  br = [],
  xr = [];
function Sr() {
  let e = Object.create(null),
    t = 0;
  for (let n = 0; n < yr.length; n++) {
    let r = yr[n],
      i = br[n],
      a = xr[n];
    if (r.type === 1) {
      (i !== a && (e[String(t)] = Mr(dr.slice(i, a))), t++);
      continue;
    }
    if (r.type !== 2 || i === a) continue;
    let o = Mr(dr.slice(i, a)),
      s = e[r.name];
    s === void 0 ? (e[r.name] = o) : Array.isArray(s) ? s.push(o) : (e[r.name] = [s, o]);
  }
  return ((gr = e), !0);
}
function Cr(e, t, n, r) {
  return (
    yr.push(e),
    br.push(n),
    xr.push(r),
    Dr(t + 1, r) ? !0 : (yr.pop(), br.pop(), xr.pop(), !1)
  );
}
function wr(e, t, n) {
  let r = e.value;
  if (dr.startsWith(r, n)) {
    if (Dr(t + 1, n + r.length)) return !0;
  } else if (dr.indexOf(`%`, n) !== -1) {
    let e = ur(dr, n, r);
    if (e !== -1 && Dr(t + 1, n + e)) return !0;
  }
  if (lr(pr, t)) {
    let e = r.slice(0, -1);
    if (dr.startsWith(e, n) && Dr(t + 2, n + e.length)) return !0;
  }
  return !1;
}
function Tr(e, t, n, r, i, a) {
  let o = n;
  for (; o <= r;) {
    let s = dr.indexOf(i, o);
    if (s === -1 || s > r) break;
    if ((a || s !== n) && Cr(e, t, n, s)) return !0;
    o = s + 1;
  }
  return !1;
}
function Er(e, t, n) {
  let r = e.nextLiteral,
    i = e.type === 2 && e.modifier !== `+` && e.modifier !== `*`,
    a = e.type === 1 || e.modifier === `?` || e.modifier === `*`,
    o;
  if (i) {
    let e = dr.indexOf(`/`, n);
    o = e === -1 ? fr : e;
  } else o = fr;
  if (r === void 0) {
    if (t === mr - 1)
      return !a && n === o
        ? !1
        : e.type === 2 &&
            !i &&
            hr &&
            o > n &&
            dr.charCodeAt(o - 1) === Un &&
            (a || o - 1 > n) &&
            Cr(e, t, n, o - 1)
          ? !0
          : Cr(e, t, n, o);
    for (let r = n; r <= o; r++) if ((a || r !== n) && Cr(e, t, n, r)) return !0;
    return !1;
  }
  return Tr(e, t, n, o, r, a) ||
    (e.nextLiteralWithoutSlash !== void 0 && Tr(e, t, n, o, e.nextLiteralWithoutSlash, a))
    ? !0
    : a && Cr(e, t, n, n);
}
function Dr(e, t) {
  if (_r === 0) return !1;
  if ((_r--, e === mr)) {
    let e = fr - t;
    return e === 0 || (hr && e === 1 && dr.charCodeAt(t) === Un) ? Sr() : !1;
  }
  let n = e * (fr + 1) + t;
  if (vr !== void 0 && vr.has(n)) return !1;
  let r = pr[e],
    i = r.type === 0 ? wr(r, e, t) : Er(r, e, t);
  return (i || (vr === void 0 && (vr = new Set()), vr.add(n)), i);
}
function Or(e, t, n) {
  let r = e.length,
    i = t.length,
    a = 0,
    o = 0,
    s = !1,
    c = Object.create(null);
  for (let l = 0; l < i; l++) {
    let u = t[l];
    if (u.type === 0) {
      let n = u.value,
        r = lr(t, l);
      if (e.startsWith(n, a)) {
        (r && (s = !0), (a += n.length));
        continue;
      }
      if (e.indexOf(`%`, a) !== -1) {
        let t = ur(e, a, n);
        if (t !== -1) {
          (r && (s = !0), (a += t));
          continue;
        }
      }
      if (r) {
        let t = n.slice(0, -1);
        if (e.startsWith(t, a)) {
          ((a += t.length), l++);
          continue;
        }
      }
      return s ? void 0 : rr;
    }
    let d = u.nextLiteral,
      f = u.type === 2 && u.modifier !== `+` && u.modifier !== `*`,
      p = u.type === 1 || u.modifier === `?` || u.modifier === `*`,
      m;
    if (f) {
      let t = e.indexOf(`/`, a);
      m = t === -1 ? r : t;
    } else m = r;
    let h;
    if (d === void 0) {
      if (l === i - 1) {
        if (!p && a === m) return s ? void 0 : rr;
        ((h = m),
          u.type === 2 &&
            !f &&
            n &&
            m > a &&
            e.charCodeAt(m - 1) === Un &&
            (p || m - 1 > a) &&
            ((h = m - 1), (s = !0)));
      } else {
        if (((h = p ? a : a + 1), h > m)) return s ? void 0 : rr;
        h < m && (s = !0);
      }
    } else {
      let t = e.indexOf(d, a);
      if ((!p && t === a && (t = e.indexOf(d, a + 1)), t === -1 || t > m)) {
        if (u.nextLiteralWithoutSlash !== void 0) return;
        if (!p) return s ? void 0 : rr;
        h = a;
      } else ((h = t), (s = !0));
    }
    if (u.type === 1) (a !== h && (c[String(o)] = Mr(e.slice(a, h))), o++);
    else if (a !== h) {
      let t = Mr(e.slice(a, h)),
        n = c[u.name];
      n === void 0 ? (c[u.name] = t) : Array.isArray(n) ? n.push(t) : (c[u.name] = [n, t]);
    }
    a = h;
  }
  let l = r - a;
  return l !== 0 && !(n && l === 1 && e.charCodeAt(a) === Un)
    ? s
      ? void 0
      : rr
    : { matches: !0, params: c };
}
function kr(e, t, n) {
  let r = Or(e, t, n);
  return r === void 0
    ? ((dr = e),
      (fr = e.length),
      (pr = t),
      (mr = t.length),
      (hr = n),
      (gr = void 0),
      (_r = tr),
      (vr = void 0),
      (yr.length = 0),
      (br.length = 0),
      (xr.length = 0),
      Dr(0, 0),
      gr === void 0 ? rr : { matches: !0, params: gr })
    : r;
}
function Ar(e) {
  let t = e.indexOf(`#`);
  t !== -1 && (e = e.slice(0, t));
  let n = e.indexOf(`?`);
  return n === -1 ? e : e.slice(0, n);
}
function jr(e) {
  return e.length > 1 && e.charCodeAt(e.length - 1) === Un ? e.slice(0, -1) : e;
}
function Mr(e) {
  if (e.indexOf(`%`) === -1) return e;
  try {
    return decodeURIComponent(e);
  } catch {
    return e;
  }
}
function Nr(e, t) {
  let n = typeof t == `string` ? t : t.href;
  if (n.length > $n)
    throw Error(
      `matchPattern: input URL exceeds the maximum allowed length of ${$n} characters (received ${n.length}).`,
    );
  let r = or(Ar(n)),
    { tokens: i, isLiteralOnly: a, hasTrailingSlash: o, normalizedPattern: s } = sr(e);
  if (a) {
    if (r === s || Mr(r) === s) return { matches: !0, params: Object.create(null) };
    if (!o) {
      let e = jr(r);
      if (e === s || Mr(e) === s) return { matches: !0, params: Object.create(null) };
    }
    return rr;
  }
  return kr(r, i, !o);
}
function Pr(e, t) {
  return e.endsWith(t) ? e.length === t.length || e[e.length - t.length - 1] === `.` : !1;
}
function Fr(e, t) {
  let n = e.length - t.length - 2,
    r = e.lastIndexOf(`.`, n);
  return r === -1 ? e : e.slice(r + 1);
}
function Ir(e, t, n) {
  if (n.validHosts !== null) {
    let e = n.validHosts;
    for (let n of e) if (Pr(t, n)) return n;
  }
  let r = 0;
  if (t.startsWith(`.`)) for (; r < t.length && t[r] === `.`;) r += 1;
  return e.length === t.length - r ? null : Fr(t, e);
}
function Lr(e, t) {
  return e.slice(0, -t.length - 1);
}
var P = String.prototype.charCodeAt,
  Rr = /[\t\n\r]/g,
  zr = /[\t\n\r]/,
  Br = /[\x00-\x20#%/:<>?@[\\\]^|\x7f]/,
  Vr = !1,
  Hr = !1;
function Ur(e) {
  return (
    (e >= 97 && e <= 122) ||
    (e >= 48 && e <= 57) ||
    e > 127 ||
    (e >= 65 && e <= 90) ||
    e === 45 ||
    e === 95
  );
}
function Wr(e, t, n) {
  return zr.test(e) ? Yr(e.replace(Rr, ``), t, n) : null;
}
function Gr(e) {
  return (
    ((e | 32) >= 97 && (e | 32) <= 122) || (e >= 48 && e <= 57) || e === 46 || e === 45 || e === 43
  );
}
function Kr(e) {
  let t;
  try {
    t = decodeURIComponent(e);
  } catch {
    return null;
  }
  if (Br.test(t)) return null;
  let n = t.length;
  for (; n > 1 && P.call(t, n - 1) === 46;) --n;
  return t.slice(0, n).toLowerCase();
}
function qr(e, t, n) {
  let r = P.call(e, t) | 32;
  if (t === n || r < 97 || r > 122) return !1;
  for (let r = t + 1; r < n; r += 1) if (!Gr(P.call(e, r))) return !1;
  return !0;
}
function Jr(e, t, n) {
  let r = n - t,
    i = P.call(e, t) | 32;
  if (r === 2) return +(i === 119 && (P.call(e, t + 1) | 32) == 115);
  if (r === 3) {
    let n = P.call(e, t + 1) | 32,
      r = P.call(e, t + 2) | 32;
    return +((i === 119 && n === 115 && r === 115) || (i === 102 && n === 116 && r === 112));
  }
  if (r === 4) {
    let n = P.call(e, t + 1) | 32,
      r = P.call(e, t + 2) | 32,
      a = P.call(e, t + 3) | 32;
    return i === 104 && n === 116 && r === 116 && a === 112
      ? 1
      : i === 102 && n === 105 && r === 108 && a === 101
        ? 2
        : 0;
  }
  return r === 5
    ? +(
        i === 104 &&
        (P.call(e, t + 1) | 32) == 116 &&
        (P.call(e, t + 2) | 32) == 116 &&
        (P.call(e, t + 3) | 32) == 112 &&
        (P.call(e, t + 4) | 32) == 115
      )
    : 0;
}
function Yr(e, t, n = !1) {
  let r = 0,
    i = e.length,
    a = !1,
    o = !1,
    s = !0;
  if (((Vr = !1), (Hr = !1), !t)) {
    for (; r < e.length && P.call(e, r) <= 32;) r += 1;
    if (
      (P.call(e, r + 4) === 58 &&
        (P.call(e, r) | 32) == 100 &&
        (P.call(e, r + 1) | 32) == 97 &&
        (P.call(e, r + 2) | 32) == 116 &&
        (P.call(e, r + 3) | 32) == 97) ||
      (P.call(e, r + 10) === 58 &&
        (P.call(e, r) | 32) == 106 &&
        (P.call(e, r + 1) | 32) == 97 &&
        (P.call(e, r + 2) | 32) == 118 &&
        (P.call(e, r + 3) | 32) == 97 &&
        (P.call(e, r + 4) | 32) == 115 &&
        (P.call(e, r + 5) | 32) == 99 &&
        (P.call(e, r + 6) | 32) == 114 &&
        (P.call(e, r + 7) | 32) == 105 &&
        (P.call(e, r + 8) | 32) == 112 &&
        (P.call(e, r + 9) | 32) == 116)
    )
      return null;
    for (; i > r + 1 && P.call(e, i - 1) <= 32;) --i;
    if (
      (P.call(e, r) === 47 || P.call(e, r) === 92) &&
      (P.call(e, r + 1) === 47 || P.call(e, r + 1) === 92)
    )
      for (r += 2; P.call(e, r) === 47 || P.call(e, r) === 92;) r += 1;
    else {
      let a = P.call(e, r + 4) === 115 ? r + 5 : r + 4;
      if (
        ((P.call(e, r) !== 104 ||
          P.call(e, r + 1) !== 116 ||
          P.call(e, r + 2) !== 116 ||
          P.call(e, r + 3) !== 112 ||
          P.call(e, a) !== 58 ||
          P.call(e, a + 1) !== 47) &&
          (a = e.indexOf(`:/`, r)),
        a !== -1)
      ) {
        let i = Jr(e, r, a);
        if (i === 1) for (r = a + 2; P.call(e, r) === 47 || P.call(e, r) === 92;) r += 1;
        else if (i === 2) {
          r = a + 1;
          let i = 0;
          for (; (P.call(e, r) === 47 || P.call(e, r) === 92) && i < 2;) ((r += 1), (i += 1));
          if (i < 2) return Wr(e, t, n);
        } else if (!qr(e, r, r + 1)) a = -1;
        else {
          for (let i = r; i < a; i += 1) {
            let o = P.call(e, i);
            if (!Gr(o)) {
              if (o === 9 || o === 10 || o === 13) return Yr(e.replace(Rr, ``), t, n);
              if (o === 58 && Jr(e, r, i) !== 1) {
                for (let t = i; t < a; t += 1) {
                  let n = P.call(e, t);
                  if (n === 47 || n === 92 || n === 63 || n === 35) {
                    a = -1;
                    break;
                  }
                }
                if (a !== -1) return Wr(e, t, n);
              }
              a = -1;
              break;
            }
          }
          if (a !== -1) {
            if (P.call(e, a + 2) === 47) ((s = !1), (r = a + 3));
            else return Wr(e, t, n);
          }
        }
      }
      if (a === -1 && P.call(e, r) !== 91) {
        let a = -1;
        for (let o = r; o < i; o += 1) {
          let r = P.call(e, o);
          if (r === 9 || r === 10 || r === 13) return Yr(e.replace(Rr, ``), t, n);
          if (r === 58) {
            a = o;
            break;
          }
          if (r === 47 || r === 92 || r === 63 || r === 35) break;
        }
        if (a !== -1) {
          let o = Jr(e, r, a),
            s = !1;
          for (let t = o === 2 ? i : a + 1; t < i; t += 1) {
            let n = P.call(e, t);
            if (n === 47 || n === 92 || n === 63 || n === 35) break;
            if (n === 64) {
              s = !0;
              break;
            }
          }
          if (!s) {
            let s = o === 0,
              c = a + 1;
            for (; c < i; c += 1) {
              let t = P.call(e, c);
              if (t === 47 || t === 92 || t === 63 || t === 35) break;
              if (t < 48 || t > 57) {
                s = !1;
                break;
              }
            }
            if ((c === a + 1 && (s = !1), !s)) {
              if (o === 0) {
                let o = !1;
                for (let t = a + 1; t < i; t += 1) {
                  let n = P.call(e, t);
                  if (n === 47 || n === 92 || n === 63 || n === 35) break;
                  if (n === 58) {
                    o = !0;
                    break;
                  }
                }
                let s = P.call(e, c);
                if (!o && (qr(e, r, a) || (c < i && s !== 47 && s !== 92 && s !== 63 && s !== 35)))
                  return Wr(e, t, n);
              } else if (((r = a + 1), o === 2)) {
                let i = 0;
                for (; (P.call(e, r) === 47 || P.call(e, r) === 92) && i < 2;) ((r += 1), (i += 1));
                if (i < 2) return Wr(e, t, n);
              } else for (; P.call(e, r) === 47 || P.call(e, r) === 92;) r += 1;
            }
          }
        }
      }
    }
    let c = -1,
      l = -1,
      u = -1,
      d = !1,
      f = n,
      p = r - 1,
      m = -1;
    if (n && r < i) {
      let t = P.call(e, r);
      ((Ur(t) || t === 46 || t === 95) && t !== 45) || (f = !1);
    }
    for (let t = r; t < i; t += 1) {
      let r = P.call(e, t);
      if (r < 64) {
        if (r === 47 || r === 35 || r === 63) {
          i = t;
          break;
        }
        r === 58
          ? (u === -1 && (u = t), (l = t))
          : r === 9 || r === 10 || r === 13
            ? (d = !0)
            : n &&
              (r === 46
                ? ((t - p > 64 || m === 46 || m === 45) && (f = !1), (p = t))
                : (r < 48 || r > 57) && (r !== 45 || m === 46) && (f = !1));
      } else if (s && r === 92) {
        i = t;
        break;
      } else
        r === 64 ? ((c = t), (u = -1)) : r >= 65 && r <= 90 ? (a = !0) : n && !Ur(r) && (f = !1);
      n && (m = r);
    }
    if (d) return Yr(e.replace(Rr, ``), t, n);
    if ((c !== -1 && c >= r && c < i && (r = c + 1), P.call(e, r) === 91)) {
      let t = e.indexOf(`]`, r);
      return t !== -1 && t < i && (t + 1 === i || P.call(e, t + 1) === 58)
        ? ((Hr = !0), e.slice(r + 1, t).toLowerCase())
        : null;
    }
    if ((l !== -1 && l > r && l < i && u === l && (i = l), r >= i)) return Wr(e, t, n);
    (n &&
      f &&
      c === -1 &&
      l === -1 &&
      P.call(e, i - 1) !== 46 &&
      i - r <= 255 &&
      i - p - 1 <= 63 &&
      m !== 45 &&
      (Vr = !0),
      (o = n && !f));
  }
  for (; i > r + 1 && P.call(e, i - 1) === 46;) --i;
  let c = r !== 0 || i !== e.length ? e.slice(r, i) : e;
  return o && s && c.includes(`%`) ? Kr(c) : a ? c.toLowerCase() : c;
}
var Xr = new Uint32Array([
    170, 173, 178, 185, 739, 847, 4447, 6068, 6155, 7468, 7470, 7472, 7491, 7495, 7496, 7580, 7584,
    8203, 8288, 8298, 8304, 8308, 8320, 8336, 8337, 8339, 8450, 8492, 8495, 8496, 8517, 8518, 8553,
    8557, 8569, 8573, 9312, 9321, 9398, 9421, 9424, 9447, 9450, 12290, 12644, 12881, 12977, 13170,
    13252, 13253, 13256, 42994, 42995, 64256, 65024, 65279, 65294, 65296, 65313, 65336, 65345,
    65368, 65377, 65440, 113824, 117974, 117997, 118e3, 119155, 119808, 119831, 119834, 119857,
    119860, 119883, 119886, 119909, 119912, 119935, 119938, 119961, 119964, 119966, 119987, 119990,
    119995, 120013, 120016, 120039, 120042, 120065, 120068, 120071, 120091, 120094, 120117, 120120,
    120123, 120143, 120146, 120169, 120172, 120195, 120198, 120221, 120224, 120247, 120250, 120273,
    120276, 120299, 120302, 120325, 120328, 120351, 120354, 120377, 120380, 120403, 120406, 120429,
    120432, 120455, 120458, 120481, 120782, 120792, 120802, 120812, 120822, 127275, 127277, 127280,
    127303, 130032, 917760,
  ]),
  Zr = new Uint32Array([
    170, 173, 179, 185, 739, 847, 4448, 6069, 6159, 7468, 7470, 7473, 7491, 7495, 7497, 7580, 7584,
    8203, 8292, 8303, 8304, 8313, 8329, 8336, 8337, 8339, 8450, 8493, 8495, 8497, 8517, 8519, 8553,
    8558, 8569, 8574, 9320, 9331, 9403, 9421, 9429, 9447, 9450, 12290, 12644, 12895, 12991, 13170,
    13252, 13253, 13256, 42994, 42995, 64256, 65039, 65279, 65294, 65305, 65318, 65336, 65350,
    65368, 65377, 65440, 113827, 117979, 117997, 118009, 119162, 119813, 119831, 119839, 119857,
    119865, 119883, 119891, 119909, 119917, 119935, 119943, 119961, 119964, 119967, 119987, 119993,
    119995, 120013, 120021, 120039, 120047, 120065, 120069, 120073, 120091, 120099, 120117, 120121,
    120125, 120143, 120151, 120169, 120177, 120195, 120203, 120221, 120229, 120247, 120255, 120273,
    120281, 120299, 120307, 120325, 120333, 120351, 120359, 120377, 120385, 120403, 120411, 120429,
    120437, 120455, 120463, 120481, 120791, 120801, 120811, 120821, 120831, 127275, 127277, 127285,
    127303, 130041, 917999,
  ]),
  Qr = new Uint16Array([
    97, 0, 50, 49, 120, 0, 0, 0, 0, 97, 98, 100, 97, 98, 100, 99, 102, 0, 0, 0, 48, 52, 48, 97, 101,
    120, 99, 98, 101, 101, 100, 100, 120, 99, 120, 99, 49, 1010, 97, 120, 97, 120, 48, 46, 0, 1021,
    1036, 25697, 25443, 25444, 25698, 99, 102, 26214, 0, 0, 46, 48, 97, 120, 97, 120, 46, 0, 0, 97,
    120, 48, 0, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 99, 120, 97, 102, 120, 97,
    120, 97, 120, 97, 100, 120, 97, 120, 97, 100, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120,
    97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 97, 120, 48, 48, 48, 48, 48, 99,
    25444, 97, 120, 48, 0,
  ]),
  $r = new Uint32Array([562167821, 983059, 0, 0, 0, 128, 0, 0xc8000000]);
function ei(e) {
  if (e >= 48 && e <= 57) return e - 48;
  let t = e | 32;
  return t >= 97 && t <= 102 ? t - 87 : 16;
}
function ti(e) {
  let t = e.length,
    n = 0;
  for (let r = 1; r <= 4; r += 1) {
    let i = 10;
    n + 1 < t &&
      e.charCodeAt(n) === 48 &&
      ((i = 8), (e.charCodeAt(n + 1) | 32) == 120 && ((i = 16), (n += 2)));
    let a = n,
      o = 0;
    for (; n < t; n += 1) {
      let t = e.charCodeAt(n);
      if (t === 46) break;
      let r = ei(t);
      if (r >= i) return !1;
      o = o * i + r;
    }
    if (n === a && i !== 16) return !1;
    if (n === t) return o <= 0xffffffff >>> (8 * (r - 1));
    if (o > 255) return !1;
    n += 1;
  }
  return !1;
}
function ni(e, t, n) {
  for (let r = 1; r <= 4; r += 1) {
    let i = t,
      a = 0;
    for (; t < n; t += 1) {
      let n = e.charCodeAt(t) - 48;
      if (n < 0 || n > 9) break;
      if (((a = a * 10 + n), a > 255 || (a < 10 && t !== i))) return !1;
    }
    if (t === i) return !1;
    if (r < 4) {
      if (e.charCodeAt(t) !== 46) return !1;
      t += 1;
    }
  }
  return t === n;
}
function ri(e) {
  let t = 0,
    n = e.length;
  if (e.charCodeAt(0) === 91) {
    if (e.charCodeAt(n - 1) !== 93) return !1;
    ((t = 1), --n);
  }
  if (t < n && e.charCodeAt(t) === 58) {
    if (t + 1 === n || e.charCodeAt(t + 1) !== 58) return !1;
    t += 1;
  }
  let r = 0,
    i = !1;
  for (; t < n && r < 8;) {
    if (e.charCodeAt(t) === 58) {
      if (i) return !1;
      ((i = !0), (r += 1), (t += 1));
      continue;
    }
    let a = t;
    for (; t < n && t - a < 4 && ei(e.charCodeAt(t)) !== 16;) t += 1;
    if (t === a) return !1;
    if (t === n) return i || r === 7;
    if (e.charCodeAt(t) === 46) return (i ? r <= 6 : r === 6) && ni(e, a, n);
    if (e.charCodeAt(t) !== 58 || t + 1 === n) return !1;
    ((r += 1), (t += 1));
  }
  return i && t === n;
}
function ii(e) {
  if (e < 65536 && !(($r[e >> 13] >>> ((e >> 8) & 31)) & 1)) return `g`;
  let t = 0,
    n = Xr.length - 1;
  for (; t <= n;) {
    let r = (t + n) >>> 1;
    if (e < Xr[r]) n = r - 1;
    else if (e > Zr[r]) t = r + 1;
    else {
      let t = Qr[r],
        n = e - Xr[r];
      return t === 0
        ? ``
        : t < 128
          ? String.fromCharCode(t + n)
          : t < 2e3
            ? String(t - 1e3 + n)
            : String.fromCharCode(t >> 8, t & 255);
    }
  }
  return `g`;
}
function ai(e) {
  for (let t = e.length - 1; t >= 0; --t) {
    let n = e.charCodeAt(t);
    if (n === 46) break;
    if (n < 128) {
      if (ei(n) === 16 && (n | 32) != 120) return !1;
      continue;
    }
    if (n < 55296 && !(($r[n >> 13] >>> ((n >> 8) & 31)) & 1)) return !1;
    if (n >= 56320 && n <= 57343 && t > 0) {
      let r = e.charCodeAt(t - 1);
      r >= 55296 && r <= 56319 && ((n = (r - 55296) * 1024 + (n - 56320) + 65536), --t);
    }
    let r = ii(n);
    if (r === `g`) return !1;
    if (r === `.`) break;
  }
  if (e.includes(`:`)) return !1;
  let t = ``;
  for (let n = 0; n < e.length; n += 1) {
    let r = e.charCodeAt(n);
    if (r < 128) t += e.charAt(n);
    else {
      let i = r;
      if (r >= 55296 && r <= 56319) {
        let t = e.charCodeAt(n + 1);
        t >= 56320 && t <= 57343 && ((i = (r - 55296) * 1024 + (t - 56320) + 65536), (n += 1));
      }
      t += ii(i);
    }
  }
  let n = t.length;
  for (; n > 1 && t.charCodeAt(n - 1) === 46;) --n;
  return si(t.slice(0, n));
}
function oi(e) {
  for (let t = 0; t < e.length; t += 1) if (e.charCodeAt(t) >= 128) return ai(e);
  return null;
}
function si(e) {
  let t = e.length - 1,
    n = t,
    r = e.charCodeAt(n);
  for (; r >= 48 && r <= 57;) (--n, (r = e.charCodeAt(n)));
  let i = n;
  for (; ei(r) !== 16;) (--n, (r = e.charCodeAt(n)));
  return r === 58 || r === 93
    ? ri(e)
    : (n === i && n !== t && (r === 46 || n === -1)) ||
        ((r | 32) == 120 && e.charCodeAt(n - 1) === 48 && (n === 1 || e.charCodeAt(n - 2) === 46))
      ? ti(e) || ri(e)
        ? !0
        : oi(e)
      : r >= 128 || ((r | 32) == 120 && (e.charCodeAt(n - 1) >= 128 || e.charCodeAt(n - 2) >= 128))
        ? ai(e)
        : !1;
}
var ci = [
  `test`,
  `localhost`,
  `invalid`,
  `example`,
  `example.com`,
  `example.net`,
  `example.org`,
  `local`,
  `onion`,
  `alt`,
  `home.arpa`,
  `ipv4only.arpa`,
  `resolver.arpa`,
  `service.arpa`,
  `6tisch.arpa`,
  `eap.arpa`,
];
function li(e) {
  for (let t of ci)
    if (e.endsWith(t) && (e.length === t.length || e.charCodeAt(e.length - t.length - 1) === 46))
      return !0;
  return !1;
}
var ui = String.prototype.charCodeAt;
function di(e) {
  return (e >= 97 && e <= 122) || (e >= 48 && e <= 57) || e > 127;
}
function fi(e) {
  if (
    e.length > 255 ||
    e.length === 0 ||
    (!di(ui.call(e, 0)) && ui.call(e, 0) !== 46 && ui.call(e, 0) !== 95)
  )
    return !1;
  let t = -1,
    n = -1,
    r = e.length;
  for (let i = 0; i < r; i += 1) {
    let r = ui.call(e, i);
    if (r === 46) {
      if (i - t > 64 || n === 46 || n === 45) return !1;
      t = i;
    } else if (!(di(r) || r === 45 || r === 95) || (r === 45 && n === 46)) return !1;
    n = r;
  }
  return r - t - 1 <= 63 && n !== 45;
}
function pi(e, t, n, r) {
  let i = r.publicSuffix;
  if (i === null) return;
  let a = e.length + 1,
    o = a,
    s = !1,
    c = a,
    l = !1,
    u = t.extraSuffixes;
  for (let n = 0; n < 2; n += 1) {
    let r = n === 0,
      i = r ? t.allowIcannDomains && u.icann : t.allowPrivateDomains && u.private;
    if (Array.isArray(i))
      for (let t of i) {
        if (typeof t != `string`) continue;
        let n = t.startsWith(`!`),
          i = t.startsWith(`*.`),
          a = n ? t.slice(1) : i ? t.slice(2) : t;
        if (a === `` || (n && !a.includes(`.`)) || !Pr(e, a)) continue;
        let u = e.length - a.length;
        n
          ? u < o && ((o = u), (s = r))
          : (i && u > 1 && e.charCodeAt(u - 2) !== 46 && (u = e.lastIndexOf(`.`, u - 2) + 1),
            u < c && ((c = u), (l = r)));
      }
  }
  let d = e.length - i.length,
    f = n ? e.lastIndexOf(`.`, d - 2) + 1 : d;
  o <= c && (n ? o < f : o <= f)
    ? ((r.publicSuffix = e.slice(e.indexOf(`.`, o) + 1)), (r.isIcann = s), (r.isPrivate = !s))
    : (c < f || (c === f && !r.isIcann && !r.isPrivate)) &&
      ((r.publicSuffix = e.slice(c)), (r.isIcann = l), (r.isPrivate = !l));
}
function mi({
  allowIcannDomains: e = !0,
  allowPrivateDomains: t = !1,
  detectIp: n = !0,
  detectSpecialUse: r = !1,
  extraSuffixes: i = null,
  extractHostname: a = !0,
  mixedInputs: o = !0,
  validHosts: s = null,
  validateHostname: c = !0,
}) {
  return {
    allowIcannDomains: e,
    allowPrivateDomains: t,
    detectIp: n,
    detectSpecialUse: r,
    extraSuffixes: i,
    extractHostname: a,
    mixedInputs: o,
    validHosts: s,
    validateHostname: c,
  };
}
var hi = mi({});
function gi(e) {
  return e == null ? hi : mi(e);
}
function _i(e, t) {
  return t.length === e.length ? `` : e.slice(0, -t.length - 1);
}
function vi() {
  return {
    domain: null,
    domainWithoutSuffix: null,
    hostname: null,
    isIcann: null,
    isIp: null,
    isPrivate: null,
    isSpecialUse: null,
    publicSuffix: null,
    subdomain: null,
  };
}
function yi(e) {
  ((e.domain = null),
    (e.domainWithoutSuffix = null),
    (e.hostname = null),
    (e.isIcann = null),
    (e.isIp = null),
    (e.isPrivate = null),
    (e.isSpecialUse = null),
    (e.publicSuffix = null),
    (e.subdomain = null));
}
function bi(e, t, n, r, i) {
  let a = gi(r);
  if (typeof e != `string`) return i;
  let o = !1;
  if (a.extractHostname)
    a.mixedInputs
      ? ((o = fi(e)), (i.hostname = Yr(e, o, a.validateHostname)))
      : (i.hostname = Yr(e, !1, a.validateHostname));
  else {
    let t = e.length;
    for (; t > 1 && e.charCodeAt(t - 1) === 46;) --t;
    i.hostname = t === e.length ? e : e.slice(0, t);
  }
  if (a.extractHostname && Hr && i.hostname !== null) {
    if (si(i.hostname) !== !0 || !i.hostname.includes(`:`)) return ((i.hostname = null), i);
    if (a.detectIp) return ((i.isIp = !0), i);
  }
  if (a.detectIp && i.hostname !== null) {
    let e = si(i.hostname);
    if (((i.isIp = e === !0), i.isIp)) return i;
    if (e === null && a.validateHostname && a.extractHostname) return ((i.hostname = null), i);
  }
  if (
    a.validateHostname &&
    a.extractHostname &&
    i.hostname !== null &&
    !(o && i.hostname === e) &&
    !Vr &&
    !fi(i.hostname)
  )
    return ((i.hostname = null), i);
  if (t === 0 || i.hostname === null) return i;
  t === 5 && a.detectSpecialUse && (i.isSpecialUse = li(i.hostname));
  let s = n(i.hostname, a, i);
  return (
    a.extraSuffixes !== null && pi(i.hostname, a, s === !0, i),
    t === 2 ||
      i.publicSuffix === null ||
      ((i.domain = Ir(i.publicSuffix, i.hostname, a)), t === 3 || i.domain === null) ||
      ((i.subdomain = _i(i.hostname, i.domain)), t === 4) ||
      (i.domainWithoutSuffix = Lr(i.domain, i.publicSuffix)),
    i
  );
}
function xi(e, t, n) {
  if (!t.allowPrivateDomains && t.allowIcannDomains && e.length > 3) {
    let t = e.length - 1,
      r = e.charCodeAt(t),
      i = e.charCodeAt(t - 1),
      a = e.charCodeAt(t - 2),
      o = e.charCodeAt(t - 3);
    if (r === 109 && i === 111 && a === 99 && o === 46)
      return ((n.isIcann = !0), (n.isPrivate = !1), (n.publicSuffix = `com`), !0);
    if (r === 103 && i === 114 && a === 111 && o === 46)
      return ((n.isIcann = !0), (n.isPrivate = !1), (n.publicSuffix = `org`), !0);
    if (r === 117 && i === 100 && a === 101 && o === 46)
      return ((n.isIcann = !0), (n.isPrivate = !1), (n.publicSuffix = `edu`), !0);
    if (r === 118 && i === 111 && a === 103 && o === 46)
      return ((n.isIcann = !0), (n.isPrivate = !1), (n.publicSuffix = `gov`), !0);
    if (r === 116 && i === 101 && a === 110 && o === 46)
      return ((n.isIcann = !0), (n.isPrivate = !1), (n.publicSuffix = `net`), !0);
    if (r === 101 && i === 100 && a === 46)
      return ((n.isIcann = !0), (n.isPrivate = !1), (n.publicSuffix = `de`), !0);
  }
  return !1;
}
var Si = new Uint8Array([
    1, 2, 1, 1, 1, 1, 1, 1, 2, 0, 1, 1, 1, 1, 2, 2, 2, 0, 2, 2, 2, 2, 0, 2, 2, 2, 1, 2, 2, 2, 1, 1,
    1, 1, 1, 1, 1, 0, 2, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0,
    1, 1, 1, 1, 1, 0, 0, 2, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 2, 0, 0, 0, 1, 1, 1, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2, 2, 0, 0,
    2, 2, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 2, 1, 1, 2, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2,
    0, 2, 2, 0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 2, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 2, 2, 0, 0, 0, 2, 0, 1, 1, 0, 2, 0, 2, 2, 2, 0, 1, 1, 1, 1, 1,
    1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 2, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 0, 0, 0, 0, 2, 2, 0, 2, 2, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 2, 2, 0, 2, 2,
    2, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 2, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 2, 2, 0, 0, 2, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 2, 2, 1, 2,
    1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 2, 1,
    1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0,
    0, 0, 0, 0,
  ]),
  Ci = new Uint16Array([
    0, 0, 0, 10, 11, 18, 106, 111, 117, 118, 119, 129, 135, 142, 151, 152, 153, 154, 155, 156, 158,
    159, 161, 162, 163, 165, 167, 250, 263, 265, 266, 267, 282, 284, 291, 292, 295, 296, 297, 300,
    302, 321, 322, 324, 333, 338, 355, 356, 359, 360, 362, 364, 400, 401, 403, 406, 407, 411, 413,
    417, 420, 452, 455, 468, 469, 477, 478, 480, 490, 504, 505, 506, 507, 516, 517, 554, 559, 575,
    595, 601, 643, 645, 646, 647, 648, 675, 702, 703, 851, 857, 860, 861, 862, 870, 875, 884, 906,
    907, 908, 909, 910, 911, 912, 932, 934, 935, 938, 940, 941, 943, 945, 960, 977, 982, 983, 985,
    986, 987, 988, 989, 991, 994, 999, 1e3, 1001, 1003, 1004, 1007, 1010, 1011, 1012, 1025, 1027,
    1039, 1050, 1058, 1060, 1102, 1105, 1109, 1110, 1112, 1115, 1126, 1128, 1138, 1140, 1146, 1148,
    1149, 1151, 1154, 1155, 1156, 1209, 1211, 1213, 1233, 1234, 1235, 1236, 1238, 1249, 1280, 1291,
    1292, 1305, 1315, 1324, 1332, 1333, 1338, 1352, 1363, 1375, 1387, 1401, 1402, 1413, 1447, 1448,
    1449, 1465, 1481, 1493, 1566, 1567, 1569, 1570, 1606, 1625, 1626, 1627, 1628, 1630, 1631, 1632,
    1635, 1639, 1642, 1644, 1678, 1679, 1687, 1688, 1689, 1690, 1691, 1693, 1695, 1697, 1698, 1702,
    1703, 1704, 1706, 1708, 1709, 1711, 1712, 1713, 1724, 1726, 1727, 1731, 1732, 1735, 1742, 1743,
    1748, 1752, 1753, 1755, 1756, 1757, 1758, 1759, 1760, 1761, 1762, 1763, 1764, 1765, 1766, 1767,
    1768, 1770, 1771, 1772, 1773, 2243, 2246, 2247, 2249, 2256, 2263, 2273, 2277, 2288, 2289, 2290,
    2302, 2303, 2305, 2307, 2308, 2315, 2316, 2318, 2319, 2321, 2322, 2323, 2324, 2325, 2400, 2402,
    2423, 2424, 2425, 2427, 2428, 2430, 2431, 2486, 2487, 2488, 2495, 2501, 2511, 2521, 2574, 2575,
    2576, 2586, 2600, 2601, 2604, 2611, 2612, 2620, 2622, 2623, 2624, 2625, 2636, 2637, 2638, 2640,
    2641, 2643, 2644, 2653, 2665, 2671, 2673, 2705, 2706, 2710, 2712, 2713, 2715, 2716, 2728, 2729,
    2731, 2739, 2746, 2752, 2757, 2758, 2764, 2767, 2773, 2780, 2787, 2795, 2796, 2797, 2835, 2841,
    2845, 2862, 2863, 2868, 2886, 2917, 2935, 2937, 2940, 2948, 2950, 2957, 3009, 3033, 3034, 3035,
    3036, 3037, 3038, 3039, 3046, 3047, 3048, 3049, 3050, 3051, 3053, 3054, 3058, 3142, 3155, 3156,
    3593, 3597, 3611, 3663, 3691, 3713, 3771, 3793, 3808, 3871, 3922, 3960, 3996, 4021, 4163, 4209,
    4260, 4279, 4313, 4328, 4348, 4378, 4409, 4432, 4463, 4493, 4525, 4552, 4627, 4649, 4687, 4697,
    4731, 4750, 4776, 4818, 4868, 4894, 4963, 4964, 4966, 4989, 5012, 5048, 5079, 5096, 5153, 5166,
    5190, 5219, 5221, 5255, 5271, 5299, 5604, 5613, 5624, 5631, 5648, 5652, 5658, 5659, 5698, 5700,
    5707, 5714, 5723, 5730, 5731, 5732, 5745, 5749, 5764, 5765, 5774, 5775, 5784, 5793, 5799, 5801,
    5802, 5803, 5841, 5842, 5844, 5852, 5859, 5872, 5876, 5878, 5879, 5885, 5892, 5906, 5916, 5921,
    5929, 5937, 5943, 5944, 5948, 5950, 5951, 5963, 6035, 6036, 6037, 6038, 6040, 6041, 6044, 6046,
    6049, 6053, 6054, 6055, 6061, 6062, 6063, 6065, 6067, 6069, 6070, 6071, 6074, 6076, 6079, 6080,
    6082, 6282, 6289, 6290, 6291, 6301, 6306, 6323, 6337, 6346, 6347, 6348, 6352, 6353, 6355, 6357,
    6363, 6364, 6367, 6368, 6370, 6371, 6372, 7272, 7275, 7279, 7297, 7306, 7309, 7316, 7317, 7319,
    7320, 7321, 7323, 7375, 7376, 7379, 7380, 7499, 7500, 7511, 7532, 7539, 7542, 7551, 7552, 7553,
    7568, 7623, 7815, 7817, 7819, 7820, 7822, 7827, 7840, 7841, 7857, 7864, 7873, 7876, 7879, 7886,
    7894, 7898, 7899, 7900, 7914, 7919, 7928, 7929, 7930, 7934, 7969, 7970, 7991, 7998, 8006, 8007,
    8012, 8020, 8064, 8065, 8071, 8074, 8088, 8093, 8094, 8097, 8099, 8144, 8145, 8151, 8158, 8159,
    8170, 8179, 8194, 8198, 8200, 8252, 8253, 8258, 8259, 8262, 8264, 8266, 8267, 8276, 8290, 8298,
    8312, 8323, 8324, 8326, 8328, 8350, 8361, 8367, 8368, 8380, 8392, 8479, 8491, 8498, 8501, 8507,
    8532, 8535, 8536, 8537, 8538, 8540, 8543, 8546, 8557, 8559, 8561, 8589, 8663, 8670, 8674, 8675,
    8684, 8706, 8707, 8712, 8713, 8795, 8797, 8798, 8799, 8800, 8809, 8813, 8819, 8825, 8831, 8841,
    8846, 8847, 8865, 8876, 8882, 8887, 8897, 8903, 8907, 8913, 8919, 10525, 10526, 10527, 10534,
    10536,
  ]),
  wi = new Uint8Array([
    3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 8, 2, 2, 3, 3, 3, 3, 3, 8, 5, 5, 5, 5, 5, 3, 3, 5, 5, 9, 12, 19,
    8, 19, 8, 11, 9, 9, 8, 7, 7, 6, 8, 9, 16, 10, 7, 7, 11, 8, 6, 6, 9, 7, 11, 7, 14, 4, 4, 4, 4, 4,
    4, 10, 7, 6, 6, 6, 6, 10, 10, 6, 10, 10, 22, 11, 9, 10, 10, 10, 9, 10, 8, 7, 7, 7, 8, 21, 13,
    11, 11, 9, 10, 9, 13, 10, 8, 8, 9, 12, 9, 7, 10, 7, 7, 13, 7, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3,
    1, 4, 3, 3, 3, 3, 3, 8, 10, 7, 4, 6, 3, 3, 3, 3, 3, 3, 2, 5, 3, 3, 3, 3, 7, 2, 2, 2, 2, 2, 2, 3,
    3, 3, 1, 7, 8, 5, 2, 2, 7, 4, 5, 7, 2, 2, 1, 4, 1, 11, 9, 9, 5, 5, 8, 5, 5, 5, 5, 5, 5, 5, 3, 3,
    3, 3, 3, 5, 5, 5, 11, 9, 9, 8, 9, 9, 9, 13, 7, 7, 14, 7, 6, 6, 6, 6, 7, 6, 6, 6, 6, 6, 6, 10, 7,
    11, 9, 4, 4, 4, 4, 4, 4, 6, 6, 6, 6, 10, 13, 6, 6, 8, 7, 10, 10, 9, 9, 7, 9, 8, 8, 9, 8, 7, 10,
    6, 9, 9, 10, 9, 10, 7, 8, 1, 9, 10, 12, 12, 12, 10, 9, 9, 10, 10, 9, 9, 1, 1, 5, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 6, 6, 6, 4, 2, 3, 3, 3, 3, 7, 4, 4, 4, 3, 3, 6, 7, 3, 4, 1, 2, 2, 2, 6, 1,
    2, 2, 2, 2, 2, 12, 5, 3, 8, 9, 13, 4, 4, 13, 9, 9, 11, 7, 3, 12, 9, 2, 2, 2, 3, 3, 3, 3, 3, 8,
    2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 7, 10, 15, 15, 7, 15, 20,
    15, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 9, 10,
    14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 7, 8, 6, 8, 8, 6, 8, 13, 8, 8, 6, 13, 8, 11, 13, 8, 6,
    13, 8, 6, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 9, 9, 9, 10, 14,
    14, 11, 13, 13, 9, 9, 9, 9, 9, 9, 2, 6, 9, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 2, 3, 3, 3,
    3, 3, 3, 7, 7, 2, 3, 2, 2, 5, 3, 3, 3, 3, 3, 3, 4, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 5,
    7, 4, 2, 2, 12, 8, 10, 8, 10, 7, 18, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 5, 2, 2, 3, 3, 3, 5, 5, 3, 8, 8, 6, 8, 6, 6,
    4, 6, 7, 7, 7, 10, 11, 2, 5, 5, 3, 3, 3, 3, 3, 3, 5, 5, 6, 11, 10, 7, 7, 7, 4, 4, 4, 2, 3, 3, 3,
    3, 3, 2, 2, 7, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 7, 7, 7, 11, 7, 6, 9, 6, 6, 8, 10, 8, 6, 8, 13, 4,
    4, 4, 4, 4, 10, 8, 11, 8, 8, 8, 10, 10, 7, 5, 4, 4, 4, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 7, 10, 13, 7, 8, 7, 11, 8, 8, 6,
    9, 8, 8, 6, 6, 6, 8, 8, 6, 6, 6, 6, 6, 9, 7, 6, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 9, 7, 8, 10, 8, 8,
    2, 3, 3, 3, 3, 3, 2, 8, 9, 9, 2, 2, 2, 2, 5, 3, 3, 3, 4, 2, 3, 3, 3, 9, 2, 2, 3, 3, 3, 3, 3, 3,
    5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 12, 5, 5, 3, 5, 4, 2, 3, 2, 4, 3, 9, 2, 2, 2,
    2, 2, 5, 5, 3, 3, 3, 8, 8, 13, 6, 10, 9, 4, 7, 9, 11, 2, 3, 7, 3, 3, 4, 1, 3, 4, 2, 9, 3, 3, 12,
    5, 3, 7, 10, 10, 7, 4, 4, 6, 14, 7, 9, 7, 13, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 8, 15, 4,
    4, 2, 3, 3, 3, 7, 4, 9, 9, 2, 3, 3, 3, 5, 3, 2, 2, 7, 2, 7, 6, 6, 7, 2, 4, 2, 2, 2, 2, 2, 2, 8,
    8, 8, 9, 5, 2, 3, 3, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 3, 4, 2, 3, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4,
    2, 3, 3, 3, 3, 10, 7, 4, 4, 4, 4, 3, 9, 6, 6, 6, 9, 13, 9, 2, 2, 2, 8, 7, 9, 5, 3, 3, 3, 5, 5,
    13, 12, 9, 10, 7, 7, 8, 7, 8, 6, 11, 12, 7, 10, 4, 4, 4, 7, 8, 11, 6, 7, 9, 8, 7, 10, 8, 9, 15,
    7, 11, 8, 5, 4, 7, 2, 3, 3, 3, 2, 14, 10, 2, 14, 10, 2, 14, 3, 9, 13, 13, 10, 14, 16, 17, 11, 2,
    14, 2, 14, 3, 9, 13, 10, 14, 16, 17, 11, 14, 10, 14, 2, 7, 3, 10, 7, 14, 10, 2, 14, 10, 9, 9,
    17, 6, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 10, 10, 10, 12, 9, 4, 10, 10, 11, 8, 8, 8, 7, 9, 5,
    3, 3, 3, 3, 3, 3, 3, 3, 5, 8, 4, 4, 4, 4, 4, 4, 6, 16, 3, 3, 14, 3, 14, 2, 14, 9, 13, 10, 10,
    14, 16, 17, 11, 6, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9,
    9, 10, 14, 14, 14, 9, 9, 9, 9, 9, 9, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 14, 2, 14, 9, 17,
    13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 14, 17, 16, 17, 11, 2, 14, 9, 13, 10, 14,
    16, 17, 11, 2, 14, 9, 13, 10, 17, 16, 11, 17, 2, 14, 10, 19, 7, 2, 14, 9, 13, 10, 19, 10, 7, 14,
    17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 19, 7, 14, 16, 17, 11, 2, 14, 9, 13, 10, 10, 14, 17, 16,
    17, 11, 6, 2, 14, 9, 13, 10, 10, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 17, 13, 10, 10, 14, 17,
    16, 17, 11, 6, 3, 2, 14, 9, 13, 10, 10, 14, 16, 17, 11, 6, 9, 10, 12, 14, 14, 14, 12, 12, 12,
    12, 12, 14, 14, 14, 10, 10, 10, 14, 9, 9, 9, 9, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 4, 11,
    2, 14, 9, 13, 17, 13, 10, 19, 10, 7, 14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 17, 13, 10, 19, 10, 7,
    14, 17, 16, 17, 11, 6, 2, 14, 9, 13, 10, 19, 7, 14, 17, 16, 17, 11, 2, 9, 10, 10, 7, 17, 3, 3,
    12, 12, 16, 15, 15, 12, 14, 14, 14, 20, 20, 13, 12, 12, 12, 12, 12, 12, 20, 25, 14, 14, 12, 12,
    10, 10, 10, 10, 14, 9, 9, 9, 25, 4, 9, 17, 10, 7, 14, 16, 21, 13, 13, 14, 20, 14, 13, 17, 24, 9,
    12, 13, 25, 13, 21, 20, 17, 9, 9, 9, 9, 9, 9, 12, 17, 4, 4, 9, 9, 9, 10, 10, 12, 14, 14, 14, 12,
    12, 12, 12, 12, 14, 14, 10, 10, 10, 10, 14, 9, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9,
    9, 9, 9, 10, 14, 12, 12, 14, 14, 10, 9, 9, 9, 10, 14, 14, 14, 9, 9, 9, 9, 2, 1, 5, 1, 6, 5, 8,
    7, 11, 11, 1, 3, 3, 3, 5, 3, 3, 4, 8, 9, 10, 10, 12, 14, 14, 14, 12, 12, 12, 12, 14, 14, 10, 10,
    10, 10, 14, 9, 9, 9, 10, 14, 14, 14, 13, 13, 14, 9, 9, 9, 9, 9, 9, 7, 4, 4, 4, 4, 4, 4, 4, 4,
    10, 2, 2, 6, 7, 6, 2, 3, 2, 3, 6, 2, 7, 6, 10, 7, 4, 9, 12, 6, 14, 4, 12, 7, 2, 2, 1, 2, 7, 6,
    4, 4, 4, 6, 8, 8, 7, 2, 2, 13, 2, 2, 2, 2, 6, 2, 8, 12, 2, 7, 7, 6, 8, 10, 12, 2, 2, 2, 3, 3,
    13, 2, 2, 3, 3, 6, 7, 6, 4, 5, 6, 3, 3, 3, 3, 4, 16, 8, 5, 4, 3, 3, 3, 5, 7, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 11, 12, 7, 7, 13, 9, 10, 17, 12, 8, 9, 7, 17, 17, 8, 5, 12, 10,
    13, 14, 5, 5, 5, 13, 5, 5, 5, 3, 3, 3, 5, 16, 5, 5, 5, 5, 7, 12, 14, 8, 12, 8, 10, 12, 9, 11, 7,
    9, 7, 10, 7, 13, 13, 9, 7, 12, 8, 17, 7, 7, 16, 10, 13, 13, 8, 10, 10, 14, 17, 7, 16, 16, 15, 8,
    10, 10, 12, 17, 17, 7, 17, 14, 7, 10, 17, 8, 7, 7, 7, 8, 15, 15, 7, 14, 10, 10, 10, 11, 11, 7,
    7, 13, 8, 10, 7, 16, 7, 8, 7, 14, 17, 12, 10, 11, 21, 8, 9, 7, 13, 9, 8, 6, 13, 6, 12, 7, 6, 13,
    10, 10, 10, 8, 18, 9, 17, 13, 10, 12, 6, 13, 6, 11, 8, 13, 10, 13, 18, 10, 13, 11, 13, 8, 16, 7,
    10, 8, 16, 12, 10, 8, 8, 14, 11, 8, 15, 8, 8, 7, 7, 12, 7, 8, 9, 14, 15, 8, 10, 9, 10, 9, 15, 7,
    8, 8, 12, 13, 12, 9, 10, 15, 13, 7, 10, 10, 20, 7, 6, 9, 6, 6, 14, 11, 14, 11, 16, 12, 9, 10,
    16, 16, 12, 7, 11, 28, 8, 11, 10, 7, 21, 8, 7, 9, 4, 4, 4, 17, 7, 8, 6, 9, 6, 6, 13, 6, 6, 6, 6,
    18, 20, 14, 8, 11, 12, 9, 10, 13, 15, 15, 19, 8, 9, 12, 7, 10, 16, 12, 9, 9, 9, 14, 12, 11, 10,
    9, 12, 11, 18, 9, 9, 9, 10, 7, 7, 16, 8, 9, 7, 13, 12, 10, 14, 18, 7, 8, 11, 10, 7, 7, 8, 8, 13,
    7, 7, 7, 11, 15, 13, 11, 7, 8, 15, 11, 7, 8, 18, 8, 14, 13, 18, 15, 10, 12, 12, 9, 7, 11, 11, 8,
    7, 10, 8, 14, 12, 10, 18, 7, 10, 9, 7, 8, 13, 10, 14, 10, 8, 8, 23, 7, 7, 11, 12, 12, 17, 7, 7,
    11, 11, 17, 16, 16, 25, 7, 8, 11, 14, 14, 8, 10, 7, 15, 7, 16, 16, 13, 9, 11, 9, 15, 15, 11, 11,
    7, 7, 14, 7, 9, 7, 7, 16, 10, 13, 10, 11, 14, 7, 11, 10, 11, 7, 11, 10, 11, 15, 10, 11, 15, 10,
    12, 10, 14, 13, 11, 11, 12, 13, 10, 7, 13, 16, 12, 21, 15, 9, 10, 10, 7, 11, 14, 17, 7, 7, 8,
    11, 13, 12, 8, 15, 14, 14, 8, 17, 12, 10, 10, 7, 9, 19, 11, 7, 10, 7, 11, 18, 7, 11, 7, 12, 11,
    8, 8, 14, 12, 7, 8, 15, 3, 7, 7, 5, 2, 9, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 5, 3, 3,
    3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 3, 3, 5, 11, 6, 4, 7, 10, 7, 7, 11, 1, 10, 2, 2, 3, 3, 3, 3, 3, 3,
    3, 3, 5, 7, 3, 5, 6, 3, 3, 5, 2, 2, 5, 3, 4, 13, 11, 3, 3, 6, 3, 5, 14, 2, 2, 3, 8, 2, 2, 12, 5,
    18, 5, 3, 3, 3, 3, 16, 5, 5, 5, 10, 7, 13, 12, 13, 9, 12, 14, 19, 9, 9, 21, 9, 9, 10, 6, 9, 6,
    15, 10, 6, 12, 8, 6, 10, 15, 4, 4, 6, 6, 9, 9, 12, 16, 14, 23, 7, 7, 7, 14, 9, 7, 7, 11, 14, 10,
    7, 10, 10, 10, 12, 6, 11, 10, 13, 11, 15, 11, 7, 12, 10, 3, 7, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 3, 7, 5, 1, 5, 2, 2, 2, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 5,
    5, 10, 9, 11, 8, 7, 12, 8, 9, 7, 6, 13, 11, 6, 13, 7, 9, 9, 4, 4, 4, 4, 4, 6, 10, 7, 8, 13, 11,
    8, 8, 9, 14, 7, 14, 10, 7, 9, 7, 7, 9, 6, 9, 2, 12, 5, 3, 3, 13, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 9, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4,
    1, 7, 6, 4, 12, 3, 3, 3, 3, 3, 8, 7, 3, 3, 3, 3, 3, 3, 4, 4, 11, 15, 14, 2, 8, 3, 5, 5, 8, 10,
    8, 6, 4, 7, 17, 7, 4, 5, 2, 6, 3, 5, 4, 2, 2, 12, 5, 5, 3, 15, 13, 8, 11, 2, 2, 3, 3, 3, 3, 3,
    3, 3, 3, 4, 4, 5, 3, 3, 3, 3, 4, 2, 3, 18, 2, 12, 5, 3, 3, 3, 3, 3, 5, 16, 8, 8, 9, 6, 6, 4, 4,
    4, 4, 31, 6, 6, 10, 11, 21, 10, 9, 7, 10, 7, 7, 5, 2, 4, 4, 4, 4, 6, 5, 3, 3, 4, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 6, 6, 4, 6, 2, 2, 2, 5, 3, 3, 3, 7, 7, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2,
    3, 3, 3, 3, 8, 2, 3, 3, 3, 3, 3, 5, 9, 11, 3, 3, 3, 3, 4, 4, 3, 3, 3, 3, 3, 5, 10, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3,
    3, 3, 3, 3, 11, 10, 10, 10, 10, 10, 11, 10, 11, 10, 11, 10, 9, 9, 11, 3, 3, 3, 3, 3, 3, 2, 2, 3,
    3, 5, 5, 5, 3, 7, 8, 7, 6, 6, 11, 4, 4, 4, 4, 7, 8, 9, 9, 2, 3, 7, 4, 4, 2, 5, 5, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 2, 2, 5, 5, 5, 5, 5, 3, 3, 5, 5, 5, 7, 7, 6, 6, 6, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 6, 6, 8, 8, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 6, 9, 12, 3, 7, 10,
    7, 2, 2, 3, 3, 3, 3, 3, 4, 3, 3, 2, 2, 2, 2, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 8, 6, 6, 8, 6, 7, 4, 4,
    4, 4, 4, 4, 6, 7, 5, 5, 20, 19, 8, 10, 9, 7, 10, 6, 8, 11, 6, 6, 6, 6, 13, 12, 8, 6, 7, 14, 11,
    9, 2, 5, 3, 6, 2, 3, 2, 2, 2, 2, 2, 2, 2, 5, 4, 3, 7, 6, 4, 7, 4, 3, 6, 4, 7, 2, 2, 7, 7, 7, 5,
    5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 9, 10, 10, 10, 11, 7, 8, 20, 7, 9, 8, 9, 8, 12, 6, 6, 6,
    8, 9, 8, 12, 6, 6, 8, 13, 10, 12, 6, 6, 7, 7, 9, 6, 4, 4, 4, 4, 4, 4, 10, 6, 6, 6, 7, 14, 11,
    10, 7, 8, 10, 8, 11, 14, 11, 11, 9, 7, 9, 8, 11, 13, 9, 17, 10, 9, 2, 2, 2, 9, 3, 3, 3, 3, 15,
    14, 9, 5, 5, 2, 8, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 15, 12, 22, 19, 17, 18, 18, 19,
    21, 7, 16, 16, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 7, 16, 11, 11, 7, 7, 7, 7, 17, 7,
    8, 12, 15, 9, 19, 7, 19, 8, 21, 11, 12, 19, 14, 22, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 16, 16, 19,
    24, 12, 7, 14, 7, 12, 7, 8, 10, 10, 13, 7, 12, 12, 7, 7, 10, 18, 15, 12, 16, 7, 14, 12, 17, 10,
    16, 17, 12, 17, 25, 7, 7, 7, 13, 6, 9, 6, 9, 18, 6, 6, 11, 20, 10, 6, 6, 6, 6, 6, 6, 17, 6, 6,
    6, 15, 6, 6, 6, 6, 6, 8, 14, 11, 12, 11, 15, 13, 19, 17, 21, 7, 18, 8, 13, 13, 8, 12, 8, 6, 6,
    13, 6, 15, 15, 16, 6, 6, 16, 6, 6, 6, 14, 6, 18, 6, 6, 6, 17, 18, 9, 13, 15, 8, 19, 8, 15, 15,
    18, 14, 16, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 11, 10, 11, 6, 21, 23, 12, 17, 12, 11, 14,
    13, 22, 15, 15, 11, 12, 14, 12, 7, 12, 8, 12, 14, 12, 18, 10, 8, 16, 19, 17, 12, 14, 15, 8, 19,
    17, 12, 13, 13, 15, 18, 13, 23, 24, 23, 21, 17, 24, 8, 21, 8, 14, 14, 16, 20, 14, 8, 8, 15, 20,
    8, 19, 21, 9, 8, 13, 12, 13, 15, 11, 8, 11, 9, 9, 8, 11, 8, 21, 14, 21, 15, 15, 13, 7, 19, 7, 7,
    7, 7, 7, 7, 16, 12, 17, 18, 7, 7, 11, 11, 7, 9, 9, 2, 2, 3, 3, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 4, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 10, 10, 7, 9, 7, 7, 7, 6, 8, 6, 6, 6, 6, 6, 6, 6, 7, 6,
    8, 6, 6, 9, 7, 7, 7, 4, 4, 4, 4, 4, 4, 4, 4, 8, 9, 8, 7, 8, 7, 8, 10, 7, 5, 5, 5, 5, 5, 5, 3, 9,
    7, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 9, 6, 6, 9, 11, 13, 7, 8, 9, 9, 5, 5, 5, 7, 8, 6, 6, 6, 6, 6,
    6, 6, 7, 8, 9, 7, 10, 9, 10, 7, 8, 5, 5, 5, 5, 5, 5, 7, 7, 9, 8, 7, 7, 6, 6, 6, 6, 6, 6, 10, 6,
    6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 9, 10, 4, 4, 4, 4, 8, 7, 7, 10, 10, 9, 8, 8, 15, 9, 8, 8, 8, 8, 8,
    9, 10, 9, 10, 7, 8, 13, 5, 5, 5, 5, 5, 3, 3, 7, 7, 8, 6, 6, 6, 4, 4, 11, 9, 7, 8, 9, 10, 7, 5,
    5, 5, 5, 5, 3, 3, 7, 6, 6, 13, 7, 9, 8, 7, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 7, 8, 7, 8, 13,
    6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 6, 6, 6, 6, 7, 6, 7, 6, 6, 9, 7, 4, 4, 4, 4, 4,
    4, 4, 7, 8, 7, 8, 9, 8, 8, 8, 7, 10, 7, 8, 5, 5, 5, 5, 5, 5, 5, 5, 3, 7, 7, 7, 7, 9, 7, 10, 9,
    6, 6, 6, 6, 6, 8, 8, 6, 6, 6, 7, 6, 6, 6, 9, 9, 4, 4, 13, 7, 10, 9, 9, 12, 7, 8, 8, 10, 8, 8, 8,
    8, 8, 8, 5, 5, 5, 5, 3, 7, 7, 11, 7, 9, 8, 8, 6, 6, 10, 6, 8, 8, 8, 6, 7, 6, 6, 12, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 9, 8, 8, 16, 8, 9, 8, 7, 5, 5, 5, 5, 5, 3, 3, 7, 7, 7, 10, 15, 8, 9, 8, 9, 9, 6,
    6, 6, 6, 6, 6, 7, 4, 8, 7, 8, 8, 7, 8, 11, 8, 5, 5, 5, 5, 5, 3, 7, 7, 6, 11, 16, 7, 6, 4, 4, 4,
    4, 9, 9, 8, 8, 8, 13, 12, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 7, 8, 8,
    9, 13, 7, 7, 7, 9, 8, 8, 9, 12, 7, 12, 7, 12, 8, 7, 10, 12, 9, 9, 6, 6, 8, 8, 6, 6, 6, 6, 6, 6,
    6, 9, 8, 9, 11, 8, 6, 6, 6, 6, 6, 12, 7, 6, 6, 6, 9, 7, 7, 6, 6, 6, 6, 6, 11, 9, 6, 6, 6, 6, 6,
    7, 9, 4, 4, 4, 4, 4, 4, 4, 4, 9, 9, 9, 9, 7, 7, 7, 7, 7, 11, 7, 7, 8, 8, 8, 8, 8, 8, 9, 8, 9, 9,
    7, 7, 11, 11, 7, 12, 8, 8, 8, 8, 8, 7, 8, 8, 8, 8, 8, 13, 12, 8, 8, 8, 8, 7, 7, 7, 9, 5, 5, 5,
    5, 5, 5, 5, 3, 3, 7, 7, 11, 7, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10, 11, 6, 7, 9, 4, 4,
    4, 4, 4, 4, 9, 9, 8, 9, 8, 8, 8, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 11, 7, 7, 7, 9, 6, 6,
    11, 8, 10, 6, 6, 6, 12, 8, 8, 7, 6, 6, 8, 7, 4, 4, 4, 4, 4, 4, 4, 4, 9, 10, 9, 9, 8, 10, 9, 11,
    8, 5, 5, 5, 7, 6, 6, 8, 7, 4, 4, 4, 4, 8, 7, 7, 8, 7, 8, 8, 5, 5, 5, 5, 7, 7, 8, 8, 8, 6, 6, 6,
    6, 6, 10, 8, 9, 13, 6, 7, 6, 6, 8, 7, 8, 4, 4, 4, 4, 11, 8, 8, 8, 10, 5, 5, 8, 7, 8, 13, 8, 7,
    6, 8, 6, 9, 7, 8, 7, 5, 5, 5, 5, 5, 5, 3, 3, 7, 8, 9, 6, 4, 8, 10, 10, 8, 12, 9, 13, 2, 7, 5, 5,
    5, 5, 5, 7, 7, 10, 6, 6, 6, 6, 6, 6, 6, 8, 4, 4, 9, 8, 8, 8, 14, 8, 8, 8, 9, 8, 5, 5, 5, 5, 5,
    3, 3, 9, 6, 6, 6, 6, 10, 12, 6, 6, 6, 6, 6, 6, 6, 4, 4, 4, 4, 11, 8, 7, 8, 8, 8, 5, 5, 3, 3, 3,
    3, 7, 7, 6, 8, 6, 8, 11, 7, 6, 6, 6, 7, 4, 8, 11, 9, 10, 5, 5, 5, 3, 3, 3, 7, 7, 8, 9, 8, 15, 9,
    6, 6, 6, 6, 6, 6, 11, 11, 4, 4, 4, 4, 4, 7, 9, 9, 10, 8, 7, 5, 5, 5, 5, 5, 5, 3, 3, 8, 6, 6, 6,
    6, 6, 6, 6, 6, 6, 9, 7, 4, 4, 4, 4, 4, 9, 9, 8, 8, 10, 13, 5, 5, 5, 3, 17, 7, 7, 7, 7, 7, 8, 6,
    8, 13, 6, 6, 6, 6, 6, 6, 6, 6, 4, 4, 4, 9, 10, 8, 8, 8, 5, 5, 5, 5, 3, 7, 7, 7, 8, 8, 6, 6, 6,
    8, 8, 8, 9, 10, 8, 4, 8, 10, 9, 8, 8, 8, 9, 13, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 8, 9,
    9, 7, 7, 7, 10, 9, 9, 8, 9, 8, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 12, 6, 6, 6, 6,
    6, 6, 6, 6, 6, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 11, 8, 8, 9, 9, 10, 8, 9, 7, 7, 5, 5, 5, 5,
    5, 5, 3, 7, 8, 7, 6, 6, 8, 6, 6, 10, 4, 7, 8, 9, 12, 8, 7, 7, 5, 5, 5, 5, 5, 5, 3, 3, 7, 14, 7,
    9, 8, 8, 6, 6, 8, 12, 12, 6, 6, 7, 7, 10, 4, 4, 4, 4, 4, 9, 9, 14, 9, 13, 8, 7, 5, 5, 5, 6, 6,
    6, 7, 4, 8, 7, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 7, 7, 7, 8, 6, 6, 6, 6, 6, 6, 12, 6, 6, 6, 6, 4, 4,
    9, 9, 8, 8, 11, 7, 7, 7, 5, 5, 5, 3, 9, 8, 6, 6, 7, 4, 4, 4, 4, 4, 4, 8, 8, 11, 5, 5, 5, 7, 7,
    7, 9, 6, 6, 6, 6, 6, 6, 9, 8, 4, 4, 4, 4, 7, 12, 9, 8, 8, 8, 7, 10, 10, 5, 5, 5, 5, 5, 5, 5, 3,
    11, 14, 8, 7, 8, 8, 6, 6, 6, 6, 6, 8, 7, 6, 6, 6, 7, 6, 8, 9, 4, 4, 4, 7, 8, 9, 7, 9, 7, 7, 9,
    8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 11, 3, 9, 7, 7, 12, 14, 8, 6, 6, 12, 11, 8, 6, 6, 6, 6, 6, 6, 6,
    6, 6, 15, 7, 4, 4, 4, 16, 9, 9, 9, 8, 9, 9, 9, 9, 9, 8, 8, 8, 13, 11, 8, 5, 5, 5, 5, 3, 7, 6, 6,
    8, 8, 8, 6, 6, 7, 10, 7, 4, 4, 4, 4, 9, 7, 8, 7, 7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 3, 7, 7, 7, 9, 6, 6, 6, 6, 6, 8, 8, 7, 7, 9, 6, 6, 6, 7, 6, 6, 6, 6, 6, 15, 4, 4, 4, 4, 4, 8,
    8, 7, 8, 12, 9, 8, 8, 8, 8, 8, 9, 8, 8, 10, 8, 8, 8, 8, 16, 9, 10, 2, 5, 5, 5, 5, 5, 5, 5, 9, 7,
    6, 8, 9, 4, 4, 4, 4, 4, 7, 8, 8, 8, 9, 8, 11, 10, 5, 5, 5, 5, 3, 7, 8, 6, 6, 6, 6, 6, 8, 6, 6,
    6, 6, 4, 12, 10, 12, 7, 7, 7, 7, 7, 7, 7, 5, 5, 5, 5, 3, 3, 7, 7, 10, 8, 9, 7, 6, 10, 7, 6, 6,
    4, 4, 8, 9, 7, 9, 9, 9, 9, 8, 8, 8, 8, 10, 5, 5, 5, 5, 5, 5, 8, 7, 6, 6, 6, 10, 6, 7, 10, 7, 4,
    4, 4, 4, 4, 4, 4, 12, 9, 10, 7, 7, 10, 8, 10, 5, 12, 9, 6, 6, 6, 6, 6, 7, 6, 4, 4, 4, 10, 9, 9,
    8, 7, 7, 5, 5, 5, 5, 5, 5, 3, 3, 13, 7, 7, 9, 7, 7, 7, 8, 9, 9, 7, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6,
    6, 6, 6, 6, 7, 13, 9, 15, 15, 4, 4, 4, 4, 4, 10, 10, 9, 8, 9, 8, 8, 9, 7, 8, 7, 8, 5, 5, 7, 6,
    6, 6, 4, 4, 4, 7, 8, 11, 8, 5, 5, 5, 5, 5, 5, 5, 7, 6, 6, 6, 6, 6, 6, 9, 11, 10, 7, 4, 4, 4, 9,
    8, 8, 5, 5, 5, 5, 5, 9, 9, 6, 6, 6, 6, 6, 6, 6, 9, 9, 4, 4, 4, 4, 8, 8, 8, 9, 9, 8, 8, 8, 13, 2,
    4, 2, 7, 5, 5, 5, 5, 5, 5, 9, 9, 6, 6, 6, 6, 10, 8, 8, 8, 6, 6, 6, 4, 4, 9, 8, 10, 8, 9, 8, 8,
    8, 9, 8, 8, 5, 3, 3, 3, 11, 6, 6, 6, 7, 6, 6, 6, 4, 4, 9, 8, 5, 5, 5, 5, 5, 3, 11, 8, 6, 6, 6,
    6, 6, 9, 7, 4, 4, 14, 10, 9, 8, 12, 8, 8, 8, 11, 15, 8, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 11, 11, 11, 10, 10, 7, 7, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 3, 7, 11, 7, 7, 11, 11, 7, 8, 9, 10, 7, 7, 9, 9, 9,
    9, 7, 7, 10, 8, 13, 8, 8, 8, 8, 11, 10, 6, 6, 8, 10, 11, 14, 14, 6, 6, 6, 6, 6, 6, 9, 11, 7, 7,
    6, 8, 12, 11, 11, 6, 6, 10, 6, 6, 6, 6, 6, 10, 7, 7, 6, 6, 11, 6, 6, 6, 11, 8, 9, 7, 6, 10, 11,
    9, 10, 11, 7, 11, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 8, 6, 6, 8, 9, 10, 9, 6, 6, 6, 10, 6, 6, 6, 6, 11, 10, 11, 10, 9, 8, 7, 7, 7, 7, 11,
    14, 8, 10, 9, 9, 8, 8, 7, 11, 8, 8, 8, 11, 11, 10, 10, 9, 10, 8, 11, 10, 8, 11, 9, 12, 8, 10, 8,
    11, 8, 9, 9, 11, 11, 10, 11, 13, 8, 7, 8, 8, 9, 7, 8, 8, 8, 8, 7, 8, 2, 2, 2, 2, 2, 2, 2, 4, 4,
    2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 8, 6, 4, 4, 4,
    11, 7, 11, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5,
    5, 5, 5, 3, 3, 3, 3, 8, 7, 7, 8, 8, 4, 8, 7, 7, 7, 9, 7, 8, 9, 8, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 6, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3, 4, 5, 5, 3, 3, 8, 6, 8, 6,
    9, 4, 4, 10, 7, 3, 3, 3, 7, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 3, 2, 2, 2, 3, 3, 3, 3,
    3, 4, 10, 2, 3, 3, 3, 3, 3, 3, 3, 4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 3, 3, 3, 5, 2, 4, 2, 6, 2,
    2, 9, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 9, 8, 7, 9, 6, 6, 11, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6,
    7, 7, 11, 8, 8, 6, 5, 11, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2, 3, 3, 3, 3, 3, 3,
    6, 4, 4, 4, 4, 3, 3, 3, 3, 5, 7, 2, 3, 3, 3, 3, 3, 8, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 6, 4, 4, 4, 4, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 2, 2,
    3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 6, 3, 3, 8, 10, 3, 4, 4, 1, 1, 1, 1, 1, 1, 1, 8, 9, 10, 7,
    7, 1, 14, 18, 13, 18, 13, 10, 10, 16, 13, 18, 16, 13, 16, 18, 13, 22, 16, 16, 16, 14, 21, 16, 9,
    14, 16, 9, 9, 14, 10, 10, 14, 12, 14, 19, 12, 11, 18, 13, 17, 15, 15, 15, 15, 16, 14, 13, 19,
    18, 15, 19, 18, 12, 18, 12, 11, 20, 14, 15, 10, 17, 17, 16, 19, 20, 21, 15, 13, 16, 15, 15, 15,
    1, 1, 3, 8, 7, 7, 8, 8, 8, 1, 6, 1, 1, 6, 3, 3, 4, 7, 3, 3, 5, 5, 4, 4, 4, 4, 4, 2, 7, 7, 8, 12,
    3, 4, 5, 1, 3, 4, 4, 10, 4, 3, 3, 3, 8, 7, 7, 2, 2, 2, 2, 2, 2, 2, 2, 2, 12, 9, 20, 7, 5, 5, 5,
    9, 13, 5, 5, 5, 5, 5, 3, 3, 3, 3, 16, 5, 5, 5, 13, 7, 8, 8, 11, 8, 7, 9, 7, 11, 12, 9, 9, 8, 8,
    11, 10, 14, 7, 12, 10, 11, 13, 7, 9, 11, 17, 17, 14, 13, 7, 8, 7, 10, 10, 7, 16, 13, 7, 8, 17,
    12, 9, 8, 6, 7, 10, 6, 6, 12, 6, 8, 10, 8, 8, 8, 6, 8, 6, 14, 6, 6, 6, 13, 6, 10, 6, 6, 7, 14,
    8, 6, 6, 10, 11, 10, 9, 9, 7, 7, 6, 6, 6, 9, 9, 7, 9, 10, 9, 13, 12, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 6, 6, 6, 8, 8, 6, 8, 9, 10, 9, 7, 10, 10, 8, 7, 8, 7, 10, 12, 9, 8, 10, 15, 8, 7, 8, 8, 7, 7,
    15, 13, 7, 10, 9, 14, 18, 16, 7, 24, 7, 8, 10, 11, 16, 8, 14, 7, 9, 9, 9, 13, 19, 14, 15, 14,
    11, 7, 13, 9, 10, 7, 13, 9, 10, 11, 12, 8, 9, 2, 3, 5, 8, 7, 4, 4, 15, 10, 5, 3, 3, 3, 3, 3, 5,
    4, 4, 4, 2, 2, 2, 2, 2, 1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 2, 2, 2, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 4, 2, 12, 5, 3, 8, 10, 15, 6, 7, 2, 3, 2, 5, 5, 12, 2, 5, 5, 5, 5, 2, 2, 5, 5,
    12, 9, 5, 2, 2, 9, 5, 5, 12, 12, 5, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 9, 12, 5, 8, 8, 9, 5, 5, 5, 8, 19, 7, 16, 15, 14, 9, 9, 9, 9, 7, 11, 11, 11, 7,
    14, 10, 10, 5, 5, 5, 5, 5, 5, 5, 5, 5, 15, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 9, 9, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 14, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 15, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5,
    5, 5, 12, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 9, 12, 9, 9, 12, 12,
    12, 15, 7, 11, 7, 14, 11, 18, 13, 8, 18, 15, 18, 12, 14, 12, 8, 8, 8, 8, 9, 9, 9, 12, 7, 10, 10,
    8, 8, 12, 12, 12, 7, 12, 12, 9, 7, 7, 7, 7, 7, 8, 15, 12, 9, 10, 10, 7, 10, 10, 13, 11, 10, 9,
    22, 11, 9, 8, 8, 8, 8, 8, 13, 18, 13, 9, 15, 19, 9, 7, 7, 10, 7, 7, 7, 11, 8, 13, 17, 7, 7, 10,
    10, 10, 7, 20, 16, 7, 7, 7, 7, 7, 7, 11, 21, 12, 12, 13, 11, 14, 16, 8, 8, 13, 11, 7, 7, 13, 7,
    7, 14, 15, 15, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 13, 10, 18, 6, 6, 6, 6, 6, 6, 6, 6, 6, 11, 8, 8,
    12, 12, 11, 11, 8, 12, 9, 9, 9, 13, 13, 9, 9, 9, 9, 9, 9, 6, 10, 12, 6, 6, 6, 6, 17, 11, 7, 7,
    7, 7, 14, 14, 12, 6, 7, 7, 6, 6, 15, 10, 13, 10, 6, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6,
    6, 6, 6, 6, 6, 7, 13, 9, 9, 15, 13, 6, 12, 12, 6, 19, 11, 10, 7, 7, 16, 8, 19, 17, 9, 9, 9, 9,
    9, 6, 6, 6, 10, 8, 16, 8, 6, 6, 9, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 6, 7, 6, 6, 6, 6, 6, 6, 6,
    6, 6, 6, 6, 14, 6, 6, 6, 6, 20, 6, 9, 6, 14, 9, 9, 9, 6, 9, 8, 8, 12, 9, 8, 8, 8, 8, 7, 8, 12,
    7, 8, 8, 8, 6, 8, 6, 6, 6, 6, 6, 6, 6, 9, 8, 8, 6, 6, 13, 9, 12, 13, 12, 14, 13, 12, 11, 11, 6,
    8, 8, 8, 6, 13, 12, 11, 11, 12, 6, 11, 12, 11, 13, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    15, 6, 6, 6, 6, 6, 6, 6, 13, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 8, 8, 8, 8, 6, 18, 6, 12,
    13, 13, 13, 9, 10, 15, 9, 12, 6, 6, 6, 6, 6, 6, 6, 6, 9, 15, 10, 9, 10, 13, 9, 19, 8, 18, 17,
    10, 10, 8, 8, 6, 6, 6, 6, 6, 6, 10, 14, 8, 16, 16, 9, 8, 15, 8, 8, 10, 12, 14, 7, 7, 8, 8, 7, 7,
    7, 7, 8, 13, 13, 11, 9, 9, 9, 12, 10, 17, 8, 11, 9, 7, 7, 14, 8, 14, 14, 7, 7, 7, 7, 7, 7, 14,
    7, 7, 7, 7, 7, 10, 10, 8, 14, 7, 7, 7, 7, 8, 8, 8, 8, 8, 17, 9, 7, 15, 7, 8, 12, 7, 9, 14, 7, 7,
    7, 9, 13, 8, 14, 7, 16, 18, 13, 15, 14, 12, 13, 10, 15, 9, 7, 7, 7, 10, 13, 15, 15, 9, 9, 9, 9,
    19, 11, 7, 11, 11, 13, 8, 8, 8, 8, 7, 12, 19, 17, 9, 9, 13, 7, 7, 7, 9, 7, 7, 7, 12, 13, 15, 10,
    8, 8, 14, 15, 12, 13, 13, 8, 12, 14, 7, 11, 7, 14, 15, 13, 12, 8, 8, 8, 8, 11, 13, 15, 15, 8,
    13, 12, 8, 8, 8, 13, 10, 16, 14, 11, 8, 8, 12, 12, 9, 15, 15, 12, 12, 13, 8, 8, 9, 12, 13, 9, 8,
    8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 11, 12, 11, 7, 14, 7, 13, 13, 13, 12, 18, 16, 7, 12, 11, 10, 10,
    15, 9, 9, 9, 21, 7, 7, 7, 11, 16, 8, 8, 11, 11, 7, 7, 7, 7, 7, 19, 7, 7, 7, 7, 7, 7, 7, 7, 7,
    12, 8, 9, 12, 14, 11, 9, 9, 9, 22, 12, 3, 3, 4, 8, 8, 15, 4, 2, 2, 5, 5, 3, 3, 3, 3, 3, 3, 6, 6,
    4, 4, 4, 12, 7, 10, 2, 3, 3, 3, 3, 3, 3, 3, 6, 7, 3, 7, 5, 14, 4, 4, 4, 7, 10, 4, 1, 3, 3, 6, 2,
    4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 4, 2, 2, 5, 3, 4, 2, 2, 2, 2, 2, 2,
    2, 11, 5, 5, 5, 11, 5, 5, 3, 5, 5, 5, 5, 11, 14, 13, 9, 11, 9, 12, 8, 11, 11, 8, 11, 16, 9, 9,
    7, 10, 9, 12, 8, 15, 6, 6, 7, 6, 6, 13, 10, 8, 11, 8, 6, 6, 6, 12, 16, 6, 11, 7, 8, 9, 18, 6, 6,
    9, 4, 4, 6, 13, 6, 6, 6, 6, 8, 8, 9, 16, 7, 7, 14, 7, 8, 8, 8, 7, 7, 7, 7, 7, 7, 15, 13, 7, 10,
    7, 7, 10, 12, 16, 15, 7, 9, 9, 14, 11, 11, 10, 9, 10, 8, 12, 7, 8, 7, 7, 10, 12, 7, 12, 8, 7, 2,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 3, 3, 5, 5, 5, 10, 8, 7, 4, 4, 4, 4, 8, 7, 10, 9, 7, 9,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3, 3, 7, 4, 5, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 5, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 9, 8, 2, 2, 2, 8, 12,
    7, 7, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 8, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 7, 11, 9, 8, 8, 8, 7, 8, 9, 7,
    7, 9, 7, 7, 7, 10, 7, 7, 10, 9, 10, 6, 6, 6, 6, 6, 6, 15, 7, 8, 9, 9, 8, 6, 6, 10, 9, 6, 8, 13,
    9, 7, 6, 6, 6, 6, 6, 6, 12, 6, 6, 7, 6, 7, 6, 6, 6, 10, 10, 7, 6, 6, 6, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 6, 14, 6, 6, 7, 7, 9, 6, 6, 6, 6, 9, 9, 8, 9, 10, 9, 8, 9, 12, 7, 7, 7, 8,
    7, 10, 12, 11, 9, 10, 7, 7, 7, 9, 10, 10, 8, 12, 9, 7, 7, 9, 8, 8, 8, 10, 7, 7, 8, 9, 9, 7, 7,
    7, 8, 2, 4, 2, 4, 6, 3, 4, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 3, 3,
    3, 3, 3, 3, 3, 3, 5, 5, 8, 6, 4, 7, 3, 3, 3, 3, 3, 3, 3, 12, 3, 3, 3, 3, 3, 3, 4, 4, 2, 3, 5, 3,
    4, 7, 3, 3, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3, 3, 4, 3, 3, 6, 4, 3, 4, 2, 2, 2, 5, 3, 3, 3, 3, 3,
    5, 4, 4, 4, 4, 2, 7, 6, 8, 9, 2, 2, 2, 2, 3, 3, 3, 5, 7, 2, 3, 3, 8, 7, 7, 2, 2, 8, 5, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 8, 8, 7, 7, 6, 10, 6, 9, 7, 11, 4, 6, 8, 8, 7, 8, 4, 2, 5,
    5, 5, 5, 3, 3, 3, 11, 8, 9, 6, 6, 8, 7, 4, 4, 7, 6, 8, 7, 2, 2, 3, 3, 3, 3, 4, 3, 3, 3, 3, 3, 3,
    3, 3, 7, 2, 2, 5, 3, 3, 2, 3, 3, 3, 3, 3, 3, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 12, 5, 5, 3, 3, 3, 5, 10, 12, 6, 15, 4, 6, 6, 7, 14, 9, 3,
    3, 3, 3, 3, 8, 2, 2, 3, 5, 5, 5, 3, 3, 3, 3, 3, 3, 8, 8, 6, 8, 7, 5, 8, 4, 6, 11, 2, 2, 4, 7, 3,
    3, 2, 9, 8, 8, 5, 5, 5, 3, 3, 3, 5, 5, 5, 9, 7, 7, 6, 6, 10, 6, 8, 8, 6, 8, 9, 7, 4, 4, 4, 4, 4,
    7, 6, 6, 8, 7, 7, 10, 9, 9, 8, 11, 8, 7, 7, 3, 3, 3, 3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 7, 6, 2, 5,
    5, 11, 6, 7, 6, 4, 8, 9, 11, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2, 5, 3, 3, 3, 3, 3, 9, 9, 6, 4, 8,
    7, 7, 5, 9, 8, 6, 2, 6, 8, 7, 8, 5, 5, 5, 5, 5, 3, 3, 3, 16, 8, 7, 7, 7, 8, 7, 7, 7, 7, 9, 6, 9,
    6, 10, 7, 7, 7, 6, 10, 8, 9, 11, 11, 8, 4, 4, 10, 8, 8, 6, 9, 6, 11, 8, 8, 8, 15, 7, 8, 9, 5, 3,
    3, 3, 3, 3, 5, 2, 2, 3, 8, 9, 10, 7, 3, 2, 2, 2, 2, 2, 2, 3, 6, 4, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 4, 4, 2, 3, 3, 3, 3, 3, 3, 3, 11, 5, 3, 3, 3, 3, 3, 3, 3, 3, 6, 7, 4, 4, 2, 3, 3, 3, 3, 3,
    3, 3, 12, 7, 4, 12, 4, 6, 5, 4, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4,
    4, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 11, 10, 6, 4, 6, 10, 8, 3, 3, 3, 3, 3, 3, 3, 3, 5, 4, 4, 4,
    2, 2, 2, 2, 2, 2, 2, 2, 5, 3, 4, 4, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 10, 5, 5, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 7, 8, 8, 7,
    13, 12, 10, 10, 8, 8, 7, 7, 9, 12, 11, 6, 6, 8, 8, 9, 7, 7, 7, 10, 15, 10, 4, 4, 4, 4, 4, 11, 8,
    8, 9, 7, 9, 14, 14, 12, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 12, 5, 5, 11, 10, 7, 9, 3, 8, 7, 3,
    15, 13, 11, 4, 4, 2, 2, 2, 19, 7, 5, 5, 3, 3, 3, 3, 3, 3, 3, 5, 22, 18, 6, 14, 17, 4, 4, 19, 16,
    18, 2, 3, 3, 7, 2, 3, 2, 3, 3, 6, 4, 2, 3, 3, 2, 5, 3, 3, 3, 3, 3, 3, 3, 9, 9, 2, 3, 2, 2, 2, 3,
    3, 3, 5, 7, 14, 7, 7, 12, 9, 13, 6, 11, 6, 10, 9, 7, 7, 8, 12, 12, 8, 8, 8, 10, 7, 7, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 5, 10, 7, 8, 11, 8,
    12, 9, 4, 14, 7, 7, 9, 13, 2, 3, 3, 3, 3, 3, 3, 2, 3, 3, 3, 1, 2, 2, 3, 3, 3, 3, 3, 3, 5, 2, 2,
    5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 8, 4, 4, 4, 3, 2, 3, 3, 3, 3, 5, 2, 2, 2, 2, 2,
    2, 2, 5, 5, 5, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 12, 9, 8, 8, 9, 8, 6,
    17, 6, 6, 6, 8, 8, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 4, 4, 8, 8, 9, 9, 9, 7, 7, 7, 7, 7, 7, 7,
    9, 9, 9, 7, 8, 8, 8, 10, 7, 13, 10, 8, 9, 3, 3, 5, 3, 5, 3, 3, 3, 3, 3, 7, 7, 6, 6, 10, 13, 11,
    11, 8, 8, 9, 8, 9, 9, 10, 10, 10, 11, 10, 10, 13, 13, 16, 15, 11, 12, 9, 9, 10, 9, 11, 10, 9, 9,
    14, 7, 8, 3, 10, 7, 7, 3, 2, 2, 2, 5, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 6, 7, 2, 2, 3, 3, 3,
    3, 3, 3, 3, 3, 4, 11, 6, 6, 7, 4, 6, 2, 2, 3, 3, 3, 1, 3, 3, 3, 3, 3, 3, 6, 4, 4, 2, 2, 2, 3, 3,
    3, 3, 4, 4, 6, 6, 6, 6, 5, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 9, 11, 6, 10, 9, 12, 7, 7, 11, 14, 9, 7, 12, 3, 3, 7, 12, 11, 12, 7, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 9, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 11, 5, 5, 5, 5, 5, 5, 5, 5, 11, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 5, 5, 5, 5, 5, 5,
    5, 3, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3, 10, 3, 3, 3, 11, 3, 5, 9, 11, 8, 12, 14, 9, 7, 8,
    7, 7, 11, 11, 7, 7, 10, 9, 8, 10, 9, 7, 7, 7, 7, 7, 7, 8, 8, 7, 11, 8, 8, 8, 7, 7, 10, 8, 7, 13,
    12, 7, 17, 10, 8, 8, 11, 7, 11, 11, 14, 7, 11, 7, 8, 6, 9, 20, 8, 7, 9, 16, 7, 10, 6, 11, 10, 8,
    9, 7, 16, 11, 11, 9, 8, 9, 8, 8, 8, 11, 8, 15, 8, 8, 9, 7, 8, 8, 11, 10, 7, 5, 7, 10, 10, 15, 7,
    7, 7, 8, 7, 8, 8, 10, 11, 10, 10, 10, 11, 11, 7, 8, 6, 8, 8, 10, 6, 8, 6, 6, 7, 8, 6, 6, 6, 6,
    6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 16, 6, 15, 6, 7, 11, 11, 7, 9, 10, 11, 13, 10, 6, 16, 8, 10,
    12, 11, 6, 6, 6, 6, 6, 6, 6, 10, 6, 10, 7, 7, 7, 11, 7, 11, 6, 6, 6, 6, 6, 6, 17, 7, 7, 6, 6,
    12, 22, 6, 6, 6, 6, 6, 8, 6, 6, 6, 6, 7, 6, 6, 5, 6, 6, 8, 11, 6, 9, 14, 11, 9, 11, 7, 7, 8, 6,
    6, 6, 8, 10, 9, 6, 6, 6, 6, 9, 7, 6, 6, 6, 6, 6, 15, 6, 4, 4, 4, 6, 4, 17, 8, 11, 6, 6, 9, 6, 6,
    6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 6, 6, 6, 6, 10, 6, 10, 6, 6, 6, 6, 12, 8, 6, 6, 6, 6, 6, 6,
    6, 6, 6, 9, 6, 6, 6, 6, 18, 6, 6, 6, 8, 9, 10, 7, 8, 9, 10, 11, 7, 13, 6, 8, 8, 6, 6, 14, 7, 7,
    7, 7, 10, 7, 14, 9, 6, 6, 9, 15, 9, 7, 14, 6, 11, 14, 13, 7, 12, 8, 7, 7, 7, 7, 7, 12, 7, 10, 9,
    16, 6, 8, 6, 5, 17, 6, 8, 10, 4, 6, 4, 10, 15, 17, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 8, 4, 4, 11, 7, 4, 4, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 19, 17, 6, 10,
    11, 6, 6, 6, 6, 18, 6, 6, 11, 4, 4, 4, 5, 6, 6, 6, 9, 5, 6, 4, 6, 6, 4, 6, 6, 6, 6, 10, 6, 6, 4,
    6, 6, 10, 6, 10, 6, 6, 6, 6, 11, 6, 6, 10, 6, 6, 8, 6, 6, 6, 8, 6, 11, 4, 11, 9, 10, 9, 11, 4,
    8, 4, 11, 12, 7, 9, 8, 6, 7, 7, 8, 12, 12, 11, 13, 10, 11, 7, 7, 7, 9, 7, 11, 10, 7, 7, 7, 16,
    11, 10, 11, 17, 9, 9, 8, 8, 7, 7, 7, 9, 7, 7, 7, 14, 7, 13, 9, 11, 10, 14, 10, 10, 12, 11, 10,
    7, 10, 5, 14, 8, 8, 8, 9, 7, 8, 7, 7, 9, 8, 7, 8, 7, 7, 7, 7, 7, 7, 7, 11, 8, 10, 8, 7, 8, 14,
    11, 8, 9, 9, 9, 8, 24, 10, 10, 12, 7, 7, 15, 11, 8, 8, 12, 11, 8, 9, 9, 7, 8, 9, 10, 11, 10, 11,
    7, 12, 7, 7, 11, 9, 8, 14, 13, 12, 8, 11, 10, 8, 8, 7, 7, 14, 9, 10, 8, 9, 11, 7, 14, 8, 8, 13,
    8, 8, 12, 7, 10, 14, 14, 11, 9, 10, 9, 9, 7, 7, 11, 11, 13, 9, 13, 5, 5, 5, 7, 9, 5, 11, 12, 14,
    8, 7, 7, 11, 10, 9, 7, 8, 8, 7, 10, 11, 11, 5, 5, 7, 5, 5, 5, 7, 7, 15, 7, 7, 8, 7, 15, 12, 12,
    10, 7, 8, 7, 11, 7, 7, 7, 23, 11, 8, 8, 11, 10, 7, 8, 11, 7, 19, 7, 7, 6, 9, 9, 9, 11, 3, 4, 7,
    8, 6, 6, 4, 10, 8, 2, 2,
  ]),
  Ti = new Uint16Array([
    0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 8, 9,
    1, 0, 0, 0, 0, 0, 0, 0, 1, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 1, 1, 1, 1, 1, 18, 1, 1,
    1, 1, 1, 1, 8, 1, 8, 1, 8, 14, 1, 1, 1, 1, 8, 1, 8, 1, 1, 1, 1, 1, 15, 24, 1, 1, 1, 1, 1, 1, 1,
    21, 1, 1, 1, 1, 1, 1, 22, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 23, 1, 1, 1, 17, 19, 1, 1, 1, 16, 1, 1,
    1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 25, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 20, 1, 1, 8,
    8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 27, 28, 29, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 8, 8, 8, 8, 1, 36, 0, 0, 0, 1, 1, 1, 1, 39, 38, 1,
    1, 1, 1, 1, 37, 1, 1, 1, 1, 41, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    42, 0, 0, 0, 0, 43, 44, 0, 0, 0, 0, 8, 1, 1, 1, 8, 1, 1, 1, 47, 49, 49, 49, 47, 49, 47, 47, 48,
    49, 47, 49, 47, 47, 47, 47, 47, 47, 49, 47, 47, 48, 47, 47, 47, 47, 49, 50, 50, 48, 49, 47, 47,
    47, 47, 47, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 53, 55, 53, 53, 53, 55,
    53, 54, 53, 56, 53, 54, 54, 53, 53, 53, 54, 56, 54, 56, 53, 54, 54, 8, 58, 58, 57, 59, 54, 56,
    53, 53, 51, 52, 60, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 63, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 1, 70,
    71, 8, 1, 1, 69, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 8, 8, 80, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 85, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 83, 86, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 84, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 0, 0, 0, 0, 0, 1, 1, 8, 1, 1, 1, 1, 96, 1, 98, 1, 1, 1, 1, 1, 1, 1, 1, 101, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 104, 104, 1, 1, 8, 1, 107, 1, 1, 1, 1, 1, 1, 1, 105, 1, 106, 1,
    108, 1, 1, 1, 1, 1, 109, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1,
    1, 1, 1, 1, 117, 118, 1, 1, 1, 1, 1, 1, 120, 120, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 128, 129, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 129, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    129, 1, 1, 1, 1, 1, 1, 1, 1, 1, 133, 130, 132, 127, 1, 131, 1, 1, 121, 1, 1, 1, 1, 124, 1, 134,
    1, 1, 1, 1, 1, 1, 126, 1, 1, 115, 116, 1, 8, 135, 113, 119, 1, 1, 8, 1, 1, 1, 114, 122, 1, 8, 8,
    8, 125, 123, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 8, 8, 1, 1, 1, 1, 1, 8, 141, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 8, 143, 1, 1, 1, 1, 1, 1, 1, 1, 144, 145, 8, 8, 142, 140, 49, 49, 147, 53, 53,
    146, 149, 148, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 152, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 150, 0, 0, 0, 0, 1, 0, 151, 139, 1, 0, 1, 1, 8,
    8, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 155, 154, 23, 1, 1, 8, 8, 1, 23, 8, 8, 1, 1, 1, 1, 1,
    141, 1, 1, 159, 1, 1, 1, 1, 160, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
    8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 1, 143, 1, 1, 159, 1, 1, 1, 1, 160, 1, 1, 1, 141, 1, 1, 1, 159,
    1, 164, 1, 1, 1, 160, 1, 1, 141, 1, 1, 1, 164, 1, 1, 1, 1, 1, 141, 1, 1, 1, 1, 1, 1, 1, 1, 141,
    1, 1, 164, 1, 1, 164, 1, 1, 1, 1, 1, 1, 1, 170, 1, 1, 1, 159, 1, 1, 164, 1, 1, 1, 160, 1, 1,
    170, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 143, 1, 1, 159, 1, 164, 1, 1, 1, 160, 1, 1, 141, 1, 1, 159,
    1, 164, 1, 1, 1, 160, 1, 1, 141, 1, 1, 1, 1, 159, 1, 164, 1, 1, 1, 160, 1, 1, 1, 141, 1, 1, 159,
    1, 1, 1, 1, 176, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
    8, 8, 8, 8, 8, 8, 8, 8, 1, 179, 1, 1, 170, 1, 1, 1, 1, 1, 159, 1, 1, 164, 1, 1, 1, 160, 1, 1,
    170, 1, 1, 1, 1, 1, 159, 1, 1, 164, 1, 1, 1, 160, 1, 1, 170, 1, 1, 1, 1, 1, 164, 1, 1, 1, 1,
    174, 166, 166, 8, 1, 8, 178, 1, 1, 1, 1, 1, 167, 167, 167, 161, 1, 1, 1, 165, 167, 171, 177, 1,
    1, 1, 1, 165, 165, 1, 1, 163, 161, 174, 165, 169, 182, 173, 182, 1, 1, 180, 1, 173, 162, 165, 1,
    1, 1, 1, 165, 1, 168, 1, 1, 1, 8, 1, 183, 1, 172, 1, 1, 1, 172, 171, 175, 181, 163, 174, 1, 1,
    1, 1, 1, 1, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185, 185,
    185, 185, 186, 185, 185, 186, 185, 185, 185, 185, 187, 187, 185, 185, 186, 185, 186, 185, 185,
    8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 189, 8, 1, 1, 8, 1, 8, 8, 8, 8, 1, 8,
    8, 8, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 203, 1, 205, 206, 204, 203, 203, 1, 1,
    209, 1, 210, 208, 1, 8, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    221, 203, 203, 203, 203, 221, 1, 1, 1, 1, 224, 225, 223, 1, 1, 1, 1, 1, 1, 227, 227, 1, 1, 1,
    227, 227, 229, 230, 228, 1, 232, 1, 1, 1, 1, 8, 238, 239, 240, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 207, 211, 1, 1, 1, 1,
    158, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 235, 1, 1, 1, 9, 1, 1, 1, 1, 246, 1, 1, 243, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 194,
    218, 1, 1, 1, 214, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 201, 1, 1, 1, 1, 1, 1,
    1, 219, 1, 1, 1, 1, 234, 1, 1, 1, 1, 184, 1, 222, 1, 217, 1, 1, 1, 220, 1, 1, 1, 8, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 199, 1, 8, 1, 1, 1, 8, 1, 1, 1, 1, 202, 1, 1, 1, 216, 1, 8, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 248, 1, 1, 1, 1, 1, 192, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 233, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 191, 193, 1, 1, 1, 196, 8, 1, 1,
    1, 1, 1, 1, 1, 237, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 195, 1, 1, 1, 1, 1, 1, 1, 242, 1, 1, 1, 200,
    1, 1, 1, 215, 1, 193, 1, 231, 212, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 219, 1, 1, 1, 1, 198, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 188, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 213, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 244, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 245, 1, 1, 193, 1, 1, 1, 1, 197, 1,
    1, 1, 213, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1,
    1, 236, 1, 1, 1, 190, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 226, 1, 1, 1, 8, 8, 1, 1, 1, 1, 1, 1, 1,
    247, 1, 1, 241, 1, 1, 8, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 258, 0, 0, 0, 0, 0, 259, 0, 0, 0, 0, 0, 0, 1, 8, 1, 1, 1, 263, 1, 1, 1, 0, 264, 261, 262,
    1, 1, 1, 1, 1, 1, 269, 1, 271, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 267, 1, 1, 1, 1, 1, 273, 1,
    1, 8, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 272, 1, 1, 1, 8, 1, 1, 1, 1, 268, 1,
    1, 1, 266, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 270, 1, 1, 1, 8, 8, 8, 8,
    8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 1, 8, 1, 1, 1, 1, 8, 1, 1, 279, 1, 1, 14, 1,
    1, 1, 8, 8, 276, 277, 1, 1, 1, 1, 278, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 281, 1, 1, 8, 17, 1, 1, 1,
    1, 1, 1, 282, 1, 1, 1, 280, 8, 8, 1, 1, 1, 1, 1, 1, 1, 282, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 291, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 295, 295, 1, 0, 0, 0, 0, 0, 1, 8, 0, 0, 0, 0, 0, 0, 0, 0, 185,
    1, 300, 301, 1, 8, 1, 1, 1, 1, 8, 303, 1, 1, 302, 1, 1, 305, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1,
    310, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 8, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1,
    0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 8, 0, 323, 0, 0, 324, 1, 1, 1, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 340, 1, 1, 1, 1, 1, 1, 0, 0, 63, 0, 0, 1, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,
    1, 0, 1, 1, 1, 0, 348, 0, 0, 0, 0, 0, 0, 0, 0, 0, 350, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 0, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 366, 366, 367, 366, 0,
    1, 213, 1, 1, 14, 362, 1, 360, 0, 0, 0, 0, 0, 0, 0, 363, 1, 1, 368, 1, 1, 243, 1, 1, 1, 1, 361,
    1, 1, 358, 1, 364, 1, 356, 1, 365, 1, 357, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 8, 359, 359, 1,
    1, 1, 9, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 355, 1, 0, 0,
    0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 371, 0, 0, 0, 1, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 305, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 411,
    411, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1,
    1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 403, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 379, 390, 1, 1, 378, 413, 1, 384, 1, 1, 376, 408, 1, 1,
    394, 375, 380, 1, 1, 1, 387, 418, 396, 1, 1, 1, 1, 1, 1, 397, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 406, 410, 0, 0, 86, 1, 1,
    0, 404, 381, 417, 382, 385, 392, 1, 407, 0, 1, 0, 86, 401, 399, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0,
    420, 1, 1, 391, 1, 86, 1, 0, 1, 1, 1, 423, 1, 0, 0, 86, 398, 0, 1, 377, 1, 1, 1, 0, 1, 1, 400,
    1, 0, 1, 1, 1, 0, 1, 425, 388, 1, 1, 0, 1, 0, 0, 416, 0, 1, 1, 1, 86, 409, 1, 1, 405, 402, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 383, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 415, 0, 86, 1, 1, 1, 1, 0, 1,
    1, 1, 1, 1, 1, 0, 0, 1, 1, 419, 1, 1, 1, 0, 0, 422, 0, 0, 0, 1, 395, 1, 0, 86, 421, 1, 0, 0, 0,
    0, 424, 1, 1, 0, 0, 1, 0, 1, 0, 393, 0, 389, 0, 1, 1, 1, 0, 1, 1, 0, 412, 386, 414, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 433, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0,
    0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1,
    0, 0, 0, 0, 0, 8, 1, 1, 1, 8, 441, 441, 1, 1, 1, 8, 8, 1, 441, 1, 1, 8, 1, 1, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 453, 1, 1, 0, 1, 1, 1, 1, 243, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0,
    0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 471,
    471, 1, 1, 0, 0, 356, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 484, 1, 483, 1, 1, 1, 1, 1, 1, 1, 1, 1, 488, 1, 8, 8, 1, 1, 1, 1, 1,
    8, 1, 1, 1, 1, 496, 1, 1, 1, 498, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 495, 1, 490, 1, 1, 1, 1, 477, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 491, 8, 1, 1, 1, 1, 497, 1, 1, 1, 492, 486, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 356, 1, 474, 1, 1, 8, 494, 1, 1, 356, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 479, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 497, 1, 1, 1, 1, 356, 1, 493, 1, 1, 1, 487, 481, 1, 1, 1, 1, 1,
    482, 1, 499, 485, 1, 1, 1, 1, 1, 480, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 475, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 489, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 478, 1, 1, 1, 1, 1,
    476, 1, 258, 500, 1, 1, 1, 1, 1, 8, 1, 1, 1, 1, 8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1,
    1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 506, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 1, 1, 1, 8, 1, 71, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 510, 0, 510, 510, 510, 510, 510, 510, 510, 0, 510, 510, 510, 510, 510, 1,
    510, 510, 510, 0, 510, 510, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 515, 514, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 519, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 512, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 513, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 521, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 518, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 511, 0, 0, 522, 517, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 516, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 510, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 511, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 510, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 520, 0,
    1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 1, 8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 532, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 237, 237, 1, 536, 1, 1, 1, 535, 1, 1, 1, 1, 1, 531, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 533, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 537, 1, 1, 534, 1, 1, 1, 1, 1, 1, 1,
    1, 411, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 538, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0,
    0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 549, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
    0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0,
    0, 0, 1, 0, 1, 0, 0, 1, 1, 8, 1, 552, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 557, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
    0, 0, 0, 8, 8, 1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0, 1,
    0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 63, 1, 1, 8, 8, 8, 8,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 572, 1, 1, 1, 1, 1, 1, 1, 573, 1, 1, 1, 1, 1,
    1, 1, 571, 1, 1, 1, 8, 1, 1, 575, 277, 1, 1, 1, 8, 8, 1, 1, 8, 1, 8, 1, 1, 1, 1, 1, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 579, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0,
    0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 585, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 139, 1, 1, 8, 590, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 114, 1, 1, 1, 8, 1, 1, 1, 1, 8, 1, 1, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 1, 1, 595, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 151, 1, 1, 1, 266, 1, 1, 8, 34, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1,
    620, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1,
    0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0,
    0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 258, 1,
    367, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 625, 1, 1, 1, 1, 0, 627, 0, 86, 0, 626, 0, 1, 1, 1, 0, 1,
    1, 1, 1, 1, 1, 8, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 634, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    629, 629, 0, 633, 631, 629, 629, 629, 629, 629, 635, 629, 629, 639, 629, 629, 629, 629, 629,
    629, 629, 629, 629, 629, 636, 633, 629, 629, 633, 629, 629, 629, 629, 629, 629, 629, 629, 629,
    629, 629, 629, 629, 631, 629, 629, 629, 629, 629, 637, 629, 629, 629, 629, 629, 629, 0, 0, 0, 1,
    638, 1, 1, 1, 632, 1, 1, 1, 1, 1, 630, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 8, 643,
    0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 652, 0, 0, 0, 0,
    0, 1, 8, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1,
    1, 1, 1, 1, 1, 1, 1, 1, 1, 8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 8, 1, 1, 8, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 103, 68, 320, 346, 452, 581, 0, 4, 72, 274, 293, 322, 347, 373, 427, 454, 0, 543,
    565, 582, 645, 11, 0, 64, 95, 438, 450, 470, 623, 0, 541, 564, 578, 662, 0, 34, 6, 0, 505, 544,
    650, 608, 74, 0, 7, 325, 294, 428, 507, 457, 584, 86, 646, 0, 624, 349, 459, 509, 11, 112, 328,
    550, 6, 34, 0, 351, 86, 430, 86, 527, 12, 6, 138, 287, 313, 0, 663, 554, 0, 611, 0, 67, 6, 6,
    290, 102, 2, 473, 439, 451, 644, 0, 6, 0, 6, 326, 110, 6, 609, 545, 586, 0, 508, 429, 311, 327,
    10, 75, 111, 647, 589, 431, 352, 339, 460, 153, 78, 330, 593, 555, 649, 612, 374, 369, 523, 6,
    79, 156, 13, 314, 288, 568, 594, 613, 560, 598, 618, 661, 40, 6, 299, 334, 372, 344, 256, 34,
    574, 601, 256, 45, 254, 304, 335, 345, 447, 464, 525, 312, 0, 77, 610, 0, 444, 458, 338, 86,
    286, 86, 0, 628, 592, 548, 332, 462, 86, 432, 426, 0, 0, 0, 11, 603, 619, 255, 0, 465, 448, 577,
    562, 621, 665, 92, 256, 46, 336, 436, 466, 617, 0, 556, 333, 315, 86, 253, 87, 31, 429, 34, 6,
    434, 370, 343, 654, 640, 570, 597, 559, 0, 297, 88, 34, 446, 463, 0, 34, 467, 0, 257, 641, 563,
    11, 449, 468, 256, 287, 93, 260, 642, 622, 605, 526, 469, 437, 289, 265, 94, 62, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 670, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 455, 0, 0, 0, 0, 0, 0, 0, 0, 89, 653,
    136, 0, 0, 551, 596, 0, 0, 0, 0, 0, 0, 0, 30, 0, 599, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 455, 0, 0, 0, 0, 547, 0, 296, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 285, 0, 0, 0, 0, 0, 0, 0, 667, 0, 0, 0,
    0, 0, 666, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 435, 0, 0, 0, 528, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 73, 0, 0, 0, 0, 0, 0, 539, 0, 0, 0, 0, 0, 0, 445, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 249, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 561, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    540, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 308, 321, 0, 0, 0, 0, 0, 576, 317, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 558, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 501, 0, 0, 0, 354, 0, 0, 0, 0, 81,
    0, 292, 0, 0, 0, 0, 0, 0, 26, 0, 0, 0, 0, 616, 0, 0, 0, 0, 648, 567, 0, 0, 0, 0, 283, 0, 0, 0,
    0, 0, 0, 503, 0, 0, 524, 0, 0, 0, 0, 0, 65, 0, 0, 0, 306, 61, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 82,
    0, 0, 0, 0, 0, 0, 0, 285, 0, 0, 0, 0, 0, 319, 660, 0, 76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 669, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 157, 0, 318, 0, 0, 0, 0, 0, 0, 615, 0, 0, 0, 0, 0, 0,
    569, 0, 0, 0, 0, 0, 0, 0, 0, 0, 614, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 66, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 251, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 91, 0, 546, 0, 0, 0, 0, 0, 602, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 91, 90, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 530, 0, 529, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 298, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 502,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 329, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 583, 0, 0, 0, 0, 0, 0, 0, 0, 337, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 73, 275, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    91, 0, 656, 0, 0, 600, 0, 0, 0, 0, 0, 0, 0, 0, 0, 284, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 659, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 566, 0, 0, 0, 91, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 316, 0, 542, 0, 664, 0, 0, 472,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 443, 0, 0, 0, 591, 0, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 35,
    0, 0, 0, 0, 0, 0, 33, 99, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 331, 0, 0, 0, 252, 0, 0, 0, 0, 0,
    0, 606, 0, 0, 0, 0, 137, 0, 0, 0, 0, 0, 607, 0, 0, 0, 0, 0, 0, 0, 455, 461, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 440, 0, 353, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 309, 0, 0, 341, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 580, 0, 0, 0, 456, 0, 0, 442, 0, 0, 0, 0, 0, 0, 651, 0, 0, 0, 587, 0, 0,
    97, 0, 588, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 553, 504, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 32, 0, 0, 32,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 307, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 455, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 658, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 657, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 668, 0, 0, 0, 0, 0, 604, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 342, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 655, 0, 0, 250, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 673, 673, 673, 673, 673, 673, 673, 672, 674,
  ]),
  Ei = `orgmilcomschnetedugovdrrformsfeedbackofficialaccoorgmilschnetgovmagazinemediaunioncargopilotgroupcaarespressworksaerodromeworkinggroupair-traffic-controlaircraftaccident-preventioneducatormarketplaceambulanceinsurancecateringairportrepbodyenginesoftwaremodellingair-surveillanceconsultingchartertrainermaintenanceservicesdesignflightskydivingfreightassociationstudentgroundhandlingdgcafuelclubtaxicrewshowballooningexpresstraderbrokerauthoragentsairtrafficjournalistsafetyconsultantmicrolightaccident-investigationparachutingequipmentproductionfederationrecreationscientistnavigationengineertradingglidingleasingresearchpassenger-associationentertainmentparaglidinghangglidingaerobaticrotorcraftemergencycertificationgovernmentaeroclubexchangelogisticschampionshiphomebuiltcouncilconferencecontrolairlinecivilaviationjournalorgcomnetedugovcoorgcomnomnetobj*appsofforgcomnetuwukiloappsrelumesiteairoappdevsframerorgmilcomnetedugovcoradio2naorgcomnetcommuneedogpbcoitgvorgedugovspreviewfrontendrelayononstagingauthcloudsandboxupid*mtls*privatelinktypedreamdeveloperbravemochawindsurfaivenmirenupsunwnextbegetngrokclerkwale2bwebcsbrunsoftrputercrbtsflutterflowcloudzyrospawnbasesliplanemodelencelambforgeshiptodaymagicpatternsnetlifyhostneyondigitaloceanrailwayhostedclaudepymaiahasurabotdashretoolvercelgithubluyanigadgetreplitcloudflaretelebitedgecomputeevervaultexponyatnoopstrwencrpplxzeaburwasmerframerzeropsaiwebinfrarocketpreviewmythexconvexmedusajsspritesagilevibesonherculeseasypanelstreamlitglideossnowflakefastedgemesserliloginlinehackclubcodepennorthflankbase44corespeedstaticrunngrok-freeblacktopsclerkstagelovableon-fleek*us-west-3ap-south-2us-central-2us-central-1eu-central-1ap-south-1us-west-2us-east-2eu-north-1ap-north-1us-west-1us-east-1*rcloudintsegorgmilcomgobbetnetintedugovturmusicasenasamutualcoopv6dnsip6uriurnin-addre164homeirisgovdixdaemoncloudnssthwien*inexexkunden4accogvormymyspreadshop4lima2ixortsinfofuturecmsfuturehosting12hpprivfuturemailinglima-cityfunkfeuer123webseitednshomemelmyspreadshopcloudletswasantqldvicactnswtascatholicwasaqldvictasidwasantozqldorgcomvicasnactnetedugovnswtasconfcomairflowlambda-urltransfer-webapptransfer-webappairflowtransfer-webapptransfer-webapp-fipstransfer-webappeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1privatenotebookstudiolabelingnotebookstudionotebooknotebook-fipslabelingnotebookstudionotebook-fipsnotebookstudio-fipsnotebook-fipsnotebookstudionotebook-fipsnotebookstudioeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2experimentsus-gov-west-1us-gov-east-1ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1onrepostsagemakercopporgmilcompronetintedugovbiznameinfoshoprsorgmilcomnetedugovbrendlyresolvenzauscotvstoreorgcomnetedugovbizinfoidacaicoittvorgmilcomschnetedugovinfocloudezproxysiteacmymyspreadshopkuleuvenwebhostingtransurl123websitecloudnsinterhostsolutionsddns5476103298edgfacbmlonihkjutwvqpsryxzbarsycoororgcomedumyftpno-iporxcloud-ipfor-somemmafanfor-morewebhopselfipjozidyndnscloudnsdscloudfor-thefor-betteractivetrailcoeconorestooteorgcomeconeteduassurmoneyafricaarchitectesrestaurantloisirstourismavocatsinfoagrounivcoorgcomnetedugoviatvdeportesaludtksatorgmilcomwebgobnetinteducienciaboliviarevistacooperativaempresanombreindustriamusicapatriamedicinademocraciapoliticapuebloindigenaplurinacionalarteblogwikiinfoagrotransportenoticiasprofesionalacademiaeconomiaecologiamovimientotecnologianaturalpagesappsgroksailsimplesitecepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesmscepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesms*biaamfmtcmptvfeirasampajampanatalbelemananiradiog12medindfndbmdtrdthepoaggfjdfdefinfenflegsegongengcngorgzlgslglogppgmillelqslcimcomnomadmjabimbbibbsbabcrectecsjcetcpscpvhudieticriapipsiecnbiorioecogeoteoodoproatoartfstmatvetdetbetnetcntnotfotgrueduajuespappreptmpemparqsrvadvdevgovntrturagrjorfarjusmusdesvixxyzcozfozslzbhzmaringasantamariacampinagrandegoianiasorocabafloripasaobernardocuritibaboavistarecifeaparecidasaogoncasalvadorcuiabamorenamacapalondrinacontagemsocialfortalmaceioleilaoosascoriobranconiteroi9guacutcheblogflogvlogwikitaxicoopmanauspalmascaxiasjoinvillebaruericampinassantoandreribeiraoriopretoweorgcomnetedugovv0windsurfshiptodaycloudsitecomeaccoagricorgnetgovshopofmilcomgovmediatechzacoorgcomnetedugsjgovmydnspenfnlabnbmbgcbcqconcontnuyksknsmyspreadshopno-ipawdevboxbarsyonidatemfuinabusavinstanceseceuguukussryzespawnpvfloccsxcloud-ipmyphotosfantasyleaguetwmailcleverappsscrappingccwucloudnsftpaccessgame-serverccgovobjectsrmalpgcust*svcalp1aeappenginermalpgmyspreadshop4lima2ixsquare7cloudscale123websitefirenet12hpflowgotdnslinkyard-cloudcloudnslima-citydnskingobjectstorageedaccogooruskzorgcomnetinteduxyzaéroportxn--aroport-byaassogouvcomilgobgovcloudnses-1eu-west-1us-east-1euvipit1eurarubait1s3lbwebsites3websiteru-spbru-mskelasticcsrunstnukukcaukusnl-ams-1fr-par-1fr-par-2functionsnodess3ddlwhmrdbfnck8sifrs3-websitecockpitscblmgdbdtwhkafkpubprivs3ddlwhmrdbk8sifrs3-websitecockpitscblmgdbdtwhkafks3ddlrdbk8sifrs3-websitecockpitscblmgdbdtwhkafkk8sscalebookpl-wawfr-parnl-amsbaremetalsmartlabelinginstancesdechk2kuleuvenlaravelvoorloperurownoxazapscwhstgrvaporonline-serverobservablehqelementorantagonistreclaimhostneyjoteluluencowayjelasticmatlabmagentositetrendhostingaxarnetjenv-arubajelejotehostravendbemergenttrafficplexconvexkeliwebserveboltbegetcdnstaticson-rancherprimetelonstackitunison-servicesdnshomeinfusion-ailinkyardbarsyjelecloudnscocomnetgovmycn-northwest-1cn-north-1s3s3-accesspoints3-websites3s3-accesspointrdsdualstacks3-deprecatedemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspoints3s3-accesspointrdsdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicn-northwest-1cn-north-1cn-northwest-1ebcomputeelbcn-north-1airflowcn-northwest-1cn-north-1oncn-northwest-1cn-north-1amazonawssagemakeramazonwebservicesdirectasgdsdhehahljlnmhbacscahqhshhihnlnynsnmofjbjzjxjtjhkcqtwgsjssxnxjxgxxzgz網絡网络公司orgmilcomnetedugovxn--55qx5dcanva-appsxn--io0a7iquickconnectcanvasitekhsjxn--od0algcanva-codemyqnapcloudsrvrlessclustersrealtimestorageleadpagescarrdcrdorgmilcomnomnetedugovhidnssupabaserdpareplmypiumsoxmitotaplpagesfirewalledreplitowodevwebview-assetsvfswebview-assetss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9consent-portals3s3-accesspointdualstackanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstacks3-deprecateds3-websitebedrock-agentcores3-object-lambdaexecute-apibedrock-agentcores3s3-accesspoints3-websites3-accesspoint-fipss3-fipss3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9vfss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1us-northeast-1ap-southeast-1me-south-1af-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1mrapaccesspoints3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3eu-west-3ap-south-2eu-south-2computes3-ap-northeast-2elbrdss3-ap-east-1s3-sa-east-1s3-us-gov-west-1s3-eu-central-1s3-ca-central-1eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3s3-website-us-west-2s3-website-eu-west-1s3-external-1eu-central-1me-central-1ca-central-1il-central-1s3-us-west-1s3-eu-west-1s3-website-sa-east-1s3-website-ap-southeast-2ap-northeast-1ap-southeast-1s3-us-west-2s3-eu-west-2me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2s3-website-ap-southeast-1s3-1s3-globals3-ap-northeast-3eu-north-1airflowap-southeast-2s3-us-gov-east-1s3-fips-us-gov-east-1s3-me-south-1s3-ap-south-1ap-northeast-2s3-website-us-west-1ap-southeast-5s3-eu-north-1s3-ap-southeast-1s3-website-us-gov-west-1compute-1s3-eu-west-3us-gov-west-1s3-website-ap-northeast-1us-gov-east-1s3-fips-us-gov-west-1s3-website-us-east-1s3-ap-southeast-2ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3-us-east-2s3-ap-northeast-1authauthauth-fipsauth-fipseu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1eu-west-3eu-south-2ap-southeast-3eu-central-1ca-central-1ap-northeast-1ap-southeast-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5eu-west-1us-east-1ap-east-1sa-east-1csrsites*sharedframeservicesbuilderstg-builderdev-builder*ociocpocsazuregcpawsdemoinstanceeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1previeweu-4us-4us-1eu-1us-2eu-2us-3eu-3s3-websitekrkrobjectprivateobjectkrkrskrkrsobjectkrprivateobjectkr-privatecomputepaasrag-cloudrag-cloud-chjcloudjcloud-ver-jpcdemonodebalancermembersipeuxvsoncillaocelotonzayalilynxsphinxfentigercustomercaracalsgkrobjectstoragedesgkrusobjectkrkr-naverkr-naver-devkrprivatewebsiteobjectkr-naverkr-privatekr-naver-devjpjpkrjp4jp5s3-website-jpjpkrjp4jp5objectprivateobjecto365cloudstaticxendevapp001testcode-builder-stgplatformmediasiteprojedrydpagesstagingjsx0desazacncoitrueu4uhkukgrbrushatenadiarymyspreadshopfrom-flfrom-wvwebspace-hosttheworkpchatenablogcursorusercontentservesarcasmapplinzisakuratanwixsitefin-ncloudstoragegov-ncloudstorageappchizigiizeis-into-carsdnsiskinkyadobeaemcloudis-a-therapistpgfogmyvncdojinis-an-actress1kappfldrvkozowqa2jpnmexprgmrfirewall-gatewaydynnscafjsfbsbxooguyfrom-gawoltlab-demois-a-anarchistwiardwebteaches-yogadattowebtb-hostinglive-websiteservegamegotpantheonfrom-nhsubsc-payfrom-ohvipsinaappfrom-cadyndns-officeztna-dingtalkhomelinuxfrom-mahercules-appservebbsstreakusercontentfrom-okfrom-wyfastly-terrariumis-a-llamaqualyhqportalserveexchangeon-vaporvivenushopciscofreakgrayjayleaguesmetaaiusercontentfrom-iais-a-libertariansaves-the-whalestaveusercontentyolasiteoperaunitepoint2thisis-a-catererclaudeusercontentlinodeusercontentfrom-vagithubusercontentsells-for-lesshosteurcanva-appsplaystation-cloudddnsfreefrom-pafrom-prfrom-waddnskingoutsystemscloudhotelwithflightmydattois-a-nascarfanmydbserverminiserverdamnserverservehumouris-a-playerfrom-nvfrom-nmemergentagentgentappsamplifyappfrom-kyis-an-accountantnfshostserveircfrom-akpythonanywherestackhero-networkpostman-echolikescandydyndns-mailobservableusercontentserveftpfreeboxosfrom-utcdn77-storageamazonawsneat-urlnclouddyndns-serverlinodeis-a-teacherfrom-vtgleezemythic-beastsus1-pleniteu1-plenitla1-plenitpaywhirlservecounterstrikejdevcloudhealth-carereformis-into-animegoogleapisis-a-painterafricaisa-hockeynutatmetais-an-actora2hostedis-a-democratdatadetectest-le-patrondigitaloceanspacesonhomemadeis-a-designeris-a-hunterlinodeobjectstemp-dnsissmarterthanyoufrom-arsimplesiteevennodetownnews-stagingis-a-liberalgooglecodejelasticservemp3qualyhqpartnerdyndns-free1cooldnsest-a-la-masiondrayddnsdynuddnsfrom-orfrom-miis-a-bloggerfrom-himydobisscanvacodeis-an-engineerest-a-la-maisonupsunappfreshasitedevinappswafflecellmyasustorwpenginepoweredfrom-ctservep2psame-appmyshopblocksthingdustdataaspirethemeslikes-piediscordsezis-with-thebandlpusercontentis-leetshopitsite3utilitiesis-a-personaltrainersinaappladeskis-a-cheflogoipselfipbase44-sandboxnospamproxyalibabacloudcsmesswithdnsphronusercontentauthgearappsiamallamawithgooglelutrausercontentmochausercontentframercanvasmytabitdyndns-homew-credentialless-staticblitzcpserverdiscordsaysis-a-nurseappspotatlassian-isolated-3premotewdfrom-mtwixstudiocode0emm180rmyactivedirectoryawsappsmytuleapdnsabrpolyspaceqbuserrenderbuiltwithdarkboutirgotdnsabrdnsdopaascanva-hosted-embedawsglobalacceleratorhomesecuritypcmyiphostditchyouripclever-clouddyndns-ipon-aptibleis-a-musicianhosted-by-filessecuritytacticsappspaceusercontenthomeunixstrapiappsame-previewcf-ipfsmycloudnaselasticbeanstalkis-certifieddontexistkasserverik-serverdrive-platformatlassian-3pfirebaseappncpstorageherokuappawsapprunnerbarsycenteris-a-cubicle-slaveservehttpmyshopifyis-a-guruquicksytessiiitesorsitesmagicpatternsappis-a-cpameteorappfrom-wiis-a-rockstarbumbleshrimpdattolocaldatabricksappsreadthedocs-hostedfrom-rifamilydsdyndns-picsmyoxypagesplesknsbplaceddnsaliasdynaliasdyndns-remotedoomdnsip-ddnsblogdnsis-a-doctorroutingthecloudamazoncognitobarsyonlinedsmynasddnsgurucloudflare-ipfsdeus-canvasfrom-idsmushcdnpagespeedmobilizergcorecdndyndns-at-homeunusualpersonhosted-by-previderis-a-republicandyn-o-saurstreamlitappworkisboringonthewificprapidqualifioappis-uberleetis-slickgetmyipwpdevcloudtypeformdyndns-at-workgentlentapismynascloudw-corp-staticblitzfrom-ingeekgalaxyservebeerfrom-mdonrenderspace-to-rentaivencloudappspacehostedwafaicloudcodespotblogspotatlassian-3p-us-gov-modfrom-ndfrom-msis-a-techieis-a-studentcustomer-ociis-a-photographerdurumisfrom-ksmassivegriddyndns-wikiis-an-entertaineris-a-hard-workermysecuritycameraprairielearn-user-contentfrom-mnrackmazedyndns-blogis-a-bulls-fanwritesthisblogfreemyipsimple-urlfrom-sdninjaneer-sitesreservdauthgear-stagingest-mon-blogueuris-into-gamesrice-labsxtooldevicesakurawebis-an-anarchistoraclecloudappsdyndns-worksells-for-urhcloudfrom-dcfastvps-serverwpmucdnis-a-geekscrysecfrom-txis-into-cartoonsmodelscapetrycloudflarelocaltonetstreak-linkbalena-devicesfrom-njforgeblocksfreebox-oswebadorsitefrom-ncdoesntexisthobby-sitestreaklinkshomesecuritymacshipstaticownprovidertuleap-partnersdattorelaywphostedmailservequakeis-a-socialistservehalflifepivohostingdynuhostingquipelementsw-staticblitzdyndns-webfrom-deproject-studyis-not-certifiedhercules-devis-a-financialadvisoramazonlightsailservepicsis-a-greenloseyouripfrom-ilwithyoutubemwcloudnonprodwiredbladehostingdnsdojofrom-tnpixolinomyqnapcloudncloudstorageis-an-artisthostedpiis-a-landscaperauiusercontentoaiusercontenton-forgeis-a-conservativedreamhostersnet-freaksapps-1and1is-goneencoreapiwordsmithmcpcontentfastly-edgefrom-nesalesforcefrom-scdeployagentoraclegovcloudappsfrom-alis-a-lawyercechirevultrobjectsstufftoreadisa-geekddnsgeeklovableprojecttry-snowplowfrom-moblogsyteis-a-bookkeepernogmyforumravendbmyboxdeelementoredsaacficogoorinforgcomgobnatneteduidstoreorgcomnetintedudevnomepublorgcomneteduathgovtestscalculatorspaynowinfoquizzesresearchedcloudnsfunnelsassessmentsjscaleforcetmacltdorgmilcompronetgovbizpresseklogesrsccloudcustomfltusrcloude4corealmgovmunicontentproxy9metacentrumdyndyndyndnsdynpagespages-researchitionoccustomercomymyspreadshopipv64diskussionsbereich4limacomrubgov2ixfirewall-gatewayddnssspdnsbarsykeymachinesquare7myhome-serverspeedpartnercommunity-proschuldockxenonconnectgünstigliefernbwcloud-os-instancedyndnssecmy-routerxn--gnstigliefern-wobin-butterl-o-g-i-nisteingeekin-dslin-berlinin-brbfuettertdasnetzleitungsenin-vpnlcube-serverdyn-ip24logoipdyn-berlinruhr-uni-bochum12hpgoipsrvdnsfruskygit-repossvn-reposinternet-dnsgünstigbestellenhome-webserverxn--gnstigbestellen-zvbbplacedheimdnscosidnswebspaceconfiglima-citydyndns1istmeinvirtualuserschulplattformmy-gatewayddnsseclebtimnetztest-iservmein-iservvirtual-userhome64iservschuletaifun-dnstraeumtgeradeschulserverdynamisches-dns123webseitednshomehs-heilbronndnsupdaterbssgraphicdwadpdwdaepeweaawapaafpfwfabwbpbacwcpcciwebuserapiobjectssites*teamst3r2lpuncldabymebravepanelngrokiservstglclcrmerpflypagesbarsyvivenushoplocalcertlocalplayerbearbloggatewaydeno-stagingis-not-ais-a-goodbotdashvercelmocha-sandboxplatter-appreplitgithubpreviewworkersinbrowserevervaultis-ahrsndenoxmitmodxmyaddrstorageapipayloadgrebedocruncontainersreliantlabsstgstagelclstageloginlineis-a-fullstackcodepenreliantpreviewngrok-freeis-coolpagelemonstoragewebharemediatechlibp2pdiscoursecomyspreadshopstoreregbiz123hjemmesidefirmcoorgcomnetedugovsldorgmilcomwebgobartnetedugovtmorgpolcomsocartnetedugovassoagrondiscoodontk12medcuegyecpaabgengorgmilgalsaltulcomadmesmgobpubdocmonfindgnriouioproartlatvetnetfotedulojgovntrturibrbarxxxofficialbasechefprofmktgpsictechinfoarqtcontdentrrpppsiqgit-pagesritmedfieorgcomlibprieduaipgovriikmeactvsportorgmilcomscieunnetedugovnameinfopintouchtawktotawkmyspreadshoporgcomnomgobedu123miwebcomputeorgcomnetedugovbiznameinfocognito-idptransfer-webappeusc-de-east-1onjelasticnxaspdnsbarsydirectwpdeuxfleurstransurldogadoprvwcloudnsamazonwebservicesdnshomeuserpartycokoobinmkmspaceviewfidymyspreadshopalandkapsiikixn--hkkinen-5wacloudplatformhäkkinen123kotisivuidacorgmilcompronetedugovbiznameinforadioorgcomneteduusercocomexperts-comptablestmmyspreadshopgretaprdcomnomynhccifbxoshuissier-justicenotairesaeroportfreeboxoson-webavocatassoportgouvkdnschirurgiens-dentistes-en-franceavouesfbx-os123sitewebveterinairechirurgiens-dentistespharmacienchambagrimedecinfreebox-osdediboxgoupilexportmszicpyicpvicppleysheezypagesedugovcnpyorgcomcybllcpvtnetedugovtnxonlineschoolddnsdaemond6atcopanelorgnetplybotdashstackitkaasorgmilcomnetedugovbizmodltdorgcomedugovcoorgcomneteduappwriteacorgcomnetedugovcloudtranslateusercontentorgcomnetedumobiassoorgcomnetedugovbarsysimplesiteindorgmilcomgobneteduorgcomwebnetedugovguaminfonxhra教育敎育網絡网絡组織組織网络網络组织組织公司政府個人个人箇人ltdorgcomincneteduidvgovxn--uc0ay4axn--55qx5dxn--mk0axixn--io0a7ixn--uc0atvxn--zf0avxxn--lcvr32dxn--od0algxn--wcvs22dxn--gmqw5axn--od0aq3bxn--mxtq1mxn--ciqpnxn--tn0agxn--gmq050iorgmilcomgobnetedufngocdnappvoatixportiservwp2tempurlfreesitewpmudevmyfastgadgetcloudaccessjeleambahalfboltfastvpsemergenteasypanelopencraftizcombrendlynamefromrtpersoadultmedorgpolrelcomproartnetedufirminfoassoshopcoopgouvtmcomediahotelforumvideosportorgsexagrargameslakaseroticaerotikatozsdereklamcasino2000filmsuliinfoboltshopprivnewsszexcityutazasjogaszkonyveloingatlaneacaicogoormyᬩᬮᬶmilwebschnetkopbizzonedesaponpesxn--9tfkymyspreadshopgovmytabittabitorderravpageaccok12idforgnetgovmuniltdplcaccotttvorgcomnetmeca6g5gpgamubacaicniocoukuptverdruscsdelhiindorgmilcomwebnicfingenpronetintedugovresbizbiharbarsyinternetbusinessschooltravelsupabasealumnigujaratfirminfoaeropostbankcoopindevscloudnsno-ipbarsybarrell-of-knowledgebarrel-of-knowledgensupdategroks-thisdnsupdatefor-ourknowsitalldvrcammittwalddynamic-dnsv-infowebhopselfipdyndnshere-for-moreilovecollegemayfirstforumzcloudnsmittwaldservertypo3servergroks-theeusekd1cdndyndnsidrawsainaueuapjpusstagemocksysdevicesclientcustreservdcustdevdisrecprodtestingcowzbeebyteutwenteboxfusebravepstmndedynngrokorgmilcomnomnetedugovqcxqzzbarsythingdustmailerpagemo-siemensrb-hostingfh-muenstergitbookbluebitecloudbeesusercontentnodeartterramindkiloappsforgerockdarklangresinstagingapigeebubbleb-datascryptedhypernodedappnodepantheonsitegitlabgithubkeeneticvirtualservercleverappshostyhostingon-rioedugitticketstelebitwixstudioon-k3sicp0icp12038jeleqotolairbubbleappsmyaddrstolosmyrdbxwebflowdrive-platformbeagleboardhasura-applolipopdefinimavaporcloudmusicianwebflowtestazurecontainerresindevicereadthedocsloginlineeditorxmoonscalesandcatsbasicserversubscribepagewebthingsbrowsersafetymarkbeebyteappbitbucketidaccovistablogorgschnetgovxn--mgba3a4f16axn--mgba3a4fraarvanedgeايرانایرانjclaspeziapdudcefegelemeperetevebacanatavaparasabgagfgogrgpgalclblimfmrmcbmbvbfclcmcvcrcpcchlimifibicivipirisimncnbnanenrnpntnnolomobocoaogorosopotoptvtatctbtmtltotpusulunutpspapaqsvpvvvtvavvrtrsrprgrfrcrbrarorkrvstsssbscsmsispzczbzbozen-suedtirolmyspreadshopxn--bulsan-sdtirol-nsbxn--valledaoste-ebbtrentinoaltoadigetrentin-sued-tirolxn--forlcesena-c8axn--forl-cesena-fcbxn--bozen-sdtirol-2obtriestetrentinsuedtiroltrentino-s-tirollecceudineaostesienaparmaluccapaviagenoapaduaaostamonzaabruzzoternirietiturinmilanbozenlaziofermoleccocuneonuoropratola-speziavdataaligfvgpugmolcalcamlomumbsicpmnvenvaoedugovabrsarmaremrbastoslazibxosfirenzetrentinosüdtirolval-d-aostavalle-aostamessinacremonaravennatoscanatrentin-suedtirolbolognacalabriaurbinopesarofriuli-v-giuliaogliastraxn--valle-aoste-ebblaquilaandriatranibarlettasyncloudxn--valle-d-aoste-ehbaostavalleyvalled-aostatrentino-alto-adigevallee-d-aostexn--balsan-sdtirol-nsbpistoiasicilialucaniacataniaiserniaperugiabresciaveneziagorizialiguriaimperiabulsan-suedtirolbalsan-suedtirolbarlettatraniandriaxn--trentino-sdtirol-szbforlì-cesenatuscanyvallée-d-aostemantovavallée-aostecasertapiemontevalleaostaval-daostafriulivgiuliatrevisoforli-cesenavalléedaosteferrarapescaravald-aostatrentino-altoadigefriuli-vegiuliavallee-aostecarboniaiglesiastarantomediocampidanovalleedaostetrentinosud-tirolcampobassotrentinsüd-tiroltrentinosüd-tirolmonzabrianzatrentino-südtirolxn--trentino-sd-tirol-c3bpotenzacosenzavicenzaemiliaromagnavenicefrosinonemarchepordenonetrentinosued-tirolvaresemolisevalléeaostefriuli-veneziagiuliabasilicatalatinaanconasavonaveronamodenabiellabolzano-altoadigepugliafoggiaumbriatrentino-stirolgenovapadovamateranovararagusapiacenzatrentinostirolvalleeaostetempio-olbiasudsardegnatrentinsudtirolmassa-carrarafriuliveneziagiuliatrentinosuedtirolandria-barletta-tranitrapanixn--cesenaforl-i8amaceratacaltanissettaascoli-picenobrindisicarraramassacagliaririmininapolivibo-valentiachietibulsan-sudtirolbalsan-sudtiroltrentino-a-adigebulsanbalsaniglesiascarboniamilanotorinoteramodell-ogliastraarezzotrentinoalto-adigerovigotrentovenetoiglesias-carboniatrentino-sud-tirolaltoadigereggio-emiliareggio-calabriasardegnatranibarlettaandriapiedmontxn--sdtirol-n2amedio-campidanotrentino-süd-tirolfriuli-vgiuliafriuli-ve-giuliaromeennaromapisa32-b16-b64-blodiastibarineencomonaplesforlicesenailiadboxosalessandriasicilytrani-barletta-andriaxn--trentin-sdtirol-7vbpesarourbinotrentinsued-tirolcesena-forliforlìcesenaemilia-romagnamonzaebrianzaxn--trentinsdtirol-nsbtrentinos-tiroltrentinsüdtirolvalledaostaolbia-tempiocampidanomediovibovalentiasassarivalle-daostalombardysud-sardegnafriulivegiuliareggioemiliamonzaedellabrianzaalto-adigevercellitrentin-sudtiroltraniandriabarlettatrentino-sudtirolascolipicenobozen-südtirolfriulive-giuliaflorencexn--cesena-forl-mcbcarbonia-iglesiasaosta-valleycarrara-massadellogliastratrentinoa-adigexn--valleaoste-e7apesaro-urbinoxn--trentinosdtirol-7vbxn--trentin-sd-tirol-rzbxn--trentinsd-tirol-6vbtrani-andria-barlettatrentin-süd-tirolxn--trentinosd-tirol-rzbgrossetomonza-e-della-brianzasüdtirolreggiocalabriatrentinoaadigetrentin-südtirolverbano-cusio-ossolafriuliv-giuliaverbaniacampaniatrentino-aadigefriulivenezia-giuliasardiniaandriabarlettatranibarletta-trani-andriacatanzarooristanourbino-pesarocesena-forlìvalle-d-aostacampidano-medio123homepagesiracusatempioolbiasuedtirollombardiaavellinocesenaforlìtrentinofriuli-venezia-giuliabozen-sudtirolandria-trani-barlettabulsan-südtirolbalsan-südtirolmonza-brianzabolzanotrentino-sued-tirolbellunosalernolivornocrotonesondriodnshometrentinsud-tirolmassacarraratrentin-sud-tiroltrentino-suedtirolviterbobergamocesenaforliolbiatempiopalermobeneventoagrigentoofcoorgnetfmaitvphdengorgmilcomschnetedugovperagrikanieasukehandachitatokaiaisaikonanoharuamaobuhigashiuraowariasahiinuyamatobishimaiwakurashitarainazawatoyonegamagorimihamatoyotataharakariyayatomioguchikomakimiyoshinishiotokonamekiyosuchiryutoyohashiokazakiisshikikasugaikotakiratoeianjotogofusosetohazutsushimashinshirotakahamanisshinshikatsuhekinantoyokawaichinomiyatoyoakeodateogataakitaikawakyowahonjoogayurihonjonoshirokamiokakatagamimitanegojomeyokotekosakadaisenkazunonikahohonjyomoriyoshimisatohappoukamikoanihachirogatahigashinarusesembokufujisatokitaakitaitayanagiowanitakkomutsutsurutahirosakigonoheoirasetowadamisawanohejiaomorishingohiranairokunohehashikamitsugarushichinohehachinohenakadomarisannohekuroishisakaeisumiasahiotakiinzaiabikomatsudoyachiyomutsuzawakujukuriomigawakashiwatoganemihamanaritasakuranagaramobarahanamigawachoshishiroichoseikozakishisuikatorimidorichonankyonanfuttsuonjukufunabashinagareyamanodasosatakochuotohnoshourayasukimitsuyokaichibayotsukaidosodegauratateyamakamagayayokoshibahikariyachimatakatsuuratomisatokisarazukamogawaichikawanarashinoichinomiyashimofusaminamibososhirakoichiharaoamishirasatoikatahonaiainansaijoseiyoiyoozuuwajimaniihamanamikatamasakiuchikokihokutobetoonshikokuchuomatsuyamaimabarikamijimakumakogenyawatahamamatsunosabaeikedaobamasakaifukuiohionotsurugamihamawakasaminamiechizeneiheijikatsuyamatakahamaechizensoedaukihaomutaokawanishiogoribuzenonojosueumiokiotochikugosasagurisaigawamizumakishinyoshitomikurumekurateyamadakasuganakamamiyamanogatatakatahakataiizukakawaratagawakasuyaashiyainatsukimunakataminamitsuikishonaikurogifukuchikeisenhigashimiyakoshinguyukuhashiokagakiyamekogaongausuikahotohochuotoyotsumiyawakadazaifuhisayamatachiaraiyanagawanakagawahirokawachikujochikushinochikuhochikuzennamieotamaokumashowateneiiwakikoorinangoononishigoshimogoomotegomishimafukushimaasakawakagamiishishirakawaiitatefutabahiratayugawahanawakitakatakawamatakunimiyabukibandaihigashihironoyamatomiharuyamatsuriaizubangedatesomaaizuwakamatsuyanaizuaizumisatonishiaizuizumizakikitashiobarataishinkaneyamakoriyamainawashirotanagurafurudonosamegawasukagawaishikawatamakawaikedaogakitaruiginanenahashimahichisonakatsugawaibigawashirakawamizunamiminokamomitakekawauesekigaharatomikasakahogikitagatayamagatatajimianpachimotosuyaotsukakamigaharahidakanisekitokigujominogodoyorogifukasamatsutakayamawanouchihigashishirakawakasaharashimonitatsumagoichiyodakannakanrashowameiwakiryuotaoratomiokafujiokaitakuranaganoharahigashiagatsumatakasakishibukawaminakamikatashinatsukiyonokawabanumataannakaoizumimidorishintoisesakiuenoyoshiokakusatsutakayamanakanojonanmokutamamuratatebayashimaebashiotakekaitadaiwahongofuchukuietajimashobaramiharahatsukaichihigashihiroshimamiyoshikumanokurenakasakaseraseranishiasaminamifukuyamashinichionomichiosakikamijimajinsekikogentakeharaotobenanaeikedatohmaozoraobiraabirakyowaeniwataikibibaisharirebunerimohiroooketootarupippunishiokoppechitosefurubirahakodateshiranukakitahiroshimakushiroobihironanporoiwamizawaniikappukunneppufukushimanakasatsunaitoyourakuromatsunaiakabirakamisunagawashibechaurakawakamifuranonakatombetsuasahikawashimokawakayabeokoppebiratoriabashirisaromaatsumanumatahidakabifukamukawamikasahorokanaitoyotomisarufutsuhigashikawaishikarikitamiyoichiesashiiwanaitomariminamifuranoakkeshifuranotoyakoyakumootoineppushikaoishiraoinemuronayorohaboroashorobihororishirifujiutashinaihokutotakasuebetsuurausuassabukikonaishimamakinaiedatetoyabieinikiesanuryuoumuteshikagarikubetsuashibetsukimobetsuaibetsutobetsusobetsuembetsushimizuchippubetsurishirihokuryuhoronobeshintokutsubetsushibetsuhonbetsumombetsutsukigatakuriyamakoshimizushiriuchikutchanmurorannoboribetsukamishihorowassamushinshinotsukembuchiwakkanaikamoenaikiyosatotakinoueshikabesunagawafukagawanakagawatakikawakamikawahigashikagurahamatonbetsumatsumaemoseushirankoshishakotanimakanemashikeotofuketomakomaisandatambaitamiawajikasaiasagoshisoonoakoyashirotoyookaminamiawajiinagawafukusakitakasagokamigorikasugaharimayokawaashiyahimejiakashitaishiaogakisannantakinosumototakarazukanishinomiyashingugoshikinishiwakiyokatakaaioimikisayoyabukawanishiamagasakisasayamashinonsenkakogawaichikawakamikawatatsunotsukubaiwamaogawaasahisakaitokaioaraiitakobandodaigosuifuinaamikasumigaurakashimaomitamayachiyoshimodatetomobetoridehitachinakainashikisakuragawakasamayawaramoriyahitachiomiyanamegatayamagatahitachikamisuushikutakahagiibarakitonekoganakasowayukimihojosomitoryugasakishimotsumafujishirotsuchiurachikuseihitachiotashirosatotamatsukuriuchiharashikahakuinanaotsubatawajimakahokukawakitatsurugikaganominotosuzuuchinadakomatsuanamizunakanotohakusannonoichikanazawaiwateshiwafudaikawaimoriokaofunatohanamakikuzumakikitakamininohekunoheyamadayahabasumitaichinosekitanohatahiraizumirikuzentakatajobojiotsuchihironomiyakoiwaizumikarumaiichinohenodakujitonooshushizukuishifujisawamizusawakamaishikanegasakimannoutazukotohiraayagawazentsujihigashikagawauchinomikanonjisanukimarugamemitoyotakamatsutadotsunaoshimatonoshoakuneamamiizumihiokiyusuikinkoisasookouyamanakatanekagoshimakanoyaisenkawanabeminamitanemakurazakitarumizunishinoomotematsumotosatsumasendaioimatsudaayaseebinamiurazushinakaiodawaraiseharasagamiharahakoneaikawakaiseiatsugitsukuihadanoyamatoyamakitazamaoisochigasakininomiyayokosukakamakuraminamiashigarafujisawasamukawakiyokawahiratsukayugawaraokawaumajikochitsunootoyoakiinonishitosayasudahidakamiharasakawaniyodogawahigashitsunokagamigeiseisusakiotsukinaharisukumomurototosakamiochitoyotosashimizumotoyamanankokunakamurakitagawayusuharaogunichoyoukiasoutoozugyokutoamakusamifunetakamoriyamagaminamataminamiogunikikuchisumotoyamatonagasumashikiaraokumamotokamiamakusanishiharayatsushiroayabeseikasakyoideineujinakagyokameokakyotangokyotanabekyotambaminamiyamashiroyamashinatanabeyawatawazukaminaminantanmiyazuhigashiyamafukuchiyamakitamukokamojoyokizumaizuruujitawaraoyamazakinagaokakyokumiyamakawagoeinabeshimameiwaasahitaikiudonoisetsukisosakikuwanamihamamiyamasuzukatamakimisuginabarikumanokomonominamiisewataraitobakiwatakikihotadomatsusakayokkaichikameyamaureshinoishinomakishichikashukuohirataiwaosakizaohigashimatsushimashikamaiwanumashibataogawaraonagawakawasakiseminemarumoriminamisanrikukakudamuratawakuyatomiyanatoriwataritagajomisatotomekamirifushiroishimatsushimayamamotoshiogamafurukawahyugaebinotsunosaitoayakushimanobeokakitauramiyazakitakazakigokaseshiibamimatashintomikunitomikitakatakobayashikawaminamitakaharukijotakanabemiyakonojonishimeranichinankitagawakadogawamorotsukakisofukushimaminamimakisakaeobuseikedaogawamiasaokayaasahiotakiotarichinoinaomichikumakomaganechikuhokukaruizawayasuokaooshikaikusakaminamiaikitogakushimatsukawakawakamitateshinatakamorikitaaikishiojirimiyadahakubaiizunaiijimaiiyamamiyotasuzakayasakatoguraookuwanagawaminowahirayayamagataminamiminowafujimiomachisakakitakaginaganonakanosakuhokomoronagisoshinanomachiwadauedaiidaharasuwatomiachiaokianankisosakunozawaonsenagematsutakayamashimosuwamatsumotoyamanouchinakagawamochizukiazuminotatsunoobamaomuraseihiunzenosetofutsuikichijiwanagasakiisahayahasamisaikaikawatanasasebohiradokuchinotsugototogitsutsushimashimabarashinkamigotomatsuurayamazoekashibaikomakawaitenrioyodosangokoryoudaojiikarugayamatokoriyamatenkawakatsuragikurotakikawakamimiyakemitsuetakatorikamikitayamayamatotakadahegurishinjokanmakisakuraitawaramotogoseoudanarasoniandokawanishishimoichihigashiyoshinokashiharashimokitayamanosegawayoshinomintsivorytopazsakuragehirnsumomoaseinetopalmail-boxmokurenyoitamuikaojiyagosensanjoaganomyokoseiroagaomishibataniigatanagaokamurakamiuonumayuzawakariwatagamitainaitsunanminamiuonumatochioyahikojoetsuseiroukamosadoizumozakitokamachiitoigawasekikawakashiwazakitsubamemitsukekokonoesaikiusukibeppuusahimeshimakunisakihasamataketatsukumihitaoitahijikusuyufukujukamitsuebungoonobungotakadaibaraniimibizentsuyamaokayamakasaokahayashimayakagemaniwaakaiwamisakishinjotamanotakahashikibichuowakesojanagishookumenannishiawakurakurashikiasakuchisetouchikagaminosatoshotomigusukunakagusukuyaeseizenaurumaiheyaaguniogiminanjokinminamidaitokitanakagusukuyonaguniokinawaishigakikunigamiurasoekadenataramahiraraginozataketomishimojizamamitonakiitomanhigashimotobuyonabarugushikamionnanahanagohaebarukumejimakitadaitonakijinnishiharayomitanginowantokashikiishikawaikedasuitaminohizuminishisakaikananabenodaitoosakasayamayaokishiwadatadaokakaizukatondabayashichihayaakasakakumatorikadomasayamahigashiosakashijonawatehirakatataishimisakitajirihannansennankatanotoyonominatosettsuhigashiyodogawaibarakinosekitachuohigashisumiyoshifujiiderakashiwaraizumiotsutoyonakamatsubaramoriguchiizumisanoshimamototakatsukineyagawahabikinotakaishikawachinaganoyoshinogarikamiminearitaouchiimarihizenogikashimaariakekiyamafukudomikitagatakitahataomachigenkaikanzakinishiaritakyuragisagataratosutakushiroishikaratsuhamatamakouhokukawagoeyoshidasatteogoseirumaasakaurawaogawaniizaomiyayoriiotakishikihonjooganohannohanyuinasaitamaokegawaarakawayoshikawayokozehasudasayamahidakafukayachichibuiwatsukiryokamiyoshimikamiizumifujimiwarabiranzanmiyoshiminanoyashiosakadosugitomisatohigashichichibutodasokakukiyonokazoshiraokakasukabekounosukawajimatsurugashimamiyashirokitamotohatoyamamoroyamahatogayakumagayakawaguchinagatorokamisatomatsubushinamegawatokigawakamikawafujiminohigashimatsuyamakoshigayatokorozawas3isk01isk02ryuohkoseikonanaishorittotakashimamaibarahikonetorahimenishiazaikokagamokotoyasuotsukusatsunagahamamoriyamatoyosatotakatsukinotogawaomihachimanhigashiomiakagiunnanizumogotsuamayatsukakakinokimatsuehamadamasudahikawahikimiokuizumoyasugiyakumomisatotamayuohdahigashiizumookinoshimanishinoshimatsuwanoshimaneshimadafujiedayoshidashimodagotembaiwataatamikosaiyaizuitoizumishimahaibaramakinoharaomaezakikawanehonkannamisusonohigashiizufukuroinumazukawazufujiaraishizuokahamamatsushimizuizunokunimatsuzakimorimachiminamiizunishiizukikugawakakegawafujikawafujinomiyaujiietsugaoyamayaitaohiranikkoashikagakuroisokanumasakurashioyakarasuyamamotegiichikaikaminokawatochigihagamokanogisanobatonasumibunasushiobaranishikatautsunomiyaiwafunemashikoshimotsukeohtawaratakanezawaitanokomatsushimatokushimaichibaminamiaizumiwajikikainanmiyoshinarutomimamugiananmatsushigesanagochishishikuinakagawamachidachiyodakomaefussainagitaitochofufuchuomeotahigashiyamatotoshimaokutamaaogashimakodairaedogawaarakawahachiojishinagawatachikawashibuyasuginamihinodekiyosesumidaoshimanerimamitakahamuraadachinakanomizuhobunkyomegurominatokoganeihigashikurumekokubunjihigashimurayamamusashimurayamatamakitahinochuokotokatsushikakouzushimaogasawaraakishimakunitachishinjukusetagayamusashinohachijoitabashiakirunohinoharachizunanbukotouramisasawakasayonagokogehinoyazutottorinichinansakaiminatokawaharaoyabetairainamiasahinantoimizufuchutakaokakurobeyamadajohanatoyamatonaminyuzenfunahashinakaniikawanamerikawaunazukitogahimiuozufukumitsutateyamakamiichiiwadearidayuasainamitaijikatsuragiaridagawatanabemihamahidakakainankiminomisatoshingushirahamakamitondayurakozakoyagobokitayamawakayamakudoyamahashimotokushimotokozagawahirogawakinokawanachikatsuurarsuseroeoishidasagaeoguniasahinagaitendonanyoobanazawanishikawasakataohkuratozawamikawamamurogawayamagatafunagatatakahatashonaishinjokahokuiideyuzakawanishitsuruokakaminoyamayamanobeshiratakamurayamanakayamakaneyamahigashineyonezawasakegawamitouubeyuuabushimonosekitabuseoshimatoyotaiwakunihikarishunannagatohagihofukudamatsutokuyamashowadoshitsurunanbukoshukaiminami-alpsnirasakikosugeotsukioshinohokutominobuyamanashifuefukichuokofuichikawamisatoyamanakakonakamichitabayamanishikatsuranarusawafujikawahayakawafujiyoshidafujikawaguchikouenohara長野京都岐阜大阪三重群馬千葉滋賀佐賀奈良adednelgaccogogror秋田愛知高知埼玉沖縄栃木熊本岩手青森山梨新潟島根鳥取長崎香川宮城石川大分宮崎茨城山口兵庫山形徳島広島福島福岡岡山富山静岡愛媛福井東京xn--4it168dhatenadiaryxn--vgu402ckawaiishophatenablogcocottenamaste北海道penneehimeiwateversestabachibashigagonnagunmapermahaccaakitaosakauh-ohblushkochiaichifukuikuroncapooitigohyogotokyokyotopunyuthickcheap0t00g00j0mie2-ddaapyawjg0amfemsubxiiboomoobutchueekpgwrgrherskrboyrdyupperunderflierchipsmydnsheavyangryhippygirlyrulez神奈川鹿児島和歌山bambinaxn--nit225kokayamasaitamaxn--k7yn95exn--1lqs03nsapporoparasitelolipopmcxn--efvn9sniigatafukuokatokushimafukushimahiroshimakagoshimafakefurokinawaxn--8pvr4ucoolblogxn--0trq7p7nnkawasakinagasakimiyazakichilloutxn--8ltr62kxn--klty5xpeeweezombiecutegirlxn--rny31hxn--uuwu58axn--ntso0iqx3axn--djrs72d6uytoyamanikitanyantakagawamimozanagoyaboyfriendxn--2m4a15egreaterchowderegoismyamagatafashionstorexn--elqq16hxn--pssu33lsendaimiyagixn--rht27zpecoriaomorisaloonwatsonvivianxn--djty4knobushipigboatnaganopinokoxn--f6qx53asadistvelvetsecretxn--5js045dchicappayamanashiibarakidigickgirlfriendxn--1lqs71dmongolianxn--c3s14mxn--qqqt11mtochigixn--5rtq34kparallelo0o0mondkobesagabonadecaoitanarafoolkilldecimainhiholomosblokilociaoundopupugifutankcrapflopnooroopsmodsholyjeezstripperpepperbittershizuokaxn--rht3dkitakyushureadymadeicurusversusmatrixxn--rht61ehungryfloppygloomycrankyhandcraftedlittlestarxn--klt787dxn--kltx9awhitesnowsunnydaytottorilovepoptheshopbuyshopxn--5rtp49cxn--d5qv7z876cwebaccelxn--kbrq7oxn--4pvxsxn--1ctwolovesickkumamotocatfoodxn--tor131oyokohamawakayamatonkotsuxn--ehqz56nxn--uist22hxn--6btw5axn--kltp7dyamaguchifrenchkisspussycatxn--4it797kxn--uisz3gbabybluexn--zbx025dnetgamersxn--7t0a264ckanagawaxn--6orx2rishikawaxn--ntsq17ghalfmoonschoolbusjellybeanxn--mkru45iusercontentlolitapunkxn--32vp30hsakurastoragehokkaidoshimanecandypopbabymilksupersaleweblikeraindropbackdropwebsozaikikirarahateblodaynightmeneacsccogoormobiinfoaefjusfsxxorgmilcomnetedugovorgcomnetedugovbizinfotmprdorgmilcomnomedugovassnotairespresseassocoopgouvveterinairemedecinpharmaciensorgnetedugovtraorgcomedurepgovipdiskmeneperekgacscaiiocogoitoresmshsseoulbusanulsandaeguc01milvkimmvchungnamjeonnamjeonbukeliv-dnsgyeonggijejueliv-cdnincheondaejeongangwongyeongbukgwangjuchungbukgyeongnameliv-apicoeduindorgcomembnetedugovorgmilcomnetedugovjcloudorgcomnetintedugovperbnrinfocooyorgcomnetedugovethipfscanvamypepethw3sstorachafaablekeeneticjoinmcinbrowserdwebcyonnftstoragemyfritzaemewphlxspheronachotelltdorgcomwebsocschngonetintedugrpgovassnomgacsccoorgnetedugovbizinfo123websiteidorgmilcomasnnetedugovconfidmedorgcomplcschnetedugovaccoorgnetgovpresstmassoirseproxaccosoundcasthoptocraftvp4c66orgnetedugovitsxwxmcdirmyboxbarsyedgestacksynologylogintoopencloudnohostwebhopdiskstationi234tcp4hoocgroknoipprivmydsddnsdnsforlohmustransipdscloudfilegear-sgbrasiliafilegearframerbarsybarsyonlinecoprdorgmilcomnomedugovinforgcomnetedugovnameacprorgcomartnetedugovpresseinfoassoinstgouvorgnycedugovbarsydscloudjuorgcomnetedugovminisiteaccoororgcomnetgovorgmilcompronetintedugovbizmuseumnameinfoaerocoopaccoorgcomnetintedugovbizcooporgcomgobneteduorgmilcomnetedugovbiznameaccoorgmilneteduadvgovcoorgcomnetaltgovforgotherhiskeeneticispmanagernomassoprod5476132eastasiacentraluswesteuropewestus2eastus2pnortheurope-01newzealandnorth-01southindia-01southcentralus2-01norwaywest-01eastus2-01westus2-01australiaeast-01italynorth-01israelnorthwest-01swedencentral-01westeurope-01centraluseuap-01taiwannorthwest-01uaecentral-01northcentralusstage-01israelcentral-01mexicocentral-01canadacentral-01austriaeast-01germanywestcentral-01francecentral-01ukwest-01denmarkeast-01polandcentral-01eastus-01westus-01swedensouth-01eastus3-01westus3-01brazilsouth-01centralus-01francesouth-01australiacentral-01westindia-01uaenorth-01jioindiacentral-01canadaeast-01belgiumcentral-01spaincentral-01koreacentral-01chilecentral-01qatarcentral-01westcentralus-01eastus2euap-01norwayeast-01southafricanorth-01brazilsoutheast-01germanynorth-01switzerlandnorth-01switzerlandwest-01japanwest-01southafricawest-01japaneast-01eastasia-01indiasouthcentral-01taiwannorth-01centralindia-01uksouth-01southcentralus-01northcentralus-01eastasiastage-01indonesiacentral-01australiacentral2-01australiasoutheast-01malaysiawest-01koreasouth-01southeastasia-01southeastus5-01northeastus5-01jioindiawest-01rucdnwest1-usfra1-desandboxjls-sto1jls-sto3jls-sto2aglobalabglobalsslmapprodfreetlsmapvpslon-1lon-2ny-1fr-1sg-1ny-2paassnwebpaashostingjelasticnordeste-idcsocuserpagescwebfileblobservicebuscoreatlricnjsjelasticwebsitestoragesezagbinruhuukjptsmyspreadshopmynetnameakamaiorigin-stagingfrom-coipv64dynv6cdn77serveblogadobeaemcloudhicamsprytdnsupno-ipownipbg5de5ovhicpfirewall-gatewaysytesmypsxbarsyusgovcloudapimyamazemyradwebakamaihdsaveincloudfastlylbfrom-lasubsc-paysquare7in-the-bandblackbaudcdnhomelinuxoninfernoctfcloudservebbsdns-dynamiccloudfrontakamai-stagingipifonyham-radio-opsenseeringclickrisingcommunity-profrom-nylocalcertgrafana-devedgesuite-stagingcloudflareanycasteating-organicatlassian-devmydattofeste-iplocaltotorprojectknx-serveredgekeycloudflareglobalcloudyclustercasacamserveftpakamaized-stagingakamaiorigindns-cloudmyeffectboomlabotdashbuyshousestwmailhetemlazure-mobilein-dslthruhereredirectmedynuddnsbouncemesupabaseluyanicloudappakamaicloudfunctionsdebiannhlfanpgafanstatic-accessin-vpnmysynologymafeloappudohomeftptrafficmanagersiteleafseidatmemsetcloudflarecloudaccesskeyword-onazure-apiis-a-chefdoes-itgets-itwebhopselfiphomeipkicks-assedgesuitewindowsserver-ontunnelmolemydissentscrapper-sitecloudflarecnuni5srcfggffiobbzabchrsndenodynuopikddnsvpndnsakadnselastxkinghostvps-hostfastlyhomeunixazureedgeshopselectdontexistmyfritzcloudjiffyalwaysdatasells-itsquaresbroke-itazurefddattolocalat-band-campmeinforumfamilydsentrypagesazurestaticappsdefinimabplaceddnsaliasdynaliasnow-dnsblogdnsroutingthecloudendofinternetdsmynasakamaiedgemymediapcadobeio-staticakamaiedge-stagingakamaihd-stagingddns-ipprivatizehealthinsurancelive-onkrellianschokokeksmassivegridmysecuritycamerarackmazeserveminecraftfrom-azis-a-geekakamaizedmoonscaleoffice-on-theusgovtrafficmanageradobeioruntimeedgekey-stagingreserve-onlinechannelsdvrdnsdojousgovcloudappcdn77-sslapps-1and1podzoneazurewebsitesdynathomescaleforceyandexcloudvusercontentisa-geekcdn-edgescoaemalcesappwriteazimuthtlonarvobuiltwithrocketnoticeablestorecomwebrecnetperotherfirminfoartslgdloncogoiltdorgmilcolcomplcschgenngonetedugovbiznamefirmmobiacincoorgmilcomnomwebgobnetintedubizinfocomyspreadshopdemongovtransurl123websitehosting-clusterkhplaycistrongsnesosvalervålerxn--vler-qoaossandeheroysandeherøybøboheroyherøyxn--hery-iraxn--b-5gavalerbøboxn--b-5gasandesandexn--hery-iraxn--vler-qoavålerhåreålaahavaofsfvfhlolnlalrlhmfmtmahcostntbuåstrmreigersundmyspreadshopgálsáeidsvolltingvollgildeskalflorøvadsøvardøvanylvenxn--bhccavuotna-k7astrandaxn--kvnangen-k0axn--sknland-fxaxn--mosjen-eyarakkestadhyllestadnannestadvevelstadvaapstenordre-landsondre-landsøndre-landtjieltexn--vrggt-xqadsør-aurdalsor-aurdalheradstordmoldefordeførdeseljefedjeryggehemnexn--krehamn-dxasognegranesøgnebrynetjomevallebykletokkegiskedovretjømehobølvoldasaudatolgasømnaviknadønnasomnadonnatranafrananesnaraumasmolatrænafrænalesjasmølaørstaorstahitrafloraaukraloppafrøyarissasnasahalsagalsaromsaraisaráisafroyasnåsagronghobolfjelltydalårdalardalaskimharamkraanghkekråanghkesorumbarumhurumbærumsørummodumsálátbálátfrognbjugnvåganvagangulenskienløtenlotenstrynvefsnxn--merker-kuaskaunsveiobømlobomloskjåkvardoflorovadsosalatbalatsálatklæbuklabuselbubarduulvikskjakklepprisørxn--nttery-byaeflåeidflahofmilgolholsellomskifetvikdepvgsfhsaskerrisorhamarasnesåsnesrørosrorosxn--slat-5namasoynaroyvaroyluroydyroyaskoyradoyandoyrodoymeloyradøyandøyrødøymeløyaskøylurøydyrøymåsøyværøynærøyhoylandethøylandetdivtasvuodnalørenskoglorenskognesoddtangenxn--tjme-hraxn--smla-hraxn--stjrdal-s1aunjargalillehammerunjárgaxn--hamary-fyadavvenjargaxn--bearalvhki-y4a123hjemmesidegjerdrumxn--brnnysund-m8acxn--tnsberg-q1axn--mlatvuopmi-s4axn--snsa-roaxn--skierv-utaxn--brum-voatysfjordkvafjordeidfjordkvæfjordsongdalenmjondalenmjøndalenxn--gls-elackragerogáŋgaviikagangaviikasørreisasorreisasør-varangersor-varangerxn--risr-iraskiervaxn--frna-woaxn--trna-woakvinesdalleksvikleirvikrøyrvikroyrviksvelvikvenneslaevje-og-hornnessandnessjøenmarnardalvindafjordsandefjordenebakksnillfjordullensvangxn--trany-yuabrønnøysundnamsskoganaustevollxn--stjrdalshalsen-sqbnord-aurdalnord-frontrøgstadtrogstadgrimstadflakstadgjerstadxn--sandy-yuaxn--leagaviika-52bnore-og-uvdalvegarsheixn--rlingen-mxaxn--ggaviika-8ya47hvegårsheikarlsoykvitsoymasfjordenhamaroyinderoyosteroydavvenjárgasauheradguovdageaidnuxn--vre-eiker-k8abronnoysiellakkrødsheradkrodsheradkvinnheradbrønnøyxn--mtta-vrjjat-k7afxn--lrenskog-54akvitsøyvárggátkarlsøyosterøyinderøyhamarøybronnoysundxn--aurskog-hland-jnbbahccavuotnabáhccavuotnagiehtavuoatnastor-elvdalmidtre-gauldalxn--gildeskl-g0akarasjokevenassixn--bievt-0qaxn--yer-znalebesbynessebyxn--hbmer-xqamalselvmålselvxn--unjrga-rtamøre-og-romsdalmore-og-romsdalhareidmelandørlandorlandstrandålgårdsolundalgardafjordåfjorddielddanuorrikautokeinoxn--stre-toten-zcbskodjeaejriestangeliernebamblestokkefauskesnåasesnaasekongsvingerlangevagberlevagxn--flor-jrahattfjelldalostre-totenøstre-totenvestfoldxn--mely-iraálaheadjualaheadjunordreisaxn--troms-zuaxn--lgrd-poacporsangerflatangerstavangerleikangerbremangersamnangergieldakarasjohkaxn--rdy-0nabfrostautsirasnoasatromsaxn--sr-aurdal-l8aflekkefjordjølsterjolsteraremarkhedmarknååmesjevuemienaamesjevuemiexn--vard-jrarollagmeråkermerakerorskogørskogxn--bdddj-mrabdákŋoluoktaxn--osyro-wuaaknoluoktatrysilskjervøymandaljondalbindalrindalmeldalsuldalorkdalsigdalalvdallærdalhurdalsirdalverdallerdallardaloppdalåseralaseralhadselkragerødivttasvuotnaoverhallasteinkjerxn--hnefoss-q1askedsmokorsettromsøxn--dyry-iravestre-totenmuseumxn--sandnessjen-ogbrahkkeravjufylkesbiblbájddarbajddarxn--laheadju-7yarennesøyxn--koluokta-7ya57hxn--hgebostad-g3aleirfjordstorfjordbalsfjordbåtsfjordbatsfjordmuosátbievátloabátkárášjohkanøtterøyxn--mjndalen-64anordkappláhppilahppialstahaugsiljanverranrøykenroykenhaldenlyngenbergenhortenhønefosshonefosstroandinbeiarnvarggatosoyroosøyrotromsoidrettmuosatbievatruovatloabatvoagattynsetnessetxn--indery-fyaskánitskanitraholtråholtxn--ystre-slidre-ujbandebusarpsborgbearduxn--karlsy-fyahordalandjorpelandjørpelanddeatnuringsakersør-odalsor-odalxn--slt-elabringerikeaudnedalnittedalnissedalhemsedalslattumsurnadalxn--blt-elabelverumstjørdalnaustdalhjartdalgjøvikfyresdalhasviknarviklarvikgjovikmalvikgamviklenvikporsgrunnstjordalengerdaldrobakdrøbakxn--msy-ula0hvestvagoyxn--vgan-qoaxn--ryken-vuaxn--lten-graxn--stfold-9xaxn--hpmir-xqaxn--lury-iramálatvuopmimalatvuopmitysværkirkenesbirkenesmoskenesbáidárxn--fjord-lraxn--rdal-poabahcavuotnabáhcavuotnaxn--frde-gralindåsbearalvahkixn--hobl-iraráhkkerávjuxn--loabt-0qavågåáltábodøsundlundraderådeetnetimeholeauregrueoddavagavegaranatanaarnasolasulaaltalekafusavangbergkvamåmliamlibokntinnroangranosenoslobodorøstroststatåmotamotivguprivøyeroyerliermossvossxn--nvuotna-hwalusterlunnermarkerhábmerhabmerhvalerfjalerxn--rholt-mratysvarbaidarfitjargaularhápmirhapmirmelhusfosnesøksnesoksnestysneshemnesevenesflesbergeidsbergtonsbergtønsberglindasxn--sndre-land-0cbnamsosxn--srum-graøystre-slidreoystre-slidrevestre-slidretrondheimbalestrandxn--langevg-jxaaustrheimxn--skjk-soavagsoyaveroysandoykarmoyfinnoytranoyvestbytranbysykkylvenxn--hyanger-q1aspjelkavikandasuoloxn--fl-ziaxn--drbak-wuastathellexn--sr-varanger-ggbtelemarkxn--bhcavuotna-s4axn--porsgu-sta26fčáhcesuolocahcesuoloakrehamnåkrehamnsandøykarmøyfinnøytranøyvågsøyaverøynamdalseidxn--lesund-huabadaddjaxn--vegrshei-c0axn--btsfjord-9zagildeskålporsanguxn--trgstad-r1anávuotnanavuotnahammerfestxn--sgne-graxn--brnny-wuacibestadharstadnarviikaevenáššivestnesgjemnessandnesagdenesrennesoyxn--avery-yuaxn--tysvr-vrabearalváhkikongsbergspydebergrandabergxn--andy-iradavvesiidaxn--krdsherad-m8aporsáŋgufredrikstadbjerkreimringeburennebuaurskog-holandnotteroyxn--vgsy-qoa0jxn--rmskog-byaskierváivelandbyglandfrolandaurlandforsandxn--bjddar-ptamidsundålesundalesundfetsundfarsundovre-eikerøvre-eikerakershusxn--moreke-juasørfoldøstfoldostfoldsorfoldhøyangerhoyangerlevangerorkangertanangerxn--vestvgy-ixa6olillesandulsteinxn--rennesy-v1agranvinskjervoyxn--klbu-woalavagisxn--h-2faxn--ryrvik-byakafjordkåfjordseljordfolkebiblxn--gjvik-wuajevnakerxn--kfjord-iuabudejjuxn--kranghke-b0axn--davvenjrga-y4axn--rland-uuaxn--ldingen-q1axn--mlselv-iuaxn--rady-iraxn--linds-prabrumunddalxn--ygarden-p1amo-i-ranaeidskogrømskogromskoghjelmelandxn--finny-yuaxn--sr-odal-q1axn--skjervy-v1aballangenkvanangenkvænangengratangenxn--hmmrfeasta-s4acvossevangensuohkanxn--rde-ulaxn--mli-tlaxn--ksnes-uuanordlandskanlandskånlandsortlandfuoiskuxn--rros-graxn--hcesuolo-7ya35bxn--eveni-0qa01gagaivuotnagáivuotnaxn--seral-lradrammenmodalenmosjoenjan-mayentorskensteigengloppenxn--snes-poamatta-varjjatxn--sr-fron-q1aomasvuotnajessheimbådåddjåxn--krager-gyaxn--kvfjord-nxaxn--asky-iraxn--snase-nraxn--bidr-5nacholtålenxn--vads-jraxn--jlster-byamosjøenxn--rst-0nastavernxn--ostery-fyaxn--oppegrd-ixaxn--sknit-yqaxn--risa-5naoppegårdskiptvetrendalenholtalenxn--mot-tlaxn--lhppi-xqaxn--holtlen-hxaxn--srreisa-q1akopervikxn--muost-0qaxn--bmlo-grahokksundkvalsundegersundxn--karmy-yuaullensakerxn--hylandet-54axn--kvitsy-fyaxn--bod-2nalangevågberlevågkristiansandxn--rsta-frahornindalstjørdalshalsenstjordalshalsensandnessjoenhámmárfeastaxn--lrdal-srasør-fronsor-fronnord-odalkristiansundmátta-várjjatvestvågøynesoddennotoddenbuskerudøygardenoygardensalangenlavangenralingenrælingenlodingenlødingenleaŋgaviikalaakesvuemieleangaviikauenorgexn--srfold-byaaskvollxn--rskog-uuaxn--nry-yla5gxn--vry-yla5ghammarfeastaxn--rhkkervju-01afxn--givuotna-8yakommunekrokstadelvanedre-eikerhagebostadhægebostadxn--berlevg-jxakviteseidxn--s-1faxn--l-1faxn--nmesjevuemie-tcbafuosskomoårekemoarekexn--lt-liacxn--jrpeland-54asvalbardoppegardholmestrandtvedestrandsogndalsokndalarendalsunndalfolldalxn--krjohka-hwab49jlyngdaletnedalnorddalsaltdalgausdalskedsmovaksdalgjesdalstordalxn--frya-hraaarbortedrangedalxn--smna-graaurskog-hølandxn--vg-yiabtjeldsundhaugesundlindesnesxn--mre-og-romsdal-qqbxn--dnna-gradyntmpheremerseineshacknetenterprisecloudmineaccomaorimāoriorgmilcriiwigennetschoolhealthkiwigovtgeekxn--mori-qsacloudnsparliamentcomedorgcompronetedugovmuseumwebsitekinservicebarsywebsitebuildereerobooktnasheimdnseero-stagetechcrscsslorigingohomecdbedeeeiemesecabgngilnlalplchfisiincnnoroptatitmtltruauhulumkdkukskjplvtrgrfrkrhrusesismycynzcznetinteduassoososcloudstgbetaaezaeuhkusjswzhatenadiarycdn77hoptozaptois-a-knightmyftpno-ipjpnddnssdpdnsspdnsbarsysweetpepperis-a-bruinsfanis-very-sweetservegameis-a-soxfanhomelinuxcdn77-secureservebbsmisconfusedwebredirectblogsitefreedesktopcouchpotatofriestoolforgeaccesscamis-lostreadmyblogsmall-webfedorapeopleserveftpis-a-celticsfaniptimemywirepotagertwmailin-dslsellsyourhomeread-booksfreeddnscable-modemis-savednflfanufcfanmlbfanstuff-4-saleendoftheinternetin-vpnmy-firewallhomeftpis-localis-a-chefboldlygoingnowherewebhopselfipkicks-assroxatunkcamdvrfedoraprojectgotdnsdvrdnsdyndnspubtlspimientahomeunixdontexistfedorainfracloudwmflabsfspagesbmoattachmentsteckidsfamilydsdnsaliasdynaliasnow-dnscloudnsdoomdnsduckdnsblogdnshomednsroutingthecloudendofinternetdsmynasip-dynamicpoivronhttpbinmyfirewallis-very-evilmysecuritycamerais-a-linux-userwmcloudis-a-geektuxfamilyis-a-candidatedoesntexistis-very-badhobby-sitegame-hostaltervistais-foundis-a-patsfandnsdojohepforgepodzonedynservcollegefanis-very-goodfrom-meis-very-niceisa-geeknerdpolacmedsldingorgcomnomgobabonetedugintabontopleskaemhlxmyboxrockyprvcydeuxfleurssolidresvibekitdeedprodomgspdnscodebergheyflowstatichostlinkyhostmymagicblacktopsorgmilcomnomgobneteduorgcomeduiorgmilcomngonetedugovcloudns1337ngrokacorggogfamcomwebgobnetedugokgopgkpgovgosbizpasaugumicsopozpapuwmwsrprusiskwpspkppspkmpspokeoiawsawifoumsdnskokwpmuppuppsppiwwiwoowuzswkzoschrzpisdnwzmiuwwitdpssewsseumigugimoirmpinbwinbwiihupporzgwgriwupowwskrwioswuozstarostwokonsulattmpccopruszkowmyspreadshopostrodakartuzyopolegminamediaustkazgorajgoraolawailawalomzawloclradombytomjaworznotargilubinkoninzagantorunkutnokepnonakloczestsopotsanokturekplockslasksklepzarowlukowmedaidgdaorgmilrelcomnomatmgsmartneteduelkgovwawsossexbiztgorysejnytychypomorzeboleslawiechomesklepsdscloudunicloudzakopanelegnicarawa-mazbydgoszczswidnikkrasnikwloclawekbielawamragowograjeworealestatebeskidykaszubymalopolskaprzeworskswiebodzinlecznadfirmaszkolawarmiagdyniamiastakazimierz-dolnymalborkswidnicadlugolekaostrolekapodlasieelblagtravelsimplesitezachpomormielecszczecinnieruchomosciwalbrzychlezajsklublinbedzinpoznanwielunmielnooleckostarachowicedkontopowiatwroclawrybniksuwalkileborkslupskgdanskostrowwlkptarnobrzegtourismwegrowkrakowglogowyou2pilanysamailwrocinfoagroautobeepshoppriviqhslapypiszlodzcfolksecommerce-shopmazurypulawyskoczowrzeszowpomorskiezgierzkaliszolkuszlowiczostrowiecsosnowiecmazowszewodzislawbialowiezazgorzeleckatowicepabianicejelenia-gorawolominkarpaczsieradznowarudaczeladzkonskowolaskierniewiceswinoujscieturystykabieszczadycieszynketrzynolsztynbialystokbabia-goraprochowicewarszawastalowa-wolapolkowicegorlicegliwiceponiatowalimanowalubartowaugustowkobierzyceopocznognieznoszczytnokolobrzegshoparenapodhalebielskoklodzkostargardcoshipatwithplayitownnamecoorgnetedugovacorgcomproestnetedugovbiznameislaprofinfoprodrechtngrokmedaaaacacpaenglawjurbarenterbarsykeeneticavocatacctcloudnsorgcomsecplonetedugov123paginaweborgcomnetintedugovnomepublidkinbarsygovx443cloudnsorgmilcomnetedugovcooporgmilcomschnetedugovnamecomcannetlibassoaemclantmcontstoreorgcomnomrecwwwbarsyfirminfoshopartsv6stackitmyddnswebspacelima-cityacincooxorgedugovbarsybrendlyhbvpsvpsspectrumlandinghostingacppmordoviamcprecbgorgmilcomspbnetintedumsknovgovbirrasmcdirmytismircloudvladimirnalchikadygeyamarinepyatigorskmyjinobashkiriaeurodirvladikavkazna4ugroznykustanaikalmykiacldmaildagestaniransmbuildcloudcanvaliaravalrwxwixdevelopmentappwritemigrationneedleverceldatabasestackitcodereplravendbsanityonporterlovableaccoorgmilnetgovcoopmedorgcompubschnetedugovservicemecomygovorggovtvmedorgcomnetedugovinfoedgfacbmlonihkutwpsryxzbdtmacfhppmyspreadshopbrandpartiorgcomfhvpress123minsidaitcouldbeworlanbibkommunalforbundfhskiopsyskomvuxkomforbnaturbruksgymnloginlineorgcomnetedugovenscaledeuusentsurgebotdaxportorgmilcomnetgovnowteleporthashbangbearlyplatformlovablebarsyshopwarebasehoplixbarsyonlinemsf5is-agitpagewawamscofigma-govgreybullcaffeinefigmacanvaceerosoltstscwputernippybarsywirechunksupportchatgptsquareomniweopensocialcpanelplaycodefusebasenotionnovecorewpsquaredpreviewjelecyonbyensrhtklivfastvpspieboxconvexmedusajsjouwwebheyflowplatformshdocsflowyloginlinemadethissourcecraftclouderarunableagentalorgorgcomartedugouvunivmeorgcomnetedugovsurveysstatichfheiyumanusdeepdynamicxs4allprojectmyfastubervibehostapp-ionosdeployagentmecoorgcomschnetedugovbizcncostoreorgmilcomneteduembaixadaconsuladokiraranohoprincipesaotomeheliohobarsystorebaseshopwaresellfyaisanityabkhaziavologdamordoviapenzalenugsochinavoiexnetspbmsknovnorth-kazakhstanashgabadkareliaarmeniageorgiavladimirnalchikivanovobukharaadygeyakhakassiakalugakrasnodarjambylaktyubinsktroitskbryanskobninskkurganazerbaijanpokrovskbashkiriatselinogradvladikavkazmurmansktulatuvamangyshlaktashkentchimkentgroznykaragandatermezarkhangelskkustanaikalmykiabalashoveast-kazakhstankaracoldagestantogliattibarsyredorgcomgobedumirenaccoorgjelasticdiscoursecleverappsrunableschacmiincogoornetonlineshopcogoorgmilcomwebnicnetintedugovbiznametestcoorgmilcomnomnetedugovorangecloudpersoindorgcomfinnatnetgovensmincomtourismintlinfox0611orgmilcomnetedugovquickconnectvpnplusnettprequalifymeaddrmyaddrntdllwadlnctvavdrk12orgmilpolbeltelcomwebgennetedutskkepgovbbsbiznameinfocoorgmilcompronetedugovbiznameinfobetter-thanworse-thansakurafromdyndnson-the-webmymailerorgmilurlcomneteduidvgovmydnsgameclubebizmeneacsccogotvorhotelmilmobiinfovodteiflgplkmsmsbcckhincndnvncoztltmkckppzpdprvcvkvlvcrkrkscxuzchernovtsyrivneyaltaodesavolynrovnolutskltdinforgcomnetedugovbizvinnicazhitomirternopilpoltavakropyvnytskyizaporizhzhiasevastopolsebastopoluzhgoroduzhhorodkharkovkharkivvinnytsiakhmelnytskyizaporizhzhecrimeaodessazhytomyrnikolaevcherkassydonetskluganskluhanskkirovogradivano-frankivskchernivtsikrymkievkyivlvivsumyzakarpattiamykolaivcherkasychernigovkhersonchernihivdnipropetrovskdnepropetrovskkhmelnitskiyneacsccogoorusorgmilcomedugovmyspreadshopno-ipbarsybarsyonlinelayershiftnh-servretrosnubapicampaignservicelugaffinitylotteryweeklylotteryraffleentrygluglugsmeaccoindependent-inquestnimsitecopropymntltdorgplcschnetgovnhsbarsyindependent-commissionindependent-reviewpolicepublic-inquiryindependent-panelconnhospindependent-inquiryroyal-commissionoraclegovcloudappscck12libaws-govccphxcclibpvtparochchtrcck12libcceatonk12coglibtecgendstmusann-arborwashtenawcck12glghcck12sealibforksolympiabainbridge-islkeyporthoquiamyarrow-pointcentraliaport-townsendsequimport-ludlowrentonsilverdalebremertonredmondsheltonbellevueport-orchardport-angeleskingstonchehalisaberdeengig-harborseattlepoulsboidmdndsddemenegacalamaiavawapailalflnmdcncscohnhmihiviwiriinmntnmocoutvtctmtgunjokakwvnvprarorasmskstxwynykyazisadninsnngosrvis-byservernamepointtoenscaledland-4-salefreeddnsstuff-4-saleazure-apinoipdatabricksappscloudnsgolffanheliohostazurewebsitesgvorgmilcomgubneteducoorgcomnetd0egvorgmilcomnetedugovmydnsiacostoree12orgmilcomnomwebgobbibrectecnetintedugovraremprendefirminfoartseducok12orgcomnethidnsadidacaionioapsonlahanamhanoicamauhueorgcompronetintedugovbizbacninhtayninhhoabinhnamdinhtravinhhaiphongvinhlonghaiduongquangnamquangtrithuathienhuequangninhbacgianghaugiangquangbinhsoctrangbentrethanhphohochiminhdanangkontumhatinhkhanhhoathanhhoahealthgialailaocaiyenbaibackanngheanlonganphuyenphuthocanthodaklakdongnainameinfovinhphucdongthapkiengiangtiengiangquangngailaichaulangsonlamdongdaknonghagiangangiangcaobangbinhduongninhthuanbinhthuanbaclieuthaibinhninhbinhbinhdinhtuyenquanghungyenbaria-vungtauthainguyendienbienbinhphuocschbizputerpubatomsorgcomnetedugovcloud66advisormypetsdyndnsxn--8dbq2axn--4dbgdty6cxn--5dbhl8dxn--hebda8bxn--80auxn--d1atxn--c1avgxn--o1acxn--o1achxn--90azhxn--55qx5dxn--uc0atvxn--od0algxn--wcvs22dxn--gmqw5axn--mxtq1mxn--12c1fe0brxn--h3cuzk1dixn--12co0c3b4evaxn--12cfi8ixb8lxn--o3cyx2axn--m3ch0j3axn--j1adpxn--90amcxn--90a1afxn--h1ahnxn--j1ael8bxn--h1alizxn--c1avgxn--j1aefxn--80aaa0cvacxn--41acaffeineexeopentunnelbotdashtelebitorgtmaccoagricorgmilnomwebnicngonetaltedugovlawnisschoolgrondaraccoorgmilcomschnetedugovbizinfoprg1-zeropseurekatritonstackitlimazeropsaccoorgmilgovяспборгкоммскбизмирсамаракрымсочиакодпроргобрупрצהלממשלישובאקדמיהองค์กรธุรกิจรัฐบาลศึกษาทหารเน็ต教育網絡組織公司政府個人닷넷한국澳门新闻澳門联通家電嘉里招聘通販닷컴삼성コムგეбгрфеюadcdbdgdidmdsdtdaebedeeegeiejekemenepereseveyegabacalamanauavapaqasazacfbfafgfnfpfwftfbgcgagggegkgngmgsgpgvgtgugilmlnlalclglplsltlhmimjmkmmmomambmcmdmfmgmzmpmsmtmgbbblbsbecccacnclcmcvctcscmhkhghchbhthphshlinikifigiaibicivisikninhnmncnbngnsnpnvntnjoionomobocoaofodorosotoptstttytatbtetgtithtmtltrusuvuaucueuguhulumunufjdjbjtjsjlkmkhkfkdkcktkukskpkgpmpnpkpjpgqaqmqiqsvtvcvbvmvlvrwpwtwzwbwcwawgwkwmwtrsrprgrfrercrbrarnrmrlrkrirhrwsusrssspsgsesbsaslsmsissxmxaxcxuypysylymykygybycyuztzsznzmzkzdzczbzazελευ世界台灣购物公益点看臺灣网络書籍在线网站手机机构大拿游戏信息台湾谷歌慈善商标香港中国餐厅网址中國商城食品微博政务移动集团公司八卦商店健康网店政府时尚佛山中信娱乐广东企业homedepotengineeringاماراتrepublicankuokgroupversicherungchannelcitadelxn--pgbs0dhxn--b4w605ferdstatebankwebsitexn--mgb9awbf亚马逊淡马锡alibabaxn--ngbc5azdxn--mgbbh1axn--45br5cyltoshibabuildworldcloudtradeguideplacespacedancemoviephoneprimesmilebiblestyleappleazurestoreskypegripexn--l1accdrivelottehorsehouseleasechasereisestadahondaomegaaetnaamicaninjanokiamediadeltavodkaedekaosakapizzaslingemailgmailtirolshelltmallfinallegaltotalhotelamfamforumrehabmusicciticricohcoachwatchboschearthfaithirishmiamiarchidubaiguccipraxiみんなストアセールcanonsalononionnikonepsonkoelngreensevencrownikanoradioaudioweiboglobopromogalloyahoociscorodeovideomangobingotokyovolvolottokyotophotosmartsportquesttrusthyattjetztadultcymrubaidutushuxn--kprw13dubankclickblackmerckgroupsharpcheapnowtvxn--h2brj9cקוםհայоргсрбмонкомбелмкдқазрусукрمصرقطرعربكومdadcfdmedwedredphdthdbidpidkrdmsdltdiceonewmeglemoerwecfageacbanbambaaaammakianraspacpaaxawtfbcgaegongingaigvigorgdogdhlmilrilonlaolloluoljllcalgalnflafltelsrlfrllplkimibmcamcombommomifmabbjcbscbwebcabnabtabmlbpubabcbbcnecincpncllcstcwtcpwcnyckfhbzhovhmoiskiobisbitcifyituipinvinwinxincbnbcnmanfangdnmenrenkpnmtnyunrunfununobiojioriohbogmofooboooooacoecoceongoproartistottnttbbtcateatlatvetpetbetnethktmitfitintjothotgotdotbotprueduicujnjyouinknhktdkappsapgapmapdnptopgopllpjmpzipvipripesqtrvdtvitvdevmovgovhivnrwlawsewnewbmwwownowhowdvrftrmtrsfrbarcartvscrseusawsupsubssbsadsddsldssasbmsmlsxxxboxfoxgmxtjxsextaxbuyflydiysoyjoyskypaydaygayxyzanzbizwebersenerpokerlameractortatarsolarລາວคอมไทยtourslocusnexuslexusgiftsbeatsboatspartspressglassswissकॉमनेटtiresgivescodeshomesgamestunesshoescardswalesloansvegastoolsdealsautosparisファッションworkssucksrocksxeroxforexfedexpartylillymoneystudyrugbytoraytoday中文网xn--unup4y天主教飞利浦新加坡enterprises我爱你嘉里大酒店christmasxn--fct429kholdingsxn--8y0a063axn--mgbx4cd0ablifestyleabogadoallstatenetbankكاثوليكxn--s9brj9cxn--gk3at1ebestbuycharityxn--55qx5dmicrosoftpropertybasketballhomegoodscorsicajewelrygallerygrocerysurgerycountrybrusselsverisignferreroxn--czr694bhdfcbankcommbanksoftbankپاكستانپاکستانnextdirectالسعوديهالعليانxn--h2brj9c8cxn--80adxhksshikshaxn--mgbai9azgqp6jcuisinellabarclayscatholicxn--kpry57dcompanyxn--xhq521bblackfridayxn--mgba3a3ejtsandvikxn--d1acj3bacademydownloadمليسياxn--j1amhxn--w4r85el8fhu5dnraipirangaathletaxn--fhbeixn--mgbqly7cvafrzuerichxn--c2br7gஇலங்கைcontractorsxn--io0a7igraphicsinsurancetemasekxn--xkc2al3hye2amotorcyclesphotographydirectoryplumbingxn--vhquvclothingtrainingcleaningwilliamhilllightingxn--mgba3a4f16ashoppingcateringeducationokinawapicturesventuresproductionsxn--9et52uwalmartഭാരതംsupportrealestatecapitalonexn--nqv7fs00emaauspostfloristdentistxn--qxamgodaddybradescobargainsmitsubishikerryhotelsxn--9dbq2axn--3pxu8kimmobilienxn--fjq720axn--mgbtx2bholidaymckinseymadridbusinessbuildersxn--4gbrimмоскваالسعودیةcoffeedegreelacaixapartnersalsaceofficeabbvievoyageorangegeorgeonlinechromemobilekindlegoogleoraclecircleschulesecureinsurexn--mgba7c0bbn0aestatexn--mgbc0a9azcgcruisehangoutxn--vuq861bxn--42c2d9arexrothfirestoneuniversityxn--nnx388alifeinsuranceextraspaceонлайнvermögensberatersoftwarexn--fiqs8sxn--mgbab2bdxn--w4rs40ltiendaभारतम्africatoyotaotsukasakuracameracreditcardnagoyaconsultingnetworktheatermonsterprogressivepioneerxn--55qw42gracingdatingvotingvikinglivinggivingxn--bck1b9a5dre4cbrotherweatherjoburgفلسطينlplfinancialxn--clchc0ea0b2g2a9gcdfutbolschoolsocialglobaldentalwoodsidechanelairtelmatteltravelrealtorwebcamstreamభారత్unicomalstomxn--nodexn--6frz82gmuseumfurniturexn--rvc1e0am3exn--mix891faccenturexn--11b4c3dismailineustardiscountquebeccomsecclinicservicesxn--y9a3aqxn--c1avgswatchchurchsearchالاردنmarketingcontacthealthmonashshoujisanofitaipeiamericanexpresssuzukiアマゾンクラウドポイントbhartiグーグルxn--mgberp4a5d4armemorialxn--1qqw23alondonmormoninstitutevisionbostonnortoncouponmaisonamazonvirginberlindesigndurbanolayannissananquanhitachikaufengardenreisenbayerntechnologydatsunxn--90a3aclatinocasinostudiophysioxn--ngbe9e0apharmacytattootaobaoaramcoexpertreportabbottdirectselectimamatfairwindspictettargetmarketintuittravelersinsurancecreditdupontryukyusuppliesxn--tckwebnpparibasschmidtmerckmsdyodobashirestaurantbridgestonecricketxn--fpcrj9c3dbostikbroadwayattorneylefrakemerckxn--fiq228c5hscareersfarmerswinnersflowersxn--wgbh1cguitarsxn--54b7fta0ccxn--p1acfmakeupgalluplandroverxn--kcrx77d1x4agoldpointbauhausxn--mgbayh7gpahiphopplaystationxn--mgba3a4fraxn--eckvdtc9dhyundaixn--gckr3f0fistanbulticketsmarketsflightschintaireviewsxn--3e0b707ewindowsxn--fiqz9sfinancialxn--fzys8d69uvgmابوظبيdiscoverreviewবাংলাxn--5su34j936bgsgmoscowobserverapartmentsдетиارامكوсайтeurovisionxn--i1b6b1a6a2exn--xkc2dl3a5ee0hتونسموقعبارتڀارتشبكةعمانبيتكعراقreadkredbondlandbandfundfoodprodgoldfordtubecafesafelifeggeeieeefreefagepagegugezonewinememenamegamesaleablebikenikelikecarecbreherefiresaveloveliveblueartedatesitevotecaseluxebofamodaltdaasdatiaayogasinavanashiaasiajavabbvatevavivadatazaraarpacasavisasncfprofmaifsurfgolfdvagsongbingpingwangkpmggoogblogpohlfailcooldellcalldeallidlsarlfilmteamroomfarmimdbarabclubhdfcicbchsbcgmbhrichtechfishdishcashminiernikddiaudiwikimobitaxicitikiwidesiqponskinloanakdnwienopenporncerntownimmolimoolloinfonicofidolegosaxozeroaerovivoautovotomotofastbestresthostpostnextlgbtchatseatgiftmeetdietreitmintrentgentspotscotguruitausohumenucyoubanklinkpinkdclktalksilkbookseekworkrsvpaarpjeepshopcoophelpcamppccwshowbeerstarruhrflirweirhaircarsparsjprshausplusnewstipstoysjobskidsfanspicsdocsxboxamexsexynavycitysonyarmyallybabyplaydeliverybuzzgbizlamborghiniphilipsලංකාಭಾರತfitnessexpresslanxesspfizercenterwalterlawyersoccercareerkosherbrokerlockerdealerdoctorauthorxn--mgbqly7c0a67fbcvermögensberatungjaguarxn--pssy2uxn--hxt814eflickrrepairrogersairbusxn--mgbai9a5eva00beventsyachtsxn--t60b56aভাৰতভারতभारतभारोतviajeshermeshughesxn--j1aefसंगठनvillasଭାରତclaimshotelsભારતzapposphotosjuegoscondostatamotorsgratistennisਭਾਰਤtkmaxxtjmaxxschaeffleryandexxn--80aswgrealtysafetybeautyluxuryxn--3ds443gsupplyfamilyxn--o3cw4hhockeysydneyxn--90aenissayalipayenergycomputeragencyxn--rovu88b電訊盈科xn--gecrj9cstatefarmaccountantaquarelleolayangroup香格里拉xn--p1ai组织机构xn--1ck2e1bxn--mgbt3dhdschwarzموريتانياabudhabinowruzkomatsufujitsuhospitalxn--80asehdbxn--mgbtf8flxn--j6w193gxn--yfro4i67oprudentialxn--flw351ecruisescoursesrecipesxn--e1a4cferrarixn--ses554gxn--wgbl6awatchesstaplessinglesxn--mgbcpq6gpa1axn--otu796dpropertiescreditunionxn--mgbah1a3hjkrdstockholmhisamitsuالسعوديةstcgroupdomainsoriginscouponsbloombergclubmedfroganslimitedxn--80aqecdr1aexposedinternationalequipmentbarclaycardxn--q7ce6axn--mgbi4ecexpprotectionassociatesconstructionxn--cck2b3bxn--45q11candroidfoundationישראלxn--mgbca7dzdocliniqueboutiqueengineerxn--qxa6asystemsfirmdalefashionauctionxn--nqv7finfinitirentalsreliancetradingweddingfishinghostinggentingbookingcookingxn--3hcrj9cgraingerxn--czrs0tdemocratsamsungyokohamaxn--h2breg3evexn--nyqy26alundbeckmelbournevacationssolutionsfrontierxn--vermgensberatung-pwbmanagementxn--cg4bkixn--mgb2ddeslincolnhamburgsandvikcoromantblockbusterairforcebarefootxn--4dbrk0ceinvestmentsfeedbackcommunityxn--ngbrxالبحرينdiamondsamsterdamhealthcareredumbrellaxn--mxtq1mxn--2scrj9cagakhanxn--mgbpl2fhкатоликcaravanசிங்கப்பூர்richardlimortgageamericanfamilyxn--fzc2c9e2cscholarshipssaarlandxn--imr513nvlaanderensamsclubgoodyearkitchenஇந்தியாweatherchannelallfinanzxn--kput3iالسعودیۃxn--90aisxn--efvy88hالجزائرxn--mgbaam7a8hexchangejpmorganxn--tiq49xqyjfidelitysecurityxn--mk1bu44cwanggouxn--fiq64bxn--6qq986b3xlxn--mgbbh1a71exn--80ao21amarshallsxn--5tzm5gtravelerspanasoniclatrobeyoutubeaccountantsxn--rhqv96gxn--cckwcxetdanalyticsxn--ygbi2ammxبازاربھارتسوريةorganicfreseniusسورياxn--9krt00axn--qcka1pmcxn--jlq480n2rgdeloittesciencefinancexn--jvr189mxn--30rr7yhomesensehotmailbaseballfootballleclercboehringerxn--q9jyb4cxn--mix082fاليمنهمراهpolitieسودانايرانایرانnetflixyamaxunxn--lgbbat1ad8jcollegestoragecapetowncolognekerrypropertiesxn--mgbgu82axn--ogbpf8flxn--czru2dwhoswhociprianilasallexn--g2xx48cforsalebanamexaudiblexn--vermgensberater-ctbxn--zfr164bericssonvanguardxn--45brj9cindustriestheatremarriottxn--3bst00mcomparexn--mgberp4a5d4a87gcapitaldigitalالمغربbarcelonashangrilaxn--d1alfcalvinkleinwwwcitysapporokawasakinagoyasendaikobekitakyushuyokohamackjp`,
  Di = String.prototype.charCodeAt,
  Oi = Si.length,
  ki = wi.length,
  Ai = new Uint32Array(ki),
  ji = new Uint32Array(ki),
  Mi = new Int32Array(Oi).fill(-1);
for (let e = 0, t = 0; e < Oi; e += 1)
  for (let n = Ci[e]; n < Ci[e + 1]; n += 1) {
    Ai[n] = t;
    let r = t + wi[n],
      i = 5381;
    for (let e = r - 1; e >= t; --e) i = (i * 33) ^ Ei.charCodeAt(e);
    ((ji[n] = i >>> 0),
      wi[n] === 1 &&
        `orgmilcomschnetedugovdrrformsfeedbackofficialaccoorgmilschnetgovmagazinemediaunioncargopilotgroupcaarespressworksaerodromeworkinggroupair-traffic-controlaircraftaccident-preventioneducatormarketplaceambulanceinsurancecateringairportrepbodyenginesoftwaremodellingair-surveillanceconsultingchartertrainermaintenanceservicesdesignflightskydivingfreightassociationstudentgroundhandlingdgcafuelclubtaxicrewshowballooningexpresstraderbrokerauthoragentsairtrafficjournalistsafetyconsultantmicrolightaccident-investigationparachutingequipmentproductionfederationrecreationscientistnavigationengineertradingglidingleasingresearchpassenger-associationentertainmentparaglidinghangglidingaerobaticrotorcraftemergencycertificationgovernmentaeroclubexchangelogisticschampionshiphomebuiltcouncilconferencecontrolairlinecivilaviationjournalorgcomnetedugovcoorgcomnomnetobj*appsofforgcomnetuwukiloappsrelumesiteairoappdevsframerorgmilcomnetedugovcoradio2naorgcomnetcommuneedogpbcoitgvorgedugovspreviewfrontendrelayononstagingauthcloudsandboxupid*mtls*privatelinktypedreamdeveloperbravemochawindsurfaivenmirenupsunwnextbegetngrokclerkwale2bwebcsbrunsoftrputercrbtsflutterflowcloudzyrospawnbasesliplanemodelencelambforgeshiptodaymagicpatternsnetlifyhostneyondigitaloceanrailwayhostedclaudepymaiahasurabotdashretoolvercelgithubluyanigadgetreplitcloudflaretelebitedgecomputeevervaultexponyatnoopstrwencrpplxzeaburwasmerframerzeropsaiwebinfrarocketpreviewmythexconvexmedusajsspritesagilevibesonherculeseasypanelstreamlitglideossnowflakefastedgemesserliloginlinehackclubcodepennorthflankbase44corespeedstaticrunngrok-freeblacktopsclerkstagelovableon-fleek*us-west-3ap-south-2us-central-2us-central-1eu-central-1ap-south-1us-west-2us-east-2eu-north-1ap-north-1us-west-1us-east-1*rcloudintsegorgmilcomgobbetnetintedugovturmusicasenasamutualcoopv6dnsip6uriurnin-addre164homeirisgovdixdaemoncloudnssthwien*inexexkunden4accogvormymyspreadshop4lima2ixortsinfofuturecmsfuturehosting12hpprivfuturemailinglima-cityfunkfeuer123webseitednshomemelmyspreadshopcloudletswasantqldvicactnswtascatholicwasaqldvictasidwasantozqldorgcomvicasnactnetedugovnswtasconfcomairflowlambda-urltransfer-webapptransfer-webappairflowtransfer-webapptransfer-webapp-fipstransfer-webappeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1privatenotebookstudiolabelingnotebookstudionotebooknotebook-fipslabelingnotebookstudionotebook-fipsnotebookstudio-fipsnotebook-fipsnotebookstudionotebook-fipsnotebookstudioeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2experimentsus-gov-west-1us-gov-east-1ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1onrepostsagemakercopporgmilcompronetintedugovbiznameinfoshoprsorgmilcomnetedugovbrendlyresolvenzauscotvstoreorgcomnetedugovbizinfoidacaicoittvorgmilcomschnetedugovinfocloudezproxysiteacmymyspreadshopkuleuvenwebhostingtransurl123websitecloudnsinterhostsolutionsddns5476103298edgfacbmlonihkjutwvqpsryxzbarsycoororgcomedumyftpno-iporxcloud-ipfor-somemmafanfor-morewebhopselfipjozidyndnscloudnsdscloudfor-thefor-betteractivetrailcoeconorestooteorgcomeconeteduassurmoneyafricaarchitectesrestaurantloisirstourismavocatsinfoagrounivcoorgcomnetedugoviatvdeportesaludtksatorgmilcomwebgobnetinteducienciaboliviarevistacooperativaempresanombreindustriamusicapatriamedicinademocraciapoliticapuebloindigenaplurinacionalarteblogwikiinfoagrotransportenoticiasprofesionalacademiaeconomiaecologiamovimientotecnologianaturalpagesappsgroksailsimplesitecepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesmscepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesms*biaamfmtcmptvfeirasampajampanatalbelemananiradiog12medindfndbmdtrdthepoaggfjdfdefinfenflegsegongengcngorgzlgslglogppgmillelqslcimcomnomadmjabimbbibbsbabcrectecsjcetcpscpvhudieticriapipsiecnbiorioecogeoteoodoproatoartfstmatvetdetbetnetcntnotfotgrueduajuespappreptmpemparqsrvadvdevgovntrturagrjorfarjusmusdesvixxyzcozfozslzbhzmaringasantamariacampinagrandegoianiasorocabafloripasaobernardocuritibaboavistarecifeaparecidasaogoncasalvadorcuiabamorenamacapalondrinacontagemsocialfortalmaceioleilaoosascoriobranconiteroi9guacutcheblogflogvlogwikitaxicoopmanauspalmascaxiasjoinvillebaruericampinassantoandreribeiraoriopretoweorgcomnetedugovv0windsurfshiptodaycloudsitecomeaccoagricorgnetgovshopofmilcomgovmediatechzacoorgcomnetedugsjgovmydnspenfnlabnbmbgcbcqconcontnuyksknsmyspreadshopno-ipawdevboxbarsyonidatemfuinabusavinstanceseceuguukussryzespawnpvfloccsxcloud-ipmyphotosfantasyleaguetwmailcleverappsscrappingccwucloudnsftpaccessgame-serverccgovobjectsrmalpgcust*svcalp1aeappenginermalpgmyspreadshop4lima2ixsquare7cloudscale123websitefirenet12hpflowgotdnslinkyard-cloudcloudnslima-citydnskingobjectstorageedaccogooruskzorgcomnetinteduxyzaéroportxn--aroport-byaassogouvcomilgobgovcloudnses-1eu-west-1us-east-1euvipit1eurarubait1s3lbwebsites3websiteru-spbru-mskelasticcsrunstnukukcaukusnl-ams-1fr-par-1fr-par-2functionsnodess3ddlwhmrdbfnck8sifrs3-websitecockpitscblmgdbdtwhkafkpubprivs3ddlwhmrdbk8sifrs3-websitecockpitscblmgdbdtwhkafks3ddlrdbk8sifrs3-websitecockpitscblmgdbdtwhkafkk8sscalebookpl-wawfr-parnl-amsbaremetalsmartlabelinginstancesdechk2kuleuvenlaravelvoorloperurownoxazapscwhstgrvaporonline-serverobservablehqelementorantagonistreclaimhostneyjoteluluencowayjelasticmatlabmagentositetrendhostingaxarnetjenv-arubajelejotehostravendbemergenttrafficplexconvexkeliwebserveboltbegetcdnstaticson-rancherprimetelonstackitunison-servicesdnshomeinfusion-ailinkyardbarsyjelecloudnscocomnetgovmycn-northwest-1cn-north-1s3s3-accesspoints3-websites3s3-accesspointrdsdualstacks3-deprecatedemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspoints3s3-accesspointrdsdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicn-northwest-1cn-north-1cn-northwest-1ebcomputeelbcn-north-1airflowcn-northwest-1cn-north-1oncn-northwest-1cn-north-1amazonawssagemakeramazonwebservicesdirectasgdsdhehahljlnmhbacscahqhshhihnlnynsnmofjbjzjxjtjhkcqtwgsjssxnxjxgxxzgz網絡网络公司orgmilcomnetedugovxn--55qx5dcanva-appsxn--io0a7iquickconnectcanvasitekhsjxn--od0algcanva-codemyqnapcloudsrvrlessclustersrealtimestorageleadpagescarrdcrdorgmilcomnomnetedugovhidnssupabaserdpareplmypiumsoxmitotaplpagesfirewalledreplitowodevwebview-assetsvfswebview-assetss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9consent-portals3s3-accesspointdualstackanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstacks3-deprecateds3-websitebedrock-agentcores3-object-lambdaexecute-apibedrock-agentcores3s3-accesspoints3-websites3-accesspoint-fipss3-fipss3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9vfss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1us-northeast-1ap-southeast-1me-south-1af-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1mrapaccesspoints3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3eu-west-3ap-south-2eu-south-2computes3-ap-northeast-2elbrdss3-ap-east-1s3-sa-east-1s3-us-gov-west-1s3-eu-central-1s3-ca-central-1eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3s3-website-us-west-2s3-website-eu-west-1s3-external-1eu-central-1me-central-1ca-central-1il-central-1s3-us-west-1s3-eu-west-1s3-website-sa-east-1s3-website-ap-southeast-2ap-northeast-1ap-southeast-1s3-us-west-2s3-eu-west-2me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2s3-website-ap-southeast-1s3-1s3-globals3-ap-northeast-3eu-north-1airflowap-southeast-2s3-us-gov-east-1s3-fips-us-gov-east-1s3-me-south-1s3-ap-south-1ap-northeast-2s3-website-us-west-1ap-southeast-5s3-eu-north-1s3-ap-southeast-1s3-website-us-gov-west-1compute-1s3-eu-west-3us-gov-west-1s3-website-ap-northeast-1us-gov-east-1s3-fips-us-gov-west-1s3-website-us-east-1s3-ap-southeast-2ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3-us-east-2s3-ap-northeast-1authauthauth-fipsauth-fipseu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1eu-west-3eu-south-2ap-southeast-3eu-central-1ca-central-1ap-northeast-1ap-southeast-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5eu-west-1us-east-1ap-east-1sa-east-1csrsites*sharedframeservicesbuilderstg-builderdev-builder*ociocpocsazuregcpawsdemoinstanceeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1previeweu-4us-4us-1eu-1us-2eu-2us-3eu-3s3-websitekrkrobjectprivateobjectkrkrskrkrsobjectkrprivateobjectkr-privatecomputepaasrag-cloudrag-cloud-chjcloudjcloud-ver-jpcdemonodebalancermembersipeuxvsoncillaocelotonzayalilynxsphinxfentigercustomercaracalsgkrobjectstoragedesgkrusobjectkrkr-naverkr-naver-devkrprivatewebsiteobjectkr-naverkr-privatekr-naver-devjpjpkrjp4jp5s3-website-jpjpkrjp4jp5objectprivateobjecto365cloudstaticxendevapp001testcode-builder-stgplatformmediasiteprojedrydpagesstagingjsx0desazacncoitrueu4uhkukgrbrushatenadiarymyspreadshopfrom-flfrom-wvwebspace-hosttheworkpchatenablogcursorusercontentservesarcasmapplinzisakuratanwixsitefin-ncloudstoragegov-ncloudstorageappchizigiizeis-into-carsdnsiskinkyadobeaemcloudis-a-therapistpgfogmyvncdojinis-an-actress1kappfldrvkozowqa2jpnmexprgmrfirewall-gatewaydynnscafjsfbsbxooguyfrom-gawoltlab-demois-a-anarchistwiardwebteaches-yogadattowebtb-hostinglive-websiteservegamegotpantheonfrom-nhsubsc-payfrom-ohvipsinaappfrom-cadyndns-officeztna-dingtalkhomelinuxfrom-mahercules-appservebbsstreakusercontentfrom-okfrom-wyfastly-terrariumis-a-llamaqualyhqportalserveexchangeon-vaporvivenushopciscofreakgrayjayleaguesmetaaiusercontentfrom-iais-a-libertariansaves-the-whalestaveusercontentyolasiteoperaunitepoint2thisis-a-catererclaudeusercontentlinodeusercontentfrom-vagithubusercontentsells-for-lesshosteurcanva-appsplaystation-cloudddnsfreefrom-pafrom-prfrom-waddnskingoutsystemscloudhotelwithflightmydattois-a-nascarfanmydbserverminiserverdamnserverservehumouris-a-playerfrom-nvfrom-nmemergentagentgentappsamplifyappfrom-kyis-an-accountantnfshostserveircfrom-akpythonanywherestackhero-networkpostman-echolikescandydyndns-mailobservableusercontentserveftpfreeboxosfrom-utcdn77-storageamazonawsneat-urlnclouddyndns-serverlinodeis-a-teacherfrom-vtgleezemythic-beastsus1-pleniteu1-plenitla1-plenitpaywhirlservecounterstrikejdevcloudhealth-carereformis-into-animegoogleapisis-a-painterafricaisa-hockeynutatmetais-an-actora2hostedis-a-democratdatadetectest-le-patrondigitaloceanspacesonhomemadeis-a-designeris-a-hunterlinodeobjectstemp-dnsissmarterthanyoufrom-arsimplesiteevennodetownnews-stagingis-a-liberalgooglecodejelasticservemp3qualyhqpartnerdyndns-free1cooldnsest-a-la-masiondrayddnsdynuddnsfrom-orfrom-miis-a-bloggerfrom-himydobisscanvacodeis-an-engineerest-a-la-maisonupsunappfreshasitedevinappswafflecellmyasustorwpenginepoweredfrom-ctservep2psame-appmyshopblocksthingdustdataaspirethemeslikes-piediscordsezis-with-thebandlpusercontentis-leetshopitsite3utilitiesis-a-personaltrainersinaappladeskis-a-cheflogoipselfipbase44-sandboxnospamproxyalibabacloudcsmesswithdnsphronusercontentauthgearappsiamallamawithgooglelutrausercontentmochausercontentframercanvasmytabitdyndns-homew-credentialless-staticblitzcpserverdiscordsaysis-a-nurseappspotatlassian-isolated-3premotewdfrom-mtwixstudiocode0emm180rmyactivedirectoryawsappsmytuleapdnsabrpolyspaceqbuserrenderbuiltwithdarkboutirgotdnsabrdnsdopaascanva-hosted-embedawsglobalacceleratorhomesecuritypcmyiphostditchyouripclever-clouddyndns-ipon-aptibleis-a-musicianhosted-by-filessecuritytacticsappspaceusercontenthomeunixstrapiappsame-previewcf-ipfsmycloudnaselasticbeanstalkis-certifieddontexistkasserverik-serverdrive-platformatlassian-3pfirebaseappncpstorageherokuappawsapprunnerbarsycenteris-a-cubicle-slaveservehttpmyshopifyis-a-guruquicksytessiiitesorsitesmagicpatternsappis-a-cpameteorappfrom-wiis-a-rockstarbumbleshrimpdattolocaldatabricksappsreadthedocs-hostedfrom-rifamilydsdyndns-picsmyoxypagesplesknsbplaceddnsaliasdynaliasdyndns-remotedoomdnsip-ddnsblogdnsis-a-doctorroutingthecloudamazoncognitobarsyonlinedsmynasddnsgurucloudflare-ipfsdeus-canvasfrom-idsmushcdnpagespeedmobilizergcorecdndyndns-at-homeunusualpersonhosted-by-previderis-a-republicandyn-o-saurstreamlitappworkisboringonthewificprapidqualifioappis-uberleetis-slickgetmyipwpdevcloudtypeformdyndns-at-workgentlentapismynascloudw-corp-staticblitzfrom-ingeekgalaxyservebeerfrom-mdonrenderspace-to-rentaivencloudappspacehostedwafaicloudcodespotblogspotatlassian-3p-us-gov-modfrom-ndfrom-msis-a-techieis-a-studentcustomer-ociis-a-photographerdurumisfrom-ksmassivegriddyndns-wikiis-an-entertaineris-a-hard-workermysecuritycameraprairielearn-user-contentfrom-mnrackmazedyndns-blogis-a-bulls-fanwritesthisblogfreemyipsimple-urlfrom-sdninjaneer-sitesreservdauthgear-stagingest-mon-blogueuris-into-gamesrice-labsxtooldevicesakurawebis-an-anarchistoraclecloudappsdyndns-worksells-for-urhcloudfrom-dcfastvps-serverwpmucdnis-a-geekscrysecfrom-txis-into-cartoonsmodelscapetrycloudflarelocaltonetstreak-linkbalena-devicesfrom-njforgeblocksfreebox-oswebadorsitefrom-ncdoesntexisthobby-sitestreaklinkshomesecuritymacshipstaticownprovidertuleap-partnersdattorelaywphostedmailservequakeis-a-socialistservehalflifepivohostingdynuhostingquipelementsw-staticblitzdyndns-webfrom-deproject-studyis-not-certifiedhercules-devis-a-financialadvisoramazonlightsailservepicsis-a-greenloseyouripfrom-ilwithyoutubemwcloudnonprodwiredbladehostingdnsdojofrom-tnpixolinomyqnapcloudncloudstorageis-an-artisthostedpiis-a-landscaperauiusercontentoaiusercontenton-forgeis-a-conservativedreamhostersnet-freaksapps-1and1is-goneencoreapiwordsmithmcpcontentfastly-edgefrom-nesalesforcefrom-scdeployagentoraclegovcloudappsfrom-alis-a-lawyercechirevultrobjectsstufftoreadisa-geekddnsgeeklovableprojecttry-snowplowfrom-moblogsyteis-a-bookkeepernogmyforumravendbmyboxdeelementoredsaacficogoorinforgcomgobnatneteduidstoreorgcomnetintedudevnomepublorgcomneteduathgovtestscalculatorspaynowinfoquizzesresearchedcloudnsfunnelsassessmentsjscaleforcetmacltdorgmilcompronetgovbizpresseklogesrsccloudcustomfltusrcloude4corealmgovmunicontentproxy9metacentrumdyndyndyndnsdynpagespages-researchitionoccustomercomymyspreadshopipv64diskussionsbereich4limacomrubgov2ixfirewall-gatewayddnssspdnsbarsykeymachinesquare7myhome-serverspeedpartnercommunity-proschuldockxenonconnectgünstigliefernbwcloud-os-instancedyndnssecmy-routerxn--gnstigliefern-wobin-butterl-o-g-i-nisteingeekin-dslin-berlinin-brbfuettertdasnetzleitungsenin-vpnlcube-serverdyn-ip24logoipdyn-berlinruhr-uni-bochum12hpgoipsrvdnsfruskygit-repossvn-reposinternet-dnsgünstigbestellenhome-webserverxn--gnstigbestellen-zvbbplacedheimdnscosidnswebspaceconfiglima-citydyndns1istmeinvirtualuserschulplattformmy-gatewayddnsseclebtimnetztest-iservmein-iservvirtual-userhome64iservschuletaifun-dnstraeumtgeradeschulserverdynamisches-dns123webseitednshomehs-heilbronndnsupdaterbssgraphicdwadpdwdaepeweaawapaafpfwfabwbpbacwcpcciwebuserapiobjectssites*teamst3r2lpuncldabymebravepanelngrokiservstglclcrmerpflypagesbarsyvivenushoplocalcertlocalplayerbearbloggatewaydeno-stagingis-not-ais-a-goodbotdashvercelmocha-sandboxplatter-appreplitgithubpreviewworkersinbrowserevervaultis-ahrsndenoxmitmodxmyaddrstorageapipayloadgrebedocruncontainersreliantlabsstgstagelclstageloginlineis-a-fullstackcodepenreliantpreviewngrok-freeis-coolpagelemonstoragewebharemediatechlibp2pdiscoursecomyspreadshopstoreregbiz123hjemmesidefirmcoorgcomnetedugovsldorgmilcomwebgobartnetedugovtmorgpolcomsocartnetedugovassoagrondiscoodontk12medcuegyecpaabgengorgmilgalsaltulcomadmesmgobpubdocmonfindgnriouioproartlatvetnetfotedulojgovntrturibrbarxxxofficialbasechefprofmktgpsictechinfoarqtcontdentrrpppsiqgit-pagesritmedfieorgcomlibprieduaipgovriikmeactvsportorgmilcomscieunnetedugovnameinfopintouchtawktotawkmyspreadshoporgcomnomgobedu123miwebcomputeorgcomnetedugovbiznameinfocognito-idptransfer-webappeusc-de-east-1onjelasticnxaspdnsbarsydirectwpdeuxfleurstransurldogadoprvwcloudnsamazonwebservicesdnshomeuserpartycokoobinmkmspaceviewfidymyspreadshopalandkapsiikixn--hkkinen-5wacloudplatformhäkkinen123kotisivuidacorgmilcompronetedugovbiznameinforadioorgcomneteduusercocomexperts-comptablestmmyspreadshopgretaprdcomnomynhccifbxoshuissier-justicenotairesaeroportfreeboxoson-webavocatassoportgouvkdnschirurgiens-dentistes-en-franceavouesfbx-os123sitewebveterinairechirurgiens-dentistespharmacienchambagrimedecinfreebox-osdediboxgoupilexportmszicpyicpvicppleysheezypagesedugovcnpyorgcomcybllcpvtnetedugovtnxonlineschoolddnsdaemond6atcopanelorgnetplybotdashstackitkaasorgmilcomnetedugovbizmodltdorgcomedugovcoorgcomneteduappwriteacorgcomnetedugovcloudtranslateusercontentorgcomnetedumobiassoorgcomnetedugovbarsysimplesiteindorgmilcomgobneteduorgcomwebnetedugovguaminfonxhra教育敎育網絡网絡组織組織网络網络组织組织公司政府個人个人箇人ltdorgcomincneteduidvgovxn--uc0ay4axn--55qx5dxn--mk0axixn--io0a7ixn--uc0atvxn--zf0avxxn--lcvr32dxn--od0algxn--wcvs22dxn--gmqw5axn--od0aq3bxn--mxtq1mxn--ciqpnxn--tn0agxn--gmq050iorgmilcomgobnetedufngocdnappvoatixportiservwp2tempurlfreesitewpmudevmyfastgadgetcloudaccessjeleambahalfboltfastvpsemergenteasypanelopencraftizcombrendlynamefromrtpersoadultmedorgpolrelcomproartnetedufirminfoassoshopcoopgouvtmcomediahotelforumvideosportorgsexagrargameslakaseroticaerotikatozsdereklamcasino2000filmsuliinfoboltshopprivnewsszexcityutazasjogaszkonyveloingatlaneacaicogoormyᬩᬮᬶmilwebschnetkopbizzonedesaponpesxn--9tfkymyspreadshopgovmytabittabitorderravpageaccok12idforgnetgovmuniltdplcaccotttvorgcomnetmeca6g5gpgamubacaicniocoukuptverdruscsdelhiindorgmilcomwebnicfingenpronetintedugovresbizbiharbarsyinternetbusinessschooltravelsupabasealumnigujaratfirminfoaeropostbankcoopindevscloudnsno-ipbarsybarrell-of-knowledgebarrel-of-knowledgensupdategroks-thisdnsupdatefor-ourknowsitalldvrcammittwalddynamic-dnsv-infowebhopselfipdyndnshere-for-moreilovecollegemayfirstforumzcloudnsmittwaldservertypo3servergroks-theeusekd1cdndyndnsidrawsainaueuapjpusstagemocksysdevicesclientcustreservdcustdevdisrecprodtestingcowzbeebyteutwenteboxfusebravepstmndedynngrokorgmilcomnomnetedugovqcxqzzbarsythingdustmailerpagemo-siemensrb-hostingfh-muenstergitbookbluebitecloudbeesusercontentnodeartterramindkiloappsforgerockdarklangresinstagingapigeebubbleb-datascryptedhypernodedappnodepantheonsitegitlabgithubkeeneticvirtualservercleverappshostyhostingon-rioedugitticketstelebitwixstudioon-k3sicp0icp12038jeleqotolairbubbleappsmyaddrstolosmyrdbxwebflowdrive-platformbeagleboardhasura-applolipopdefinimavaporcloudmusicianwebflowtestazurecontainerresindevicereadthedocsloginlineeditorxmoonscalesandcatsbasicserversubscribepagewebthingsbrowsersafetymarkbeebyteappbitbucketidaccovistablogorgschnetgovxn--mgba3a4f16axn--mgba3a4fraarvanedgeايرانایرانjclaspeziapdudcefegelemeperetevebacanatavaparasabgagfgogrgpgalclblimfmrmcbmbvbfclcmcvcrcpcchlimifibicivipirisimncnbnanenrnpntnnolomobocoaogorosopotoptvtatctbtmtltotpusulunutpspapaqsvpvvvtvavvrtrsrprgrfrcrbrarorkrvstsssbscsmsispzczbzbozen-suedtirolmyspreadshopxn--bulsan-sdtirol-nsbxn--valledaoste-ebbtrentinoaltoadigetrentin-sued-tirolxn--forlcesena-c8axn--forl-cesena-fcbxn--bozen-sdtirol-2obtriestetrentinsuedtiroltrentino-s-tirollecceudineaostesienaparmaluccapaviagenoapaduaaostamonzaabruzzoternirietiturinmilanbozenlaziofermoleccocuneonuoropratola-speziavdataaligfvgpugmolcalcamlomumbsicpmnvenvaoedugovabrsarmaremrbastoslazibxosfirenzetrentinosüdtirolval-d-aostavalle-aostamessinacremonaravennatoscanatrentin-suedtirolbolognacalabriaurbinopesarofriuli-v-giuliaogliastraxn--valle-aoste-ebblaquilaandriatranibarlettasyncloudxn--valle-d-aoste-ehbaostavalleyvalled-aostatrentino-alto-adigevallee-d-aostexn--balsan-sdtirol-nsbpistoiasicilialucaniacataniaiserniaperugiabresciaveneziagorizialiguriaimperiabulsan-suedtirolbalsan-suedtirolbarlettatraniandriaxn--trentino-sdtirol-szbforlì-cesenatuscanyvallée-d-aostemantovavallée-aostecasertapiemontevalleaostaval-daostafriulivgiuliatrevisoforli-cesenavalléedaosteferrarapescaravald-aostatrentino-altoadigefriuli-vegiuliavallee-aostecarboniaiglesiastarantomediocampidanovalleedaostetrentinosud-tirolcampobassotrentinsüd-tiroltrentinosüd-tirolmonzabrianzatrentino-südtirolxn--trentino-sd-tirol-c3bpotenzacosenzavicenzaemiliaromagnavenicefrosinonemarchepordenonetrentinosued-tirolvaresemolisevalléeaostefriuli-veneziagiuliabasilicatalatinaanconasavonaveronamodenabiellabolzano-altoadigepugliafoggiaumbriatrentino-stirolgenovapadovamateranovararagusapiacenzatrentinostirolvalleeaostetempio-olbiasudsardegnatrentinsudtirolmassa-carrarafriuliveneziagiuliatrentinosuedtirolandria-barletta-tranitrapanixn--cesenaforl-i8amaceratacaltanissettaascoli-picenobrindisicarraramassacagliaririmininapolivibo-valentiachietibulsan-sudtirolbalsan-sudtiroltrentino-a-adigebulsanbalsaniglesiascarboniamilanotorinoteramodell-ogliastraarezzotrentinoalto-adigerovigotrentovenetoiglesias-carboniatrentino-sud-tirolaltoadigereggio-emiliareggio-calabriasardegnatranibarlettaandriapiedmontxn--sdtirol-n2amedio-campidanotrentino-süd-tirolfriuli-vgiuliafriuli-ve-giuliaromeennaromapisa32-b16-b64-blodiastibarineencomonaplesforlicesenailiadboxosalessandriasicilytrani-barletta-andriaxn--trentin-sdtirol-7vbpesarourbinotrentinsued-tirolcesena-forliforlìcesenaemilia-romagnamonzaebrianzaxn--trentinsdtirol-nsbtrentinos-tiroltrentinsüdtirolvalledaostaolbia-tempiocampidanomediovibovalentiasassarivalle-daostalombardysud-sardegnafriulivegiuliareggioemiliamonzaedellabrianzaalto-adigevercellitrentin-sudtiroltraniandriabarlettatrentino-sudtirolascolipicenobozen-südtirolfriulive-giuliaflorencexn--cesena-forl-mcbcarbonia-iglesiasaosta-valleycarrara-massadellogliastratrentinoa-adigexn--valleaoste-e7apesaro-urbinoxn--trentinosdtirol-7vbxn--trentin-sd-tirol-rzbxn--trentinsd-tirol-6vbtrani-andria-barlettatrentin-süd-tirolxn--trentinosd-tirol-rzbgrossetomonza-e-della-brianzasüdtirolreggiocalabriatrentinoaadigetrentin-südtirolverbano-cusio-ossolafriuliv-giuliaverbaniacampaniatrentino-aadigefriulivenezia-giuliasardiniaandriabarlettatranibarletta-trani-andriacatanzarooristanourbino-pesarocesena-forlìvalle-d-aostacampidano-medio123homepagesiracusatempioolbiasuedtirollombardiaavellinocesenaforlìtrentinofriuli-venezia-giuliabozen-sudtirolandria-trani-barlettabulsan-südtirolbalsan-südtirolmonza-brianzabolzanotrentino-sued-tirolbellunosalernolivornocrotonesondriodnshometrentinsud-tirolmassacarraratrentin-sud-tiroltrentino-suedtirolviterbobergamocesenaforliolbiatempiopalermobeneventoagrigentoofcoorgnetfmaitvphdengorgmilcomschnetedugovperagrikanieasukehandachitatokaiaisaikonanoharuamaobuhigashiuraowariasahiinuyamatobishimaiwakurashitarainazawatoyonegamagorimihamatoyotataharakariyayatomioguchikomakimiyoshinishiotokonamekiyosuchiryutoyohashiokazakiisshikikasugaikotakiratoeianjotogofusosetohazutsushimashinshirotakahamanisshinshikatsuhekinantoyokawaichinomiyatoyoakeodateogataakitaikawakyowahonjoogayurihonjonoshirokamiokakatagamimitanegojomeyokotekosakadaisenkazunonikahohonjyomoriyoshimisatohappoukamikoanihachirogatahigashinarusesembokufujisatokitaakitaitayanagiowanitakkomutsutsurutahirosakigonoheoirasetowadamisawanohejiaomorishingohiranairokunohehashikamitsugarushichinohehachinohenakadomarisannohekuroishisakaeisumiasahiotakiinzaiabikomatsudoyachiyomutsuzawakujukuriomigawakashiwatoganemihamanaritasakuranagaramobarahanamigawachoshishiroichoseikozakishisuikatorimidorichonankyonanfuttsuonjukufunabashinagareyamanodasosatakochuotohnoshourayasukimitsuyokaichibayotsukaidosodegauratateyamakamagayayokoshibahikariyachimatakatsuuratomisatokisarazukamogawaichikawanarashinoichinomiyashimofusaminamibososhirakoichiharaoamishirasatoikatahonaiainansaijoseiyoiyoozuuwajimaniihamanamikatamasakiuchikokihokutobetoonshikokuchuomatsuyamaimabarikamijimakumakogenyawatahamamatsunosabaeikedaobamasakaifukuiohionotsurugamihamawakasaminamiechizeneiheijikatsuyamatakahamaechizensoedaukihaomutaokawanishiogoribuzenonojosueumiokiotochikugosasagurisaigawamizumakishinyoshitomikurumekurateyamadakasuganakamamiyamanogatatakatahakataiizukakawaratagawakasuyaashiyainatsukimunakataminamitsuikishonaikurogifukuchikeisenhigashimiyakoshinguyukuhashiokagakiyamekogaongausuikahotohochuotoyotsumiyawakadazaifuhisayamatachiaraiyanagawanakagawahirokawachikujochikushinochikuhochikuzennamieotamaokumashowateneiiwakikoorinangoononishigoshimogoomotegomishimafukushimaasakawakagamiishishirakawaiitatefutabahiratayugawahanawakitakatakawamatakunimiyabukibandaihigashihironoyamatomiharuyamatsuriaizubangedatesomaaizuwakamatsuyanaizuaizumisatonishiaizuizumizakikitashiobarataishinkaneyamakoriyamainawashirotanagurafurudonosamegawasukagawaishikawatamakawaikedaogakitaruiginanenahashimahichisonakatsugawaibigawashirakawamizunamiminokamomitakekawauesekigaharatomikasakahogikitagatayamagatatajimianpachimotosuyaotsukakamigaharahidakanisekitokigujominogodoyorogifukasamatsutakayamawanouchihigashishirakawakasaharashimonitatsumagoichiyodakannakanrashowameiwakiryuotaoratomiokafujiokaitakuranaganoharahigashiagatsumatakasakishibukawaminakamikatashinatsukiyonokawabanumataannakaoizumimidorishintoisesakiuenoyoshiokakusatsutakayamanakanojonanmokutamamuratatebayashimaebashiotakekaitadaiwahongofuchukuietajimashobaramiharahatsukaichihigashihiroshimamiyoshikumanokurenakasakaseraseranishiasaminamifukuyamashinichionomichiosakikamijimajinsekikogentakeharaotobenanaeikedatohmaozoraobiraabirakyowaeniwataikibibaisharirebunerimohiroooketootarupippunishiokoppechitosefurubirahakodateshiranukakitahiroshimakushiroobihironanporoiwamizawaniikappukunneppufukushimanakasatsunaitoyourakuromatsunaiakabirakamisunagawashibechaurakawakamifuranonakatombetsuasahikawashimokawakayabeokoppebiratoriabashirisaromaatsumanumatahidakabifukamukawamikasahorokanaitoyotomisarufutsuhigashikawaishikarikitamiyoichiesashiiwanaitomariminamifuranoakkeshifuranotoyakoyakumootoineppushikaoishiraoinemuronayorohaboroashorobihororishirifujiutashinaihokutotakasuebetsuurausuassabukikonaishimamakinaiedatetoyabieinikiesanuryuoumuteshikagarikubetsuashibetsukimobetsuaibetsutobetsusobetsuembetsushimizuchippubetsurishirihokuryuhoronobeshintokutsubetsushibetsuhonbetsumombetsutsukigatakuriyamakoshimizushiriuchikutchanmurorannoboribetsukamishihorowassamushinshinotsukembuchiwakkanaikamoenaikiyosatotakinoueshikabesunagawafukagawanakagawatakikawakamikawahigashikagurahamatonbetsumatsumaemoseushirankoshishakotanimakanemashikeotofuketomakomaisandatambaitamiawajikasaiasagoshisoonoakoyashirotoyookaminamiawajiinagawafukusakitakasagokamigorikasugaharimayokawaashiyahimejiakashitaishiaogakisannantakinosumototakarazukanishinomiyashingugoshikinishiwakiyokatakaaioimikisayoyabukawanishiamagasakisasayamashinonsenkakogawaichikawakamikawatatsunotsukubaiwamaogawaasahisakaitokaioaraiitakobandodaigosuifuinaamikasumigaurakashimaomitamayachiyoshimodatetomobetoridehitachinakainashikisakuragawakasamayawaramoriyahitachiomiyanamegatayamagatahitachikamisuushikutakahagiibarakitonekoganakasowayukimihojosomitoryugasakishimotsumafujishirotsuchiurachikuseihitachiotashirosatotamatsukuriuchiharashikahakuinanaotsubatawajimakahokukawakitatsurugikaganominotosuzuuchinadakomatsuanamizunakanotohakusannonoichikanazawaiwateshiwafudaikawaimoriokaofunatohanamakikuzumakikitakamininohekunoheyamadayahabasumitaichinosekitanohatahiraizumirikuzentakatajobojiotsuchihironomiyakoiwaizumikarumaiichinohenodakujitonooshushizukuishifujisawamizusawakamaishikanegasakimannoutazukotohiraayagawazentsujihigashikagawauchinomikanonjisanukimarugamemitoyotakamatsutadotsunaoshimatonoshoakuneamamiizumihiokiyusuikinkoisasookouyamanakatanekagoshimakanoyaisenkawanabeminamitanemakurazakitarumizunishinoomotematsumotosatsumasendaioimatsudaayaseebinamiurazushinakaiodawaraiseharasagamiharahakoneaikawakaiseiatsugitsukuihadanoyamatoyamakitazamaoisochigasakininomiyayokosukakamakuraminamiashigarafujisawasamukawakiyokawahiratsukayugawaraokawaumajikochitsunootoyoakiinonishitosayasudahidakamiharasakawaniyodogawahigashitsunokagamigeiseisusakiotsukinaharisukumomurototosakamiochitoyotosashimizumotoyamanankokunakamurakitagawayusuharaogunichoyoukiasoutoozugyokutoamakusamifunetakamoriyamagaminamataminamiogunikikuchisumotoyamatonagasumashikiaraokumamotokamiamakusanishiharayatsushiroayabeseikasakyoideineujinakagyokameokakyotangokyotanabekyotambaminamiyamashiroyamashinatanabeyawatawazukaminaminantanmiyazuhigashiyamafukuchiyamakitamukokamojoyokizumaizuruujitawaraoyamazakinagaokakyokumiyamakawagoeinabeshimameiwaasahitaikiudonoisetsukisosakikuwanamihamamiyamasuzukatamakimisuginabarikumanokomonominamiisewataraitobakiwatakikihotadomatsusakayokkaichikameyamaureshinoishinomakishichikashukuohirataiwaosakizaohigashimatsushimashikamaiwanumashibataogawaraonagawakawasakiseminemarumoriminamisanrikukakudamuratawakuyatomiyanatoriwataritagajomisatotomekamirifushiroishimatsushimayamamotoshiogamafurukawahyugaebinotsunosaitoayakushimanobeokakitauramiyazakitakazakigokaseshiibamimatashintomikunitomikitakatakobayashikawaminamitakaharukijotakanabemiyakonojonishimeranichinankitagawakadogawamorotsukakisofukushimaminamimakisakaeobuseikedaogawamiasaokayaasahiotakiotarichinoinaomichikumakomaganechikuhokukaruizawayasuokaooshikaikusakaminamiaikitogakushimatsukawakawakamitateshinatakamorikitaaikishiojirimiyadahakubaiizunaiijimaiiyamamiyotasuzakayasakatoguraookuwanagawaminowahirayayamagataminamiminowafujimiomachisakakitakaginaganonakanosakuhokomoronagisoshinanomachiwadauedaiidaharasuwatomiachiaokianankisosakunozawaonsenagematsutakayamashimosuwamatsumotoyamanouchinakagawamochizukiazuminotatsunoobamaomuraseihiunzenosetofutsuikichijiwanagasakiisahayahasamisaikaikawatanasasebohiradokuchinotsugototogitsutsushimashimabarashinkamigotomatsuurayamazoekashibaikomakawaitenrioyodosangokoryoudaojiikarugayamatokoriyamatenkawakatsuragikurotakikawakamimiyakemitsuetakatorikamikitayamayamatotakadahegurishinjokanmakisakuraitawaramotogoseoudanarasoniandokawanishishimoichihigashiyoshinokashiharashimokitayamanosegawayoshinomintsivorytopazsakuragehirnsumomoaseinetopalmail-boxmokurenyoitamuikaojiyagosensanjoaganomyokoseiroagaomishibataniigatanagaokamurakamiuonumayuzawakariwatagamitainaitsunanminamiuonumatochioyahikojoetsuseiroukamosadoizumozakitokamachiitoigawasekikawakashiwazakitsubamemitsukekokonoesaikiusukibeppuusahimeshimakunisakihasamataketatsukumihitaoitahijikusuyufukujukamitsuebungoonobungotakadaibaraniimibizentsuyamaokayamakasaokahayashimayakagemaniwaakaiwamisakishinjotamanotakahashikibichuowakesojanagishookumenannishiawakurakurashikiasakuchisetouchikagaminosatoshotomigusukunakagusukuyaeseizenaurumaiheyaaguniogiminanjokinminamidaitokitanakagusukuyonaguniokinawaishigakikunigamiurasoekadenataramahiraraginozataketomishimojizamamitonakiitomanhigashimotobuyonabarugushikamionnanahanagohaebarukumejimakitadaitonakijinnishiharayomitanginowantokashikiishikawaikedasuitaminohizuminishisakaikananabenodaitoosakasayamayaokishiwadatadaokakaizukatondabayashichihayaakasakakumatorikadomasayamahigashiosakashijonawatehirakatataishimisakitajirihannansennankatanotoyonominatosettsuhigashiyodogawaibarakinosekitachuohigashisumiyoshifujiiderakashiwaraizumiotsutoyonakamatsubaramoriguchiizumisanoshimamototakatsukineyagawahabikinotakaishikawachinaganoyoshinogarikamiminearitaouchiimarihizenogikashimaariakekiyamafukudomikitagatakitahataomachigenkaikanzakinishiaritakyuragisagataratosutakushiroishikaratsuhamatamakouhokukawagoeyoshidasatteogoseirumaasakaurawaogawaniizaomiyayoriiotakishikihonjooganohannohanyuinasaitamaokegawaarakawayoshikawayokozehasudasayamahidakafukayachichibuiwatsukiryokamiyoshimikamiizumifujimiwarabiranzanmiyoshiminanoyashiosakadosugitomisatohigashichichibutodasokakukiyonokazoshiraokakasukabekounosukawajimatsurugashimamiyashirokitamotohatoyamamoroyamahatogayakumagayakawaguchinagatorokamisatomatsubushinamegawatokigawakamikawafujiminohigashimatsuyamakoshigayatokorozawas3isk01isk02ryuohkoseikonanaishorittotakashimamaibarahikonetorahimenishiazaikokagamokotoyasuotsukusatsunagahamamoriyamatoyosatotakatsukinotogawaomihachimanhigashiomiakagiunnanizumogotsuamayatsukakakinokimatsuehamadamasudahikawahikimiokuizumoyasugiyakumomisatotamayuohdahigashiizumookinoshimanishinoshimatsuwanoshimaneshimadafujiedayoshidashimodagotembaiwataatamikosaiyaizuitoizumishimahaibaramakinoharaomaezakikawanehonkannamisusonohigashiizufukuroinumazukawazufujiaraishizuokahamamatsushimizuizunokunimatsuzakimorimachiminamiizunishiizukikugawakakegawafujikawafujinomiyaujiietsugaoyamayaitaohiranikkoashikagakuroisokanumasakurashioyakarasuyamamotegiichikaikaminokawatochigihagamokanogisanobatonasumibunasushiobaranishikatautsunomiyaiwafunemashikoshimotsukeohtawaratakanezawaitanokomatsushimatokushimaichibaminamiaizumiwajikikainanmiyoshinarutomimamugiananmatsushigesanagochishishikuinakagawamachidachiyodakomaefussainagitaitochofufuchuomeotahigashiyamatotoshimaokutamaaogashimakodairaedogawaarakawahachiojishinagawatachikawashibuyasuginamihinodekiyosesumidaoshimanerimamitakahamuraadachinakanomizuhobunkyomegurominatokoganeihigashikurumekokubunjihigashimurayamamusashimurayamatamakitahinochuokotokatsushikakouzushimaogasawaraakishimakunitachishinjukusetagayamusashinohachijoitabashiakirunohinoharachizunanbukotouramisasawakasayonagokogehinoyazutottorinichinansakaiminatokawaharaoyabetairainamiasahinantoimizufuchutakaokakurobeyamadajohanatoyamatonaminyuzenfunahashinakaniikawanamerikawaunazukitogahimiuozufukumitsutateyamakamiichiiwadearidayuasainamitaijikatsuragiaridagawatanabemihamahidakakainankiminomisatoshingushirahamakamitondayurakozakoyagobokitayamawakayamakudoyamahashimotokushimotokozagawahirogawakinokawanachikatsuurarsuseroeoishidasagaeoguniasahinagaitendonanyoobanazawanishikawasakataohkuratozawamikawamamurogawayamagatafunagatatakahatashonaishinjokahokuiideyuzakawanishitsuruokakaminoyamayamanobeshiratakamurayamanakayamakaneyamahigashineyonezawasakegawamitouubeyuuabushimonosekitabuseoshimatoyotaiwakunihikarishunannagatohagihofukudamatsutokuyamashowadoshitsurunanbukoshukaiminami-alpsnirasakikosugeotsukioshinohokutominobuyamanashifuefukichuokofuichikawamisatoyamanakakonakamichitabayamanishikatsuranarusawafujikawahayakawafujiyoshidafujikawaguchikouenohara長野京都岐阜大阪三重群馬千葉滋賀佐賀奈良adednelgaccogogror秋田愛知高知埼玉沖縄栃木熊本岩手青森山梨新潟島根鳥取長崎香川宮城石川大分宮崎茨城山口兵庫山形徳島広島福島福岡岡山富山静岡愛媛福井東京xn--4it168dhatenadiaryxn--vgu402ckawaiishophatenablogcocottenamaste北海道penneehimeiwateversestabachibashigagonnagunmapermahaccaakitaosakauh-ohblushkochiaichifukuikuroncapooitigohyogotokyokyotopunyuthickcheap0t00g00j0mie2-ddaapyawjg0amfemsubxiiboomoobutchueekpgwrgrherskrboyrdyupperunderflierchipsmydnsheavyangryhippygirlyrulez神奈川鹿児島和歌山bambinaxn--nit225kokayamasaitamaxn--k7yn95exn--1lqs03nsapporoparasitelolipopmcxn--efvn9sniigatafukuokatokushimafukushimahiroshimakagoshimafakefurokinawaxn--8pvr4ucoolblogxn--0trq7p7nnkawasakinagasakimiyazakichilloutxn--8ltr62kxn--klty5xpeeweezombiecutegirlxn--rny31hxn--uuwu58axn--ntso0iqx3axn--djrs72d6uytoyamanikitanyantakagawamimozanagoyaboyfriendxn--2m4a15egreaterchowderegoismyamagatafashionstorexn--elqq16hxn--pssu33lsendaimiyagixn--rht27zpecoriaomorisaloonwatsonvivianxn--djty4knobushipigboatnaganopinokoxn--f6qx53asadistvelvetsecretxn--5js045dchicappayamanashiibarakidigickgirlfriendxn--1lqs71dmongolianxn--c3s14mxn--qqqt11mtochigixn--5rtq34kparallelo0o0mondkobesagabonadecaoitanarafoolkilldecimainhiholomosblokilociaoundopupugifutankcrapflopnooroopsmodsholyjeezstripperpepperbittershizuokaxn--rht3dkitakyushureadymadeicurusversusmatrixxn--rht61ehungryfloppygloomycrankyhandcraftedlittlestarxn--klt787dxn--kltx9awhitesnowsunnydaytottorilovepoptheshopbuyshopxn--5rtp49cxn--d5qv7z876cwebaccelxn--kbrq7oxn--4pvxsxn--1ctwolovesickkumamotocatfoodxn--tor131oyokohamawakayamatonkotsuxn--ehqz56nxn--uist22hxn--6btw5axn--kltp7dyamaguchifrenchkisspussycatxn--4it797kxn--uisz3gbabybluexn--zbx025dnetgamersxn--7t0a264ckanagawaxn--6orx2rishikawaxn--ntsq17ghalfmoonschoolbusjellybeanxn--mkru45iusercontentlolitapunkxn--32vp30hsakurastoragehokkaidoshimanecandypopbabymilksupersaleweblikeraindropbackdropwebsozaikikirarahateblodaynightmeneacsccogoormobiinfoaefjusfsxxorgmilcomnetedugovorgcomnetedugovbizinfotmprdorgmilcomnomedugovassnotairespresseassocoopgouvveterinairemedecinpharmaciensorgnetedugovtraorgcomedurepgovipdiskmeneperekgacscaiiocogoitoresmshsseoulbusanulsandaeguc01milvkimmvchungnamjeonnamjeonbukeliv-dnsgyeonggijejueliv-cdnincheondaejeongangwongyeongbukgwangjuchungbukgyeongnameliv-apicoeduindorgcomembnetedugovorgmilcomnetedugovjcloudorgcomnetintedugovperbnrinfocooyorgcomnetedugovethipfscanvamypepethw3sstorachafaablekeeneticjoinmcinbrowserdwebcyonnftstoragemyfritzaemewphlxspheronachotelltdorgcomwebsocschngonetintedugrpgovassnomgacsccoorgnetedugovbizinfo123websiteidorgmilcomasnnetedugovconfidmedorgcomplcschnetedugovaccoorgnetgovpresstmassoirseproxaccosoundcasthoptocraftvp4c66orgnetedugovitsxwxmcdirmyboxbarsyedgestacksynologylogintoopencloudnohostwebhopdiskstationi234tcp4hoocgroknoipprivmydsddnsdnsforlohmustransipdscloudfilegear-sgbrasiliafilegearframerbarsybarsyonlinecoprdorgmilcomnomedugovinforgcomnetedugovnameacprorgcomartnetedugovpresseinfoassoinstgouvorgnycedugovbarsydscloudjuorgcomnetedugovminisiteaccoororgcomnetgovorgmilcompronetintedugovbizmuseumnameinfoaerocoopaccoorgcomnetintedugovbizcooporgcomgobneteduorgmilcomnetedugovbiznameaccoorgmilneteduadvgovcoorgcomnetaltgovforgotherhiskeeneticispmanagernomassoprod5476132eastasiacentraluswesteuropewestus2eastus2pnortheurope-01newzealandnorth-01southindia-01southcentralus2-01norwaywest-01eastus2-01westus2-01australiaeast-01italynorth-01israelnorthwest-01swedencentral-01westeurope-01centraluseuap-01taiwannorthwest-01uaecentral-01northcentralusstage-01israelcentral-01mexicocentral-01canadacentral-01austriaeast-01germanywestcentral-01francecentral-01ukwest-01denmarkeast-01polandcentral-01eastus-01westus-01swedensouth-01eastus3-01westus3-01brazilsouth-01centralus-01francesouth-01australiacentral-01westindia-01uaenorth-01jioindiacentral-01canadaeast-01belgiumcentral-01spaincentral-01koreacentral-01chilecentral-01qatarcentral-01westcentralus-01eastus2euap-01norwayeast-01southafricanorth-01brazilsoutheast-01germanynorth-01switzerlandnorth-01switzerlandwest-01japanwest-01southafricawest-01japaneast-01eastasia-01indiasouthcentral-01taiwannorth-01centralindia-01uksouth-01southcentralus-01northcentralus-01eastasiastage-01indonesiacentral-01australiacentral2-01australiasoutheast-01malaysiawest-01koreasouth-01southeastasia-01southeastus5-01northeastus5-01jioindiawest-01rucdnwest1-usfra1-desandboxjls-sto1jls-sto3jls-sto2aglobalabglobalsslmapprodfreetlsmapvpslon-1lon-2ny-1fr-1sg-1ny-2paassnwebpaashostingjelasticnordeste-idcsocuserpagescwebfileblobservicebuscoreatlricnjsjelasticwebsitestoragesezagbinruhuukjptsmyspreadshopmynetnameakamaiorigin-stagingfrom-coipv64dynv6cdn77serveblogadobeaemcloudhicamsprytdnsupno-ipownipbg5de5ovhicpfirewall-gatewaysytesmypsxbarsyusgovcloudapimyamazemyradwebakamaihdsaveincloudfastlylbfrom-lasubsc-paysquare7in-the-bandblackbaudcdnhomelinuxoninfernoctfcloudservebbsdns-dynamiccloudfrontakamai-stagingipifonyham-radio-opsenseeringclickrisingcommunity-profrom-nylocalcertgrafana-devedgesuite-stagingcloudflareanycasteating-organicatlassian-devmydattofeste-iplocaltotorprojectknx-serveredgekeycloudflareglobalcloudyclustercasacamserveftpakamaized-stagingakamaiorigindns-cloudmyeffectboomlabotdashbuyshousestwmailhetemlazure-mobilein-dslthruhereredirectmedynuddnsbouncemesupabaseluyanicloudappakamaicloudfunctionsdebiannhlfanpgafanstatic-accessin-vpnmysynologymafeloappudohomeftptrafficmanagersiteleafseidatmemsetcloudflarecloudaccesskeyword-onazure-apiis-a-chefdoes-itgets-itwebhopselfiphomeipkicks-assedgesuitewindowsserver-ontunnelmolemydissentscrapper-sitecloudflarecnuni5srcfggffiobbzabchrsndenodynuopikddnsvpndnsakadnselastxkinghostvps-hostfastlyhomeunixazureedgeshopselectdontexistmyfritzcloudjiffyalwaysdatasells-itsquaresbroke-itazurefddattolocalat-band-campmeinforumfamilydsentrypagesazurestaticappsdefinimabplaceddnsaliasdynaliasnow-dnsblogdnsroutingthecloudendofinternetdsmynasakamaiedgemymediapcadobeio-staticakamaiedge-stagingakamaihd-stagingddns-ipprivatizehealthinsurancelive-onkrellianschokokeksmassivegridmysecuritycamerarackmazeserveminecraftfrom-azis-a-geekakamaizedmoonscaleoffice-on-theusgovtrafficmanageradobeioruntimeedgekey-stagingreserve-onlinechannelsdvrdnsdojousgovcloudappcdn77-sslapps-1and1podzoneazurewebsitesdynathomescaleforceyandexcloudvusercontentisa-geekcdn-edgescoaemalcesappwriteazimuthtlonarvobuiltwithrocketnoticeablestorecomwebrecnetperotherfirminfoartslgdloncogoiltdorgmilcolcomplcschgenngonetedugovbiznamefirmmobiacincoorgmilcomnomwebgobnetintedubizinfocomyspreadshopdemongovtransurl123websitehosting-clusterkhplaycistrongsnesosvalervålerxn--vler-qoaossandeheroysandeherøybøboheroyherøyxn--hery-iraxn--b-5gavalerbøboxn--b-5gasandesandexn--hery-iraxn--vler-qoavålerhåreålaahavaofsfvfhlolnlalrlhmfmtmahcostntbuåstrmreigersundmyspreadshopgálsáeidsvolltingvollgildeskalflorøvadsøvardøvanylvenxn--bhccavuotna-k7astrandaxn--kvnangen-k0axn--sknland-fxaxn--mosjen-eyarakkestadhyllestadnannestadvevelstadvaapstenordre-landsondre-landsøndre-landtjieltexn--vrggt-xqadsør-aurdalsor-aurdalheradstordmoldefordeførdeseljefedjeryggehemnexn--krehamn-dxasognegranesøgnebrynetjomevallebykletokkegiskedovretjømehobølvoldasaudatolgasømnaviknadønnasomnadonnatranafrananesnaraumasmolatrænafrænalesjasmølaørstaorstahitrafloraaukraloppafrøyarissasnasahalsagalsaromsaraisaráisafroyasnåsagronghobolfjelltydalårdalardalaskimharamkraanghkekråanghkesorumbarumhurumbærumsørummodumsálátbálátfrognbjugnvåganvagangulenskienløtenlotenstrynvefsnxn--merker-kuaskaunsveiobømlobomloskjåkvardoflorovadsosalatbalatsálatklæbuklabuselbubarduulvikskjakklepprisørxn--nttery-byaeflåeidflahofmilgolholsellomskifetvikdepvgsfhsaskerrisorhamarasnesåsnesrørosrorosxn--slat-5namasoynaroyvaroyluroydyroyaskoyradoyandoyrodoymeloyradøyandøyrødøymeløyaskøylurøydyrøymåsøyværøynærøyhoylandethøylandetdivtasvuodnalørenskoglorenskognesoddtangenxn--tjme-hraxn--smla-hraxn--stjrdal-s1aunjargalillehammerunjárgaxn--hamary-fyadavvenjargaxn--bearalvhki-y4a123hjemmesidegjerdrumxn--brnnysund-m8acxn--tnsberg-q1axn--mlatvuopmi-s4axn--snsa-roaxn--skierv-utaxn--brum-voatysfjordkvafjordeidfjordkvæfjordsongdalenmjondalenmjøndalenxn--gls-elackragerogáŋgaviikagangaviikasørreisasorreisasør-varangersor-varangerxn--risr-iraskiervaxn--frna-woaxn--trna-woakvinesdalleksvikleirvikrøyrvikroyrviksvelvikvenneslaevje-og-hornnessandnessjøenmarnardalvindafjordsandefjordenebakksnillfjordullensvangxn--trany-yuabrønnøysundnamsskoganaustevollxn--stjrdalshalsen-sqbnord-aurdalnord-frontrøgstadtrogstadgrimstadflakstadgjerstadxn--sandy-yuaxn--leagaviika-52bnore-og-uvdalvegarsheixn--rlingen-mxaxn--ggaviika-8ya47hvegårsheikarlsoykvitsoymasfjordenhamaroyinderoyosteroydavvenjárgasauheradguovdageaidnuxn--vre-eiker-k8abronnoysiellakkrødsheradkrodsheradkvinnheradbrønnøyxn--mtta-vrjjat-k7afxn--lrenskog-54akvitsøyvárggátkarlsøyosterøyinderøyhamarøybronnoysundxn--aurskog-hland-jnbbahccavuotnabáhccavuotnagiehtavuoatnastor-elvdalmidtre-gauldalxn--gildeskl-g0akarasjokevenassixn--bievt-0qaxn--yer-znalebesbynessebyxn--hbmer-xqamalselvmålselvxn--unjrga-rtamøre-og-romsdalmore-og-romsdalhareidmelandørlandorlandstrandålgårdsolundalgardafjordåfjorddielddanuorrikautokeinoxn--stre-toten-zcbskodjeaejriestangeliernebamblestokkefauskesnåasesnaasekongsvingerlangevagberlevagxn--flor-jrahattfjelldalostre-totenøstre-totenvestfoldxn--mely-iraálaheadjualaheadjunordreisaxn--troms-zuaxn--lgrd-poacporsangerflatangerstavangerleikangerbremangersamnangergieldakarasjohkaxn--rdy-0nabfrostautsirasnoasatromsaxn--sr-aurdal-l8aflekkefjordjølsterjolsteraremarkhedmarknååmesjevuemienaamesjevuemiexn--vard-jrarollagmeråkermerakerorskogørskogxn--bdddj-mrabdákŋoluoktaxn--osyro-wuaaknoluoktatrysilskjervøymandaljondalbindalrindalmeldalsuldalorkdalsigdalalvdallærdalhurdalsirdalverdallerdallardaloppdalåseralaseralhadselkragerødivttasvuotnaoverhallasteinkjerxn--hnefoss-q1askedsmokorsettromsøxn--dyry-iravestre-totenmuseumxn--sandnessjen-ogbrahkkeravjufylkesbiblbájddarbajddarxn--laheadju-7yarennesøyxn--koluokta-7ya57hxn--hgebostad-g3aleirfjordstorfjordbalsfjordbåtsfjordbatsfjordmuosátbievátloabátkárášjohkanøtterøyxn--mjndalen-64anordkappláhppilahppialstahaugsiljanverranrøykenroykenhaldenlyngenbergenhortenhønefosshonefosstroandinbeiarnvarggatosoyroosøyrotromsoidrettmuosatbievatruovatloabatvoagattynsetnessetxn--indery-fyaskánitskanitraholtråholtxn--ystre-slidre-ujbandebusarpsborgbearduxn--karlsy-fyahordalandjorpelandjørpelanddeatnuringsakersør-odalsor-odalxn--slt-elabringerikeaudnedalnittedalnissedalhemsedalslattumsurnadalxn--blt-elabelverumstjørdalnaustdalhjartdalgjøvikfyresdalhasviknarviklarvikgjovikmalvikgamviklenvikporsgrunnstjordalengerdaldrobakdrøbakxn--msy-ula0hvestvagoyxn--vgan-qoaxn--ryken-vuaxn--lten-graxn--stfold-9xaxn--hpmir-xqaxn--lury-iramálatvuopmimalatvuopmitysværkirkenesbirkenesmoskenesbáidárxn--fjord-lraxn--rdal-poabahcavuotnabáhcavuotnaxn--frde-gralindåsbearalvahkixn--hobl-iraráhkkerávjuxn--loabt-0qavågåáltábodøsundlundraderådeetnetimeholeauregrueoddavagavegaranatanaarnasolasulaaltalekafusavangbergkvamåmliamlibokntinnroangranosenoslobodorøstroststatåmotamotivguprivøyeroyerliermossvossxn--nvuotna-hwalusterlunnermarkerhábmerhabmerhvalerfjalerxn--rholt-mratysvarbaidarfitjargaularhápmirhapmirmelhusfosnesøksnesoksnestysneshemnesevenesflesbergeidsbergtonsbergtønsberglindasxn--sndre-land-0cbnamsosxn--srum-graøystre-slidreoystre-slidrevestre-slidretrondheimbalestrandxn--langevg-jxaaustrheimxn--skjk-soavagsoyaveroysandoykarmoyfinnoytranoyvestbytranbysykkylvenxn--hyanger-q1aspjelkavikandasuoloxn--fl-ziaxn--drbak-wuastathellexn--sr-varanger-ggbtelemarkxn--bhcavuotna-s4axn--porsgu-sta26fčáhcesuolocahcesuoloakrehamnåkrehamnsandøykarmøyfinnøytranøyvågsøyaverøynamdalseidxn--lesund-huabadaddjaxn--vegrshei-c0axn--btsfjord-9zagildeskålporsanguxn--trgstad-r1anávuotnanavuotnahammerfestxn--sgne-graxn--brnny-wuacibestadharstadnarviikaevenáššivestnesgjemnessandnesagdenesrennesoyxn--avery-yuaxn--tysvr-vrabearalváhkikongsbergspydebergrandabergxn--andy-iradavvesiidaxn--krdsherad-m8aporsáŋgufredrikstadbjerkreimringeburennebuaurskog-holandnotteroyxn--vgsy-qoa0jxn--rmskog-byaskierváivelandbyglandfrolandaurlandforsandxn--bjddar-ptamidsundålesundalesundfetsundfarsundovre-eikerøvre-eikerakershusxn--moreke-juasørfoldøstfoldostfoldsorfoldhøyangerhoyangerlevangerorkangertanangerxn--vestvgy-ixa6olillesandulsteinxn--rennesy-v1agranvinskjervoyxn--klbu-woalavagisxn--h-2faxn--ryrvik-byakafjordkåfjordseljordfolkebiblxn--gjvik-wuajevnakerxn--kfjord-iuabudejjuxn--kranghke-b0axn--davvenjrga-y4axn--rland-uuaxn--ldingen-q1axn--mlselv-iuaxn--rady-iraxn--linds-prabrumunddalxn--ygarden-p1amo-i-ranaeidskogrømskogromskoghjelmelandxn--finny-yuaxn--sr-odal-q1axn--skjervy-v1aballangenkvanangenkvænangengratangenxn--hmmrfeasta-s4acvossevangensuohkanxn--rde-ulaxn--mli-tlaxn--ksnes-uuanordlandskanlandskånlandsortlandfuoiskuxn--rros-graxn--hcesuolo-7ya35bxn--eveni-0qa01gagaivuotnagáivuotnaxn--seral-lradrammenmodalenmosjoenjan-mayentorskensteigengloppenxn--snes-poamatta-varjjatxn--sr-fron-q1aomasvuotnajessheimbådåddjåxn--krager-gyaxn--kvfjord-nxaxn--asky-iraxn--snase-nraxn--bidr-5nacholtålenxn--vads-jraxn--jlster-byamosjøenxn--rst-0nastavernxn--ostery-fyaxn--oppegrd-ixaxn--sknit-yqaxn--risa-5naoppegårdskiptvetrendalenholtalenxn--mot-tlaxn--lhppi-xqaxn--holtlen-hxaxn--srreisa-q1akopervikxn--muost-0qaxn--bmlo-grahokksundkvalsundegersundxn--karmy-yuaullensakerxn--hylandet-54axn--kvitsy-fyaxn--bod-2nalangevågberlevågkristiansandxn--rsta-frahornindalstjørdalshalsenstjordalshalsensandnessjoenhámmárfeastaxn--lrdal-srasør-fronsor-fronnord-odalkristiansundmátta-várjjatvestvågøynesoddennotoddenbuskerudøygardenoygardensalangenlavangenralingenrælingenlodingenlødingenleaŋgaviikalaakesvuemieleangaviikauenorgexn--srfold-byaaskvollxn--rskog-uuaxn--nry-yla5gxn--vry-yla5ghammarfeastaxn--rhkkervju-01afxn--givuotna-8yakommunekrokstadelvanedre-eikerhagebostadhægebostadxn--berlevg-jxakviteseidxn--s-1faxn--l-1faxn--nmesjevuemie-tcbafuosskomoårekemoarekexn--lt-liacxn--jrpeland-54asvalbardoppegardholmestrandtvedestrandsogndalsokndalarendalsunndalfolldalxn--krjohka-hwab49jlyngdaletnedalnorddalsaltdalgausdalskedsmovaksdalgjesdalstordalxn--frya-hraaarbortedrangedalxn--smna-graaurskog-hølandxn--vg-yiabtjeldsundhaugesundlindesnesxn--mre-og-romsdal-qqbxn--dnna-gradyntmpheremerseineshacknetenterprisecloudmineaccomaorimāoriorgmilcriiwigennetschoolhealthkiwigovtgeekxn--mori-qsacloudnsparliamentcomedorgcompronetedugovmuseumwebsitekinservicebarsywebsitebuildereerobooktnasheimdnseero-stagetechcrscsslorigingohomecdbedeeeiemesecabgngilnlalplchfisiincnnoroptatitmtltruauhulumkdkukskjplvtrgrfrkrhrusesismycynzcznetinteduassoososcloudstgbetaaezaeuhkusjswzhatenadiarycdn77hoptozaptois-a-knightmyftpno-ipjpnddnssdpdnsspdnsbarsysweetpepperis-a-bruinsfanis-very-sweetservegameis-a-soxfanhomelinuxcdn77-secureservebbsmisconfusedwebredirectblogsitefreedesktopcouchpotatofriestoolforgeaccesscamis-lostreadmyblogsmall-webfedorapeopleserveftpis-a-celticsfaniptimemywirepotagertwmailin-dslsellsyourhomeread-booksfreeddnscable-modemis-savednflfanufcfanmlbfanstuff-4-saleendoftheinternetin-vpnmy-firewallhomeftpis-localis-a-chefboldlygoingnowherewebhopselfipkicks-assroxatunkcamdvrfedoraprojectgotdnsdvrdnsdyndnspubtlspimientahomeunixdontexistfedorainfracloudwmflabsfspagesbmoattachmentsteckidsfamilydsdnsaliasdynaliasnow-dnscloudnsdoomdnsduckdnsblogdnshomednsroutingthecloudendofinternetdsmynasip-dynamicpoivronhttpbinmyfirewallis-very-evilmysecuritycamerais-a-linux-userwmcloudis-a-geektuxfamilyis-a-candidatedoesntexistis-very-badhobby-sitegame-hostaltervistais-foundis-a-patsfandnsdojohepforgepodzonedynservcollegefanis-very-goodfrom-meis-very-niceisa-geeknerdpolacmedsldingorgcomnomgobabonetedugintabontopleskaemhlxmyboxrockyprvcydeuxfleurssolidresvibekitdeedprodomgspdnscodebergheyflowstatichostlinkyhostmymagicblacktopsorgmilcomnomgobneteduorgcomeduiorgmilcomngonetedugovcloudns1337ngrokacorggogfamcomwebgobnetedugokgopgkpgovgosbizpasaugumicsopozpapuwmwsrprusiskwpspkppspkmpspokeoiawsawifoumsdnskokwpmuppuppsppiwwiwoowuzswkzoschrzpisdnwzmiuwwitdpssewsseumigugimoirmpinbwinbwiihupporzgwgriwupowwskrwioswuozstarostwokonsulattmpccopruszkowmyspreadshopostrodakartuzyopolegminamediaustkazgorajgoraolawailawalomzawloclradombytomjaworznotargilubinkoninzagantorunkutnokepnonakloczestsopotsanokturekplockslasksklepzarowlukowmedaidgdaorgmilrelcomnomatmgsmartneteduelkgovwawsossexbiztgorysejnytychypomorzeboleslawiechomesklepsdscloudunicloudzakopanelegnicarawa-mazbydgoszczswidnikkrasnikwloclawekbielawamragowograjeworealestatebeskidykaszubymalopolskaprzeworskswiebodzinlecznadfirmaszkolawarmiagdyniamiastakazimierz-dolnymalborkswidnicadlugolekaostrolekapodlasieelblagtravelsimplesitezachpomormielecszczecinnieruchomosciwalbrzychlezajsklublinbedzinpoznanwielunmielnooleckostarachowicedkontopowiatwroclawrybniksuwalkileborkslupskgdanskostrowwlkptarnobrzegtourismwegrowkrakowglogowyou2pilanysamailwrocinfoagroautobeepshoppriviqhslapypiszlodzcfolksecommerce-shopmazurypulawyskoczowrzeszowpomorskiezgierzkaliszolkuszlowiczostrowiecsosnowiecmazowszewodzislawbialowiezazgorzeleckatowicepabianicejelenia-gorawolominkarpaczsieradznowarudaczeladzkonskowolaskierniewiceswinoujscieturystykabieszczadycieszynketrzynolsztynbialystokbabia-goraprochowicewarszawastalowa-wolapolkowicegorlicegliwiceponiatowalimanowalubartowaugustowkobierzyceopocznognieznoszczytnokolobrzegshoparenapodhalebielskoklodzkostargardcoshipatwithplayitownnamecoorgnetedugovacorgcomproestnetedugovbiznameislaprofinfoprodrechtngrokmedaaaacacpaenglawjurbarenterbarsykeeneticavocatacctcloudnsorgcomsecplonetedugov123paginaweborgcomnetintedugovnomepublidkinbarsygovx443cloudnsorgmilcomnetedugovcooporgmilcomschnetedugovnamecomcannetlibassoaemclantmcontstoreorgcomnomrecwwwbarsyfirminfoshopartsv6stackitmyddnswebspacelima-cityacincooxorgedugovbarsybrendlyhbvpsvpsspectrumlandinghostingacppmordoviamcprecbgorgmilcomspbnetintedumsknovgovbirrasmcdirmytismircloudvladimirnalchikadygeyamarinepyatigorskmyjinobashkiriaeurodirvladikavkazna4ugroznykustanaikalmykiacldmaildagestaniransmbuildcloudcanvaliaravalrwxwixdevelopmentappwritemigrationneedleverceldatabasestackitcodereplravendbsanityonporterlovableaccoorgmilnetgovcoopmedorgcompubschnetedugovservicemecomygovorggovtvmedorgcomnetedugovinfoedgfacbmlonihkutwpsryxzbdtmacfhppmyspreadshopbrandpartiorgcomfhvpress123minsidaitcouldbeworlanbibkommunalforbundfhskiopsyskomvuxkomforbnaturbruksgymnloginlineorgcomnetedugovenscaledeuusentsurgebotdaxportorgmilcomnetgovnowteleporthashbangbearlyplatformlovablebarsyshopwarebasehoplixbarsyonlinemsf5is-agitpagewawamscofigma-govgreybullcaffeinefigmacanvaceerosoltstscwputernippybarsywirechunksupportchatgptsquareomniweopensocialcpanelplaycodefusebasenotionnovecorewpsquaredpreviewjelecyonbyensrhtklivfastvpspieboxconvexmedusajsjouwwebheyflowplatformshdocsflowyloginlinemadethissourcecraftclouderarunableagentalorgorgcomartedugouvunivmeorgcomnetedugovsurveysstatichfheiyumanusdeepdynamicxs4allprojectmyfastubervibehostapp-ionosdeployagentmecoorgcomschnetedugovbizcncostoreorgmilcomneteduembaixadaconsuladokiraranohoprincipesaotomeheliohobarsystorebaseshopwaresellfyaisanityabkhaziavologdamordoviapenzalenugsochinavoiexnetspbmsknovnorth-kazakhstanashgabadkareliaarmeniageorgiavladimirnalchikivanovobukharaadygeyakhakassiakalugakrasnodarjambylaktyubinsktroitskbryanskobninskkurganazerbaijanpokrovskbashkiriatselinogradvladikavkazmurmansktulatuvamangyshlaktashkentchimkentgroznykaragandatermezarkhangelskkustanaikalmykiabalashoveast-kazakhstankaracoldagestantogliattibarsyredorgcomgobedumirenaccoorgjelasticdiscoursecleverappsrunableschacmiincogoornetonlineshopcogoorgmilcomwebnicnetintedugovbiznametestcoorgmilcomnomnetedugovorangecloudpersoindorgcomfinnatnetgovensmincomtourismintlinfox0611orgmilcomnetedugovquickconnectvpnplusnettprequalifymeaddrmyaddrntdllwadlnctvavdrk12orgmilpolbeltelcomwebgennetedutskkepgovbbsbiznameinfocoorgmilcompronetedugovbiznameinfobetter-thanworse-thansakurafromdyndnson-the-webmymailerorgmilurlcomneteduidvgovmydnsgameclubebizmeneacsccogotvorhotelmilmobiinfovodteiflgplkmsmsbcckhincndnvncoztltmkckppzpdprvcvkvlvcrkrkscxuzchernovtsyrivneyaltaodesavolynrovnolutskltdinforgcomnetedugovbizvinnicazhitomirternopilpoltavakropyvnytskyizaporizhzhiasevastopolsebastopoluzhgoroduzhhorodkharkovkharkivvinnytsiakhmelnytskyizaporizhzhecrimeaodessazhytomyrnikolaevcherkassydonetskluganskluhanskkirovogradivano-frankivskchernivtsikrymkievkyivlvivsumyzakarpattiamykolaivcherkasychernigovkhersonchernihivdnipropetrovskdnepropetrovskkhmelnitskiyneacsccogoorusorgmilcomedugovmyspreadshopno-ipbarsybarsyonlinelayershiftnh-servretrosnubapicampaignservicelugaffinitylotteryweeklylotteryraffleentrygluglugsmeaccoindependent-inquestnimsitecopropymntltdorgplcschnetgovnhsbarsyindependent-commissionindependent-reviewpolicepublic-inquiryindependent-panelconnhospindependent-inquiryroyal-commissionoraclegovcloudappscck12libaws-govccphxcclibpvtparochchtrcck12libcceatonk12coglibtecgendstmusann-arborwashtenawcck12glghcck12sealibforksolympiabainbridge-islkeyporthoquiamyarrow-pointcentraliaport-townsendsequimport-ludlowrentonsilverdalebremertonredmondsheltonbellevueport-orchardport-angeleskingstonchehalisaberdeengig-harborseattlepoulsboidmdndsddemenegacalamaiavawapailalflnmdcncscohnhmihiviwiriinmntnmocoutvtctmtgunjokakwvnvprarorasmskstxwynykyazisadninsnngosrvis-byservernamepointtoenscaledland-4-salefreeddnsstuff-4-saleazure-apinoipdatabricksappscloudnsgolffanheliohostazurewebsitesgvorgmilcomgubneteducoorgcomnetd0egvorgmilcomnetedugovmydnsiacostoree12orgmilcomnomwebgobbibrectecnetintedugovraremprendefirminfoartseducok12orgcomnethidnsadidacaionioapsonlahanamhanoicamauhueorgcompronetintedugovbizbacninhtayninhhoabinhnamdinhtravinhhaiphongvinhlonghaiduongquangnamquangtrithuathienhuequangninhbacgianghaugiangquangbinhsoctrangbentrethanhphohochiminhdanangkontumhatinhkhanhhoathanhhoahealthgialailaocaiyenbaibackanngheanlonganphuyenphuthocanthodaklakdongnainameinfovinhphucdongthapkiengiangtiengiangquangngailaichaulangsonlamdongdaknonghagiangangiangcaobangbinhduongninhthuanbinhthuanbaclieuthaibinhninhbinhbinhdinhtuyenquanghungyenbaria-vungtauthainguyendienbienbinhphuocschbizputerpubatomsorgcomnetedugovcloud66advisormypetsdyndnsxn--8dbq2axn--4dbgdty6cxn--5dbhl8dxn--hebda8bxn--80auxn--d1atxn--c1avgxn--o1acxn--o1achxn--90azhxn--55qx5dxn--uc0atvxn--od0algxn--wcvs22dxn--gmqw5axn--mxtq1mxn--12c1fe0brxn--h3cuzk1dixn--12co0c3b4evaxn--12cfi8ixb8lxn--o3cyx2axn--m3ch0j3axn--j1adpxn--90amcxn--90a1afxn--h1ahnxn--j1ael8bxn--h1alizxn--c1avgxn--j1aefxn--80aaa0cvacxn--41acaffeineexeopentunnelbotdashtelebitorgtmaccoagricorgmilnomwebnicngonetaltedugovlawnisschoolgrondaraccoorgmilcomschnetedugovbizinfoprg1-zeropseurekatritonstackitlimazeropsaccoorgmilgovяспборгкоммскбизмирсамаракрымсочиакодпроргобрупрצהלממשלישובאקדמיהองค์กรธุรกิจรัฐบาลศึกษาทหารเน็ต教育網絡組織公司政府個人닷넷한국澳门新闻澳門联通家電嘉里招聘通販닷컴삼성コムგეбгрфеюadcdbdgdidmdsdtdaebedeeegeiejekemenepereseveyegabacalamanauavapaqasazacfbfafgfnfpfwftfbgcgagggegkgngmgsgpgvgtgugilmlnlalclglplsltlhmimjmkmmmomambmcmdmfmgmzmpmsmtmgbbblbsbecccacnclcmcvctcscmhkhghchbhthphshlinikifigiaibicivisikninhnmncnbngnsnpnvntnjoionomobocoaofodorosotoptstttytatbtetgtithtmtltrusuvuaucueuguhulumunufjdjbjtjsjlkmkhkfkdkcktkukskpkgpmpnpkpjpgqaqmqiqsvtvcvbvmvlvrwpwtwzwbwcwawgwkwmwtrsrprgrfrercrbrarnrmrlrkrirhrwsusrssspsgsesbsaslsmsissxmxaxcxuypysylymykygybycyuztzsznzmzkzdzczbzazελευ世界台灣购物公益点看臺灣网络書籍在线网站手机机构大拿游戏信息台湾谷歌慈善商标香港中国餐厅网址中國商城食品微博政务移动集团公司八卦商店健康网店政府时尚佛山中信娱乐广东企业homedepotengineeringاماراتrepublicankuokgroupversicherungchannelcitadelxn--pgbs0dhxn--b4w605ferdstatebankwebsitexn--mgb9awbf亚马逊淡马锡alibabaxn--ngbc5azdxn--mgbbh1axn--45br5cyltoshibabuildworldcloudtradeguideplacespacedancemoviephoneprimesmilebiblestyleappleazurestoreskypegripexn--l1accdrivelottehorsehouseleasechasereisestadahondaomegaaetnaamicaninjanokiamediadeltavodkaedekaosakapizzaslingemailgmailtirolshelltmallfinallegaltotalhotelamfamforumrehabmusicciticricohcoachwatchboschearthfaithirishmiamiarchidubaiguccipraxiみんなストアセールcanonsalononionnikonepsonkoelngreensevencrownikanoradioaudioweiboglobopromogalloyahoociscorodeovideomangobingotokyovolvolottokyotophotosmartsportquesttrusthyattjetztadultcymrubaidutushuxn--kprw13dubankclickblackmerckgroupsharpcheapnowtvxn--h2brj9cקוםհայоргсрбмонкомбелмкдқазрусукрمصرقطرعربكومdadcfdmedwedredphdthdbidpidkrdmsdltdiceonewmeglemoerwecfageacbanbambaaaammakianraspacpaaxawtfbcgaegongingaigvigorgdogdhlmilrilonlaolloluoljllcalgalnflafltelsrlfrllplkimibmcamcombommomifmabbjcbscbwebcabnabtabmlbpubabcbbcnecincpncllcstcwtcpwcnyckfhbzhovhmoiskiobisbitcifyituipinvinwinxincbnbcnmanfangdnmenrenkpnmtnyunrunfununobiojioriohbogmofooboooooacoecoceongoproartistottnttbbtcateatlatvetpetbetnethktmitfitintjothotgotdotbotprueduicujnjyouinknhktdkappsapgapmapdnptopgopllpjmpzipvipripesqtrvdtvitvdevmovgovhivnrwlawsewnewbmwwownowhowdvrftrmtrsfrbarcartvscrseusawsupsubssbsadsddsldssasbmsmlsxxxboxfoxgmxtjxsextaxbuyflydiysoyjoyskypaydaygayxyzanzbizwebersenerpokerlameractortatarsolarລາວคอมไทยtourslocusnexuslexusgiftsbeatsboatspartspressglassswissकॉमनेटtiresgivescodeshomesgamestunesshoescardswalesloansvegastoolsdealsautosparisファッションworkssucksrocksxeroxforexfedexpartylillymoneystudyrugbytoraytoday中文网xn--unup4y天主教飞利浦新加坡enterprises我爱你嘉里大酒店christmasxn--fct429kholdingsxn--8y0a063axn--mgbx4cd0ablifestyleabogadoallstatenetbankكاثوليكxn--s9brj9cxn--gk3at1ebestbuycharityxn--55qx5dmicrosoftpropertybasketballhomegoodscorsicajewelrygallerygrocerysurgerycountrybrusselsverisignferreroxn--czr694bhdfcbankcommbanksoftbankپاكستانپاکستانnextdirectالسعوديهالعليانxn--h2brj9c8cxn--80adxhksshikshaxn--mgbai9azgqp6jcuisinellabarclayscatholicxn--kpry57dcompanyxn--xhq521bblackfridayxn--mgba3a3ejtsandvikxn--d1acj3bacademydownloadمليسياxn--j1amhxn--w4r85el8fhu5dnraipirangaathletaxn--fhbeixn--mgbqly7cvafrzuerichxn--c2br7gஇலங்கைcontractorsxn--io0a7igraphicsinsurancetemasekxn--xkc2al3hye2amotorcyclesphotographydirectoryplumbingxn--vhquvclothingtrainingcleaningwilliamhilllightingxn--mgba3a4f16ashoppingcateringeducationokinawapicturesventuresproductionsxn--9et52uwalmartഭാരതംsupportrealestatecapitalonexn--nqv7fs00emaauspostfloristdentistxn--qxamgodaddybradescobargainsmitsubishikerryhotelsxn--9dbq2axn--3pxu8kimmobilienxn--fjq720axn--mgbtx2bholidaymckinseymadridbusinessbuildersxn--4gbrimмоскваالسعودیةcoffeedegreelacaixapartnersalsaceofficeabbvievoyageorangegeorgeonlinechromemobilekindlegoogleoraclecircleschulesecureinsurexn--mgba7c0bbn0aestatexn--mgbc0a9azcgcruisehangoutxn--vuq861bxn--42c2d9arexrothfirestoneuniversityxn--nnx388alifeinsuranceextraspaceонлайнvermögensberatersoftwarexn--fiqs8sxn--mgbab2bdxn--w4rs40ltiendaभारतम्africatoyotaotsukasakuracameracreditcardnagoyaconsultingnetworktheatermonsterprogressivepioneerxn--55qw42gracingdatingvotingvikinglivinggivingxn--bck1b9a5dre4cbrotherweatherjoburgفلسطينlplfinancialxn--clchc0ea0b2g2a9gcdfutbolschoolsocialglobaldentalwoodsidechanelairtelmatteltravelrealtorwebcamstreamభారత్unicomalstomxn--nodexn--6frz82gmuseumfurniturexn--rvc1e0am3exn--mix891faccenturexn--11b4c3dismailineustardiscountquebeccomsecclinicservicesxn--y9a3aqxn--c1avgswatchchurchsearchالاردنmarketingcontacthealthmonashshoujisanofitaipeiamericanexpresssuzukiアマゾンクラウドポイントbhartiグーグルxn--mgberp4a5d4armemorialxn--1qqw23alondonmormoninstitutevisionbostonnortoncouponmaisonamazonvirginberlindesigndurbanolayannissananquanhitachikaufengardenreisenbayerntechnologydatsunxn--90a3aclatinocasinostudiophysioxn--ngbe9e0apharmacytattootaobaoaramcoexpertreportabbottdirectselectimamatfairwindspictettargetmarketintuittravelersinsurancecreditdupontryukyusuppliesxn--tckwebnpparibasschmidtmerckmsdyodobashirestaurantbridgestonecricketxn--fpcrj9c3dbostikbroadwayattorneylefrakemerckxn--fiq228c5hscareersfarmerswinnersflowersxn--wgbh1cguitarsxn--54b7fta0ccxn--p1acfmakeupgalluplandroverxn--kcrx77d1x4agoldpointbauhausxn--mgbayh7gpahiphopplaystationxn--mgba3a4fraxn--eckvdtc9dhyundaixn--gckr3f0fistanbulticketsmarketsflightschintaireviewsxn--3e0b707ewindowsxn--fiqz9sfinancialxn--fzys8d69uvgmابوظبيdiscoverreviewবাংলাxn--5su34j936bgsgmoscowobserverapartmentsдетиارامكوсайтeurovisionxn--i1b6b1a6a2exn--xkc2dl3a5ee0hتونسموقعبارتڀارتشبكةعمانبيتكعراقreadkredbondlandbandfundfoodprodgoldfordtubecafesafelifeggeeieeefreefagepagegugezonewinememenamegamesaleablebikenikelikecarecbreherefiresaveloveliveblueartedatesitevotecaseluxebofamodaltdaasdatiaayogasinavanashiaasiajavabbvatevavivadatazaraarpacasavisasncfprofmaifsurfgolfdvagsongbingpingwangkpmggoogblogpohlfailcooldellcalldeallidlsarlfilmteamroomfarmimdbarabclubhdfcicbchsbcgmbhrichtechfishdishcashminiernikddiaudiwikimobitaxicitikiwidesiqponskinloanakdnwienopenporncerntownimmolimoolloinfonicofidolegosaxozeroaerovivoautovotomotofastbestresthostpostnextlgbtchatseatgiftmeetdietreitmintrentgentspotscotguruitausohumenucyoubanklinkpinkdclktalksilkbookseekworkrsvpaarpjeepshopcoophelpcamppccwshowbeerstarruhrflirweirhaircarsparsjprshausplusnewstipstoysjobskidsfanspicsdocsxboxamexsexynavycitysonyarmyallybabyplaydeliverybuzzgbizlamborghiniphilipsලංකාಭಾರತfitnessexpresslanxesspfizercenterwalterlawyersoccercareerkosherbrokerlockerdealerdoctorauthorxn--mgbqly7c0a67fbcvermögensberatungjaguarxn--pssy2uxn--hxt814eflickrrepairrogersairbusxn--mgbai9a5eva00beventsyachtsxn--t60b56aভাৰতভারতभारतभारोतviajeshermeshughesxn--j1aefसंगठनvillasଭାରତclaimshotelsભારતzapposphotosjuegoscondostatamotorsgratistennisਭਾਰਤtkmaxxtjmaxxschaeffleryandexxn--80aswgrealtysafetybeautyluxuryxn--3ds443gsupplyfamilyxn--o3cw4hhockeysydneyxn--90aenissayalipayenergycomputeragencyxn--rovu88b電訊盈科xn--gecrj9cstatefarmaccountantaquarelleolayangroup香格里拉xn--p1ai组织机构xn--1ck2e1bxn--mgbt3dhdschwarzموريتانياabudhabinowruzkomatsufujitsuhospitalxn--80asehdbxn--mgbtf8flxn--j6w193gxn--yfro4i67oprudentialxn--flw351ecruisescoursesrecipesxn--e1a4cferrarixn--ses554gxn--wgbl6awatchesstaplessinglesxn--mgbcpq6gpa1axn--otu796dpropertiescreditunionxn--mgbah1a3hjkrdstockholmhisamitsuالسعوديةstcgroupdomainsoriginscouponsbloombergclubmedfroganslimitedxn--80aqecdr1aexposedinternationalequipmentbarclaycardxn--q7ce6axn--mgbi4ecexpprotectionassociatesconstructionxn--cck2b3bxn--45q11candroidfoundationישראלxn--mgbca7dzdocliniqueboutiqueengineerxn--qxa6asystemsfirmdalefashionauctionxn--nqv7finfinitirentalsreliancetradingweddingfishinghostinggentingbookingcookingxn--3hcrj9cgraingerxn--czrs0tdemocratsamsungyokohamaxn--h2breg3evexn--nyqy26alundbeckmelbournevacationssolutionsfrontierxn--vermgensberatung-pwbmanagementxn--cg4bkixn--mgb2ddeslincolnhamburgsandvikcoromantblockbusterairforcebarefootxn--4dbrk0ceinvestmentsfeedbackcommunityxn--ngbrxالبحرينdiamondsamsterdamhealthcareredumbrellaxn--mxtq1mxn--2scrj9cagakhanxn--mgbpl2fhкатоликcaravanசிங்கப்பூர்richardlimortgageamericanfamilyxn--fzc2c9e2cscholarshipssaarlandxn--imr513nvlaanderensamsclubgoodyearkitchenஇந்தியாweatherchannelallfinanzxn--kput3iالسعودیۃxn--90aisxn--efvy88hالجزائرxn--mgbaam7a8hexchangejpmorganxn--tiq49xqyjfidelitysecurityxn--mk1bu44cwanggouxn--fiq64bxn--6qq986b3xlxn--mgbbh1a71exn--80ao21amarshallsxn--5tzm5gtravelerspanasoniclatrobeyoutubeaccountantsxn--rhqv96gxn--cckwcxetdanalyticsxn--ygbi2ammxبازاربھارتسوريةorganicfreseniusسورياxn--9krt00axn--qcka1pmcxn--jlq480n2rgdeloittesciencefinancexn--jvr189mxn--30rr7yhomesensehotmailbaseballfootballleclercboehringerxn--q9jyb4cxn--mix082fاليمنهمراهpolitieسودانايرانایرانnetflixyamaxunxn--lgbbat1ad8jcollegestoragecapetowncolognekerrypropertiesxn--mgbgu82axn--ogbpf8flxn--czru2dwhoswhociprianilasallexn--g2xx48cforsalebanamexaudiblexn--vermgensberater-ctbxn--zfr164bericssonvanguardxn--45brj9cindustriestheatremarriottxn--3bst00mcomparexn--mgberp4a5d4a87gcapitaldigitalالمغربbarcelonashangrilaxn--d1alfcalvinkleinwwwcitysapporokawasakinagoyasendaikobekitakyushuyokohamackjp`.charCodeAt(
          t,
        ) === 42 &&
        (Mi[e] = n),
      (t = r));
  }
var Ni = -1,
  Pi = 0,
  Fi = 0;
function Ii(e, t, n, r) {
  if (wi[e] !== r) return !1;
  let i = Ai[e];
  for (let e = 0; e < r; e += 1)
    if (
      `orgmilcomschnetedugovdrrformsfeedbackofficialaccoorgmilschnetgovmagazinemediaunioncargopilotgroupcaarespressworksaerodromeworkinggroupair-traffic-controlaircraftaccident-preventioneducatormarketplaceambulanceinsurancecateringairportrepbodyenginesoftwaremodellingair-surveillanceconsultingchartertrainermaintenanceservicesdesignflightskydivingfreightassociationstudentgroundhandlingdgcafuelclubtaxicrewshowballooningexpresstraderbrokerauthoragentsairtrafficjournalistsafetyconsultantmicrolightaccident-investigationparachutingequipmentproductionfederationrecreationscientistnavigationengineertradingglidingleasingresearchpassenger-associationentertainmentparaglidinghangglidingaerobaticrotorcraftemergencycertificationgovernmentaeroclubexchangelogisticschampionshiphomebuiltcouncilconferencecontrolairlinecivilaviationjournalorgcomnetedugovcoorgcomnomnetobj*appsofforgcomnetuwukiloappsrelumesiteairoappdevsframerorgmilcomnetedugovcoradio2naorgcomnetcommuneedogpbcoitgvorgedugovspreviewfrontendrelayononstagingauthcloudsandboxupid*mtls*privatelinktypedreamdeveloperbravemochawindsurfaivenmirenupsunwnextbegetngrokclerkwale2bwebcsbrunsoftrputercrbtsflutterflowcloudzyrospawnbasesliplanemodelencelambforgeshiptodaymagicpatternsnetlifyhostneyondigitaloceanrailwayhostedclaudepymaiahasurabotdashretoolvercelgithubluyanigadgetreplitcloudflaretelebitedgecomputeevervaultexponyatnoopstrwencrpplxzeaburwasmerframerzeropsaiwebinfrarocketpreviewmythexconvexmedusajsspritesagilevibesonherculeseasypanelstreamlitglideossnowflakefastedgemesserliloginlinehackclubcodepennorthflankbase44corespeedstaticrunngrok-freeblacktopsclerkstagelovableon-fleek*us-west-3ap-south-2us-central-2us-central-1eu-central-1ap-south-1us-west-2us-east-2eu-north-1ap-north-1us-west-1us-east-1*rcloudintsegorgmilcomgobbetnetintedugovturmusicasenasamutualcoopv6dnsip6uriurnin-addre164homeirisgovdixdaemoncloudnssthwien*inexexkunden4accogvormymyspreadshop4lima2ixortsinfofuturecmsfuturehosting12hpprivfuturemailinglima-cityfunkfeuer123webseitednshomemelmyspreadshopcloudletswasantqldvicactnswtascatholicwasaqldvictasidwasantozqldorgcomvicasnactnetedugovnswtasconfcomairflowlambda-urltransfer-webapptransfer-webappairflowtransfer-webapptransfer-webapp-fipstransfer-webappeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1privatenotebookstudiolabelingnotebookstudionotebooknotebook-fipslabelingnotebookstudionotebook-fipsnotebookstudio-fipsnotebook-fipsnotebookstudionotebook-fipsnotebookstudioeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2experimentsus-gov-west-1us-gov-east-1ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1onrepostsagemakercopporgmilcompronetintedugovbiznameinfoshoprsorgmilcomnetedugovbrendlyresolvenzauscotvstoreorgcomnetedugovbizinfoidacaicoittvorgmilcomschnetedugovinfocloudezproxysiteacmymyspreadshopkuleuvenwebhostingtransurl123websitecloudnsinterhostsolutionsddns5476103298edgfacbmlonihkjutwvqpsryxzbarsycoororgcomedumyftpno-iporxcloud-ipfor-somemmafanfor-morewebhopselfipjozidyndnscloudnsdscloudfor-thefor-betteractivetrailcoeconorestooteorgcomeconeteduassurmoneyafricaarchitectesrestaurantloisirstourismavocatsinfoagrounivcoorgcomnetedugoviatvdeportesaludtksatorgmilcomwebgobnetinteducienciaboliviarevistacooperativaempresanombreindustriamusicapatriamedicinademocraciapoliticapuebloindigenaplurinacionalarteblogwikiinfoagrotransportenoticiasprofesionalacademiaeconomiaecologiamovimientotecnologianaturalpagesappsgroksailsimplesitecepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesmscepesebamapadfmgalampbacscpirngorotomtrjspaprrprrsesms*biaamfmtcmptvfeirasampajampanatalbelemananiradiog12medindfndbmdtrdthepoaggfjdfdefinfenflegsegongengcngorgzlgslglogppgmillelqslcimcomnomadmjabimbbibbsbabcrectecsjcetcpscpvhudieticriapipsiecnbiorioecogeoteoodoproatoartfstmatvetdetbetnetcntnotfotgrueduajuespappreptmpemparqsrvadvdevgovntrturagrjorfarjusmusdesvixxyzcozfozslzbhzmaringasantamariacampinagrandegoianiasorocabafloripasaobernardocuritibaboavistarecifeaparecidasaogoncasalvadorcuiabamorenamacapalondrinacontagemsocialfortalmaceioleilaoosascoriobranconiteroi9guacutcheblogflogvlogwikitaxicoopmanauspalmascaxiasjoinvillebaruericampinassantoandreribeiraoriopretoweorgcomnetedugovv0windsurfshiptodaycloudsitecomeaccoagricorgnetgovshopofmilcomgovmediatechzacoorgcomnetedugsjgovmydnspenfnlabnbmbgcbcqconcontnuyksknsmyspreadshopno-ipawdevboxbarsyonidatemfuinabusavinstanceseceuguukussryzespawnpvfloccsxcloud-ipmyphotosfantasyleaguetwmailcleverappsscrappingccwucloudnsftpaccessgame-serverccgovobjectsrmalpgcust*svcalp1aeappenginermalpgmyspreadshop4lima2ixsquare7cloudscale123websitefirenet12hpflowgotdnslinkyard-cloudcloudnslima-citydnskingobjectstorageedaccogooruskzorgcomnetinteduxyzaéroportxn--aroport-byaassogouvcomilgobgovcloudnses-1eu-west-1us-east-1euvipit1eurarubait1s3lbwebsites3websiteru-spbru-mskelasticcsrunstnukukcaukusnl-ams-1fr-par-1fr-par-2functionsnodess3ddlwhmrdbfnck8sifrs3-websitecockpitscblmgdbdtwhkafkpubprivs3ddlwhmrdbk8sifrs3-websitecockpitscblmgdbdtwhkafks3ddlrdbk8sifrs3-websitecockpitscblmgdbdtwhkafkk8sscalebookpl-wawfr-parnl-amsbaremetalsmartlabelinginstancesdechk2kuleuvenlaravelvoorloperurownoxazapscwhstgrvaporonline-serverobservablehqelementorantagonistreclaimhostneyjoteluluencowayjelasticmatlabmagentositetrendhostingaxarnetjenv-arubajelejotehostravendbemergenttrafficplexconvexkeliwebserveboltbegetcdnstaticson-rancherprimetelonstackitunison-servicesdnshomeinfusion-ailinkyardbarsyjelecloudnscocomnetgovmycn-northwest-1cn-north-1s3s3-accesspoints3-websites3s3-accesspointrdsdualstacks3-deprecatedemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspoints3s3-accesspointrdsdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicn-northwest-1cn-north-1cn-northwest-1ebcomputeelbcn-north-1airflowcn-northwest-1cn-north-1oncn-northwest-1cn-north-1amazonawssagemakeramazonwebservicesdirectasgdsdhehahljlnmhbacscahqhshhihnlnynsnmofjbjzjxjtjhkcqtwgsjssxnxjxgxxzgz網絡网络公司orgmilcomnetedugovxn--55qx5dcanva-appsxn--io0a7iquickconnectcanvasitekhsjxn--od0algcanva-codemyqnapcloudsrvrlessclustersrealtimestorageleadpagescarrdcrdorgmilcomnomnetedugovhidnssupabaserdpareplmypiumsoxmitotaplpagesfirewalledreplitowodevwebview-assetsvfswebview-assetss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9consent-portals3s3-accesspointdualstackanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstacks3-deprecateds3-websitebedrock-agentcores3-object-lambdaexecute-apibedrock-agentcores3s3-accesspoints3-websites3-accesspoint-fipss3-fipss3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apis3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websiteaws-cloud9emrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9vfss3s3-accesspointdualstackemrappui-prods3-websiteaws-cloud9emrstudio-prods3-object-lambdaemrnotebooks-prodexecute-apicloud9eu-west-3ap-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1us-northeast-1ap-southeast-1me-south-1af-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1mrapaccesspoints3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstacks3-deprecatedanalytics-gatewayemrappui-prods3-websites3-accesspoint-fipsaws-cloud9s3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apicloud9s3s3-accesspointdualstackemrappui-prods3-websites3-accesspoint-fipss3-fipsemrstudio-prodbedrock-agentcores3-object-lambdaemrnotebooks-prodexecute-apis3eu-west-3ap-south-2eu-south-2computes3-ap-northeast-2elbrdss3-ap-east-1s3-sa-east-1s3-us-gov-west-1s3-eu-central-1s3-ca-central-1eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3s3-website-us-west-2s3-website-eu-west-1s3-external-1eu-central-1me-central-1ca-central-1il-central-1s3-us-west-1s3-eu-west-1s3-website-sa-east-1s3-website-ap-southeast-2ap-northeast-1ap-southeast-1s3-us-west-2s3-eu-west-2me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2s3-website-ap-southeast-1s3-1s3-globals3-ap-northeast-3eu-north-1airflowap-southeast-2s3-us-gov-east-1s3-fips-us-gov-east-1s3-me-south-1s3-ap-south-1ap-northeast-2s3-website-us-west-1ap-southeast-5s3-eu-north-1s3-ap-southeast-1s3-website-us-gov-west-1compute-1s3-eu-west-3us-gov-west-1s3-website-ap-northeast-1us-gov-east-1s3-fips-us-gov-west-1s3-website-us-east-1s3-ap-southeast-2ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1s3-us-east-2s3-ap-northeast-1authauthauth-fipsauth-fipseu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1mx-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2ap-east-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1eu-west-3eu-south-2ap-southeast-3eu-central-1ca-central-1ap-northeast-1ap-southeast-1ap-south-1us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5eu-west-1us-east-1ap-east-1sa-east-1csrsites*sharedframeservicesbuilderstg-builderdev-builder*ociocpocsazuregcpawsdemoinstanceeu-west-3ap-south-2eu-south-2eu-central-2ap-southeast-3ap-southeast-4ap-northeast-3eu-central-1me-central-1ca-central-1il-central-1ap-northeast-1ap-southeast-1me-south-1af-south-1eu-south-1ap-south-1ap-southeast-7us-west-2eu-west-2us-east-2eu-north-1ap-southeast-2ap-northeast-2ap-southeast-5us-gov-west-1us-gov-east-1ap-southeast-6ca-west-1us-west-1eu-west-1us-east-1ap-east-1sa-east-1previeweu-4us-4us-1eu-1us-2eu-2us-3eu-3s3-websitekrkrobjectprivateobjectkrkrskrkrsobjectkrprivateobjectkr-privatecomputepaasrag-cloudrag-cloud-chjcloudjcloud-ver-jpcdemonodebalancermembersipeuxvsoncillaocelotonzayalilynxsphinxfentigercustomercaracalsgkrobjectstoragedesgkrusobjectkrkr-naverkr-naver-devkrprivatewebsiteobjectkr-naverkr-privatekr-naver-devjpjpkrjp4jp5s3-website-jpjpkrjp4jp5objectprivateobjecto365cloudstaticxendevapp001testcode-builder-stgplatformmediasiteprojedrydpagesstagingjsx0desazacncoitrueu4uhkukgrbrushatenadiarymyspreadshopfrom-flfrom-wvwebspace-hosttheworkpchatenablogcursorusercontentservesarcasmapplinzisakuratanwixsitefin-ncloudstoragegov-ncloudstorageappchizigiizeis-into-carsdnsiskinkyadobeaemcloudis-a-therapistpgfogmyvncdojinis-an-actress1kappfldrvkozowqa2jpnmexprgmrfirewall-gatewaydynnscafjsfbsbxooguyfrom-gawoltlab-demois-a-anarchistwiardwebteaches-yogadattowebtb-hostinglive-websiteservegamegotpantheonfrom-nhsubsc-payfrom-ohvipsinaappfrom-cadyndns-officeztna-dingtalkhomelinuxfrom-mahercules-appservebbsstreakusercontentfrom-okfrom-wyfastly-terrariumis-a-llamaqualyhqportalserveexchangeon-vaporvivenushopciscofreakgrayjayleaguesmetaaiusercontentfrom-iais-a-libertariansaves-the-whalestaveusercontentyolasiteoperaunitepoint2thisis-a-catererclaudeusercontentlinodeusercontentfrom-vagithubusercontentsells-for-lesshosteurcanva-appsplaystation-cloudddnsfreefrom-pafrom-prfrom-waddnskingoutsystemscloudhotelwithflightmydattois-a-nascarfanmydbserverminiserverdamnserverservehumouris-a-playerfrom-nvfrom-nmemergentagentgentappsamplifyappfrom-kyis-an-accountantnfshostserveircfrom-akpythonanywherestackhero-networkpostman-echolikescandydyndns-mailobservableusercontentserveftpfreeboxosfrom-utcdn77-storageamazonawsneat-urlnclouddyndns-serverlinodeis-a-teacherfrom-vtgleezemythic-beastsus1-pleniteu1-plenitla1-plenitpaywhirlservecounterstrikejdevcloudhealth-carereformis-into-animegoogleapisis-a-painterafricaisa-hockeynutatmetais-an-actora2hostedis-a-democratdatadetectest-le-patrondigitaloceanspacesonhomemadeis-a-designeris-a-hunterlinodeobjectstemp-dnsissmarterthanyoufrom-arsimplesiteevennodetownnews-stagingis-a-liberalgooglecodejelasticservemp3qualyhqpartnerdyndns-free1cooldnsest-a-la-masiondrayddnsdynuddnsfrom-orfrom-miis-a-bloggerfrom-himydobisscanvacodeis-an-engineerest-a-la-maisonupsunappfreshasitedevinappswafflecellmyasustorwpenginepoweredfrom-ctservep2psame-appmyshopblocksthingdustdataaspirethemeslikes-piediscordsezis-with-thebandlpusercontentis-leetshopitsite3utilitiesis-a-personaltrainersinaappladeskis-a-cheflogoipselfipbase44-sandboxnospamproxyalibabacloudcsmesswithdnsphronusercontentauthgearappsiamallamawithgooglelutrausercontentmochausercontentframercanvasmytabitdyndns-homew-credentialless-staticblitzcpserverdiscordsaysis-a-nurseappspotatlassian-isolated-3premotewdfrom-mtwixstudiocode0emm180rmyactivedirectoryawsappsmytuleapdnsabrpolyspaceqbuserrenderbuiltwithdarkboutirgotdnsabrdnsdopaascanva-hosted-embedawsglobalacceleratorhomesecuritypcmyiphostditchyouripclever-clouddyndns-ipon-aptibleis-a-musicianhosted-by-filessecuritytacticsappspaceusercontenthomeunixstrapiappsame-previewcf-ipfsmycloudnaselasticbeanstalkis-certifieddontexistkasserverik-serverdrive-platformatlassian-3pfirebaseappncpstorageherokuappawsapprunnerbarsycenteris-a-cubicle-slaveservehttpmyshopifyis-a-guruquicksytessiiitesorsitesmagicpatternsappis-a-cpameteorappfrom-wiis-a-rockstarbumbleshrimpdattolocaldatabricksappsreadthedocs-hostedfrom-rifamilydsdyndns-picsmyoxypagesplesknsbplaceddnsaliasdynaliasdyndns-remotedoomdnsip-ddnsblogdnsis-a-doctorroutingthecloudamazoncognitobarsyonlinedsmynasddnsgurucloudflare-ipfsdeus-canvasfrom-idsmushcdnpagespeedmobilizergcorecdndyndns-at-homeunusualpersonhosted-by-previderis-a-republicandyn-o-saurstreamlitappworkisboringonthewificprapidqualifioappis-uberleetis-slickgetmyipwpdevcloudtypeformdyndns-at-workgentlentapismynascloudw-corp-staticblitzfrom-ingeekgalaxyservebeerfrom-mdonrenderspace-to-rentaivencloudappspacehostedwafaicloudcodespotblogspotatlassian-3p-us-gov-modfrom-ndfrom-msis-a-techieis-a-studentcustomer-ociis-a-photographerdurumisfrom-ksmassivegriddyndns-wikiis-an-entertaineris-a-hard-workermysecuritycameraprairielearn-user-contentfrom-mnrackmazedyndns-blogis-a-bulls-fanwritesthisblogfreemyipsimple-urlfrom-sdninjaneer-sitesreservdauthgear-stagingest-mon-blogueuris-into-gamesrice-labsxtooldevicesakurawebis-an-anarchistoraclecloudappsdyndns-worksells-for-urhcloudfrom-dcfastvps-serverwpmucdnis-a-geekscrysecfrom-txis-into-cartoonsmodelscapetrycloudflarelocaltonetstreak-linkbalena-devicesfrom-njforgeblocksfreebox-oswebadorsitefrom-ncdoesntexisthobby-sitestreaklinkshomesecuritymacshipstaticownprovidertuleap-partnersdattorelaywphostedmailservequakeis-a-socialistservehalflifepivohostingdynuhostingquipelementsw-staticblitzdyndns-webfrom-deproject-studyis-not-certifiedhercules-devis-a-financialadvisoramazonlightsailservepicsis-a-greenloseyouripfrom-ilwithyoutubemwcloudnonprodwiredbladehostingdnsdojofrom-tnpixolinomyqnapcloudncloudstorageis-an-artisthostedpiis-a-landscaperauiusercontentoaiusercontenton-forgeis-a-conservativedreamhostersnet-freaksapps-1and1is-goneencoreapiwordsmithmcpcontentfastly-edgefrom-nesalesforcefrom-scdeployagentoraclegovcloudappsfrom-alis-a-lawyercechirevultrobjectsstufftoreadisa-geekddnsgeeklovableprojecttry-snowplowfrom-moblogsyteis-a-bookkeepernogmyforumravendbmyboxdeelementoredsaacficogoorinforgcomgobnatneteduidstoreorgcomnetintedudevnomepublorgcomneteduathgovtestscalculatorspaynowinfoquizzesresearchedcloudnsfunnelsassessmentsjscaleforcetmacltdorgmilcompronetgovbizpresseklogesrsccloudcustomfltusrcloude4corealmgovmunicontentproxy9metacentrumdyndyndyndnsdynpagespages-researchitionoccustomercomymyspreadshopipv64diskussionsbereich4limacomrubgov2ixfirewall-gatewayddnssspdnsbarsykeymachinesquare7myhome-serverspeedpartnercommunity-proschuldockxenonconnectgünstigliefernbwcloud-os-instancedyndnssecmy-routerxn--gnstigliefern-wobin-butterl-o-g-i-nisteingeekin-dslin-berlinin-brbfuettertdasnetzleitungsenin-vpnlcube-serverdyn-ip24logoipdyn-berlinruhr-uni-bochum12hpgoipsrvdnsfruskygit-repossvn-reposinternet-dnsgünstigbestellenhome-webserverxn--gnstigbestellen-zvbbplacedheimdnscosidnswebspaceconfiglima-citydyndns1istmeinvirtualuserschulplattformmy-gatewayddnsseclebtimnetztest-iservmein-iservvirtual-userhome64iservschuletaifun-dnstraeumtgeradeschulserverdynamisches-dns123webseitednshomehs-heilbronndnsupdaterbssgraphicdwadpdwdaepeweaawapaafpfwfabwbpbacwcpcciwebuserapiobjectssites*teamst3r2lpuncldabymebravepanelngrokiservstglclcrmerpflypagesbarsyvivenushoplocalcertlocalplayerbearbloggatewaydeno-stagingis-not-ais-a-goodbotdashvercelmocha-sandboxplatter-appreplitgithubpreviewworkersinbrowserevervaultis-ahrsndenoxmitmodxmyaddrstorageapipayloadgrebedocruncontainersreliantlabsstgstagelclstageloginlineis-a-fullstackcodepenreliantpreviewngrok-freeis-coolpagelemonstoragewebharemediatechlibp2pdiscoursecomyspreadshopstoreregbiz123hjemmesidefirmcoorgcomnetedugovsldorgmilcomwebgobartnetedugovtmorgpolcomsocartnetedugovassoagrondiscoodontk12medcuegyecpaabgengorgmilgalsaltulcomadmesmgobpubdocmonfindgnriouioproartlatvetnetfotedulojgovntrturibrbarxxxofficialbasechefprofmktgpsictechinfoarqtcontdentrrpppsiqgit-pagesritmedfieorgcomlibprieduaipgovriikmeactvsportorgmilcomscieunnetedugovnameinfopintouchtawktotawkmyspreadshoporgcomnomgobedu123miwebcomputeorgcomnetedugovbiznameinfocognito-idptransfer-webappeusc-de-east-1onjelasticnxaspdnsbarsydirectwpdeuxfleurstransurldogadoprvwcloudnsamazonwebservicesdnshomeuserpartycokoobinmkmspaceviewfidymyspreadshopalandkapsiikixn--hkkinen-5wacloudplatformhäkkinen123kotisivuidacorgmilcompronetedugovbiznameinforadioorgcomneteduusercocomexperts-comptablestmmyspreadshopgretaprdcomnomynhccifbxoshuissier-justicenotairesaeroportfreeboxoson-webavocatassoportgouvkdnschirurgiens-dentistes-en-franceavouesfbx-os123sitewebveterinairechirurgiens-dentistespharmacienchambagrimedecinfreebox-osdediboxgoupilexportmszicpyicpvicppleysheezypagesedugovcnpyorgcomcybllcpvtnetedugovtnxonlineschoolddnsdaemond6atcopanelorgnetplybotdashstackitkaasorgmilcomnetedugovbizmodltdorgcomedugovcoorgcomneteduappwriteacorgcomnetedugovcloudtranslateusercontentorgcomnetedumobiassoorgcomnetedugovbarsysimplesiteindorgmilcomgobneteduorgcomwebnetedugovguaminfonxhra教育敎育網絡网絡组織組織网络網络组织組织公司政府個人个人箇人ltdorgcomincneteduidvgovxn--uc0ay4axn--55qx5dxn--mk0axixn--io0a7ixn--uc0atvxn--zf0avxxn--lcvr32dxn--od0algxn--wcvs22dxn--gmqw5axn--od0aq3bxn--mxtq1mxn--ciqpnxn--tn0agxn--gmq050iorgmilcomgobnetedufngocdnappvoatixportiservwp2tempurlfreesitewpmudevmyfastgadgetcloudaccessjeleambahalfboltfastvpsemergenteasypanelopencraftizcombrendlynamefromrtpersoadultmedorgpolrelcomproartnetedufirminfoassoshopcoopgouvtmcomediahotelforumvideosportorgsexagrargameslakaseroticaerotikatozsdereklamcasino2000filmsuliinfoboltshopprivnewsszexcityutazasjogaszkonyveloingatlaneacaicogoormyᬩᬮᬶmilwebschnetkopbizzonedesaponpesxn--9tfkymyspreadshopgovmytabittabitorderravpageaccok12idforgnetgovmuniltdplcaccotttvorgcomnetmeca6g5gpgamubacaicniocoukuptverdruscsdelhiindorgmilcomwebnicfingenpronetintedugovresbizbiharbarsyinternetbusinessschooltravelsupabasealumnigujaratfirminfoaeropostbankcoopindevscloudnsno-ipbarsybarrell-of-knowledgebarrel-of-knowledgensupdategroks-thisdnsupdatefor-ourknowsitalldvrcammittwalddynamic-dnsv-infowebhopselfipdyndnshere-for-moreilovecollegemayfirstforumzcloudnsmittwaldservertypo3servergroks-theeusekd1cdndyndnsidrawsainaueuapjpusstagemocksysdevicesclientcustreservdcustdevdisrecprodtestingcowzbeebyteutwenteboxfusebravepstmndedynngrokorgmilcomnomnetedugovqcxqzzbarsythingdustmailerpagemo-siemensrb-hostingfh-muenstergitbookbluebitecloudbeesusercontentnodeartterramindkiloappsforgerockdarklangresinstagingapigeebubbleb-datascryptedhypernodedappnodepantheonsitegitlabgithubkeeneticvirtualservercleverappshostyhostingon-rioedugitticketstelebitwixstudioon-k3sicp0icp12038jeleqotolairbubbleappsmyaddrstolosmyrdbxwebflowdrive-platformbeagleboardhasura-applolipopdefinimavaporcloudmusicianwebflowtestazurecontainerresindevicereadthedocsloginlineeditorxmoonscalesandcatsbasicserversubscribepagewebthingsbrowsersafetymarkbeebyteappbitbucketidaccovistablogorgschnetgovxn--mgba3a4f16axn--mgba3a4fraarvanedgeايرانایرانjclaspeziapdudcefegelemeperetevebacanatavaparasabgagfgogrgpgalclblimfmrmcbmbvbfclcmcvcrcpcchlimifibicivipirisimncnbnanenrnpntnnolomobocoaogorosopotoptvtatctbtmtltotpusulunutpspapaqsvpvvvtvavvrtrsrprgrfrcrbrarorkrvstsssbscsmsispzczbzbozen-suedtirolmyspreadshopxn--bulsan-sdtirol-nsbxn--valledaoste-ebbtrentinoaltoadigetrentin-sued-tirolxn--forlcesena-c8axn--forl-cesena-fcbxn--bozen-sdtirol-2obtriestetrentinsuedtiroltrentino-s-tirollecceudineaostesienaparmaluccapaviagenoapaduaaostamonzaabruzzoternirietiturinmilanbozenlaziofermoleccocuneonuoropratola-speziavdataaligfvgpugmolcalcamlomumbsicpmnvenvaoedugovabrsarmaremrbastoslazibxosfirenzetrentinosüdtirolval-d-aostavalle-aostamessinacremonaravennatoscanatrentin-suedtirolbolognacalabriaurbinopesarofriuli-v-giuliaogliastraxn--valle-aoste-ebblaquilaandriatranibarlettasyncloudxn--valle-d-aoste-ehbaostavalleyvalled-aostatrentino-alto-adigevallee-d-aostexn--balsan-sdtirol-nsbpistoiasicilialucaniacataniaiserniaperugiabresciaveneziagorizialiguriaimperiabulsan-suedtirolbalsan-suedtirolbarlettatraniandriaxn--trentino-sdtirol-szbforlì-cesenatuscanyvallée-d-aostemantovavallée-aostecasertapiemontevalleaostaval-daostafriulivgiuliatrevisoforli-cesenavalléedaosteferrarapescaravald-aostatrentino-altoadigefriuli-vegiuliavallee-aostecarboniaiglesiastarantomediocampidanovalleedaostetrentinosud-tirolcampobassotrentinsüd-tiroltrentinosüd-tirolmonzabrianzatrentino-südtirolxn--trentino-sd-tirol-c3bpotenzacosenzavicenzaemiliaromagnavenicefrosinonemarchepordenonetrentinosued-tirolvaresemolisevalléeaostefriuli-veneziagiuliabasilicatalatinaanconasavonaveronamodenabiellabolzano-altoadigepugliafoggiaumbriatrentino-stirolgenovapadovamateranovararagusapiacenzatrentinostirolvalleeaostetempio-olbiasudsardegnatrentinsudtirolmassa-carrarafriuliveneziagiuliatrentinosuedtirolandria-barletta-tranitrapanixn--cesenaforl-i8amaceratacaltanissettaascoli-picenobrindisicarraramassacagliaririmininapolivibo-valentiachietibulsan-sudtirolbalsan-sudtiroltrentino-a-adigebulsanbalsaniglesiascarboniamilanotorinoteramodell-ogliastraarezzotrentinoalto-adigerovigotrentovenetoiglesias-carboniatrentino-sud-tirolaltoadigereggio-emiliareggio-calabriasardegnatranibarlettaandriapiedmontxn--sdtirol-n2amedio-campidanotrentino-süd-tirolfriuli-vgiuliafriuli-ve-giuliaromeennaromapisa32-b16-b64-blodiastibarineencomonaplesforlicesenailiadboxosalessandriasicilytrani-barletta-andriaxn--trentin-sdtirol-7vbpesarourbinotrentinsued-tirolcesena-forliforlìcesenaemilia-romagnamonzaebrianzaxn--trentinsdtirol-nsbtrentinos-tiroltrentinsüdtirolvalledaostaolbia-tempiocampidanomediovibovalentiasassarivalle-daostalombardysud-sardegnafriulivegiuliareggioemiliamonzaedellabrianzaalto-adigevercellitrentin-sudtiroltraniandriabarlettatrentino-sudtirolascolipicenobozen-südtirolfriulive-giuliaflorencexn--cesena-forl-mcbcarbonia-iglesiasaosta-valleycarrara-massadellogliastratrentinoa-adigexn--valleaoste-e7apesaro-urbinoxn--trentinosdtirol-7vbxn--trentin-sd-tirol-rzbxn--trentinsd-tirol-6vbtrani-andria-barlettatrentin-süd-tirolxn--trentinosd-tirol-rzbgrossetomonza-e-della-brianzasüdtirolreggiocalabriatrentinoaadigetrentin-südtirolverbano-cusio-ossolafriuliv-giuliaverbaniacampaniatrentino-aadigefriulivenezia-giuliasardiniaandriabarlettatranibarletta-trani-andriacatanzarooristanourbino-pesarocesena-forlìvalle-d-aostacampidano-medio123homepagesiracusatempioolbiasuedtirollombardiaavellinocesenaforlìtrentinofriuli-venezia-giuliabozen-sudtirolandria-trani-barlettabulsan-südtirolbalsan-südtirolmonza-brianzabolzanotrentino-sued-tirolbellunosalernolivornocrotonesondriodnshometrentinsud-tirolmassacarraratrentin-sud-tiroltrentino-suedtirolviterbobergamocesenaforliolbiatempiopalermobeneventoagrigentoofcoorgnetfmaitvphdengorgmilcomschnetedugovperagrikanieasukehandachitatokaiaisaikonanoharuamaobuhigashiuraowariasahiinuyamatobishimaiwakurashitarainazawatoyonegamagorimihamatoyotataharakariyayatomioguchikomakimiyoshinishiotokonamekiyosuchiryutoyohashiokazakiisshikikasugaikotakiratoeianjotogofusosetohazutsushimashinshirotakahamanisshinshikatsuhekinantoyokawaichinomiyatoyoakeodateogataakitaikawakyowahonjoogayurihonjonoshirokamiokakatagamimitanegojomeyokotekosakadaisenkazunonikahohonjyomoriyoshimisatohappoukamikoanihachirogatahigashinarusesembokufujisatokitaakitaitayanagiowanitakkomutsutsurutahirosakigonoheoirasetowadamisawanohejiaomorishingohiranairokunohehashikamitsugarushichinohehachinohenakadomarisannohekuroishisakaeisumiasahiotakiinzaiabikomatsudoyachiyomutsuzawakujukuriomigawakashiwatoganemihamanaritasakuranagaramobarahanamigawachoshishiroichoseikozakishisuikatorimidorichonankyonanfuttsuonjukufunabashinagareyamanodasosatakochuotohnoshourayasukimitsuyokaichibayotsukaidosodegauratateyamakamagayayokoshibahikariyachimatakatsuuratomisatokisarazukamogawaichikawanarashinoichinomiyashimofusaminamibososhirakoichiharaoamishirasatoikatahonaiainansaijoseiyoiyoozuuwajimaniihamanamikatamasakiuchikokihokutobetoonshikokuchuomatsuyamaimabarikamijimakumakogenyawatahamamatsunosabaeikedaobamasakaifukuiohionotsurugamihamawakasaminamiechizeneiheijikatsuyamatakahamaechizensoedaukihaomutaokawanishiogoribuzenonojosueumiokiotochikugosasagurisaigawamizumakishinyoshitomikurumekurateyamadakasuganakamamiyamanogatatakatahakataiizukakawaratagawakasuyaashiyainatsukimunakataminamitsuikishonaikurogifukuchikeisenhigashimiyakoshinguyukuhashiokagakiyamekogaongausuikahotohochuotoyotsumiyawakadazaifuhisayamatachiaraiyanagawanakagawahirokawachikujochikushinochikuhochikuzennamieotamaokumashowateneiiwakikoorinangoononishigoshimogoomotegomishimafukushimaasakawakagamiishishirakawaiitatefutabahiratayugawahanawakitakatakawamatakunimiyabukibandaihigashihironoyamatomiharuyamatsuriaizubangedatesomaaizuwakamatsuyanaizuaizumisatonishiaizuizumizakikitashiobarataishinkaneyamakoriyamainawashirotanagurafurudonosamegawasukagawaishikawatamakawaikedaogakitaruiginanenahashimahichisonakatsugawaibigawashirakawamizunamiminokamomitakekawauesekigaharatomikasakahogikitagatayamagatatajimianpachimotosuyaotsukakamigaharahidakanisekitokigujominogodoyorogifukasamatsutakayamawanouchihigashishirakawakasaharashimonitatsumagoichiyodakannakanrashowameiwakiryuotaoratomiokafujiokaitakuranaganoharahigashiagatsumatakasakishibukawaminakamikatashinatsukiyonokawabanumataannakaoizumimidorishintoisesakiuenoyoshiokakusatsutakayamanakanojonanmokutamamuratatebayashimaebashiotakekaitadaiwahongofuchukuietajimashobaramiharahatsukaichihigashihiroshimamiyoshikumanokurenakasakaseraseranishiasaminamifukuyamashinichionomichiosakikamijimajinsekikogentakeharaotobenanaeikedatohmaozoraobiraabirakyowaeniwataikibibaisharirebunerimohiroooketootarupippunishiokoppechitosefurubirahakodateshiranukakitahiroshimakushiroobihironanporoiwamizawaniikappukunneppufukushimanakasatsunaitoyourakuromatsunaiakabirakamisunagawashibechaurakawakamifuranonakatombetsuasahikawashimokawakayabeokoppebiratoriabashirisaromaatsumanumatahidakabifukamukawamikasahorokanaitoyotomisarufutsuhigashikawaishikarikitamiyoichiesashiiwanaitomariminamifuranoakkeshifuranotoyakoyakumootoineppushikaoishiraoinemuronayorohaboroashorobihororishirifujiutashinaihokutotakasuebetsuurausuassabukikonaishimamakinaiedatetoyabieinikiesanuryuoumuteshikagarikubetsuashibetsukimobetsuaibetsutobetsusobetsuembetsushimizuchippubetsurishirihokuryuhoronobeshintokutsubetsushibetsuhonbetsumombetsutsukigatakuriyamakoshimizushiriuchikutchanmurorannoboribetsukamishihorowassamushinshinotsukembuchiwakkanaikamoenaikiyosatotakinoueshikabesunagawafukagawanakagawatakikawakamikawahigashikagurahamatonbetsumatsumaemoseushirankoshishakotanimakanemashikeotofuketomakomaisandatambaitamiawajikasaiasagoshisoonoakoyashirotoyookaminamiawajiinagawafukusakitakasagokamigorikasugaharimayokawaashiyahimejiakashitaishiaogakisannantakinosumototakarazukanishinomiyashingugoshikinishiwakiyokatakaaioimikisayoyabukawanishiamagasakisasayamashinonsenkakogawaichikawakamikawatatsunotsukubaiwamaogawaasahisakaitokaioaraiitakobandodaigosuifuinaamikasumigaurakashimaomitamayachiyoshimodatetomobetoridehitachinakainashikisakuragawakasamayawaramoriyahitachiomiyanamegatayamagatahitachikamisuushikutakahagiibarakitonekoganakasowayukimihojosomitoryugasakishimotsumafujishirotsuchiurachikuseihitachiotashirosatotamatsukuriuchiharashikahakuinanaotsubatawajimakahokukawakitatsurugikaganominotosuzuuchinadakomatsuanamizunakanotohakusannonoichikanazawaiwateshiwafudaikawaimoriokaofunatohanamakikuzumakikitakamininohekunoheyamadayahabasumitaichinosekitanohatahiraizumirikuzentakatajobojiotsuchihironomiyakoiwaizumikarumaiichinohenodakujitonooshushizukuishifujisawamizusawakamaishikanegasakimannoutazukotohiraayagawazentsujihigashikagawauchinomikanonjisanukimarugamemitoyotakamatsutadotsunaoshimatonoshoakuneamamiizumihiokiyusuikinkoisasookouyamanakatanekagoshimakanoyaisenkawanabeminamitanemakurazakitarumizunishinoomotematsumotosatsumasendaioimatsudaayaseebinamiurazushinakaiodawaraiseharasagamiharahakoneaikawakaiseiatsugitsukuihadanoyamatoyamakitazamaoisochigasakininomiyayokosukakamakuraminamiashigarafujisawasamukawakiyokawahiratsukayugawaraokawaumajikochitsunootoyoakiinonishitosayasudahidakamiharasakawaniyodogawahigashitsunokagamigeiseisusakiotsukinaharisukumomurototosakamiochitoyotosashimizumotoyamanankokunakamurakitagawayusuharaogunichoyoukiasoutoozugyokutoamakusamifunetakamoriyamagaminamataminamiogunikikuchisumotoyamatonagasumashikiaraokumamotokamiamakusanishiharayatsushiroayabeseikasakyoideineujinakagyokameokakyotangokyotanabekyotambaminamiyamashiroyamashinatanabeyawatawazukaminaminantanmiyazuhigashiyamafukuchiyamakitamukokamojoyokizumaizuruujitawaraoyamazakinagaokakyokumiyamakawagoeinabeshimameiwaasahitaikiudonoisetsukisosakikuwanamihamamiyamasuzukatamakimisuginabarikumanokomonominamiisewataraitobakiwatakikihotadomatsusakayokkaichikameyamaureshinoishinomakishichikashukuohirataiwaosakizaohigashimatsushimashikamaiwanumashibataogawaraonagawakawasakiseminemarumoriminamisanrikukakudamuratawakuyatomiyanatoriwataritagajomisatotomekamirifushiroishimatsushimayamamotoshiogamafurukawahyugaebinotsunosaitoayakushimanobeokakitauramiyazakitakazakigokaseshiibamimatashintomikunitomikitakatakobayashikawaminamitakaharukijotakanabemiyakonojonishimeranichinankitagawakadogawamorotsukakisofukushimaminamimakisakaeobuseikedaogawamiasaokayaasahiotakiotarichinoinaomichikumakomaganechikuhokukaruizawayasuokaooshikaikusakaminamiaikitogakushimatsukawakawakamitateshinatakamorikitaaikishiojirimiyadahakubaiizunaiijimaiiyamamiyotasuzakayasakatoguraookuwanagawaminowahirayayamagataminamiminowafujimiomachisakakitakaginaganonakanosakuhokomoronagisoshinanomachiwadauedaiidaharasuwatomiachiaokianankisosakunozawaonsenagematsutakayamashimosuwamatsumotoyamanouchinakagawamochizukiazuminotatsunoobamaomuraseihiunzenosetofutsuikichijiwanagasakiisahayahasamisaikaikawatanasasebohiradokuchinotsugototogitsutsushimashimabarashinkamigotomatsuurayamazoekashibaikomakawaitenrioyodosangokoryoudaojiikarugayamatokoriyamatenkawakatsuragikurotakikawakamimiyakemitsuetakatorikamikitayamayamatotakadahegurishinjokanmakisakuraitawaramotogoseoudanarasoniandokawanishishimoichihigashiyoshinokashiharashimokitayamanosegawayoshinomintsivorytopazsakuragehirnsumomoaseinetopalmail-boxmokurenyoitamuikaojiyagosensanjoaganomyokoseiroagaomishibataniigatanagaokamurakamiuonumayuzawakariwatagamitainaitsunanminamiuonumatochioyahikojoetsuseiroukamosadoizumozakitokamachiitoigawasekikawakashiwazakitsubamemitsukekokonoesaikiusukibeppuusahimeshimakunisakihasamataketatsukumihitaoitahijikusuyufukujukamitsuebungoonobungotakadaibaraniimibizentsuyamaokayamakasaokahayashimayakagemaniwaakaiwamisakishinjotamanotakahashikibichuowakesojanagishookumenannishiawakurakurashikiasakuchisetouchikagaminosatoshotomigusukunakagusukuyaeseizenaurumaiheyaaguniogiminanjokinminamidaitokitanakagusukuyonaguniokinawaishigakikunigamiurasoekadenataramahiraraginozataketomishimojizamamitonakiitomanhigashimotobuyonabarugushikamionnanahanagohaebarukumejimakitadaitonakijinnishiharayomitanginowantokashikiishikawaikedasuitaminohizuminishisakaikananabenodaitoosakasayamayaokishiwadatadaokakaizukatondabayashichihayaakasakakumatorikadomasayamahigashiosakashijonawatehirakatataishimisakitajirihannansennankatanotoyonominatosettsuhigashiyodogawaibarakinosekitachuohigashisumiyoshifujiiderakashiwaraizumiotsutoyonakamatsubaramoriguchiizumisanoshimamototakatsukineyagawahabikinotakaishikawachinaganoyoshinogarikamiminearitaouchiimarihizenogikashimaariakekiyamafukudomikitagatakitahataomachigenkaikanzakinishiaritakyuragisagataratosutakushiroishikaratsuhamatamakouhokukawagoeyoshidasatteogoseirumaasakaurawaogawaniizaomiyayoriiotakishikihonjooganohannohanyuinasaitamaokegawaarakawayoshikawayokozehasudasayamahidakafukayachichibuiwatsukiryokamiyoshimikamiizumifujimiwarabiranzanmiyoshiminanoyashiosakadosugitomisatohigashichichibutodasokakukiyonokazoshiraokakasukabekounosukawajimatsurugashimamiyashirokitamotohatoyamamoroyamahatogayakumagayakawaguchinagatorokamisatomatsubushinamegawatokigawakamikawafujiminohigashimatsuyamakoshigayatokorozawas3isk01isk02ryuohkoseikonanaishorittotakashimamaibarahikonetorahimenishiazaikokagamokotoyasuotsukusatsunagahamamoriyamatoyosatotakatsukinotogawaomihachimanhigashiomiakagiunnanizumogotsuamayatsukakakinokimatsuehamadamasudahikawahikimiokuizumoyasugiyakumomisatotamayuohdahigashiizumookinoshimanishinoshimatsuwanoshimaneshimadafujiedayoshidashimodagotembaiwataatamikosaiyaizuitoizumishimahaibaramakinoharaomaezakikawanehonkannamisusonohigashiizufukuroinumazukawazufujiaraishizuokahamamatsushimizuizunokunimatsuzakimorimachiminamiizunishiizukikugawakakegawafujikawafujinomiyaujiietsugaoyamayaitaohiranikkoashikagakuroisokanumasakurashioyakarasuyamamotegiichikaikaminokawatochigihagamokanogisanobatonasumibunasushiobaranishikatautsunomiyaiwafunemashikoshimotsukeohtawaratakanezawaitanokomatsushimatokushimaichibaminamiaizumiwajikikainanmiyoshinarutomimamugiananmatsushigesanagochishishikuinakagawamachidachiyodakomaefussainagitaitochofufuchuomeotahigashiyamatotoshimaokutamaaogashimakodairaedogawaarakawahachiojishinagawatachikawashibuyasuginamihinodekiyosesumidaoshimanerimamitakahamuraadachinakanomizuhobunkyomegurominatokoganeihigashikurumekokubunjihigashimurayamamusashimurayamatamakitahinochuokotokatsushikakouzushimaogasawaraakishimakunitachishinjukusetagayamusashinohachijoitabashiakirunohinoharachizunanbukotouramisasawakasayonagokogehinoyazutottorinichinansakaiminatokawaharaoyabetairainamiasahinantoimizufuchutakaokakurobeyamadajohanatoyamatonaminyuzenfunahashinakaniikawanamerikawaunazukitogahimiuozufukumitsutateyamakamiichiiwadearidayuasainamitaijikatsuragiaridagawatanabemihamahidakakainankiminomisatoshingushirahamakamitondayurakozakoyagobokitayamawakayamakudoyamahashimotokushimotokozagawahirogawakinokawanachikatsuurarsuseroeoishidasagaeoguniasahinagaitendonanyoobanazawanishikawasakataohkuratozawamikawamamurogawayamagatafunagatatakahatashonaishinjokahokuiideyuzakawanishitsuruokakaminoyamayamanobeshiratakamurayamanakayamakaneyamahigashineyonezawasakegawamitouubeyuuabushimonosekitabuseoshimatoyotaiwakunihikarishunannagatohagihofukudamatsutokuyamashowadoshitsurunanbukoshukaiminami-alpsnirasakikosugeotsukioshinohokutominobuyamanashifuefukichuokofuichikawamisatoyamanakakonakamichitabayamanishikatsuranarusawafujikawahayakawafujiyoshidafujikawaguchikouenohara長野京都岐阜大阪三重群馬千葉滋賀佐賀奈良adednelgaccogogror秋田愛知高知埼玉沖縄栃木熊本岩手青森山梨新潟島根鳥取長崎香川宮城石川大分宮崎茨城山口兵庫山形徳島広島福島福岡岡山富山静岡愛媛福井東京xn--4it168dhatenadiaryxn--vgu402ckawaiishophatenablogcocottenamaste北海道penneehimeiwateversestabachibashigagonnagunmapermahaccaakitaosakauh-ohblushkochiaichifukuikuroncapooitigohyogotokyokyotopunyuthickcheap0t00g00j0mie2-ddaapyawjg0amfemsubxiiboomoobutchueekpgwrgrherskrboyrdyupperunderflierchipsmydnsheavyangryhippygirlyrulez神奈川鹿児島和歌山bambinaxn--nit225kokayamasaitamaxn--k7yn95exn--1lqs03nsapporoparasitelolipopmcxn--efvn9sniigatafukuokatokushimafukushimahiroshimakagoshimafakefurokinawaxn--8pvr4ucoolblogxn--0trq7p7nnkawasakinagasakimiyazakichilloutxn--8ltr62kxn--klty5xpeeweezombiecutegirlxn--rny31hxn--uuwu58axn--ntso0iqx3axn--djrs72d6uytoyamanikitanyantakagawamimozanagoyaboyfriendxn--2m4a15egreaterchowderegoismyamagatafashionstorexn--elqq16hxn--pssu33lsendaimiyagixn--rht27zpecoriaomorisaloonwatsonvivianxn--djty4knobushipigboatnaganopinokoxn--f6qx53asadistvelvetsecretxn--5js045dchicappayamanashiibarakidigickgirlfriendxn--1lqs71dmongolianxn--c3s14mxn--qqqt11mtochigixn--5rtq34kparallelo0o0mondkobesagabonadecaoitanarafoolkilldecimainhiholomosblokilociaoundopupugifutankcrapflopnooroopsmodsholyjeezstripperpepperbittershizuokaxn--rht3dkitakyushureadymadeicurusversusmatrixxn--rht61ehungryfloppygloomycrankyhandcraftedlittlestarxn--klt787dxn--kltx9awhitesnowsunnydaytottorilovepoptheshopbuyshopxn--5rtp49cxn--d5qv7z876cwebaccelxn--kbrq7oxn--4pvxsxn--1ctwolovesickkumamotocatfoodxn--tor131oyokohamawakayamatonkotsuxn--ehqz56nxn--uist22hxn--6btw5axn--kltp7dyamaguchifrenchkisspussycatxn--4it797kxn--uisz3gbabybluexn--zbx025dnetgamersxn--7t0a264ckanagawaxn--6orx2rishikawaxn--ntsq17ghalfmoonschoolbusjellybeanxn--mkru45iusercontentlolitapunkxn--32vp30hsakurastoragehokkaidoshimanecandypopbabymilksupersaleweblikeraindropbackdropwebsozaikikirarahateblodaynightmeneacsccogoormobiinfoaefjusfsxxorgmilcomnetedugovorgcomnetedugovbizinfotmprdorgmilcomnomedugovassnotairespresseassocoopgouvveterinairemedecinpharmaciensorgnetedugovtraorgcomedurepgovipdiskmeneperekgacscaiiocogoitoresmshsseoulbusanulsandaeguc01milvkimmvchungnamjeonnamjeonbukeliv-dnsgyeonggijejueliv-cdnincheondaejeongangwongyeongbukgwangjuchungbukgyeongnameliv-apicoeduindorgcomembnetedugovorgmilcomnetedugovjcloudorgcomnetintedugovperbnrinfocooyorgcomnetedugovethipfscanvamypepethw3sstorachafaablekeeneticjoinmcinbrowserdwebcyonnftstoragemyfritzaemewphlxspheronachotelltdorgcomwebsocschngonetintedugrpgovassnomgacsccoorgnetedugovbizinfo123websiteidorgmilcomasnnetedugovconfidmedorgcomplcschnetedugovaccoorgnetgovpresstmassoirseproxaccosoundcasthoptocraftvp4c66orgnetedugovitsxwxmcdirmyboxbarsyedgestacksynologylogintoopencloudnohostwebhopdiskstationi234tcp4hoocgroknoipprivmydsddnsdnsforlohmustransipdscloudfilegear-sgbrasiliafilegearframerbarsybarsyonlinecoprdorgmilcomnomedugovinforgcomnetedugovnameacprorgcomartnetedugovpresseinfoassoinstgouvorgnycedugovbarsydscloudjuorgcomnetedugovminisiteaccoororgcomnetgovorgmilcompronetintedugovbizmuseumnameinfoaerocoopaccoorgcomnetintedugovbizcooporgcomgobneteduorgmilcomnetedugovbiznameaccoorgmilneteduadvgovcoorgcomnetaltgovforgotherhiskeeneticispmanagernomassoprod5476132eastasiacentraluswesteuropewestus2eastus2pnortheurope-01newzealandnorth-01southindia-01southcentralus2-01norwaywest-01eastus2-01westus2-01australiaeast-01italynorth-01israelnorthwest-01swedencentral-01westeurope-01centraluseuap-01taiwannorthwest-01uaecentral-01northcentralusstage-01israelcentral-01mexicocentral-01canadacentral-01austriaeast-01germanywestcentral-01francecentral-01ukwest-01denmarkeast-01polandcentral-01eastus-01westus-01swedensouth-01eastus3-01westus3-01brazilsouth-01centralus-01francesouth-01australiacentral-01westindia-01uaenorth-01jioindiacentral-01canadaeast-01belgiumcentral-01spaincentral-01koreacentral-01chilecentral-01qatarcentral-01westcentralus-01eastus2euap-01norwayeast-01southafricanorth-01brazilsoutheast-01germanynorth-01switzerlandnorth-01switzerlandwest-01japanwest-01southafricawest-01japaneast-01eastasia-01indiasouthcentral-01taiwannorth-01centralindia-01uksouth-01southcentralus-01northcentralus-01eastasiastage-01indonesiacentral-01australiacentral2-01australiasoutheast-01malaysiawest-01koreasouth-01southeastasia-01southeastus5-01northeastus5-01jioindiawest-01rucdnwest1-usfra1-desandboxjls-sto1jls-sto3jls-sto2aglobalabglobalsslmapprodfreetlsmapvpslon-1lon-2ny-1fr-1sg-1ny-2paassnwebpaashostingjelasticnordeste-idcsocuserpagescwebfileblobservicebuscoreatlricnjsjelasticwebsitestoragesezagbinruhuukjptsmyspreadshopmynetnameakamaiorigin-stagingfrom-coipv64dynv6cdn77serveblogadobeaemcloudhicamsprytdnsupno-ipownipbg5de5ovhicpfirewall-gatewaysytesmypsxbarsyusgovcloudapimyamazemyradwebakamaihdsaveincloudfastlylbfrom-lasubsc-paysquare7in-the-bandblackbaudcdnhomelinuxoninfernoctfcloudservebbsdns-dynamiccloudfrontakamai-stagingipifonyham-radio-opsenseeringclickrisingcommunity-profrom-nylocalcertgrafana-devedgesuite-stagingcloudflareanycasteating-organicatlassian-devmydattofeste-iplocaltotorprojectknx-serveredgekeycloudflareglobalcloudyclustercasacamserveftpakamaized-stagingakamaiorigindns-cloudmyeffectboomlabotdashbuyshousestwmailhetemlazure-mobilein-dslthruhereredirectmedynuddnsbouncemesupabaseluyanicloudappakamaicloudfunctionsdebiannhlfanpgafanstatic-accessin-vpnmysynologymafeloappudohomeftptrafficmanagersiteleafseidatmemsetcloudflarecloudaccesskeyword-onazure-apiis-a-chefdoes-itgets-itwebhopselfiphomeipkicks-assedgesuitewindowsserver-ontunnelmolemydissentscrapper-sitecloudflarecnuni5srcfggffiobbzabchrsndenodynuopikddnsvpndnsakadnselastxkinghostvps-hostfastlyhomeunixazureedgeshopselectdontexistmyfritzcloudjiffyalwaysdatasells-itsquaresbroke-itazurefddattolocalat-band-campmeinforumfamilydsentrypagesazurestaticappsdefinimabplaceddnsaliasdynaliasnow-dnsblogdnsroutingthecloudendofinternetdsmynasakamaiedgemymediapcadobeio-staticakamaiedge-stagingakamaihd-stagingddns-ipprivatizehealthinsurancelive-onkrellianschokokeksmassivegridmysecuritycamerarackmazeserveminecraftfrom-azis-a-geekakamaizedmoonscaleoffice-on-theusgovtrafficmanageradobeioruntimeedgekey-stagingreserve-onlinechannelsdvrdnsdojousgovcloudappcdn77-sslapps-1and1podzoneazurewebsitesdynathomescaleforceyandexcloudvusercontentisa-geekcdn-edgescoaemalcesappwriteazimuthtlonarvobuiltwithrocketnoticeablestorecomwebrecnetperotherfirminfoartslgdloncogoiltdorgmilcolcomplcschgenngonetedugovbiznamefirmmobiacincoorgmilcomnomwebgobnetintedubizinfocomyspreadshopdemongovtransurl123websitehosting-clusterkhplaycistrongsnesosvalervålerxn--vler-qoaossandeheroysandeherøybøboheroyherøyxn--hery-iraxn--b-5gavalerbøboxn--b-5gasandesandexn--hery-iraxn--vler-qoavålerhåreålaahavaofsfvfhlolnlalrlhmfmtmahcostntbuåstrmreigersundmyspreadshopgálsáeidsvolltingvollgildeskalflorøvadsøvardøvanylvenxn--bhccavuotna-k7astrandaxn--kvnangen-k0axn--sknland-fxaxn--mosjen-eyarakkestadhyllestadnannestadvevelstadvaapstenordre-landsondre-landsøndre-landtjieltexn--vrggt-xqadsør-aurdalsor-aurdalheradstordmoldefordeførdeseljefedjeryggehemnexn--krehamn-dxasognegranesøgnebrynetjomevallebykletokkegiskedovretjømehobølvoldasaudatolgasømnaviknadønnasomnadonnatranafrananesnaraumasmolatrænafrænalesjasmølaørstaorstahitrafloraaukraloppafrøyarissasnasahalsagalsaromsaraisaráisafroyasnåsagronghobolfjelltydalårdalardalaskimharamkraanghkekråanghkesorumbarumhurumbærumsørummodumsálátbálátfrognbjugnvåganvagangulenskienløtenlotenstrynvefsnxn--merker-kuaskaunsveiobømlobomloskjåkvardoflorovadsosalatbalatsálatklæbuklabuselbubarduulvikskjakklepprisørxn--nttery-byaeflåeidflahofmilgolholsellomskifetvikdepvgsfhsaskerrisorhamarasnesåsnesrørosrorosxn--slat-5namasoynaroyvaroyluroydyroyaskoyradoyandoyrodoymeloyradøyandøyrødøymeløyaskøylurøydyrøymåsøyværøynærøyhoylandethøylandetdivtasvuodnalørenskoglorenskognesoddtangenxn--tjme-hraxn--smla-hraxn--stjrdal-s1aunjargalillehammerunjárgaxn--hamary-fyadavvenjargaxn--bearalvhki-y4a123hjemmesidegjerdrumxn--brnnysund-m8acxn--tnsberg-q1axn--mlatvuopmi-s4axn--snsa-roaxn--skierv-utaxn--brum-voatysfjordkvafjordeidfjordkvæfjordsongdalenmjondalenmjøndalenxn--gls-elackragerogáŋgaviikagangaviikasørreisasorreisasør-varangersor-varangerxn--risr-iraskiervaxn--frna-woaxn--trna-woakvinesdalleksvikleirvikrøyrvikroyrviksvelvikvenneslaevje-og-hornnessandnessjøenmarnardalvindafjordsandefjordenebakksnillfjordullensvangxn--trany-yuabrønnøysundnamsskoganaustevollxn--stjrdalshalsen-sqbnord-aurdalnord-frontrøgstadtrogstadgrimstadflakstadgjerstadxn--sandy-yuaxn--leagaviika-52bnore-og-uvdalvegarsheixn--rlingen-mxaxn--ggaviika-8ya47hvegårsheikarlsoykvitsoymasfjordenhamaroyinderoyosteroydavvenjárgasauheradguovdageaidnuxn--vre-eiker-k8abronnoysiellakkrødsheradkrodsheradkvinnheradbrønnøyxn--mtta-vrjjat-k7afxn--lrenskog-54akvitsøyvárggátkarlsøyosterøyinderøyhamarøybronnoysundxn--aurskog-hland-jnbbahccavuotnabáhccavuotnagiehtavuoatnastor-elvdalmidtre-gauldalxn--gildeskl-g0akarasjokevenassixn--bievt-0qaxn--yer-znalebesbynessebyxn--hbmer-xqamalselvmålselvxn--unjrga-rtamøre-og-romsdalmore-og-romsdalhareidmelandørlandorlandstrandålgårdsolundalgardafjordåfjorddielddanuorrikautokeinoxn--stre-toten-zcbskodjeaejriestangeliernebamblestokkefauskesnåasesnaasekongsvingerlangevagberlevagxn--flor-jrahattfjelldalostre-totenøstre-totenvestfoldxn--mely-iraálaheadjualaheadjunordreisaxn--troms-zuaxn--lgrd-poacporsangerflatangerstavangerleikangerbremangersamnangergieldakarasjohkaxn--rdy-0nabfrostautsirasnoasatromsaxn--sr-aurdal-l8aflekkefjordjølsterjolsteraremarkhedmarknååmesjevuemienaamesjevuemiexn--vard-jrarollagmeråkermerakerorskogørskogxn--bdddj-mrabdákŋoluoktaxn--osyro-wuaaknoluoktatrysilskjervøymandaljondalbindalrindalmeldalsuldalorkdalsigdalalvdallærdalhurdalsirdalverdallerdallardaloppdalåseralaseralhadselkragerødivttasvuotnaoverhallasteinkjerxn--hnefoss-q1askedsmokorsettromsøxn--dyry-iravestre-totenmuseumxn--sandnessjen-ogbrahkkeravjufylkesbiblbájddarbajddarxn--laheadju-7yarennesøyxn--koluokta-7ya57hxn--hgebostad-g3aleirfjordstorfjordbalsfjordbåtsfjordbatsfjordmuosátbievátloabátkárášjohkanøtterøyxn--mjndalen-64anordkappláhppilahppialstahaugsiljanverranrøykenroykenhaldenlyngenbergenhortenhønefosshonefosstroandinbeiarnvarggatosoyroosøyrotromsoidrettmuosatbievatruovatloabatvoagattynsetnessetxn--indery-fyaskánitskanitraholtråholtxn--ystre-slidre-ujbandebusarpsborgbearduxn--karlsy-fyahordalandjorpelandjørpelanddeatnuringsakersør-odalsor-odalxn--slt-elabringerikeaudnedalnittedalnissedalhemsedalslattumsurnadalxn--blt-elabelverumstjørdalnaustdalhjartdalgjøvikfyresdalhasviknarviklarvikgjovikmalvikgamviklenvikporsgrunnstjordalengerdaldrobakdrøbakxn--msy-ula0hvestvagoyxn--vgan-qoaxn--ryken-vuaxn--lten-graxn--stfold-9xaxn--hpmir-xqaxn--lury-iramálatvuopmimalatvuopmitysværkirkenesbirkenesmoskenesbáidárxn--fjord-lraxn--rdal-poabahcavuotnabáhcavuotnaxn--frde-gralindåsbearalvahkixn--hobl-iraráhkkerávjuxn--loabt-0qavågåáltábodøsundlundraderådeetnetimeholeauregrueoddavagavegaranatanaarnasolasulaaltalekafusavangbergkvamåmliamlibokntinnroangranosenoslobodorøstroststatåmotamotivguprivøyeroyerliermossvossxn--nvuotna-hwalusterlunnermarkerhábmerhabmerhvalerfjalerxn--rholt-mratysvarbaidarfitjargaularhápmirhapmirmelhusfosnesøksnesoksnestysneshemnesevenesflesbergeidsbergtonsbergtønsberglindasxn--sndre-land-0cbnamsosxn--srum-graøystre-slidreoystre-slidrevestre-slidretrondheimbalestrandxn--langevg-jxaaustrheimxn--skjk-soavagsoyaveroysandoykarmoyfinnoytranoyvestbytranbysykkylvenxn--hyanger-q1aspjelkavikandasuoloxn--fl-ziaxn--drbak-wuastathellexn--sr-varanger-ggbtelemarkxn--bhcavuotna-s4axn--porsgu-sta26fčáhcesuolocahcesuoloakrehamnåkrehamnsandøykarmøyfinnøytranøyvågsøyaverøynamdalseidxn--lesund-huabadaddjaxn--vegrshei-c0axn--btsfjord-9zagildeskålporsanguxn--trgstad-r1anávuotnanavuotnahammerfestxn--sgne-graxn--brnny-wuacibestadharstadnarviikaevenáššivestnesgjemnessandnesagdenesrennesoyxn--avery-yuaxn--tysvr-vrabearalváhkikongsbergspydebergrandabergxn--andy-iradavvesiidaxn--krdsherad-m8aporsáŋgufredrikstadbjerkreimringeburennebuaurskog-holandnotteroyxn--vgsy-qoa0jxn--rmskog-byaskierváivelandbyglandfrolandaurlandforsandxn--bjddar-ptamidsundålesundalesundfetsundfarsundovre-eikerøvre-eikerakershusxn--moreke-juasørfoldøstfoldostfoldsorfoldhøyangerhoyangerlevangerorkangertanangerxn--vestvgy-ixa6olillesandulsteinxn--rennesy-v1agranvinskjervoyxn--klbu-woalavagisxn--h-2faxn--ryrvik-byakafjordkåfjordseljordfolkebiblxn--gjvik-wuajevnakerxn--kfjord-iuabudejjuxn--kranghke-b0axn--davvenjrga-y4axn--rland-uuaxn--ldingen-q1axn--mlselv-iuaxn--rady-iraxn--linds-prabrumunddalxn--ygarden-p1amo-i-ranaeidskogrømskogromskoghjelmelandxn--finny-yuaxn--sr-odal-q1axn--skjervy-v1aballangenkvanangenkvænangengratangenxn--hmmrfeasta-s4acvossevangensuohkanxn--rde-ulaxn--mli-tlaxn--ksnes-uuanordlandskanlandskånlandsortlandfuoiskuxn--rros-graxn--hcesuolo-7ya35bxn--eveni-0qa01gagaivuotnagáivuotnaxn--seral-lradrammenmodalenmosjoenjan-mayentorskensteigengloppenxn--snes-poamatta-varjjatxn--sr-fron-q1aomasvuotnajessheimbådåddjåxn--krager-gyaxn--kvfjord-nxaxn--asky-iraxn--snase-nraxn--bidr-5nacholtålenxn--vads-jraxn--jlster-byamosjøenxn--rst-0nastavernxn--ostery-fyaxn--oppegrd-ixaxn--sknit-yqaxn--risa-5naoppegårdskiptvetrendalenholtalenxn--mot-tlaxn--lhppi-xqaxn--holtlen-hxaxn--srreisa-q1akopervikxn--muost-0qaxn--bmlo-grahokksundkvalsundegersundxn--karmy-yuaullensakerxn--hylandet-54axn--kvitsy-fyaxn--bod-2nalangevågberlevågkristiansandxn--rsta-frahornindalstjørdalshalsenstjordalshalsensandnessjoenhámmárfeastaxn--lrdal-srasør-fronsor-fronnord-odalkristiansundmátta-várjjatvestvågøynesoddennotoddenbuskerudøygardenoygardensalangenlavangenralingenrælingenlodingenlødingenleaŋgaviikalaakesvuemieleangaviikauenorgexn--srfold-byaaskvollxn--rskog-uuaxn--nry-yla5gxn--vry-yla5ghammarfeastaxn--rhkkervju-01afxn--givuotna-8yakommunekrokstadelvanedre-eikerhagebostadhægebostadxn--berlevg-jxakviteseidxn--s-1faxn--l-1faxn--nmesjevuemie-tcbafuosskomoårekemoarekexn--lt-liacxn--jrpeland-54asvalbardoppegardholmestrandtvedestrandsogndalsokndalarendalsunndalfolldalxn--krjohka-hwab49jlyngdaletnedalnorddalsaltdalgausdalskedsmovaksdalgjesdalstordalxn--frya-hraaarbortedrangedalxn--smna-graaurskog-hølandxn--vg-yiabtjeldsundhaugesundlindesnesxn--mre-og-romsdal-qqbxn--dnna-gradyntmpheremerseineshacknetenterprisecloudmineaccomaorimāoriorgmilcriiwigennetschoolhealthkiwigovtgeekxn--mori-qsacloudnsparliamentcomedorgcompronetedugovmuseumwebsitekinservicebarsywebsitebuildereerobooktnasheimdnseero-stagetechcrscsslorigingohomecdbedeeeiemesecabgngilnlalplchfisiincnnoroptatitmtltruauhulumkdkukskjplvtrgrfrkrhrusesismycynzcznetinteduassoososcloudstgbetaaezaeuhkusjswzhatenadiarycdn77hoptozaptois-a-knightmyftpno-ipjpnddnssdpdnsspdnsbarsysweetpepperis-a-bruinsfanis-very-sweetservegameis-a-soxfanhomelinuxcdn77-secureservebbsmisconfusedwebredirectblogsitefreedesktopcouchpotatofriestoolforgeaccesscamis-lostreadmyblogsmall-webfedorapeopleserveftpis-a-celticsfaniptimemywirepotagertwmailin-dslsellsyourhomeread-booksfreeddnscable-modemis-savednflfanufcfanmlbfanstuff-4-saleendoftheinternetin-vpnmy-firewallhomeftpis-localis-a-chefboldlygoingnowherewebhopselfipkicks-assroxatunkcamdvrfedoraprojectgotdnsdvrdnsdyndnspubtlspimientahomeunixdontexistfedorainfracloudwmflabsfspagesbmoattachmentsteckidsfamilydsdnsaliasdynaliasnow-dnscloudnsdoomdnsduckdnsblogdnshomednsroutingthecloudendofinternetdsmynasip-dynamicpoivronhttpbinmyfirewallis-very-evilmysecuritycamerais-a-linux-userwmcloudis-a-geektuxfamilyis-a-candidatedoesntexistis-very-badhobby-sitegame-hostaltervistais-foundis-a-patsfandnsdojohepforgepodzonedynservcollegefanis-very-goodfrom-meis-very-niceisa-geeknerdpolacmedsldingorgcomnomgobabonetedugintabontopleskaemhlxmyboxrockyprvcydeuxfleurssolidresvibekitdeedprodomgspdnscodebergheyflowstatichostlinkyhostmymagicblacktopsorgmilcomnomgobneteduorgcomeduiorgmilcomngonetedugovcloudns1337ngrokacorggogfamcomwebgobnetedugokgopgkpgovgosbizpasaugumicsopozpapuwmwsrprusiskwpspkppspkmpspokeoiawsawifoumsdnskokwpmuppuppsppiwwiwoowuzswkzoschrzpisdnwzmiuwwitdpssewsseumigugimoirmpinbwinbwiihupporzgwgriwupowwskrwioswuozstarostwokonsulattmpccopruszkowmyspreadshopostrodakartuzyopolegminamediaustkazgorajgoraolawailawalomzawloclradombytomjaworznotargilubinkoninzagantorunkutnokepnonakloczestsopotsanokturekplockslasksklepzarowlukowmedaidgdaorgmilrelcomnomatmgsmartneteduelkgovwawsossexbiztgorysejnytychypomorzeboleslawiechomesklepsdscloudunicloudzakopanelegnicarawa-mazbydgoszczswidnikkrasnikwloclawekbielawamragowograjeworealestatebeskidykaszubymalopolskaprzeworskswiebodzinlecznadfirmaszkolawarmiagdyniamiastakazimierz-dolnymalborkswidnicadlugolekaostrolekapodlasieelblagtravelsimplesitezachpomormielecszczecinnieruchomosciwalbrzychlezajsklublinbedzinpoznanwielunmielnooleckostarachowicedkontopowiatwroclawrybniksuwalkileborkslupskgdanskostrowwlkptarnobrzegtourismwegrowkrakowglogowyou2pilanysamailwrocinfoagroautobeepshoppriviqhslapypiszlodzcfolksecommerce-shopmazurypulawyskoczowrzeszowpomorskiezgierzkaliszolkuszlowiczostrowiecsosnowiecmazowszewodzislawbialowiezazgorzeleckatowicepabianicejelenia-gorawolominkarpaczsieradznowarudaczeladzkonskowolaskierniewiceswinoujscieturystykabieszczadycieszynketrzynolsztynbialystokbabia-goraprochowicewarszawastalowa-wolapolkowicegorlicegliwiceponiatowalimanowalubartowaugustowkobierzyceopocznognieznoszczytnokolobrzegshoparenapodhalebielskoklodzkostargardcoshipatwithplayitownnamecoorgnetedugovacorgcomproestnetedugovbiznameislaprofinfoprodrechtngrokmedaaaacacpaenglawjurbarenterbarsykeeneticavocatacctcloudnsorgcomsecplonetedugov123paginaweborgcomnetintedugovnomepublidkinbarsygovx443cloudnsorgmilcomnetedugovcooporgmilcomschnetedugovnamecomcannetlibassoaemclantmcontstoreorgcomnomrecwwwbarsyfirminfoshopartsv6stackitmyddnswebspacelima-cityacincooxorgedugovbarsybrendlyhbvpsvpsspectrumlandinghostingacppmordoviamcprecbgorgmilcomspbnetintedumsknovgovbirrasmcdirmytismircloudvladimirnalchikadygeyamarinepyatigorskmyjinobashkiriaeurodirvladikavkazna4ugroznykustanaikalmykiacldmaildagestaniransmbuildcloudcanvaliaravalrwxwixdevelopmentappwritemigrationneedleverceldatabasestackitcodereplravendbsanityonporterlovableaccoorgmilnetgovcoopmedorgcompubschnetedugovservicemecomygovorggovtvmedorgcomnetedugovinfoedgfacbmlonihkutwpsryxzbdtmacfhppmyspreadshopbrandpartiorgcomfhvpress123minsidaitcouldbeworlanbibkommunalforbundfhskiopsyskomvuxkomforbnaturbruksgymnloginlineorgcomnetedugovenscaledeuusentsurgebotdaxportorgmilcomnetgovnowteleporthashbangbearlyplatformlovablebarsyshopwarebasehoplixbarsyonlinemsf5is-agitpagewawamscofigma-govgreybullcaffeinefigmacanvaceerosoltstscwputernippybarsywirechunksupportchatgptsquareomniweopensocialcpanelplaycodefusebasenotionnovecorewpsquaredpreviewjelecyonbyensrhtklivfastvpspieboxconvexmedusajsjouwwebheyflowplatformshdocsflowyloginlinemadethissourcecraftclouderarunableagentalorgorgcomartedugouvunivmeorgcomnetedugovsurveysstatichfheiyumanusdeepdynamicxs4allprojectmyfastubervibehostapp-ionosdeployagentmecoorgcomschnetedugovbizcncostoreorgmilcomneteduembaixadaconsuladokiraranohoprincipesaotomeheliohobarsystorebaseshopwaresellfyaisanityabkhaziavologdamordoviapenzalenugsochinavoiexnetspbmsknovnorth-kazakhstanashgabadkareliaarmeniageorgiavladimirnalchikivanovobukharaadygeyakhakassiakalugakrasnodarjambylaktyubinsktroitskbryanskobninskkurganazerbaijanpokrovskbashkiriatselinogradvladikavkazmurmansktulatuvamangyshlaktashkentchimkentgroznykaragandatermezarkhangelskkustanaikalmykiabalashoveast-kazakhstankaracoldagestantogliattibarsyredorgcomgobedumirenaccoorgjelasticdiscoursecleverappsrunableschacmiincogoornetonlineshopcogoorgmilcomwebnicnetintedugovbiznametestcoorgmilcomnomnetedugovorangecloudpersoindorgcomfinnatnetgovensmincomtourismintlinfox0611orgmilcomnetedugovquickconnectvpnplusnettprequalifymeaddrmyaddrntdllwadlnctvavdrk12orgmilpolbeltelcomwebgennetedutskkepgovbbsbiznameinfocoorgmilcompronetedugovbiznameinfobetter-thanworse-thansakurafromdyndnson-the-webmymailerorgmilurlcomneteduidvgovmydnsgameclubebizmeneacsccogotvorhotelmilmobiinfovodteiflgplkmsmsbcckhincndnvncoztltmkckppzpdprvcvkvlvcrkrkscxuzchernovtsyrivneyaltaodesavolynrovnolutskltdinforgcomnetedugovbizvinnicazhitomirternopilpoltavakropyvnytskyizaporizhzhiasevastopolsebastopoluzhgoroduzhhorodkharkovkharkivvinnytsiakhmelnytskyizaporizhzhecrimeaodessazhytomyrnikolaevcherkassydonetskluganskluhanskkirovogradivano-frankivskchernivtsikrymkievkyivlvivsumyzakarpattiamykolaivcherkasychernigovkhersonchernihivdnipropetrovskdnepropetrovskkhmelnitskiyneacsccogoorusorgmilcomedugovmyspreadshopno-ipbarsybarsyonlinelayershiftnh-servretrosnubapicampaignservicelugaffinitylotteryweeklylotteryraffleentrygluglugsmeaccoindependent-inquestnimsitecopropymntltdorgplcschnetgovnhsbarsyindependent-commissionindependent-reviewpolicepublic-inquiryindependent-panelconnhospindependent-inquiryroyal-commissionoraclegovcloudappscck12libaws-govccphxcclibpvtparochchtrcck12libcceatonk12coglibtecgendstmusann-arborwashtenawcck12glghcck12sealibforksolympiabainbridge-islkeyporthoquiamyarrow-pointcentraliaport-townsendsequimport-ludlowrentonsilverdalebremertonredmondsheltonbellevueport-orchardport-angeleskingstonchehalisaberdeengig-harborseattlepoulsboidmdndsddemenegacalamaiavawapailalflnmdcncscohnhmihiviwiriinmntnmocoutvtctmtgunjokakwvnvprarorasmskstxwynykyazisadninsnngosrvis-byservernamepointtoenscaledland-4-salefreeddnsstuff-4-saleazure-apinoipdatabricksappscloudnsgolffanheliohostazurewebsitesgvorgmilcomgubneteducoorgcomnetd0egvorgmilcomnetedugovmydnsiacostoree12orgmilcomnomwebgobbibrectecnetintedugovraremprendefirminfoartseducok12orgcomnethidnsadidacaionioapsonlahanamhanoicamauhueorgcompronetintedugovbizbacninhtayninhhoabinhnamdinhtravinhhaiphongvinhlonghaiduongquangnamquangtrithuathienhuequangninhbacgianghaugiangquangbinhsoctrangbentrethanhphohochiminhdanangkontumhatinhkhanhhoathanhhoahealthgialailaocaiyenbaibackanngheanlonganphuyenphuthocanthodaklakdongnainameinfovinhphucdongthapkiengiangtiengiangquangngailaichaulangsonlamdongdaknonghagiangangiangcaobangbinhduongninhthuanbinhthuanbaclieuthaibinhninhbinhbinhdinhtuyenquanghungyenbaria-vungtauthainguyendienbienbinhphuocschbizputerpubatomsorgcomnetedugovcloud66advisormypetsdyndnsxn--8dbq2axn--4dbgdty6cxn--5dbhl8dxn--hebda8bxn--80auxn--d1atxn--c1avgxn--o1acxn--o1achxn--90azhxn--55qx5dxn--uc0atvxn--od0algxn--wcvs22dxn--gmqw5axn--mxtq1mxn--12c1fe0brxn--h3cuzk1dixn--12co0c3b4evaxn--12cfi8ixb8lxn--o3cyx2axn--m3ch0j3axn--j1adpxn--90amcxn--90a1afxn--h1ahnxn--j1ael8bxn--h1alizxn--c1avgxn--j1aefxn--80aaa0cvacxn--41acaffeineexeopentunnelbotdashtelebitorgtmaccoagricorgmilnomwebnicngonetaltedugovlawnisschoolgrondaraccoorgmilcomschnetedugovbizinfoprg1-zeropseurekatritonstackitlimazeropsaccoorgmilgovяспборгкоммскбизмирсамаракрымсочиакодпроргобрупрצהלממשלישובאקדמיהองค์กรธุรกิจรัฐบาลศึกษาทหารเน็ต教育網絡組織公司政府個人닷넷한국澳门新闻澳門联通家電嘉里招聘通販닷컴삼성コムგეбгрфеюadcdbdgdidmdsdtdaebedeeegeiejekemenepereseveyegabacalamanauavapaqasazacfbfafgfnfpfwftfbgcgagggegkgngmgsgpgvgtgugilmlnlalclglplsltlhmimjmkmmmomambmcmdmfmgmzmpmsmtmgbbblbsbecccacnclcmcvctcscmhkhghchbhthphshlinikifigiaibicivisikninhnmncnbngnsnpnvntnjoionomobocoaofodorosotoptstttytatbtetgtithtmtltrusuvuaucueuguhulumunufjdjbjtjsjlkmkhkfkdkcktkukskpkgpmpnpkpjpgqaqmqiqsvtvcvbvmvlvrwpwtwzwbwcwawgwkwmwtrsrprgrfrercrbrarnrmrlrkrirhrwsusrssspsgsesbsaslsmsissxmxaxcxuypysylymykygybycyuztzsznzmzkzdzczbzazελευ世界台灣购物公益点看臺灣网络書籍在线网站手机机构大拿游戏信息台湾谷歌慈善商标香港中国餐厅网址中國商城食品微博政务移动集团公司八卦商店健康网店政府时尚佛山中信娱乐广东企业homedepotengineeringاماراتrepublicankuokgroupversicherungchannelcitadelxn--pgbs0dhxn--b4w605ferdstatebankwebsitexn--mgb9awbf亚马逊淡马锡alibabaxn--ngbc5azdxn--mgbbh1axn--45br5cyltoshibabuildworldcloudtradeguideplacespacedancemoviephoneprimesmilebiblestyleappleazurestoreskypegripexn--l1accdrivelottehorsehouseleasechasereisestadahondaomegaaetnaamicaninjanokiamediadeltavodkaedekaosakapizzaslingemailgmailtirolshelltmallfinallegaltotalhotelamfamforumrehabmusicciticricohcoachwatchboschearthfaithirishmiamiarchidubaiguccipraxiみんなストアセールcanonsalononionnikonepsonkoelngreensevencrownikanoradioaudioweiboglobopromogalloyahoociscorodeovideomangobingotokyovolvolottokyotophotosmartsportquesttrusthyattjetztadultcymrubaidutushuxn--kprw13dubankclickblackmerckgroupsharpcheapnowtvxn--h2brj9cקוםհայоргсрбмонкомбелмкдқазрусукрمصرقطرعربكومdadcfdmedwedredphdthdbidpidkrdmsdltdiceonewmeglemoerwecfageacbanbambaaaammakianraspacpaaxawtfbcgaegongingaigvigorgdogdhlmilrilonlaolloluoljllcalgalnflafltelsrlfrllplkimibmcamcombommomifmabbjcbscbwebcabnabtabmlbpubabcbbcnecincpncllcstcwtcpwcnyckfhbzhovhmoiskiobisbitcifyituipinvinwinxincbnbcnmanfangdnmenrenkpnmtnyunrunfununobiojioriohbogmofooboooooacoecoceongoproartistottnttbbtcateatlatvetpetbetnethktmitfitintjothotgotdotbotprueduicujnjyouinknhktdkappsapgapmapdnptopgopllpjmpzipvipripesqtrvdtvitvdevmovgovhivnrwlawsewnewbmwwownowhowdvrftrmtrsfrbarcartvscrseusawsupsubssbsadsddsldssasbmsmlsxxxboxfoxgmxtjxsextaxbuyflydiysoyjoyskypaydaygayxyzanzbizwebersenerpokerlameractortatarsolarລາວคอมไทยtourslocusnexuslexusgiftsbeatsboatspartspressglassswissकॉमनेटtiresgivescodeshomesgamestunesshoescardswalesloansvegastoolsdealsautosparisファッションworkssucksrocksxeroxforexfedexpartylillymoneystudyrugbytoraytoday中文网xn--unup4y天主教飞利浦新加坡enterprises我爱你嘉里大酒店christmasxn--fct429kholdingsxn--8y0a063axn--mgbx4cd0ablifestyleabogadoallstatenetbankكاثوليكxn--s9brj9cxn--gk3at1ebestbuycharityxn--55qx5dmicrosoftpropertybasketballhomegoodscorsicajewelrygallerygrocerysurgerycountrybrusselsverisignferreroxn--czr694bhdfcbankcommbanksoftbankپاكستانپاکستانnextdirectالسعوديهالعليانxn--h2brj9c8cxn--80adxhksshikshaxn--mgbai9azgqp6jcuisinellabarclayscatholicxn--kpry57dcompanyxn--xhq521bblackfridayxn--mgba3a3ejtsandvikxn--d1acj3bacademydownloadمليسياxn--j1amhxn--w4r85el8fhu5dnraipirangaathletaxn--fhbeixn--mgbqly7cvafrzuerichxn--c2br7gஇலங்கைcontractorsxn--io0a7igraphicsinsurancetemasekxn--xkc2al3hye2amotorcyclesphotographydirectoryplumbingxn--vhquvclothingtrainingcleaningwilliamhilllightingxn--mgba3a4f16ashoppingcateringeducationokinawapicturesventuresproductionsxn--9et52uwalmartഭാരതംsupportrealestatecapitalonexn--nqv7fs00emaauspostfloristdentistxn--qxamgodaddybradescobargainsmitsubishikerryhotelsxn--9dbq2axn--3pxu8kimmobilienxn--fjq720axn--mgbtx2bholidaymckinseymadridbusinessbuildersxn--4gbrimмоскваالسعودیةcoffeedegreelacaixapartnersalsaceofficeabbvievoyageorangegeorgeonlinechromemobilekindlegoogleoraclecircleschulesecureinsurexn--mgba7c0bbn0aestatexn--mgbc0a9azcgcruisehangoutxn--vuq861bxn--42c2d9arexrothfirestoneuniversityxn--nnx388alifeinsuranceextraspaceонлайнvermögensberatersoftwarexn--fiqs8sxn--mgbab2bdxn--w4rs40ltiendaभारतम्africatoyotaotsukasakuracameracreditcardnagoyaconsultingnetworktheatermonsterprogressivepioneerxn--55qw42gracingdatingvotingvikinglivinggivingxn--bck1b9a5dre4cbrotherweatherjoburgفلسطينlplfinancialxn--clchc0ea0b2g2a9gcdfutbolschoolsocialglobaldentalwoodsidechanelairtelmatteltravelrealtorwebcamstreamభారత్unicomalstomxn--nodexn--6frz82gmuseumfurniturexn--rvc1e0am3exn--mix891faccenturexn--11b4c3dismailineustardiscountquebeccomsecclinicservicesxn--y9a3aqxn--c1avgswatchchurchsearchالاردنmarketingcontacthealthmonashshoujisanofitaipeiamericanexpresssuzukiアマゾンクラウドポイントbhartiグーグルxn--mgberp4a5d4armemorialxn--1qqw23alondonmormoninstitutevisionbostonnortoncouponmaisonamazonvirginberlindesigndurbanolayannissananquanhitachikaufengardenreisenbayerntechnologydatsunxn--90a3aclatinocasinostudiophysioxn--ngbe9e0apharmacytattootaobaoaramcoexpertreportabbottdirectselectimamatfairwindspictettargetmarketintuittravelersinsurancecreditdupontryukyusuppliesxn--tckwebnpparibasschmidtmerckmsdyodobashirestaurantbridgestonecricketxn--fpcrj9c3dbostikbroadwayattorneylefrakemerckxn--fiq228c5hscareersfarmerswinnersflowersxn--wgbh1cguitarsxn--54b7fta0ccxn--p1acfmakeupgalluplandroverxn--kcrx77d1x4agoldpointbauhausxn--mgbayh7gpahiphopplaystationxn--mgba3a4fraxn--eckvdtc9dhyundaixn--gckr3f0fistanbulticketsmarketsflightschintaireviewsxn--3e0b707ewindowsxn--fiqz9sfinancialxn--fzys8d69uvgmابوظبيdiscoverreviewবাংলাxn--5su34j936bgsgmoscowobserverapartmentsдетиارامكوсайтeurovisionxn--i1b6b1a6a2exn--xkc2dl3a5ee0hتونسموقعبارتڀارتشبكةعمانبيتكعراقreadkredbondlandbandfundfoodprodgoldfordtubecafesafelifeggeeieeefreefagepagegugezonewinememenamegamesaleablebikenikelikecarecbreherefiresaveloveliveblueartedatesitevotecaseluxebofamodaltdaasdatiaayogasinavanashiaasiajavabbvatevavivadatazaraarpacasavisasncfprofmaifsurfgolfdvagsongbingpingwangkpmggoogblogpohlfailcooldellcalldeallidlsarlfilmteamroomfarmimdbarabclubhdfcicbchsbcgmbhrichtechfishdishcashminiernikddiaudiwikimobitaxicitikiwidesiqponskinloanakdnwienopenporncerntownimmolimoolloinfonicofidolegosaxozeroaerovivoautovotomotofastbestresthostpostnextlgbtchatseatgiftmeetdietreitmintrentgentspotscotguruitausohumenucyoubanklinkpinkdclktalksilkbookseekworkrsvpaarpjeepshopcoophelpcamppccwshowbeerstarruhrflirweirhaircarsparsjprshausplusnewstipstoysjobskidsfanspicsdocsxboxamexsexynavycitysonyarmyallybabyplaydeliverybuzzgbizlamborghiniphilipsලංකාಭಾರತfitnessexpresslanxesspfizercenterwalterlawyersoccercareerkosherbrokerlockerdealerdoctorauthorxn--mgbqly7c0a67fbcvermögensberatungjaguarxn--pssy2uxn--hxt814eflickrrepairrogersairbusxn--mgbai9a5eva00beventsyachtsxn--t60b56aভাৰতভারতभारतभारोतviajeshermeshughesxn--j1aefसंगठनvillasଭାରତclaimshotelsભારતzapposphotosjuegoscondostatamotorsgratistennisਭਾਰਤtkmaxxtjmaxxschaeffleryandexxn--80aswgrealtysafetybeautyluxuryxn--3ds443gsupplyfamilyxn--o3cw4hhockeysydneyxn--90aenissayalipayenergycomputeragencyxn--rovu88b電訊盈科xn--gecrj9cstatefarmaccountantaquarelleolayangroup香格里拉xn--p1ai组织机构xn--1ck2e1bxn--mgbt3dhdschwarzموريتانياabudhabinowruzkomatsufujitsuhospitalxn--80asehdbxn--mgbtf8flxn--j6w193gxn--yfro4i67oprudentialxn--flw351ecruisescoursesrecipesxn--e1a4cferrarixn--ses554gxn--wgbl6awatchesstaplessinglesxn--mgbcpq6gpa1axn--otu796dpropertiescreditunionxn--mgbah1a3hjkrdstockholmhisamitsuالسعوديةstcgroupdomainsoriginscouponsbloombergclubmedfroganslimitedxn--80aqecdr1aexposedinternationalequipmentbarclaycardxn--q7ce6axn--mgbi4ecexpprotectionassociatesconstructionxn--cck2b3bxn--45q11candroidfoundationישראלxn--mgbca7dzdocliniqueboutiqueengineerxn--qxa6asystemsfirmdalefashionauctionxn--nqv7finfinitirentalsreliancetradingweddingfishinghostinggentingbookingcookingxn--3hcrj9cgraingerxn--czrs0tdemocratsamsungyokohamaxn--h2breg3evexn--nyqy26alundbeckmelbournevacationssolutionsfrontierxn--vermgensberatung-pwbmanagementxn--cg4bkixn--mgb2ddeslincolnhamburgsandvikcoromantblockbusterairforcebarefootxn--4dbrk0ceinvestmentsfeedbackcommunityxn--ngbrxالبحرينdiamondsamsterdamhealthcareredumbrellaxn--mxtq1mxn--2scrj9cagakhanxn--mgbpl2fhкатоликcaravanசிங்கப்பூர்richardlimortgageamericanfamilyxn--fzc2c9e2cscholarshipssaarlandxn--imr513nvlaanderensamsclubgoodyearkitchenஇந்தியாweatherchannelallfinanzxn--kput3iالسعودیۃxn--90aisxn--efvy88hالجزائرxn--mgbaam7a8hexchangejpmorganxn--tiq49xqyjfidelitysecurityxn--mk1bu44cwanggouxn--fiq64bxn--6qq986b3xlxn--mgbbh1a71exn--80ao21amarshallsxn--5tzm5gtravelerspanasoniclatrobeyoutubeaccountantsxn--rhqv96gxn--cckwcxetdanalyticsxn--ygbi2ammxبازاربھارتسوريةorganicfreseniusسورياxn--9krt00axn--qcka1pmcxn--jlq480n2rgdeloittesciencefinancexn--jvr189mxn--30rr7yhomesensehotmailbaseballfootballleclercboehringerxn--q9jyb4cxn--mix082fاليمنهمراهpolitieسودانايرانایرانnetflixyamaxunxn--lgbbat1ad8jcollegestoragecapetowncolognekerrypropertiesxn--mgbgu82axn--ogbpf8flxn--czru2dwhoswhociprianilasallexn--g2xx48cforsalebanamexaudiblexn--vermgensberater-ctbxn--zfr164bericssonvanguardxn--45brj9cindustriestheatremarriottxn--3bst00mcomparexn--mgberp4a5d4a87gcapitaldigitalالمغربbarcelonashangrilaxn--d1alfcalvinkleinwwwcitysapporokawasakinagoyasendaikobekitakyushuyokohamackjp`.charCodeAt(
        i + e,
      ) !== t.charCodeAt(n + e)
    )
      return !1;
  return !0;
}
function Li(e, t, n, r, i) {
  let a = Ci[e],
    o = Ci[e + 1];
  for (; a < o;) {
    let e = (a + o) >>> 1,
      s = ji[e];
    if (s < t) a = e + 1;
    else if (s > t) o = e;
    else {
      for (let o = e; o >= a && ji[o] === t; --o) if (Ii(o, n, r, i)) return o;
      for (let a = e + 1; a < o && ji[a] === t; a += 1) if (Ii(a, n, r, i)) return a;
      return -1;
    }
  }
  return -1;
}
function Ri(e, t, n) {
  let r = t,
    i = e.length,
    a = 5381;
  Ni = -1;
  for (let t = e.length - 1; t >= 0; --t) {
    let o = Di.call(e, t);
    if (o === 46) {
      let o = t + 1,
        s = Li(r, a >>> 0, e, o, i - o);
      if ((s === -1 && i !== o && (s = Mi[r]), s === -1)) return Ni !== -1;
      ((r = Ti[s]), (Si[r] & n) !== 0 && ((Ni = r), (Pi = o), (Fi = i)), (i = t), (a = 5381));
    } else a = (a * 33) ^ o;
  }
  let o = Li(r, a >>> 0, e, 0, i);
  return (
    o === -1 && i !== 0 && (o = Mi[r]),
    o !== -1 && ((r = Ti[o]), (Si[r] & n) !== 0 && ((Ni = r), (Pi = 0), (Fi = i))),
    Ni !== -1
  );
}
function zi(e, t, n) {
  if (xi(e, t, n)) return !1;
  let r = (t.allowPrivateDomains ? 2 : 0) | !!t.allowIcannDomains;
  if (Ri(e, 675, r))
    return (
      (n.isIcann = !!(Si[Ni] & 1)),
      (n.isPrivate = !!(Si[Ni] & 2)),
      (n.publicSuffix = e.slice(Fi + 1)),
      !0
    );
  if (Ri(e, 671, r))
    return (
      (n.isIcann = !!(Si[Ni] & 1)),
      (n.isPrivate = !!(Si[Ni] & 2)),
      (n.publicSuffix = e.slice(Pi)),
      !1
    );
  ((n.isIcann = !1), (n.isPrivate = !1));
  let i = e.lastIndexOf(`.`);
  return ((n.publicSuffix = i === -1 ? e : e.slice(i + 1)), !1);
}
var Bi = vi();
function Vi(e, t) {
  return (yi(Bi), bi(e, 3, zi, t, Bi).domain);
}
function Hi(e, t) {
  return !!(
    t === e ||
    (e.indexOf(t) === 0 && (t[t.length - 1] === `/` || (e.startsWith(t) && e[t.length] === `/`)))
  );
}
var Ui = [`local`, `example`, `invalid`, `localhost`, `test`],
  Wi = [`localhost`, `invalid`],
  Gi = { allowSpecialUseDomain: !1, ignoreError: !1 };
function Ki(e, t = {}) {
  t = { ...Gi, ...t };
  let n = e.split(`.`),
    r = n[n.length - 1],
    i = !!t.allowSpecialUseDomain,
    a = !!t.ignoreError;
  if (i && r !== void 0 && Ui.includes(r)) {
    if (n.length > 1) return `${n[n.length - 2]}.${r}`;
    if (Wi.includes(r)) return r;
  }
  if (!a && r !== void 0 && Ui.includes(r))
    throw Error(
      `Cookie has domain set to the public suffix "${r}" which is a special use domain. To allow this, configure your CookieJar with {allowSpecialUseDomain: true, rejectPublicSuffixes: false}.`,
    );
  let o = Vi(e, { allowIcannDomains: !0, allowPrivateDomains: !0 });
  if (o) return o;
}
function qi(e, t) {
  let n = Ki(e, { allowSpecialUseDomain: t });
  if (!n) return;
  if (n == e) return [e];
  e.slice(-1) == `.` && (e = e.slice(0, -1));
  let r = e
      .slice(0, -(n.length + 1))
      .split(`.`)
      .reverse(),
    i = n,
    a = [i];
  for (; r.length;) ((i = `${r.shift()}.${i}`), a.push(i));
  return a;
}
var Ji = class {
    constructor() {
      this.synchronous = !1;
    }
    findCookie(e, t, n, r) {
      throw Error(`findCookie is not implemented`);
    }
    findCookies(e, t, n = !1, r) {
      throw Error(`findCookies is not implemented`);
    }
    putCookie(e, t) {
      throw Error(`putCookie is not implemented`);
    }
    updateCookie(e, t, n) {
      throw Error(`updateCookie is not implemented`);
    }
    removeCookie(e, t, n, r) {
      throw Error(`removeCookie is not implemented`);
    }
    removeCookies(e, t, n) {
      throw Error(`removeCookies is not implemented`);
    }
    removeAllCookies(e) {
      throw Error(`removeAllCookies is not implemented`);
    }
    getAllCookies(e) {
      throw Error(`getAllCookies is not implemented (therefore jar cannot be serialized)`);
    }
  },
  Yi = (e) => Object.prototype.toString.call(e),
  Xi = (e, t) =>
    typeof e.join == `function`
      ? (t.add(e), e.map((e) => (e == null || t.has(e) ? `` : Zi(e, t))).join())
      : Yi(e),
  Zi = (e, t = new WeakSet()) =>
    typeof e != `object` || !e
      ? String(e)
      : typeof e.toString == `function`
        ? Array.isArray(e)
          ? Xi(e, t)
          : String(e)
        : Yi(e),
  Qi = (e) => Zi(e);
function $i(e) {
  let t,
    n,
    r,
    i = new Promise((e, t) => {
      ((n = e), (r = t));
    });
  return (
    (t =
      typeof e == `function`
        ? (t, n) => {
            try {
              t ? e(t) : e(null, n);
            } catch (e) {
              r(e instanceof Error ? e : Error());
            }
          }
        : (e, t) => {
            try {
              e ? r(e) : n(t);
            } catch (e) {
              r(e instanceof Error ? e : Error());
            }
          }),
    { promise: i, callback: t, resolve: (e) => (t(null, e), i), reject: (e) => (t(e), i) }
  );
}
function ea(e, t) {
  return e in t;
}
var ta = class extends Ji {
  constructor() {
    (super(), (this.synchronous = !0), (this.idx = Object.create(null)));
  }
  findCookie(e, t, n, r) {
    let i = $i(r);
    if (e == null || t == null || n == null) return i.resolve(void 0);
    let a = this.idx[e]?.[t]?.[n];
    return i.resolve(a);
  }
  findCookies(e, t, n = !1, r) {
    typeof n == `function` && ((r = n), (n = !0));
    let i = [],
      a = $i(r);
    if (!e) return a.resolve([]);
    let o;
    o = t
      ? function (e) {
          for (let n in e)
            if (Hi(t, n)) {
              let t = e[n];
              for (let e in t) {
                let n = t[e];
                n && i.push(n);
              }
            }
        }
      : function (e) {
          for (let t in e) {
            let n = e[t];
            for (let e in n) {
              let t = n[e];
              t && i.push(t);
            }
          }
        };
    let s = qi(e, n) || [e],
      c = this.idx;
    return (
      s.forEach((e) => {
        let t = c[e];
        t && o(t);
      }),
      a.resolve(i)
    );
  }
  putCookie(e, t) {
    let n = $i(t),
      { domain: r, path: i, key: a } = e;
    if (r == null || i == null || a == null) return n.resolve(void 0);
    let o = this.idx[r] ?? Object.create(null);
    this.idx[r] = o;
    let s = o[i] ?? Object.create(null);
    return ((o[i] = s), (s[a] = e), n.resolve(void 0));
  }
  updateCookie(e, t, n) {
    if (n) this.putCookie(t, n);
    else return this.putCookie(t);
  }
  removeCookie(e, t, n, r) {
    let i = $i(r);
    return (delete this.idx[e]?.[t]?.[n], i.resolve(void 0));
  }
  removeCookies(e, t, n) {
    let r = $i(n),
      i = this.idx[e];
    return (i && (t ? delete i[t] : delete this.idx[e]), r.resolve(void 0));
  }
  removeAllCookies(e) {
    let t = $i(e);
    return ((this.idx = Object.create(null)), t.resolve(void 0));
  }
  getAllCookies(e) {
    let t = $i(e),
      n = [],
      r = this.idx;
    return (
      Object.keys(r).forEach((e) => {
        let t = r[e] ?? {};
        Object.keys(t).forEach((e) => {
          let r = t[e] ?? {};
          Object.keys(r).forEach((e) => {
            let t = r[e];
            t != null && n.push(t);
          });
        });
      }),
      n.sort((e, t) => (e.creationIndex || 0) - (t.creationIndex || 0)),
      t.resolve(n)
    );
  }
};
function na(e) {
  return ia(e) && e !== ``;
}
function ra(e) {
  return e === `` || (e instanceof String && e.toString() === ``);
}
function ia(e) {
  return typeof e == `string` || e instanceof String;
}
function aa(e) {
  return Yi(e) === `[object Object]`;
}
function oa(e, t, n) {
  if (e) return;
  let r = typeof t == `function` ? t : void 0,
    i = typeof t == `function` ? n : t;
  aa(i) || (i = `[object Object]`);
  let a = new sa(Qi(i));
  if (r) r(a);
  else throw a;
}
var sa = class extends Error {},
  ca = `6.1.0`,
  la = { SILENT: `silent`, STRICT: `strict`, DISABLED: `unsafe-disabled` };
Object.freeze(la);
var ua = `
\\[?(?:
(?:[a-fA-F\\d]{1,4}:){7}(?:[a-fA-F\\d]{1,4}|:)|
(?:[a-fA-F\\d]{1,4}:){6}(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|:[a-fA-F\\d]{1,4}|:)|
(?:[a-fA-F\\d]{1,4}:){5}(?::(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,2}|:)|
(?:[a-fA-F\\d]{1,4}:){4}(?:(?::[a-fA-F\\d]{1,4}){0,1}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,3}|:)|
(?:[a-fA-F\\d]{1,4}:){3}(?:(?::[a-fA-F\\d]{1,4}){0,2}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,4}|:)|
(?:[a-fA-F\\d]{1,4}:){2}(?:(?::[a-fA-F\\d]{1,4}){0,3}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,5}|:)|
(?:[a-fA-F\\d]{1,4}:){1}(?:(?::[a-fA-F\\d]{1,4}){0,4}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,6}|:)|
(?::(?:(?::[a-fA-F\\d]{1,4}){0,5}:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}|(?::[a-fA-F\\d]{1,4}){1,7}|:))
)(?:%[0-9a-zA-Z]{1,})?\\]?
`
    .replace(/\s*\/\/.*$/gm, ``)
    .replace(/\n/g, ``)
    .trim(),
  da = RegExp(`^${ua}$`),
  fa = RegExp(
    `^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$`,
  );
function pa(e) {
  return new URL(`http://${e}`).hostname;
}
function ma(e) {
  if (e == null) return;
  let t = e.trim().replace(/^\./, ``);
  return da.test(t)
    ? (t.startsWith(`[`) || (t = `[` + t), t.endsWith(`]`) || (t += `]`), pa(t).slice(1, -1))
    : /[^\u0001-\u007f]/.test(t)
      ? pa(t)
      : t.toLowerCase();
}
function ha(e) {
  return e.toUTCString();
}
var ga = /[^\x21\x23-\x27\x2A\x2B\x2D\x2E\x30-\x39\x41-\x5A\x5E-\x7A\x7C\x7E]/,
  _a = {
    parse(e) {
      if (!(e.length === 0 || ga.test(e))) return e;
    },
  };
function va(e) {
  if (!e) return;
  let t = { foundTime: void 0, foundDayOfMonth: void 0, foundMonth: void 0, foundYear: void 0 },
    n = e.split(ba).filter((e) => e.length > 0);
  for (let e of n) {
    if (t.foundTime === void 0) {
      let [, n, r, i] = xa.exec(e) || [];
      if (n != null && r != null && i != null) {
        let e = parseInt(n, 10),
          a = parseInt(r, 10),
          o = parseInt(i, 10);
        if (!isNaN(e) && !isNaN(a) && !isNaN(o)) {
          t.foundTime = { hours: e, minutes: a, seconds: o };
          continue;
        }
      }
    }
    if (t.foundDayOfMonth === void 0 && Sa.test(e)) {
      let n = parseInt(e, 10);
      if (!isNaN(n)) {
        t.foundDayOfMonth = n;
        continue;
      }
    }
    if (t.foundMonth === void 0 && Ca.test(e)) {
      let n = ya.indexOf(e.substring(0, 3).toLowerCase());
      if (n >= 0 && n <= 11) {
        t.foundMonth = n;
        continue;
      }
    }
    if (t.foundYear === void 0 && wa.test(e)) {
      let n = parseInt(e, 10);
      if (!isNaN(n)) {
        t.foundYear = n;
        continue;
      }
    }
  }
  if (
    (t.foundYear !== void 0 && t.foundYear >= 70 && t.foundYear <= 99 && (t.foundYear += 1900),
    t.foundYear !== void 0 && t.foundYear >= 0 && t.foundYear <= 69 && (t.foundYear += 2e3),
    t.foundDayOfMonth === void 0 ||
      t.foundMonth === void 0 ||
      t.foundYear === void 0 ||
      t.foundTime === void 0 ||
      t.foundDayOfMonth < 1 ||
      t.foundDayOfMonth > 31 ||
      t.foundYear < 1601 ||
      t.foundTime.hours > 23 ||
      t.foundTime.minutes > 59 ||
      t.foundTime.seconds > 59)
  )
    return;
  let r = new Date(
    Date.UTC(
      t.foundYear,
      t.foundMonth,
      t.foundDayOfMonth,
      t.foundTime.hours,
      t.foundTime.minutes,
      t.foundTime.seconds,
    ),
  );
  if (
    r.getUTCFullYear() === t.foundYear &&
    r.getUTCMonth() === t.foundMonth &&
    r.getUTCDate() === t.foundDayOfMonth
  )
    return r;
}
var ya = [`jan`, `feb`, `mar`, `apr`, `may`, `jun`, `jul`, `aug`, `sep`, `oct`, `nov`, `dec`],
  ba = /[\x09\x20-\x2F\x3B-\x40\x5B-\x60\x7B-\x7E]/,
  xa = /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:[\x00-\x2F\x3A-\xFF][\x00-\xFF]*)?$/,
  Sa = /^[0-9]{1,2}(?:[\x00-\x2F\x3A-\xFF][\x00-\xFF]*)?$/,
  Ca = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[\x00-\xFF]*$/i,
  wa = /^[\x30-\x39]{2,4}(?:[\x00-\x2F\x3A-\xFF][\x00-\xFF]*)?$/,
  Ta = /^[\x21\x23-\x2B\x2D-\x3A\x3C-\x5B\x5D-\x7E]+$/,
  Ea = /[\x20-\x3A\x3C-\x7E]+/,
  Da = /[\x00-\x1F]/,
  Oa = [
    `
`,
    `\r`,
    `\0`,
  ];
function ka(e) {
  if (ra(e)) return e;
  for (let t = 0; t < Oa.length; t++) {
    let n = Oa[t],
      r = n ? e.indexOf(n) : -1;
    r !== -1 && (e = e.slice(0, r));
  }
  return e;
}
function Aa(e, t) {
  e = ka(e);
  let n = e.indexOf(`=`);
  if (t) n === 0 && ((e = e.substring(1)), (n = e.indexOf(`=`)));
  else if (n <= 0) return;
  let r, i;
  if (
    (n <= 0
      ? ((r = ``), (i = e.trim()))
      : ((r = e.slice(0, n).trim()), (i = e.slice(n + 1).trim())),
    Da.test(r) || Da.test(i))
  )
    return;
  let a = new Fa();
  return ((a.key = r), (a.value = i), a);
}
function ja(e, t) {
  if (ra(e) || !ia(e)) return;
  e = e.trim();
  let n = e.indexOf(`;`),
    r = Aa(n === -1 ? e : e.slice(0, n), t?.loose ?? !1);
  if (!r) return;
  if (n === -1) return r;
  let i = e.slice(n + 1).trim();
  if (i.length === 0) return r;
  let a = i.split(`;`);
  for (let e of a) {
    let t = e.trim();
    if (t.length === 0) continue;
    let n = t.indexOf(`=`),
      i,
      a;
    switch (
      (n === -1 ? ((i = t), (a = null)) : ((i = t.slice(0, n)), (a = t.slice(n + 1))),
      (i = i.trim().toLowerCase()),
      (a &&= a.trim()),
      i)
    ) {
      case `expires`:
        if (a) {
          let e = va(a);
          e && (r.expires = e);
        }
        break;
      case `max-age`:
        if (a && /^-?[0-9]+$/.test(a)) {
          let e = parseInt(a, 10);
          r.setMaxAge(e);
        }
        break;
      case `domain`:
        if (a) {
          let e = a.trim().replace(/^\./, ``);
          e && (r.domain = e.toLowerCase());
        }
        break;
      case `path`:
        r.path = a && a[0] === `/` ? a : null;
        break;
      case `secure`:
        r.secure = !0;
        break;
      case `httponly`:
        r.httpOnly = !0;
        break;
      case `samesite`:
        switch (a ? a.toLowerCase() : ``) {
          case `strict`:
            r.sameSite = `strict`;
            break;
          case `lax`:
            r.sameSite = `lax`;
            break;
          case `none`:
            r.sameSite = `none`;
            break;
          default:
            r.sameSite = void 0;
        }
        break;
      default:
        ((r.extensions = r.extensions || []), r.extensions.push(t));
    }
  }
  return r;
}
function Ma(e) {
  if (!e || ra(e)) return;
  let t;
  if (typeof e == `string`)
    try {
      t = JSON.parse(e);
    } catch {
      return;
    }
  else t = e;
  let n = new Fa();
  return (
    Fa.serializableProperties.forEach((e) => {
      if (t && typeof t == `object` && ea(e, t)) {
        let r = t[e];
        if (r === void 0 || (ea(e, Na) && r === Na[e])) return;
        switch (e) {
          case `key`:
          case `value`:
          case `sameSite`:
            typeof r == `string` && (n[e] = r);
            break;
          case `expires`:
          case `creation`:
          case `lastAccessed`:
            typeof r == `number` || typeof r == `string` || r instanceof Date
              ? (n[e] = t[e] == `Infinity` ? `Infinity` : new Date(r))
              : r === null && (n[e] = null);
            break;
          case `maxAge`:
            (typeof r == `number` || r === `Infinity` || r === `-Infinity`) && (n[e] = r);
            break;
          case `domain`:
          case `path`:
            (typeof r == `string` || r === null) && (n[e] = r);
            break;
          case `secure`:
          case `httpOnly`:
            typeof r == `boolean` && (n[e] = r);
            break;
          case `extensions`:
            Array.isArray(r) && r.every((e) => typeof e == `string`) && (n[e] = r);
            break;
          case `hostOnly`:
          case `pathIsDefault`:
            (typeof r == `boolean` || r === null) && (n[e] = r);
        }
      }
    }),
    n
  );
}
var Na = {
    key: ``,
    value: ``,
    expires: `Infinity`,
    maxAge: null,
    domain: null,
    path: null,
    secure: !1,
    httpOnly: !1,
    extensions: null,
    hostOnly: null,
    pathIsDefault: null,
    creation: null,
    lastAccessed: null,
    sameSite: void 0,
  },
  Pa = class e {
    constructor(t = {}) {
      ((this.key = t.key ?? Na.key),
        (this.value = t.value ?? Na.value),
        (this.expires = t.expires ?? Na.expires),
        (this.maxAge = t.maxAge ?? Na.maxAge),
        (this.domain = t.domain ?? Na.domain),
        (this.path = t.path ?? Na.path),
        (this.secure = t.secure ?? Na.secure),
        (this.httpOnly = t.httpOnly ?? Na.httpOnly),
        (this.extensions = t.extensions ?? Na.extensions),
        (this.creation = t.creation ?? Na.creation),
        (this.hostOnly = t.hostOnly ?? Na.hostOnly),
        (this.pathIsDefault = t.pathIsDefault ?? Na.pathIsDefault),
        (this.lastAccessed = t.lastAccessed ?? Na.lastAccessed),
        (this.sameSite = t.sameSite ?? Na.sameSite),
        (this.creation = t.creation ?? new Date()),
        Object.defineProperty(this, 'creationIndex', {
          configurable: !1,
          enumerable: !1,
          writable: !0,
          value: ++e.cookiesCreated,
        }),
        (this.creationIndex = e.cookiesCreated));
    }
    [Symbol.for(`nodejs.util.inspect.custom`)]() {
      let e = Date.now(),
        t = this.hostOnly == null ? `?` : this.hostOnly.toString(),
        n =
          this.creation && this.creation !== `Infinity`
            ? `${String(e - this.creation.getTime())}ms`
            : `?`,
        r =
          this.lastAccessed && this.lastAccessed !== `Infinity`
            ? `${String(e - this.lastAccessed.getTime())}ms`
            : `?`;
      return `Cookie="${this.toString()}; hostOnly=${t}; aAge=${r}; cAge=${n}"`;
    }
    toJSON() {
      let t = {};
      for (let n of e.serializableProperties) {
        let e = this[n];
        if (e !== Na[n])
          switch (n) {
            case `key`:
            case `value`:
            case `sameSite`:
              typeof e == `string` && (t[n] = e);
              break;
            case `expires`:
            case `creation`:
            case `lastAccessed`:
              typeof e == `number` || typeof e == `string` || e instanceof Date
                ? (t[n] = e == `Infinity` ? `Infinity` : new Date(e).toISOString())
                : e === null && (t[n] = null);
              break;
            case `maxAge`:
              (typeof e == `number` || e === `Infinity` || e === `-Infinity`) && (t[n] = e);
              break;
            case `domain`:
            case `path`:
              (typeof e == `string` || e === null) && (t[n] = e);
              break;
            case `secure`:
            case `httpOnly`:
              typeof e == `boolean` && (t[n] = e);
              break;
            case `extensions`:
              Array.isArray(e) && (t[n] = e);
              break;
            case `hostOnly`:
            case `pathIsDefault`:
              (typeof e == `boolean` || e === null) && (t[n] = e);
          }
      }
      return t;
    }
    clone() {
      return Ma(this.toJSON());
    }
    validate() {
      if (
        _a.parse(this.key) === void 0 ||
        !this.value ||
        !Ta.test(this.value) ||
        (this.expires != `Infinity` && !(this.expires instanceof Date) && !va(this.expires)) ||
        (this.maxAge != null &&
          this.maxAge !== `Infinity` &&
          (this.maxAge === `-Infinity` || this.maxAge <= 0)) ||
        (this.path != null && !Ea.test(this.path))
      )
        return !1;
      let e = this.cdomain();
      return !(e && (e.match(/\.$/) || (Ki(e) == null && !fa.test(e) && !da.test(e))));
    }
    setExpires(e) {
      this.expires = e instanceof Date ? e : va(e) || `Infinity`;
    }
    setMaxAge(e) {
      this.maxAge = e === 1 / 0 ? `Infinity` : e === -1 / 0 ? `-Infinity` : e;
    }
    cookieString() {
      let e = this.value || ``;
      return this.key ? `${this.key}=${e}` : e;
    }
    toString() {
      let t = this.cookieString();
      return (
        this.expires != `Infinity` &&
          this.expires instanceof Date &&
          (t += `; Expires=${ha(this.expires)}`),
        this.maxAge != null && this.maxAge != 1 / 0 && (t += `; Max-Age=${String(this.maxAge)}`),
        this.domain && !this.hostOnly && (t += `; Domain=${this.domain}`),
        this.path && (t += `; Path=${this.path}`),
        this.secure && (t += `; Secure`),
        this.httpOnly && (t += `; HttpOnly`),
        this.sameSite &&
          (this.sameSite.toLowerCase() === e.sameSiteCanonical.lax.toLowerCase()
            ? (t += `; SameSite=${e.sameSiteCanonical.lax}`)
            : this.sameSite.toLowerCase() === e.sameSiteCanonical.strict.toLowerCase()
              ? (t += `; SameSite=${e.sameSiteCanonical.strict}`)
              : this.sameSite.toLowerCase() === e.sameSiteCanonical.none.toLowerCase()
                ? (t += `; SameSite=${e.sameSiteCanonical.none}`)
                : (t += `; SameSite=${this.sameSite}`)),
        this.extensions &&
          this.extensions.forEach((e) => {
            t += `; ${e}`;
          }),
        t
      );
    }
    TTL(e = Date.now()) {
      if (this.maxAge != null && typeof this.maxAge == `number`)
        return this.maxAge <= 0 ? 0 : this.maxAge * 1e3;
      let t = this.expires;
      return t === `Infinity` ? 1 / 0 : (t?.getTime() ?? e) - (e || Date.now());
    }
    expiryTime(e) {
      if (this.maxAge != null) {
        if (this.maxAge === `Infinity`) return 1 / 0;
        let t = e || this.lastAccessed || new Date(),
          n = typeof this.maxAge == `number` ? this.maxAge : -1 / 0,
          r = n <= 0 ? -1 / 0 : n * 1e3;
        return t === `Infinity` ? 1 / 0 : t.getTime() + r;
      }
      return this.expires == `Infinity` ? 1 / 0 : this.expires ? this.expires.getTime() : void 0;
    }
    expiryDate(e) {
      let t = this.expiryTime(e);
      return t == 1 / 0
        ? new Date(2147483647e3)
        : t == -1 / 0
          ? new Date(0)
          : t == null
            ? void 0
            : new Date(t);
    }
    isPersistent() {
      return this.maxAge != null || this.expires != `Infinity`;
    }
    canonicalizedDomain() {
      return ma(this.domain);
    }
    cdomain() {
      return ma(this.domain);
    }
    static parse(e, t) {
      return ja(e, t);
    }
    static fromJSON(e) {
      return Ma(e);
    }
  };
((Pa.cookiesCreated = 0),
  (Pa.sameSiteLevel = { strict: 3, lax: 2, none: 1 }),
  (Pa.sameSiteCanonical = { strict: `Strict`, lax: `Lax`, none: `None` }),
  (Pa.serializableProperties = [
    `key`,
    `value`,
    `expires`,
    `maxAge`,
    `domain`,
    `path`,
    `secure`,
    `httpOnly`,
    `extensions`,
    `hostOnly`,
    `pathIsDefault`,
    `creation`,
    `lastAccessed`,
    `sameSite`,
  ]));
var Fa = Pa,
  Ia = 2147483647e3;
function La(e, t) {
  let n,
    r = e.path ? e.path.length : 0;
  return (
    (n = (t.path ? t.path.length : 0) - r),
    n !== 0 ||
      ((n =
        (e.creation && e.creation instanceof Date ? e.creation.getTime() : Ia) -
        (t.creation && t.creation instanceof Date ? t.creation.getTime() : Ia)),
      n !== 0) ||
      (n = (e.creationIndex || 0) - (t.creationIndex || 0)),
    n
  );
}
function Ra(e) {
  if (!e || e.slice(0, 1) !== `/`) return `/`;
  if (e === `/`) return e;
  let t = e.lastIndexOf(`/`);
  return t === 0 ? `/` : e.slice(0, t);
}
var za =
  /(?:^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}$)|(?:^(?:(?:[a-f\d]{1,4}:){7}(?:[a-f\d]{1,4}|:)|(?:[a-f\d]{1,4}:){6}(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|:[a-f\d]{1,4}|:)|(?:[a-f\d]{1,4}:){5}(?::(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,2}|:)|(?:[a-f\d]{1,4}:){4}(?:(?::[a-f\d]{1,4}){0,1}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,3}|:)|(?:[a-f\d]{1,4}:){3}(?:(?::[a-f\d]{1,4}){0,2}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,4}|:)|(?:[a-f\d]{1,4}:){2}(?:(?::[a-f\d]{1,4}){0,3}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,5}|:)|(?:[a-f\d]{1,4}:){1}(?:(?::[a-f\d]{1,4}){0,4}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,6}|:)|(?::(?:(?::[a-f\d]{1,4}){0,5}:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)){3}|(?::[a-f\d]{1,4}){1,7}|:)))$)/;
function Ba(e, t, n) {
  if (e == null || t == null) return;
  let r, i;
  if ((n === !1 ? ((r = e), (i = t)) : ((r = ma(e)), (i = ma(t))), r == null || i == null)) return;
  if (r == i) return !0;
  let a = r.lastIndexOf(i);
  return a <= 0 || r.length !== i.length + a || r.substring(a - 1, a) !== `.` ? !1 : !za.test(r);
}
function Va(e) {
  let t = e.split(`.`);
  return t.length === 4 && t[0] !== void 0 && parseInt(t[0], 10) === 127;
}
function Ha(e) {
  return e === `::1`;
}
function Ua(e) {
  return e.endsWith(`.localhost`);
}
function Wa(e) {
  let t = e.toLowerCase();
  return t === `localhost` || Ua(t);
}
function Ga(e) {
  return e.length >= 2 && e.startsWith(`[`) && e.endsWith(`]`) ? e.substring(1, e.length - 1) : e;
}
function Ka(e, t = !0) {
  let n;
  if (typeof e == `string`)
    try {
      n = new URL(e);
    } catch {
      return !1;
    }
  else n = e;
  let r = n.protocol.replace(`:`, ``).toLowerCase(),
    i = Ga(n.hostname).replace(/\.+$/, ``);
  return r === `https` || r === `wss`
    ? !0
    : t
      ? fa.test(i)
        ? Va(i)
        : da.test(i)
          ? Ha(i)
          : Wa(i)
      : !1;
}
var qa = { loose: !1, sameSiteContext: void 0, ignoreError: !1, http: !0 },
  Ja = { http: !0, expire: !0, allPaths: !1, sameSiteContext: void 0, sort: void 0 },
  Ya = `Invalid sameSiteContext option for getCookies(); expected one of "strict", "lax", or "none"`;
function Xa(e) {
  if (
    e &&
    typeof e == `object` &&
    `hostname` in e &&
    typeof e.hostname == `string` &&
    `pathname` in e &&
    typeof e.pathname == `string` &&
    `protocol` in e &&
    typeof e.protocol == `string`
  ) {
    let t = e.pathname;
    try {
      t = decodeURI(t);
    } catch {}
    return { hostname: e.hostname, pathname: t, protocol: e.protocol };
  }
  if (typeof e == `string`) {
    let t = new URL(e),
      n = t.pathname;
    try {
      n = decodeURI(n);
    } catch {}
    return { hostname: t.hostname, pathname: n, protocol: t.protocol };
  }
  throw new sa('`url` argument is not a string or URL.');
}
function Za(e) {
  let t = e.toLowerCase();
  if (t === `none` || t === `lax` || t === `strict`) return t;
}
function Qa(e) {
  return !(typeof e.key == `string` && e.key.startsWith(`__Secure-`)) || e.secure;
}
function $a(e) {
  return (
    !(typeof e.key == `string` && e.key.startsWith(`__Host-`)) ||
    !!(e.secure && e.hostOnly && e.path != null && e.path === `/` && !e.pathIsDefault)
  );
}
function eo(e) {
  let t = e.toLowerCase();
  switch (t) {
    case la.STRICT:
    case la.SILENT:
    case la.DISABLED:
      return t;
    default:
      return la.SILENT;
  }
}
var to = class e {
    constructor(e, t) {
      (typeof t == `boolean` && (t = { rejectPublicSuffixes: t }),
        (this.rejectPublicSuffixes = t?.rejectPublicSuffixes ?? !0),
        (this.enableLooseMode = t?.looseMode ?? !1),
        (this.allowSpecialUseDomain = t?.allowSpecialUseDomain ?? !0),
        (this.allowSecureOnLocal = t?.allowSecureOnLocal ?? !0),
        (this.enforceSecureOriginOnStorage = t?.enforceSecureOriginOnStorage ?? !0),
        (this.prefixSecurity = eo(t?.prefixSecurity ?? `silent`)),
        (this.store = e ?? new ta()));
    }
    callSync(e) {
      if (!this.store.synchronous)
        throw Error(`CookieJar store is not synchronous; use async API instead.`);
      let t = null,
        n;
      try {
        e.call(this, (e, r) => {
          ((t = e), (n = r));
        });
      } catch (e) {
        t = e;
      }
      if (t) throw t;
      return n;
    }
    setCookie(e, t, n, r) {
      typeof n == `function` && ((r = n), (n = void 0));
      let i = $i(r),
        a = i.callback,
        o;
      try {
        if ((typeof t == `string` && oa(na(t), r, Qi(n)), (o = Xa(t)), typeof t == `function`))
          return i.reject(Error(`No URL was specified`));
        if (
          (typeof n == `function` && (n = qa),
          oa(typeof a == `function`, a),
          !na(e) && !aa(e) && e instanceof String && e.length == 0)
        )
          return i.resolve(void 0);
      } catch (e) {
        return i.reject(e);
      }
      let s = ma(o.hostname) ?? null,
        c = n?.loose || this.enableLooseMode,
        l = null;
      if (n?.sameSiteContext && ((l = Za(n.sameSiteContext)), !l)) return i.reject(Error(Ya));
      if (typeof e == `string` || e instanceof String) {
        let t = Fa.parse(e.toString(), { loose: c });
        if (!t) {
          let e = Error(`Cookie failed to parse`);
          return n?.ignoreError ? i.resolve(void 0) : i.reject(e);
        }
        e = t;
      } else if (!(e instanceof Fa)) {
        let e = Error(`First argument to setCookie must be a Cookie object or string`);
        return n?.ignoreError ? i.resolve(void 0) : i.reject(e);
      }
      let u = n?.now || new Date();
      if (this.rejectPublicSuffixes && e.domain)
        try {
          let t = e.cdomain();
          if (
            (typeof t == `string`
              ? Ki(t, {
                  allowSpecialUseDomain: this.allowSpecialUseDomain,
                  ignoreError: n?.ignoreError,
                })
              : null) == null &&
            !fa.test(t ?? ``) &&
            !da.test(t ?? ``)
          ) {
            let e = Error(`Cookie has domain set to a public suffix`);
            return n?.ignoreError ? i.resolve(void 0) : i.reject(e);
          }
        } catch (e) {
          return n?.ignoreError ? i.resolve(void 0) : i.reject(e);
        }
      if (e.domain) {
        if (!Ba(s ?? void 0, e.cdomain() ?? void 0, !1)) {
          let t = Error(
            `Cookie not in this host's domain. Cookie:${e.cdomain() ?? `null`} Request:${s ?? `null`}`,
          );
          return n?.ignoreError ? i.resolve(void 0) : i.reject(t);
        }
        e.hostOnly ?? (e.hostOnly = !1);
      } else ((e.hostOnly = !0), (e.domain = s));
      if (
        ((e.path && e.path[0] === `/`) || ((e.path = Ra(o.pathname)), (e.pathIsDefault = !0)),
        this.enforceSecureOriginOnStorage && e.secure && !Ka(t, this.allowSecureOnLocal))
      ) {
        let e = Error(`Cookie is Secure but this is not a secure connection`);
        return n?.ignoreError ? i.resolve(void 0) : i.reject(e);
      }
      if (n?.http === !1 && e.httpOnly) {
        let e = Error(`Cookie is HttpOnly and this isn't an HTTP API`);
        return n.ignoreError ? i.resolve(void 0) : i.reject(e);
      }
      if (e.sameSite !== `none` && e.sameSite !== void 0 && l && l === `none`) {
        let e = Error(`Cookie is SameSite but this is a cross-origin request`);
        return n?.ignoreError ? i.resolve(void 0) : i.reject(e);
      }
      let d = this.prefixSecurity === la.SILENT;
      if (this.prefixSecurity !== la.DISABLED) {
        let t = !1,
          r;
        if (
          (Qa(e)
            ? $a(e) ||
              ((t = !0),
              (r = `Cookie has __Host prefix but either Secure or HostOnly attribute is not set or Path is not '/'`))
            : ((t = !0), (r = `Cookie has __Secure prefix but Secure attribute is not set`)),
          t)
        )
          return n?.ignoreError || d ? i.resolve(void 0) : i.reject(Error(r));
      }
      let f = this.store;
      return (
        (f.updateCookie ||= async function (e, t, n) {
          return this.putCookie(t).then(
            () => n?.(null),
            (e) => n?.(e),
          );
        }),
        f.findCookie(e.domain, e.path, e.key, function (t, r) {
          if (t) {
            a(t);
            return;
          }
          let i = function (t) {
            t ? a(t) : typeof e == `string` ? a(null, void 0) : a(null, e);
          };
          if (r) {
            if (n && `http` in n && n.http === !1 && r.httpOnly) {
              ((t = Error(`old Cookie is HttpOnly and this isn't an HTTP API`)),
                n.ignoreError ? a(null, void 0) : a(t));
              return;
            }
            e instanceof Fa &&
              ((e.creation = r.creation),
              (e.creationIndex = r.creationIndex),
              (e.lastAccessed = u),
              f.updateCookie(r, e, i));
          } else e instanceof Fa && ((e.creation = e.lastAccessed = u), f.putCookie(e, i));
        }),
        i.promise
      );
    }
    setCookieSync(e, t, n) {
      let r = n ? this.setCookie.bind(this, e, t, n) : this.setCookie.bind(this, e, t);
      return this.callSync(r);
    }
    getCookies(e, t, n) {
      typeof t == `function` ? ((n = t), (t = Ja)) : t === void 0 && (t = Ja);
      let r = $i(n),
        i = r.callback,
        a;
      try {
        (typeof e == `string` && oa(na(e), i, e),
          (a = Xa(e)),
          oa(aa(t), i, Qi(t)),
          oa(typeof i == `function`, i));
      } catch (e) {
        return r.reject(e);
      }
      let o = ma(a.hostname),
        s = a.pathname || `/`,
        c = Ka(e, this.allowSecureOnLocal),
        l = 0;
      if (t.sameSiteContext) {
        let e = Za(t.sameSiteContext);
        if (e == null || ((l = Fa.sameSiteLevel[e]), !l)) return r.reject(Error(Ya));
      }
      let u = t.http ?? !0,
        d = Date.now(),
        f = t.expire ?? !0,
        p = t.allPaths ?? !1,
        m = this.store;
      function h(e) {
        if (e.hostOnly) {
          if (e.domain != o) return !1;
        } else if (!Ba(o ?? void 0, e.domain ?? void 0, !1)) return !1;
        if (
          (!p && typeof e.path == `string` && !Hi(s, e.path)) ||
          (e.secure && !c) ||
          (e.httpOnly && !u)
        )
          return !1;
        if (l) {
          let t;
          if (
            ((t =
              e.sameSite === `lax`
                ? Fa.sameSiteLevel.lax
                : e.sameSite === `strict`
                  ? Fa.sameSiteLevel.strict
                  : Fa.sameSiteLevel.none),
            t > l)
          )
            return !1;
        }
        let t = e.expiryTime();
        return f && t != null && t <= d
          ? (m.removeCookie(e.domain, e.path, e.key, () => {}), !1)
          : !0;
      }
      return (
        m.findCookies(o, p ? null : s, this.allowSpecialUseDomain, (e, n) => {
          if (e) {
            i(e);
            return;
          }
          if (n == null) {
            i(null, []);
            return;
          }
          ((n = n.filter(h)), `sort` in t && t.sort !== !1 && (n = n.sort(La)));
          let r = new Date();
          for (let e of n) e.lastAccessed = r;
          i(null, n);
        }),
        r.promise
      );
    }
    getCookiesSync(e, t) {
      return this.callSync(this.getCookies.bind(this, e, t)) ?? [];
    }
    getCookieString(e, t, n) {
      typeof t == `function` && ((n = t), (t = void 0));
      let r = $i(n);
      return (
        this.getCookies(e, t, function (e, t) {
          e
            ? r.callback(e)
            : r.callback(
                null,
                t
                  ?.sort(La)
                  .map((e) => e.cookieString())
                  .join(`; `),
              );
        }),
        r.promise
      );
    }
    getCookieStringSync(e, t) {
      return (
        this.callSync(
          t ? this.getCookieString.bind(this, e, t) : this.getCookieString.bind(this, e),
        ) ?? ``
      );
    }
    getSetCookieStrings(e, t, n) {
      typeof t == `function` && ((n = t), (t = void 0));
      let r = $i(n);
      return (
        this.getCookies(e, t, function (e, t) {
          e
            ? r.callback(e)
            : r.callback(
                null,
                t?.map((e) => e.toString()),
              );
        }),
        r.promise
      );
    }
    getSetCookieStringsSync(e, t = {}) {
      return this.callSync(this.getSetCookieStrings.bind(this, e, t)) ?? [];
    }
    serialize(e) {
      let t = $i(e),
        n = this.store.constructor.name;
      aa(n) && (n = null);
      let r = {
        version: `tough-cookie@${ca}`,
        storeType: n,
        rejectPublicSuffixes: this.rejectPublicSuffixes,
        enableLooseMode: this.enableLooseMode,
        allowSpecialUseDomain: this.allowSpecialUseDomain,
        enforceSecureOriginOnStorage: this.enforceSecureOriginOnStorage,
        prefixSecurity: eo(this.prefixSecurity),
        cookies: [],
      };
      return typeof this.store.getAllCookies == `function`
        ? (this.store.getAllCookies((e, n) => {
            e
              ? t.callback(e)
              : (n == null ||
                  (r.cookies = n.map((e) => {
                    let t = e.toJSON();
                    return (delete t.creationIndex, t);
                  })),
                t.callback(null, r));
          }),
          t.promise)
        : t.reject(Error(`store does not support getAllCookies and cannot be serialized`));
    }
    serializeSync() {
      return this.callSync((e) => {
        this.serialize(e);
      });
    }
    toJSON() {
      return this.serializeSync();
    }
    _importCookies(e, t) {
      let n;
      if (
        (e &&
          typeof e == `object` &&
          ea(`cookies`, e) &&
          Array.isArray(e.cookies) &&
          (n = e.cookies),
        !n)
      ) {
        t(Error(`serialized jar has no cookies array`), void 0);
        return;
      }
      n = n.slice();
      let r = (e) => {
        if (e) t(e, void 0);
        else if (Array.isArray(n)) {
          if (!n.length) {
            t(e, this);
            return;
          }
          let i;
          try {
            i = Fa.fromJSON(n.shift());
          } catch (e) {
            t(e instanceof Error ? e : Error(), void 0);
            return;
          }
          if (i === void 0) {
            r(null);
            return;
          }
          this.store.putCookie(i, r);
        }
      };
      r(null);
    }
    _importCookiesSync(e) {
      this.callSync(this._importCookies.bind(this, e));
    }
    clone(t, n) {
      typeof t == `function` && ((n = t), (t = void 0));
      let r = $i(n),
        i = r.callback;
      return (
        this.serialize((n, a) => (n ? r.reject(n) : e.deserialize(a ?? ``, t, i))),
        r.promise
      );
    }
    _cloneSync(e) {
      let t = e && typeof e != `function` ? this.clone.bind(this, e) : this.clone.bind(this);
      return this.callSync((e) => {
        t(e);
      });
    }
    cloneSync(e) {
      if (!e) return this._cloneSync();
      if (!e.synchronous)
        throw Error(`CookieJar clone destination store is not synchronous; use async API instead.`);
      return this._cloneSync(e);
    }
    removeAllCookies(e) {
      let t = $i(e),
        n = t.callback,
        r = this.store;
      return typeof r.removeAllCookies == `function` &&
        r.removeAllCookies !== Ji.prototype.removeAllCookies
        ? (r.removeAllCookies(n), t.promise)
        : (r.getAllCookies((e, t) => {
            if (e) {
              n(e);
              return;
            }
            if (((t ||= []), t.length === 0)) {
              n(null, void 0);
              return;
            }
            let i = 0,
              a = [],
              o = function (e) {
                (e && a.push(e), i++, i === t.length && (a[0] ? n(a[0]) : n(null, void 0)));
              };
            t.forEach((e) => {
              r.removeCookie(e.domain, e.path, e.key, o);
            });
          }),
          t.promise);
    }
    removeAllCookiesSync() {
      this.callSync((e) => {
        this.removeAllCookies(e);
      });
    }
    static deserialize(t, n, r) {
      typeof n == `function` && ((r = n), (n = void 0));
      let i = $i(r),
        a;
      if (typeof t == `string`)
        try {
          a = JSON.parse(t);
        } catch (e) {
          return i.reject(e instanceof Error ? e : Error());
        }
      else a = t;
      let o = (e) => (a && typeof a == `object` && ea(e, a) ? a[e] : void 0),
        s = (e) => {
          let t = o(e);
          return typeof t == `boolean` ? t : void 0;
        },
        c = new e(n, {
          rejectPublicSuffixes: s(`rejectPublicSuffixes`),
          looseMode: s(`enableLooseMode`),
          allowSpecialUseDomain: s(`allowSpecialUseDomain`),
          enforceSecureOriginOnStorage: s(`enforceSecureOriginOnStorage`),
          prefixSecurity: eo(
            ((e) => {
              let t = o(e);
              return typeof t == `string` ? t : void 0;
            })(`prefixSecurity`) ?? `silent`,
          ),
        });
      return (
        c._importCookies(a, (e) => {
          e ? i.callback(e) : i.callback(null, c);
        }),
        i.promise
      );
    }
    static deserializeSync(t, n) {
      let r = typeof t == `string` ? JSON.parse(t) : t,
        i = (e) => (r && typeof r == `object` && ea(e, r) ? r[e] : void 0),
        a = (e) => {
          let t = i(e);
          return typeof t == `boolean` ? t : void 0;
        },
        o = new e(n, {
          rejectPublicSuffixes: a(`rejectPublicSuffixes`),
          looseMode: a(`enableLooseMode`),
          allowSpecialUseDomain: a(`allowSpecialUseDomain`),
          enforceSecureOriginOnStorage: a(`enforceSecureOriginOnStorage`),
          prefixSecurity: eo(
            ((e) => {
              let t = i(e);
              return typeof t == `string` ? t : void 0;
            })(`prefixSecurity`) ?? `silent`,
          ),
        });
      if (!o.store.synchronous)
        throw Error(`CookieJar store is not synchronous; use async API instead.`);
      return (o._importCookiesSync(r), o);
    }
    static fromJSON(t, n) {
      return e.deserializeSync(t, n);
    }
  },
  no = class {
    reset() {}
    restore() {}
    dispose() {}
  },
  ro = /[/\\]msw[/\\]src[/\\](.+)/,
  io = /(node_modules)?[/\\]lib[/\\](core|browser|node|iife)[/\\]|^[^/\\]*$/;
function ao(e) {
  let t = e.stack;
  if (!t) return;
  let n = t
    .split(
      `
`,
    )
    .slice(1)
    .find((e) => !(ro.test(e) || io.test(e)));
  if (n) return n.replace(/\s*at [^()]*\(([^)]+)\)/, `$1`).replace(/^@/, ``);
}
var oo = `[MSW]`;
function so(e, ...t) {
  return `${oo} ${Mt(e, ...t)}`;
}
function co(e, ...t) {
  console.warn(so(e, ...t));
}
function lo(e, ...t) {
  console.error(so(e, ...t));
}
var F = { formatMessage: so, warn: co, error: lo },
  uo = class extends Error {
    constructor(e) {
      (super(e), (this.name = `InternalError`));
    }
  },
  fo = {
    100: `Continue`,
    101: `Switching Protocols`,
    102: `Processing`,
    103: `Early Hints`,
    200: `OK`,
    201: `Created`,
    202: `Accepted`,
    203: `Non-Authoritative Information`,
    204: `No Content`,
    205: `Reset Content`,
    206: `Partial Content`,
    207: `Multi-Status`,
    208: `Already Reported`,
    226: `IM Used`,
    300: `Multiple Choices`,
    301: `Moved Permanently`,
    302: `Found`,
    303: `See Other`,
    304: `Not Modified`,
    305: `Use Proxy`,
    307: `Temporary Redirect`,
    308: `Permanent Redirect`,
    400: `Bad Request`,
    401: `Unauthorized`,
    402: `Payment Required`,
    403: `Forbidden`,
    404: `Not Found`,
    405: `Method Not Allowed`,
    406: `Not Acceptable`,
    407: `Proxy Authentication Required`,
    408: `Request Timeout`,
    409: `Conflict`,
    410: `Gone`,
    411: `Length Required`,
    412: `Precondition Failed`,
    413: `Payload Too Large`,
    414: `URI Too Long`,
    415: `Unsupported Media Type`,
    416: `Range Not Satisfiable`,
    417: `Expectation Failed`,
    418: `I'm a Teapot`,
    421: `Misdirected Request`,
    422: `Unprocessable Entity`,
    423: `Locked`,
    424: `Failed Dependency`,
    425: `Too Early`,
    426: `Upgrade Required`,
    428: `Precondition Required`,
    429: `Too Many Requests`,
    431: `Request Header Fields Too Large`,
    451: `Unavailable For Legal Reasons`,
    500: `Internal Server Error`,
    501: `Not Implemented`,
    502: `Bad Gateway`,
    503: `Service Unavailable`,
    504: `Gateway Timeout`,
    505: `HTTP Version Not Supported`,
    506: `Variant Also Negotiates`,
    507: `Insufficient Storage`,
    508: `Loop Detected`,
    509: `Bandwidth Limit Exceeded`,
    510: `Not Extended`,
    511: `Network Authentication Required`,
  },
  po = Symbol(`kSetCookie`);
function mo(e = {}) {
  let t = e?.status || 200,
    n = e?.statusText || fo[t] || ``,
    r = new Headers(e?.headers);
  return { ...e, headers: r, status: t, statusText: n };
}
function ho(e, t) {
  t.type && Object.defineProperty(e, 'type', { value: t.type, enumerable: !0, writable: !1 });
  let n = t.headers.getSetCookie();
  return (n && Object.defineProperty(e, po, { value: n, enumerable: !1, writable: !1 }), e);
}
function go(e) {
  return Reflect.get(e, po) || [];
}
function _o(e, t) {
  for (let n of Reflect.ownKeys(e)) {
    let r = Object.getOwnPropertyDescriptor(e, n),
      i = Object.getOwnPropertyDescriptor(t, n);
    r && i == null && Object.defineProperty(t, n, r);
  }
}
function vo(e, t) {
  return e.toLowerCase() === t.toLowerCase();
}
function yo(e) {
  let t = new Date(),
    n = `${t.getHours().toString().padStart(2, `0`)}:${t.getMinutes().toString().padStart(2, `0`)}:${t.getSeconds().toString().padStart(2, `0`)}`;
  return e?.milliseconds ? `${n}.${t.getMilliseconds().toString().padStart(3, `0`)}` : n;
}
function bo(e) {
  return /^([a-z][a-z\d+\-.]*:)?\/\//i.test(e);
}
function xo(e, t) {
  if (bo(e) || e.startsWith(`*`)) return e;
  let n = t || (typeof location < `u` && location.href);
  return n ? decodeURI(new URL(encodeURI(e), n).href) : e;
}
function So(e, t) {
  return e instanceof RegExp ? e : Ot(xo(e, t));
}
function Co(e, t, n) {
  let r = Vn(e);
  if (t instanceof RegExp) {
    let e = t.flags.includes(`g`) ? [...r.matchAll(t)].flat() : r.match(t);
    return {
      matches: e != null && e.length > 0,
      params: Object.fromEntries((e ?? []).slice(1).map((e, t) => [t, e])),
    };
  }
  return Nr(So(t, n), r);
}
function wo(e) {
  let t = e instanceof URL ? e : new URL(e);
  return typeof location < `u` && t.origin === location.origin ? t.pathname : t.origin + t.pathname;
}
function To(e) {
  try {
    return JSON.parse(e);
  } catch {
    return;
  }
}
var Eo = class {
    #e = `__msw-cookie-store__`;
    #t;
    #n;
    constructor() {
      (N(
        typeof localStorage < `u`,
        'Failed to create a CookieStore: `localStorage` is not available in this environment. This is likely an issue with your environment, which has been detected as browser (or browser-like) environment and must implement global browser APIs correctly.',
      ),
        (this.#n = new ta()),
        (this.#n.idx = this.getCookieStoreIndex()),
        (this.#t = new to(this.#n)));
    }
    getCookies(e) {
      return this.#t.getCookiesSync(e);
    }
    async setCookie(e, t) {
      (await this.#t.setCookie(e, t), this.persist());
    }
    getCookieStoreIndex() {
      if (typeof localStorage > `u` || typeof localStorage.getItem != `function`) return {};
      let e = localStorage.getItem(this.#e);
      if (e == null) return {};
      let t = To(e);
      if (t == null) return {};
      let n = {};
      for (let e of t) {
        let t = Fa.fromJSON(e);
        t != null &&
          t.domain != null &&
          t.path != null &&
          ((n[t.domain] ||= {}), (n[t.domain][t.path] ||= {}), (n[t.domain][t.path][t.key] = t));
      }
      return n;
    }
    persist() {
      if (typeof localStorage > `u` || typeof localStorage.setItem != `function`) return;
      let e = [],
        { idx: t } = this.#n;
      for (let n in t) for (let r in t[n]) for (let i in t[n][r]) e.push(t[n][r][i].toJSON());
      try {
        localStorage.setItem(this.#e, JSON.stringify(e));
      } catch {
        return;
      }
    }
  },
  Do = kt() ? null : new Eo();
function Oo(e) {
  return e ? Reflect.has(e, Symbol.iterator) || Reflect.has(e, Symbol.asyncIterator) : !1;
}
function ko(e) {
  if (e.body == null || e.bodyUsed || e.body.locked) return null;
  let t = Promise.withResolvers(),
    n = e.body.getReader(),
    r = new Mn(
      new ReadableStream({
        async pull(e) {
          try {
            let r = await n.read();
            if (r.done) {
              (t.resolve(), e.close());
              return;
            }
            e.enqueue(r.value);
          } catch (e) {
            throw (t.resolve(), e);
          }
        },
        async cancel(e) {
          (t.resolve(), await n.cancel(e));
        },
      }),
      { status: e.status, statusText: e.statusText, headers: e.headers },
    );
  return (_o(e, r), { response: r, settled: t.promise });
}
var Ao = class e extends no {
  static cache = new WeakMap();
  kind = `request`;
  resolver;
  resolverGenerator;
  options;
  scheduledCleanups;
  pendingResolutions;
  disposalCount;
  runningCleanups;
  info;
  isUsed;
  constructor(e) {
    (super(),
      (this.resolver = e.resolver),
      (this.options = e.options),
      (this.scheduledCleanups = new Map()),
      (this.pendingResolutions = new Map()),
      (this.runningCleanups = new Set()),
      (this.disposalCount = 0));
    let t = ao(Error());
    ((this.info = { ...e.info, callFrame: t }), (this.isUsed = !1));
  }
  reset() {
    this.closeGenerator();
  }
  restore() {
    this.options?.once && (this.reset(), (this.isUsed = !1));
  }
  dispose() {
    (this.disposalCount++, this.closeGenerator());
    let e = Array.from(this.runningCleanups);
    for (let t of this.scheduledCleanups.keys()) {
      let n = this.pendingResolutions.get(t);
      n && e.push(n);
    }
    if (e.length > 0) return Promise.allSettled(e).then(() => {});
  }
  async parse(e) {
    return {};
  }
  async test(e) {
    let t = await this.parse({ request: e.request, resolutionContext: e.resolutionContext });
    return this.predicate({
      request: e.request,
      parsedResult: t,
      resolutionContext: e.resolutionContext,
    });
  }
  extendResolverArgs(e) {
    return {};
  }
  cloneRequestOrGetFromCache(t) {
    let n = e.cache.get(t);
    if (n !== void 0) return n;
    let r = t.clone();
    return (e.cache.set(t, r), r);
  }
  async run(e) {
    if (this.isUsed && this.options?.once) return null;
    let t = this.cloneRequestOrGetFromCache(e.request),
      n = await this.parse({ request: e.request, resolutionContext: e.resolutionContext });
    if (
      !(await this.predicate({
        request: e.request,
        parsedResult: n,
        resolutionContext: e.resolutionContext,
      })) ||
      (this.isUsed && this.options?.once)
    )
      return null;
    this.isUsed = !0;
    let r = this.wrapResolver(this.resolver),
      i = this.extendResolverArgs({ request: e.request, parsedResult: n }),
      a = new AbortController(),
      o = Promise.withResolvers(),
      s,
      c,
      l = () => (
        (c ??=
          (e.request.signal.aborted ||
            e.request.signal.addEventListener(
              `abort`,
              () => {
                ((s = this.runScheduledCleanups(e.requestId)), s.then(() => o.resolve()));
              },
              { once: !0, signal: a.signal },
            ),
          (t) => {
            (this.scheduleCleanup(e.requestId, t),
              e.request.signal.aborted && this.runScheduledCleanups(e.requestId));
          })),
        c
      ),
      u = r({
        ...i,
        get finalize() {
          return l();
        },
        requestId: e.requestId,
        request: e.request,
      })
        .catch((e) => {
          if (e instanceof Response) return e;
          throw e;
        })
        .finally(() => {
          (a.abort(), this.pendingResolutions.delete(e.requestId));
        });
    (u
      .catch(() => {})
      .then(() => s)
      .then(() => o.resolve()),
      this.pendingResolutions.set(e.requestId, o.promise));
    let d = await u;
    return (
      d && jo(d),
      this.createExecutionResult({
        request: t,
        requestId: e.requestId,
        response: d,
        parsedResult: n,
      })
    );
  }
  wrapResolver(e) {
    return async (t) => {
      let n = this.resolverGenerator,
        r = !1;
      if (!n) {
        let { disposalCount: i } = this,
          a;
        try {
          a = await e(t);
        } catch (e) {
          throw (await this.runScheduledCleanups(t.requestId), e);
        }
        if (!Oo(a))
          return this.complete({ request: t.request, requestId: t.requestId, response: a });
        let o = {
            iterator: Symbol.iterator in a ? a[Symbol.iterator]() : a[Symbol.asyncIterator](),
            requestId: t.requestId,
            steps: new Set(),
          },
          s = this.resolverGenerator;
        o.iterator === s?.iterator
          ? ((n = s), this.runScheduledCleanups(t.requestId))
          : i === this.disposalCount
            ? s
              ? ((n = s), this.returnGenerator(o))
              : ((n = o), (this.resolverGenerator = n))
            : ((n = o), (r = !0));
      }
      this.isUsed = !1;
      let i = (async () => {
        let { done: e, value: t } = await n.iterator.next();
        return { done: e, nextResponse: await t };
      })();
      n.steps.add(i);
      let { done: a, nextResponse: o } = await i.finally(async () => {
        (n.steps.delete(i), r && (await this.returnGenerator(n)));
      });
      if ((o && (n.result = o.clone()), a)) {
        let e = n.result?.clone();
        return n === this.resolverGenerator
          ? ((this.isUsed = !0),
            this.complete({ request: t.request, requestId: n.requestId, response: e }))
          : e;
      }
      return o;
    };
  }
  createExecutionResult(e) {
    return {
      handler: this,
      request: e.request,
      requestId: e.requestId,
      response: e.response,
      parsedResult: e.parsedResult,
    };
  }
  closeGenerator() {
    let e = this.resolverGenerator;
    if (((this.resolverGenerator = void 0), e)) return this.returnGenerator(e);
  }
  returnGenerator(e) {
    return this.exhaustCleanups([
      async () => {
        await e.iterator.return?.();
      },
      async () => {
        (await Promise.allSettled(e.steps), await this.runScheduledCleanups(e.requestId));
      },
    ]);
  }
  scheduleCleanup(e, t) {
    let n = this.scheduledCleanups.get(e) || [];
    (n.unshift(t), this.scheduledCleanups.set(e, n));
  }
  exhaustCleanups(e) {
    let t = (async () => {
      let t = [];
      for (let n of e)
        try {
          await n();
        } catch (e) {
          e instanceof Error && t.push(e);
        }
      t.length > 0 &&
        F.error(
          `Failed to execute cleanup for request handler "%s"`,
          this.info.header,
          AggregateError(t, `Failed to execute cleanup for request handler "${this.info.header}"`),
        );
    })();
    return (
      this.runningCleanups.add(t),
      t.finally(() => {
        this.runningCleanups.delete(t);
      })
    );
  }
  takeScheduledCleanups(e) {
    let t = this.scheduledCleanups.get(e);
    if (t && t.length !== 0) return (this.scheduledCleanups.delete(e), t);
  }
  async runScheduledCleanups(e) {
    let t = this.takeScheduledCleanups(e);
    t && (await this.exhaustCleanups(t));
  }
  async complete(e) {
    let t = this.takeScheduledCleanups(e.requestId);
    if (!t) return e.response;
    let n = e.response ? ko(e.response) : null;
    if (!n) return (await this.exhaustCleanups(t), e.response);
    let r = new AbortController(),
      i = () => {
        r.signal.aborted || (r.abort(), this.exhaustCleanups(t));
      };
    return (
      n.settled.then(i),
      e.request.signal.aborted
        ? i()
        : e.request.signal.addEventListener(`abort`, i, { once: !0, signal: r.signal }),
      n.response
    );
  }
};
function jo(e) {
  if (!(kt() || typeof document > `u`)) for (let t of go(e)) document.cookie = t;
}
function Mo(e) {
  return typeof e == `object` && !!e && !Array.isArray(e);
}
var No = Symbol.for(`kDefaultContentType`),
  Po = Symbol(`bodyType`),
  Fo = class e extends Mn {
    [Po] = null;
    constructor(e, t) {
      let n = mo(t);
      (super(e, n), ho(this, n));
    }
    static error() {
      return super.error();
    }
    static text(t, n) {
      let r = mo(n),
        i = r.headers.has(`Content-Type`);
      (i || r.headers.set(`Content-Type`, `text/plain`),
        r.headers.has(`Content-Length`) ||
          r.headers.set(`Content-Length`, t ? new Blob([t]).size.toString() : `0`));
      let a = new e(t, r);
      return (i || Object.defineProperty(a, No, { value: !0, enumerable: !1 }), a);
    }
    static json(t, n) {
      let r = mo(n),
        i = r.headers.has(`Content-Type`);
      i || r.headers.set(`Content-Type`, `application/json`);
      let a = JSON.stringify(t);
      r.headers.has(`Content-Length`) ||
        r.headers.set(`Content-Length`, a ? new Blob([a]).size.toString() : `0`);
      let o = new e(a, r);
      return (i || Object.defineProperty(o, No, { value: !0, enumerable: !1 }), o);
    }
    static xml(t, n) {
      let r = mo(n),
        i = r.headers.has(`Content-Type`);
      i || r.headers.set(`Content-Type`, `text/xml`);
      let a = new e(t, r);
      return (i || Object.defineProperty(a, No, { value: !0, enumerable: !1 }), a);
    }
    static html(t, n) {
      let r = mo(n),
        i = r.headers.has(`Content-Type`);
      i || r.headers.set(`Content-Type`, `text/html`);
      let a = new e(t, r);
      return (i || Object.defineProperty(a, No, { value: !0, enumerable: !1 }), a);
    }
    static arrayBuffer(t, n) {
      let r = mo(n),
        i = r.headers.has(`Content-Type`);
      (i || r.headers.set(`Content-Type`, `application/octet-stream`),
        t &&
          !r.headers.has(`Content-Length`) &&
          r.headers.set(`Content-Length`, t.byteLength.toString()));
      let a = new e(t, r);
      return (i || Object.defineProperty(a, No, { value: !0, enumerable: !1 }), a);
    }
    static formData(t, n) {
      return new e(t, mo(n));
    }
  },
  Io = new (class {
    #e = new Map();
    applyPatch(e, t, n) {
      let r = this.#e.get(e);
      N(!r?.has(t), `Failed to replace a global value at "${String(t)}": already replaced.`);
      let i = Lo(e, t);
      if (i === void 0)
        return (
          console.warn(`Failed to replace a global value at "${String(t)}": not a global value.`),
          () => {}
        );
      if (i.descriptor.configurable)
        Object.defineProperty(e, t, { value: n(e[t]), enumerable: !0, configurable: !0 });
      else if (i.descriptor.writable) e[t] = n(e[t]);
      else
        throw Error(`Failed to patch a non-configurable non-writable property "${t.toString()}"`);
      let a = () => {
        let n = this.#e.get(e);
        n?.has(t) &&
          (i.owner === e
            ? Object.defineProperty(i.owner, t, i.descriptor)
            : Reflect.deleteProperty(e, t),
          n.delete(t),
          n.size === 0 && this.#e.delete(e));
      };
      return (r ? r.set(t, a) : this.#e.set(e, new Map([[t, a]])), a);
    }
    restoreAllPatches() {
      let e = [];
      for (let [, t] of this.#e)
        for (let [, n] of t)
          try {
            n();
          } catch (t) {
            if (t instanceof Error) e.push(t);
            else throw t;
          }
      if (e.length > 0) throw AggregateError(e, `FOO!`);
    }
  })();
function Lo(e, t) {
  let n = e,
    r;
  for (; n;) {
    if (((r = Object.getOwnPropertyDescriptor(n, t)), r)) return { owner: n, descriptor: r };
    n = Object.getPrototypeOf(n);
  }
}
function Ro(e) {
  let t = Lo(globalThis, e);
  if (t === void 0) return !1;
  let { descriptor: n } = t;
  return (typeof n.get == `function` && n.get() === void 0) || (n.get === void 0 && n.value == null)
    ? !1
    : n.set === void 0 && !n.configurable
      ? (console.error(
          `[MSW] Failed to apply interceptor: the global \`${e}\` property is non-configurable. This is likely an issue with your environment. If you are using a framework, please open an issue about this in their repository.`,
        ),
        !1)
      : !0;
}
var zo = class extends Bt {
  constructor(e) {
    (super(`connection`, { data: e }),
      (this.client = e.client),
      (this.server = e.server),
      (this.info = e.info));
  }
};
function Bo(e, t) {
  return (
    Object.defineProperties(t, {
      target: { value: e, enumerable: !0, writable: !0 },
      currentTarget: { value: e, enumerable: !0, writable: !0 },
    }),
    t
  );
}
var Vo = Symbol(`kCancelable`),
  Ho = Symbol(`kDefaultPrevented`),
  Uo = class extends MessageEvent {
    constructor(e, t) {
      (super(e, t), (this[Vo] = !!t.cancelable), (this[Ho] = !1));
    }
    get cancelable() {
      return this[Vo];
    }
    set cancelable(e) {
      this[Vo] = e;
    }
    get defaultPrevented() {
      return this[Ho];
    }
    set defaultPrevented(e) {
      this[Ho] = e;
    }
    preventDefault() {
      this.cancelable && !this[Ho] && (this[Ho] = !0);
    }
  },
  Wo = class extends Event {
    constructor(e, t = {}) {
      (super(e, t),
        (this.code = t.code === void 0 ? 0 : t.code),
        (this.reason = t.reason === void 0 ? `` : t.reason),
        (this.wasClean = t.wasClean !== void 0 && t.wasClean));
    }
  },
  Go = class extends Wo {
    constructor(e, t = {}) {
      (super(e, t), (this[Vo] = !!t.cancelable), (this[Ho] = !1));
    }
    get cancelable() {
      return this[Vo];
    }
    set cancelable(e) {
      this[Vo] = e;
    }
    get defaultPrevented() {
      return this[Ho];
    }
    set defaultPrevented(e) {
      this[Ho] = e;
    }
    preventDefault() {
      this.cancelable && !this[Ho] && (this[Ho] = !0);
    }
  },
  Ko = Symbol(`kExtensionContext`);
function qo(e) {
  if (typeof e == `string` || e instanceof ArrayBuffer || e instanceof Blob) return e;
  if (ArrayBuffer.isView(e) && e.buffer instanceof ArrayBuffer)
    return new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  throw TypeError(
    `Failed to send a message of type "${typeof e}": a connection without an extension can only send strings, Blob, ArrayBuffer, or ArrayBufferView`,
  );
}
function* Jo(e) {
  if (e !== void 0) {
    if (Yo(e)) {
      let t = yield* { [Symbol.iterator]: () => e };
      t !== void 0 && (yield t);
    } else yield e;
  }
}
function Yo(e) {
  return typeof e == `object` && !!e && typeof Reflect.get(e, `next`) == `function`;
}
var Xo = Symbol(`kEmitter`),
  Zo = Symbol(`kBoundListener`),
  Qo = class {
    constructor(e, t) {
      ((this.socket = e),
        (this.transport = t),
        (this.id = gn()),
        (this.url = new URL(e.url)),
        (this[Xo] = new EventTarget()),
        this.socket.addEventListener(
          `open`,
          () => {
            this[Xo].dispatchEvent(Bo(this.socket, new Event(`open`)));
          },
          { once: !0 },
        ),
        this.transport.addEventListener(`outgoing`, (e) => {
          let t = this.extension ? Jo(this.extension.decode(e.data, this.#e())) : [e.data],
            n = !1;
          for (let r of t) {
            let t = Bo(
              this.socket,
              new Uo(`message`, { data: r, origin: e.origin, cancelable: !0 }),
            );
            (this[Xo].dispatchEvent(t), (n ||= t.defaultPrevented));
          }
          n && e.preventDefault();
        }),
        this.transport.addEventListener(`close`, (e) => {
          this[Xo].dispatchEvent(Bo(this.socket, new Wo(`close`, e)));
        }));
    }
    addEventListener(e, t, n) {
      if (!Reflect.has(t, Zo)) {
        let e = t.bind(this.socket);
        Object.defineProperty(t, Zo, { value: e, enumerable: !1, configurable: !1 });
      }
      this[Xo].addEventListener(e, Reflect.get(t, Zo), n);
    }
    removeEventListener(e, t, n) {
      this[Xo].removeEventListener(e, Reflect.get(t, Zo), n);
    }
    send(e) {
      if (!this.extension) this.transport.send(qo(e));
      else for (let t of Jo(this.extension.encode(e, this.#e()))) this.transport.send(t);
    }
    #e() {
      let e = this[Ko];
      if (!e)
        throw Error(
          `Failed to apply the extension to the client connection "${this.url.href}": the connection context is missing`,
        );
      return { ...e, connection: this };
    }
    close(e, t) {
      this.transport.close(e, t);
    }
  },
  $o = `InvalidAccessError: close code out of user configurable range`,
  es = Symbol(`kPassthroughPromise`),
  ts = Symbol(`kOnSend`),
  ns = Symbol(`kClose`),
  rs = class extends EventTarget {
    static {
      this.CONNECTING = 0;
    }
    static {
      this.OPEN = 1;
    }
    static {
      this.CLOSING = 2;
    }
    static {
      this.CLOSED = 3;
    }
    constructor(e, t) {
      (super(),
        (this.CONNECTING = 0),
        (this.OPEN = 1),
        (this.CLOSING = 2),
        (this.CLOSED = 3),
        (this._onopen = null),
        (this._onmessage = null),
        (this._onerror = null),
        (this._onclose = null),
        (this.url = Ln(e)),
        (this.protocol = ``),
        (this.extensions = ``),
        (this.binaryType = `blob`),
        (this.readyState = this.CONNECTING),
        (this.bufferedAmount = 0),
        (this[es] = Promise.withResolvers()),
        queueMicrotask(async () => {
          (await this[es].promise) ||
            ((this.protocol =
              typeof t == `string` ? t : Array.isArray(t) && t.length > 0 ? t[0] : ``),
            this.readyState === this.CONNECTING &&
              ((this.readyState = this.OPEN), this.dispatchEvent(Bo(this, new Event(`open`)))));
        }));
    }
    set onopen(e) {
      (this.removeEventListener(`open`, this._onopen),
        (this._onopen = e),
        e !== null && this.addEventListener(`open`, e));
    }
    get onopen() {
      return this._onopen;
    }
    set onmessage(e) {
      (this.removeEventListener(`message`, this._onmessage),
        (this._onmessage = e),
        e !== null && this.addEventListener(`message`, e));
    }
    get onmessage() {
      return this._onmessage;
    }
    set onerror(e) {
      (this.removeEventListener(`error`, this._onerror),
        (this._onerror = e),
        e !== null && this.addEventListener(`error`, e));
    }
    get onerror() {
      return this._onerror;
    }
    set onclose(e) {
      (this.removeEventListener(`close`, this._onclose),
        (this._onclose = e),
        e !== null && this.addEventListener(`close`, e));
    }
    get onclose() {
      return this._onclose;
    }
    send(e) {
      if (this.readyState === this.CONNECTING)
        throw (this.close(), new DOMException(`InvalidStateError`));
      this.readyState !== this.CLOSING &&
        this.readyState !== this.CLOSED &&
        ((this.bufferedAmount += is(e)),
        queueMicrotask(() => {
          ((this.bufferedAmount = 0), this[ts]?.(e));
        }));
    }
    close(e = 1e3, t) {
      (N(e, $o), N(e === 1e3 || (e >= 3e3 && e <= 4999), $o), this[ns](e, t));
    }
    [ns](e = 1e3, t, n = !0) {
      this.readyState !== this.CLOSING &&
        this.readyState !== this.CLOSED &&
        ((this.readyState = this.CLOSING),
        queueMicrotask(() => {
          ((this.readyState = this.CLOSED),
            this.dispatchEvent(Bo(this, new Wo(`close`, { code: e, reason: t, wasClean: n }))),
            (this._onopen = null),
            (this._onmessage = null),
            (this._onerror = null),
            (this._onclose = null));
        }));
    }
    addEventListener(e, t, n) {
      return super.addEventListener(e, t, n);
    }
    removeEventListener(e, t, n) {
      return super.removeEventListener(e, t, n);
    }
  };
function is(e) {
  return typeof e == `string` ? e.length : e instanceof Blob ? e.size : e.byteLength;
}
var as = Symbol(`kEmitter`),
  os = Symbol(`kBoundListener`),
  ss = Symbol(`kSend`),
  cs = class {
    constructor(e, t, n) {
      ((this.client = e),
        (this.transport = t),
        (this.createConnection = n),
        (this[as] = new EventTarget()),
        (this.mockCloseController = new AbortController()),
        (this.realCloseController = new AbortController()),
        this.transport.addEventListener(`outgoing`, (e) => {
          this.realWebSocket !== void 0 &&
            queueMicrotask(() => {
              e.defaultPrevented || this[ss](e.data);
            });
        }),
        this.transport.addEventListener(`incoming`, this.handleIncomingMessage.bind(this)));
    }
    get socket() {
      return (
        N(
          this.realWebSocket,
          'Cannot access "socket" on the original WebSocket server object: the connection is not open. Did you forget to call `server.connect()`?',
        ),
        this.realWebSocket
      );
    }
    get readyState() {
      return this.realWebSocket?.readyState ?? WebSocket.CLOSED;
    }
    connect() {
      N(
        !this.realWebSocket || this.realWebSocket.readyState !== WebSocket.OPEN,
        `Failed to call "connect()" on the original WebSocket instance: the connection already open`,
      );
      let e = this.createConnection();
      ((e.binaryType = this.client.binaryType),
        e.addEventListener(
          `open`,
          (e) => {
            this[as].dispatchEvent(Bo(this.realWebSocket, new Event(`open`, e)));
          },
          { once: !0 },
        ),
        e.addEventListener(`message`, (e) => {
          this.transport.dispatchEvent(
            Bo(
              this.realWebSocket,
              new MessageEvent(`incoming`, { data: e.data, origin: e.origin }),
            ),
          );
        }),
        this.client.addEventListener(
          `close`,
          (e) => {
            this.handleMockClose(e);
          },
          { signal: this.mockCloseController.signal },
        ),
        e.addEventListener(
          `close`,
          (e) => {
            this.handleRealClose(e);
          },
          { signal: this.realCloseController.signal },
        ),
        e.addEventListener(`error`, () => {
          let t = Bo(e, new Event(`error`, { cancelable: !0 }));
          (this[as].dispatchEvent(t),
            t.defaultPrevented || this.client.dispatchEvent(Bo(this.client, new Event(`error`))));
        }),
        (this.realWebSocket = e));
    }
    addEventListener(e, t, n) {
      if (!Reflect.has(t, os)) {
        let e = t.bind(this.client);
        Object.defineProperty(t, os, { value: e, enumerable: !1 });
      }
      this[as].addEventListener(e, Reflect.get(t, os), n);
    }
    removeEventListener(e, t, n) {
      this[as].removeEventListener(e, Reflect.get(t, os), n);
    }
    send(e) {
      if ((this.assertConnected(), !this.extension)) this[ss](qo(e));
      else for (let t of Jo(this.extension.encode(e, this.#e()))) this[ss](t);
    }
    #e() {
      let e = this[Ko];
      if (!e)
        throw Error(
          `Failed to apply the extension to the server connection "${this.client.url}": the connection context is missing`,
        );
      return { ...e, connection: this };
    }
    assertConnected() {
      return (
        N(
          this.realWebSocket,
          `Failed to call "server.send()" for "%s": the connection is not open. Did you forget to call "server.connect()"?`,
          this.client.url,
        ),
        this.realWebSocket
      );
    }
    [ss](e) {
      let t = this.assertConnected();
      t.readyState !== WebSocket.CLOSING &&
        t.readyState !== WebSocket.CLOSED &&
        (t.readyState === WebSocket.CONNECTING
          ? t.addEventListener(
              `open`,
              () => {
                t.send(e);
              },
              { once: !0 },
            )
          : t.send(e));
    }
    close() {
      let { realWebSocket: e } = this;
      (N(
        e,
        `Failed to close server connection for "%s": the connection is not open. Did you forget to call "server.connect()"?`,
        this.client.url,
      ),
        this.realCloseController.abort(),
        e.readyState !== WebSocket.CLOSING &&
          e.readyState !== WebSocket.CLOSED &&
          (e.close(),
          queueMicrotask(() => {
            this[as].dispatchEvent(
              Bo(this.realWebSocket, new Go(`close`, { code: 1e3, cancelable: !0 })),
            );
          })));
    }
    handleIncomingMessage(e) {
      let t = this.extension ? Jo(this.extension.decode(e.data, this.#e())) : [e.data],
        n = !1;
      for (let r of t) {
        let t = Bo(e.target, new Uo(`message`, { data: r, origin: e.origin, cancelable: !0 }));
        (this[as].dispatchEvent(t), (n ||= t.defaultPrevented));
      }
      n ||
        this.client.dispatchEvent(
          Bo(this.client, new MessageEvent(`message`, { data: e.data, origin: e.origin })),
        );
    }
    handleMockClose(e) {
      this.realWebSocket && this.realWebSocket.close();
    }
    handleRealClose(e) {
      this.mockCloseController.abort();
      let t = Bo(
        this.realWebSocket,
        new Go(`close`, { code: e.code, reason: e.reason, wasClean: e.wasClean, cancelable: !0 }),
      );
      (this[as].dispatchEvent(t), t.defaultPrevented || this.client[ns](e.code, e.reason));
    }
  },
  ls = class extends EventTarget {
    constructor(e) {
      (super(),
        (this.socket = e),
        this.socket.addEventListener(`close`, (e) => {
          this.dispatchEvent(Bo(this.socket, new Wo(`close`, e)));
        }),
        (this.socket[ts] = (e) => {
          this.dispatchEvent(
            Bo(
              this.socket,
              new Uo(`outgoing`, { data: e, origin: this.socket.url, cancelable: !0 }),
            ),
          );
        }));
    }
    addEventListener(e, t, n) {
      return super.addEventListener(e, t, n);
    }
    dispatchEvent(e) {
      return super.dispatchEvent(e);
    }
    send(e) {
      queueMicrotask(() => {
        if (
          this.socket.readyState === this.socket.CLOSING ||
          this.socket.readyState === this.socket.CLOSED
        )
          return;
        let t = () => {
          this.socket.dispatchEvent(
            Bo(this.socket, new MessageEvent(`message`, { data: e, origin: this.socket.url })),
          );
        };
        this.socket.readyState === this.socket.CONNECTING
          ? this.socket.addEventListener(
              `open`,
              () => {
                t();
              },
              { once: !0 },
            )
          : t();
      });
    }
    close(e, t) {
      this.socket[ns](e, t);
    }
  };
function us(e) {
  let t = globalThis.__MSW_INTERNAL_CONNECTION_CONTEXT;
  return t ? t.run(e) : e();
}
var ds = pn(`websocket`),
  fs = class extends hn {
    static {
      this.symbol = Symbol.for(`websocket-interceptor`);
    }
    constructor(e = {}) {
      (super(), (this.extensions = e.extensions ?? []));
    }
    predicate() {
      return Ro(`WebSocket`);
    }
    setup() {
      ds.verbose(`setup`);
      let e = new Proxy(globalThis.WebSocket, {
        construct: (e, t, n) => {
          let [r, i] = t;
          ds.info(`connection intercepted %o`, { url: r.toString(), protocols: i });
          let a = () => us(() => Reflect.construct(e, t, n)),
            o = new rs(r, i),
            s = new ls(o);
          return (
            queueMicrotask(async () => {
              try {
                let e = new cs(o, s, a),
                  t = () => e.realWebSocket == null;
                (o.addEventListener(
                  `open`,
                  () => {
                    if (t()) for (let e of Jo(n.extension?.connect?.(r))) s.send(e);
                  },
                  { once: !0 },
                ),
                  s.addEventListener(`outgoing`, (e) => {
                    if (t()) for (let t of Jo(n.extension?.receive?.(e.data, r))) s.send(t);
                  }));
                let n = new Qo(o, s),
                  r = { client: n, server: e, info: { protocols: i } };
                ((n[Ko] = r), (e[Ko] = r));
                let c = this.extensions.find((e) => e.match?.(r) ?? !0);
                c?.apply(r);
                let l = this.emitter.listenerCount(`connection`) > 0,
                  u = [c?.extend?.(r)];
                (await this.emitter.emitAsPromise(
                  Object.assign(new zo({ client: n, server: e, info: r.info }), ...u),
                ),
                  l
                    ? o[es].resolve(!1)
                    : (o[es].resolve(!0),
                      e.connect(),
                      e.addEventListener(`open`, () => {
                        (o.dispatchEvent(Bo(o, new Event(`open`))),
                          e.realWebSocket && (o.protocol = e.realWebSocket.protocol));
                      })));
              } catch (e) {
                e instanceof Error &&
                  (o.dispatchEvent(new Event(`error`)),
                  o.readyState !== WebSocket.CLOSING &&
                    o.readyState !== WebSocket.CLOSED &&
                    o[ns](1011, e.message, !1),
                  console.error(e));
              }
            }),
            o
          );
        },
      });
      (ds.verbose(`patching global WebSocket...`),
        this.subscriptions.push(Io.applyPatch(globalThis, `WebSocket`, () => e)),
        ds.verbose(`global WebSocket patched: %s`, globalThis.WebSocket.name));
    }
  },
  ps = Symbol(`kConnect`),
  ms = Symbol(`kAutoConnect`),
  hs = Symbol(`kSiblingHandlers`),
  gs = Symbol(`kIsSiblingHandler`);
function _s(e) {
  return Reflect.get(e, hs) || [];
}
function vs(e) {
  return Reflect.get(e, gs) === !0;
}
var ys = async ({ request: e, requestId: t, handlers: n, resolutionContext: r }) => {
  let i = null,
    a = null;
  for (let o of n)
    if (
      ((a = await o.run({ request: e, requestId: t, resolutionContext: r })),
      a !== null && (i = o),
      a?.response)
    )
      break;
  return i ? { handler: i, parsedResult: a?.parsedResult, response: a?.response } : null;
};
function bs(e) {
  return e.status === 302 && e.headers.get(`x-msw-intention`) === `passthrough`;
}
function xs(e) {
  let t = new URL(e.url);
  return t.protocol === `file:` ||
    /(fonts\.googleapis\.com)/.test(t.hostname) ||
    /node_modules/.test(t.pathname) ||
    t.pathname.includes(`@vite`)
    ? !0
    : /\.(s?css|less|m?jsx?|m?tsx?|html|ttf|otf|woff|woff2|eot|gif|jpe?g|png|avif|webp|ico|svg|mp4|webm|ogg|mov|mp3|wav|ogg|flac|aac|pdf|txt|csv|json|xml|md|zip|tar|gz|rar|7z)$/i.test(
        t.pathname,
      );
}
async function Ss(e) {
  try {
    return [
      null,
      await e().catch((e) => {
        throw e;
      }),
    ];
  } catch (e) {
    return [e, null];
  }
}
var Cs = class extends Bt {
    frame;
    constructor(e, t) {
      (super(e, {}), (this.frame = t));
    }
  },
  ws = class {
    emitter;
    constructor() {
      this.emitter = new Vt();
    }
    async queue(e) {
      await this.emitter.emitAsPromise(new Cs(`frame`, e));
    }
    on(e, t, n) {
      this.emitter.on(e, t, n);
    }
    disable() {
      this.emitter.removeAllListeners();
    }
  };
function Ts(e, t, n) {
  (e[t] ||= []).push(n);
}
function Es(e, t, n) {
  let r = e[t];
  e[t] = r ? [...n, ...r.filter((e) => !n.includes(e))] : n;
}
function Ds(e) {
  let t = {},
    n = new Set(),
    r = (e) => {
      if (!n.has(e)) {
        (n.add(e), Ts(t, e.kind, e));
        for (let t of _s(e)) r(t);
      }
    };
  for (let t of e) r(t);
  return t;
}
var Os = class {
    getInitialState(e) {
      N(
        this.#e(e),
        F.formatMessage(
          `Failed to apply given request handlers: invalid input. Did you forget to spread the request handlers Array?`,
        ),
      );
      let t = Ds(e);
      return { initialHandlers: t, handlers: { ...t } };
    }
    currentHandlers() {
      return Object.values(this.getState().handlers)
        .flat()
        .filter((e) => e != null);
    }
    ownHandlers() {
      return new Set(this.currentHandlers());
    }
    listHandlers() {
      return this.currentHandlers().filter((e) => !vs(e));
    }
    getHandlersByKind(e) {
      return this.getState().handlers[e] || [];
    }
    use(e) {
      if (
        (N(
          this.#e(e),
          F.formatMessage(
            `[MSW] Failed to call "use()" with the given request handlers: invalid input. Did you forget to spread the array of request handlers?`,
          ),
        ),
        e.length === 0)
      )
        return;
      let { handlers: t } = this.getState(),
        n = Ds(e);
      (n.request && Es(t, `request`, n.request),
        n.websocket && Es(t, `websocket`, n.websocket),
        this.setState({ handlers: t }));
    }
    reset(e) {
      N(
        e.length > 0 ? this.#e(e) : !0,
        F.formatMessage(
          `Failed to replace initial handlers during reset: invalid handlers. Did you forget to spread the handlers array?`,
        ),
      );
      let { initialHandlers: t } = this.getState(),
        n = e.length > 0 ? Ds(e) : t,
        r = this.ownHandlers(),
        i = new Set(Object.values(n).flat().filter(Boolean));
      for (let e of r.intersection(i)) e.reset();
      for (let e of r.difference(i))
        try {
          let t = e.dispose();
          t instanceof Promise &&
            t.catch((t) => {
              this.#t(e, t);
            });
        } catch (t) {
          this.#t(e, t);
        }
      e.length === 0
        ? this.setState({ handlers: { ...t } })
        : this.setState({ initialHandlers: n, handlers: { ...n } });
    }
    restore() {
      for (let e of this.currentHandlers()) e.restore();
    }
    dispose() {
      let e = [];
      for (let t of this.currentHandlers()) {
        let n = t.dispose();
        n instanceof Promise && e.push(n);
      }
      if (e.length > 0) return Promise.all(e).then(() => {});
    }
    #e(e) {
      return e.every((e) => !Array.isArray(e));
    }
    #t(e, t) {
      F.error(
        `Failed to dispose of "%s" handler removed during reset. Please see the original error below.
%s`,
        e.kind,
        t,
      );
    }
  },
  ks = class extends Os {
    #e;
    #t;
    constructor(e) {
      super();
      let t = this.getInitialState(e);
      ((this.#t = t.initialHandlers), (this.#e = t.handlers));
    }
    getState() {
      return { initialHandlers: this.#t, handlers: this.#e };
    }
    setState(e) {
      (e.initialHandlers && (this.#t = e.initialHandlers), e.handlers && (this.#e = e.handlers));
    }
  };
function As(e) {
  let t = [...e];
  return (Object.freeze(t), t);
}
var js = class {
  subscriptions = [];
  dispose() {
    let e,
      t = [];
    for (; (e = this.subscriptions.shift());)
      try {
        e();
      } catch (e) {
        e instanceof Error && t.push(e);
      }
    t.length > 0 &&
      console.error(
        AggregateError(
          t,
          F.formatMessage(
            `Failed to dispose of some side effects. This is likely an issue with MSW, please report it on GitHub: https://github.com/mswjs/msw/issues`,
          ),
        ),
      );
  }
};
function Ms(e) {
  let t = [];
  for (let n of e) n instanceof Promise && t.push(n);
  if (t.length > 0) return Promise.all(t).then(() => {});
}
function Ns(e) {
  let t = 0,
    n = new Vt(),
    r = new js(),
    i = (e) => (e instanceof Os ? e : new ks(e || [])),
    a = { ...e },
    o = i(a.handlers);
  return {
    get readyState() {
      return t;
    },
    events: n,
    configure(e) {
      (N(
        t === 0,
        `Failed to call "configure()" on the network: cannot configure an already enabled network.`,
      ),
        e.handlers && !Object.is(e.handlers, a.handlers) && (o = i(e.handlers)),
        (a = { ...a, ...e }));
    },
    enable() {
      (N(t === 0, `Failed to call "enable" on the network: already enabled`), (t = 1));
      let e = { active: !0 };
      return (
        r.subscriptions.push(() => {
          e.active = !1;
        }),
        Ms(
          a.sources.map(
            (t) => (
              ws.prototype.disable.call(t),
              t.on(`frame`, async ({ frame: t }) => {
                t.events.on(`*`, (t) => {
                  e.active && n.emit(t);
                });
                let r = t.getHandlers(o);
                await t.resolve(r, a.onUnhandledFrame || `warn`, a.context);
              }),
              t.enable(a.context)
            ),
          ),
        )
      );
    },
    disable() {
      (N(t === 1, `Failed to call "disable" on the network: already disabled`), (t = 0));
      let e = o.dispose();
      r.dispose();
      let n = Ms(a.sources.map((e) => e.disable()));
      return e instanceof Promise ? Promise.all([e, n]).then(() => {}) : n;
    },
    use(...e) {
      o.use(e);
    },
    resetHandlers(...e) {
      o.reset(e);
    },
    restoreHandlers() {
      o.restore();
    },
    listHandlers() {
      return As(o.listHandlers());
    },
  };
}
var Ps = class {
  protocol;
  data;
  events;
  constructor(e, t) {
    ((this.protocol = e), (this.data = t), (this.events = new Vt()));
  }
};
async function Fs(e, t) {
  if (Do !== null) for (let n of go(t)) await Do.setCookie(n, e.url);
}
function Is(e) {
  return !!e.headers.get(`accept`)?.includes(`msw/passthrough`);
}
function Ls(e) {
  let t = e.headers.get(`accept`);
  if (t) {
    let n = t.replace(/(,\s+)?msw\/passthrough/, ``);
    n ? e.headers.set(`accept`, n) : e.headers.delete(`accept`);
  }
}
async function Rs(e, t) {
  let n = async (t) => {
      if (t === `bypass`) return;
      let n = await e.getUnhandledMessage();
      switch (t) {
        case `warn`:
          return F.warn(`Warning: %s`, n);
        case `error`:
          return F.error(`Error: %s`, n);
      }
    },
    r = async (e) => {
      if (
        (N.as(
          uo,
          e === `bypass` || e === `warn` || e === `error`,
          F.formatMessage(
            `Failed to react to an unhandled network frame: unknown strategy "%s". Please provide one of the supported strategies ("bypass", "warn", "error") or a custom callback function as the value of the "onUnhandledFrame" option.`,
            e,
          ),
        ),
        e !== `bypass` && (await n(e), e === `error`))
      )
        return Promise.reject(
          new uo(
            F.formatMessage(
              `Cannot bypass a request when using the "error" strategy for the "onUnhandledFrame" option.`,
            ),
          ),
        );
    };
  if (typeof t == `function`)
    return t({ frame: e, defaults: { warn: n.bind(null, `warn`), error: n.bind(null, `error`) } });
  if (!(e instanceof Us && xs(e.data.request))) return r(t);
}
var zs = class extends Bt {
    requestId;
    request;
    constructor(e, t) {
      (super(e, {}), (this.requestId = t.requestId), (this.request = t.request));
    }
  },
  Bs = class extends Bt {
    requestId;
    request;
    handler;
    constructor(e, t) {
      (super(e, {}),
        (this.requestId = t.requestId),
        (this.request = t.request),
        (this.handler = t.handler));
    }
  },
  Vs = class extends Bt {
    requestId;
    request;
    response;
    constructor(e, t) {
      (super(e, {}),
        (this.requestId = t.requestId),
        (this.request = t.request),
        (this.response = t.response));
    }
  },
  Hs = class extends Bt {
    error;
    requestId;
    request;
    constructor(e, t) {
      (super(e, {}),
        (this.error = t.error),
        (this.requestId = t.requestId),
        (this.request = t.request));
    }
  },
  Us = class extends Ps {
    constructor(e) {
      let t = e.id || gn();
      super(`http`, { id: t, request: e.request });
    }
    getHandlers(e) {
      return e.getHandlersByKind(`request`);
    }
    async getUnhandledMessage() {
      let { request: e } = this.data,
        t = new URL(e.url),
        n = wo(t) + t.search,
        r = e.body == null ? null : await e.clone().text();
      return `intercepted a request without a matching request handler:\n\n  \u2022 ${e.method} ${n}\n\n${r ? `  \u2022 Request body: ${r}\n\n` : ``}If you still wish to intercept this unhandled request, please create a request handler for it.\nRead more: https://mswjs.io/docs/http/intercepting-requests`;
    }
    async resolve(e, t, n) {
      let { id: r, request: i } = this.data,
        a = n?.quiet ? null : i.clone();
      if ((this.events.emit(new zs(`request:start`, { requestId: r, request: i })), Is(i)))
        return (
          this.events.emit(new zs(`request:end`, { requestId: r, request: i })),
          this.passthrough(),
          null
        );
      let [o, s] = await Ss(() =>
        ys({
          requestId: r,
          request: i,
          handlers: e,
          resolutionContext: { baseUrl: n?.baseUrl?.toString(), quiet: n?.quiet },
        }),
      );
      if (o != null)
        return (
          this.events.emit(new Hs(`unhandledException`, { error: o, requestId: r, request: i })) ||
            (console.error(o),
            F.error(
              `Encountered an unhandled exception during the handler lookup for "%s %s". Please see the original error above.`,
              i.method,
              i.url,
            )),
          this.errorWith(o),
          null
        );
      if (s == null)
        return vo(i.method, `CONNECT`)
          ? (this.events.emit(new zs(`request:end`, { requestId: r, request: i })),
            this.passthrough(),
            null)
          : (this.events.emit(new zs(`request:unhandled`, { requestId: r, request: i })),
            await Rs(this, t).then(
              () => this.passthrough(),
              (e) => this.errorWith(e),
            ),
            this.events.emit(new zs(`request:end`, { requestId: r, request: i })),
            !1);
      let { response: c, handler: l, parsedResult: u } = s;
      if (
        (this.events.emit(new Bs(`request:match`, { requestId: r, request: i, handler: l })),
        c == null || bs(c))
      )
        return (
          this.events.emit(new zs(`request:end`, { requestId: r, request: i })),
          this.passthrough(),
          null
        );
      let d = n?.quiet ? null : c.clone();
      return (
        await Fs(i, c),
        this.respondWith(c),
        this.events.emit(new zs(`request:end`, { requestId: r, request: i })),
        n?.quiet || l.log({ request: a, response: d, parsedResult: u }),
        !0
      );
    }
  },
  Ws = class extends Bt {
    url;
    protocols;
    constructor(e, t) {
      (super(e, {}), (this.url = t.url), (this.protocols = t.protocols));
    }
  },
  Gs = class extends Ws {
    error;
    constructor(e, t) {
      (super(e, t), (this.error = t.error));
    }
  },
  Ks = class extends Ps {
    constructor(e) {
      super(`ws`, { connection: e.connection });
    }
    getHandlers(e) {
      return e.getHandlersByKind(`websocket`);
    }
    async resolve(e, t, n) {
      let { connection: r } = this.data;
      this.events.emit(
        new Ws(`websocket:connection`, { url: r.client.url, protocols: r.info.protocols }),
      );
      let i = (e) => {
        this.events.emit(
          new Gs(`websocket:error`, {
            url: r.client.url,
            protocols: r.info.protocols,
            error: qs(e),
          }),
        );
      };
      if (
        (r.client.socket.addEventListener(`error`, i),
        r.client.socket.addEventListener(
          `close`,
          () => {
            r.client.socket.removeEventListener(`error`, i);
          },
          { once: !0 },
        ),
        e.length === 0)
      )
        return (
          await Rs(this, t).then(
            () => this.passthrough(),
            (e) => this.errorWith(e),
          ),
          !1
        );
      let a = !1;
      for (let t of e) {
        let e = await t.run(r, { baseUrl: n?.baseUrl?.toString(), events: this.events, [ms]: !1 });
        if (!e) continue;
        a = !0;
        let i = n?.quiet ? void 0 : t.log(r);
        try {
          t[ps](e) || i?.();
        } catch (e) {
          throw (
            this.events.emit(
              new Gs(`unhandledException`, {
                error: e,
                url: r.client.url,
                protocols: r.info.protocols,
              }),
            ) ||
              (console.error(e),
              F.error(
                `Encountered an unhandled exception during the handler lookup for "%s". Please see the original error above.`,
                r.client.url,
              )),
            e
          );
        }
      }
      return a
        ? !0
        : (await Rs(this, t).then(
            () => this.passthrough(),
            (e) => this.errorWith(e),
          ),
          !1);
    }
    async getUnhandledMessage() {
      let { connection: e } = this.data;
      return `intercepted a WebSocket connection without a matching event handler:\n\n  \u2022 ${e.client.url}\n\nIf you still wish to intercept this unhandled connection, please create an event handler for it.\nRead more: https://mswjs.io/docs/websocket`;
    }
  };
function qs(e) {
  if (`error` in e && e.error != null) return e.error;
  if (`cause` in e && e.cause != null) return e.cause;
}
var Js = class extends ws {
    #e;
    #t;
    constructor(e) {
      (super(),
        (this.#e = new Bn({ name: `interceptor-source`, interceptors: e.interceptors })),
        (this.#t = new WeakMap()));
    }
    enable() {
      (this.#e.apply(),
        this.#e
          .on(`request`, this.#n.bind(this))
          .on(`response`, this.#r.bind(this))
          .on(`connection`, this.#i.bind(this)));
    }
    disable() {
      (super.disable(), this.#e.dispose(), (this.#t = new WeakMap()));
    }
    async #n(e) {
      let { requestId: t, request: n, controller: r } = e,
        i = new Ys({ id: t, request: n, controller: r });
      (this.#t.set(n, i), await this.queue(i));
    }
    async #r({ requestId: e, request: t, response: n, responseType: r }) {
      let i = this.#t.get(t);
      (this.#t.delete(t),
        i != null &&
          queueMicrotask(() => {
            try {
              i.events.emit(
                new Vs(r === `mock` ? `response:mocked` : `response:bypass`, {
                  requestId: e,
                  request: t,
                  response: n,
                }),
              );
            } finally {
              i.events.removeAllListeners();
            }
          }));
    }
    async #i(e) {
      await this.queue(new Xs({ connection: e }));
    }
  },
  Ys = class extends Us {
    #e;
    constructor(e) {
      (super({ id: e.id, request: e.request }), (this.#e = e.controller));
    }
    passthrough() {
      Ls(this.data.request);
    }
    respondWith(e) {
      e && this.#e.respondWith(e);
    }
    errorWith(e) {
      if (e instanceof Response) return this.respondWith(e);
      throw (e instanceof uo && this.#e.errorWith(e), e);
    }
  },
  Xs = class extends Ks {
    #e;
    constructor(e) {
      (super({ connection: e.connection }),
        (this.#e = e.connection.client),
        e.connection.client.addEventListener(
          `close`,
          () => {
            this.events.removeAllListeners();
          },
          { once: !0 },
        ));
    }
    errorWith(e) {
      if (e instanceof Error) {
        let t = new Event(`error`);
        (Object.defineProperty(t, 'cause', { enumerable: !0, configurable: !1, value: e }),
          this.#e.socket.dispatchEvent(t));
      }
    }
    passthrough() {
      this.data.connection.server.connect();
    }
  };
async function Zs(e) {
  try {
    return [
      null,
      await e().catch((e) => {
        throw e;
      }),
    ];
  } catch (e) {
    return [e, null];
  }
}
var Qs = class extends Bt {
    constructor(e) {
      (super(`request`, {}),
        (this.request = e.request),
        (this.requestId = e.requestId),
        (this.initiator = e.initiator),
        (this.controller = e.controller));
    }
  },
  $s = class extends Bt {
    constructor(e) {
      (super(`response`, {}),
        (this.response = e.response),
        (this.responseType = e.responseType),
        (this.request = e.request),
        (this.requestId = e.requestId),
        (this.initiator = e.initiator));
    }
  },
  ec = class extends Bt {
    constructor(e) {
      (super(`unhandledException`, {}),
        (this.error = e.error),
        (this.request = e.request),
        (this.requestId = e.requestId),
        (this.initiator = e.initiator),
        (this.controller = e.controller));
    }
  };
function tc(e) {
  return e == null || !(e instanceof Error) ? !1 : `code` in e && `errno` in e;
}
async function nc(e) {
  e.logger?.isEnabled(`default`) &&
    cn(e.request).then((t) => {
      e.logger?.info(`[%s] %s`, e.requestId, t);
    });
  let t = async (t) =>
      t instanceof Error
        ? (await e.controller.errorWith(t), !0)
        : Dn(t) || On(t)
          ? (await e.controller.respondWith(t), !0)
          : wn(t)
            ? (await e.controller.errorWith(t), !0)
            : !1,
    n = async (n) => {
      if (n instanceof _n) throw s;
      return tc(n) ? (await e.controller.errorWith(n), !0) : n instanceof Response && (await t(n));
    },
    r = Promise.withResolvers(),
    i,
    a = !1,
    o = () => {
      ((a = !0), (i = e.request.signal?.reason), r.reject(i));
    };
  if (e.request.signal) {
    if (e.request.signal.aborted) {
      await e.controller.errorWith(e.request.signal.reason);
      return;
    }
    e.request.signal.addEventListener(`abort`, o, { once: !0 });
  }
  let [s] = await Zs(async () => {
    let t = new Qs({
        initiator: e.initiator,
        requestId: e.requestId,
        request: e.request,
        controller: e.controller,
      }),
      n = e.emitter.emitAsPromise(t);
    (await Promise.race([r.promise, n, e.controller.handled]),
      t.request !== e.request && (e.request = t.request));
  });
  if ((e.request.signal?.removeEventListener(`abort`, o), a))
    e.controller.readyState === vn.PENDING && e.controller.errorWith(i);
  else if (s) {
    if (await n(s)) return;
    if (e.emitter.listenerCount(`unhandledException`) > 0) {
      let n = new vn(e.request, {
        passthrough() {},
        async respondWith(e) {
          await t(e);
        },
        async errorWith(t) {
          await e.controller.errorWith(t);
        },
      });
      if (
        (await e.emitter.emitAsPromise(
          new ec({
            initiator: e.initiator,
            error: s,
            request: e.request,
            requestId: e.requestId,
            controller: n,
          }),
        ),
        n.readyState !== vn.PENDING)
      )
        return;
    }
    await e.controller.respondWith(En(s));
  } else
    return e.controller.readyState === vn.PENDING
      ? await e.controller.passthrough()
      : e.controller.handled;
}
function rc(e, t) {
  let n = new Uint8Array(e.byteLength + t.byteLength);
  return (n.set(e, 0), n.set(t, e.byteLength), n);
}
var ic = class {
    constructor(e, t) {
      ((this.NONE = 0),
        (this.CAPTURING_PHASE = 1),
        (this.AT_TARGET = 2),
        (this.BUBBLING_PHASE = 3),
        (this.type = ``),
        (this.srcElement = null),
        (this.currentTarget = null),
        (this.eventPhase = 0),
        (this.isTrusted = !0),
        (this.composed = !1),
        (this.cancelable = !0),
        (this.defaultPrevented = !1),
        (this.bubbles = !0),
        (this.lengthComputable = !0),
        (this.loaded = 0),
        (this.total = 0),
        (this.cancelBubble = !1),
        (this.returnValue = !0),
        (this.type = e),
        (this.target = t?.target || null),
        (this.currentTarget = t?.currentTarget || null),
        (this.timeStamp = Date.now()));
    }
    composedPath() {
      return [];
    }
    initEvent(e, t, n) {
      ((this.type = e), (this.bubbles = !!t), (this.cancelable = !!n));
    }
    preventDefault() {
      this.defaultPrevented = !0;
    }
    stopPropagation() {}
    stopImmediatePropagation() {}
  },
  ac = class extends ic {
    constructor(e, t) {
      (super(e),
        (this.lengthComputable = t?.lengthComputable || !1),
        (this.composed = t?.composed || !1),
        (this.loaded = t?.loaded || 0),
        (this.total = t?.total || 0));
    }
  },
  oc = typeof Event < `u`,
  sc = typeof ProgressEvent < `u`;
function cc(e, t, n) {
  let r = [`error`, `progress`, `loadstart`, `loadend`, `load`, `timeout`, `abort`],
    i = sc ? ProgressEvent : ac;
  return r.includes(t)
    ? new i(t, { lengthComputable: !0, loaded: n?.loaded || 0, total: n?.total || 0 })
    : oc
      ? new Event(t)
      : new ic(t, { target: e, currentTarget: e });
}
function lc(e, t) {
  if (!(t in e)) return null;
  if (Object.prototype.hasOwnProperty.call(e, t)) return e;
  let n = Reflect.getPrototypeOf(e);
  return n ? lc(n, t) : null;
}
function uc(e, t) {
  return new Proxy(e, dc(t));
}
function dc(e) {
  let { constructorCall: t, methodCall: n, getProperty: r, setProperty: i } = e,
    a = {};
  return (
    t !== void 0 &&
      (a.construct = function (e, n, r) {
        let i = Reflect.construct.bind(null, e, n, r);
        return t.call(r, n, i);
      }),
    (a.set = function (e, t, n) {
      let r = () => {
        let r = lc(e, t) || e,
          i = Reflect.getOwnPropertyDescriptor(r, t);
        return i?.set === void 0
          ? Reflect.defineProperty(r, t, {
              writable: !0,
              enumerable: !0,
              configurable: !0,
              value: n,
            })
          : (i.set.apply(e, [n]), !0);
      };
      return i === void 0 ? r() : i.call(e, [t, n], r);
    }),
    (a.get = function (e, t, i) {
      let a = () => e[t],
        o = r === void 0 ? a() : r.call(e, [t, i], a);
      return typeof o == `function`
        ? (...r) => {
            let i = o.bind(e, ...r);
            return n === void 0 ? i() : n.call(e, [t, r], i);
          }
        : o;
    }),
    a
  );
}
function fc(e) {
  return [
    `application/xhtml+xml`,
    `application/xml`,
    `image/svg+xml`,
    `text/html`,
    `text/xml`,
  ].some((t) => e.startsWith(t));
}
function pc(e) {
  try {
    return JSON.parse(e);
  } catch {
    return null;
  }
}
function mc(e, t) {
  return new Mn(Mn.isResponseWithBody(e.status) ? t : null, {
    url: e.responseURL,
    status: e.status,
    statusText: e.statusText,
    headers: hc(e.getAllResponseHeaders()),
  });
}
function hc(e) {
  let t = new Headers(),
    n = e.split(/[\r\n]+/);
  for (let e of n) {
    if (e.trim() === ``) continue;
    let [n, ...r] = e.split(`: `),
      i = r.join(`: `);
    t.append(n, i);
  }
  return t;
}
async function gc(e) {
  let t = e.headers.get(`content-length`);
  return t != null && t !== `` ? Number(t) : (await e.arrayBuffer()).byteLength;
}
var _c = Symbol(`kIsRequestHandled`),
  vc = Symbol(`kFetchRequest`),
  yc = 20,
  bc = class {
    constructor(e, t) {
      ((this.initialRequest = e),
        (this.logger = t),
        (this.sync = !1),
        (this.method = `GET`),
        (this.url = null),
        (this[_c] = !1),
        (this.redirectCount = 0),
        (this.requestId = gn()),
        (this.requestHeaders = new Headers()),
        (this.responseBuffer = new Uint8Array()),
        (this.requestAbortController = new AbortController()),
        (this.request = uc(e, {
          methodCall: ([e, t], n) => {
            switch (e) {
              case `open`: {
                let [e, r, i] = t;
                return (
                  (this.sync = !(i ?? !0)),
                  r === void 0
                    ? ((this.method = `GET`), (this.url = xc(e)))
                    : ((this.method = e), (this.url = xc(r))),
                  this.logger.verbose(`open %s %s`, this.method, this.url.href),
                  n()
                );
              }
              case `setRequestHeader`: {
                let [e, r] = t;
                return (
                  this.requestHeaders.set(e, r),
                  this.logger.verbose(`setRequestHeader`, e, r),
                  n()
                );
              }
              case `send`: {
                let [e] = t;
                if (this.sync)
                  return (
                    console.warn(
                      `Failed to intercept an XMLHttpRequest (${this.method} ${this.url}): synchronous requests are not supported. This request will be performed as-is.`,
                    ),
                    n()
                  );
                this.request.addEventListener(`load`, () => {
                  if (this.onResponse !== void 0) {
                    let e = mc(this.request, this.request.response);
                    this.onResponse.call(this, {
                      response: e,
                      responseType: this[_c] ? `mock` : `original`,
                      request: i,
                      requestId: this.requestId,
                    });
                  }
                });
                let r = typeof e == `string` ? Pn(e) : e;
                this.requestAbortController = new AbortController();
                let i = this.toFetchApiRequest(r, this.requestAbortController.signal);
                ((this[vc] = i.clone()),
                  queueMicrotask(() => {
                    (
                      this.onRequest?.call(this, { request: i, requestId: this.requestId }) ||
                      Promise.resolve()
                    ).finally(() => {
                      if (!this[_c])
                        return (
                          this.logger.verbose(
                            `request callback settled but request has not been handled (readystate %d), performing as-is...`,
                            this.request.readyState,
                          ),
                          n()
                        );
                    });
                  }));
                break;
              }
              case `abort`:
                return (this.logger.verbose(`abort`), this.requestAbortController.abort(), n());
              default:
                return n();
            }
          },
        })));
    }
    async respondWith(e) {
      ((this[_c] = !0),
        this.logger.verbose(`responding with a mocked response: %d %s`, e.status, e.statusText),
        Mn.setUrl(this.url.href, e),
        Object.defineProperties(this.request, {
          response: { enumerable: !0, configurable: !1, get: () => this.response },
          responseText: { enumerable: !0, configurable: !1, get: () => this.responseText },
          responseXML: { enumerable: !0, configurable: !1, get: () => this.responseXML },
        }),
        this.trigger(`loadstart`, this.request, { loaded: 0, total: 0 }));
      let t = 0,
        n = !1;
      if (this[vc]) {
        let e = await gc(this[vc].clone());
        n || this.trigger(`loadstart`, this.request.upload, { loaded: 0, total: e });
        let r = (n) => {
            ((t += n),
              t < e && this.trigger(`progress`, this.request.upload, { loaded: t, total: e }));
          },
          i = () => {
            ((n = !0),
              this.trigger(`progress`, this.request.upload, { loaded: t, total: e }),
              this.trigger(`load`, this.request.upload, { loaded: t, total: e }),
              this.trigger(`loadend`, this.request.upload, { loaded: t, total: e }));
          };
        if (this[vc]?.body != null) {
          let e = this[vc].body.getReader();
          for (;;) {
            let { value: t, done: n } = await e.read();
            if (n) {
              i();
              break;
            }
            r(t.byteLength);
          }
        } else i();
      }
      let r = !1,
        i = this.requestAbortController.signal,
        a = async (e) => {
          let t = () =>
            r
              ? (this.requestErrorSteps(`timeout`, n), !0)
              : i.aborted
                ? (this.requestErrorSteps(`abort`, n), !0)
                : Dn(e)
                  ? (this.requestErrorSteps(`error`, n), !0)
                  : !1;
          if (t()) return;
          (Sc(this.request, `status`, e.status),
            Sc(this.request, `statusText`, e.statusText),
            this.request.responseURL || Sc(this.request, `responseURL`, e.url));
          let a = Number(e.headers.get(`content-length`) ?? `0`);
          this.setReadyState(this.request.HEADERS_RECEIVED);
          let o = 0,
            s = performance.now(),
            c = (e) => {
              o += e;
              let t = performance.now(),
                n = t - s <= 60 && o < a;
              ((s = t),
                n ||
                  (this.request.readyState === this.request.HEADERS_RECEIVED &&
                    this.setReadyState(this.request.LOADING, !1),
                  this.trigger(`readystatechange`, this.request),
                  this.trigger(`progress`, this.request, { loaded: o, total: a })));
            },
            l = () => {
              this.requestErrorSteps(`error`, n);
            },
            u = async () => {
              if (t()) return;
              let e = o;
              (this.setReadyState(this.request.DONE),
                this.trigger(`load`, this.request, { loaded: e, total: a }),
                this.trigger(`loadend`, this.request, { loaded: e, total: a }));
            };
          if (e.body == null) u();
          else {
            let t = e.body.getReader();
            for (;;) {
              if (i.aborted) {
                u();
                return;
              }
              try {
                let { value: e, done: n } = await t.read();
                if (n) {
                  u();
                  return;
                }
                (c(e.byteLength), (this.responseBuffer = rc(this.responseBuffer, e)));
              } catch {
                l();
              }
            }
          }
        },
        [o, s] = await Zs(() => this.followRedirects(e));
      o ||
        (a(s),
        this.request.timeout &&
          setTimeout(() => {
            this.request.readyState !== this.request.DONE &&
              ((r = !0), this.requestAbortController.abort());
          }, this.request.timeout),
        (this.request.getResponseHeader = new Proxy(this.request.getResponseHeader, {
          apply: (e, t, n) => {
            if (
              (this.logger.verbose(`getResponseHeader`, n[0]),
              this.request.readyState < this.request.HEADERS_RECEIVED)
            )
              return (this.logger.verbose(`headers not received yet, returning null`), null);
            let r = s.headers.get(n[0]);
            return (this.logger.verbose(`resolved response header "%s" to`, n[0], r), r);
          },
        })),
        (this.request.getAllResponseHeaders = new Proxy(this.request.getAllResponseHeaders, {
          apply: () => {
            if (
              (this.logger.verbose(`getAllResponseHeaders`),
              this.request.readyState < this.request.HEADERS_RECEIVED)
            )
              return (this.logger.verbose(`headers not received yet, returning empty string`), ``);
            let e = Array.from(s.headers).map(([e, t]) => `${e}: ${t}`).join(`\r
`);
            return (this.logger.verbose(`resolved all response headers to`, e), e);
          },
        })));
    }
    responseBufferToText() {
      return Fn(this.responseBuffer);
    }
    get response() {
      if (
        (this.logger.verbose(`getResponse (responseType: %s)`, this.request.responseType),
        this.request.readyState !== this.request.DONE)
      )
        return null;
      switch (this.request.responseType) {
        case `json`: {
          let e = pc(this.responseBufferToText());
          return (this.logger.verbose(`resolved response JSON`, e), e);
        }
        case `arraybuffer`: {
          let e = In(this.responseBuffer);
          return (this.logger.verbose(`resolved response ArrayBuffer`, e), e);
        }
        case `blob`: {
          let e = this.request.getResponseHeader(`Content-Type`) || `text/plain`,
            t = new Blob([this.responseBufferToText()], { type: e });
          return (this.logger.verbose(`resolved response Blob (mime type: %s)`, t, e), t);
        }
        default: {
          let e = this.responseBufferToText();
          return (
            this.logger.verbose(
              `resolving "%s" response type as text`,
              this.request.responseType,
              e,
            ),
            e
          );
        }
      }
    }
    get responseText() {
      if (
        (N(
          this.request.responseType === `` || this.request.responseType === `text`,
          `InvalidStateError: The object is in invalid state.`,
        ),
        this.request.readyState !== this.request.LOADING &&
          this.request.readyState !== this.request.DONE)
      )
        return ``;
      let e = this.responseBufferToText();
      return (this.logger.verbose(`getResponseText: "%s"`, e), e);
    }
    get responseXML() {
      if (
        (N(
          this.request.responseType === `` || this.request.responseType === `document`,
          `InvalidStateError: The object is in invalid state.`,
        ),
        this.request.readyState !== this.request.DONE)
      )
        return null;
      let e = this.request.getResponseHeader(`Content-Type`) || ``;
      return typeof DOMParser > `u`
        ? (console.warn(
            `Cannot retrieve XMLHttpRequest response body as XML: DOMParser is not defined. You are likely using an environment that is not browser or does not polyfill browser globals correctly.`,
          ),
          null)
        : fc(e)
          ? new DOMParser().parseFromString(this.responseBufferToText(), e)
          : null;
    }
    async followRedirects(e) {
      let t = e.headers.get(`location`);
      if (!t || !Mn.isRedirectResponse(e.status)) return e;
      if ((this.redirectCount++, this.redirectCount > yc)) throw Error(`Too many redirects`);
      let n = new URL(t, location.href),
        r = Mn.isResponseWithBody(e.status) ? this.method : `GET`,
        i = await new Promise((e, t) => {
          let i = new XMLHttpRequest();
          ((i.responseType = this.request.responseType),
            i.addEventListener(`load`, () => {
              ((this.url = new URL(i.responseURL)), e(mc(i, i.response)));
            }),
            i.addEventListener(`error`, () => {
              (this.errorWith(), t(Error(`Redirect request failed`)));
            }),
            i.open(r, n.href),
            i.send());
        });
      return this.followRedirects(i);
    }
    errorWith(e) {
      ((this[_c] = !0),
        this.requestAbortController.signal.aborted
          ? (this.logger.verbose(`aborting the request`), this.requestErrorSteps(`abort`, !1))
          : (this.logger.verbose(`responding with an error`),
            this.setReadyState(this.request.DONE),
            this.trigger(`error`, this.request),
            this.trigger(`loadend`, this.request)));
    }
    requestErrorSteps(e, t) {
      (this.setReadyState(this.request.DONE),
        t ||
          (this.trigger(e, this.request.upload, { loaded: 0, total: 0 }),
          this.trigger(`loadend`, this.request.upload, { loaded: 0, total: 0 })),
        this.trigger(e, this.request, { loaded: 0, total: 0 }),
        this.trigger(`loadend`, this.request, { loaded: 0, total: 0 }),
        e === `abort` && this.setReadyState(this.request.UNSENT, !1));
    }
    setReadyState(e, t = !0) {
      (this.logger.verbose(`setReadyState: %d -> %d`, this.request.readyState, e),
        this.request.readyState === e
          ? this.logger.verbose(`ready state identical, skipping transition...`)
          : (Sc(this.request, `readyState`, e),
            this.logger.verbose(`set readyState to: %d`, e),
            t &&
              e !== this.request.UNSENT &&
              (this.logger.verbose(`triggering "readystatechange" event...`),
              this.trigger(`readystatechange`, this.request))));
    }
    trigger(e, t, n) {
      (this.logger.verbose(`trigger "%s"`, e, n || ``), t.dispatchEvent(cc(t, e, n)));
    }
    toFetchApiRequest(e, t) {
      this.logger.verbose(`converting request to a Fetch API Request...`);
      let n = e instanceof Document ? e.documentElement.innerText : e,
        r = new kn(this.url.href, {
          method: this.method,
          headers: this.requestHeaders,
          credentials: this.request.withCredentials ? `include` : `same-origin`,
          body: n,
          signal: t,
        }),
        i = r.headers;
      return (
        Sc(
          r,
          `headers`,
          uc(i, {
            methodCall: ([e, t], n) => {
              let a = n();
              switch (e) {
                case `append`:
                case `set`: {
                  let [e, n] = t;
                  i.has(e) && this.request.setRequestHeader(e, n);
                  break;
                }
                case `delete`: {
                  let [e] = t;
                  console.warn(
                    `XMLHttpRequest: Cannot remove a "${e}" header from the Fetch API representation of the "${r.method} ${r.url}" request. XMLHttpRequest headers cannot be removed.`,
                  );
                  break;
                }
              }
              return a;
            },
          }),
        ),
        this.logger.verbose(`converted request to a Fetch API Request!`, r),
        r
      );
    }
  };
function xc(e) {
  return typeof location > `u` ? new URL(e) : new URL(e.toString(), location.href);
}
function Sc(e, t, n) {
  Reflect.defineProperty(e, t, { writable: !0, enumerable: !0, value: n });
}
function Cc({ emitter: e, logger: t }) {
  return new Proxy(globalThis.XMLHttpRequest, {
    construct(n, r, i) {
      t.verbose(`constructed new XMLHttpRequest`);
      let a = Reflect.construct(n, r, i),
        o = Object.getOwnPropertyDescriptors(n.prototype);
      for (let e in o) Reflect.defineProperty(a, e, o[e]);
      let s = new bc(a, t);
      return (
        (s.onRequest = async function ({ request: n, requestId: r }) {
          let i = new vn(
            n,
            {
              passthrough: () => {
                this.logger.verbose(`no mocked response received, performing request as-is...`);
              },
              respondWith: async (e) => {
                await this.respondWith(e);
              },
              errorWith: (e) => {
                (this.logger.verbose(`request errored %o`, { error: e }),
                  e instanceof Error && this.errorWith(e));
              },
            },
            { logger: t, requestId: r },
          );
          (this.logger.verbose(`awaiting mocked response`),
            this.logger.verbose(
              `emitting the "request" event for %s listener(s)...`,
              e.listenerCount(`request`),
            ),
            await nc({
              initiator: this.request,
              request: n,
              requestId: r,
              controller: i,
              emitter: e,
              logger: t,
            }));
        }),
        (s.onResponse = async function ({
          response: t,
          responseType: n,
          request: r,
          requestId: i,
        }) {
          (this.logger.verbose(
            `emitting the "response" event for %s listener(s)...`,
            e.listenerCount(`response`),
          ),
            await e.emitAsPromise(
              new $s({
                initiator: this.request,
                response: t,
                responseType: n,
                request: r,
                requestId: i,
              }),
            ));
        }),
        s.request
      );
    },
  });
}
var wc = pn(`xhr`),
  Tc = class extends hn {
    static {
      this.symbol = Symbol.for(`xhr-interceptor`);
    }
    predicate() {
      return Ro(`XMLHttpRequest`);
    }
    setup() {
      (wc.verbose(`patching "XMLHttpRequest"...`),
        this.subscriptions.push(
          Io.applyPatch(globalThis, `XMLHttpRequest`, () =>
            Cc({ emitter: this.emitter, logger: wc }),
          ),
        ),
        wc.verbose(`global "XMLHttpRequest" patched!`, globalThis.XMLHttpRequest.name));
    }
  };
function Ec(e) {
  return Object.assign(TypeError(`Failed to fetch`), { cause: e });
}
var Dc = [
    `content-encoding`,
    `content-language`,
    `content-location`,
    `content-type`,
    `content-length`,
  ],
  Oc = Symbol(`kRedirectCount`);
async function kc(e, t) {
  if (t.status !== 303 && e.body != null) return Promise.reject(Ec());
  let n = new URL(e.url),
    r;
  try {
    r = new URL(t.headers.get(`location`), e.url);
  } catch (e) {
    return Promise.reject(Ec(e));
  }
  if (r.protocol !== `http:` && r.protocol !== `https:`)
    return Promise.reject(Ec(`URL scheme must be a HTTP(S) scheme`));
  if (Reflect.get(e, Oc) > 20) return Promise.reject(Ec(`redirect count exceeded`));
  if (
    (Object.defineProperty(e, Oc, { value: (Reflect.get(e, Oc) || 0) + 1 }),
    e.mode === `cors` && (r.username || r.password) && !Ac(n, r))
  )
    return Promise.reject(Ec(`cross origin not allowed for request mode "cors"`));
  let i = {};
  ((([301, 302].includes(t.status) && e.method === `POST`) ||
    (t.status === 303 && ![`HEAD`, `GET`].includes(e.method))) &&
    ((i.method = `GET`),
    (i.body = null),
    Dc.forEach((t) => {
      e.headers.delete(t);
    })),
    Ac(n, r) ||
      (e.headers.delete(`authorization`),
      e.headers.delete(`proxy-authorization`),
      e.headers.delete(`cookie`),
      e.headers.delete(`host`)),
    (i.headers = e.headers));
  let a = await fetch(new Request(r, i));
  return (Object.defineProperty(a, 'redirected', { value: !0, configurable: !0 }), a);
}
function Ac(e, t) {
  return (
    (e.origin === t.origin && e.origin === `null`) ||
    (e.protocol === t.protocol && e.hostname === t.hostname && e.port === t.port)
  );
}
var jc = class extends TransformStream {
    constructor() {
      (console.warn(
        `[Interceptors]: Brotli decompression of response streams is not supported in the browser`,
      ),
        super({
          transform(e, t) {
            t.enqueue(e);
          },
        }));
    }
  },
  Mc = class extends TransformStream {
    constructor(e, ...t) {
      super({}, ...t);
      let n = [super.readable, ...e].reduce((e, t) => e.pipeThrough(t));
      Object.defineProperty(this, 'readable', {
        get() {
          return n;
        },
      });
    }
  };
function Nc(e) {
  return e
    .toLowerCase()
    .split(`,`)
    .map((e) => e.trim());
}
function Pc(e) {
  return new Mc(
    Nc(e).reduceRight(
      (e, t) =>
        t === `gzip` || t === `x-gzip`
          ? e.concat(new DecompressionStream(`gzip`))
          : t === `deflate`
            ? e.concat(new DecompressionStream(`deflate`))
            : t === `br`
              ? e.concat(new jc())
              : ((e.length = 0), e),
      [],
    ),
  );
}
function Fc(e) {
  if (e.body === null) return !1;
  let t = e.headers.get(`content-encoding`);
  return t !== null && t.trim() !== ``;
}
function Ic(e) {
  N(
    Fc(e),
    `Failed to decompress a response: expected a response with a body and a non-empty "content-encoding" header`,
  );
  let t = Pc(e.headers.get(`content-encoding`));
  return (e.body.pipeTo(t.writable), t.readable);
}
function Lc(e) {
  let t = Mn.clone(e);
  if (!e.body || !t.body) return [e, t];
  let n = Rc(t);
  return [Rc(e, n.cancel).response, n.response];
}
function Rc(e, t) {
  let n = e.body,
    r = n.getReader(),
    i = (e) => (n.locked ? r.cancel(e) : n.cancel(e)),
    a = new Mn(
      new ReadableStream(
        {
          async pull(e) {
            try {
              let { done: t, value: n } = await r.read();
              if (t) {
                (e.close(), r.releaseLock());
                return;
              }
              e.enqueue(n);
            } catch (t) {
              (e.error(t), r.releaseLock());
            }
          },
          async cancel(e) {
            try {
              let n = i(e);
              t ? await Promise.all([n, t(e)]) : n.catch(() => {});
            } finally {
              r.releaseLock();
            }
          },
        },
        { highWaterMark: 0 },
      ),
      e,
    );
  return (
    Sn(e.headers, a.headers),
    Object.defineProperties(a, {
      type: { value: e.type, configurable: !0 },
      redirected: { value: e.redirected, configurable: !0 },
    }),
    { response: a, cancel: i }
  );
}
var zc = pn(`fetch`),
  Bc = class extends hn {
    static {
      this.symbol = Symbol.for(`fetch-interceptor`);
    }
    predicate() {
      return Ro(`fetch`);
    }
    async setup() {
      (zc.verbose(`patching global fetch...`),
        this.subscriptions.push(
          Io.applyPatch(globalThis, `fetch`, (e) => async (t, n) => {
            let r = gn(),
              i =
                typeof t == `string` && typeof location < `u` && !URL.canParse(t)
                  ? new URL(t, location.href)
                  : t,
              a = new Request(i, n),
              o = Promise.withResolvers(),
              s = new vn(
                a,
                {
                  passthrough: async () => {
                    zc.verbose(`performing request as-is`);
                    let t = a.clone(),
                      [n, i] = await Zs(() => e(t));
                    if (n) return o.reject(n);
                    if (
                      (zc.verbose(`original fetch performed %o`, i),
                      this.emitter.listenerCount(`response`) > 0)
                    ) {
                      zc.verbose(`emitting the "response" event`);
                      let [e, t] = Lc(i);
                      (await this.emitter.emitAsPromise(
                        new $s({
                          initiator: a,
                          request: a,
                          requestId: r,
                          response: t,
                          responseType: `original`,
                        }),
                      ),
                        o.resolve(e));
                    } else o.resolve(i);
                  },
                  respondWith: async (e) => {
                    if (Dn(e)) {
                      (zc.verbose(`request errored %o`, { response: e }), o.reject(Ec(e)));
                      return;
                    }
                    let t;
                    if (
                      (Fc(e)
                        ? ((t = new Mn(Ic(e), {
                            status: e.status,
                            statusText: e.statusText,
                            headers: e.headers,
                          })),
                          Sn(e.headers, t.headers))
                        : (t = e),
                      Mn.setUrl(a.url, t),
                      Mn.isRedirectResponse(t.status))
                    ) {
                      if (a.redirect === `error`) {
                        o.reject(Ec(`unexpected redirect`));
                        return;
                      }
                      if (a.redirect === `follow` && t.headers.has(`location`)) {
                        kc(a, t).then(
                          (e) => {
                            o.resolve(e);
                          },
                          (e) => {
                            o.reject(e);
                          },
                        );
                        return;
                      }
                    }
                    if (this.emitter.listenerCount(`response`) > 0) {
                      zc.verbose(`emitting the "response" event`);
                      let [e, n] = Lc(t);
                      (await this.emitter.emitAsPromise(
                        new $s({
                          initiator: a,
                          response: n,
                          responseType: `mock`,
                          request: a,
                          requestId: r,
                        }),
                      ),
                        o.resolve(e));
                    } else o.resolve(t);
                  },
                  errorWith: (e) => {
                    (zc.verbose(`request aborted %o`, { reason: e }), o.reject(e));
                  },
                },
                { logger: zc, requestId: r },
              );
            return (
              zc.verbose(`awaiting request resolution`),
              zc.verbose(
                `emitting the "request" event for %s listener(s)...`,
                this.emitter.listenerCount(`request`),
              ),
              await Promise.resolve(),
              await nc({
                initiator: a,
                request: a,
                requestId: r,
                emitter: this.emitter,
                controller: s,
                logger: zc,
              }),
              o.promise
            );
          }),
        ),
        zc.verbose(`global fetch patched: %s`, globalThis.fetch.name));
    }
  };
function Vc() {
  return (
    typeof navigator < `u` &&
    `serviceWorker` in navigator &&
    typeof location < `u` &&
    location.protocol !== `file:`
  );
}
function Hc() {
  try {
    let e = new ReadableStream({ start: (e) => e.close() });
    return (new MessageChannel().port1.postMessage(e, [e]), !0);
  } catch {
    return !1;
  }
}
function Uc(e) {
  return {
    status: e.status,
    statusText: e.statusText,
    headers: Object.fromEntries(e.headers.entries()),
  };
}
function Wc(e) {
  return new URL(e, location.href).href;
}
function Gc(e, t, n) {
  return (
    [e.active, e.installing, e.waiting].filter((e) => e != null).find((e) => n(e.scriptURL, t)) ||
    null
  );
}
var Kc = async (e, t = {}, n) => {
    let r = Wc(e),
      i = await navigator.serviceWorker
        .getRegistrations()
        .then((e) => e.filter((e) => Gc(e, r, n)));
    !navigator.serviceWorker.controller && i.length > 0 && location.reload();
    let [a] = i;
    if (a) return (a.update(), [Gc(a, r, n), a]);
    let [o, s] = await Ss(async () => {
      let i = await navigator.serviceWorker.register(e, t);
      return [Gc(i, r, n), i];
    });
    if (o) {
      if (o.message.includes(`(404)`)) {
        let e = new URL(t?.scope || `/`, location.href);
        throw Error(
          F.formatMessage(`\
Failed to register a Service Worker for scope ('${e.href}') with script ('${r}'): Service Worker script does not exist at the given path.

Did you forget to run "npx msw init <PUBLIC_DIR>"?

Learn more about creating the Service Worker script: https://mswjs.io/docs/cli/init`),
        );
      }
      throw Error(
        F.formatMessage(
          `Failed to register the Service Worker:

%s`,
          o.message,
        ),
      );
    }
    return s;
  },
  qc = Vc(),
  Jc = class extends Bt {
    #e;
    constructor(e) {
      let t = e.data.type,
        n = e.data.payload;
      (super(t, { data: n }), (this.#e = e));
    }
    get ports() {
      return this.#e.ports;
    }
    postMessage(e, ...t) {
      this.#e.ports[0].postMessage({ type: e, data: t[0] }, { transfer: t[1] });
    }
  },
  Yc = class extends Vt {
    #e;
    #t;
    constructor(e) {
      (super(),
        N(
          qc,
          `Failed to open a WorkerChannel: Service Worker is not supported in this environment.`,
        ),
        (this.#e = e.getWorker),
        (this.#t = new AbortController()),
        navigator.serviceWorker.addEventListener(
          `message`,
          async (e) => {
            let t = await this.#e();
            (e.source == null || e.source === t) &&
              e.data &&
              Mo(e.data) &&
              `type` in e.data &&
              this.emit(new Jc(e));
          },
          { signal: this.#t.signal },
        ));
    }
    postMessage(e) {
      (N(
        qc,
        `Failed to post message on a WorkerChannel: the Service Worker API is unavailable in this environment. This is likely an issue with MSW. Please report it on GitHub: https://github.com/mswjs/msw/issues`,
      ),
        this.#e().then((t) => {
          t.postMessage(e);
        }));
    }
    terminate() {
      (this.#t.abort(), this.removeAllListeners());
    }
  };
function Xc(e) {
  return new kn(e.url, { ...e });
}
function Zc(e) {
  location.href.startsWith(e.scope) ||
    F.warn(`Cannot intercept requests on this page because it's outside of the worker's scope ("${e.scope}"). If you wish to mock API requests on this page, you must resolve this scope issue.

- (Recommended) Register the worker at the root level ("/") of your application.
- Set the "Service-Worker-Allowed" response header to allow out-of-scope workers.`);
}
function Qc(e, t) {
  return (
    e.findWorker !== t.findWorker ||
    e.serviceWorker.url !== t.serviceWorker.url ||
    JSON.stringify(e.serviceWorker.options) !== JSON.stringify(t.serviceWorker.options)
  );
}
var $c = class e extends ws {
    static #e;
    static async from(t) {
      return (
        e.#e == null
          ? (e.#e = new e(t))
          : Qc(e.#e.#t, t) && (await e.#e.terminate(), (e.#e = new e(t))),
        e.#e
      );
    }
    #t;
    #n;
    #r;
    #i;
    #a;
    #o;
    #s;
    workerPromise;
    #c;
    #l;
    constructor(e) {
      (super(),
        N(
          Vc(),
          `Failed to use Service Worker as the network source: the Service Worker API is not supported in this environment`,
        ),
        (this.#t = e),
        (this.#r = new Map()),
        (this.#c = Promise.withResolvers()),
        (this.workerPromise = this.#c.promise),
        (this.#l = `pending`),
        (this.#i = new Yc({ getWorker: () => this.workerPromise.then(([e]) => e) })));
    }
    async enable(e) {
      ((this.#n = e),
        this.#i.removeAllListeners(),
        this.#r.clear(),
        (this.#a = new AbortController()));
      let [t, n] = await this.#u();
      if (t.state !== `activated`) {
        let e = new AbortController(),
          n = Promise.withResolvers();
        (n.promise.then(() => e.abort()),
          t.addEventListener(
            `statechange`,
            () => {
              t.state === `activated` && n.resolve();
            },
            { signal: e.signal },
          ),
          await n.promise);
      }
      this.#i.postMessage(`MOCK_ACTIVATE`);
      let r = Promise.withResolvers();
      return (
        (this.#o = r.promise),
        this.#i.once(`MOCKING_ENABLED`, (e) => {
          r.resolve(e.data.client);
        }),
        await r.promise,
        this.#n?.quiet || this.#g(),
        n
      );
    }
    async disable() {
      (this.#a?.abort(), (this.#a = void 0));
      let e = Promise.withResolvers();
      (this.#i.once(`CLIENT_CLOSED`, () => e.resolve()),
        this.#i.postMessage(`CLIENT_CLOSE`),
        await e.promise,
        this.#n?.quiet || this.#_());
    }
    async terminate() {
      if (
        (this.#s != null && (clearInterval(this.#s), (this.#s = void 0)),
        this.#r.clear(),
        this.#i.terminate(),
        this.#a?.abort(),
        (this.#a = void 0),
        this.#l === `fulfilled`)
      ) {
        let [, e] = await this.workerPromise;
        await e.unregister();
      }
      e.#e === this && (e.#e = void 0);
    }
    async #u() {
      this.#s && clearInterval(this.#s);
      let e = this.#t.serviceWorker.url,
        [t, n] = await Kc(e, this.#t.serviceWorker.options, this.#t.findWorker || this.#m);
      if (t == null) {
        let t = this.#t?.findWorker
          ? F.formatMessage(
              `Failed to locate the Service Worker registration using a custom "findWorker" predicate.

Please ensure that the custom predicate properly locates the Service Worker registration at "%s".
More details: https://mswjs.io/docs/api/setup-worker/start#findworker
     `,
              e,
            )
          : F.formatMessage(
              `Failed to locate the Service Worker registration.

This most likely means that the worker script URL "%s" cannot resolve against the actual public hostname (%s). This may happen if your application runs behind a proxy, or has a dynamic hostname.

Please consider using a custom "serviceWorker.url" option to point to the actual worker script location, or a custom "findWorker" option to resolve the Service Worker registration manually. More details: https://mswjs.io/docs/api/setup-worker/start`,
              e,
              location.host,
            );
        throw Error(t);
      }
      return (
        this.#l === `pending`
          ? (this.#c.resolve([t, n]), (this.#l = `fulfilled`))
          : ((this.#c = Promise.withResolvers()),
            this.#c.resolve([t, n]),
            (this.workerPromise = this.#c.promise)),
        this.#i.on(`REQUEST`, this.#d.bind(this)),
        this.#i.on(`RESPONSE`, this.#f.bind(this)),
        this.#i.on(`REQUEST_ERROR`, this.#p.bind(this)),
        window.addEventListener(
          `pagehide`,
          (e) => {
            e.persisted ||
              (t.state !== `redundant` && this.#i.postMessage(`CLIENT_CLOSE`),
              clearInterval(this.#s),
              window.postMessage({ type: `msw/worker:stop` }));
          },
          { signal: this.#a?.signal },
        ),
        await this.#h().catch((e) => {
          (F.error(
            `Error while checking the worker script integrity. Please report this on GitHub (https://github.com/mswjs/msw/issues) and include the original error below.`,
          ),
            console.error(e));
        }),
        (this.#s = window.setInterval(() => {
          this.#i.postMessage(`KEEPALIVE_REQUEST`);
        }, 5e3)),
        this.#n?.quiet || Zc(n),
        [t, n]
      );
    }
    async #d(e) {
      let t = Xc(e.data);
      Ao.cache.set(t, t.clone());
      let n = new el({ event: e, request: t });
      (this.#r.set(e.data.id, n), await this.queue(n));
    }
    async #f(e) {
      let { request: t, response: n, isMockedResponse: r } = e.data,
        i = this.#r.get(t.id);
      if (n.type?.includes(`opaque`)) {
        (this.#r.delete(t.id), i?.events.removeAllListeners());
        return;
      }
      if ((this.#r.delete(t.id), i == null)) return;
      let a = Xc(t),
        o =
          n.status === 0
            ? Response.error()
            : new Mn(Mn.isResponseWithBody(n.status) ? n.body : null, { ...n, url: t.url });
      try {
        i.events.emit(
          new Vs(r ? `response:mocked` : `response:bypass`, {
            requestId: i.data.id,
            request: a,
            response: o,
            isMockedResponse: r,
          }),
        );
      } finally {
        i.events.removeAllListeners();
      }
    }
    #p(e) {
      let { request: t } = e.data,
        n = this.#r.get(t.id);
      (this.#r.delete(t.id), n?.events.removeAllListeners());
    }
    #m = (e, t) => e === t;
    async #h() {
      let e = Promise.withResolvers();
      return (
        this.#i.postMessage(`INTEGRITY_CHECK_REQUEST`),
        this.#i.once(`INTEGRITY_CHECK_RESPONSE`, (t) => {
          let { checksum: n, packageVersion: r } = t.data;
          (n !== `0bd5af64c8dc112df5e0c5e9c8a2b15a` &&
            F.warn(`The currently registered Service Worker has been generated by a different version of MSW (${r}) and may not be fully compatible with the installed version.

It's recommended you update your worker script by running this command:

  \u2022 npx msw init <PUBLIC_DIR>

You can also automate this process and make the worker script update automatically upon the library installations. Read more: https://mswjs.io/docs/cli/init.`),
            e.resolve());
        }),
        e.promise
      );
    }
    async #g() {
      if (this.#l === `rejected`) return;
      N(
        this.#o != null,
        `[ServiceWorkerSource] Failed to print a start message: client confirmation not received`,
      );
      let e = await this.#o,
        [t, n] = await this.workerPromise;
      (console.groupCollapsed(
        `%c${F.formatMessage(`Mocking enabled.`)}`,
        `color:orangered;font-weight:bold;`,
      ),
        console.log(
          `%cDocumentation: %chttps://mswjs.io/docs`,
          `font-weight:bold`,
          `font-weight:normal`,
        ),
        console.log(`Found an issue? https://github.com/mswjs/msw/issues`),
        console.log(`Worker script URL:`, t.scriptURL),
        console.log(`Worker scope:`, n.scope),
        e && console.log(`Client ID: %s (%s)`, e.id, e.frameType),
        console.groupEnd());
    }
    #_() {
      console.log(`%c${F.formatMessage(`Mocking disabled.`)}`, `color:orangered;font-weight:bold;`);
    }
  },
  el = class extends Us {
    #e;
    constructor(e) {
      (super({ request: e.request }), (this.#e = e.event));
    }
    passthrough() {
      this.#e.postMessage(`PASSTHROUGH`, {
        request: { headers: Array.from(this.data.request.headers) },
      });
    }
    respondWith(e) {
      e && this.#t(e);
    }
    errorWith(e) {
      if (e instanceof Response) return this.respondWith(e);
      F.warn(
        `Uncaught exception in the request handler for "%s %s". This exception has been gracefully handled as a 500 response, however, it's strongly recommended to resolve this error, as it indicates a mistake in your code. If you wish to mock an error response, please see this guide: https://mswjs.io/docs/http/mocking-responses/error-responses`,
        this.data.request.method,
        this.data.request.url,
      );
      let t = e instanceof Error ? e : Error(e?.toString() || `Request failure`);
      this.respondWith(
        Fo.json(
          { name: t.name, message: t.message, stack: t.stack },
          { status: 500, statusText: `Request Handler Error` },
        ),
      );
    }
    async #t(e) {
      let t,
        n,
        r = Uc(e);
      (Hc()
        ? ((t = e.body), (n = e.body == null ? void 0 : [e.body]))
        : (t = e.body == null ? null : await e.clone().arrayBuffer()),
        this.#e.postMessage(`MOCK_RESPONSE`, { ...r, body: t }, n));
    }
  },
  tl = class extends Js {
    #e;
    constructor() {
      super({ interceptors: [new Tc(), new Bc()] });
    }
    enable(e) {
      ((this.#e = e), super.enable(), this.#e?.quiet || this.#t());
    }
    disable() {
      (super.disable(), this.#e?.quiet || this.#n());
    }
    #t() {
      (console.groupCollapsed(
        `%c${F.formatMessage(`Mocking enabled (fallback mode).`)}`,
        `color:orangered;font-weight:bold;`,
      ),
        console.log(
          `%cDocumentation: %chttps://mswjs.io/docs`,
          `font-weight:bold`,
          `font-weight:normal`,
        ),
        console.log(`Found an issue? https://github.com/mswjs/msw/issues`),
        console.groupEnd());
    }
    #n() {
      console.log(`%c${F.formatMessage(`Mocking disabled.`)}`, `color:orangered;font-weight:bold;`);
    }
  },
  nl = `/mockServiceWorker.js`;
function rl(...e) {
  N(!kt(), F.formatMessage('Failed to execute `setupWorker` in a non-browser environment'));
  let t = Ns({ sources: [], handlers: e });
  return {
    get readyState() {
      return t.readyState;
    },
    async start(e) {
      N(
        t.readyState === 0,
        F.formatMessage(
          `Failed to call "worker.start()": the worker is already started. Remove the redundant "worker.start()" call.`,
        ),
      );
      let n = Vc()
        ? await $c.from({
            serviceWorker: {
              url: e?.serviceWorker?.url?.toString() || nl,
              options: e?.serviceWorker?.options,
            },
            findWorker: e?.findWorker,
          })
        : new tl();
      if (
        (t.configure({
          sources: [n, new Js({ interceptors: [new fs()] })],
          onUnhandledFrame: e?.onUnhandledFrame ?? `warn`,
          context: { quiet: e?.quiet },
        }),
        await t.enable(),
        n instanceof $c)
      ) {
        let [, e] = await n.workerPromise;
        return e;
      }
    },
    async stop() {
      (await t.disable(), window.postMessage({ type: `msw/worker:stop` }));
    },
    events: t.events,
    use: t.use.bind(t),
    resetHandlers: t.resetHandlers.bind(t),
    restoreHandlers: t.restoreHandlers.bind(t),
    listHandlers: t.listHandlers.bind(t),
  };
}
function il(e = `/mockServiceWorker.js`) {
  return {
    sources: [
      Vc() ? new $c({ serviceWorker: { url: e } }) : new tl(),
      new Js({ interceptors: [new fs()] }),
    ],
    onUnhandledFrame: `warn`,
  };
}
il();
var al = (() => {
  let e = function () {};
  return ((e.prototype = Object.create(null)), e);
})();
function ol(e, t) {
  let n = new al(),
    r = e.length;
  if (r < 2) return n;
  let i = t?.decode ?? ul,
    a = 0;
  do {
    let t = cl(e, a, r);
    if (t === r) break;
    let o = sl(e, a, r);
    if (t > o) {
      a = e.lastIndexOf(`;`, t - 1) + 1;
      continue;
    }
    let s = ll(e, a, t);
    (n[s] === void 0 && (n[s] = i(ll(e, t + 1, o))), (a = o + 1));
  } while (a < r);
  return n;
}
function sl(e, t, n) {
  let r = e.indexOf(`;`, t);
  return r === -1 ? n : r;
}
function cl(e, t, n) {
  let r = e.indexOf(`=`, t);
  return r === -1 ? n : r;
}
function ll(e, t, n) {
  if (t === n) return ``;
  let r = t,
    i = n;
  do {
    let t = e.charCodeAt(r);
    if (t !== 32 && t !== 9) break;
  } while (++r < i);
  for (; i > r;) {
    let t = e.charCodeAt(i - 1);
    if (t !== 32 && t !== 9) break;
    i--;
  }
  return e.slice(r, i);
}
function ul(e) {
  if (e.indexOf(`%`) === -1) return e;
  try {
    return decodeURIComponent(e);
  } catch {
    return e;
  }
}
function dl(e) {
  return e < 300 ? `#69AB32` : e < 400 ? `#F0BB4B` : `#E95F5D`;
}
async function fl(e) {
  let t = await e.clone().text();
  return {
    url: new URL(e.url),
    method: e.method,
    headers: Object.fromEntries(e.headers.entries()),
    body: t,
  };
}
async function pl(e) {
  let t = e.clone(),
    n = await t.text(),
    r = t.status || 200;
  return {
    status: r,
    statusText: t.statusText || fo[r] || `OK`,
    headers: Object.fromEntries(t.headers.entries()),
    body: n,
  };
}
function ml(e) {
  let t = ol(e),
    n = {};
  for (let e in t) t[e] !== void 0 && (n[e] = t[e]);
  return n;
}
function hl() {
  return ml(document.cookie);
}
function gl(e) {
  switch (e.credentials) {
    case `same-origin`:
      return typeof location < `u` && location.origin === new URL(e.url).origin;
    case `include`:
      return !0;
    default:
      return !1;
  }
}
function _l() {
  return typeof document > `u` ? {} : hl();
}
function vl(e) {
  let t = e.headers.get(`cookie`),
    n = t ? ml(t) : {};
  if (Do === null || !gl(e)) return n;
  let r = _l(),
    i = Do.getCookies(e.url),
    a = Object.fromEntries(i.map((e) => [e.key, e.value]));
  return { ...r, ...a, ...n };
}
var yl = class extends Ao {
  constructor(e, t, n, r) {
    let i = typeof t == `function` ? `[custom predicate]` : t;
    (super({
      info: { header: `${e}${i ? ` ${i}` : ``}`, path: t, method: e },
      resolver: n,
      options: r,
    }),
      this.checkRedundantQueryParameters());
  }
  checkRedundantQueryParameters() {
    let { method: e, path: t } = this.info;
    !t ||
      t instanceof RegExp ||
      typeof t == `function` ||
      (Ot(t) !== t &&
        F.warn(
          `Found a redundant usage of query parameters in the request handler URL for "${e} ${t}". Please match against a path instead and access query parameters using "new URL(request.url).searchParams" instead. Learn more: https://mswjs.io/docs/http/intercepting-requests#querysearch-parameters`,
        ));
  }
  async parse(e) {
    if (vo(e.request.method, `CONNECT`)) return { match: { matches: !1, params: {} }, cookies: {} };
    let t = new URL(e.request.url),
      n = vl(e.request);
    if (typeof this.info.path == `function`) {
      let t = await this.info.path({ request: e.request, cookies: n });
      return { match: typeof t == `boolean` ? { matches: t, params: {} } : t, cookies: n };
    }
    return {
      match: this.info.path
        ? Co(t, this.info.path, e.resolutionContext?.baseUrl)
        : { matches: !1, params: {} },
      cookies: n,
    };
  }
  async predicate(e) {
    let t = this.matchMethod(e.request.method),
      n = e.parsedResult.match.matches;
    return t && n;
  }
  matchMethod(e) {
    return this.info.method instanceof RegExp ? this.info.method.test(e) : vo(this.info.method, e);
  }
  extendResolverArgs(e) {
    return { params: e.parsedResult.match?.params || {}, cookies: e.parsedResult.cookies };
  }
  async log(e) {
    let t = wo(e.request.url),
      n = await fl(e.request),
      r = await pl(e.response),
      i = dl(r.status);
    (console.groupCollapsed(
      F.formatMessage(`${yo()} ${e.request.method} ${t} (%c${r.status} ${r.statusText}%c)`),
      `color:${i}`,
      `color:inherit`,
    ),
      console.log(`Request`, n),
      console.log(`Handler:`, this),
      console.log(`Response`, r),
      console.groupEnd());
  }
};
function bl(e) {
  return (t, n, r = {}) => new yl(e, t, n, r);
}
var xl = {
    all: bl(/.+/),
    head: bl(`HEAD`),
    get: bl(`GET`),
    post: bl(`POST`),
    put: bl(`PUT`),
    delete: bl(`DELETE`),
    patch: bl(`PATCH`),
    options: bl(`OPTIONS`),
  },
  I = e(t(), 1),
  Sl = (e) => e.type === `checkbox`,
  Cl = (e) => e.type === `file`,
  wl = (e) => e instanceof Date,
  L = (e) => e == null,
  Tl = (e) => typeof e == `object`,
  R = (e) => !L(e) && !Array.isArray(e) && Tl(e) && !wl(e),
  El = (e) =>
    R(e) && e.target
      ? Sl(e.target)
        ? e.target.checked
        : Cl(e.target)
          ? e.target.files
          : e.target.value
      : e,
  Dl = /[.[\]'"]/,
  Ol = (e) => e.split(Dl).filter(Boolean),
  kl = (e, t) =>
    t.split(`.`).some((t, n, r) => !isNaN(Number(t)) && e.has(r.slice(0, n).join(`.`))),
  Al = typeof window < `u` && window.HTMLElement !== void 0 && typeof document < `u`;
function z(e) {
  if (typeof e != `object` || !e) return e;
  if (e instanceof Date) return new Date(e);
  let t = typeof Blob < `u` && e instanceof Blob,
    n = typeof FileList < `u` && e instanceof FileList;
  if (Al && (t || n)) return e;
  let r = Array.isArray(e),
    i = Object.getPrototypeOf(e);
  if (!r && i && i.constructor !== Object) return e;
  let a = r ? Array(e.length) : Object.create(i);
  for (let t in e) Object.prototype.hasOwnProperty.call(e, t) && (a[t] = z(e[t]));
  return a;
}
var jl = {
    BLUR: `blur`,
    FOCUS_OUT: `focusout`,
    CHANGE: `change`,
    SUBMIT: `submit`,
    TRIGGER: `trigger`,
    VALID: `valid`,
  },
  Ml = {
    onBlur: `onBlur`,
    onChange: `onChange`,
    onSubmit: `onSubmit`,
    onTouched: `onTouched`,
    all: `all`,
  },
  B = {
    max: `max`,
    min: `min`,
    maxLength: `maxLength`,
    minLength: `minLength`,
    pattern: `pattern`,
    required: `required`,
    validate: `validate`,
  },
  Nl = [B.required, B.min, B.max, B.minLength, B.maxLength, B.pattern, B.validate],
  Pl = `form`,
  Fl = `root`,
  Il = [`__proto__`, `constructor`, `prototype`],
  Ll = /^\w*$/,
  Rl = (e) => Ll.test(e),
  V = (e) => e === void 0,
  H = (e, t, n) => {
    if (!t || !R(e)) return n;
    let r = Rl(t) ? [t] : Ol(t);
    if (r.some((e) => Il.includes(e))) return n;
    let i = r.reduce((e, t) => (L(e) ? void 0 : e[t]), e);
    return V(i) || i === e ? (V(e[t]) ? n : e[t]) : i;
  },
  zl = (e) => typeof e == `boolean`,
  Bl = (e) => typeof e == `function`,
  U = (e, t, n) => {
    let r = -1,
      i = Rl(t) ? [t] : Ol(t),
      a = i.length,
      o = a - 1;
    for (; ++r < a;) {
      let t = i[r],
        a = n;
      if (r !== o) {
        let n = e[t];
        a = R(n) || Array.isArray(n) ? n : isNaN(+i[r + 1]) ? {} : [];
      }
      if (Il.includes(t)) return;
      ((e[t] = a), (e = e[t]));
    }
  },
  Vl = I.createContext(null);
Vl.displayName = `HookFormControlContext`;
var Hl = (e, t, n, r = !0) => {
    let i = {};
    for (let a in e)
      Object.defineProperty(i, a, {
        get: () => {
          let i = a;
          return (
            t._proxyFormState[i] !== Ml.all && (t._proxyFormState[i] = !r || Ml.all),
            n && (n[i] = !0),
            e[i]
          );
        },
      });
    return i;
  },
  Ul = typeof window < `u` ? I.useLayoutEffect : I.useEffect,
  Wl = (e) => {
    let t = e.constructor && e.constructor.prototype;
    return R(t) && t.hasOwnProperty(`isPrototypeOf`);
  },
  Gl = (e) => L(e) || !Tl(e),
  Kl = (e, t) => t.length === 0 && !Array.isArray(e) && Object.getPrototypeOf(e) !== null && !Wl(e);
function ql(e, t, n = !1, r = new WeakMap()) {
  if (e === t) return !0;
  if (Gl(e) || Gl(t)) return Object.is(e, t);
  if (wl(e) && wl(t)) return Object.is(e.getTime(), t.getTime());
  if (Array.isArray(e) && Array.isArray(t) && e.length !== t.length) return !1;
  let i = Object.keys(e),
    a = Object.keys(t);
  if (i.length !== a.length) return !1;
  if (Kl(e, i) || Kl(t, a)) return Object.is(e, t);
  if (!i.length && Array.isArray(e) !== Array.isArray(t)) return !1;
  let o = r.get(e);
  if (o && o.has(t)) return !0;
  if (o) o.add(t);
  else {
    let n = new WeakSet();
    (n.add(t), r.set(e, n));
  }
  for (let a of i) {
    let i = e[a];
    if (!Object.prototype.hasOwnProperty.call(t, a)) return !1;
    if (!n || a !== `ref`) {
      let e = t[a];
      if (
        (wl(i) && wl(e)) || ((R(i) || Array.isArray(i)) && (R(e) || Array.isArray(e)))
          ? !ql(i, e, n, r)
          : !Object.is(i, e)
      )
        return !1;
    }
  }
  return !0;
}
var Jl = ({ defaultValues: e, ...t }) => ({ ...z(t), defaultValues: e });
function Yl(e, t = z) {
  let n = I.useRef(!1),
    r = I.useRef(!1),
    i = I.useRef(void 0),
    a = I.useRef(0);
  return (
    a.current++,
    !r.current && e && ((r.current = !0), (i.current = t(e()))),
    {
      resyncIfNeeded: I.useCallback((e, t, o) => {
        if (e && (n.current || (r.current && a.current > 1))) {
          let e = t();
          ql(i.current, e) || o(e);
        }
        n.current = !0;
      }, []),
      snapshot: I.useCallback(
        (e, n) => {
          e && (i.current = t(n()));
        },
        [t],
      ),
    }
  );
}
var W = (e) => typeof e == `string`,
  Xl = (e, t, n, r, i) =>
    W(e)
      ? (r && t.watch.add(e), H(n, e, i))
      : Array.isArray(e)
        ? e.map((e) => (r && t.watch.add(e), H(n, e, H(i, e))))
        : (r && (t.watchAll = !0), n),
  Zl = (e) => ({
    isOnSubmit: !e || e === Ml.onSubmit,
    isOnBlur: e === Ml.onBlur,
    isOnChange: e === Ml.onChange,
    isOnAll: e === Ml.all,
    isOnTouch: e === Ml.onTouched,
  }),
  Ql = (e, t, n) => {
    if (n) return !1;
    if (t.watchAll || t.watch.has(e)) return !0;
    for (let n of t.watch) if (e.startsWith(n) && e.charAt(n.length) === `.`) return !0;
    return !1;
  },
  $l = (e, t, n) => {
    for (let r of n || Object.keys(e)) {
      if (r === `_f`) continue;
      let i = n ? H(e, r) : e[r];
      if (i) {
        let { _f: e } = i;
        if (e) {
          let n = e.refs?.find((e) => !e.disabled);
          if ((n && t(n, e.name)) || (e.ref && t(e.ref, e.name)) || $l(i, t)) return !0;
        } else if ((R(i) || Array.isArray(i)) && $l(i, t)) return !0;
      }
    }
  },
  eu = (e, t, n) => {
    let r = H(e, n),
      i = Array.isArray(r) ? r : [];
    return (U(i, Fl, H(t[n], Fl, t[n])), U(e, n, i), e);
  },
  G = (e) => R(e) && !Object.keys(e).length,
  tu = (e) => {
    if (!Al) return !1;
    let t = e ? e.ownerDocument : 0;
    return e instanceof (t && t.defaultView ? t.defaultView.HTMLElement : HTMLElement);
  },
  nu = (e) => e.type === `radio`,
  ru = (e) => e instanceof RegExp,
  iu = (e, t, n, r, i) =>
    t ? { ...n[e], types: { ...(n[e] && n[e].types ? n[e].types : {}), [r]: i || !0 } } : {},
  au = { value: !1, isValid: !1 },
  ou = { value: !0, isValid: !0 },
  su = (e) => {
    if (!Array.isArray(e)) return au;
    if (e.length > 1) {
      let t = e.filter((e) => e && e.checked && !e.disabled).map((e) => e.value);
      return { value: t, isValid: !!t.length };
    }
    let t = e[0];
    return !t || !t.checked || t.disabled
      ? au
      : !t.attributes || !(`value` in t.attributes) || V(t.value) || t.value === ``
        ? ou
        : { value: t.value, isValid: !0 };
  },
  cu = { isValid: !1, value: null },
  lu = (e) =>
    Array.isArray(e)
      ? e.reduce(
          (e, t) => (t && t.checked && !t.disabled ? { isValid: !0, value: t.value } : e),
          cu,
        )
      : cu;
function uu(e, t, n = `validate`) {
  if (W(e) || (Array.isArray(e) && e.length && e.every(W)) || (zl(e) && !e))
    return { type: n, message: W(e) ? e : ``, ref: t };
}
var du = (e) => (R(e) && !ru(e) ? e : { value: e, message: `` }),
  fu = async (e, t, n, r, i, a) => {
    let {
        ref: o,
        refs: s,
        required: c,
        maxLength: l,
        minLength: u,
        min: d,
        max: f,
        pattern: p,
        validate: m,
        name: h,
        valueAsNumber: g,
        mount: _,
        _c: ee,
      } = e._f,
      v = H(n, h);
    if (!_ || t.has(h)) return {};
    let te = s ? s[0] : o,
      y = (e) => {
        if (i && te.reportValidity) {
          let t = zl(e) ? `` : e || ``;
          (s
            ? s.forEach((e) => Bl(e.setCustomValidity) && e.setCustomValidity(t))
            : te.setCustomValidity(t),
            te.reportValidity());
        }
      },
      b = {},
      ne = !ee && nu(o),
      x = !ee && Sl(o),
      S = ne || x,
      re =
        ((g || Cl(o)) && V(o.value) && V(v)) ||
        (tu(o) && o.value === `` && !ee) ||
        v === `` ||
        (Array.isArray(v) && !v.length),
      C = iu.bind(null, h, r, b),
      ie = (e, t, n, r = B.maxLength, i = B.minLength) => {
        let a = e ? t : n;
        b[h] = { type: e ? r : i, message: a, ref: o, ...C(e ? r : i, a) };
      };
    if (
      a
        ? !Array.isArray(v) || !v.length
        : c &&
          ((!S && (re || L(v))) || (zl(v) && !v) || (x && !su(s).isValid) || (ne && !lu(s).isValid))
    ) {
      let { value: e, message: t } = W(c) ? { value: !!c, message: c } : du(c);
      if (e && ((b[h] = { type: B.required, message: t, ref: te, ...C(B.required, t) }), !r))
        return (y(t), b);
    }
    if (!re && (!L(d) || !L(f))) {
      let e,
        t,
        n = du(f),
        i = du(d);
      if (!L(v) && !wl(v) && !isNaN(v)) {
        let r = (!ee && o.valueAsNumber) || (v && +v);
        (L(n.value) || (e = r > n.value), L(i.value) || (t = r < i.value));
      } else {
        let r = (!ee && o.valueAsDate) || new Date(v),
          a = (e) => new Date(new Date().toDateString() + ` ` + e),
          s = o.type == `time`,
          c = o.type == `week`;
        (W(n.value) && v && (e = s ? a(v) > a(n.value) : c ? v > n.value : r > new Date(n.value)),
          W(i.value) && v && (t = s ? a(v) < a(i.value) : c ? v < i.value : r < new Date(i.value)));
      }
      if ((e || t) && (ie(!!e, n.message, i.message, B.max, B.min), !r))
        return (y(b[h].message), b);
    }
    if ((!L(l) || !L(u)) && !re && (W(v) || (a && Array.isArray(v)))) {
      let e = du(l),
        t = du(u),
        n = !L(e.value) && v.length > +e.value,
        i = !L(t.value) && v.length < +t.value;
      if ((n || i) && (ie(n, e.message, t.message), !r)) return (y(b[h].message), b);
    }
    if (p && !re && W(v)) {
      let { value: e, message: t } = du(p);
      if (
        ru(e) &&
        !v.match(e) &&
        ((b[h] = { type: B.pattern, message: t, ref: o, ...C(B.pattern, t) }), !r)
      )
        return (y(t), b);
    }
    if (m) {
      if (Bl(m)) {
        let e = uu(await m(v, n), te);
        if (e && ((b[h] = { ...e, ...C(B.validate, e.message) }), !r)) return (y(e.message), b);
      } else if (R(m)) {
        let e = {};
        for (let t in m) {
          if (!G(e) && !r) break;
          let i = uu(await m[t](v, n), te, t);
          i && ((e = { ...i, ...C(t, i.message) }), r || y(i.message), r && (b[h] = e));
        }
        if (!G(e) && ((b[h] = { ref: te, ...e }), !r)) return b;
      }
    }
    let w = b[h];
    return (y(!w || w.message), b);
  },
  pu = (e) => (Array.isArray(e) ? e : [e]),
  mu = (e) => (Array.isArray(e) ? e.filter(Boolean) : []);
function hu(e, t) {
  let n = t.length - 1,
    r = 0;
  for (; r < n;) {
    if (L(e)) {
      e = void 0;
      break;
    }
    ((e = e[t[r]]), r++);
  }
  return e;
}
function gu(e) {
  for (let t in e) if (e.hasOwnProperty(t) && !V(e[t])) return !1;
  return !0;
}
function K(e, t) {
  if (!R(e) && !Array.isArray(e)) return e;
  if (W(t) && Object.prototype.hasOwnProperty.call(e, t)) return (delete e[t], e);
  let n = Array.isArray(t) ? t : Rl(t) ? [t] : Ol(t);
  if (n.some((e) => Il.includes(String(e)))) return e;
  let r = n.length === 1 ? e : hu(e, n),
    i = n.length - 1,
    a = n[i];
  return (
    r && (R(r) || Array.isArray(r)) && delete r[a],
    i !== 0 && ((R(r) && G(r)) || (Array.isArray(r) && gu(r))) && K(e, n.slice(0, -1)),
    e
  );
}
var _u = () => {
  let e = new Set(),
    t = 0;
  return {
    get observers() {
      return Array.from(e);
    },
    next: (n) => {
      let r = e;
      t++;
      for (let e of r) e.next && e.next(n);
      r === e && t--;
    },
    subscribe: (n) => (
      e.add(n),
      {
        unsubscribe: () => {
          ((t &&= ((e = new Set(e)), 0)), e.delete(n));
        },
      }
    ),
    unsubscribe: () => {
      ((e = new Set()), (t = 0));
    },
  };
};
function vu(e, t) {
  let n = Array.isArray(e) ? [] : {};
  for (let r in e)
    if (Object.prototype.hasOwnProperty.call(e, r)) {
      let i = e[r],
        a = t[r];
      i && (R(i) || Array.isArray(i)) && a ? (n[r] = vu(i, a)) : e[r] && (n[r] = a);
    }
  return n;
}
var yu = (e, t) => e !== null && Tl(e) && Object.prototype.hasOwnProperty.call(e, t),
  bu = (e, t) => {
    if (!t) return !1;
    let n = e;
    for (let r of Rl(t) ? [t] : Ol(t)) {
      if (!yu(n, r)) return yu(e, t);
      n = n[r];
    }
    return !0;
  },
  xu = (e) => e.type === `select-multiple`,
  Su = (e) => {
    let t = [...e.options];
    return !e.multiple && e.size < 2 && !t.some((e) => e.defaultSelected)
      ? e.selectedIndex !==
          t.findIndex((e) => !e.disabled && !e.parentElement?.matches(`optgroup[disabled]`))
      : t.some((e) => e.selected !== e.defaultSelected);
  },
  Cu = (e) =>
    Sl(e)
      ? e.checked !== e.defaultChecked
      : e.type === `select-one` || xu(e)
        ? Su(e)
        : !nu(e) &&
          e.type !== `range` &&
          e.type !== `color` &&
          `defaultValue` in e &&
          e.value !== e.defaultValue,
  wu = (e) => nu(e) || Sl(e),
  Tu = (e) => tu(e) && e.isConnected;
function Eu(e) {
  return Array.isArray(e) || R(e);
}
function Du(e, t, n = ``, r = []) {
  for (let i in e) {
    let a = n ? `${n}.${i}` : i,
      o = e[i];
    Eu(o) && Eu(H(t, a)) ? Du(o, t, a, r) : o && r.push(a);
  }
  return r;
}
var Ou = (e) => {
  for (let t in e) if (Bl(e[t])) return !0;
  return !1;
};
function ku(e) {
  return Array.isArray(e) || (R(e) && !Ou(e));
}
function Au(e) {
  return !!(e && `_f` in e);
}
function ju(e) {
  return Array.isArray(e) ? !e.some((e) => !V(e)) : !Object.keys(e).length;
}
function Mu(e, t) {
  Array.isArray(e) ? (e[t] = void 0) : delete e[t];
}
function Nu(e, t = {}, n) {
  for (let r in e) {
    let i = e[r],
      a = n && n[r];
    ku(i) && (!Array.isArray(i) || !Au(a))
      ? ((t[r] = Array.isArray(i) ? [] : {}), Nu(i, t[r], a), ju(t[r]) && Mu(t, r))
      : V(i) || (t[r] = !0);
  }
  return t;
}
function Pu(e, t, n, r) {
  n ||= Nu(t, Array.isArray(L(t) ? e : t) ? [] : {}, r);
  for (let i in e) {
    let a = e[i],
      o = r && r[i];
    ku(a) && (!Array.isArray(a) || !Au(o))
      ? (V(t) || Gl(n[i])
          ? (n[i] = Nu(a, Array.isArray(a) ? [] : {}, o))
          : Pu(a, L(t) ? {} : t[i], n[i], o),
        ju(n[i]) && Mu(n, i))
      : ql(a, L(t) ? void 0 : t[i])
        ? Mu(n, i)
        : (n[i] = !0);
  }
  return n;
}
var Fu = (e, t) => {
    let n = t.split(`.`),
      r = [],
      i = n[0];
    for (let t = 1; t < n.length; i += `.` + n[t++])
      !isNaN(+n[t]) && e.has(i) && r.push(`${i}.${n[t]}`);
    return r;
  },
  Iu = (e, { valueAsNumber: t, valueAsDate: n, setValueAs: r }) =>
    V(e) ? e : t ? (e === `` ? NaN : e && +e) : n && W(e) ? new Date(e) : r ? r(e) : e;
function Lu(e) {
  let t = e.ref;
  return Cl(t)
    ? t.files
    : nu(t)
      ? lu(e.refs).value
      : xu(t)
        ? [...t.selectedOptions]
            .filter((e) => !e.disabled && !e.closest?.call(e, `optgroup[disabled]`))
            .map(({ value: e }) => e)
        : Sl(t)
          ? su(e.refs).value
          : Iu(t.value, e);
}
var Ru = (e, t, n, r) => {
    let i = {};
    for (let n of e) {
      let e = H(t, n);
      e && U(i, n, z(e._f));
    }
    return { criteriaMode: n, names: [...e], fields: i, shouldUseNativeValidation: r };
  },
  zu = (e) => (V(e) ? e : ru(e) ? e.source : R(e) ? (ru(e.value) ? e.value.source : e.value) : e),
  Bu = `AsyncFunction`,
  Vu = (e) => {
    if (!e || !e.validate) return !1;
    if (Bl(e.validate)) return e.validate.constructor.name === Bu;
    if (R(e.validate)) {
      for (let t in e.validate) if (e.validate[t].constructor.name === Bu) return !0;
    }
    return !1;
  },
  Hu = (e) =>
    e.mount &&
    (e.required ||
      (!V(e.required) && e.required !== !1) ||
      !V(e.min) ||
      !V(e.max) ||
      !V(e.maxLength) ||
      !V(e.minLength) ||
      e.pattern ||
      e.validate);
function Uu(e, t, n) {
  let r = H(e, n);
  if ((r && (r.type || r.message)) || Array.isArray(r)) return { error: r, name: n };
  let i = n.split(`.`);
  for (; i.length;) {
    let r = i.join(`.`),
      a = H(t, r),
      o = H(e, r);
    if (a && !Array.isArray(a) && n !== r) return { name: n };
    if (o && o.type) return { name: r, error: o };
    if (o && o.root && o.root.type) return { name: `${r}.root`, error: o.root };
    i.pop();
  }
  return { name: n };
}
var Wu = (e, t, n) => {
    let r = Object.keys(e).filter((e) => e !== `name`);
    return (
      !r.length ||
      (n && r.length >= Object.keys(t).length) ||
      r.find((e) => t[e] === (!n || Ml.all))
    );
  },
  Gu = (e, t, n) => (n ? e === t || e.startsWith(t + `.`) : e.startsWith(t) || t.startsWith(e)),
  Ku = (e, t, n) => {
    if (!e || !t || e === t) return !0;
    if (!Array.isArray(e)) return Gu(e, t, n);
    for (let r of e) if (r && Gu(r, t, n)) return !0;
    return !1;
  },
  qu = (e, t, n, r, i) =>
    i.isOnAll
      ? !1
      : !n && i.isOnTouch
        ? !(t || e)
        : (n ? r.isOnBlur : i.isOnBlur)
          ? !e
          : !(n ? r.isOnChange : i.isOnChange) || e,
  Ju = (e, t) => {
    let n = H(e, t);
    !mu(n).length && !(n && n.root) && K(e, t);
  },
  Yu = { mode: Ml.onSubmit, reValidateMode: Ml.onChange, shouldFocusError: !0 },
  Xu = (e, t) => {
    for (let t in e) delete e[t];
    Object.assign(e, t);
  },
  Zu = {
    submitCount: 0,
    isDirty: !1,
    isReady: !1,
    isValidating: !1,
    isSubmitted: !1,
    isSubmitting: !1,
    isSubmitSuccessful: !1,
    isValid: !1,
    touchedFields: {},
    dirtyFields: {},
    validatingFields: {},
  };
function Qu(e = {}) {
  let t = { ...Yu, ...e },
    n = {
      ...z(Zu),
      isLoading: Bl(t.defaultValues),
      errors: z(t.errors) || {},
      disabled: t.disabled || !1,
    },
    r = {},
    i = ((R(t.defaultValues) || R(t.values)) && z(t.defaultValues || t.values)) || {},
    a = t.shouldUnregister ? {} : z(i),
    o = { action: !1, actionArrayLengths: new Map(), mount: !1, watch: !1, keepIsValid: !1 },
    s = !1,
    c = {
      mount: new Set(),
      disabled: new Set(),
      unMount: new Set(),
      array: new Set(),
      watch: new Set(),
      registerName: new Set(),
    },
    l = {},
    u = {},
    d = new Set(),
    f = Zl(t.mode),
    p = Zl(t.reValidateMode),
    m = {
      isDirty: !1,
      dirtyFields: !1,
      validatingFields: !1,
      touchedFields: !1,
      isValidating: !1,
      isValid: !1,
      errors: !1,
    },
    h = { ...m },
    g = {},
    _ = (...e) => e.some((e) => h[e] || g[e]),
    ee = (e) => {
      for (let t of d) if (Ku(t.name, e, t.exact)) return !0;
      return !1;
    },
    v = { array: _u(), state: _u() },
    te = 0,
    y = 0,
    b = 0,
    ne = 0,
    x = {},
    S = t.criteriaMode === Ml.all,
    re = (e, t) => (n) => {
      (clearTimeout(u[e]), (u[e] = setTimeout(t, n)));
    },
    C = (e) => {
      (clearTimeout(u[e]), delete u[e], delete l[e]);
    },
    ie = (e) => {
      C(e);
      let t = `${e}.`;
      for (let e of Object.keys(l)) e.startsWith(t) && C(e);
    },
    w = async (e) => {
      if (!o.keepIsValid && !t.disabled && (_(`isValid`) || e)) {
        let i = ++te,
          a = b,
          o;
        if (
          (t.resolver
            ? ((o = G((await he()).errors)), i === te && oe())
            : (o = await _e({ fields: r, onlyCheckValid: !0, eventType: jl.VALID })),
          i !== te)
        )
          return;
        if (a !== b) return w(e);
        o !== n.isValid && v.state.next({ isValid: o });
      }
    },
    ae = (e, t) => {
      let r = [...e];
      if (!r.some((e) => e && (t ? H(n.validatingFields, e) !== !0 : bu(n.validatingFields, e))))
        return;
      let i = z(n.validatingFields);
      for (let e of r) e && (t ? U(i, e, !0) : K(i, e));
      ql(n.validatingFields, i) || (n.validatingFields = i);
    },
    oe = (e, r) => {
      !t.disabled &&
        _(`isValidating`, `validatingFields`) &&
        (ae(e || c.mount, r),
        v.state.next({
          validatingFields: n.validatingFields,
          isValidating: !G(n.validatingFields),
        }));
    },
    se = () => {
      n.dirtyFields = Pu(i, a, void 0, r);
    },
    ce = (e, i = [], c, l, u = !0, d = !0) => {
      if (l && c && !t.disabled) {
        ((o.action = !0), (o.keepIsValid = !1));
        let t = H(r, e),
          a = t && t._f,
          f = a ? Object.assign([], t) : t;
        if (
          (o.actionArrayLengths.has(e) ||
            o.actionArrayLengths.set(e, Array.isArray(f) ? f.length : 0),
          d && Array.isArray(f))
        ) {
          let t = c(f, l.argA, l.argB) || f;
          a ? U(r, e, { ...t, _f: a }) : u && U(r, e, t);
        }
        let p = H(n.errors, e);
        if (d && Array.isArray(p)) {
          let t = p.root,
            r = c(p, l.argA, l.argB) || p;
          (t && (r.root = t),
            u && U(n.errors, e, r),
            Ju(n.errors, e),
            (n.errors = { ...n.errors }));
        }
        let m = H(n.touchedFields, e),
          h = d && Array.isArray(m);
        if (h) {
          let t = c(m, l.argA, l.argB);
          u && U(n.touchedFields, e, t);
        }
        let g = H(n.dirtyFields, e);
        if (d && Array.isArray(g)) {
          let t = c(g, l.argA, l.argB) || g;
          u && U(n.dirtyFields, e, t);
        }
        (_(`dirtyFields`) ? se() : (s = !0),
          v.state.next({
            name: e,
            isDirty: ye(e, i),
            dirtyFields: n.dirtyFields,
            ...(h && { touchedFields: n.touchedFields }),
            errors: n.errors,
            isValid: n.isValid,
          }));
      } else U(a, e, i);
    },
    le = (e, t) => {
      (U(n.errors, e, t), (n.errors = { ...n.errors }), v.state.next({ errors: n.errors }));
    },
    ue = (e) => {
      Object.keys(l).forEach(C);
      let t = !G(e);
      ((n.errors = z(e)),
        v.state.next({ errors: n.errors, ...(t ? { isValid: !1 } : {}) }),
        !t && o.mount && w());
    },
    T = (e) => (Rl(e) ? [e] : Ol(e)),
    de = (e) => {
      let t = T(e),
        n = a,
        r = i;
      for (let e = 0; e < t.length - 1; e++) {
        let i = t[e];
        if (((n = L(n) ? n : n[i]), (r = L(r) ? r : r[i]), n === null && r !== null)) return !0;
      }
      return !1;
    },
    fe = (e) => {
      if (!o.actionArrayLengths.size) return !1;
      let t = T(e),
        n = a,
        r = ``,
        i = -1,
        s = 0;
      for (let e = 0; e < t.length; e++) {
        if (L(n)) return !1;
        let a = t[e];
        if (((r = r ? `${r}.${a}` : a), Array.isArray(n) && +a >= n.length))
          return i === -1 ? !1 : e !== i || +a < s;
        if (
          (o.actionArrayLengths.has(r) && ((i = e + 1), (s = o.actionArrayLengths.get(r))),
          (n = n[a]),
          V(n) && i !== -1 && e > i && +t[i] < s)
        )
          return !0;
      }
      return !1;
    },
    pe = (e) => {
      let t = a;
      for (let n of T(e)) {
        if (Array.isArray(t) && +n >= t.length) return !0;
        t &&= t[n];
      }
      return !1;
    },
    me = (e, l, u, d) => {
      let f = H(r, e);
      if (f) {
        if (de(e) || fe(e)) return;
        let r = V(H(a, e)),
          p = H(a, e, V(u) ? H(i, e) : u),
          m = !!d && !n.isReady && Cu(d);
        if (V(p) || (d && d.defaultChecked) || m || l) {
          let t = l ? p : Lu(f._f);
          (V(t) && pe(e)) ||
            (_(`dirtyFields`) && !ql(H(a, e), t) && (s = !0), U(a, e, t), m && E(e, t));
        } else Se(e, p);
        o.mount &&
          !o.action &&
          (t.resolver && _(`isValidating`, `validatingFields`)
            ? Promise.resolve().then(() => w())
            : w(),
          r && n.isDirty && _(`isDirty`) && (ye() || ((n.isDirty = !1), v.state.next({ ...n }))),
          t.shouldUnregister && r && !V(H(a, e)) && Ql(e, c) && (o.watch = !0));
      }
    },
    E = (e, o, c, l, u) => {
      let d = !1,
        f = !1,
        p = { name: e };
      if (!t.disabled || l === !0) {
        if (!c || l) {
          let t = ql(H(i, e), o);
          if (
            (_(`isDirty`) &&
              ((f = n.isDirty), (n.isDirty = p.isDirty = !t || ye()), (d = f !== p.isDirty)),
            (f = !!H(n.dirtyFields, e)),
            t)
          )
            K(n.dirtyFields, e);
          else {
            let t = H(i, e),
              a = H(r, e),
              s = !(a && a._f) && (R(t) || Array.isArray(t)) ? Pu(t, o, void 0, a) : !0;
            U(n.dirtyFields, e, s);
          }
          let c = !1;
          if (s || (t && (_(`isDirty`) ? n.isDirty : ye()))) {
            s = !1;
            let e = Pu(i, a, void 0, r);
            ql(n.dirtyFields, e) || ((c = !0), Xu(n.dirtyFields, e));
          }
          ((p.dirtyFields = n.dirtyFields), (d ||= _(`dirtyFields`) && (c || f !== !t)));
        }
        if (c) {
          let t = bu(n.touchedFields, e) ? H(n.touchedFields, e) : void 0;
          t ||
            (U(n.touchedFields, e, c),
            (p.touchedFields = n.touchedFields),
            (d ||= _(`touchedFields`) && t !== c));
        }
        d && u && v.state.next(p);
      }
      return d ? p : {};
    },
    D = (e, r, i, a) => {
      let o = H(n.errors, e),
        s = _(`isValid`) && zl(r) && n.isValid !== r;
      if (
        (t.delayError && i
          ? ((l[e] = re(e, () => le(e, i))), l[e](t.delayError))
          : (C(e), i ? U(n.errors, e, i) : K(n.errors, e), (n.errors = { ...n.errors })),
        (i ? !ql(o, i, !0) : o) || !G(a) || s)
      ) {
        let t = { ...a, ...(s && zl(r) ? { isValid: r } : {}), errors: n.errors, name: e };
        v.state.next(t);
      }
    },
    he = async (e) => (
      oe(e, !0),
      await t.resolver(
        a,
        t.context,
        Ru(e || c.mount, r, t.criteriaMode, t.shouldUseNativeValidation),
      )
    ),
    ge = async (e) => {
      let t = b,
        i = ne,
        a = e ? e.filter((e) => H(r, e)) : [],
        { errors: o } = await he(e);
      if (t !== b) return o;
      if ((oe(e), e)) {
        for (let t of e) {
          if (a.includes(t) && (!H(r, t) || x[t] > i)) {
            K(o, t);
            continue;
          }
          let e = H(o, t);
          ie(t);
          let s = c.array.has(t) && R(e) && !Object.keys(e).some((e) => !Number.isNaN(Number(e))),
            l = H(r, t),
            u = R(l) && Object.keys(l).some((e) => e !== `_f`);
          s
            ? eu(n.errors, { [t]: e }, t)
            : (e && (e.type || e.message)) || Array.isArray(e) || (R(e) && u)
              ? U(n.errors, t, e)
              : K(n.errors, t);
        }
        n.errors = { ...n.errors };
      } else (Object.keys(l).forEach(C), (n.errors = o));
      return o;
    },
    O = async ({ name: e, eventType: r, onlyCheckValid: i }) => {
      if (t.validate) {
        let o = b,
          s = ++y,
          c = await t.validate({ formValues: a, formState: n, name: e, eventType: r });
        if (o !== b || (r !== jl.SUBMIT && s !== y)) return !0;
        if (i && (R(c) ? Object.values(c).some(Boolean) : W(c) || !c)) return !1;
        if (R(c)) {
          let e = !0;
          Me(Pl);
          for (let t in c) {
            let n = c[t];
            n &&
              ((e = !1),
              Ne(`${Pl}.${t}`, {
                message: W(n.message) ? n.message : ``,
                type: n.type || B.validate,
              }));
          }
          return e;
        }
        return W(c) || !c
          ? (Me(Pl), Ne(Pl, { message: c || ``, type: B.validate }), !1)
          : (Me(Pl), !0);
      }
      return !0;
    },
    _e = async ({
      fields: e,
      onlyCheckValid: i,
      name: o,
      eventType: s,
      context: l = { valid: !0, runRootValidation: !1 },
    }) => {
      let u = b;
      if (
        t.validate &&
        !l.runRootValidation &&
        ((l.runRootValidation = !0),
        !(await O({ name: o, eventType: s, onlyCheckValid: i })) && ((l.valid = !1), i))
      )
        return l.valid;
      for (let o in e) {
        let d = e[o];
        if (d) {
          let { _f: e, ...f } = d;
          if (e) {
            let o = c.array.has(e.name),
              s = d._f && Vu(d._f),
              f = _(`isValidating`, `validatingFields`);
            s && f && oe([e.name], !0);
            let p = ne,
              m = await fu(d, c.disabled, a, S, t.shouldUseNativeValidation && !i, o);
            if (u !== b) return l.valid;
            if ((s && f && oe([e.name]), !H(r, e.name) || x[e.name] > p)) continue;
            if (
              (m[e.name] && ((l.valid = !1), i)) ||
              (i ||
                (C(e.name),
                H(m, e.name)
                  ? o
                    ? eu(n.errors, m, e.name)
                    : U(n.errors, e.name, m[e.name])
                  : K(n.errors, e.name)),
              t.shouldUseNativeValidation && m[e.name])
            )
              break;
          }
          !G(f) && (await _e({ context: l, onlyCheckValid: i, fields: f, name: o, eventType: s }));
        }
      }
      return l.valid;
    },
    ve = () => {
      for (let e of c.unMount) {
        let t = H(r, e);
        t && (t._f.refs ? t._f.refs.every((e) => !Tu(e)) : !Tu(t._f.ref)) && Le(e);
      }
      c.unMount = new Set();
    },
    ye = (e, t) => (e && !V(t) && U(a, e, t), !ql(o.mount ? a : i, i)),
    be = (e, t, n) => {
      let r = o.mount ? a : V(t) || !V(e) ? i : t;
      return Xl(e, c, V(e) ? { ...r } : r, n, t);
    },
    xe = (e) => mu(H(o.mount ? a : i, e, t.shouldUnregister ? H(i, e, []) : [])),
    Se = (e, t, n = {}, i = !1, o = !1, s = !1) => {
      let c = H(r, e),
        l = t;
      if (c) {
        let n = c._f;
        n &&
          (!n.disabled && U(a, e, Iu(t, n)),
          (l = tu(n.ref) && L(t) ? `` : t),
          xu(n.ref)
            ? [...n.ref.options].forEach((e) => (e.selected = l.includes(e.value)))
            : n.refs
              ? Sl(n.ref)
                ? n.refs.forEach((e) => {
                    (e.defaultChecked && e.disabled) ||
                      (e.checked = Array.isArray(l)
                        ? !V(e.value) && l.includes(e.value)
                        : l === e.value || !!l);
                  })
                : n.refs.forEach((e) => (e.checked = e.value === l))
              : Cl(n.ref)
                ? (n.ref.value = ``)
                : ((n.ref.value = l),
                  n.ref.type ||
                    o ||
                    s ||
                    v.state.next({ name: e, values: i ? a : ee(e) ? z(a) : void 0 })));
      }
      ((n.shouldDirty || n.shouldTouch) &&
        E(
          e,
          c && c._f && !c._f.disabled && (c._f.valueAsNumber || c._f.valueAsDate || c._f.setValueAs)
            ? Iu(t, c._f)
            : l,
          n.shouldTouch,
          n.shouldDirty,
          !o,
        ),
        n.shouldValidate && ke(e, { delayError: n.delayError }),
        n.shouldValidate &&
          c &&
          c._f &&
          c._f.deps &&
          (!Array.isArray(c._f.deps) || c._f.deps.length > 0) &&
          ke(c._f.deps));
    },
    Ce = (e, t, n, i = !1, o = !1, s = !1) => {
      for (let l in t) {
        if (!Object.prototype.hasOwnProperty.call(t, l)) continue;
        let u = t[l],
          d = e + `.` + l,
          f = H(r, d);
        (c.array.has(d) && v.array.next({ name: d, values: i ? a : z(a) }),
          (c.array.has(e) || R(u) || (f && !f._f)) && !wl(u)
            ? Ce(d, u, n, i, o, s)
            : Se(d, u, n, i, o, s));
      }
    },
    we = (e, t, i, s, l = !1) => {
      let u = H(r, e),
        d = c.array.has(e),
        f = s ? t : z(t),
        p = ql(H(a, e), f);
      if ((p || U(a, e, f), d))
        (v.array.next({ name: e, values: s ? a : z(a) }),
          _(`isDirty`, `dirtyFields`) &&
            i.shouldDirty &&
            (se(),
            (n.isDirty = ye(e, f)),
            l || v.state.next({ name: e, dirtyFields: n.dirtyFields, isDirty: n.isDirty })),
          i.shouldValidate && ke(e, { delayError: i.delayError }));
      else {
        let t = (Array.isArray(f) && !f.length) || G(f),
          n = !p && !l;
        !u || u._f || L(f) || t ? Se(e, f, i, s, l, n) : Ce(e, f, i, s, l, n);
      }
      if (!p && !l) {
        let t = Ql(e, c),
          r = o.mount || t ? e : void 0,
          i = d ? [] : Fu(c.array, e),
          l = s ? a : ee(r) || i.some(ee) ? z(a) : void 0;
        v.state.next({ ...(t && n), name: r, values: l });
        for (let e of i) v.state.next({ name: e, values: l && z(a) });
      }
    },
    Te = (e, t, n = {}) => we(e, t, n, !1),
    Ee = (e, t = {}) => {
      let r = Bl(e) ? e(a) : e;
      if (!ql(a, r) || t.shouldValidate || t.shouldDirty || t.shouldTouch) {
        a = { ...a, ...r };
        for (let e of new Set([...c.mount, ...c.array])) bu(r, e) && we(e, H(r, e), t, !0, !0);
        if (t.shouldDirty && _(`isDirty`, `dirtyFields`))
          for (let e of Object.keys(r)) E(e, a[e], !1, !0);
        (v.state.next({ ...n, name: void 0, type: void 0, ...(d.size ? { values: a } : {}) }),
          t.shouldValidate && w());
      }
    },
    De = async (e) => {
      o.mount = !0;
      let i = e.target,
        s = i.name,
        u = !0,
        d = H(r, s),
        m = ne,
        h = (e) => {
          u = !!H(r, s) && !(x[s] > m) && ql(e, H(a, s, e));
        };
      if (d) {
        o.keepIsValid = !1;
        let m,
          g,
          y = !1,
          ne = i.type ? Lu(d._f) : El(e),
          x = e.type === jl.BLUR || e.type === jl.FOCUS_OUT,
          re = !Hu(d._f) && !t.validate && !t.resolver && !H(n.errors, s) && !d._f.deps,
          C = re || qu(x, H(n.touchedFields, s), n.isSubmitted, p, f),
          ie = Ql(s, c, x);
        (U(a, s, z(ne)),
          x
            ? (i && i.readOnly) ||
              (d._f.onBlur && d._f.onBlur(e),
              Object.prototype.hasOwnProperty.call(l, s) && ((y = !0), l[s](0)))
            : d._f.onChange && d._f.onChange(e));
        let ae = E(s, ne, x),
          se = !G(ae) || ie;
        if ((!x && v.state.next({ name: s, type: e.type, ...(ee(s) ? { values: z(a) } : {}) }), C))
          return (
            (re && n.isValid) || !_(`isValid`) || (t.mode === `onBlur` ? x && w() : x || w()),
            se && v.state.next({ name: s, ...(ie ? {} : ae) })
          );
        if (
          (!t.resolver && t.validate && (await O({ name: s, eventType: e.type })),
          !x && ie && v.state.next({ ...n }),
          t.resolver)
        ) {
          let e = b,
            { errors: t } = await he([s]);
          if (e !== b) return;
          if ((oe([s]), h(ne), !u)) {
            !G(ae) && v.state.next(ae);
            return;
          }
          let i = Uu(n.errors, r, s),
            a = Uu(t, r, i.name || s);
          ((m = a.error), (s = a.name), (g = G(t)));
        } else {
          let n = b,
            i = ++te;
          if (
            (oe([s], !0),
            (m = (await fu(d, c.disabled, a, S, t.shouldUseNativeValidation))[s]),
            n !== b)
          )
            return;
          if ((oe([s]), h(ne), u)) {
            if (m) g = !1;
            else if (_(`isValid`)) {
              if (
                ((g = await _e({ fields: r, onlyCheckValid: !0, name: s, eventType: e.type })),
                n !== b)
              )
                return;
              (h(ne), i !== te && (g = void 0));
            }
          }
        }
        u &&
          (d._f.deps && (!Array.isArray(d._f.deps) || d._f.deps.length > 0) && ke(d._f.deps),
          D(s, g, m, ae),
          y && Object.prototype.hasOwnProperty.call(l, s) && l[s](0));
      }
    },
    Oe = (e, t) => {
      if (H(n.errors, t) && e.focus) return (e.focus(), 1);
    },
    ke = async (e, i = {}) => {
      o.keepIsValid = !1;
      let a,
        s,
        u = pu(e),
        d = b;
      if (t.resolver) {
        let t = await ge(V(e) ? e : u);
        ((a = G(t)), (s = e ? !u.some((e) => H(t, e)) : a));
      } else
        e
          ? ((s = (
              await Promise.all(
                u.map(async (e) => {
                  let t = H(r, e);
                  return await _e({ fields: t && t._f ? { [e]: t } : t, eventType: jl.TRIGGER });
                }),
              )
            ).every(Boolean)),
            (s || n.isValid) && w())
          : (s = a = await _e({ fields: r, name: e, eventType: jl.TRIGGER }));
      if (d !== b) return s;
      if (i.delayError && t.delayError && W(e)) {
        let r = H(n.errors, e);
        r ? (K(n.errors, e), (l[e] = re(e, () => le(e, r))), l[e](t.delayError)) : C(e);
      }
      if (i.shouldTouch) {
        let t = (e) => {
          !c.array.has(e) && U(n.touchedFields, e, !0);
        };
        for (let n of e ? u : c.mount) {
          let e = H(r, n);
          R(e) || Array.isArray(e) ? $l(r, (e, n) => t(n), [n]) : t(n);
        }
      }
      return (
        (n.errors = { ...n.errors }),
        v.state.next({
          ...(!W(e) || (_(`isValid`) && a !== n.isValid) ? {} : { name: e }),
          ...(t.resolver || !e ? { isValid: a } : {}),
          ...(i.shouldTouch && _(`touchedFields`) ? { touchedFields: n.touchedFields } : {}),
          errors: n.errors,
        }),
        i.shouldFocus && !s && $l(r, Oe, e ? u : c.mount),
        s
      );
    },
    k = (e, t) => {
      let r = V(e) && !t ? { ...(o.mount ? a : i) } : o.mount ? a : i;
      return (
        t && (r = vu(t.dirtyFields ? n.dirtyFields : n.touchedFields, r)),
        V(e) ? r : W(e) ? H(r, e) : e.map((e) => H(r, e))
      );
    },
    Ae = (e) => (V(e) ? { ...n.errors } : W(e) ? H(n.errors, e) : e.map((e) => H(n.errors, e))),
    je = (e, t) => {
      let r = t || n,
        i = H(r.errors, e);
      return {
        invalid: !!i,
        isDirty: !!H(r.dirtyFields, e),
        error: i,
        isValidating: !!H(r.validatingFields, e),
        isTouched: !!H(r.touchedFields, e),
      };
    },
    Me = (e) => {
      let t = e ? pu(e) : void 0;
      t
        ? t.forEach((e) => {
            (ie(e),
              K(n.errors, e),
              (n.errors = { ...n.errors }),
              v.state.next({ name: e, errors: n.errors }));
          })
        : (Object.keys(l).forEach(C), (n.errors = {}), v.state.next({ errors: n.errors }));
    },
    Ne = (e, t, i) => {
      ie(e);
      let a = H(r, e, { _f: {} }),
        o = a._f && a._f.ref,
        { ref: s, message: c, type: l, types: u, ...d } = H(n.errors, e) || {};
      if (
        (U(n.errors, e, { ...d, ...t, ref: o }),
        (n.errors = { ...n.errors }),
        v.state.next({ name: e, errors: n.errors, isValid: !1 }),
        i && i.shouldFocus)
      ) {
        let e = a._f?.refs ? a._f.refs.find((e) => !e.disabled) || a._f.refs[0] : o;
        e && e.focus && e.focus();
      }
    },
    Pe = (e, t) => {
      if (Bl(e)) {
        let n = {};
        d.add(n);
        let { unsubscribe: r } = v.state.subscribe({
          next: (n) => `values` in n && e(n.values || be(void 0, t), n),
        });
        return {
          unsubscribe: () => {
            (d.delete(n), r());
          },
        };
      }
      return be(e, t, !0);
    },
    Fe = (e) => {
      let t = { name: e.name, exact: e.exact };
      e.formState && e.formState.values && d.add(t);
      let { unsubscribe: r } = v.state.subscribe({
        next: (t) => {
          if (Ku(e.name, t.name, e.exact) && Wu(t, e.formState || h, e.reRenderRoot)) {
            let r = t.values || { ...a };
            e.callback({
              ...n,
              ...t,
              validatingFields: n.validatingFields,
              isValidating: n.isValidating,
              values: r,
              defaultValues: i,
            });
          }
        },
      });
      return () => {
        (d.delete(t), r());
      };
    },
    Ie = (e) => {
      o.mount = !0;
      let t = Object.keys(e.formState || {}).filter((t) => e.formState && e.formState[t]);
      for (let e of t) g[e] = (g[e] || 0) + 1;
      let n = Fe({ ...e, formState: { ...m, ...e.formState } });
      return () => {
        for (let e of t.splice(0)) g[e]--;
        n();
      };
    },
    Le = (e, o = {}) => {
      let s = e ? pu(e) : [...c.mount],
        l = new Set(s);
      if (e) for (let e of c.mount) s.some((t) => e.startsWith(`${t}.`)) && l.add(e);
      o.keepIsValidating || ae(l);
      for (let e of l)
        (c.mount.delete(e),
          c.array.delete(e),
          c.disabled.delete(e),
          K(r, e),
          !o.keepValue && K(a, e),
          o.keepError || (ie(e), K(n.errors, e)),
          !o.keepDirty && K(n.dirtyFields, e),
          !o.keepTouched && K(n.touchedFields, e),
          !t.shouldUnregister && !o.keepDefaultValue && K(i, e));
      (o.keepError || (n.errors = { ...n.errors }),
        d.size && v.state.next({ values: z(a) }),
        v.state.next({
          ...n,
          ...(o.keepDirty ? {} : { isDirty: ye() }),
          ...(o.keepIsValidating ? {} : { isValidating: !G(n.validatingFields) }),
        }),
        !o.keepIsValid && w());
    },
    Re = ({ disabled: e, name: t }) => {
      if ((zl(e) && o.mount) || e || c.disabled.has(t)) {
        let n = c.disabled.has(t) !== !!e;
        (e ? c.disabled.add(t) : c.disabled.delete(t), n && o.mount && !o.action && w());
      }
    },
    ze = (e, n = {}) => {
      let a = H(r, e),
        s = zl(n.disabled) || zl(t.disabled),
        l = !c.registerName.has(e) && a && a._f && !a._f.mount;
      if (
        ((a && a._f) || (x[e] = ++ne),
        U(r, e, {
          ...(a || {}),
          _f: { ...(a && a._f ? a._f : { ref: { name: e } }), name: e, mount: !0, ...n },
        }),
        c.mount.add(e),
        a && a._f)
      ) {
        let t = H(r, e);
        for (let e of Nl) e in n || delete t._f[e];
      }
      return (
        a && !l
          ? Re({ disabled: zl(n.disabled) ? n.disabled : t.disabled, name: e })
          : me(e, !0, n.value),
        {
          ...(s ? { disabled: n.disabled || t.disabled } : {}),
          ...(t.progressive
            ? {
                required: !!zu(n.required),
                min: zu(n.min),
                max: zu(n.max),
                minLength: zu(n.minLength),
                maxLength: zu(n.maxLength),
                pattern: zu(n.pattern),
              }
            : {}),
          name: e,
          onChange: De,
          onBlur: De,
          ref: (s) => {
            if (s) {
              (c.registerName.add(e), ze(e, n), c.registerName.delete(e), (a = H(r, e)));
              let t =
                  (V(s.value) &&
                    s.querySelectorAll &&
                    s.querySelectorAll(`input,select,textarea`)[0]) ||
                  s,
                o = wu(t),
                l = a._f.refs || [];
              if (o ? l.find((e) => e === t) : t === a._f.ref) return;
              let u = { ...a._f };
              (o
                ? ((u.refs = [...l.filter(Tu), t, ...(Array.isArray(H(i, e)) ? [{}] : [])]),
                  (u.ref = { type: t.type, name: e }))
                : ((u.ref = t), delete u.refs),
                U(r, e, { _f: u }),
                me(e, !1, void 0, t));
            } else
              ((a = H(r, e, {})),
                a._f && (a._f.mount = !1),
                (t.shouldUnregister || n.shouldUnregister) &&
                  !(kl(c.array, e) && o.action) &&
                  c.unMount.add(e));
          },
        }
      );
    },
    Be = () => t.shouldFocusError && !t.shouldUseNativeValidation && $l(r, Oe, c.mount),
    A = (e) => {
      zl(e) &&
        (v.state.next({ disabled: e }),
        $l(
          r,
          (t, n) => {
            let i = H(r, n);
            i &&
              ((t.disabled = i._f.disabled || e),
              Array.isArray(i._f.refs) &&
                i._f.refs.forEach((t) => {
                  t.disabled = i._f.disabled || e;
                }));
          },
          0,
        ));
    },
    Ve = (e, i) => async (o) => {
      let s,
        u,
        d = !1;
      o && (o.preventDefault && o.preventDefault(), o.persist && o.persist());
      let f = z(a);
      v.state.next({ isSubmitting: !0 });
      let p = b,
        m = (e) => {
          throw (p === b && v.state.next({ isSubmitting: !1 }), e);
        };
      if (t.resolver) {
        let e;
        try {
          e = await he();
        } catch (e) {
          m(e);
        }
        let { errors: t, values: r } = e;
        if (p !== b) return;
        (oe(), Object.keys(l).forEach(C), (n.errors = t), (f = z(r)));
      } else {
        try {
          await _e({ fields: r, eventType: jl.SUBMIT });
        } catch (e) {
          m(e);
        }
        if (p !== b) return;
        (K(n.errors, Fl), (n.errors = { ...n.errors }));
      }
      if (c.disabled.size && (R(f) || Array.isArray(f))) for (let e of c.disabled) K(f, e);
      if (G(n.errors)) {
        v.state.next({ errors: {} });
        try {
          s = await e(f, o);
        } catch (e) {
          ((d = !0), (u = e));
        }
      } else {
        if (i)
          try {
            await i({ ...n.errors }, o);
          } catch (e) {
            m(e);
          }
        p === b && (Be(), setTimeout(Be));
      }
      if (
        (p === b &&
          v.state.next({
            isSubmitted: !0,
            isSubmitting: !1,
            isSubmitSuccessful: G(n.errors) && !d,
            submitCount: n.submitCount + 1,
            errors: n.errors,
          }),
        d)
      )
        throw u;
      return s;
    },
    He = (e, t = {}) => {
      H(r, e) &&
        (ae([e]),
        V(t.defaultValue)
          ? Te(e, z(H(i, e)))
          : (Te(e, t.defaultValue), (i = z(i)), U(i, e, z(t.defaultValue))),
        t.keepTouched || K(n.touchedFields, e),
        t.keepDirty ||
          (K(n.dirtyFields, e), (n.isDirty = V(t.defaultValue) ? ye() : ye(e, z(H(i, e))))),
        t.keepError || (ie(e), K(n.errors, e), (n.errors = { ...n.errors }), w()),
        v.state.next({ ...n, isValidating: !G(n.validatingFields) }));
    },
    Ue = (e, u = {}) => {
      b++;
      let d = e ? z(e) : i,
        f = z(d),
        p = G(e),
        m = f,
        g = r;
      if ((Object.keys(l).forEach(C), u.keepDefaultValues || (i = d), !u.keepValues)) {
        if (u.keepDirtyValues) {
          let e = new Set([...c.mount, ...Du(Pu(i, a, void 0, g), n.dirtyFields)]);
          for (let t of e) {
            let e = H(n.dirtyFields, t),
              r = H(a, t),
              i = H(m, t);
            e && !V(r) ? U(m, t, r) : !e && !V(i) && Te(t, i);
          }
        } else {
          if (Al && V(e))
            for (let e of c.mount) {
              let t = H(r, e);
              if (t && t._f) {
                let e = Array.isArray(t._f.refs) ? t._f.refs[0] : t._f.ref;
                if (tu(e)) {
                  let t = e.closest(`form`);
                  if (t) {
                    t.reset();
                    break;
                  }
                }
              }
            }
          if (u.keepFieldsRef) for (let e of c.mount) Te(e, H(m, e));
          else r = {};
        }
        if (t.shouldUnregister) {
          if (((a = u.keepDefaultValues ? z(i) : {}), u.keepFieldsRef))
            for (let e of c.mount) U(a, e, H(m, e));
        } else a = z(m);
        (v.array.next({ values: { ...m } }),
          v.state.next({ name: void 0, type: void 0, values: { ...m } }));
      }
      ((c = {
        mount: u.keepDirtyValues || u.keepFieldsRef ? c.mount : new Set(),
        unMount: new Set(),
        array: new Set(),
        registerName: new Set(),
        disabled:
          u.keepValues || u.keepDirtyValues || u.keepFieldsRef
            ? new Set([...c.disabled].filter((e) => H(r, e)))
            : new Set(),
        watch: new Set(),
        watchAll: !1,
        focus: ``,
      }),
        (o.mount =
          !h.isValid || !!u.keepIsValid || !!u.keepDirtyValues || (!t.shouldUnregister && !G(m))),
        (o.watch = !!t.shouldUnregister),
        (o.keepIsValid = !!u.keepIsValid),
        (o.action = !1),
        o.actionArrayLengths.clear(),
        (s = !1),
        u.keepErrors || (n.errors = {}),
        v.state.next({
          submitCount: u.keepSubmitCount ? n.submitCount : 0,
          isDirty: p
            ? !1
            : u.keepDirty
              ? n.isDirty
              : u.keepValues
                ? ye()
                : !!(u.keepDefaultValues && e && !ql(e, i)),
          isSubmitted: u.keepIsSubmitted ? n.isSubmitted : !1,
          dirtyFields: p
            ? {}
            : u.keepDirtyValues
              ? u.keepDefaultValues && a
                ? Pu(i, a, void 0, g)
                : n.dirtyFields
              : u.keepDefaultValues && e
                ? Pu(i, e, void 0, g)
                : u.keepDirty
                  ? n.dirtyFields
                  : u.keepValues
                    ? Pu(i, a, void 0, g)
                    : {},
          touchedFields: u.keepTouched ? n.touchedFields : {},
          ...(!u.keepIsValidating && (n.isValidating || !G(n.validatingFields))
            ? { validatingFields: {}, isValidating: !1 }
            : null),
          errors: u.keepErrors ? n.errors : {},
          isSubmitSuccessful: u.keepIsSubmitSuccessful ? n.isSubmitSuccessful : !1,
          isSubmitting: !1,
          defaultValues: i,
        }));
    },
    We = (e, n) => Ue(Bl(e) ? e(a) : e, { ...t.resetOptions, ...n }),
    Ge = (e, t = {}) => {
      let n = H(r, e),
        i = n && n._f;
      if (i) {
        let e = i.refs ? i.refs.find((e) => !e.disabled) || i.refs[0] : i.ref;
        e.focus &&
          setTimeout(() => {
            (e.focus(), t.shouldSelect && Bl(e.select) && e.select());
          });
      }
    };
  v.state.subscribe({
    next: (e) => {
      let { name: t, type: r, values: i, ...a } = e;
      Object.keys(a).length && (n = { ...n, ...a });
    },
  });
  let Ke = {
    control: {
      register: ze,
      unregister: Le,
      getFieldState: je,
      handleSubmit: Ve,
      setError: Ne,
      _subscribe: Fe,
      _runSchema: he,
      _updateIsValidating: oe,
      _focusError: Be,
      _getWatch: be,
      _getDirty: ye,
      _setValid: w,
      _setFieldArray: ce,
      _setDisabledField: Re,
      _setErrors: ue,
      _getFieldArray: xe,
      _reset: Ue,
      _resetDefaultValues: () =>
        Bl(t.defaultValues) &&
        t.defaultValues().then((e) => {
          (We(e, t.resetOptions), v.state.next({ isLoading: !1 }));
        }),
      _removeUnmounted: ve,
      _disableForm: A,
      _subjects: v,
      _proxyFormState: h,
      get _fields() {
        return r;
      },
      get _formValues() {
        return a;
      },
      get _state() {
        return o;
      },
      set _state(e) {
        o = e;
      },
      get _defaultValues() {
        return i;
      },
      get _names() {
        return c;
      },
      set _names(e) {
        c = e;
      },
      get _formState() {
        return n;
      },
      get _options() {
        return t;
      },
      set _options(e) {
        ((t = { ...t, ...e }),
          (f = Zl(t.mode)),
          (p = Zl(t.reValidateMode)),
          (S = t.criteriaMode === Ml.all));
      },
    },
    subscribe: Ie,
    trigger: ke,
    register: ze,
    handleSubmit: Ve,
    watch: Pe,
    setValue: Te,
    setValues: Ee,
    getValues: k,
    getErrors: Ae,
    reset: We,
    resetField: He,
    resetDefaultValues: (e, t = {}) => {
      if (((i = z(e)), !t.keepDirty)) {
        let e = Pu(i, a, void 0, r);
        ((n.dirtyFields = e), (n.isDirty = !G(e)));
      }
      (t.keepIsValid || w(), v.state.next({ ...n, defaultValues: i }));
    },
    clearErrors: Me,
    unregister: Le,
    setError: Ne,
    setFocus: Ge,
    getFieldState: je,
  };
  return { ...Ke, formControl: Ke };
}
var $u = {
  mode: Yu.mode,
  reValidateMode: Yu.reValidateMode,
  shouldFocusError: Yu.shouldFocusError,
  resolver: void 0,
  criteriaMode: void 0,
  delayError: void 0,
  shouldUnregister: void 0,
  shouldUseNativeValidation: void 0,
  context: void 0,
  progressive: void 0,
  resetOptions: void 0,
};
function ed(e = {}) {
  let t = I.useRef(void 0),
    n = I.useRef(void 0),
    r = I.useRef(e.formControl),
    i = I.useRef(!1),
    a = I.useRef(!!e.validate),
    o = I.useRef(!!e.errors),
    s = I.useRef(!1),
    [c, l] = I.useState(() => ({
      ...z(Zu),
      isLoading: Bl(e.defaultValues),
      errors: e.errors || {},
      disabled: e.disabled || !1,
      defaultValues: Bl(e.defaultValues) ? void 0 : e.defaultValues,
    }));
  if (!t.current || (e.formControl && r.current !== e.formControl)) {
    if (((r.current = e.formControl), (i.current = !1), e.formControl))
      ((t.current = { ...e.formControl, formState: c }),
        e.defaultValues &&
          !Bl(e.defaultValues) &&
          e.formControl.reset(e.defaultValues, e.resetOptions));
    else {
      let { formControl: n, ...r } = Qu(e);
      t.current = { ...r, formState: c };
    }
  }
  let u = t.current.control,
    d = u._options,
    f = {};
  for (let t in $u) t in d && !(t in e) && (f[t] = $u[t]);
  (i.current && !e.disabled && (f.disabled = !1),
    (u._options = { ...f, ...e, validate: e.validate }));
  let p = () => ({ ...u._formState, defaultValues: u._defaultValues }),
    { resyncIfNeeded: m, snapshot: h } = Yl(p, Jl);
  return (
    Ul(() => {
      m(!0, p, l);
      let e = u._subscribe({
        formState: u._proxyFormState,
        callback: () => l({ ...u._formState, defaultValues: u._defaultValues }),
        reRenderRoot: !0,
      });
      return (
        l((e) => ({ ...e, isReady: !0 })),
        (u._formState.isReady = !0),
        u._subjects.state.next({ isReady: !0 }),
        () => {
          (e(), h(!0, p));
        }
      );
    }, [u, m, h]),
    I.useEffect(() => {
      (u._disableForm(i.current && !e.disabled ? !1 : e.disabled), (i.current = !!e.disabled));
    }, [u, e.disabled]),
    I.useEffect(() => {
      (e.mode && (u._options.mode = e.mode),
        e.reValidateMode && (u._options.reValidateMode = e.reValidateMode));
    }, [u, e.mode, e.reValidateMode]),
    I.useEffect(() => {
      (e.errors ? (u._setErrors(e.errors), u._focusError()) : o.current && u._setErrors({}),
        (o.current = !!e.errors));
    }, [u, e.errors]),
    I.useEffect(() => {
      (a.current && !e.validate && t.current && t.current.clearErrors(Pl),
        (a.current = !!e.validate));
    }, [e.validate]),
    I.useEffect(() => {
      e.shouldUnregister && u._subjects.state.next({ values: u._getWatch() });
    }, [u, e.shouldUnregister]),
    I.useEffect(() => {
      if (u._proxyFormState.isDirty) {
        let e = u._getDirty();
        e !== c.isDirty && u._subjects.state.next({ isDirty: e });
      }
    }, [u, c.isDirty]),
    I.useEffect(() => {
      e.values && !ql(e.values, n.current)
        ? (u._reset(e.values, { keepFieldsRef: !0, ...u._options.resetOptions }),
          (u._options.resetOptions && u._options.resetOptions.keepIsValid) || u._setValid(),
          (n.current = e.values),
          l((e) => ({ ...e })))
        : u._resetDefaultValues();
    }, [u, e.values]),
    I.useEffect(() => {
      ((u._state.mount && (s.current || e.values)) || (u._setValid(), (u._state.mount = !0)),
        (s.current = !0),
        u._state.watch && ((u._state.watch = !1), u._subjects.state.next({ ...u._formState })),
        u._removeUnmounted());
    }),
    (t.current.formState = I.useMemo(() => Hl(c, u), [u, c])),
    t.current
  );
}
var td = I.createContext(null);
td.displayName = `HookFormContext`;
var nd = (e, t, n) => {
    if (e && `reportValidity` in e) {
      let r = H(n, t);
      (e.setCustomValidity((r && r.message) || ``), e.reportValidity());
    }
  },
  rd = (e, t) => {
    for (let n in t.fields) {
      let r = t.fields[n];
      r && r.ref && `reportValidity` in r.ref
        ? nd(r.ref, n, e)
        : r && r.refs && r.refs.forEach((t) => nd(t, n, e));
    }
  },
  id = (e, t) => {
    t.shouldUseNativeValidation && rd(e, t);
    let n = {};
    for (let r in e) {
      let i = H(t.fields, r),
        a = Object.assign(e[r] || {}, { ref: i && i.ref });
      if (ad(t.names || Object.keys(e), r)) {
        let e = Object.assign({}, H(n, r));
        (U(e, `root`, a), U(n, r, e));
      } else U(n, r, a);
    }
    return n;
  },
  ad = (e, t) => {
    let n = od(t);
    return e.some((e) => od(e).match(`^${n}\\.\\d+`));
  };
function od(e) {
  return e.replace(/\]|\[/g, ``);
}
function sd(e) {
  let t = Object.values(e).filter((e) => typeof e == `number`);
  return Object.entries(e)
    .filter(([e, n]) => t.indexOf(+e) === -1)
    .map(([e, t]) => t);
}
function cd(e, t = `|`) {
  return e.map((e) => Md(e)).join(t);
}
function ld(e, t) {
  return typeof t == `bigint` ? t.toString() : t;
}
var ud = class {
  constructor(e) {
    ((this._getter = e), (this._value = void 0));
  }
  get value() {
    let e = this._getter;
    return (e !== void 0 && ((this._value = e()), (this._getter = void 0)), this._value);
  }
};
function dd(e) {
  return new ud(e);
}
function fd(e) {
  return e == null;
}
function pd(e) {
  let t = +!!e.startsWith(`^`),
    n = e.endsWith(`$`) ? e.length - 1 : e.length;
  return e.slice(t, n);
}
function md(e, t, n) {
  Object.defineProperty(e, t, { value: n, writable: !0, enumerable: !0, configurable: !0 });
}
function hd(e) {
  let t = Object.getOwnPropertyDescriptor(e, `shape`);
  return t?.get ? t.get.raw : t?.value;
}
function gd(e) {
  return hd(e._zod.def) ?? e._zod.def.shape;
}
function _d(e, t, n) {
  Object.defineProperty(e, t, {
    get() {
      let e = n();
      return (md(this, t, e), e);
    },
    enumerable: !0,
    configurable: !0,
  });
}
function vd(e, t, n) {
  t in e ? md(e, t, n) : (e[t] = n);
}
function yd(e, t, n, r) {
  let i = gd(t);
  for (let a of n) {
    let n = Object.getOwnPropertyDescriptor(i, a);
    n.enumerable &&
      (n.get
        ? _d(e, a, () => {
            let e = t._zod.def.shape[a];
            return r ? r(e, a) : e;
          })
        : vd(e, a, r ? r(n.value, a) : n.value));
  }
}
function bd(e, t) {
  for (let n of Reflect.ownKeys(t)) {
    let r = Object.getOwnPropertyDescriptor(t, n);
    r.enumerable && (r.get ? _d(e, n, () => t[n]) : vd(e, n, r.value));
  }
}
function xd(...e) {
  let t = {};
  for (let n of e) {
    let e = Object.getOwnPropertyDescriptors(n);
    Object.assign(t, e);
  }
  return Object.defineProperties({}, t);
}
function Sd(e) {
  return JSON.stringify(e);
}
function Cd(e) {
  return e
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, ``)
    .replace(/[\s_-]+/g, `-`)
    .replace(/^-+|-+$/g, ``);
}
var wd = `captureStackTrace` in Error ? Error.captureStackTrace : (...e) => {};
function Td(e) {
  return typeof e == `object` && !!e && !Array.isArray(e);
}
var Ed = dd(() => {
  if (Sf.jitless || (typeof navigator < `u` && navigator?.userAgent?.includes(`Cloudflare`)))
    return !1;
  try {
    return (Function(``), !0);
  } catch {
    return !1;
  }
});
function Dd(e) {
  if (Td(e) === !1) return !1;
  let t = e.constructor;
  if (t === void 0 || typeof t != `function`) return !0;
  let n = t.prototype;
  return Td(n) !== !1 && Object.prototype.hasOwnProperty.call(n, `isPrototypeOf`) !== !1;
}
function Od(e) {
  return Dd(e)
    ? { ...e }
    : Array.isArray(e)
      ? [...e]
      : e instanceof Map
        ? new Map(e)
        : e instanceof Set
          ? new Set(e)
          : e;
}
var kd = new Set([`string`, `number`, `symbol`]);
function Ad(e) {
  return e.replace(/[.*+?^${}()|[\]\\]/g, `\\$&`);
}
function jd(e, t, n) {
  let r = new e._zod.constr(t ?? e._zod.def);
  return ((!t || n?.parent) && (r._zod.parent = e), r);
}
function q(e) {
  let t = e;
  if (!t) return {};
  if (typeof t == `string`) return { error: () => t };
  if (t?.message !== void 0) {
    if (t?.error !== void 0) throw Error('Cannot specify both `message` and `error` params');
    t.error = t.message;
  }
  return (delete t.message, typeof t.error == `string` ? { ...t, error: () => t.error } : t);
}
function Md(e) {
  return typeof e == `bigint` ? e.toString() + `n` : typeof e == `string` ? `"${e}"` : `${e}`;
}
function Nd(e) {
  return Object.keys(e).filter(
    (t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === `optional`,
  );
}
var Pd = {
    safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
    int32: [-0x80000000, 0x7fffffff],
    uint32: [0, 0xffffffff],
    float32: [-34028234663852886e22, 34028234663852886e22],
    float64: [-Number.MAX_VALUE, Number.MAX_VALUE],
  },
  Fd = {
    int64: [BigInt(`-9223372036854775808`), BigInt(`9223372036854775807`)],
    uint64: [BigInt(0), BigInt(`18446744073709551615`)],
  };
function Id(e, t) {
  let n = e._zod.def,
    r = n.checks;
  if (r && r.length > 0)
    throw Error(`.pick() cannot be used on object schemas containing refinements`);
  let i = {};
  return (yd(i, e, Ld(e, t)), jd(e, xd(n, { shape: i, checks: [] })));
}
function Ld(e, t) {
  let n = gd(e),
    r = [];
  for (let e of Reflect.ownKeys(t)) {
    if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable)
      throw Error(`Unrecognized key: "${String(e)}"`);
    t[e] && r.push(e);
  }
  return r;
}
function Rd(e, t) {
  let n = e._zod.def,
    r = n.checks;
  if (r && r.length > 0)
    throw Error(`.omit() cannot be used on object schemas containing refinements`);
  let i = new Set(Ld(e, t)),
    a = {};
  return (
    yd(
      a,
      e,
      Reflect.ownKeys(gd(e)).filter((e) => !i.has(e)),
    ),
    jd(e, xd(n, { shape: a, checks: [] }))
  );
}
function zd(e, t) {
  if (!Dd(t)) throw Error(`Invalid input to extend: expected a plain object`);
  let n = e._zod.def.checks;
  if (n && n.length > 0) {
    let n = gd(e);
    for (let e of Reflect.ownKeys(t))
      if (Object.getOwnPropertyDescriptor(n, e) !== void 0)
        throw Error(
          'Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.',
        );
  }
  return jd(e, xd(e._zod.def, { shape: Bd(e, t) }));
}
function Bd(e, t) {
  let n = {};
  return (yd(n, e, Reflect.ownKeys(gd(e))), bd(n, t), n);
}
function Vd(e, t) {
  if (!Dd(t)) throw Error(`Invalid input to safeExtend: expected a plain object`);
  return jd(e, xd(e._zod.def, { shape: Bd(e, t) }));
}
function Hd(e, t) {
  if (!t?._zod?.def)
    throw Error(
      'Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.',
    );
  if (e._zod.def.checks?.length)
    throw Error(
      `.merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.`,
    );
  let n = {};
  return (
    yd(n, e, Reflect.ownKeys(gd(e))),
    yd(n, t, Reflect.ownKeys(gd(t))),
    jd(
      e,
      xd(e._zod.def, {
        shape: n,
        get catchall() {
          return t._zod.def.catchall;
        },
        checks: t._zod.def.checks ?? [],
      }),
    )
  );
}
function Ud(e, t, n, r = `partial`) {
  let i = t._zod.def.checks;
  if (i && i.length > 0)
    throw Error(`.${r}() cannot be used on object schemas containing refinements`);
  let a = n ? new Set(Ld(t, n)) : void 0,
    o = {};
  return (
    yd(
      o,
      t,
      Reflect.ownKeys(gd(t)),
      e && ((t, n) => (a && !a.has(n) ? t : new e({ type: `optional`, innerType: t }))),
    ),
    jd(t, xd(t._zod.def, { shape: o, checks: [] }))
  );
}
function Wd(e, t, n) {
  let r = n ? new Set(Ld(t, n)) : void 0,
    i = {};
  return (
    yd(i, t, Reflect.ownKeys(gd(t)), (t, n) =>
      r && !r.has(n) ? t : new e({ type: `nonoptional`, innerType: t }),
    ),
    jd(t, xd(t._zod.def, { shape: i }))
  );
}
function Gd(e, t = 0) {
  if (e.aborted === !0) return !0;
  for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
  return !1;
}
function Kd(e, t = 0) {
  if (e.aborted === !0) return !0;
  for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
  return !1;
}
function qd(e, t) {
  return t.map((t) => {
    var n;
    return ((n = t).path ?? (n.path = []), t.path.unshift(e), t);
  });
}
function Jd(e) {
  return typeof e == `string` ? e : e?.message;
}
function Yd(e) {
  let t = [];
  for (let n of e ?? []) {
    let e = n._zod.def;
    if (!/_(length|size)$|_equals$/.test(e.check)) break;
    let r = e.maximum ?? e.length ?? e.size;
    r >= 0 && t.push([r, n]);
  }
  return t;
}
function Xd(e, t, n) {
  var r;
  for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Zd(e, t, n) {
  var r;
  let i = e.inst?._zod?.traits;
  i?.has(`$ZodType`) &&
    (i.has(`$ZodCheck`) ? ((r = e).schema ?? (r.schema = e.inst)) : (e.schema = e.inst));
  let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error,
    o = e.message
      ? e.message
      : (Jd(e.inst?._zod.def?.error?.(e)) ??
        Jd(a?.(e)) ??
        Jd(t?.error?.(e)) ??
        Jd(n.customError?.(e)) ??
        Jd(n.localeError?.(e)) ??
        `Invalid input`),
    s = {};
  for (let t of Object.keys(e))
    t !== `inst` &&
      t !== `schema` &&
      t !== `continue` &&
      t !== `input` &&
      t !== `__proto__` &&
      (s[t] = e[t]);
  return ((s.path ??= []), (s.message = o), t?.reportInput && (s.input = e.input), s);
}
var Qd = /[\uD800-\uDBFF]/;
function $d(e) {
  let t = e.length;
  if (!Qd.test(e)) return t;
  let n = t;
  for (let r = 0; r < t - 1; r++)
    (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
  return n;
}
function ef(e) {
  return Array.isArray(e) ? `array` : typeof e == `string` ? `string` : `unknown`;
}
function tf(e) {
  let t = typeof e;
  switch (t) {
    case `number`:
      return Number.isNaN(e) ? `nan` : `number`;
    case `object`: {
      if (e === null) return `null`;
      if (Array.isArray(e)) return `array`;
      let t = e;
      if (t && Object.getPrototypeOf(t) !== Object.prototype && `constructor` in t && t.constructor)
        return t.constructor.name;
    }
  }
  return t;
}
function nf(...e) {
  let [t, n, r] = e;
  return typeof t == `string` ? { message: t, code: `custom`, input: n, inst: r } : { ...t };
}
function rf(e, t) {
  for (let n in t) {
    let r = Object.getOwnPropertyDescriptor(t, n);
    r.get ? Object.defineProperty(e, n, { ...r, enumerable: !1 }) : cf(e, n, r.value);
  }
}
function af(e, t, n, r = !0) {
  return (
    Object.defineProperty(e, t, { configurable: !0, writable: !0, enumerable: r, value: n }),
    n
  );
}
function of(e, t, n) {
  return af(e, t, n, !1);
}
function sf(e, t) {
  for (let n in e) {
    let r = e[n];
    Object.defineProperty(t, n, {
      configurable: !0,
      enumerable: !0,
      get() {
        return af(this, n, r(this));
      },
      set(e) {
        af(this, n, e);
      },
    });
  }
  return t;
}
function cf(e, t, n) {
  Object.defineProperty(e, t, {
    configurable: !0,
    get() {
      return this == null ? n : af(this, t, n.bind(this));
    },
    set(e) {
      af(this, t, e);
    },
  });
}
function lf(e, t) {
  let n = Object.getPrototypeOf(e);
  return t in n ? void 0 : n;
}
var uf,
  df = !1,
  ff = {
    configurable: !0,
    get() {
      df = !0;
    },
  };
function J(e, t, n) {
  let r = Object.getPrototypeOf(e._zod);
  t in r && uf !== e._zod
    ? (uf = void 0)
    : ((uf = e._zod),
      Object.defineProperty(r, t, {
        configurable: !0,
        get() {
          Object.defineProperty(this, t, ff);
          let e = df;
          df = !1;
          try {
            let r = n(this);
            return (
              df
                ? delete this[t]
                : Object.defineProperty(this, t, { configurable: !0, writable: !0, value: r }),
              (df ||= e),
              r
            );
          } catch (n) {
            throw (delete this[t], (df ||= e), n);
          }
        },
        set(e) {
          Object.defineProperty(this, t, { configurable: !0, writable: !0, value: e });
        },
      }));
}
function pf(e, t, n, r) {
  let i = lf(e, t);
  i &&
    Object.defineProperty(i, t, {
      configurable: !0,
      get() {
        let e = { configurable: !0, writable: !0, enumerable: r, value: void 0 };
        return (
          Object.defineProperty(this, t, e),
          (e.value = n(this)),
          Object.defineProperty(this, t, e),
          e.value
        );
      },
      set(e) {
        Object.defineProperty(this, t, { configurable: !0, writable: !0, enumerable: r, value: e });
      },
    });
}
var mf = `~constantCatch`;
function hf(e) {
  let t = () => e;
  return ((t[mf] = !0), t);
}
var gf,
  _f = { value: void 0, enumerable: !1 },
  vf = `captureStackTrace` in Error ? Error : null;
function yf(e) {
  let t = vf;
  if (t) {
    let n = t.stackTraceLimit;
    if (typeof n == `number`) {
      try {
        t.stackTraceLimit = 0;
      } catch {
        return ((vf = null), new e());
      }
      try {
        return new e();
      } finally {
        t.stackTraceLimit = n;
      }
    }
  }
  return new e();
}
function Y(e, t, n, r) {
  let i = {};
  function a(e) {
    ((this.def = e), (this.constr = d), (this.traits = new Set()));
  }
  a.prototype = i;
  let o = n,
    s = o && new WeakSet();
  function c(n, r) {
    if (!n._zod) {
      _f.value = new a(r);
      try {
        Object.defineProperty(n, '_zod', _f);
      } finally {
        _f.value = void 0;
      }
    } else if (n._zod.traits.has(e)) return;
    if ((n._zod.traits.add(e), t(n, r), s)) {
      let e = Object.getPrototypeOf(n),
        t = n._zod.constr.prototype,
        r = e;
      for (; r && r !== t;) r = Object.getPrototypeOf(r);
      let i = r ?? e;
      s.has(i) || (s.add(i), rf(i, o));
    }
    let i = d.prototype;
    for (let e in i)
      Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
  }
  let l = r?.Parent ?? Object;
  class u extends l {}
  Object.defineProperty(u, 'name', { value: e });
  function d(e) {
    let t = r?.Parent ? yf(u) : this;
    c(t, e);
    let n = t._zod.deferred;
    if (n) {
      for (let e of n) e();
      t._zod.deferred = void 0;
    }
    let i = globalThis.__zod_globalConfig?.postProcessor;
    return (i && i(t), t);
  }
  return (
    Object.defineProperty(d, 'init', { value: c }),
    Object.defineProperty(d, Symbol.hasInstance, {
      value: (t) => (r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e)),
    }),
    Object.defineProperty(d, 'name', { value: e }),
    d
  );
}
var bf = class extends Error {
    constructor() {
      super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
    }
  },
  xf = class extends Error {
    constructor(e) {
      (super(`Encountered unidirectional transform during encode: ${e}`),
        (this.name = `ZodEncodeError`));
    }
  };
(gf = globalThis).__zod_globalConfig ?? (gf.__zod_globalConfig = {});
var Sf = globalThis.__zod_globalConfig;
function Cf(e) {
  return (e && Object.assign(Sf, e), Sf);
}
function wf() {
  let e = this._zod;
  return ((e.message ??= JSON.stringify(e.def, ld, 2)), e.message);
}
function Tf(e) {
  this._zod.message = e;
}
var Ef = { get: wf, set: Tf, enumerable: !0, configurable: !0 },
  Df = { value: void 0, enumerable: !1 },
  Of = new WeakSet([Object.prototype, Error.prototype]),
  kf = (e, t) => {
    ((e.name = `$ZodError`),
      (Df.value = t),
      Object.defineProperty(e, 'issues', Df),
      (Df.value = void 0),
      Object.defineProperty(e, 'message', Ef));
    let n = Object.getPrototypeOf(e);
    Of.has(n) ||
      (Of.add(n),
      Object.defineProperty(n, 'toString', {
        configurable: !0,
        enumerable: !1,
        get() {
          let e = () => this.message;
          return (
            Object.defineProperty(this, 'toString', { value: e, configurable: !0, writable: !0 }),
            e
          );
        },
        set(e) {
          Object.defineProperty(this, 'toString', { value: e, configurable: !0, writable: !0 });
        },
      }));
  },
  Af = Y(`$ZodError`, kf),
  jf = Y(`$ZodError`, kf, void 0, { Parent: Error });
function Mf(e, t, n) {
  return (
    Object.prototype.hasOwnProperty.call(e, t) ||
      (t === `__proto__`
        ? Object.defineProperty(e, t, {
            value: n(),
            writable: !0,
            enumerable: !0,
            configurable: !0,
          })
        : (e[t] = n())),
    e[t]
  );
}
function Nf(e, t = (e) => e.message) {
  let n = {},
    r = [];
  for (let i of e.issues) i.path.length > 0 ? Mf(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
  return { formErrors: r, fieldErrors: n };
}
function Pf(e, t = (e) => e.message) {
  let n = { _errors: [] },
    r = (e, i = []) => {
      for (let a of e.issues)
        if (a.code === `invalid_union` && a.errors.length)
          a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
        else if (a.code === `invalid_key`) r({ issues: a.issues }, [...i, ...a.path]);
        else if (a.code === `invalid_element`) r({ issues: a.issues }, [...i, ...a.path]);
        else {
          let e = [...i, ...a.path];
          if (e.length === 0) n._errors.push(t(a));
          else {
            let r = n,
              i = 0;
            for (; i < e.length;) {
              let n = e[i],
                o = i === e.length - 1;
              if (n === `_errors`) {
                (o && r._errors.push(t(a)), i++);
                continue;
              }
              Object.prototype.hasOwnProperty.call(r, n) ||
                Object.defineProperty(r, n, {
                  value: { _errors: [] },
                  enumerable: !0,
                  writable: !0,
                  configurable: !0,
                });
              let s = r[n];
              (o && s._errors.push(t(a)), (r = s), i++);
            }
          }
        }
    };
  return (r(e), n);
}
function Ff(e, t) {
  return { callee: t?.callee ?? e, Err: t?.Err };
}
var If = (e) => {
    let t = (n, r, i, a) => {
      let o = i ? { ...i, async: !1 } : { async: !1 },
        s = n._zod.run({ value: r, issues: [] }, o);
      if (s instanceof Promise) throw new bf();
      if (s.issues.length) {
        let n = new (a?.Err ?? e)(s.issues.map((e) => Zd(e, o, Cf())));
        throw (wd(n, a?.callee ?? t), n);
      }
      return s.value;
    };
    return t;
  },
  Lf = If(jf),
  Rf = (e) => {
    let t = async (n, r, i, a) => {
      let o = i ? { ...i, async: !0 } : { async: !0 },
        s = n._zod.run({ value: r, issues: [] }, o);
      if ((s instanceof Promise && (s = await s), s.issues.length)) {
        let n = new (a?.Err ?? e)(s.issues.map((e) => Zd(e, o, Cf())));
        throw (wd(n, a?.callee ?? t), n);
      }
      return s.value;
    };
    return t;
  },
  zf = Rf(jf),
  Bf = (e) => (t, n, r) => {
    let i = r ? { ...r, async: !1 } : { async: !1 },
      a = t._zod.run({ value: n, issues: [] }, i);
    if (a instanceof Promise) throw new bf();
    return a.issues.length ? Vf(e, a.issues, i) : { success: !0, data: a.value };
  };
function Vf(e, t, n) {
  let r;
  return {
    success: !1,
    get error() {
      return (r || ((r = new e(t.map((e) => Zd(e, n, Cf())))), (t = void 0), (n = void 0)), r);
    },
    set error(e) {
      ((r = e), (t = void 0), (n = void 0));
    },
  };
}
var Hf = (e) => async (t, n, r) => {
    let i = r ? { ...r, async: !0 } : { async: !0 },
      a = t._zod.run({ value: n, issues: [] }, i);
    return (
      a instanceof Promise && (a = await a),
      a.issues.length ? Vf(e, a.issues, i) : { success: !0, data: a.value }
    );
  },
  Uf = Symbol.for(`zod.compile.invalid`),
  Wf = Symbol.for(`zod.compile.fallback`),
  Gf = (e, t, n) => {
    let r = e._zod.bag.validator;
    if (r !== void 0) {
      if (r(t) !== Uf) return !0;
      if (r.definite === !0 && n === void 0) return !1;
    }
    return Kf(e, t, n);
  };
function Kf(e, t, n) {
  let r = n ? { ...n, async: !1, abortEarly: !0 } : { async: !1, abortEarly: !0 },
    i = e._zod.bag.fallbackRun,
    a;
  if (
    (i
      ? ((r[Wf] = !0), (a = i({ value: t, issues: [] }, r)))
      : (a = e._zod.run({ value: t, issues: [] }, r)),
    a instanceof Promise)
  )
    throw new bf();
  return a.issues.length === 0;
}
var qf = async (e, t, n) => {
    let r = n ? { ...n, async: !0, abortEarly: !0 } : { async: !0, abortEarly: !0 },
      i = e._zod.run({ value: t, issues: [] }, r);
    return (i instanceof Promise && (i = await i), i.issues.length === 0);
  },
  Jf = (e) => {
    let t = If(e),
      n = (e, r, i, a) => {
        let o = i ? { ...i, direction: `backward` } : { direction: `backward` };
        return t(e, r, o, Ff(n, a));
      };
    return n;
  },
  Yf = (e) => {
    let t = If(e),
      n = (e, r, i, a) => t(e, r, i, Ff(n, a));
    return n;
  },
  Xf = (e) => {
    let t = Rf(e),
      n = async (e, r, i, a) => {
        let o = i ? { ...i, direction: `backward` } : { direction: `backward` };
        return await t(e, r, o, Ff(n, a));
      };
    return n;
  },
  Zf = (e) => {
    let t = Rf(e),
      n = async (e, r, i, a) => await t(e, r, i, Ff(n, a));
    return n;
  },
  Qf = (e) => (t, n, r) => {
    let i = r ? { ...r, direction: `backward` } : { direction: `backward` };
    return Bf(e)(t, n, i);
  },
  $f = (e) => (t, n, r) => Bf(e)(t, n, r),
  ep = (e) => async (t, n, r) => {
    let i = r ? { ...r, direction: `backward` } : { direction: `backward` };
    return Hf(e)(t, n, i);
  },
  tp = (e) => async (t, n, r) => Hf(e)(t, n, r),
  np = /^[cC][0-9a-z]{6,}$/,
  rp = /^[0-9a-z]+$/,
  ip = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/,
  ap = /^[0-9a-vA-V]{20}$/,
  op = /^[A-Za-z0-9]{27}$/,
  sp = /^[a-zA-Z0-9_-]{21}$/;
function cp(e) {
  return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var lp =
    /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/,
  up = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/,
  dp = (e) =>
    e
      ? RegExp(
          `^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`,
        )
      : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/,
  fp =
    /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/,
  pp = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function mp() {
  return new RegExp(pp, `u`);
}
var hp =
    /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,
  gp =
    /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/,
  _p =
    /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/,
  vp =
    /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,
  yp = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/,
  bp = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/,
  xp = /^https?$/,
  Sp = /^\+[1-9]\d{6,14}$/,
  Cp = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function wp(e) {
  return RegExp(`^${e}$`);
}
var Tp = wp(Cp);
function Ep(e) {
  let t = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  return typeof e.precision == `number`
    ? e.precision === -1
      ? `${t}`
      : e.precision === 0
        ? `${t}:[0-5]\\d`
        : `${t}:[0-5]\\d\\.\\d{${e.precision}}`
    : e.seconds
      ? `${t}:[0-5]\\d(?:\\.\\d+)?`
      : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function Dp(e) {
  return RegExp(`^${Ep(e)}$`);
}
function Op(e) {
  let t = [`Z`];
  e.offset && t.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  let n = `${Ep({ precision: e.precision, seconds: !0 })}(?:${t.join(`|`)})`,
    r = e.local ? `${n}|${Ep({ precision: e.precision })}` : n;
  return RegExp(`^${Cp}T(?:${r})$`);
}
var kp = /^[\s\S]{0,}$/,
  Ap = /^[^A-Z]*$/,
  jp = /^[^a-z]*$/,
  Mp = Y(`$ZodCheck`, (e, t) => {
    var n;
    ((e._zod ??= {}), (e._zod.def = t), (n = e._zod).onattach ?? (n.onattach = []));
  }),
  Np = (e) => {
    let t = e.value;
    return !fd(t) && t.length !== void 0;
  },
  Pp = Y(`$ZodCheckMaxLength`, (e, t) => {
    var n;
    (Mp.init(e, t),
      (n = e._zod.def).when ?? (n.when = Np),
      (e._zod.check = (n) => {
        let r = n.value,
          i = r.length;
        if ((typeof r == `string` && i > t.maximum ? $d(r) : i) <= t.maximum) return;
        let a = ef(r);
        n.issues.push({
          origin: a,
          code: `too_big`,
          maximum: t.maximum,
          inclusive: !0,
          input: r,
          inst: e,
          continue: !t.abort,
        });
      }));
  }),
  Fp = Y(`$ZodCheckMinLength`, (e, t) => {
    var n;
    (Mp.init(e, t),
      (n = e._zod.def).when ?? (n.when = Np),
      (e._zod.check = (n) => {
        let r = n.value,
          i = r.length;
        if ((typeof r == `string` && i >= t.minimum && i < t.minimum * 2 ? $d(r) : i) >= t.minimum)
          return;
        let a = ef(r);
        n.issues.push({
          origin: a,
          code: `too_small`,
          minimum: t.minimum,
          inclusive: !0,
          input: r,
          inst: e,
          continue: !t.abort,
        });
      }));
  }),
  Ip = Y(`$ZodCheckLengthEquals`, (e, t) => {
    var n;
    (Mp.init(e, t),
      (n = e._zod.def).when ?? (n.when = Np),
      (e._zod.check = (n) => {
        let r = n.value,
          i = r.length,
          a = typeof r == `string` && i >= t.length && i <= t.length * 2 ? $d(r) : i;
        if (a === t.length) return;
        let o = ef(r),
          s = a > t.length;
        n.issues.push({
          origin: o,
          ...(s
            ? { code: `too_big`, maximum: t.length }
            : { code: `too_small`, minimum: t.length }),
          inclusive: !0,
          exact: !0,
          input: n.value,
          inst: e,
          continue: !t.abort,
        });
      }));
  }),
  Lp = Y(`$ZodCheckStringFormat`, (e, t) => {
    var n, r;
    (Mp.init(e, t),
      t.pattern
        ? ((n = e._zod).check ??
          (n.check = (n) => {
            ((t.pattern.lastIndex = 0),
              t.pattern.test(n.value) ||
                n.issues.push({
                  origin: `string`,
                  code: `invalid_format`,
                  format: t.format,
                  input: n.value,
                  ...(t.pattern ? { pattern: t.pattern.toString() } : {}),
                  inst: e,
                  continue: !t.abort,
                }));
          }))
        : ((r = e._zod).check ?? (r.check = () => {})));
  }),
  Rp = Y(`$ZodCheckRegex`, (e, t) => {
    (Lp.init(e, t),
      (e._zod.check = (n) => {
        ((t.pattern.lastIndex = 0),
          t.pattern.test(n.value) ||
            n.issues.push({
              origin: `string`,
              code: `invalid_format`,
              format: `regex`,
              input: n.value,
              pattern: t.pattern.toString(),
              inst: e,
              continue: !t.abort,
            }));
      }));
  }),
  zp = Y(`$ZodCheckLowerCase`, (e, t) => {
    ((t.pattern ??= Ap), Lp.init(e, t));
  }),
  Bp = Y(`$ZodCheckUpperCase`, (e, t) => {
    ((t.pattern ??= jp), Lp.init(e, t));
  }),
  Vp = Y(`$ZodCheckIncludes`, (e, t) => {
    Mp.init(e, t);
    let n = Ad(t.includes);
    ((t.pattern = new RegExp(typeof t.position == `number` ? `^.{${t.position},}${n}` : n)),
      (e._zod.check = (n) => {
        n.value.includes(t.includes, t.position) ||
          n.issues.push({
            origin: `string`,
            code: `invalid_format`,
            format: `includes`,
            includes: t.includes,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  Hp = Y(`$ZodCheckStartsWith`, (e, t) => {
    Mp.init(e, t);
    let n = RegExp(`^${Ad(t.prefix)}.*`);
    ((t.pattern ??= n),
      (e._zod.check = (n) => {
        n.value.startsWith(t.prefix) ||
          n.issues.push({
            origin: `string`,
            code: `invalid_format`,
            format: `starts_with`,
            prefix: t.prefix,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  Up = Y(`$ZodCheckEndsWith`, (e, t) => {
    Mp.init(e, t);
    let n = RegExp(`.*${Ad(t.suffix)}$`);
    ((t.pattern ??= n),
      (e._zod.check = (n) => {
        n.value.endsWith(t.suffix) ||
          n.issues.push({
            origin: `string`,
            code: `invalid_format`,
            format: `ends_with`,
            suffix: t.suffix,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  Wp = Y(`$ZodCheckOverwrite`, (e, t) => {
    (Mp.init(e, t),
      (e._zod.check = (e) => {
        e.value = t.tx(e.value);
      }));
  }),
  Gp = class {
    constructor(e = [], t = {}) {
      ((this.content = []), (this.indent = 0), (this.args = e), (this.closed = t));
    }
    indented(e) {
      this.indent += 1;
      try {
        e(this);
      } finally {
        --this.indent;
      }
    }
    write(e) {
      if (typeof e == `function`) {
        (e(this, { execution: `sync` }), e(this, { execution: `async` }));
        return;
      }
      let t = e
          .split(
            `
`,
          )
          .filter((e) => e),
        n = Math.min(...t.map((e) => e.length - e.trimStart().length)),
        r = t.map((e) => e.slice(n)).map((e) => ` `.repeat(this.indent * 2) + e);
      for (let e of r) this.content.push(e);
    }
    compile() {
      let e = Function,
        t = this?.content ?? [``];
      return new e(
        ...Object.keys(this.closed),
        `return function (${this.args.join(`, `)}) {\n${t.join(`
`)}\n};`,
      )(...Object.values(this.closed));
    }
  },
  Kp = { major: 4, minor: 6, patch: 7 },
  X = Y(
    `$ZodType`,
    (e, t) => {
      var n;
      ((e ??= {}), (e._zod.def = t), (e._zod.bag = e._zod.bag || {}), (e._zod.version = Kp));
      let r = e._zod.def.checks,
        i = e._zod.traits.has(`$ZodCheck`) ? [e, ...(r ?? [])] : r?.length ? [...r] : [];
      for (let t of i) for (let n of t._zod.onattach) n(e);
      if (i.length === 0)
        ((n = e._zod).deferred ?? (n.deferred = []),
          e._zod.deferred?.push(() => {
            e._zod.run = e._zod.parse;
          }));
      else {
        let t = (t, n, r) => {
            if (t.memo) return t;
            let i = Gd(t),
              a;
            for (let o of n) {
              if (o._zod.def.when) {
                if (Kd(t) || !o._zod.def.when(t)) continue;
              } else if (i) continue;
              let n = t.issues.length,
                s = o._zod.check(t);
              if (s instanceof Promise && r?.async === !1) throw new bf();
              if (a || s instanceof Promise)
                a = (a ?? Promise.resolve()).then(async () => {
                  (await s, t.issues.length !== n && (Xd(t.issues, n, e), (i ||= Gd(t, n))));
                });
              else {
                if (t.issues.length === n) continue;
                (Xd(t.issues, n, e), (i ||= Gd(t, n)));
              }
            }
            return a ? a.then(() => t) : t;
          },
          n = (n, r, a) => {
            if (Gd(n)) return ((n.aborted = !0), n);
            let o = t(r, i, a);
            if (o instanceof Promise) {
              if (a.async === !1) throw new bf();
              return o.then((t) => e._zod.parse(t, a));
            }
            return e._zod.parse(o, a);
          };
        e._zod.run = (r, a) => {
          if (a.skipChecks) return e._zod.parse(r, a);
          if (a.direction === `backward`) {
            let t = e._zod.parse({ value: r.value, issues: [] }, { ...a, skipChecks: !0 });
            return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
          }
          let o = e._zod.parse(r, a);
          if (o instanceof Promise) {
            if (a.async === !1) throw new bf();
            return o.then((e) => t(e, i, a));
          }
          return t(o, i, a);
        };
      }
    },
    {
      get '~standard'() {
        return of(this, `~standard`, Yp(this));
      },
      set '~standard'(e) {
        af(this, `~standard`, e);
      },
    },
  ),
  qp = (e, t) =>
    e.issues.length ? { issues: e.issues.map((e) => Zd(e, t, Cf())) } : { value: e.value };
async function Jp(e, t) {
  let n = { async: !0 };
  return qp(await e._zod.run({ value: t, issues: [] }, n), n);
}
function Yp(e) {
  return {
    validate: (t) => {
      let n = { async: !1 };
      try {
        let r = e._zod.run({ value: t, issues: [] }, n);
        if (!(r instanceof Promise)) return qp(r, n);
      } catch {}
      return Jp(e, t);
    },
    vendor: `zod`,
    version: 1,
  };
}
var Xp = Y(`$ZodString`, (e, t) => {
    (X.init(e, t),
      (e._zod.pattern = t.pattern ?? kp),
      (e._zod.parse = (n, r) => {
        if (t.coerce)
          try {
            n.value = String(n.value);
          } catch {}
        return (
          typeof n.value == `string` ||
            n.issues.push({ expected: `string`, code: `invalid_type`, input: n.value, inst: e }),
          n
        );
      }));
  }),
  Z = Y(`$ZodStringFormat`, (e, t) => {
    (Lp.init(e, t), Xp.init(e, t));
  }),
  Zp = Y(`$ZodGUID`, (e, t) => {
    ((t.pattern ??= up), Z.init(e, t));
  }),
  Qp = Y(`$ZodUUID`, (e, t) => {
    if (t.version) {
      let e = { v1: 1, v2: 2, v3: 3, v4: 4, v5: 5, v6: 6, v7: 7, v8: 8 }[t.version];
      if (e === void 0) throw Error(`Invalid UUID version: "${t.version}"`);
      t.pattern ??= dp(e);
    } else t.pattern ??= dp();
    Z.init(e, t);
  }),
  $p = Y(`$ZodEmail`, (e, t) => {
    ((t.pattern ??= fp), Z.init(e, t));
  });
function em(e) {
  try {
    return typeof URL < `u` && typeof URL.canParse == `function`
      ? URL.canParse(e)
      : (new URL(e), !0);
  } catch {
    return !1;
  }
}
function tm(e, t) {
  return !(`normalize` in t) && !(`hostname` in t) && !(`protocol` in t) ? em(e) || 2 : nm(e, t);
}
function nm(e, t) {
  if (!t.normalize && t.protocol?.source === xp.source && !/^https?:\/\//i.test(e)) return 1;
  try {
    if (typeof URL < `u`) {
      let t = URL;
      if (typeof t.parse == `function`) return t.parse(e) ?? 2;
    }
    return new URL(e);
  } catch {
    return 2;
  }
}
var rm = /[\t\n\r]/g;
function im(e) {
  return e.replace(rm, ``);
}
function am(e, t) {
  return ((t.lastIndex = 0), t.test(e.hostname));
}
function om(e, t) {
  return (
    (t.lastIndex = 0),
    t.test(e.protocol.endsWith(`:`) ? e.protocol.slice(0, -1) : e.protocol)
  );
}
var sm = Y(`$ZodURL`, (e, t) => {
    (Z.init(e, t),
      (e._zod.check = (n) => {
        try {
          let r = n.value.trim(),
            i = tm(r, t);
          if (i === 1) {
            n.issues.push({
              code: `invalid_format`,
              format: `url`,
              note: `Invalid URL format`,
              input: n.value,
              inst: e,
              continue: !t.abort,
            });
            return;
          }
          if (i === 2) {
            n.issues.push({
              code: `invalid_format`,
              format: `url`,
              input: n.value,
              inst: e,
              continue: !t.abort,
            });
            return;
          }
          if (i === !0) {
            n.value = im(r);
            return;
          }
          (t.hostname &&
            !am(i, t.hostname) &&
            n.issues.push({
              code: `invalid_format`,
              format: `url`,
              note: `Invalid hostname`,
              pattern: t.hostname.source,
              input: n.value,
              inst: e,
              continue: !t.abort,
            }),
            t.protocol &&
              !om(i, t.protocol) &&
              n.issues.push({
                code: `invalid_format`,
                format: `url`,
                note: `Invalid protocol`,
                pattern: t.protocol.source,
                input: n.value,
                inst: e,
                continue: !t.abort,
              }),
            (n.value = t.normalize ? i.href : im(r)));
          return;
        } catch {
          n.issues.push({
            code: `invalid_format`,
            format: `url`,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
        }
      }));
  }),
  cm = Y(`$ZodEmoji`, (e, t) => {
    ((t.pattern ??= mp()), Z.init(e, t));
  }),
  lm = Y(`$ZodNanoID`, (e, t) => {
    if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1))
      throw Error(`Invalid nanoid length: ${t.length}`);
    ((t.pattern ??= t.length === void 0 ? sp : cp(t.length)), Z.init(e, t));
  }),
  um = Y(`$ZodCUID`, (e, t) => {
    ((t.pattern ??= np), Z.init(e, t));
  }),
  dm = Y(`$ZodCUID2`, (e, t) => {
    ((t.pattern ??= rp), Z.init(e, t));
  }),
  fm = Y(`$ZodULID`, (e, t) => {
    ((t.pattern ??= ip), Z.init(e, t));
  }),
  pm = Y(`$ZodXID`, (e, t) => {
    ((t.pattern ??= ap), Z.init(e, t));
  }),
  mm = Y(`$ZodKSUID`, (e, t) => {
    ((t.pattern ??= op), Z.init(e, t));
  }),
  hm = Y(`$ZodISODateTime`, (e, t) => {
    ((t.pattern ??= Op(t)), Z.init(e, t));
  }),
  gm = Y(`$ZodISODate`, (e, t) => {
    ((t.pattern ??= Tp), Z.init(e, t));
  }),
  _m = Y(`$ZodISOTime`, (e, t) => {
    ((t.pattern ??= Dp(t)), Z.init(e, t));
  }),
  vm = Y(`$ZodISODuration`, (e, t) => {
    ((t.pattern ??= lp), Z.init(e, t));
  }),
  ym = Y(`$ZodIPv4`, (e, t) => {
    ((t.pattern ??= hp), Z.init(e, t));
  }),
  bm = /^[0-9a-fA-F:.]+$/;
function xm(e) {
  return bm.test(e) ? em(`http://[${e}]`) : !1;
}
var Sm = Y(`$ZodIPv6`, (e, t) => {
    ((t.pattern ??= gp),
      Z.init(e, t),
      (e._zod.check = (n) => {
        xm(n.value) ||
          n.issues.push({
            code: `invalid_format`,
            format: `ipv6`,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  Cm = Y(`$ZodCIDRv4`, (e, t) => {
    ((t.pattern ??= _p), Z.init(e, t));
  });
function wm(e) {
  let t = e.split(`/`);
  if (t.length !== 2) return !1;
  let [n, r] = t;
  if (!r) return !1;
  let i = Number(r);
  return `${i}` !== r || i < 0 || i > 128 ? !1 : xm(n);
}
var Tm = Y(`$ZodCIDRv6`, (e, t) => {
  ((t.pattern ??= vp),
    Z.init(e, t),
    (e._zod.check = (n) => {
      wm(n.value) ||
        n.issues.push({
          code: `invalid_format`,
          format: `cidrv6`,
          input: n.value,
          inst: e,
          continue: !t.abort,
        });
    }));
});
function Em(e) {
  if (e === ``) return !0;
  if (/\s/.test(e) || e.length % 4 != 0) return !1;
  try {
    return (atob(e), !0);
  } catch {
    return !1;
  }
}
var Dm = /^[0-9a-zA-Z+/]*={0,2}$/,
  Om = Y(`$ZodBase64`, (e, t) => {
    ((t.pattern ??= Dm),
      Z.init(e, t),
      (e._zod.check = (n) => {
        Em(n.value) ||
          n.issues.push({
            code: `invalid_format`,
            format: `base64`,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  km = /^[A-Za-z0-9_-]*$/;
function Am(e) {
  if (!km.test(e)) return !1;
  let t = e.replace(/[-_]/g, (e) => (e === `-` ? `+` : `/`));
  return Em(t.padEnd(Math.ceil(t.length / 4) * 4, `=`));
}
var jm = Y(`$ZodBase64URL`, (e, t) => {
    ((t.pattern ??= km),
      Z.init(e, t),
      (e._zod.check = (n) => {
        Am(n.value) ||
          n.issues.push({
            code: `invalid_format`,
            format: `base64url`,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  Mm = Y(`$ZodE164`, (e, t) => {
    ((t.pattern ??= Sp), Z.init(e, t));
  });
function Nm(e, t = null) {
  try {
    let n = e.split(`.`);
    if (n.length !== 3) return !1;
    let [r] = n;
    if (!r) return !1;
    let i = JSON.parse(atob(r));
    return !((`typ` in i && i?.typ !== `JWT`) || !i.alg || (t && (!(`alg` in i) || i.alg !== t)));
  } catch {
    return !1;
  }
}
var Pm = Y(`$ZodJWT`, (e, t) => {
    (Z.init(e, t),
      (e._zod.check = (n) => {
        Nm(n.value, t.alg) ||
          n.issues.push({
            code: `invalid_format`,
            format: `jwt`,
            input: n.value,
            inst: e,
            continue: !t.abort,
          });
      }));
  }),
  Fm = Y(`$ZodUnknown`, (e, t) => {
    (X.init(e, t), (e._zod.parse = (e) => e));
  }),
  Im = Y(`$ZodNever`, (e, t) => {
    (X.init(e, t),
      (e._zod.parse = (t, n) => (
        t.issues.push({ expected: `never`, code: `invalid_type`, input: t.value, inst: e }),
        t
      )));
  });
function Lm(e, t) {
  let n = Yd(e._zod.def.checks);
  if (!n.length) return;
  let r = Math.min(...n.map((e) => e[0])),
    i = e._zod.parse;
  e._zod.parse = (n, a) => {
    let o = t(n.value);
    if (o > r && !a?.skipChecks && a?.direction !== `backward`) {
      for (let [t, r] of Yd(e._zod.def.checks))
        if (o > t && r._zod.def.when(n)) {
          let t = n.issues.length;
          return (r._zod.check(n), (n.issues[t].continue = !1), Xd(n.issues, t, e), n);
        }
    }
    return i(n, a);
  };
}
var Rm = (e) => (Array.isArray(e) ? e.length : -1);
function zm(e, t, n) {
  (e.issues.length && t.issues.push(...qd(n, e.issues)), (t.value[n] = e.value));
}
var Bm = Y(`$ZodArray`, (e, t) => {
  X.init(e, t);
  let n = Sf.memoizer;
  (n?.attach(e),
    (e._zod.parse = (r, i) => {
      let a = r.value;
      if (!Array.isArray(a))
        return (r.issues.push({ expected: `array`, code: `invalid_type`, input: a, inst: e }), r);
      r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
      let o = [],
        s = i?.abortEarly;
      for (let e = 0; e < a.length; e++) {
        let n = a[e],
          c = t.element._zod.run({ value: n, issues: [] }, i);
        if (c instanceof Promise) o.push(c.then((t) => zm(t, r, e)));
        else if ((zm(c, r, e), s && c.issues.length !== 0 && Gd(c))) break;
      }
      return o.length ? Promise.all(o).then(() => r) : r;
    }),
    Lm(e, Rm));
});
function Vm(e, t, n, r, i, a) {
  let o = n in r,
    s = a === `optional`;
  if (o || !s || i !== `optional`) {
    if (e.issues.length) {
      if (i !== void 0 && s && !o) return;
      t.issues.push(...qd(n, e.issues));
    }
    !o && i === void 0
      ? e.issues.length ||
        t.issues.push({ code: `invalid_type`, expected: `nonoptional`, input: void 0, path: [n] })
      : e.value === void 0
        ? (o || (i === `defaulted` && !s)) && (t.value[n] = void 0)
        : (t.value[n] = e.value);
  }
}
var Hm = [];
function Um(e) {
  let t = Object.keys(e.shape),
    n = Object.getOwnPropertySymbols(e.shape),
    r = n.length ? n : Hm,
    i = r.length ? [...t, ...r] : t;
  for (let t of i)
    if (!e.shape?.[t]?._zod?.traits?.has(`$ZodType`))
      throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
  let a = Nd(e.shape);
  return {
    ...e,
    allKeys: i,
    symbolKeys: r,
    keySet: new Set(t),
    numKeys: t.length,
    optionalKeys: new Set(a),
  };
}
function Wm(e, t, n, r, i, a, o) {
  let s = [],
    c = i.keySet,
    l = i.catchall._zod,
    u = l.def.type,
    d = l.optin,
    f = l.optout,
    p = 0;
  for (let i in t) {
    if (o && n.issues.length !== p) {
      if (Gd(n, p)) break;
      p = n.issues.length;
    }
    if (c.has(i)) continue;
    if (i === `__proto__`) {
      u === `never` && s.push(i);
      continue;
    }
    if (u === `never`) {
      s.push(i);
      continue;
    }
    let a = l.run({ value: t[i], issues: [] }, r);
    a instanceof Promise ? e.push(a.then((e) => Vm(e, n, i, t, d, f))) : Vm(a, n, i, t, d, f);
  }
  return (
    s.length &&
      n.issues.push({ code: `unrecognized_keys`, keys: s, input: t, inst: a, continue: !0 }),
    e.length ? Promise.all(e).then(() => n) : n
  );
}
var Gm = Y(`$ZodObject`, (e, t) => {
    X.init(e, t);
    let n = Object.getOwnPropertyDescriptor(t, `shape`),
      r = n?.get ? n.get.raw : (t.shape ?? {});
    if (r) {
      let e = () => {
        let n = { ...r };
        return (Object.defineProperty(t, 'shape', { value: n }), (e.raw = n), n);
      };
      ((e.raw = r), Object.defineProperty(t, 'shape', { get: e }));
    }
    let i = dd(() => Um(t));
    J(e, `propValues`, (e) => {
      let t = e.def.shape,
        n = {};
      for (let e in t) {
        let r = t[e]._zod;
        if (r.values) {
          Object.prototype.hasOwnProperty.call(n, e) || md(n, e, new Set());
          for (let t of r.values) n[e].add(t);
          r.optin !== void 0 && n[e].add(void 0);
        }
      }
      return n;
    });
    let a = Td,
      o = t.catchall,
      s,
      c = Sf.memoizer;
    (c?.attach(e),
      (e._zod.parse = (t, n) => {
        s ??= i.value;
        let r = t.value;
        if (!a(r))
          return (
            t.issues.push({ expected: `object`, code: `invalid_type`, input: r, inst: e }),
            t
          );
        t.value = c ? c.alloc(e, t, {}, n) : {};
        let l = [],
          u = s.shape,
          d = n?.abortEarly,
          f = t.issues.length;
        for (let e of s.allKeys) {
          if (d && t.issues.length !== f) {
            if (Gd(t, f)) break;
            f = t.issues.length;
          }
          if (e === `__proto__`) continue;
          let i = u[e],
            a = i._zod.optin,
            o = i._zod.optout,
            s = i._zod.run({ value: r[e], issues: [] }, n);
          s instanceof Promise ? l.push(s.then((n) => Vm(n, t, e, r, a, o))) : Vm(s, t, e, r, a, o);
        }
        return o
          ? Wm(l, r, t, n, i.value, e, d === !0)
          : l.length
            ? Promise.all(l).then(() => t)
            : t;
      }));
  }),
  Km = Y(`$ZodObjectJIT`, (e, t) => {
    Gm.init(e, t);
    let n = e._zod.parse,
      r = dd(() => Um(t)),
      i = Sf.memoizer,
      a = (t) => {
        let n = r.value,
          a = n.symbolKeys,
          o = new Gp([`payload`, `ctx`], { shape: t, inst: e, memo: i, syms: a }),
          s = (e) => `shape[${e}]._zod.run({ value: input[${e}], issues: [] }, ctx)`,
          c = (e, t) => `
          let ${e}_ab = false;
          for (let i = 0; i < ${e}.issues.length; i++) {
            const iss = ${e}.issues[i];
            iss.path = iss.path ? [${t}, ...iss.path] : [${t}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${e}_ab = true;
          }
          if (${e}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
        o.write(`const input = payload.value;`);
        let l = Object.create(null),
          u = 0;
        for (let e of n.allKeys) l[e] = `key_${u++}`;
        o.write(
          i ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`,
        );
        for (let e of n.allKeys) {
          if (e === `__proto__`) continue;
          let n = l[e],
            r = typeof e == `symbol` ? `syms[${a.indexOf(e)}]` : Sd(e),
            i = `${r} in input`,
            u = t[e],
            d = u?._zod?.optin,
            f = d !== void 0,
            p = u?._zod?.optout === `optional`;
          if ((o.write(`const ${n} = ${s(r)};`), f && p)) {
            let e = d === `optional` ? `${n}_present` : `${n}.value !== undefined || ${n}_present`;
            o.write(`
        const ${n}_present = ${i};
        if (!${n}.issues.length || ${n}_present) {
          if (${n}.issues.length) {${c(n, r)}
          }

          if (${e}) {
            newResult[${r}] = ${n}.value;
          }
        }

      `);
          } else
            f
              ? (o.write(`
        if (${n}.issues.length) {${c(n, r)}
        }
      `),
                d === `defaulted`
                  ? o.write(`newResult[${r}] = ${n}.value;`)
                  : o.write(`
        if (${n}.value !== undefined || ${i}) {
          newResult[${r}] = ${n}.value;
        }
      `))
              : o.write(`
        const ${n}_present = ${i};
        if (${n}.issues.length) {${c(n, r)}
        }
        if (!${n}_present && !${n}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${r}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${n}_present) {
          newResult[${r}] = ${n}.value;
        }

      `);
        }
        return (o.write(`payload.value = newResult;`), o.write(`return payload;`), o.compile());
      },
      o,
      s = Td,
      c = !Sf.jitless,
      l = c && Ed.value,
      u = t.catchall,
      d;
    e._zod.parse = (i, f) => {
      d ??= r.value;
      let p = i.value;
      return s(p)
        ? c && l && f?.async === !1 && f.jitless !== !0
          ? ((o ||= a(t.shape)), (i = o(i, f)), u ? Wm([], p, i, f, d, e, f?.abortEarly === !0) : i)
          : n(i, f)
        : (i.issues.push({ expected: `object`, code: `invalid_type`, input: p, inst: e }), i);
    };
  });
function qm(e, t, n, r) {
  for (let n of e) if (n.issues.length === 0) return ((t.value = n.value), t);
  let i = e.filter((e) => !Gd(e));
  return i.length === 1
    ? ((t.value = i[0].value), i[0])
    : (t.issues.push({
        code: `invalid_union`,
        input: t.value,
        inst: n,
        errors: e.map((e) => e.issues.map((e) => Zd(e, r, Cf()))),
      }),
      t);
}
var Jm = Y(`$ZodUnion`, (e, t) => {
    (X.init(e, t),
      J(e, `optin`, (e) =>
        e.def.options.some((e) => e._zod.optin === `defaulted`)
          ? `defaulted`
          : e.def.options.some((e) => e._zod.optin !== void 0)
            ? `optional`
            : void 0,
      ),
      J(e, `optout`, (e) =>
        e.def.options.some((e) => e._zod.optout === `optional`) ? `optional` : void 0,
      ),
      J(e, `values`, (e) => {
        if (e.def.options.every((e) => e._zod.values))
          return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
      }),
      J(e, `pattern`, (e) => {
        if (e.def.options.every((e) => e._zod.pattern)) {
          let t = e.def.options.map((e) => e._zod.pattern);
          return RegExp(`^(${t.map((e) => pd(e.source)).join(`|`)})$`);
        }
      }));
    let n = t.options.length === 1 ? t.options[0]._zod.run : null;
    e._zod.parse = (r, i) => {
      if (n) return n(r, i);
      let a = !1,
        o = [];
      for (let e of t.options) {
        let t = e._zod.run({ value: r.value, issues: [] }, i);
        if (t instanceof Promise) (o.push(t), (a = !0));
        else {
          if (t.issues.length === 0) return t;
          o.push(t);
        }
      }
      return a ? Promise.all(o).then((t) => qm(t, r, e, i)) : qm(o, r, e, i);
    };
  }),
  Ym = Y(`$ZodIntersection`, (e, t) => {
    (X.init(e, t),
      (e._zod.parse = (e, n) => {
        let r = e.value,
          i = t.left._zod.run({ value: r, issues: [] }, n),
          a = t.right._zod.run({ value: r, issues: [] }, n);
        return i instanceof Promise || a instanceof Promise
          ? Promise.all([i, a]).then(([t, n]) => Zm(e, t, n))
          : Zm(e, i, a);
      }));
  });
function Xm(e, t) {
  if (e === t || (e instanceof Date && t instanceof Date && +e == +t))
    return { valid: !0, data: e };
  if (Dd(e) && Dd(t)) {
    let n = Object.keys(t),
      r = Object.keys(e).filter((e) => n.indexOf(e) !== -1),
      i = { ...e, ...t };
    Object.prototype.hasOwnProperty.call(i, `__proto__`) && delete i.__proto__;
    for (let n of r) {
      if (n === `__proto__`) continue;
      let r = Xm(e[n], t[n]);
      if (!r.valid) return { valid: !1, mergeErrorPath: [n, ...r.mergeErrorPath] };
      i[n] = r.data;
    }
    return { valid: !0, data: i };
  }
  if (Array.isArray(e) && Array.isArray(t)) {
    if (e.length !== t.length) return { valid: !1, mergeErrorPath: [] };
    let n = [];
    for (let r = 0; r < e.length; r++) {
      let i = Xm(e[r], t[r]);
      if (!i.valid) return { valid: !1, mergeErrorPath: [r, ...i.mergeErrorPath] };
      n.push(i.data);
    }
    return { valid: !0, data: n };
  }
  return { valid: !1, mergeErrorPath: [] };
}
function Zm(e, t, n) {
  let r = new Map(),
    i,
    a = new Map(),
    o = (e, t) => {
      let n;
      if (e.code === `unrecognized_keys` && !e.path?.length) ((i ??= e), (n = e.keys));
      else if (e.code === `invalid_key` && e.origin === `record` && e.path?.length === 1) {
        let t = String(e.path[0]);
        (a.has(t) || a.set(t, e), (n = [t]));
      } else return !1;
      for (let e of n) (r.has(e) || r.set(e, {}), (r.get(e)[t] = !0));
      return !0;
    };
  for (let n of t.issues) o(n, `l`) || e.issues.push(n);
  for (let t of n.issues) o(t, `r`) || e.issues.push(t);
  let s = [...r].filter(([, e]) => e.l && e.r).map(([e]) => e);
  if (s.length) {
    let t = i ? s.filter((e) => i.keys.includes(e)) : [];
    t.length && e.issues.push({ ...i, keys: t });
    for (let n of s) !t.includes(n) && a.has(n) && e.issues.push(a.get(n));
  }
  let c = Xm(t.value, n.value);
  if (!c.valid) {
    if (Gd(e)) return e;
    throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
  }
  return ((e.value = c.data), e);
}
var Qm = Y(`$ZodEnum`, (e, t) => {
    X.init(e, t);
    let n = sd(t.entries),
      r = new Set(n);
    ((e._zod.values = r),
      J(e, `pattern`, (e) => {
        let t = sd(e.def.entries).filter((e) => kd.has(typeof e));
        return RegExp(t.length ? `^(${t.map((e) => Ad(e.toString())).join(`|`)})$` : `^[^\\s\\S]$`);
      }),
      (e._zod.parse = (t, i) => {
        let a = t.value;
        return (
          r.has(a) || t.issues.push({ code: `invalid_value`, values: n, input: a, inst: e }),
          t
        );
      }));
  }),
  $m = Y(`$ZodTransform`, (e, t) => {
    (X.init(e, t),
      (e._zod.optin = `optional`),
      Sf.memoizer?.guard(e),
      (e._zod.parse = (n, r) => {
        if (r.direction === `backward`) throw new xf(e.constructor.name);
        let i = t.transform(n.value, n);
        if (r.async)
          return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => ((n.value = e), n));
        if (i instanceof Promise) throw new bf();
        return ((n.value = i), n);
      }));
  });
function eh(e, t) {
  return ((e.value = t.issues.length ? void 0 : t.value), e);
}
var th = Y(`$ZodOptional`, (e, t) => {
    (X.init(e, t),
      J(e, `optin`, (e) => (e.def.innerType._zod.optin === `defaulted` ? `defaulted` : `optional`)),
      (e._zod.optout = `optional`),
      J(e, `values`, (e) => {
        let t = e.def.innerType._zod.values;
        return t ? new Set([...t, void 0]) : void 0;
      }),
      J(e, `pattern`, (e) => {
        let t = e.def.innerType._zod.pattern;
        return t ? RegExp(`^(${pd(t.source)})?$`) : void 0;
      }),
      (e._zod.parse = (e, n) => {
        if (e.value === void 0) {
          if (t.innerType._zod.optin !== `defaulted`) return e;
          let r = t.innerType._zod.run({ value: e.value, issues: [] }, n);
          return r instanceof Promise ? r.then((t) => eh(e, t)) : eh(e, r);
        }
        return t.innerType._zod.run(e, n);
      }));
  }),
  nh = Y(`$ZodExactOptional`, (e, t) => {
    (th.init(e, t),
      J(e, `values`, (e) => e.def.innerType._zod.values),
      J(e, `pattern`, (e) => e.def.innerType._zod.pattern),
      (e._zod.parse = (e, n) => t.innerType._zod.run(e, n)));
  }),
  rh = Y(`$ZodNullable`, (e, t) => {
    (X.init(e, t),
      J(e, `optin`, (e) => e.def.innerType._zod.optin),
      J(e, `optout`, (e) => e.def.innerType._zod.optout),
      J(e, `pattern`, (e) => {
        let t = e.def.innerType._zod.pattern;
        return t ? RegExp(`^(${pd(t.source)}|null)$`) : void 0;
      }),
      J(e, `values`, (e) =>
        e.def.innerType._zod.values ? new Set([...e.def.innerType._zod.values, null]) : void 0,
      ),
      (e._zod.parse = (e, n) => (e.value === null ? e : t.innerType._zod.run(e, n))));
  }),
  ih = Y(`$ZodDefault`, (e, t) => {
    (X.init(e, t),
      (e._zod.optin = `defaulted`),
      J(e, `values`, (e) => e.def.innerType._zod.values),
      (e._zod.parse = (e, n) => {
        if (n.direction === `backward`) return t.innerType._zod.run(e, n);
        if (e.value === void 0) return ((e.value = t.defaultValue), e);
        let r = t.innerType._zod.run(e, n);
        return r instanceof Promise ? r.then((e) => ah(e, t)) : ah(r, t);
      }));
  });
function ah(e, t) {
  return (e.value === void 0 && (e.value = t.defaultValue), e);
}
var oh = Y(`$ZodPrefault`, (e, t) => {
    (X.init(e, t),
      (e._zod.optin = `defaulted`),
      J(e, `values`, (e) => e.def.innerType._zod.values),
      (e._zod.parse = (e, n) => (
        n.direction === `backward` || (e.value === void 0 && (e.value = t.defaultValue)),
        t.innerType._zod.run(e, n)
      )));
  }),
  sh = Y(`$ZodNonOptional`, (e, t) => {
    (X.init(e, t),
      J(e, `values`, (e) => {
        let t = e.def.innerType._zod.values;
        return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
      }),
      (e._zod.parse = (n, r) => {
        let i = t.innerType._zod.run(n, r);
        return i instanceof Promise ? i.then((t) => ch(t, e)) : ch(i, e);
      }));
  });
function ch(e, t) {
  return (
    !e.issues.length &&
      e.value === void 0 &&
      e.issues.push({ code: `invalid_type`, expected: `nonoptional`, input: e.value, inst: t }),
    e
  );
}
function lh(e, t, n, r) {
  return t.issues.length
    ? ((e.value = n.catchValue({
        ...t,
        value: e.value,
        error: { issues: t.issues.map((e) => Zd(e, r, Cf())) },
        input: e.value,
      })),
      e)
    : ((e.value = t.value), t.memo && (e.memo = !0), e);
}
var uh = Y(`$ZodCatch`, (e, t) => {
    (X.init(e, t),
      J(e, `optin`, (e) => (e.def.innerType._zod.optin === `defaulted` ? `defaulted` : `optional`)),
      J(e, `optout`, (e) => e.def.innerType._zod.optout),
      J(e, `values`, (e) => e.def.innerType._zod.values),
      (e._zod.parse = (e, n) => {
        if (n.direction === `backward`) return t.innerType._zod.run(e, n);
        let r = t.innerType._zod.run({ value: e.value, issues: [] }, n);
        return r instanceof Promise ? r.then((r) => lh(e, r, t, n)) : lh(e, r, t, n);
      }));
  }),
  dh = Y(`$ZodPipe`, (e, t) => {
    (X.init(e, t),
      J(e, `values`, (e) => e.def.in._zod.values),
      J(e, `optin`, (e) => e.def.in._zod.optin),
      J(e, `optout`, (e) => e.def.out._zod.optout),
      J(e, `propValues`, (e) => e.def.in._zod.propValues),
      (e._zod.parse = (e, n) => {
        if (n.direction === `backward`) {
          let r = t.out._zod.run(e, n);
          return r instanceof Promise ? r.then((e) => fh(e, t.in, n)) : fh(r, t.in, n);
        }
        let r = t.in._zod.run(e, n);
        return r instanceof Promise ? r.then((e) => fh(e, t.out, n)) : fh(r, t.out, n);
      }));
  });
function fh(e, t, n) {
  return e.issues.some((e) => e.code !== `unrecognized_keys`)
    ? ((e.aborted = !0), e)
    : t._zod.run({ value: e.value, issues: e.issues }, n);
}
var ph = Y(`$ZodReadonly`, (e, t) => {
  (X.init(e, t),
    J(e, `propValues`, (e) => e.def.innerType._zod.propValues),
    J(e, `values`, (e) => e.def.innerType._zod.values),
    J(e, `optin`, (e) => e.def.innerType?._zod?.optin),
    J(e, `optout`, (e) => e.def.innerType?._zod?.optout),
    (e._zod.parse = (e, n) => {
      if (n.direction === `backward`) return t.innerType._zod.run(e, n);
      let r = t.innerType._zod.run(e, n);
      return r instanceof Promise ? r.then(mh) : mh(r);
    }));
});
function mh(e) {
  return (e.memo || (e.value = Object.freeze(e.value)), e);
}
var hh = Y(`$ZodCustom`, (e, t) => {
  (Mp.init(e, t),
    X.init(e, t),
    (e._zod.parse = (e, t) => e),
    (e._zod.check = (n) => {
      let r = n.value,
        i = t.fn(r);
      if (i instanceof Promise) return i.then((t) => gh(t, n, r, e));
      gh(i, n, r, e);
    }));
});
function gh(e, t, n, r) {
  if (!e) {
    let e = {
      code: `custom`,
      input: n,
      inst: r,
      path: [...(r._zod.def.path ?? [])],
      continue: !r._zod.def.abort,
    };
    (r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(nf(e)));
  }
}
var _h = class extends Error {
    constructor() {
      (super(`Cannot parse a reference cycle that closes through a transform`),
        (this.name = `ZodCyclicError`));
    }
  },
  vh = `~memo`,
  yh = [];
function bh(e) {
  return typeof e == `object` && !!e;
}
function xh(e) {
  return e.map((e) => (e.path ? { ...e, path: e.path.slice() } : { ...e }));
}
var Sh = new WeakMap(),
  Ch = 0,
  wh = 1,
  Th = 2;
function Eh(e, t, n) {
  let r = Sh.get(e);
  if (r !== void 0) return r ? Th : Ch;
  if (t.has(e)) return Th;
  t.add(e);
  let i = Ch,
    a = (e) => {
      if (i !== Th && e?._zod) {
        let r = Eh(e, t, n);
        r > i && (i = r);
      }
    },
    o = (e, r) => {
      let i = Ch;
      for (let a of Reflect.ownKeys(e)) {
        let o = Object.getOwnPropertyDescriptor(e, a);
        if (r && !o.enumerable) continue;
        let s = o.get ? wh : o.value?._zod ? Eh(o.value, t, n) : Ch;
        s > i && (i = s);
      }
      return i;
    },
    s = (e) => {
      e > i && (i = e);
    },
    c = e._zod.def;
  switch (c.type) {
    case `object`: {
      let e = hd(c);
      (s(e ? o(e, !0) : wh), a(c.catchall));
      break;
    }
    case `array`:
      a(c.element);
      break;
    case `tuple`:
      for (let e of c.items) a(e);
      a(c.rest);
      break;
    case `record`:
    case `map`:
      (a(c.keyType), a(c.valueType));
      break;
    case `set`:
      a(c.valueType);
      break;
    case `union`:
      for (let e of c.options) a(e);
      break;
    case `intersection`:
      (a(c.left), a(c.right));
      break;
    case `optional`:
    case `nullable`:
    case `default`:
    case `prefault`:
    case `catch`:
    case `readonly`:
    case `nonoptional`:
    case `promise`:
    case `success`:
      a(c.innerType);
      break;
    case `pipe`:
      (a(c.in), a(c.out));
      break;
    case `function`:
      (a(c.input), a(c.output));
      break;
    case `lazy`: {
      let r = c._cachedInner ?? (n ? e._zod.innerType : void 0);
      s(r ? Eh(r, t, !1) : wh);
      break;
    }
    case `template_literal`:
    case `string`:
    case `number`:
    case `int`:
    case `boolean`:
    case `bigint`:
    case `symbol`:
    case `undefined`:
    case `null`:
    case `void`:
    case `never`:
    case `any`:
    case `unknown`:
    case `date`:
    case `nan`:
    case `enum`:
    case `literal`:
    case `file`:
    case `transform`:
    case `custom`:
      break;
    default:
      for (let e in c) {
        let t = Object.getOwnPropertyDescriptor(c, e);
        if (!t || t.get) continue;
        let n = t.value;
        if (n && typeof n == `object`) {
          if (n._zod) a(n);
          else if (Array.isArray(n)) for (let e of n) a(e);
        }
      }
  }
  return (t.delete(e), Dh(e, i));
}
function Dh(e, t) {
  return (t !== wh && Sh.set(e, t === Th), t);
}
function Oh(e, t) {
  let n = e.buckets.get(t);
  return (n || ((n = new WeakMap()), e.buckets.set(t, n)), n);
}
var kh,
  Ah = [],
  jh = {
    alloc(e, t, n) {
      let r = kh;
      if (!r) return n;
      kh = void 0;
      let i = { value: n, issues: null };
      return (r.set(t.value, i), Ah.push(i), n);
    },
    guard(e) {
      var t;
      ((t = e._zod).deferred ?? (t.deferred = []),
        e._zod.deferred.push(() => {
          let t = e._zod.parse,
            n = (e, n) => {
              if (n.direction !== `backward` && Nh(n, e.value)) throw new _h();
              return t(e, n);
            };
          ((e._zod.parse = n), e._zod.run === t && (e._zod.run = n));
        }));
    },
    attach(e) {
      var t;
      let n,
        r = !1,
        i,
        a;
      ((t = e._zod).deferred ?? (t.deferred = []),
        e._zod.deferred.push(() => {
          let t = e._zod.parse,
            o = (s, c) => {
              if (n === void 0) {
                let i = Eh(e, new Set(), !1);
                if (i === Ch)
                  return ((e._zod.parse = t), e._zod.run === o && (e._zod.run = t), t(s, c));
                i === Th || r ? (n = !0) : (r = !0);
              }
              let l = s.value;
              if (!bh(l)) return t(s, c);
              let u = c[vh];
              u || ((u = { buckets: new WeakMap(), backEdges: void 0 }), (c[vh] = u));
              let d;
              i === c ? (d = a) : ((d = Oh(u, e)), (i = c), (a = d));
              let f = d.get(l);
              if (f)
                return (
                  (s.value = f.value),
                  f.issues
                    ? f.issues.length && s.issues.push(...xh(f.issues))
                    : ((s.memo = !0),
                      u.backEdges ?? (u.backEdges = new WeakSet()),
                      u.backEdges.add(f.value)),
                  s
                );
              kh = d;
              let p = Ah.length,
                m = t(s, c);
              kh = void 0;
              let h = Ah.length > p ? Ah.pop() : void 0;
              return m instanceof Promise
                ? m.then((e) => (h && (h.issues = e.issues.length ? xh(e.issues) : yh), e))
                : (h && (h.issues = m.issues.length ? xh(m.issues) : yh), m);
            };
          ((e._zod.parse = o), e._zod.run === t && (e._zod.run = o));
        }));
    },
  };
function Mh() {
  return jh;
}
function Nh(e, t) {
  let n = e[vh]?.backEdges;
  return n !== void 0 && bh(t) && n.has(t);
}
var Ph = () => {
  let e = {
    string: { unit: `characters`, verb: `to have` },
    file: { unit: `bytes`, verb: `to have` },
    array: { unit: `items`, verb: `to have` },
    set: { unit: `items`, verb: `to have` },
    map: { unit: `entries`, verb: `to have` },
  };
  function t(t) {
    return e[t] ?? null;
  }
  let n = {
      regex: `input`,
      email: `email address`,
      url: `URL`,
      emoji: `emoji`,
      uuid: `UUID`,
      uuidv4: `UUIDv4`,
      uuidv6: `UUIDv6`,
      nanoid: `nanoid`,
      guid: `GUID`,
      cuid: `cuid`,
      cuid2: `cuid2`,
      ulid: `ULID`,
      xid: `XID`,
      ksuid: `KSUID`,
      datetime: `ISO datetime`,
      date: `ISO date`,
      time: `ISO time`,
      duration: `ISO duration`,
      ipv4: `IPv4 address`,
      ipv6: `IPv6 address`,
      mac: `MAC address`,
      cidrv4: `IPv4 range`,
      cidrv6: `IPv6 range`,
      base64: `base64-encoded string`,
      base64url: `base64url-encoded string`,
      json_string: `JSON string`,
      e164: `E.164 number`,
      currency_code: `currency code`,
      credit_card: `credit card number`,
      iban: `IBAN`,
      jwt: `JWT`,
      template_literal: `input`,
    },
    r = { nan: `NaN` };
  function i(e, t) {
    return e === `number` && typeof t == `number` && !Number.isFinite(t) ? String(t) : (r[e] ?? e);
  }
  return (e) => {
    switch (e.code) {
      case `invalid_type`:
        return `Invalid input: expected ${i(e.expected)}, received ${i(tf(e.input), e.input)}`;
      case `invalid_value`:
        return e.values.length === 1
          ? `Invalid input: expected ${Md(e.values[0])}`
          : `Invalid option: expected one of ${cd(e.values, `|`)}`;
      case `too_big`: {
        let n = e.exact ? `exactly ` : e.inclusive ? `<=` : `<`,
          r = t(e.origin);
        return r
          ? `Too big: expected ${e.origin ?? `value`} to have ${n}${e.maximum.toString()} ${r.unit ?? `elements`}`
          : `Too big: expected ${e.origin ?? `value`} to be ${n}${e.maximum.toString()}`;
      }
      case `too_small`: {
        let n = e.exact ? `exactly ` : e.inclusive ? `>=` : `>`,
          r = t(e.origin);
        return r
          ? `Too small: expected ${e.origin} to have ${n}${e.minimum.toString()} ${r.unit}`
          : `Too small: expected ${e.origin} to be ${n}${e.minimum.toString()}`;
      }
      case `invalid_format`: {
        let t = e;
        return t.format === `starts_with`
          ? `Invalid string: must start with "${t.prefix}"`
          : t.format === `ends_with`
            ? `Invalid string: must end with "${t.suffix}"`
            : t.format === `includes`
              ? `Invalid string: must include "${t.includes}"`
              : t.format === `regex`
                ? `Invalid string: must match pattern ${t.pattern}`
                : `Invalid ${n[t.format] ?? e.format}`;
      }
      case `not_multiple_of`:
        return `Invalid number: must be a multiple of ${e.divisor}`;
      case `unrecognized_keys`:
        return `Unrecognized key${e.keys.length > 1 ? `s` : ``}: ${cd(e.keys, `, `)}`;
      case `invalid_key`:
        return `Invalid key in ${e.origin}`;
      case `invalid_union`:
        return e.options && Array.isArray(e.options) && e.options.length > 0
          ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(` | `)}`
          : e.inclusive === !1
            ? `Invalid input: more than one option matched`
            : `Invalid input`;
      case `invalid_element`:
        return `Invalid value in ${e.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function Fh() {
  return { localeError: Ph() };
}
var Ih,
  Lh = class {
    constructor() {
      ((this._map = new WeakMap()), (this._idmap = new Map()));
    }
    add(e, ...t) {
      let n = t[0];
      return (
        this._map.set(e, n),
        n && typeof n == `object` && `id` in n && this._idmap.set(n.id, e),
        this
      );
    }
    clear() {
      return ((this._map = new WeakMap()), (this._idmap = new Map()), this);
    }
    remove(e) {
      let t = this._map.get(e);
      return (
        t && typeof t == `object` && `id` in t && this._idmap.delete(t.id),
        this._map.delete(e),
        this
      );
    }
    get(e) {
      let t = e._zod.parent;
      if (t) {
        let n = { ...(this.get(t) ?? {}) };
        delete n.id;
        let r = { ...n, ...this._map.get(e) };
        return Object.keys(r).length ? r : void 0;
      }
      return this._map.get(e);
    }
    has(e) {
      return this._map.has(e);
    }
  };
function Rh() {
  return new Lh();
}
(Ih = globalThis).__zod_globalRegistry ?? (Ih.__zod_globalRegistry = Rh());
var zh = globalThis.__zod_globalRegistry;
function Bh(e) {
  return ((e.checks &&= [...e.checks]), e);
}
function Vh(e, t) {
  return new e(Bh({ type: `string`, ...q(t) }));
}
function Hh(e, t) {
  return new e({ type: `string`, format: `email`, check: `string_format`, abort: !1, ...q(t) });
}
function Uh(e, t) {
  return new e({ type: `string`, format: `guid`, check: `string_format`, abort: !1, ...q(t) });
}
function Wh(e, t) {
  return new e({ type: `string`, format: `uuid`, check: `string_format`, abort: !1, ...q(t) });
}
function Gh(e, t) {
  return new e({
    type: `string`,
    format: `uuid`,
    check: `string_format`,
    abort: !1,
    version: `v4`,
    ...q(t),
  });
}
function Kh(e, t) {
  return new e({
    type: `string`,
    format: `uuid`,
    check: `string_format`,
    abort: !1,
    version: `v6`,
    ...q(t),
  });
}
function qh(e, t) {
  return new e({
    type: `string`,
    format: `uuid`,
    check: `string_format`,
    abort: !1,
    version: `v7`,
    ...q(t),
  });
}
function Jh(e, t) {
  return new e({ type: `string`, format: `url`, check: `string_format`, abort: !1, ...q(t) });
}
function Yh(e, t) {
  return new e({ type: `string`, format: `emoji`, check: `string_format`, abort: !1, ...q(t) });
}
function Xh(e, t) {
  return new e({ type: `string`, format: `nanoid`, check: `string_format`, abort: !1, ...q(t) });
}
function Zh(e, t) {
  return new e({ type: `string`, format: `cuid`, check: `string_format`, abort: !1, ...q(t) });
}
function Qh(e, t) {
  return new e({ type: `string`, format: `cuid2`, check: `string_format`, abort: !1, ...q(t) });
}
function $h(e, t) {
  return new e({ type: `string`, format: `ulid`, check: `string_format`, abort: !1, ...q(t) });
}
function eg(e, t) {
  return new e({ type: `string`, format: `xid`, check: `string_format`, abort: !1, ...q(t) });
}
function tg(e, t) {
  return new e({ type: `string`, format: `ksuid`, check: `string_format`, abort: !1, ...q(t) });
}
function ng(e, t) {
  return new e({ type: `string`, format: `ipv4`, check: `string_format`, abort: !1, ...q(t) });
}
function rg(e, t) {
  return new e({ type: `string`, format: `ipv6`, check: `string_format`, abort: !1, ...q(t) });
}
function ig(e, t) {
  return new e({ type: `string`, format: `cidrv4`, check: `string_format`, abort: !1, ...q(t) });
}
function ag(e, t) {
  return new e({ type: `string`, format: `cidrv6`, check: `string_format`, abort: !1, ...q(t) });
}
function og(e, t) {
  return new e({ type: `string`, format: `base64`, check: `string_format`, abort: !1, ...q(t) });
}
function sg(e, t) {
  return new e({ type: `string`, format: `base64url`, check: `string_format`, abort: !1, ...q(t) });
}
function cg(e, t) {
  return new e({ type: `string`, format: `e164`, check: `string_format`, abort: !1, ...q(t) });
}
function lg(e, t) {
  return new e({ type: `string`, format: `jwt`, check: `string_format`, abort: !1, ...q(t) });
}
function ug(e, t) {
  return new e({
    type: `string`,
    format: `datetime`,
    check: `string_format`,
    offset: !1,
    local: !1,
    precision: null,
    ...q(t),
  });
}
function dg(e, t) {
  return new e({ type: `string`, format: `date`, check: `string_format`, ...q(t) });
}
function fg(e, t) {
  return new e({
    type: `string`,
    format: `time`,
    check: `string_format`,
    precision: null,
    ...q(t),
  });
}
function pg(e, t) {
  return new e({ type: `string`, format: `duration`, check: `string_format`, ...q(t) });
}
function mg(e) {
  return new e({ type: `unknown` });
}
function hg(e, t) {
  return new e({ type: `never`, ...q(t) });
}
function gg(e, t) {
  return new Pp({ check: `max_length`, ...q(t), maximum: e });
}
function _g(e, t) {
  return new Fp({ check: `min_length`, ...q(t), minimum: e });
}
function vg(e, t) {
  return new Ip({ check: `length_equals`, ...q(t), length: e });
}
function yg(e, t) {
  return new Rp({ check: `string_format`, format: `regex`, ...q(t), pattern: e });
}
function bg(e) {
  return new zp({ check: `string_format`, format: `lowercase`, ...q(e) });
}
function xg(e) {
  return new Bp({ check: `string_format`, format: `uppercase`, ...q(e) });
}
function Sg(e, t) {
  return new Vp({ check: `string_format`, format: `includes`, ...q(t), includes: e });
}
function Cg(e, t) {
  return new Hp({ check: `string_format`, format: `starts_with`, ...q(t), prefix: e });
}
function wg(e, t) {
  return new Up({ check: `string_format`, format: `ends_with`, ...q(t), suffix: e });
}
function Tg(e) {
  return new Wp({ check: `overwrite`, tx: e });
}
function Eg(e) {
  return Tg((t) => t.normalize(e));
}
function Dg() {
  return Tg((e) => e.trim());
}
function Og() {
  return Tg((e) => e.toLowerCase());
}
function kg() {
  return Tg((e) => e.toUpperCase());
}
function Ag() {
  return Tg((e) => Cd(e));
}
function jg(e, t, n) {
  return new e({ type: `array`, element: t, ...q(n) });
}
function Mg(e, t, n) {
  return new e({ type: `custom`, check: `custom`, fn: t, ...q(n) });
}
function Ng(e, t) {
  let n = Pg(
    (t) => (
      (t.addIssue = (e) => {
        if (typeof e == `string`) t.issues.push(nf(e, t.value, n._zod.def));
        else {
          let r = e;
          (r.fatal && (r.continue = !1),
            (r.code ??= `custom`),
            `input` in r || (r.input = t.value),
            (r.inst ??= n),
            (r.continue ??= !n._zod.def.abort),
            t.issues.push(nf(r)));
        }
      }),
      e(t.value, t)
    ),
    t,
  );
  return n;
}
function Pg(e, t) {
  let n = new Mp({ check: `custom`, ...q(t) });
  return ((n._zod.check = e), n);
}
function Fg(e, ...t) {
  for (let n of t)
    for (let t of Reflect.ownKeys(n))
      Object.prototype.propertyIsEnumerable.call(n, t) && md(e, t, n[t]);
  return e;
}
function Ig(e) {
  let t = e?.target ?? `draft-2020-12`;
  return (
    t === `draft-4` && (t = `draft-04`),
    t === `draft-7` && (t = `draft-07`),
    {
      processors: e.processors ?? {},
      metadataRegistry: e?.metadata ?? zh,
      target: t,
      unrepresentable: e?.unrepresentable ?? `throw`,
      override: e?.override ?? (() => {}),
      io: e?.io ?? `output`,
      counter: 0,
      seen: new Map(),
      sharedDefsExtractedFor: void 0,
      sharedEmitDoneFor: void 0,
      cycles: e?.cycles ?? `ref`,
      reused: e?.reused ?? `inline`,
      intersections: [],
      deferred: [],
      external: e?.external ?? void 0,
    }
  );
}
function Lg(e, t, n, r, i) {
  let a =
    typeof t.unrepresentable == `function`
      ? t.unrepresentable({ zodSchema: e, path: r.path, message: i })
      : t.unrepresentable;
  if (a === `any`) return !1;
  if (a === void 0 || a === `throw`) throw Error(i);
  return (Object.assign(n, a), !0);
}
function Rg(e, t, n = { path: [], schemaPath: [] }) {
  var r;
  let i = e._zod.def,
    a = t.seen.get(e);
  if (a) return (a.count++, n.schemaPath.includes(e) && (a.cycle = n.path), a.schema);
  let o = { schema: {}, count: 1, cycle: void 0, path: n.path };
  (t.seen.set(e, o), (t.sharedDefsExtractedFor = void 0), (t.sharedEmitDoneFor = void 0));
  let s = e._zod.toJSONSchema?.();
  if (s) o.schema = s;
  else {
    let r = { ...n, schemaPath: [...n.schemaPath, e], path: n.path };
    if (e._zod.processJSONSchema) e._zod.processJSONSchema(t, o.schema, r);
    else {
      let n = o.schema,
        a = t.processors[i.type];
      if (!a) throw Error(`[toJSONSchema]: Non-representable type encountered: ${i.type}`);
      a(e, t, n, r);
    }
    let a = e._zod.parent;
    a && ((o.ref ||= a), Rg(a, t, r), (t.seen.get(a).isParent = !0));
  }
  let c = t.metadataRegistry.get(e);
  return (
    c && Fg(o.schema, c),
    t.io === `input` && Jg(e) && (delete o.schema.examples, delete o.schema.default),
    t.io === `input` &&
      `_prefault` in o.schema &&
      ((r = o.schema).default ?? (r.default = o.schema._prefault)),
    delete o.schema._prefault,
    t.seen.get(e).schema
  );
}
function zg(e) {
  return e.replace(/~/g, `~0`).replace(/\//g, `~1`);
}
function Bg(e, t) {
  let n = e.seen.get(t);
  if (!n) throw Error(`Unprocessed schema. This is a bug in Zod.`);
  if (e.external && e.sharedDefsExtractedFor === e.external) return;
  let r = new Map();
  for (let t of e.seen.entries()) {
    let n = e.metadataRegistry.get(t[0])?.id;
    if (n) {
      let e = r.get(n);
      if (e && e !== t[0])
        throw Error(
          `Duplicate schema id "${n}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`,
        );
      r.set(n, t[0]);
    }
  }
  let i = (t) => {
      let r = e.target === `draft-2020-12` ? `$defs` : `definitions`;
      if (e.external) {
        let n = e.external.registry.get(t[0])?.id,
          i = e.external.uri ?? ((e) => e);
        if (n) return { ref: i(n) };
        let a = t[1].defId ?? t[1].schema.id ?? `schema${e.counter++}`;
        return ((t[1].defId = a), { defId: a, ref: `${i(`__shared`)}#/${r}/${zg(a)}` });
      }
      let i = `#/${r}/`;
      if (t[1] === n && !t[1].schema.id) return { ref: `#` };
      let a = t[1].schema.id ?? `__schema${e.counter++}`;
      return { defId: a, ref: i + zg(a) };
    },
    a = (e) => {
      if (e[1].schema.$ref) return;
      let t = e[1],
        { ref: n, defId: r } = i(e);
      ((t.def = { ...t.schema }), r && (t.defId = r));
      let a = t.schema;
      for (let e in a) delete a[e];
      a.$ref = n;
    };
  if (e.cycles === `throw`)
    for (let t of e.seen.entries()) {
      let e = t[1];
      if (e.cycle)
        throw Error(`Cycle detected: #/${e.cycle?.join(`/`)}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
    }
  for (let n of e.seen.entries()) {
    let r = n[1];
    if (t === n[0]) a(n);
    else {
      if (e.external) {
        let r = e.external.registry.get(n[0])?.id;
        if (t !== n[0] && r) {
          a(n);
          continue;
        }
      }
      (e.metadataRegistry.get(n[0])?.id || r.cycle || (r.count > 1 && e.reused === `ref`)) && a(n);
    }
  }
  e.external && (e.sharedDefsExtractedFor = e.external);
}
function Vg(e) {
  let t = e.anyOf;
  if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
  let n = [];
  for (let e of t) {
    if (!e || typeof e != `object`) return;
    Vg(e);
    let t = Object.keys(e);
    if (t.length !== 1 || t[0] !== `type`) return;
    let r = e.type;
    for (let e of Array.isArray(r) ? r : [r]) {
      if (typeof e != `string`) return;
      n.includes(e) || n.push(e);
    }
  }
  (delete e.anyOf, (e.type = n.length === 1 ? n[0] : n));
}
var Hg = new Set([`type`, `properties`, `required`, `additionalProperties`]),
  Ug = [`oneOf`, `anyOf`];
function Wg(e) {
  let t = e.additionalProperties;
  return t === void 0 || t === !1 || typeof t != `object` || !t
    ? null
    : Object.keys(t).length
      ? t
      : null;
}
function Gg(e) {
  let t = [];
  for (let n of e) {
    if (typeof n != `object` || n.type !== `object`) return null;
    for (let e in n) if (!Hg.has(e)) return null;
    t.push(n);
  }
  let n = {},
    r = new Set();
  for (let e of t) {
    for (let r in e.properties) {
      if (Object.prototype.hasOwnProperty.call(n, r)) continue;
      let e = [];
      for (let n of t) {
        let t = n.properties?.[r] ?? Wg(n);
        t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
      }
      md(n, r, e.length === 1 ? e[0] : (Gg(e) ?? { allOf: e }));
    }
    for (let t of e.required ?? []) r.add(t);
  }
  let i = { type: `object`, properties: n };
  if ((r.size && (i.required = [...r]), t.every((e) => e.additionalProperties === !1)))
    i.additionalProperties = !1;
  else {
    let e = [];
    for (let n of t) {
      let t = Wg(n);
      t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
    }
    e.length === 1
      ? (i.additionalProperties = e[0])
      : e.length > 1 && (i.additionalProperties = { allOf: e });
  }
  return i;
}
function Kg(e) {
  let t = e.allOf;
  if (!Array.isArray(t) || t.length < 2) return;
  for (let t of Hg) if (t in e) return;
  let n = t.filter((e) => Ug.some((t) => Array.isArray(e[t]))),
    r = null;
  if (!n.length) r = Gg(t);
  else {
    let e = n[0],
      i = Ug.find((t) => Array.isArray(e[t]));
    if (Object.keys(e).length !== 1) return;
    let a = t.filter((t) => t !== e),
      o = e[i].map((e) => Gg([...a, e]));
    if (o.some((e) => !e)) return;
    r = { [i]: o };
  }
  r && (delete e.allOf, Fg(e, r));
}
function qg(e, t) {
  let n = e.seen.get(t);
  if (!n) throw Error(`Unprocessed schema. This is a bug in Zod.`);
  let r = (t) => {
    let n = e.seen.get(t);
    if (n.ref === null) return;
    let i = n.def ?? n.schema,
      a = { ...i },
      o = n.ref;
    if (((n.ref = null), o)) {
      r(o);
      let n = e.seen.get(o),
        s = n.schema;
      if (
        (s.$ref &&
        (e.target === `draft-07` || e.target === `draft-04` || e.target === `openapi-3.0`)
          ? ((i.allOf = i.allOf ?? []), i.allOf.push(s))
          : Fg(i, s),
        Fg(i, a),
        t._zod.parent === o)
      )
        for (let e in i) e !== `$ref` && e !== `allOf` && (e in a || delete i[e]);
      if (s.$ref && n.def)
        for (let e in i)
          e !== `$ref` &&
            e !== `allOf` &&
            e in n.def &&
            JSON.stringify(i[e]) === JSON.stringify(n.def[e]) &&
            delete i[e];
    }
    let s = t._zod.parent;
    if (s && s !== o) {
      r(s);
      let t = e.seen.get(s);
      if (t?.schema.$ref && ((i.$ref = t.schema.$ref), t.def))
        for (let e in i)
          e !== `$ref` &&
            e !== `allOf` &&
            e in t.def &&
            JSON.stringify(i[e]) === JSON.stringify(t.def[e]) &&
            delete i[e];
    }
    e.override({ zodSchema: t, jsonSchema: i, path: n.path ?? [] });
  };
  if (!e.external || e.sharedEmitDoneFor !== e.external) {
    for (let t of [...e.seen.entries()].reverse()) r(t[0]);
    if (e.target !== `openapi-3.0`) for (let t of e.seen.entries()) Vg(t[1].def ?? t[1].schema);
    for (let t of e.deferred) t();
    if (e.intersections.length) {
      let t = new Map();
      for (let n of e.seen.values())
        for (let e of [n.schema, n.def]) {
          let n = e?.allOf;
          if (!Array.isArray(n)) continue;
          let r = t.get(n);
          r ? r.push(e) : t.set(n, [e]);
        }
      for (let n of e.intersections) for (let e of t.get(n) ?? []) Kg(e);
    }
  }
  let i = {};
  if (
    (e.target === `draft-2020-12`
      ? (i.$schema = `https://json-schema.org/draft/2020-12/schema`)
      : e.target === `draft-07`
        ? (i.$schema = `http://json-schema.org/draft-07/schema#`)
        : e.target === `draft-04`
          ? (i.$schema = `http://json-schema.org/draft-04/schema#`)
          : e.target,
    e.external?.uri)
  ) {
    let n = e.external.registry.get(t)?.id;
    if (!n) throw Error('Schema is missing an `id` property');
    i.$id = e.external.uri(n);
  }
  Fg(i, n.defId ? n.schema : (n.def ?? n.schema));
  let a = e.metadataRegistry.get(t)?.id;
  a !== void 0 && i.id === a && delete i.id;
  let o = e.external?.defs ?? {};
  if (!e.external || e.sharedEmitDoneFor !== e.external)
    for (let t of e.seen.entries()) {
      let e = t[1];
      e.def && e.defId && (e.def.id === e.defId && delete e.def.id, md(o, e.defId, e.def));
    }
  (e.external && (e.sharedEmitDoneFor = e.external),
    e.external ||
      (Object.keys(o).length > 0 &&
        (e.target === `draft-2020-12` ? (i.$defs = o) : (i.definitions = o))));
  try {
    let n = JSON.parse(JSON.stringify(i));
    return (
      Object.defineProperty(n, '~standard', {
        value: {
          ...t[`~standard`],
          jsonSchema: {
            input: Xg(t, `input`, e.processors),
            output: Xg(t, `output`, e.processors),
          },
        },
        enumerable: !1,
        writable: !1,
      }),
      n
    );
  } catch {
    throw Error(`Error converting schema to JSON.`);
  }
}
function Jg(e, t) {
  let n = t ?? { seen: new Set() };
  if (n.seen.has(e)) return !1;
  n.seen.add(e);
  let r = e._zod.def;
  if (r.type === `transform`) return !0;
  if (r.type === `array`) return Jg(r.element, n);
  if (r.type === `set`) return Jg(r.valueType, n);
  if (r.type === `lazy`) return Jg(r.getter(), n);
  if (
    r.type === `promise` ||
    r.type === `optional` ||
    r.type === `nonoptional` ||
    r.type === `nullable` ||
    r.type === `readonly` ||
    r.type === 'default' ||
    r.type === `prefault` ||
    r.type === `catch`
  )
    return Jg(r.innerType, n);
  if (r.type === `intersection`) return Jg(r.left, n) || Jg(r.right, n);
  if (r.type === `record` || r.type === `map`) return Jg(r.keyType, n) || Jg(r.valueType, n);
  if (r.type === `pipe`) return e._zod.traits.has(`$ZodCodec`) ? !0 : Jg(r.in, n) || Jg(r.out, n);
  if (r.type === `object`) {
    for (let e in r.shape) if (Jg(r.shape[e], n)) return !0;
    return !1;
  }
  if (r.type === `union`) {
    for (let e of r.options) if (Jg(e, n)) return !0;
    return !1;
  }
  if (r.type === `tuple`) {
    for (let e of r.items) if (Jg(e, n)) return !0;
    return !!(r.rest && Jg(r.rest, n));
  }
  return !1;
}
var Yg =
    (e, t = {}) =>
    (n) => {
      let r = Ig({ ...n, processors: t });
      return (Rg(e, r), Bg(r, e), qg(r, e));
    },
  Xg =
    (e, t, n = {}) =>
    (r) => {
      let { libraryOptions: i, target: a } = r ?? {},
        o = Ig({ ...(i ?? {}), target: a, io: t, processors: n });
      return (Rg(e, o), Bg(o, e), qg(o, e));
    },
  Zg = (e, t, n) => {
    (e[t] === void 0 || n > e[t]) && (e[t] = n);
  },
  Qg = (e, t, n) => {
    (e[t] === void 0 || n < e[t]) && (e[t] = n);
  },
  $g = (e, t) => {
    (Zg(e, `minimum`, t), Qg(e, `maximum`, t));
  },
  e_ = (e, t) => {
    ((e.multipleOf ??= []), e.multipleOf.includes(t) || e.multipleOf.push(t));
  },
  t_ = (e, t) => {
    ((e.patterns ??= new Set()), e.patterns.add(t));
  },
  n_ = (e, t) => {
    e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
  },
  r_ = (e, t) => {
    ((e.format = t), t.includes(`int`) && (e.isInt = !0));
  },
  i_ = (e, t) => Zg(e, `minimum`, t.minimum),
  a_ = (e, t) => Qg(e, `maximum`, t.maximum),
  o_ = (e) => (t, n) => {
    r_(t, n.format);
    let [r, i] = e[n.format];
    (Zg(t, `minimum`, r), Qg(t, `maximum`, i));
  },
  s_ = {
    greater_than: (e, t) => Zg(e, t.inclusive ? `minimum` : `exclusiveMinimum`, t.value),
    less_than: (e, t) => Qg(e, t.inclusive ? `maximum` : `exclusiveMaximum`, t.value),
    multiple_of: (e, t) => e_(e, t.value),
    number_format: o_(Pd),
    bigint_format: o_(Fd),
    min_length: i_,
    max_length: a_,
    length_equals: (e, t) => $g(e, t.length),
    min_size: i_,
    max_size: a_,
    size_equals: (e, t) => $g(e, t.size),
    string_format: (e, t) => {
      (r_(e, t.format),
        t.pattern && t_(e, t.pattern),
        (t.format === `base64` || t.format === `base64url`) && (e.contentEncoding = t.format),
        (t.local || t.precision === -1) && (e.laxFormat = !0));
    },
    mime_type: (e, t) => n_(e, t.mime),
  };
function c_(e) {
  let t = {},
    n = e._zod.def,
    r = e._zod.traits.has(`$ZodCheck`) ? [e, ...(n.checks ?? [])] : (n.checks ?? []);
  for (let e of r) s_[e._zod.def.check]?.(t, e._zod.def);
  let i = e._zod.bag;
  (i.minimum !== void 0 && Zg(t, `minimum`, i.minimum),
    i.exclusiveMinimum !== void 0 && Zg(t, `exclusiveMinimum`, i.exclusiveMinimum),
    i.maximum !== void 0 && Qg(t, `maximum`, i.maximum),
    i.exclusiveMaximum !== void 0 && Qg(t, `exclusiveMaximum`, i.exclusiveMaximum),
    i.multipleOf !== void 0 && e_(t, i.multipleOf),
    i.format !== void 0 && ((t.format ??= i.format), i.format.includes(`int`) && (t.isInt = !0)),
    i.mime && n_(t, i.mime));
  for (let e of i.patterns ?? []) t_(t, e);
  return t;
}
var l_ = { guid: `uuid`, url: `uri`, datetime: `date-time`, json_string: `json-string`, regex: `` },
  u_ = new Map([
    [Dm, yp],
    [km, bp],
  ]),
  d_ = (e) => u_.get(e) ?? e,
  f_ = (e, t, n, r) => {
    let i = n;
    i.type = `string`;
    let {
      minimum: a,
      maximum: o,
      format: s,
      patterns: c,
      contentEncoding: l,
      laxFormat: u,
    } = c_(e);
    if (
      (typeof a == `number` && (i.minLength = a),
      typeof o == `number` && (i.maxLength = o),
      s &&
        ((i.format = l_[s] ?? s),
        i.format === `` && delete i.format,
        (s === `time` || u) && delete i.format),
      l && (i.contentEncoding = l),
      c && c.size > 0)
    ) {
      let e = [...c].map(d_);
      e.length === 1
        ? (i.pattern = e[0].source)
        : e.length > 1 &&
          (i.allOf = [
            ...e.map((e) => ({
              ...(t.target === `draft-07` || t.target === `draft-04` || t.target === `openapi-3.0`
                ? { type: `string` }
                : {}),
              pattern: e.source,
            })),
          ]);
    }
  },
  p_ = (e, t, n, r) => {
    n.not = {};
  },
  m_ = (e, t, n, r) => {
    let i = sd(e._zod.def.entries);
    i.length === 0
      ? (n.not = {})
      : (i.every((e) => typeof e == `number`) && (n.type = `number`),
        i.every((e) => typeof e == `string`) && (n.type = `string`),
        (n.enum = i));
  },
  h_ = (e, t, n, r) => {
    Lg(e, t, n, r, `Custom types cannot be represented in JSON Schema`);
  },
  g_ = (e, t, n, r) => {
    Lg(e, t, n, r, `Transforms cannot be represented in JSON Schema`);
  },
  __ = (e, t, n, r) => {
    let i = n,
      a = e._zod.def,
      { minimum: o, maximum: s } = c_(e);
    (typeof o == `number` && (i.minItems = o),
      typeof s == `number` && (i.maxItems = s),
      (i.type = `array`),
      (i.items = Rg(a.element, t, { ...r, path: [...r.path, `items`] })));
  };
function v_(e) {
  let t = e._zod.def;
  return t.type === `pipe` && t.in._zod.traits.has(`$ZodTransform`)
    ? v_(t.out)
    : t.type === `catch`
      ? v_(t.innerType)
      : e._zod.optin;
}
var y_ = (e, t, n, r) => {
    let i = n,
      a = e._zod.def,
      o = a.shape;
    if (
      Object.getOwnPropertySymbols(o).length &&
      Lg(e, t, i, r, `Symbol keys cannot be represented in JSON Schema`)
    )
      return;
    ((i.type = `object`), (i.properties = {}));
    for (let e in o) md(i.properties, e, Rg(o[e], t, { ...r, path: [...r.path, `properties`, e] }));
    let s = [];
    for (let e of Object.keys(o)) {
      let n = a.shape[e];
      (t.io === `input` ? v_(n) === void 0 : n._zod.optout === void 0) && s.push(e);
    }
    (s.length > 0 && (i.required = s),
      a.catchall?._zod.def.type === `never`
        ? (i.additionalProperties = !1)
        : a.catchall
          ? a.catchall &&
            (i.additionalProperties = Rg(a.catchall, t, {
              ...r,
              path: [...r.path, `additionalProperties`],
            }))
          : t.io === `output` && (i.additionalProperties = !1));
  },
  b_ = (e, t, n, r) => {
    let i = e._zod.def,
      a = i.inclusive === !1,
      o = i.options.map((e, n) => Rg(e, t, { ...r, path: [...r.path, a ? `oneOf` : `anyOf`, n] }));
    a ? (n.oneOf = o) : (n.anyOf = o);
  },
  x_ = (e, t, n, r) => {
    let i = e._zod.def,
      a = Rg(i.left, t, { ...r, path: [...r.path, `allOf`, 0] }),
      o = Rg(i.right, t, { ...r, path: [...r.path, `allOf`, 1] }),
      s = (e) => `allOf` in e && Object.keys(e).length === 1,
      c = [...(s(a) ? a.allOf : [a]), ...(s(o) ? o.allOf : [o])];
    ((n.allOf = c), t.intersections.push(c));
  },
  S_ = (e, t, n, r) => {
    let i = e._zod.def,
      a = Rg(i.innerType, t, r),
      o = t.seen.get(e);
    t.target === `openapi-3.0`
      ? ((o.ref = i.innerType), (n.nullable = !0))
      : (n.anyOf = [a, { type: `null` }]);
  },
  C_ = (e, t, n, r) => {
    let i = e._zod.def;
    Rg(i.innerType, t, r);
    let a = t.seen.get(e);
    a.ref = i.innerType;
  },
  w_ = Symbol();
function T_(e, t, n, r, i) {
  let a = !1,
    o = JSON.stringify(e, (e, t) => (typeof t == `bigint` ? ((a = !0), null) : t));
  return a
    ? (Lg(t, n, r, i, `BigInt defaults cannot be represented in JSON Schema`), w_)
    : JSON.parse(o);
}
var E_ = (e, t, n, r) => {
    let i = e._zod.def;
    Rg(i.innerType, t, r);
    let a = t.seen.get(e);
    a.ref = i.innerType;
    let o = T_(i.defaultValue, e, t, n, r);
    o !== w_ && (n.default = o);
  },
  D_ = (e, t, n, r) => {
    let i = e._zod.def;
    Rg(i.innerType, t, r);
    let a = t.seen.get(e);
    if (((a.ref = i.innerType), t.io !== `input`)) return;
    let o = T_(i.defaultValue, e, t, n, r);
    o !== w_ && (n._prefault = o);
  },
  O_ = (e, t, n, r) => {
    let i = e._zod.def;
    Rg(i.innerType, t, r);
    let a = t.seen.get(e);
    a.ref = i.innerType;
    let o;
    try {
      o = i.catchValue(void 0);
    } catch {
      Lg(e, t, n, r, `Dynamic catch values are not supported in JSON Schema`);
      return;
    }
    n.default = o;
  },
  k_ = (e, t, n, r) => {
    let i = e._zod.def,
      a = i.in._zod.traits.has(`$ZodTransform`),
      o = t.io === `input` ? (a ? i.out : i.in) : i.out;
    Rg(o, t, r);
    let s = t.seen.get(e);
    s.ref = o;
  },
  A_ = (e, t, n, r) => {
    let i = e._zod.def;
    Rg(i.innerType, t, r);
    let a = t.seen.get(e);
    ((a.ref = i.innerType), (n.readOnly = !0));
  },
  j_ = (e, t, n, r) => {
    let i = e._zod.def;
    Rg(i.innerType, t, r);
    let a = t.seen.get(e);
    a.ref = i.innerType;
  };
function M_(e, t) {
  try {
    var n = e();
  } catch (e) {
    return t(e);
  }
  return n && n.then ? n.then(void 0, t) : n;
}
function N_(e, t) {
  for (var n = {}; e.length;) {
    var r = e[0],
      i = r.code,
      a = r.message,
      o = r.path.join(`.`);
    if (!n[o]) {
      if (`unionErrors` in r) {
        var s = r.unionErrors[0].errors[0];
        n[o] = { message: s.message, type: s.code };
      } else n[o] = { message: a, type: i };
    }
    if (
      (`unionErrors` in r &&
        r.unionErrors.forEach(function (t) {
          return t.errors.forEach(function (t) {
            return e.push(t);
          });
        }),
      t)
    ) {
      var c = n[o].types,
        l = c && c[r.code];
      n[o] = iu(o, t, n, i, l ? [].concat(l, r.message) : r.message);
    }
    e.shift();
  }
  return n;
}
function P_(e, t) {
  for (var n = {}; e.length;) {
    var r = e[0],
      i = r.code,
      a = r.message,
      o = r.path.join(`.`);
    if (!n[o]) {
      if (r.code === `invalid_union` && r.errors.length > 0) {
        var s = r.errors[0][0];
        n[o] = { message: s.message, type: s.code };
      } else n[o] = { message: a, type: i };
    }
    if (
      (r.code === `invalid_union` &&
        r.errors.forEach(function (t) {
          return t.forEach(function (t) {
            return e.push(t);
          });
        }),
      t)
    ) {
      var c = n[o].types,
        l = c && c[r.code];
      n[o] = iu(o, t, n, i, l ? [].concat(l, r.message) : r.message);
    }
    e.shift();
  }
  return n;
}
function F_(e, t, n) {
  if (
    (n === void 0 && (n = {}),
    (function (e) {
      return `_def` in e && typeof e._def == `object` && `typeName` in e._def;
    })(e))
  )
    return function (r, i, a) {
      try {
        return Promise.resolve(
          M_(
            function () {
              return Promise.resolve(e[n.mode === `sync` ? `parse` : `parseAsync`](r, t)).then(
                function (e) {
                  return (
                    a.shouldUseNativeValidation && rd({}, a),
                    { errors: {}, values: n.raw ? Object.assign({}, r) : e }
                  );
                },
              );
            },
            function (e) {
              if (
                (function (e) {
                  return Array.isArray(e?.issues);
                })(e)
              )
                return {
                  values: {},
                  errors: id(
                    N_(e.errors, !a.shouldUseNativeValidation && a.criteriaMode === `all`),
                    a,
                  ),
                };
              throw e;
            },
          ),
        );
      } catch (e) {
        return Promise.reject(e);
      }
    };
  if (
    (function (e) {
      return `_zod` in e && typeof e._zod == `object`;
    })(e)
  )
    return function (r, i, a) {
      try {
        return Promise.resolve(
          M_(
            function () {
              return Promise.resolve((n.mode === `sync` ? Lf : zf)(e, r, t)).then(function (e) {
                return (
                  a.shouldUseNativeValidation && rd({}, a),
                  { errors: {}, values: n.raw ? Object.assign({}, r) : e }
                );
              });
            },
            function (e) {
              if (
                (function (e) {
                  return e instanceof Af;
                })(e)
              )
                return {
                  values: {},
                  errors: id(
                    P_(e.issues, !a.shouldUseNativeValidation && a.criteriaMode === `all`),
                    a,
                  ),
                };
              throw e;
            },
          ),
        );
      } catch (e) {
        return Promise.reject(e);
      }
    };
  throw Error(`Invalid input: not a Zod schema`);
}
var I_ = new WeakSet([Object.prototype, Error.prototype]);
function L_(e, t, n) {
  Object.defineProperty(e, t, {
    configurable: !0,
    enumerable: !1,
    get() {
      let e = n(this);
      return (Object.defineProperty(this, t, { value: e, configurable: !0, writable: !0 }), e);
    },
    set(e) {
      Object.defineProperty(this, t, { value: e, configurable: !0, writable: !0 });
    },
  });
}
var R_ = Y(
    `ZodError`,
    (e, t) => {
      (Af.init(e, t), (e.name = `ZodError`));
      let n = Object.getPrototypeOf(e);
      I_.has(n) ||
        (I_.add(n),
        L_(n, `format`, (e) => (t) => Pf(e, t)),
        L_(n, `flatten`, (e) => (t) => Nf(e, t)),
        L_(n, `addIssue`, (e) => (t) => {
          (e.issues.push(t), (e.message = JSON.stringify(e.issues, ld, 2)));
        }),
        L_(n, `addIssues`, (e) => (t) => {
          (e.issues.push(...t), (e.message = JSON.stringify(e.issues, ld, 2)));
        }),
        Object.defineProperty(n, 'isEmpty', {
          configurable: !0,
          enumerable: !1,
          get() {
            return this.issues.length === 0;
          },
        }));
    },
    void 0,
    { Parent: Error },
  ),
  z_ = If(R_),
  B_ = Rf(R_),
  V_ = Bf(R_),
  H_ = Hf(R_),
  U_ = Jf(R_),
  W_ = Yf(R_),
  G_ = Xf(R_),
  K_ = Zf(R_),
  q_ = Qf(R_),
  J_ = $f(R_),
  Y_ = ep(R_),
  X_ = tp(R_);
function Z_() {
  Sf.localeError || Cf(Fh());
}
function Q_() {
  Sf.memoizer || Cf({ memoizer: Mh() });
}
var Q = Y(`ZodType`, (e, t) => (Z_(), X.init(e, t), (e.def = t), (e.type = t.type), e), {
    check(...e) {
      let t = this.def;
      return this.clone(
        xd(t, {
          checks: [
            ...(t.checks ?? []),
            ...e.map((e) =>
              typeof e == `function`
                ? { _zod: { check: e, def: { check: `custom` }, onattach: [] } }
                : e,
            ),
          ],
        }),
        { parent: !0 },
      );
    },
    with(...e) {
      return this.check(...e);
    },
    clone(e, t) {
      return jd(this, e, t);
    },
    brand() {
      return this;
    },
    register(e, t) {
      return (e.add(this, t), this);
    },
    refine(e, t) {
      return this.check(s0(e, t));
    },
    superRefine(e, t) {
      return this.check(c0(e, t));
    },
    overwrite(e) {
      return this.check(Tg(e));
    },
    optional() {
      return U1(this);
    },
    exactOptional() {
      return G1(this);
    },
    nullable() {
      return q1(this);
    },
    nullish() {
      return U1(q1(this));
    },
    nonoptional(e) {
      return $1(this, e);
    },
    array() {
      return j1(this);
    },
    or(e) {
      return F1([this, e]);
    },
    and(e) {
      return L1(this, e);
    },
    transform(e) {
      return r0(this, V1(e));
    },
    default(e) {
      return Y1(this, e);
    },
    prefault(e) {
      return Z1(this, e);
    },
    catch(e) {
      return t0(this, e);
    },
    pipe(e) {
      return r0(this, e);
    },
    readonly() {
      return a0(this);
    },
    describe(e) {
      let t = this.clone();
      return (zh.add(t, { description: e }), t);
    },
    meta(...e) {
      if (e.length === 0) return zh.get(this);
      let t = this.clone();
      return (zh.add(t, e[0]), t);
    },
    isOptional() {
      return this.safeParse(void 0).success;
    },
    isNullable() {
      return this.safeParse(null).success;
    },
    apply(e, ...t) {
      return t.length === 0 ? e(this) : e(this, ...t);
    },
    get '~standard'() {
      return of(this, `~standard`, {
        ...Yp(this),
        jsonSchema: { input: Xg(this, `input`), output: Xg(this, `output`) },
      });
    },
    set '~standard'(e) {
      af(this, `~standard`, e);
    },
    parse: function e(t, n) {
      return z_(this, t, n, { callee: e });
    },
    parseAsync: async function e(t, n) {
      return await B_(this, t, n, { callee: e });
    },
    safeParse(e, t) {
      return V_(this, e, t);
    },
    async safeParseAsync(e, t) {
      return H_(this, e, t);
    },
    get spa() {
      return this?.safeParseAsync;
    },
    set spa(e) {
      af(this, `spa`, e);
    },
    validate(e, t) {
      return Gf(this, e, t);
    },
    validateAsync(e, t) {
      return qf(this, e, t);
    },
    encode: function e(t, n) {
      return U_(this, t, n, { callee: e });
    },
    decode: function e(t, n) {
      return W_(this, t, n, { callee: e });
    },
    encodeAsync: async function e(t, n) {
      return await G_(this, t, n, { callee: e });
    },
    decodeAsync: async function e(t, n) {
      return await K_(this, t, n, { callee: e });
    },
    safeEncode(e, t) {
      return q_(this, e, t);
    },
    safeDecode(e, t) {
      return J_(this, e, t);
    },
    async safeEncodeAsync(e, t) {
      return Y_(this, e, t);
    },
    async safeDecodeAsync(e, t) {
      return X_(this, e, t);
    },
    toJSONSchema(e) {
      return Yg(this, {})(e);
    },
    get description() {
      return zh.get(this)?.description;
    },
    get _def() {
      return this._zod.def;
    },
  }),
  $_ = Y(
    `_ZodString`,
    (e, t) => {
      (Xp.init(e, t), Q.init(e, t), (e._zod.processJSONSchema = (t, n, r) => f_(e, t, n, r)));
    },
    sf(
      {
        format: (e) => c_(e).format ?? null,
        minLength: (e) => c_(e).minimum ?? null,
        maxLength: (e) => c_(e).maximum ?? null,
      },
      {
        regex(...e) {
          return this.check(yg(...e));
        },
        includes(...e) {
          return this.check(Sg(...e));
        },
        startsWith(...e) {
          return this.check(Cg(...e));
        },
        endsWith(...e) {
          return this.check(wg(...e));
        },
        min(...e) {
          return this.check(_g(...e));
        },
        max(...e) {
          return this.check(gg(...e));
        },
        length(...e) {
          return this.check(vg(...e));
        },
        nonempty(...e) {
          return this.check(_g(1, ...e));
        },
        lowercase(e) {
          return this.check(bg(e));
        },
        uppercase(e) {
          return this.check(xg(e));
        },
        trim() {
          return this.check(Dg());
        },
        normalize(...e) {
          return this.check(Eg(...e));
        },
        toLowerCase() {
          return this.check(Og());
        },
        toUpperCase() {
          return this.check(kg());
        },
        slugify() {
          return this.check(Ag());
        },
      },
    ),
  ),
  e1 = Y(
    `ZodString`,
    (e, t) => {
      (Xp.init(e, t), $_.init(e, t));
    },
    {
      email(e) {
        return this.check(Hh(o1, e));
      },
      url(e) {
        return this.check(Jh(u1, e));
      },
      jwt(e) {
        return this.check(lg(T1, e));
      },
      emoji(e) {
        return this.check(Yh(d1, e));
      },
      guid(e) {
        return this.check(Uh(c1, e));
      },
      uuid(e) {
        return this.check(Wh(l1, e));
      },
      uuidv4(e) {
        return this.check(Gh(l1, e));
      },
      uuidv6(e) {
        return this.check(Kh(l1, e));
      },
      uuidv7(e) {
        return this.check(qh(l1, e));
      },
      nanoid(e) {
        return this.check(Xh(f1, e));
      },
      cuid(e) {
        return this.check(Zh(p1, e));
      },
      cuid2(e) {
        return this.check(Qh(m1, e));
      },
      ulid(e) {
        return this.check($h(h1, e));
      },
      base64(e) {
        return this.check(og(S1, e));
      },
      base64url(e) {
        return this.check(sg(C1, e));
      },
      xid(e) {
        return this.check(eg(g1, e));
      },
      ksuid(e) {
        return this.check(tg(_1, e));
      },
      ipv4(e) {
        return this.check(ng(v1, e));
      },
      ipv6(e) {
        return this.check(rg(y1, e));
      },
      cidrv4(e) {
        return this.check(ig(b1, e));
      },
      cidrv6(e) {
        return this.check(ag(x1, e));
      },
      e164(e) {
        return this.check(cg(w1, e));
      },
      datetime(e) {
        return this.check(ug(n1, e));
      },
      date(e) {
        return this.check(dg(r1, e));
      },
      time(e) {
        return this.check(fg(i1, e));
      },
      duration(e) {
        return this.check(pg(a1, e));
      },
    },
  );
function t1(e) {
  return Vh(e1, e);
}
var $ = Y(`ZodStringFormat`, (e, t) => {
    (Z.init(e, t), $_.init(e, t));
  }),
  n1 = Y(`ZodISODateTime`, (e, t) => {
    (hm.init(e, t), $.init(e, t));
  }),
  r1 = Y(`ZodISODate`, (e, t) => {
    (gm.init(e, t), $.init(e, t));
  }),
  i1 = Y(`ZodISOTime`, (e, t) => {
    (_m.init(e, t), $.init(e, t));
  }),
  a1 = Y(`ZodISODuration`, (e, t) => {
    (vm.init(e, t), $.init(e, t));
  }),
  o1 = Y(`ZodEmail`, (e, t) => {
    ($p.init(e, t), $.init(e, t));
  });
function s1(e) {
  return Hh(o1, e);
}
var c1 = Y(`ZodGUID`, (e, t) => {
    (Zp.init(e, t), $.init(e, t));
  }),
  l1 = Y(`ZodUUID`, (e, t) => {
    (Qp.init(e, t), $.init(e, t));
  }),
  u1 = Y(`ZodURL`, (e, t) => {
    (sm.init(e, t), $.init(e, t));
  }),
  d1 = Y(`ZodEmoji`, (e, t) => {
    (cm.init(e, t), $.init(e, t));
  }),
  f1 = Y(`ZodNanoID`, (e, t) => {
    (lm.init(e, t), $.init(e, t));
  }),
  p1 = Y(`ZodCUID`, (e, t) => {
    (um.init(e, t), $.init(e, t));
  }),
  m1 = Y(`ZodCUID2`, (e, t) => {
    (dm.init(e, t), $.init(e, t));
  }),
  h1 = Y(`ZodULID`, (e, t) => {
    (fm.init(e, t), $.init(e, t));
  }),
  g1 = Y(`ZodXID`, (e, t) => {
    (pm.init(e, t), $.init(e, t));
  }),
  _1 = Y(`ZodKSUID`, (e, t) => {
    (mm.init(e, t), $.init(e, t));
  }),
  v1 = Y(`ZodIPv4`, (e, t) => {
    (ym.init(e, t), $.init(e, t));
  }),
  y1 = Y(`ZodIPv6`, (e, t) => {
    (Sm.init(e, t), $.init(e, t));
  }),
  b1 = Y(`ZodCIDRv4`, (e, t) => {
    (Cm.init(e, t), $.init(e, t));
  }),
  x1 = Y(`ZodCIDRv6`, (e, t) => {
    (Tm.init(e, t), $.init(e, t));
  }),
  S1 = Y(`ZodBase64`, (e, t) => {
    (Om.init(e, t), $.init(e, t));
  }),
  C1 = Y(`ZodBase64URL`, (e, t) => {
    (jm.init(e, t), $.init(e, t));
  }),
  w1 = Y(`ZodE164`, (e, t) => {
    (Mm.init(e, t), $.init(e, t));
  }),
  T1 = Y(`ZodJWT`, (e, t) => {
    (Pm.init(e, t), $.init(e, t));
  }),
  E1 = Y(`ZodUnknown`, (e, t) => {
    (Fm.init(e, t), Q.init(e, t), (e._zod.processJSONSchema = (e, t, n) => void 0));
  });
function D1() {
  return mg(E1);
}
var O1 = Y(`ZodNever`, (e, t) => {
  (Im.init(e, t), Q.init(e, t), (e._zod.processJSONSchema = (t, n, r) => p_(e, t, n, r)));
});
function k1(e) {
  return hg(O1, e);
}
var A1 = Y(
  `ZodArray`,
  (e, t) => {
    (Q_(),
      Bm.init(e, t),
      Q.init(e, t),
      (e._zod.processJSONSchema = (t, n, r) => __(e, t, n, r)),
      (e.element = t.element));
  },
  {
    min(e, t) {
      return this.check(_g(e, t));
    },
    nonempty(e) {
      return this.check(_g(1, e));
    },
    max(e, t) {
      return this.check(gg(e, t));
    },
    length(e, t) {
      return this.check(vg(e, t));
    },
    unwrap() {
      return this.element;
    },
  },
);
function j1(e, t) {
  return jg(A1, e, t);
}
var M1 = Y(
  `ZodObject`,
  (e, t) => {
    (Q_(),
      Km.init(e, t),
      Q.init(e, t),
      (e._zod.processJSONSchema = (t, n, r) => y_(e, t, n, r)),
      pf(e, `shape`, (e) => e._zod.def.shape, !1));
  },
  {
    keyof() {
      return z1(Object.keys(this._zod.def.shape));
    },
    catchall(e) {
      return this.clone(xd(this._zod.def, { catchall: e }));
    },
    passthrough() {
      return this.clone(xd(this._zod.def, { catchall: D1() }));
    },
    loose() {
      return this.clone(xd(this._zod.def, { catchall: D1() }));
    },
    strict() {
      return this.clone(xd(this._zod.def, { catchall: k1() }));
    },
    strip() {
      return this.clone(xd(this._zod.def, { catchall: void 0 }));
    },
    extend(e) {
      return zd(this, e);
    },
    safeExtend(e) {
      return Vd(this, e);
    },
    merge(e) {
      return Hd(this, e);
    },
    pick(e) {
      return Id(this, e);
    },
    omit(e) {
      return Rd(this, e);
    },
    partial(...e) {
      return Ud(H1, this, e[0]);
    },
    exactPartial(...e) {
      return Ud(W1, this, e[0], `exactPartial`);
    },
    required(...e) {
      return Wd(Q1, this, e[0]);
    },
  },
);
function N1(e, t) {
  return new M1({ type: `object`, shape: e ?? {}, ...q(t) });
}
var P1 = Y(`ZodUnion`, (e, t) => {
  (Jm.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => b_(e, t, n, r)),
    (e.options = t.options));
});
function F1(e, t) {
  return new P1({ type: `union`, options: e, ...q(t) });
}
var I1 = Y(`ZodIntersection`, (e, t) => {
  (Ym.init(e, t), Q.init(e, t), (e._zod.processJSONSchema = (t, n, r) => x_(e, t, n, r)));
});
function L1(e, t) {
  return new I1({ type: `intersection`, left: e, right: t });
}
var R1 = Y(`ZodEnum`, (e, t) => {
  (Qm.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => m_(e, t, n, r)),
    (e.enum = t.entries),
    (e.options = [...e._zod.values]));
  let n = new Set(Object.keys(t.entries));
  ((e.extract = (e, r) => {
    let i = {};
    for (let r of e)
      if (n.has(r)) i[r] = t.entries[r];
      else throw Error(`Key ${r} not found in enum`);
    return new R1({ ...t, checks: [], ...q(r), entries: i });
  }),
    (e.exclude = (e, r) => {
      let i = { ...t.entries };
      for (let t of e)
        if (n.has(t)) delete i[t];
        else throw Error(`Key ${t} not found in enum`);
      return new R1({ ...t, checks: [], ...q(r), entries: i });
    }));
});
function z1(e, t) {
  return new R1({
    type: `enum`,
    entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
    ...q(t),
  });
}
var B1 = Y(`ZodTransform`, (e, t) => {
  (Q_(),
    $m.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => g_(e, t, n, r)),
    (e._zod.parse = (n, r) => {
      if (r.direction === `backward`) throw new xf(e.constructor.name);
      n.addIssue = (r) => {
        if (typeof r == `string`) n.issues.push(nf(r, n.value, t));
        else {
          let t = r;
          (t.fatal && (t.continue = !1),
            (t.code ??= `custom`),
            `input` in t || (t.input = n.value),
            (t.inst ??= e),
            n.issues.push(nf(t)));
        }
      };
      let i = t.transform(n.value, n);
      return i instanceof Promise ? i.then((e) => ((n.value = e), n)) : ((n.value = i), n);
    }));
});
function V1(e) {
  return new B1({ type: `transform`, transform: e });
}
var H1 = Y(`ZodOptional`, (e, t) => {
  (th.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => j_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType));
});
function U1(e) {
  return new H1({ type: `optional`, innerType: e });
}
var W1 = Y(`ZodExactOptional`, (e, t) => {
  (nh.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => j_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType));
});
function G1(e) {
  return new W1({ type: `optional`, innerType: e });
}
var K1 = Y(`ZodNullable`, (e, t) => {
  (rh.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => S_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType));
});
function q1(e) {
  return new K1({ type: `nullable`, innerType: e });
}
var J1 = Y(`ZodDefault`, (e, t) => {
  (ih.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => E_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType),
    (e.removeDefault = e.unwrap));
});
function Y1(e, t) {
  return new J1({
    type: `default`,
    innerType: e,
    get defaultValue() {
      return typeof t == `function` ? t() : Od(t);
    },
  });
}
var X1 = Y(`ZodPrefault`, (e, t) => {
  (oh.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => D_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType));
});
function Z1(e, t) {
  return new X1({
    type: `prefault`,
    innerType: e,
    get defaultValue() {
      return typeof t == `function` ? t() : Od(t);
    },
  });
}
var Q1 = Y(`ZodNonOptional`, (e, t) => {
  (sh.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => C_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType));
});
function $1(e, t) {
  return new Q1({ type: `nonoptional`, innerType: e, ...q(t) });
}
var e0 = Y(`ZodCatch`, (e, t) => {
  (uh.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => O_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType),
    (e.removeCatch = e.unwrap));
});
function t0(e, t) {
  return new e0({ type: `catch`, innerType: e, catchValue: typeof t == `function` ? t : hf(t) });
}
var n0 = Y(`ZodPipe`, (e, t) => {
  (dh.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => k_(e, t, n, r)),
    (e.in = t.in),
    (e.out = t.out));
});
function r0(e, t) {
  return new n0({ type: `pipe`, in: e, out: t });
}
var i0 = Y(`ZodReadonly`, (e, t) => {
  (ph.init(e, t),
    Q.init(e, t),
    (e._zod.processJSONSchema = (t, n, r) => A_(e, t, n, r)),
    (e.unwrap = () => e._zod.def.innerType));
});
function a0(e) {
  return new i0({ type: `readonly`, innerType: e });
}
var o0 = Y(`ZodCustom`, (e, t) => {
  (hh.init(e, t), Q.init(e, t), (e._zod.processJSONSchema = (t, n, r) => h_(e, t, n, r)));
});
function s0(e, t = {}) {
  return Mg(o0, e, t);
}
function c0(e, t) {
  return Ng(e, t);
}
export {
  F_ as a,
  rl as c,
  S as d,
  ne as f,
  t1 as i,
  Fo as l,
  s1 as n,
  ed as o,
  N1 as r,
  xl as s,
  z1 as t,
  Et as u,
};
