import { n as e, r as t } from './rolldown-runtime-BLXQ4ufn.js';
import { f as n, t as r } from './react-vendor-B2Bxnvr1.js';
var i = t(n(), 1),
  a = i.createContext(!1),
  o = () => i.useContext(a);
a.Provider;
var s = r(),
  c = i.createContext(void 0),
  l = (e) => {
    let t = i.useContext(c);
    if (e) return e;
    if (!t) throw Error(`No QueryClient set, use QueryClientProvider to set one`);
    return t;
  },
  u = ({ client: e, children: t }) => (
    i.useEffect(
      () => (
        e.mount(),
        () => {
          e.unmount();
        }
      ),
      [e],
    ),
    (0, s.jsx)(c.Provider, { value: e, children: t })
  );
function d() {
  let e = !1;
  return {
    clearReset: () => {
      e = !1;
    },
    reset: () => {
      e = !0;
    },
    isReset: () => e,
  };
}
var f = i.createContext(d()),
  p = () => i.useContext(f),
  m = class {
    constructor() {
      ((this.listeners = new Set()), (this.subscribe = this.subscribe.bind(this)));
    }
    subscribe(e) {
      return (
        this.listeners.add(e),
        this.onSubscribe(),
        () => {
          (this.listeners.delete(e), this.onUnsubscribe());
        }
      );
    }
    hasListeners() {
      return this.listeners.size > 0;
    }
    onSubscribe() {}
    onUnsubscribe() {}
  },
  h = new (class extends m {
    #e;
    #t;
    #n;
    constructor() {
      (super(),
        (this.#n = (e) => {
          if (typeof window < `u` && window.addEventListener) {
            let t = () => e();
            return (
              window.addEventListener(`visibilitychange`, t, !1),
              () => {
                window.removeEventListener(`visibilitychange`, t);
              }
            );
          }
        }));
    }
    onSubscribe() {
      this.#t || this.setEventListener(this.#n);
    }
    onUnsubscribe() {
      this.hasListeners() || (this.#t?.(), (this.#t = void 0));
    }
    setEventListener(e) {
      ((this.#n = e),
        this.#t?.(),
        (this.#t = e((e) => {
          typeof e == `boolean` ? this.setFocused(e) : this.onFocus();
        })));
    }
    setFocused(e) {
      this.#e !== e && ((this.#e = e), this.onFocus());
    }
    onFocus() {
      let e = this.isFocused();
      this.listeners.forEach((t) => {
        t(e);
      });
    }
    isFocused() {
      return typeof this.#e == `boolean`
        ? this.#e
        : globalThis.document?.visibilityState !== `hidden`;
    }
  })(),
  g = {
    setTimeout: (e, t) => setTimeout(e, t),
    clearTimeout: (e) => clearTimeout(e),
    setInterval: (e, t) => setInterval(e, t),
    clearInterval: (e) => clearInterval(e),
  },
  _ = new (class {
    #e = g;
    setTimeoutProvider(e) {
      this.#e = e;
    }
    setTimeout(e, t) {
      return this.#e.setTimeout(e, t);
    }
    clearTimeout(e) {
      this.#e.clearTimeout(e);
    }
    setInterval(e, t) {
      return this.#e.setInterval(e, t);
    }
    clearInterval(e) {
      this.#e.clearInterval(e);
    }
  })();
function v(e) {
  setTimeout(e, 0);
}
var y = typeof window > `u` || `Deno` in globalThis;
function b() {}
function x(e, t) {
  return typeof e == `function` ? e(t) : e;
}
function S(e) {
  return typeof e == `number` && e >= 0 && e !== 1 / 0;
}
function C(e, t) {
  return Math.max(e + (t || 0) - Date.now(), 0);
}
function w(e, t) {
  return typeof e == `function` ? e(t) : e;
}
function ee(e, t) {
  let { type: n = `all`, exact: r, fetchStatus: i, predicate: a, queryKey: o, stale: s } = e;
  if (o) {
    if (r) {
      if (t.queryHash !== E(o, t.options)) return !1;
    } else if (!D(t.queryKey, o)) return !1;
  }
  if (n !== `all`) {
    let e = t.isActive();
    if ((n === `active` && !e) || (n === `inactive` && e)) return !1;
  }
  return !(
    (typeof s == `boolean` && t.isStale() !== s) ||
    (i && i !== t.state.fetchStatus) ||
    (a && !a(t))
  );
}
function T(e, t) {
  let { exact: n, status: r, predicate: i, mutationKey: a } = e;
  if (a) {
    if (!t.options.mutationKey) return !1;
    if (n) {
      if (te(t.options.mutationKey) !== te(a)) return !1;
    } else if (!D(t.options.mutationKey, a)) return !1;
  }
  return !((r && t.state.status !== r) || (i && !i(t)));
}
function E(e, t) {
  return (t?.queryKeyHashFn || te)(e);
}
function te(e) {
  return JSON.stringify(e, (e, t) =>
    A(t)
      ? Object.keys(t)
          .sort()
          .reduce((e, n) => ((e[n] = t[n]), e), {})
      : t,
  );
}
function D(e, t) {
  if (e === t) return !0;
  if (typeof e != typeof t) return !1;
  if (e && t && typeof e == `object` && typeof t == `object`) {
    if (Array.isArray(e) !== Array.isArray(t)) return !1;
    if (Array.isArray(e) && Array.isArray(t)) {
      if (t.length > e.length) return !1;
      for (let n = 0; n < t.length; n++) if (!D(e[n], t[n])) return !1;
      return !0;
    }
    let n = Object.keys(t);
    for (let r of n) if (!D(e[r], t[r])) return !1;
    return !0;
  }
  return !1;
}
var O = Object.prototype.hasOwnProperty;
function ne(e, t, n = 0) {
  if (e === t) return e;
  if (n > 500) return t;
  let r = k(e) && k(t);
  if (!r && !(A(e) && A(t))) return t;
  let i = (r ? e : Object.keys(e)).length,
    a = r ? t : Object.keys(t),
    o = a.length,
    s = r ? Array(o) : {},
    c = 0;
  for (let l = 0; l < o; l++) {
    let o = r ? l : a[l],
      u = e[o],
      d = t[o];
    if (u === d) {
      ((s[o] = u), (r ? l < i : O.call(e, o)) && c++);
      continue;
    }
    if (u === null || d === null || typeof u != `object` || typeof d != `object`) {
      s[o] = d;
      continue;
    }
    let f = ne(u, d, n + 1);
    ((s[o] = f), f === u && c++);
  }
  return i === o && c === i ? e : s;
}
function re(e, t) {
  if (!t || Object.keys(e).length !== Object.keys(t).length) return !1;
  for (let n of Object.keys(e)) if (!O.call(t, n) || e[n] !== t[n]) return !1;
  return !0;
}
function k(e) {
  return Array.isArray(e) && e.length === Object.keys(e).length;
}
function A(e) {
  if (!j(e)) return !1;
  let t = Object.getPrototypeOf(e),
    n = t?.constructor;
  if (n === void 0) return !0;
  if (typeof n != `function`) return !1;
  let r = n.prototype;
  return !(!j(r) || !r.hasOwnProperty(`isPrototypeOf`) || t !== Object.prototype);
}
function j(e) {
  return Object.prototype.toString.call(e) === `[object Object]`;
}
function ie(e) {
  return new Promise((t) => {
    _.setTimeout(t, e);
  });
}
function M(e, t, n) {
  return typeof n.structuralSharing == `function`
    ? n.structuralSharing(e, t)
    : n.structuralSharing === !1
      ? t
      : ne(e, t);
}
function ae(e) {
  return e;
}
function oe(e, t, n, r) {
  let i = r ? [t, ...e] : [...e, t];
  return n && i.length > n ? (r ? i.slice(0, n) : i.slice(-n)) : i;
}
var N = Symbol();
function se(e, t) {
  return !e.queryFn && t?.initialPromise
    ? () => t.initialPromise
    : !e.queryFn || e.queryFn === N
      ? () => Promise.reject(Error(`Missing queryFn: '${e.queryHash}'`))
      : e.queryFn;
}
function ce(e, t) {
  return typeof e == `function` ? e(...t) : !!e;
}
var le = Symbol();
function P(e, t, n, r) {
  let i = !1,
    a;
  return (
    Object.defineProperties(e, {
      [le]: { value: r },
      signal: {
        enumerable: !0,
        get: () => (
          (a ??= t()),
          i || ((i = !0), a.aborted ? n() : a.addEventListener(`abort`, n, { once: !0 })),
          a
        ),
      },
    }),
    e
  );
}
var F = () => y,
  I = () => F();
function ue(e) {
  return {
    onFetch: (t, n) => {
      let r = t.options,
        i = t.fetchOptions?.meta?.fetchMore?.direction,
        a = t.state.data?.pages || [],
        o = t.state.data?.pageParams || [],
        s = { pages: [], pageParams: [] },
        c = 0,
        l = async () => {
          let n = !1,
            l = t,
            u = (e) => {
              P(
                e,
                () => t.signal,
                () => (n = !0),
                l[le],
              );
            },
            d = se(t.options, t.fetchOptions),
            f = async (e, r, i) => {
              if (n) return Promise.reject(t.signal.reason);
              if (r == null && e.pages.length) return Promise.resolve(e);
              let a = (() => {
                  let e = {
                    client: t.client,
                    queryKey: t.queryKey,
                    pageParam: r,
                    direction: i ? `backward` : `forward`,
                    meta: t.options.meta,
                  };
                  return (u(e), e);
                })(),
                o = await d(a),
                { maxPages: s } = t.options;
              return { pages: oe(e.pages, o, s, i), pageParams: oe(e.pageParams, r, s, i) };
            };
          if (i && a.length) {
            let e = i === `backward`,
              t = e ? L : de,
              n = { pages: a, pageParams: o };
            s = await f(n, t(r, n), e);
          } else {
            let t = e ?? a.length;
            do {
              let e = c === 0 ? (o[0] === void 0 ? r.initialPageParam : o[0]) : de(r, s);
              if (c > 0 && e == null) break;
              ((s = await f(s, e)), c++);
            } while (c < t);
          }
          return s;
        };
      t.fetchFn = t.options.persister
        ? () =>
            t.options.persister?.(
              l,
              { client: t.client, queryKey: t.queryKey, meta: t.options.meta, signal: t.signal },
              n,
            )
        : l;
    },
  };
}
function de(e, { pages: t, pageParams: n }) {
  let r = t.length - 1;
  return t.length > 0 ? e.getNextPageParam(t[r], t, n[r], n) : void 0;
}
function L(e, { pages: t, pageParams: n }) {
  return t.length > 0 ? e.getPreviousPageParam?.(t[0], t, n[0], n) : void 0;
}
var fe = v;
function pe() {
  let e = [],
    t = 0,
    n = (e) => {
      e();
    },
    r = (e) => {
      e();
    },
    i = fe,
    a = (r) => {
      t
        ? e.push(r)
        : i(() => {
            n(r);
          });
    },
    o = () => {
      let t = e;
      ((e = []),
        t.length &&
          i(() => {
            r(() => {
              t.forEach((e) => {
                n(e);
              });
            });
          }));
    };
  return {
    batch: (e) => {
      let n;
      t++;
      try {
        n = e();
      } finally {
        (t--, t || o());
      }
      return n;
    },
    batchCalls:
      (e) =>
      (...t) => {
        a(() => {
          e(...t);
        });
      },
    schedule: a,
    setNotifyFunction: (e) => {
      n = e;
    },
    setBatchNotifyFunction: (e) => {
      r = e;
    },
    setScheduler: (e) => {
      i = e;
    },
  };
}
var me = pe(),
  he = class {
    #e;
    destroy() {
      this.clearGcTimeout();
    }
    scheduleGc() {
      (this.clearGcTimeout(),
        S(this.gcTime) &&
          (this.#e = _.setTimeout(() => {
            this.optionalRemove();
          }, this.gcTime)));
    }
    updateGcTime(e) {
      this.gcTime = Math.max(this.gcTime || 0, e ?? (I() ? 1 / 0 : 3e5));
    }
    clearGcTimeout() {
      this.#e !== void 0 && (_.clearTimeout(this.#e), (this.#e = void 0));
    }
  },
  ge = new (class extends m {
    #e = !0;
    #t;
    #n;
    constructor() {
      (super(),
        (this.#n = (e) => {
          if (typeof window < `u` && window.addEventListener) {
            let t = () => e(!0),
              n = () => e(!1);
            return (
              window.addEventListener(`online`, t, !1),
              window.addEventListener(`offline`, n, !1),
              () => {
                (window.removeEventListener(`online`, t), window.removeEventListener(`offline`, n));
              }
            );
          }
        }));
    }
    onSubscribe() {
      this.#t || this.setEventListener(this.#n);
    }
    onUnsubscribe() {
      this.hasListeners() || (this.#t?.(), (this.#t = void 0));
    }
    setEventListener(e) {
      ((this.#n = e), this.#t?.(), (this.#t = e(this.setOnline.bind(this))));
    }
    setOnline(e) {
      this.#e !== e &&
        ((this.#e = e),
        this.listeners.forEach((t) => {
          t(e);
        }));
    }
    isOnline() {
      return this.#e;
    }
  })();
function _e(e) {
  return Math.min(1e3 * 2 ** e, 3e4);
}
function ve(e) {
  return (e ?? `online`) !== `online` || ge.isOnline();
}
var ye = class extends Error {
  constructor(e) {
    (super(`CancelledError`), (this.revert = e?.revert), (this.silent = e?.silent));
  }
};
function be(e) {
  let t = !1,
    n = 0,
    r,
    i = `pending`,
    a,
    o,
    s = new Promise((e, t) => {
      ((a = e), (o = t));
    });
  s.catch(b);
  let c = () => i !== `pending`,
    l = (t) => {
      if (!c()) {
        let n = new ye(t);
        (g(n), e.onCancel?.(n));
      }
    },
    u = () => {
      t = !0;
    },
    d = () => {
      t = !1;
    },
    f = () => h.isFocused() && (e.networkMode === `always` || ge.isOnline()) && e.canRun(),
    p = () => ve(e.networkMode) && e.canRun(),
    m = (e) => {
      c() || (r?.(), (i = `resolved`), a(e));
    },
    g = (e) => {
      c() || (r?.(), (i = `rejected`), o(e));
    },
    _ = (t) =>
      new Promise((n) => {
        ((r = (e) => {
          (c() || t()) && n(e);
        }),
          e.onPause?.());
      }).then(() => {
        ((r = void 0), c() || e.onContinue?.());
      }),
    v = () => {
      if (c()) return;
      let r,
        i = n === 0 ? e.initialPromise : void 0;
      try {
        r = i ?? e.fn();
      } catch (e) {
        r = Promise.reject(e);
      }
      Promise.resolve(r)
        .then(m)
        .catch((r) => {
          if (c()) return;
          let i = e.retry ?? (I() ? 0 : 3),
            a = e.retryDelay ?? _e,
            o = typeof a == `function` ? a(n, r) : a,
            s = i === !0 || (typeof i == `number` && n < i) || (typeof i == `function` && i(n, r));
          t || !s
            ? g(r)
            : (n++,
              e.onFail?.(n, r),
              ie(o)
                .then(() => (c() || f() ? void 0 : _(f)))
                .then(() => {
                  t ? g(r) : v();
                }));
        });
    };
  return {
    promise: s,
    status: () => i,
    cancel: l,
    continue: () => (r?.(), s),
    cancelRetry: u,
    continueRetry: d,
    canStart: p,
    start: () => (p() ? v() : _(p).then(v), s),
  };
}
var xe = class extends he {
  #e;
  #t;
  #n;
  #r;
  #i;
  #a;
  #o;
  #s;
  #c;
  constructor(e) {
    (super(),
      (this.#c = !1),
      (this.#s = e.defaultOptions),
      this.setOptions(e.options),
      (this.observers = []),
      (this.#i = e.client),
      (this.#r = this.#i.getQueryCache()),
      (this.queryKey = e.queryKey),
      (this.queryHash = e.queryHash),
      (this.#t = we(this.options)),
      (this.state = e.state ?? this.#t),
      this.scheduleGc());
  }
  get meta() {
    return this.options.meta;
  }
  get queryType() {
    return this.#e;
  }
  get promise() {
    return this.#a?.promise;
  }
  setOptions(e) {
    if (
      ((this.options = { ...this.#s, ...e }),
      e?._type && (this.#e = e._type),
      this.updateGcTime(this.options.gcTime),
      this.state && this.state.data === void 0)
    ) {
      let e = we(this.options);
      e.data !== void 0 && (this.setState(Ce(e.data, e.dataUpdatedAt)), (this.#t = e));
    }
  }
  optionalRemove() {
    !this.observers.length && this.state.fetchStatus === `idle` && this.#r.remove(this);
  }
  setData(e, t) {
    let n = M(this.state.data, e, this.options);
    return (
      this.#u({ data: n, type: `success`, dataUpdatedAt: t?.updatedAt, manual: t?.manual }),
      n
    );
  }
  setState(e) {
    this.#u({ type: `setState`, state: e });
  }
  cancel(e) {
    let t = this.#a?.promise;
    return (this.#a?.cancel(e), t ? t.then(b).catch(b) : Promise.resolve());
  }
  destroy() {
    (this.cancel({ silent: !0 }), super.destroy());
  }
  get resetState() {
    return this.#t;
  }
  reset() {
    (this.destroy(), this.setState(this.resetState));
  }
  isActive() {
    return this.observers.some((e) => w(e.options.enabled, this) !== !1);
  }
  isDisabled() {
    return this.getObserversCount() > 0
      ? !this.isActive()
      : this.options.queryFn === N || !this.isFetched();
  }
  isFetched() {
    return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
  }
  isStatic() {
    return (
      this.state.data !== void 0 &&
      this.getObserversCount() > 0 &&
      this.observers.some((e) => w(e.options.staleTime, this) === `static`)
    );
  }
  isStale() {
    return this.getObserversCount() > 0
      ? this.observers.some((e) => e.getCurrentResult().isStale)
      : this.state.data === void 0 || this.state.isInvalidated;
  }
  isStaleByTime(e = 0) {
    return this.state.data === void 0
      ? !0
      : e === `static`
        ? !1
        : this.state.isInvalidated
          ? !0
          : !C(this.state.dataUpdatedAt, e);
  }
  onFocus() {
    (this.observers.find((e) => e.shouldFetchOnWindowFocus())?.refetch({ cancelRefetch: !1 }),
      this.#a?.continue());
  }
  onOnline() {
    (this.observers.find((e) => e.shouldFetchOnReconnect())?.refetch({ cancelRefetch: !1 }),
      this.#a?.continue());
  }
  addObserver(e) {
    this.observers.includes(e) ||
      (this.observers.push(e),
      this.clearGcTimeout(),
      this.#r.notify({ type: `observerAdded`, query: this, observer: e }));
  }
  removeObserver(e) {
    let t = this.observers.indexOf(e);
    t !== -1 &&
      (this.observers.splice(t, 1),
      this.observers.length ||
        (this.#a &&
          (this.#c || (this.state.fetchStatus === `paused` && this.state.status === `pending`)
            ? this.#a.cancel({ revert: !0 })
            : this.#a.cancelRetry()),
        this.#l()),
      this.#r.notify({ type: `observerRemoved`, query: this, observer: e }));
  }
  getObserversCount() {
    return this.observers.length;
  }
  invalidate() {
    this.state.isInvalidated || this.#u({ type: `invalidate` });
  }
  async fetch(e, t) {
    if (this.state.fetchStatus !== `idle` && this.#a?.status() !== `rejected`) {
      if (this.state.data !== void 0 && t?.cancelRefetch) this.cancel({ silent: !0 });
      else if (this.#a && this.#o) return (this.#a.continueRetry(), this.#o);
    }
    if ((e && this.setOptions(e), !this.options.queryFn)) {
      let e = this.observers.find((e) => e.options.queryFn);
      e && this.setOptions(e.options);
    }
    let n = new AbortController(),
      r = (e) => {
        Object.defineProperties(e, {
          [le]: { value: n.signal, enumerable: !0 },
          signal: { enumerable: !0, get: () => ((this.#c = !0), n.signal) },
        });
      },
      i = () => {
        let e = se(this.options, t),
          n = (() => {
            let e = { client: this.#i, queryKey: this.queryKey, meta: this.meta };
            return (r(e), e);
          })();
        return ((this.#c = !1), this.options.persister ? this.options.persister(e, n, this) : e(n));
      },
      a = (() => {
        let e = {
          fetchOptions: t,
          options: this.options,
          queryKey: this.queryKey,
          client: this.#i,
          state: this.state,
          fetchFn: i,
        };
        return (r(e), e);
      })();
    ((this.#e === `infinite` ? ue(this.options.pages) : this.options.behavior)?.onFetch(a, this),
      (this.#n = this.state),
      (this.state.fetchStatus === `idle` || this.state.fetchMeta !== a.fetchOptions?.meta) &&
        this.#u({ type: `fetch`, meta: a.fetchOptions?.meta }));
    let o = (this.#a = be({
        initialPromise: t?.initialPromise,
        fn: a.fetchFn,
        onCancel: (e) => {
          (e instanceof ye && e.revert && this.setState({ ...this.#n, fetchStatus: `idle` }),
            n.abort());
        },
        onFail: (e, t) => {
          this.#u({ type: `failed`, failureCount: e, error: t });
        },
        onPause: () => {
          this.#u({ type: `pause` });
        },
        onContinue: () => {
          this.#u({ type: `continue` });
        },
        retry: a.options.retry,
        retryDelay: a.options.retryDelay,
        networkMode: a.options.networkMode,
        canRun: () => !0,
      })),
      s = (async () => {
        try {
          let e = await o.promise;
          if (e === void 0) throw Error(`${this.queryHash} data is undefined`);
          return (
            this.setData(e),
            this.#r.config.onSuccess?.(e, this),
            this.#r.config.onSettled?.(e, this.state.error, this),
            e
          );
        } catch (e) {
          if (e instanceof ye) {
            if (e.silent) {
              if (this.#a !== o && this.#o) return this.#o;
              throw e;
            }
            if (e.revert) {
              if (this.state.data === void 0) throw e;
              return this.state.data;
            }
          }
          throw (
            this.#u({ type: `error`, error: e }),
            this.#r.config.onError?.(e, this),
            this.#r.config.onSettled?.(this.state.data, e, this),
            e
          );
        } finally {
          (this.#a === o && ((this.#a = void 0), (this.#o = void 0)), this.#l());
        }
      })();
    return ((this.#o = s), o.start(), s);
  }
  #l() {
    this.#r.get(this.queryHash) === this && this.scheduleGc();
  }
  #u(e) {
    let t = (t) => {
      switch (e.type) {
        case `failed`:
          return { ...t, fetchFailureCount: e.failureCount, fetchFailureReason: e.error };
        case `pause`:
          return { ...t, fetchStatus: `paused` };
        case `continue`:
          return { ...t, fetchStatus: `fetching` };
        case `fetch`:
          return { ...t, ...Se(t.data, this.options), fetchMeta: e.meta ?? null };
        case `success`: {
          let n = {
            ...t,
            ...Ce(e.data, e.dataUpdatedAt),
            dataUpdateCount: t.dataUpdateCount + 1,
            ...(!e.manual && {
              fetchStatus: `idle`,
              fetchFailureCount: 0,
              fetchFailureReason: null,
            }),
          };
          return ((this.#n = e.manual ? n : void 0), n);
        }
        case `error`: {
          let n = e.error;
          return {
            ...t,
            error: n,
            errorUpdateCount: t.errorUpdateCount + 1,
            errorUpdatedAt: Date.now(),
            fetchFailureCount: t.fetchFailureCount + 1,
            fetchFailureReason: n,
            fetchStatus: `idle`,
            status: `error`,
            isInvalidated: !0,
          };
        }
        case `invalidate`:
          return { ...t, isInvalidated: !0 };
        case `setState`:
          return { ...t, ...e.state };
      }
    };
    ((this.state = t(this.state)),
      me.batch(() => {
        (this.observers.slice().forEach((e) => {
          e.onQueryUpdate();
        }),
          this.#r.notify({ query: this, type: `updated`, action: e }));
      }));
  }
};
function Se(e, t) {
  return {
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchStatus: ve(t.networkMode) ? `fetching` : `paused`,
    ...(e === void 0 && { error: null, status: `pending` }),
  };
}
function Ce(e, t) {
  return {
    data: e,
    dataUpdatedAt: t ?? Date.now(),
    error: null,
    isInvalidated: !1,
    status: `success`,
  };
}
function we(e) {
  let t = typeof e.initialData == `function` ? e.initialData() : e.initialData,
    n = t !== void 0,
    r = n
      ? typeof e.initialDataUpdatedAt == `function`
        ? e.initialDataUpdatedAt()
        : e.initialDataUpdatedAt
      : 0;
  return {
    data: t,
    dataUpdateCount: 0,
    dataUpdatedAt: n ? (r ?? Date.now()) : 0,
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchMeta: null,
    isInvalidated: !1,
    status: n ? `success` : `pending`,
    fetchStatus: `idle`,
  };
}
var Te = class extends m {
  #e;
  #t = void 0;
  #n = void 0;
  #r = void 0;
  #i;
  #a;
  #o;
  #s;
  #c;
  #l;
  #u;
  #d;
  #f;
  #p = new Set();
  constructor(e, t) {
    (super(),
      (this.options = t),
      (this.#e = e),
      (this.#a = null),
      this.bindMethods(),
      this.setOptions(t));
  }
  bindMethods() {
    this.refetch = this.refetch.bind(this);
  }
  onSubscribe() {
    this.listeners.size === 1 &&
      (this.#t.addObserver(this),
      De(this.#t, this.options) ? this.#m() : this.updateResult(),
      this.#y());
  }
  onUnsubscribe() {
    this.hasListeners() || this.destroy();
  }
  shouldFetchOnReconnect() {
    return Oe(this.#t, this.options, this.options.refetchOnReconnect);
  }
  shouldFetchOnWindowFocus() {
    return Oe(this.#t, this.options, this.options.refetchOnWindowFocus);
  }
  destroy() {
    ((this.listeners = new Set()), this.#b(), this.#x(), this.#t.removeObserver(this));
  }
  setOptions(e) {
    let t = this.options,
      n = this.#t;
    if (
      ((this.options = this.#e.defaultQueryOptions(e)),
      this.options.enabled !== void 0 &&
        typeof this.options.enabled != `boolean` &&
        typeof this.options.enabled != `function` &&
        typeof w(this.options.enabled, this.#t) != `boolean`)
    )
      throw Error(`Expected enabled to be a boolean or a callback that returns a boolean`);
    (this.#S(),
      this.#t.setOptions(this.options),
      t._defaulted &&
        !re(this.options, t) &&
        this.#e
          .getQueryCache()
          .notify({ type: `observerOptionsUpdated`, query: this.#t, observer: this }));
    let r = this.hasListeners();
    (r && ke(this.#t, n, this.options, t) && this.#m(),
      this.updateResult(),
      r &&
        (this.#t !== n ||
          w(this.options.enabled, this.#t) !== w(t.enabled, this.#t) ||
          w(this.options.staleTime, this.#t) !== w(t.staleTime, this.#t)) &&
        this.#g());
    let i = this.#_();
    r &&
      (this.#t !== n ||
        w(this.options.enabled, this.#t) !== w(t.enabled, this.#t) ||
        i !== this.#f) &&
      this.#v(i);
  }
  getOptimisticResult(e) {
    let t = this.#e.getQueryCache().build(this.#e, e),
      n = this.createResult(t, e);
    return (re(this.getCurrentResult(), n) || ((this.#r = n), (this.#i = e)), n);
  }
  getCurrentResult() {
    return this.#r;
  }
  trackResult(e, t) {
    return new Proxy(e, { get: (e, n) => (this.trackProp(n), t?.(n), Reflect.get(e, n)) });
  }
  trackProp(e) {
    this.#p.add(e);
  }
  getCurrentQuery() {
    return this.#t;
  }
  refetch({ ...e } = {}) {
    return this.fetch({ ...e });
  }
  fetchOptimistic(e) {
    let t = this.#e.defaultQueryOptions(e),
      n = this.#e.getQueryCache().build(this.#e, t),
      r = () => {},
      i,
      a = new Promise((e) => {
        ((i = e),
          (r = this.#e.getQueryCache().subscribe((i) => {
            i.type === `updated` &&
              i.query.queryHash === n.queryHash &&
              n.state.data !== void 0 &&
              (r(), e(this.createResult(n, t)));
          })));
      });
    return Promise.race([
      n
        .fetch(t)
        .then(() => {
          let e = this.createResult(n, t);
          return (i?.(e), e);
        })
        .finally(() => {
          r();
        }),
      a,
    ]);
  }
  fetch(e) {
    return this.#m({ ...e, cancelRefetch: e.cancelRefetch ?? !0 }).then(
      () => (this.updateResult(), this.#r),
    );
  }
  #m(e) {
    this.#S();
    let t = this.#t.fetch(this.options, e);
    return (e?.throwOnError || (t = t.catch(b)), t);
  }
  #h(e) {
    return !I() && w(this.options.enabled, this.#t) !== !1 && S(e);
  }
  #g() {
    this.#b();
    let e = w(this.options.staleTime, this.#t);
    if (this.#r.isStale || !this.#h(e)) return;
    let t = C(this.#r.dataUpdatedAt, e) + 1;
    this.#u = _.setTimeout(() => {
      this.#r.isStale || this.updateResult();
    }, t);
  }
  #_() {
    return w(this.options.refetchInterval, this.#t) ?? !1;
  }
  #v(e) {
    (this.#x(),
      (this.#f = e),
      this.#f !== 0 &&
        this.#h(this.#f) &&
        (this.#d = _.setInterval(() => {
          (this.options.refetchIntervalInBackground || h.isFocused()) && this.#m();
        }, this.#f)));
  }
  #y() {
    (this.#g(), this.#v(this.#_()));
  }
  #b() {
    this.#u !== void 0 && (_.clearTimeout(this.#u), (this.#u = void 0));
  }
  #x() {
    this.#d !== void 0 && (_.clearInterval(this.#d), (this.#d = void 0));
  }
  createResult(e, t) {
    let n = this.#t,
      r = this.options,
      i = this.#r,
      a = this.#i,
      o = e === n ? this.#n : e.state,
      { state: s } = e,
      c = { ...s },
      l = !1,
      u;
    if (t._optimisticResults) {
      let i = this.hasListeners(),
        a = !i && De(e, t),
        o = i && ke(e, n, t, r);
      ((a || o) && (c = { ...c, ...Se(s.data, e.options) }),
        t._optimisticResults === `isRestoring` && (c.fetchStatus = `idle`));
    }
    let { error: d, errorUpdatedAt: f, status: p } = c;
    u = c.data;
    let m = !1;
    if (t.placeholderData !== void 0 && u === void 0 && p === `pending`) {
      let e,
        n = i?.isPlaceholderData && t.placeholderData === a?.placeholderData;
      (n
        ? ((e = i.data), (m = !0))
        : (e =
            typeof t.placeholderData == `function`
              ? t.placeholderData(this.#l?.state.data, this.#l)
              : t.placeholderData),
        (n || e !== void 0) &&
          ((p = `success`), (u = M(t.select && !m ? this.#s : i?.data, e, t)), (l = !0)));
    }
    if (t.select && u !== void 0 && !m) {
      if (u === this.#s && t.select === this.#o) u = this.#c;
      else
        try {
          ((this.#o = t.select),
            (this.#s = u),
            (u = t.select(u)),
            (u = M(i?.data, u, t)),
            (this.#c = u),
            (this.#a = null));
        } catch (e) {
          this.#a = e;
        }
    } else u === void 0 && ((this.#s = void 0), (this.#a = null));
    this.#a &&
      ((d = this.#a),
      (u = this.#c),
      (f = i?.error === d ? i.errorUpdatedAt : Date.now()),
      (p = `error`),
      (l = !1));
    let h = c.fetchStatus === `fetching`,
      g = p === `pending`,
      _ = p === `error`,
      v = g && h,
      y = u !== void 0;
    return {
      status: p,
      fetchStatus: c.fetchStatus,
      isPending: g,
      isSuccess: p === `success`,
      isError: _,
      isInitialLoading: v,
      isLoading: v,
      data: u,
      dataUpdatedAt: c.dataUpdatedAt,
      error: d,
      errorUpdatedAt: f,
      failureCount: c.fetchFailureCount,
      failureReason: c.fetchFailureReason,
      errorUpdateCount: c.errorUpdateCount,
      isFetched: e.isFetched(),
      isFetchedAfterMount:
        c.dataUpdateCount > o.dataUpdateCount || c.errorUpdateCount > o.errorUpdateCount,
      isFetching: h,
      isRefetching: h && !g,
      isLoadingError: _ && !y,
      isPaused: c.fetchStatus === `paused`,
      isPlaceholderData: l,
      isRefetchError: _ && y,
      isStale: Ae(e, t),
      refetch: this.refetch,
      isEnabled: w(t.enabled, e) !== !1,
    };
  }
  updateResult() {
    let e = this.#r,
      t = this.createResult(this.#t, this.options);
    if (((this.#i = this.options), this.#t.state.data !== void 0 && (this.#l = this.#t), re(t, e)))
      return;
    this.#r = t;
    let n = (() => {
      if (!e) return !0;
      let { notifyOnChangeProps: t } = this.options,
        n = typeof t == `function` ? t() : t;
      if (
        n === `all` ||
        (!n && !this.#p.size) ||
        (this.options.throwOnError && this.#r.error !== e.error)
      )
        return !0;
      for (let t of n ?? this.#p) if (this.#r[t] !== e[t]) return !0;
      return !1;
    })();
    me.batch(() => {
      (n &&
        this.listeners.forEach((e) => {
          e(this.#r);
        }),
        this.#e.getQueryCache().notify({ query: this.#t, type: `observerResultsUpdated` }));
    });
  }
  #S() {
    let e = this.#e.getQueryCache().build(this.#e, this.options);
    if (e === this.#t) return;
    let t = this.#t;
    ((this.#t = e),
      (this.#n = e.state),
      this.hasListeners() && (t?.removeObserver(this), e.addObserver(this)));
  }
  onQueryUpdate() {
    (this.updateResult(), this.hasListeners() && this.#y());
  }
};
function Ee(e, t) {
  return (
    w(t.enabled, e) !== !1 &&
    e.state.data === void 0 &&
    (e.state.status !== `error` || w(t.retryOnMount, e) !== !1)
  );
}
function De(e, t) {
  return Ee(e, t) || (e.state.data !== void 0 && Oe(e, t, t.refetchOnMount));
}
function Oe(e, t, n) {
  if (w(t.enabled, e) !== !1 && w(t.staleTime, e) !== `static`) {
    let r = w(n, e);
    return r === `always` || (r !== !1 && Ae(e, t));
  }
  return !1;
}
function ke(e, t, n, r) {
  return (
    (e !== t || w(r.enabled, e) === !1) && (!n.suspense || e.state.status !== `error`) && Ae(e, n)
  );
}
function Ae(e, t) {
  return w(t.enabled, e) !== !1 && e.isStaleByTime(w(t.staleTime, e));
}
var je = (e, t, n) => {
    let r =
      n?.state.status === `error` && typeof e.throwOnError == `function`
        ? ce(e.throwOnError, [n.state.error, n])
        : e.throwOnError;
    (e.suspense || r) && (t.isReset() || (e.retryOnMount = !1));
  },
  Me = (e) => {
    i.useEffect(() => {
      e.clearReset();
    }, [e]);
  },
  Ne = ({ result: e, errorResetBoundary: t, throwOnError: n, query: r, suspense: i }) =>
    e.isError &&
    !t.isReset() &&
    !e.isFetching &&
    r &&
    ((i && e.data === void 0) || ce(n, [e.error, r])),
  Pe = (e) => {
    if (e.suspense) {
      let t = 1e3,
        n = (e) => (e === `static` ? e : Math.max(e ?? t, t)),
        r = e.staleTime;
      ((e.staleTime = typeof r == `function` ? (...e) => n(r(...e)) : n(r)),
        typeof e.gcTime == `number` && (e.gcTime = Math.max(e.gcTime, t)));
    }
  },
  Fe = (e, t) => e?.suspense && t.isPending,
  Ie = (e, t, n) =>
    t.fetchOptimistic(e).catch(() => {
      n.clearReset();
    });
function Le(e, t, n) {
  let r = o(),
    a = p(),
    s = l(n),
    c = s.defaultQueryOptions(e),
    u = s.getQueryCache().get(c.queryHash),
    d = e.subscribed !== !1;
  ((c._optimisticResults = r ? `isRestoring` : d ? `optimistic` : void 0),
    Pe(c),
    je(c, a, u),
    Me(a));
  let [f] = i.useState(() => new t(s, c)),
    m = f.getOptimisticResult(c);
  i.useEffect(() => {
    f.setOptions(c);
  }, [c, f]);
  let h = !r && d;
  if (
    (i.useSyncExternalStore(
      i.useCallback(
        (e) => {
          let t = h ? f.subscribe(me.batchCalls(e)) : b;
          return (f.updateResult(), t);
        },
        [f, h],
      ),
      () => f.getCurrentResult(),
      () => f.getCurrentResult(),
    ),
    Fe(c, m))
  )
    throw Ie(c, f, a);
  if (
    Ne({
      result: m,
      errorResetBoundary: a,
      throwOnError: c.throwOnError,
      query: u,
      suspense: c.suspense,
    })
  )
    throw m.error;
  return c.notifyOnChangeProps ? m : f.trackResult(m);
}
function Re(e, t) {
  return Le(e, Te, t);
}
function ze(e, t) {
  return function () {
    return e.apply(t, arguments);
  };
}
var { toString: Be } = Object.prototype,
  { getPrototypeOf: R } = Object,
  { iterator: Ve, toStringTag: He } = Symbol,
  z = (
    ({ hasOwnProperty: e }) =>
    (t, n) =>
      e.call(t, n)
  )(Object.prototype),
  Ue = (e) =>
    typeof e == `string` && (e === `__proto__` || e === `constructor` || e === `prototype`),
  We = (e, t, n) => e === Object.prototype || (!n && t === null),
  Ge = (e) => {
    if (!Object.isExtensible(e)) return !1;
    let t = Object.getOwnPropertyNames(e);
    return (
      Object.getOwnPropertySymbols && t.push(...Object.getOwnPropertySymbols(e)),
      t.every((t) => {
        if (Ue(t)) return !1;
        let n = Object.getOwnPropertyDescriptor(e, t);
        return !!n && n.configurable && n.writable === !0;
      })
    );
  },
  Ke = (e, t) => {
    let n = e,
      r = [];
    for (; n != null;) {
      if (r.indexOf(n) !== -1) return !1;
      r.push(n);
      let i = R(n);
      if (We(n, i, n === e)) return !1;
      if (z(n, t)) return !0;
      n = i;
    }
    return !1;
  },
  qe = (e, t) => (e != null && Ke(e, t) ? e[t] : void 0),
  Je = (e) => {
    if (e == null || (typeof e != `object` && typeof e != `function`)) return e;
    let t = R(e);
    if (t === null && Ge(e)) return e;
    let n = Object.create(null),
      r = Object.create(null),
      i = [],
      a = e;
    for (; a != null && i.indexOf(a) === -1;) {
      i.push(a);
      let o = a === e ? t : R(a);
      if (We(a, o, a === e)) break;
      let s = Object.getOwnPropertyNames(a);
      Object.getOwnPropertySymbols && s.push(...Object.getOwnPropertySymbols(a));
      for (let t of s) Ue(t) || z(r, t) || ((n[t] = e[t]), (r[t] = !0));
      a = o;
    }
    return n;
  },
  Ye = ((e) => (t) => {
    let n = Be.call(t);
    return e[n] || (e[n] = n.slice(8, -1).toLowerCase());
  })(Object.create(null)),
  B = (e) => ((e = e.toLowerCase()), (t) => Ye(t) === e),
  Xe = (e) => (t) => typeof t === e,
  { isArray: V } = Array,
  H = Xe(`undefined`);
function Ze(e) {
  return (
    e !== null &&
    !H(e) &&
    e.constructor !== null &&
    !H(e.constructor) &&
    U(e.constructor.isBuffer) &&
    e.constructor.isBuffer(e)
  );
}
var Qe = B(`ArrayBuffer`);
function $e(e) {
  let t;
  return (
    (t =
      typeof ArrayBuffer < `u` && ArrayBuffer.isView
        ? ArrayBuffer.isView(e)
        : e && e.buffer && Qe(e.buffer)),
    t
  );
}
var et = Xe(`string`),
  U = Xe(`function`),
  tt = Xe(`number`),
  nt = (e) => typeof e == `object` && !!e,
  rt = (e) => e === !0 || e === !1,
  it = (e) => {
    if (!nt(e)) return !1;
    let t = R(e);
    return (
      (t === null || t === Object.prototype || R(t) === null) &&
      (We(e, t, !0) || (!z(e, He) && !z(e, Ve)))
    );
  },
  at = (e) => {
    if (!nt(e) || Ze(e)) return !1;
    try {
      return Object.keys(e).length === 0 && Object.getPrototypeOf(e) === Object.prototype;
    } catch {
      return !1;
    }
  },
  ot = B(`Date`),
  st = B(`File`),
  ct = (e) => !!(e && e.uri !== void 0),
  lt = (e) => e && e.getParts !== void 0,
  ut = B(`Blob`),
  dt = B(`FileList`),
  ft = B(`Set`),
  pt = (e) => nt(e) && U(e.pipe);
function mt() {
  return typeof globalThis < `u`
    ? globalThis
    : typeof self < `u`
      ? self
      : typeof window < `u`
        ? window
        : typeof global < `u`
          ? global
          : {};
}
var ht = mt(),
  gt = ht.FormData === void 0 ? void 0 : ht.FormData,
  _t = (e) => {
    if (!e) return !1;
    if (gt && e instanceof gt) return !0;
    let t = R(e);
    if (!t || t === Object.prototype || !U(e.append)) return !1;
    let n = Ye(e);
    return (
      n === `formdata` || (n === `object` && U(e.toString) && e.toString() === `[object FormData]`)
    );
  },
  vt = B(`URLSearchParams`),
  [yt, bt, xt, St] = [`ReadableStream`, `Request`, `Response`, `Headers`].map(B),
  Ct = (e) => (e.trim ? e.trim() : e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, ``));
function wt(e, t, { allOwnKeys: n = !1 } = {}) {
  if (e == null) return;
  let r, i;
  if ((typeof e != `object` && (e = [e]), V(e)))
    for (r = 0, i = e.length; r < i; r++) t.call(null, e[r], r, e);
  else {
    if (Ze(e)) return;
    let i = n ? Object.getOwnPropertyNames(e) : Object.keys(e),
      a = i.length,
      o;
    for (r = 0; r < a; r++) ((o = i[r]), t.call(null, e[o], o, e));
  }
}
function Tt(e, t) {
  if (Ze(e)) return null;
  t = t.toLowerCase();
  let n = Object.keys(e),
    r = n.length,
    i;
  for (; r-- > 0;) if (((i = n[r]), t === i.toLowerCase())) return i;
  return null;
}
var W =
    typeof globalThis < `u`
      ? globalThis
      : typeof self < `u`
        ? self
        : typeof window < `u`
          ? window
          : global,
  Et = (e) => !H(e) && e !== W;
function Dt(...e) {
  let { caseless: t, skipUndefined: n } = (Et(this) && this) || {},
    r = {},
    i = t ? Object.create(null) : null,
    a = (e, t) => {
      if (t === `__proto__` || t === `constructor` || t === `prototype`) return;
      let a = t;
      if (i && typeof t == `string`) {
        let e = t.toLowerCase(),
          n = i[e];
        n !== void 0 && z(r, n) ? (a = n) : (i[e] = t);
      }
      let o = z(r, a) ? r[a] : void 0;
      it(o) && it(e)
        ? (r[a] = Dt(o, e))
        : it(e)
          ? (r[a] = Dt({}, e))
          : V(e)
            ? (r[a] = e.slice())
            : (n && H(e)) || (r[a] = e);
    };
  for (let t = 0, n = e.length; t < n; t++) {
    let n = e[t];
    if (!n || Ze(n) || (wt(n, a), typeof n != `object` || V(n) || !Object.getOwnPropertySymbols))
      continue;
    let r = Object.getOwnPropertySymbols(n);
    for (let e = 0; e < r.length; e++) {
      let t = r[e];
      zt.call(n, t) && a(n[t], t);
    }
  }
  return r;
}
var Ot = (e, t, n, { allOwnKeys: r } = {}) => (
    wt(
      t,
      (t, r) => {
        n && U(t)
          ? Object.defineProperty(e, r, {
              __proto__: null,
              value: ze(t, n),
              writable: !0,
              enumerable: !0,
              configurable: !0,
            })
          : Object.defineProperty(e, r, {
              __proto__: null,
              value: t,
              writable: !0,
              enumerable: !0,
              configurable: !0,
            });
      },
      { allOwnKeys: r },
    ),
    e
  ),
  kt = (e) => (e.charCodeAt(0) === 65279 && (e = e.slice(1)), e),
  At = (e, t, n, r) => {
    ((e.prototype = Object.create(t.prototype, r)),
      Object.defineProperty(e.prototype, 'constructor', {
        __proto__: null,
        value: e,
        writable: !0,
        enumerable: !1,
        configurable: !0,
      }),
      Object.defineProperty(e, 'super', { __proto__: null, value: t.prototype }),
      n && Object.assign(e.prototype, n));
  },
  jt = (e, t, n, r) => {
    let i,
      a,
      o,
      s = {};
    if (((t ||= {}), e == null)) return t;
    do {
      for (i = Object.getOwnPropertyNames(e), a = i.length; a-- > 0;)
        ((o = i[a]), (r && !r(o, e, t)) || s[o] || ((t[o] = e[o]), (s[o] = !0)));
      e = n !== !1 && R(e);
    } while (e && (!n || n(e, t)) && e !== Object.prototype);
    return t;
  },
  Mt = (e, t, n) => {
    ((e = String(e)), (n === void 0 || n > e.length) && (n = e.length), (n -= t.length));
    let r = e.indexOf(t, n);
    return r !== -1 && r === n;
  },
  Nt = (e) => {
    if (!e) return null;
    if (V(e)) return e;
    let t = e.length;
    if (!Number.isSafeInteger(t) || t < 0 || t > 0xffffffff) return null;
    let n = new Set(),
      r = new Set(),
      i = e;
    for (; i != null && n.size < t;) {
      if (r.has(i)) return null;
      r.add(i);
      let a = R(i);
      if (We(i, a, i === e)) break;
      (Object.getOwnPropertyNames(i).forEach((e) => {
        let r = +e;
        Number.isInteger(r) && r >= 0 && r < t && String(r) === e && z(i, e) && n.add(r);
      }),
        (i = a));
    }
    if (n.size !== t) return null;
    let a = Array(t);
    for (; t-- > 0;) a[t] = e[t];
    return a;
  },
  Pt = (
    (e) => (t) =>
      e && t instanceof e
  )(typeof Uint8Array < `u` && R(Uint8Array)),
  Ft = (e, t) => {
    let n = (e && e[Ve]).call(e),
      r;
    for (; (r = n.next()) && !r.done;) {
      let n = r.value;
      t.call(e, n[0], n[1]);
    }
  },
  It = (e, t) => {
    let n,
      r = [];
    for (; (n = e.exec(t)) !== null;) r.push(n);
    return r;
  },
  Lt = B(`HTMLFormElement`),
  Rt = (e) =>
    e.toLowerCase().replace(/[-_\s]([a-z\d])(\w*)/g, function (e, t, n) {
      return t.toUpperCase() + n;
    }),
  { propertyIsEnumerable: zt } = Object.prototype,
  Bt = B(`RegExp`),
  Vt = (e, t) => {
    let n = Object.getOwnPropertyDescriptors(e),
      r = {};
    (wt(n, (n, i) => {
      let a;
      (a = t(n, i, e)) !== !1 && (r[i] = a || n);
    }),
      Object.defineProperties(e, r));
  },
  Ht = (e) => {
    Vt(e, (t, n) => {
      if (U(e) && [`arguments`, `caller`, `callee`].includes(n)) return !1;
      U(e[n]) &&
        ((t.enumerable = !1),
        `writable` in t
          ? (t.writable = !1)
          : (t.set ||= () => {
              throw Error(`Can not rewrite read-only method '` + n + `'`);
            }));
    });
  },
  Ut = (e, t) => {
    let n = {},
      r = (e) => {
        e.forEach((e) => {
          n[e] = !0;
        });
      };
    return (V(e) ? r(e) : r(String(e).split(t)), n);
  },
  Wt = () => {},
  Gt = (e, t) => (e != null && Number.isFinite((e = +e)) ? e : t);
function Kt(e) {
  return !!(e && U(e.append) && e[He] === `FormData` && e[Ve]);
}
var qt = (e) => {
    let t = new WeakSet(),
      n = (e) => {
        if (nt(e)) {
          if (t.has(e)) return;
          if (Ze(e)) return e;
          if (!(`toJSON` in e)) {
            t.add(e);
            let r;
            if (ft(e)) {
              r = [];
              for (let t of e) {
                let e = n(t);
                !H(e) && r.push(e);
              }
            } else
              ((r = V(e) ? [] : {}),
                wt(e, (e, t) => {
                  let i = n(e);
                  !H(i) && (r[t] = i);
                }));
            return (t.delete(e), r);
          }
        }
        return e;
      };
    return n(e);
  },
  Jt = B(`AsyncFunction`),
  Yt = (e) => e && (nt(e) || U(e)) && U(e.then) && U(e.catch),
  Xt = ((e, t) =>
    e
      ? setImmediate
      : t
        ? ((e, t) => (
            W.addEventListener(
              `message`,
              ({ source: n, data: r }) => {
                n === W && r === e && t.length && t.shift()();
              },
              !1,
            ),
            (n) => {
              (t.push(n), W.postMessage(e, `*`));
            }
          ))(`axios@${Math.random()}`, [])
        : (e) => setTimeout(e))(typeof setImmediate == `function`, U(W.postMessage)),
  Zt =
    typeof queueMicrotask < `u`
      ? queueMicrotask.bind(W)
      : (typeof process < `u` && process.nextTick) || Xt,
  Qt = (e) => e != null && U(e[Ve]),
  G = {
    isArray: V,
    isArrayBuffer: Qe,
    isBuffer: Ze,
    isFormData: _t,
    isArrayBufferView: $e,
    isString: et,
    isNumber: tt,
    isBoolean: rt,
    isObject: nt,
    isPlainObject: it,
    isEmptyObject: at,
    isReadableStream: yt,
    isRequest: bt,
    isResponse: xt,
    isHeaders: St,
    isUndefined: H,
    isDate: ot,
    isFile: st,
    isReactNativeBlob: ct,
    isReactNative: lt,
    isBlob: ut,
    isRegExp: Bt,
    isFunction: U,
    isStream: pt,
    isURLSearchParams: vt,
    isTypedArray: Pt,
    isFileList: dt,
    forEach: wt,
    merge: Dt,
    extend: Ot,
    trim: Ct,
    stripBOM: kt,
    inherits: At,
    toFlatObject: jt,
    kindOf: Ye,
    kindOfTest: B,
    endsWith: Mt,
    toArray: Nt,
    forEachEntry: Ft,
    matchAll: It,
    isHTMLForm: Lt,
    hasOwnProperty: z,
    hasOwnProp: z,
    hasOwnInPrototypeChain: Ke,
    getSafeProp: qe,
    toSafeFlatObject: Je,
    reduceDescriptors: Vt,
    freezeMethods: Ht,
    toObjectSet: Ut,
    toCamelCase: Rt,
    noop: Wt,
    toFiniteNumber: Gt,
    findKey: Tt,
    global: W,
    isContextDefined: Et,
    isSpecCompliantForm: Kt,
    toJSONObject: qt,
    isAsyncFn: Jt,
    isThenable: Yt,
    setImmediate: Xt,
    asap: Zt,
    isIterable: Qt,
    isSafeIterable: (e) => e != null && Ke(e, Ve) && Qt(e),
  },
  $t = G.toObjectSet([
    `age`,
    `authorization`,
    `content-length`,
    `content-type`,
    `etag`,
    `expires`,
    `from`,
    `host`,
    `if-modified-since`,
    `if-unmodified-since`,
    `last-modified`,
    `location`,
    `max-forwards`,
    `proxy-authorization`,
    `referer`,
    `retry-after`,
    `user-agent`,
  ]),
  en = (e) => {
    let t = Object.create(null),
      n,
      r,
      i;
    return (
      e &&
        e
          .split(
            `
`,
          )
          .forEach(function (e) {
            ((i = e.indexOf(`:`)),
              (n = e.substring(0, i).trim().toLowerCase()),
              (r = e.substring(i + 1).trim()));
            let a = G.hasOwnProp(t, n);
            !n ||
              (a && G.hasOwnProp($t, n)) ||
              (n === `set-cookie`
                ? a
                  ? t[n].push(r)
                  : (t[n] = [r])
                : (t[n] = a ? t[n] + `, ` + r : r));
          }),
      t
    );
  };
function tn(e) {
  let t = 0,
    n = e.length;
  for (; t < n;) {
    let n = e.charCodeAt(t);
    if (n !== 9 && n !== 32) break;
    t += 1;
  }
  for (; n > t;) {
    let t = e.charCodeAt(n - 1);
    if (t !== 9 && t !== 32) break;
    --n;
  }
  return t === 0 && n === e.length ? e : e.slice(t, n);
}
var nn = RegExp(`[\\u0000-\\u0008\\u000a-\\u001f\\u007f]+`, `g`),
  rn = RegExp(`[^\\u0009\\u0020-\\u007e\\u0080-\\u00ff]+`, `g`);
function an(e, t) {
  return G.isArray(e) ? e.map((e) => an(e, t)) : tn(String(e).replace(t, ``));
}
var on = (e) => an(e, nn),
  sn = (e) => an(e, rn);
function cn(e) {
  let t = Object.create(null);
  return (
    G.forEach(e.toJSON(), (e, n) => {
      t[n] = sn(e);
    }),
    t
  );
}
var ln = Symbol(`internals`);
function un(e) {
  return e && String(e).trim().toLowerCase();
}
function dn(e) {
  return e === !1 || e == null ? e : G.isArray(e) ? e.map(dn) : on(String(e));
}
function fn(e) {
  let t = Object.create(null),
    n = /([^\s,;=]+)\s*(?:=\s*([^,;]+))?/g,
    r;
  for (; (r = n.exec(e));) t[r[1]] = r[2];
  return t;
}
var pn = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
function mn(e) {
  let t = 0,
    n = e.length;
  for (; t < n;) {
    let n = e.charCodeAt(t);
    if (n !== 9 && n !== 32) break;
    t += 1;
  }
  for (; n > t;) {
    let t = e.charCodeAt(n - 1);
    if (t !== 9 && t !== 32) break;
    --n;
  }
  return t === 0 && n === e.length ? e : e.slice(t, n);
}
function hn(e) {
  let t = e.length - 1;
  if (t < 1 || e.charCodeAt(0) !== 34 || e.charCodeAt(t) !== 34) return e;
  let n = ``;
  for (let r = 1; r < t; r++) {
    let i = e.charCodeAt(r);
    if (i === 34 || (i === 92 && ((r += 1), r >= t))) return e;
    n += e[r];
  }
  return n;
}
function gn(e) {
  let t = Object.create(null),
    n = String(e),
    r = 0,
    i = !1,
    a = !1;
  function o(e) {
    let i = mn(n.slice(r, e)),
      a = i.indexOf(`=`);
    if (a < 1) return;
    let o = mn(i.slice(0, a));
    if (!pn.test(o)) return;
    let s = o.toLowerCase();
    if (s === `__proto__` || s === `constructor` || s === `prototype`) return;
    let c = mn(i.slice(a + 1));
    t[s] = hn(c);
  }
  for (let e = 0; e < n.length; e++) {
    let t = n.charCodeAt(e);
    i
      ? a
        ? (a = !1)
        : t === 92
          ? (a = !0)
          : t === 34 && (i = !1)
      : t === 34
        ? (i = !0)
        : (t === 44 || t === 59) && (o(e), (r = e + 1));
  }
  return (o(n.length), t);
}
var _n = (e) => /^[-_a-zA-Z0-9^`|~,!#$%&'*+.]+$/.test(e.trim()),
  vn = `__Proto__`,
  yn = (e) => (e === `__proto__` ? vn : e);
function bn(e, t, n, r, i) {
  if (G.isFunction(r)) return r.call(e, t, n);
  if ((i && (t = n), G.isString(t))) {
    if (G.isString(r)) return t.indexOf(r) !== -1;
    if (G.isRegExp(r)) return r.test(t);
  }
}
function xn(e) {
  return e
    .trim()
    .toLowerCase()
    .replace(/([a-z\d])(\w*)/g, (e, t, n) => t.toUpperCase() + n);
}
function Sn(e, t) {
  let n = G.toCamelCase(` ` + t);
  [`get`, `set`, `has`].forEach((r) => {
    Object.defineProperty(e, r + n, {
      __proto__: null,
      value: function (e, n, i) {
        return this[r].call(this, t, e, n, i);
      },
      configurable: !0,
    });
  });
}
var K = class {
  constructor(e) {
    e && this.set(e);
  }
  set(e, t, n) {
    let r = this;
    function i(e, t, n) {
      let i = un(t);
      if (!i) return;
      let a = G.findKey(r, i);
      (!a || r[a] === void 0 || n === !0 || (n === void 0 && r[a] !== !1)) &&
        (r[yn(a || t)] = dn(e));
    }
    let a = (e, t) => G.forEach(e, (e, n) => i(e, n, t));
    if (G.isPlainObject(e) || e instanceof this.constructor) a(e, t);
    else if (G.isString(e) && (e = e.trim()) && !_n(e)) a(en(e), t);
    else if (G.isObject(e) && G.isSafeIterable(e)) {
      let n = Object.create(null),
        r,
        i;
      for (let t of e) {
        if (!G.isArray(t)) throw TypeError(`Object iterator must return a key-value pair`);
        ((i = t[0]),
          G.hasOwnProp(n, i)
            ? ((r = n[i]), (n[i] = G.isArray(r) ? [...r, t[1]] : [r, t[1]]))
            : (n[i] = t[1]));
      }
      a(n, t);
    } else e != null && i(t, e, n);
    return this;
  }
  get(e, t) {
    if (((e = un(e)), e)) {
      let n = G.findKey(this, e);
      if (n) {
        let e = this[n];
        if (!t) return e;
        if (t === !0) return fn(e);
        if (G.isFunction(t)) return t.call(this, e, n);
        if (G.isRegExp(t)) return t.exec(e);
        throw TypeError(`parser must be boolean|regexp|function`);
      }
    }
  }
  has(e, t) {
    if (((e = un(e)), e)) {
      let n = G.findKey(this, e);
      return !(!n || this[n] === void 0 || (t && !bn(this, this[n], n, t)));
    }
    return !1;
  }
  delete(e, t) {
    let n = this,
      r = !1;
    function i(e) {
      if (((e = un(e)), e)) {
        let i = G.findKey(n, e);
        i && (!t || bn(n, n[i], i, t)) && (delete n[i], (r = !0));
      }
    }
    return (G.isArray(e) ? e.forEach(i) : i(e), r);
  }
  clear(e) {
    let t = Object.keys(this),
      n = t.length,
      r = !1;
    for (; n--;) {
      let i = t[n];
      (!e || bn(this, this[i], i, e, !0)) && (delete this[i], (r = !0));
    }
    return r;
  }
  normalize(e) {
    let t = this,
      n = Object.create(null);
    return (
      G.forEach(this, (r, i) => {
        let a = G.findKey(n, i);
        if (a) {
          ((t[a] = dn(r)), delete t[i]);
          return;
        }
        let o = yn(e ? xn(i) : String(i).trim());
        (o !== i && delete t[i], (t[o] = dn(r)), (n[o] = !0));
      }),
      this
    );
  }
  concat(...e) {
    return this.constructor.concat(this, ...e);
  }
  toJSON(e) {
    let t = Object.create(null);
    return (
      G.forEach(this, (n, r) => {
        n != null && n !== !1 && (t[r] = e && G.isArray(n) ? n.join(`, `) : n);
      }),
      t
    );
  }
  [Symbol.iterator]() {
    return Object.entries(this.toJSON())[Symbol.iterator]();
  }
  toString() {
    return Object.entries(this.toJSON()).map(([e, t]) => e + `: ` + t).join(`
`);
  }
  getSetCookie() {
    let e = this.get(`set-cookie`);
    return G.isArray(e) ? e : e == null || e === !1 ? [] : [e];
  }
  get [Symbol.toStringTag]() {
    return `AxiosHeaders`;
  }
  static from(e) {
    return e instanceof this ? e : new this(e);
  }
  static parseParameters(e) {
    return gn(e);
  }
  static concat(e, ...t) {
    let n = new this(e);
    return (t.forEach((e) => n.set(e)), n);
  }
  static accessor(e) {
    let t = (this[ln] = this[ln] = { accessors: {} }).accessors,
      n = this.prototype;
    function r(e) {
      let r = un(e);
      t[r] || (Sn(n, e), (t[r] = !0));
    }
    return (G.isArray(e) ? e.forEach(r) : r(e), this);
  }
};
(K.accessor([
  `Content-Type`,
  `Content-Length`,
  `Content-Encoding`,
  `Accept`,
  `Accept-Encoding`,
  `User-Agent`,
  `Authorization`,
]),
  G.reduceDescriptors(K.prototype, ({ value: e }, t) => {
    let n = t[0].toUpperCase() + t.slice(1);
    return {
      get: () => e,
      set(e) {
        this[n] = e;
      },
    };
  }),
  G.freezeMethods(K));
var Cn = `[REDACTED ****]`;
function wn(e) {
  if (G.hasOwnProp(e, `toJSON`)) return !0;
  let t = Object.getPrototypeOf(e);
  for (; t && t !== Object.prototype;) {
    if (G.hasOwnProp(t, `toJSON`)) return !0;
    t = Object.getPrototypeOf(t);
  }
  return !1;
}
function Tn(e, t) {
  let n = new Set(t.map((e) => String(e).toLowerCase())),
    r = [],
    i = (e) => {
      if (typeof e != `object` || !e || G.isBuffer(e)) return e;
      if (r.indexOf(e) !== -1) return;
      (e instanceof K && (e = e.toJSON()), r.push(e));
      let t;
      if (G.isArray(e))
        ((t = []),
          e.forEach((e, n) => {
            let r = i(e);
            G.isUndefined(r) || (t[n] = r);
          }));
      else {
        if (!G.isPlainObject(e) && wn(e)) return (r.pop(), e);
        t = Object.create(null);
        for (let [r, a] of Object.entries(e)) {
          let e = n.has(r.toLowerCase()) ? Cn : i(a);
          G.isUndefined(e) || (t[r] = e);
        }
      }
      return (r.pop(), t);
    };
  return i(e);
}
function En(e) {
  try {
    return String(e);
  } catch {
    return ``;
  }
}
function Dn(e) {
  return (
    e.errors
      .map((e) => {
        try {
          return e && e.message ? En(e.message) : En(e);
        } catch {
          return ``;
        }
      })
      .filter(Boolean)
      .join(`; `) ||
    e.name ||
    `AggregateError`
  );
}
var On = `
Caused by: `,
  kn = Symbol(`causeStack`);
function An(e, t) {
  let n = G.hasOwnProp(e, kn) && e[kn];
  return n && t.endsWith(n) ? t.length - n.length : -1;
}
function jn(e, t) {
  try {
    let n = t && t.stack;
    if (typeof n != `string` || !n) return;
    let r = e.stack;
    if (typeof r != `string` || !r) return;
    let i = On + n;
    ((e.stack = r + i), Object.defineProperty(e, kn, { __proto__: null, value: i }));
  } catch {}
}
var q = class e extends Error {
  static from(t, n, r, i, a, o) {
    let s = t.message;
    !s && G.isArray(t.errors) && t.errors.length && (s = Dn(t));
    let c = new e(s, n || t.code, r, i, a);
    return (
      Object.defineProperty(c, 'cause', {
        __proto__: null,
        value: t,
        writable: !0,
        enumerable: !1,
        configurable: !0,
      }),
      (c.name = t.name),
      jn(c, t),
      t.status != null && c.status == null && (c.status = t.status),
      o && Object.assign(c, o),
      c
    );
  }
  constructor(e, t, n, r, i) {
    (super(e),
      Object.defineProperty(this, 'message', {
        __proto__: null,
        value: e,
        enumerable: !0,
        writable: !0,
        configurable: !0,
      }),
      (this.name = `AxiosError`),
      (this.isAxiosError = !0),
      t && (this.code = t),
      n && (this.config = n),
      r && (this.request = r),
      i && ((this.response = i), (this.status = i.status)));
  }
  toJSON() {
    let e = this.config,
      t = e && G.hasOwnProp(e, `redact`) ? e.redact : void 0,
      n = G.isArray(t) && t.length > 0 ? Tn(e, t) : G.toJSONObject(e);
    return {
      message: this.message,
      name: this.name,
      description: this.description,
      number: this.number,
      fileName: this.fileName,
      lineNumber: this.lineNumber,
      columnNumber: this.columnNumber,
      stack: this.stack,
      config: n,
      code: this.code,
      status: this.status,
    };
  }
};
((q.ERR_BAD_OPTION_VALUE = `ERR_BAD_OPTION_VALUE`),
  (q.ERR_BAD_OPTION = `ERR_BAD_OPTION`),
  (q.ECONNABORTED = `ECONNABORTED`),
  (q.ETIMEDOUT = `ETIMEDOUT`),
  (q.ECONNREFUSED = `ECONNREFUSED`),
  (q.ERR_NETWORK = `ERR_NETWORK`),
  (q.ERR_FR_TOO_MANY_REDIRECTS = `ERR_FR_TOO_MANY_REDIRECTS`),
  (q.ERR_DEPRECATED = `ERR_DEPRECATED`),
  (q.ERR_BAD_RESPONSE = `ERR_BAD_RESPONSE`),
  (q.ERR_BAD_REQUEST = `ERR_BAD_REQUEST`),
  (q.ERR_CANCELED = `ERR_CANCELED`),
  (q.ERR_NOT_SUPPORT = `ERR_NOT_SUPPORT`),
  (q.ERR_INVALID_URL = `ERR_INVALID_URL`),
  (q.ERR_FORM_DATA_DEPTH_EXCEEDED = `ERR_FORM_DATA_DEPTH_EXCEEDED`));
function Mn(e) {
  return G.isPlainObject(e) || G.isArray(e);
}
function Nn(e) {
  return G.endsWith(e, `[]`) ? e.slice(0, -2) : e;
}
function Pn(e, t, n) {
  return e
    ? e
        .concat(t)
        .map(function (e, t) {
          return ((e = Nn(e)), !n && t ? `[` + e + `]` : e);
        })
        .join(n ? `.` : ``)
    : t;
}
function Fn(e) {
  return G.isArray(e) && !e.some(Mn);
}
var In = G.toFlatObject(G, {}, null, function (e) {
  return /^is[A-Z]/.test(e);
});
function Ln(e, t, n) {
  if (!G.isObject(e)) throw TypeError(`target must be an object`);
  t ||= new FormData();
  let r = (e, t) => {
      let r = G.getSafeProp(n, e);
      return G.isUndefined(r) ? t : r;
    },
    i = r(`metaTokens`, !0),
    a = r(`visitor`) || h,
    o = r(`dots`, !1),
    s = r(`indexes`, !1),
    c = r(`Blob`) || (typeof Blob < `u` && Blob),
    l = r(`maxDepth`, 100),
    u = c && G.isSpecCompliantForm(t),
    d = [];
  if (!G.isFunction(a)) throw TypeError(`visitor must be a function`);
  function f(e) {
    if (e === null) return ``;
    if (G.isDate(e)) return e.toISOString();
    if (G.isBoolean(e)) return e.toString();
    if (!u && G.isBlob(e)) throw new q(`Blob is not supported. Use a Buffer instead.`);
    if (G.isArrayBuffer(e) || G.isTypedArray(e)) {
      if (u && typeof c == `function`) return new c([e]);
      throw new q(`Blob is not supported. Use a Buffer instead.`, q.ERR_NOT_SUPPORT);
    }
    return e;
  }
  function p(e) {
    if (e > l)
      throw new q(
        `Object is too deeply nested (` + e + ` levels). Max depth: ` + l,
        q.ERR_FORM_DATA_DEPTH_EXCEEDED,
      );
  }
  function m(e, t) {
    if (l === 1 / 0) return JSON.stringify(e);
    let n = [];
    return JSON.stringify(e, function (e, r) {
      if (!G.isObject(r)) return r;
      for (; n.length && n[n.length - 1] !== this;) n.pop();
      return (n.push(r), p(t + n.length - 1), r);
    });
  }
  function h(e, n, r) {
    let a = e;
    if (G.isReactNative(t) && G.isReactNativeBlob(e)) return (t.append(Pn(r, n, o), f(e)), !1);
    if (e && !r && typeof e == `object`) {
      if (G.endsWith(n, `{}`)) ((n = i ? n : n.slice(0, -2)), (e = m(e, 1)));
      else if (
        (G.isArray(e) && Fn(e)) ||
        ((G.isFileList(e) || G.endsWith(n, `[]`)) && (a = G.toArray(e)))
      )
        return (
          (n = Nn(n)),
          a.forEach(function (e, r) {
            !(G.isUndefined(e) || e === null) &&
              t.append(s === !0 ? Pn([n], r, o) : s === null ? n : n + `[]`, f(e));
          }),
          !1
        );
    }
    return Mn(e) ? !0 : (t.append(Pn(r, n, o), f(e)), !1);
  }
  let g = Object.assign(In, { defaultVisitor: h, convertValue: f, isVisitable: Mn });
  function _(e, n, r = 0) {
    if (!G.isUndefined(e)) {
      if ((p(r), d.indexOf(e) !== -1)) throw Error(`Circular reference detected in ` + n.join(`.`));
      (d.push(e),
        G.forEach(e, function (e, i) {
          (!(G.isUndefined(e) || e === null) &&
            a.call(t, e, G.isString(i) ? i.trim() : i, n, g)) === !0 &&
            _(e, n ? n.concat(i) : [i], r + 1);
        }),
        d.pop());
    }
  }
  if (!G.isObject(e)) throw TypeError(`data must be an object`);
  return (_(e), t);
}
function Rn(e) {
  let t = { '!': `%21`, "'": `%27`, '(': `%28`, ')': `%29`, '~': `%7E`, '%20': `+` };
  return encodeURIComponent(e).replace(/[!'()~]|%20/g, function (e) {
    return t[e];
  });
}
function zn(e, t) {
  ((this._pairs = []), e && Ln(e, this, t));
}
var Bn = zn.prototype;
((Bn.append = function (e, t) {
  this._pairs.push([e, t]);
}),
  (Bn.toString = function (e) {
    let t = e ? (t) => e.call(this, t, Rn) : Rn;
    return this._pairs
      .map(function (e) {
        return t(e[0]) + `=` + t(e[1]);
      }, ``)
      .join(`&`);
  }));
function Vn(e) {
  return encodeURIComponent(e)
    .replace(/%3A/gi, `:`)
    .replace(/%24/g, `$`)
    .replace(/%2C/gi, `,`)
    .replace(/%20/g, `+`);
}
function Hn(e, t, n) {
  if (!t) return e;
  e ||= ``;
  let r = G.isFunction(n) ? { serialize: n } : n,
    i = G.getSafeProp(r, `encode`) || Vn,
    a = G.getSafeProp(r, `serialize`),
    o;
  if (((o = a ? a(t, r) : G.isURLSearchParams(t) ? t.toString() : new zn(t, r).toString(i)), o)) {
    let t = e.indexOf(`#`);
    (t !== -1 && (e = e.slice(0, t)), (e += (e.indexOf(`?`) === -1 ? `?` : `&`) + o));
  }
  return e;
}
var Un = Symbol(`internals`);
function Wn(e) {
  return e ? e.length : 0;
}
function Gn(e) {
  if (e) for (; e.length && e[e.length - 1] === null;) e.pop();
}
function Kn(e) {
  return typeof e == `string` && e !== `` && String(Number(e)) === e ? Number(e) : e;
}
function qn(e, t) {
  let n = e.handlers,
    r = Wn(n);
  (n === t.handlersRef
    ? r !== t.handlersLength &&
      (r
        ? t.handlerEntries.forEach(function (e, r) {
            n[e.index] !== e.handler && t.handlerEntries.delete(r);
          })
        : t.handlerEntries.clear())
    : ((t.handlersRef = n), t.handlerEntries.clear()),
    (t.handlersLength = r));
}
var Jn = class {
    constructor() {
      ((this.handlers = []),
        (this[Un] = {
          handlersRef: this.handlers,
          handlersLength: this.handlers.length,
          handlerEntries: new Map(),
          iterationDepth: 0,
          nextId: 0,
        }));
    }
    use(e, t, n) {
      let r = {
          fulfilled: e,
          rejected: t,
          synchronous: n && G.hasOwnInPrototypeChain(n, `synchronous`) ? n.synchronous : !1,
          runWhen: n && G.hasOwnInPrototypeChain(n, `runWhen`) ? n.runWhen : null,
        },
        i = this[Un];
      ((this.handlers ??= []), qn(this, i));
      let a = i.nextId++;
      return (
        this.handlers.push(r),
        i.handlerEntries.set(a, { handler: r, index: this.handlers.length - 1 }),
        (i.handlersLength = this.handlers.length),
        a
      );
    }
    eject(e) {
      let t = this[Un];
      qn(this, t);
      let n = Kn(e),
        r = t.handlerEntries.get(n);
      if (r) {
        if ((t.handlerEntries.delete(n), this.handlers[r.index] !== r.handler)) return;
        ((this.handlers[r.index] = null),
          t.iterationDepth || (Gn(this.handlers), (t.handlersLength = this.handlers.length)));
      }
    }
    clear() {
      this.handlers && ((this.handlers = []), qn(this, this[Un]));
    }
    forEach(e) {
      let t = this[Un];
      (qn(this, t), t.iterationDepth++);
      try {
        G.forEach(this.handlers, function (t) {
          t !== null && e(t);
        });
      } finally {
        --t.iterationDepth ||
          (qn(this, t), Gn(this.handlers), (t.handlersLength = Wn(this.handlers)));
      }
    }
  },
  Yn = {
    silentJSONParsing: !0,
    forcedJSONParsing: !0,
    clarifyTimeoutError: !1,
    legacyInterceptorReqResOrdering: !0,
    advertiseZstdAcceptEncoding: !1,
    validateStatusUndefinedResolves: !0,
    encodeBasicAuthUsername: !1,
  },
  Xn = {
    isBrowser: !0,
    classes: {
      URLSearchParams: typeof URLSearchParams < `u` ? URLSearchParams : zn,
      FormData: typeof FormData < `u` ? FormData : null,
      Blob: typeof Blob < `u` ? Blob : null,
    },
    protocols: [`http`, `https`, `file`, `blob`, `url`, `data`],
  },
  Zn = e({
    hasBrowserEnv: () => Qn,
    hasStandardBrowserEnv: () => er,
    hasStandardBrowserWebWorkerEnv: () => tr,
    navigator: () => $n,
    origin: () => nr,
  }),
  Qn = typeof window < `u` && typeof document < `u`,
  $n = (typeof navigator == `object` && navigator) || void 0,
  er = Qn && (!$n || [`ReactNative`, `NativeScript`, `NS`].indexOf($n.product) < 0),
  tr =
    typeof WorkerGlobalScope < `u` &&
    self instanceof WorkerGlobalScope &&
    typeof self.importScripts == `function`,
  nr = (Qn && window.location.href) || `http://localhost`,
  J = { ...Zn, ...Xn };
function rr(e, t) {
  return Ln(e, new J.classes.URLSearchParams(), {
    visitor: function (e, t, n, r) {
      return J.isNode && G.isBuffer(e)
        ? (this.append(t, e.toString(`base64`)), !1)
        : r.defaultVisitor.apply(this, arguments);
    },
    ...t,
  });
}
var ir = 100;
function ar(e) {
  if (e > ir)
    throw new q(
      `FormData field is too deeply nested (` + e + ` levels). Max depth: ` + ir,
      q.ERR_FORM_DATA_DEPTH_EXCEEDED,
    );
}
function or(e) {
  let t = [],
    n = /[^.[\]]+|\[([^.[\]]*)]/g,
    r;
  for (; (r = n.exec(e)) !== null;) (ar(t.length), t.push(r[0] === `[]` ? `` : r[1] || r[0]));
  return t;
}
function sr(e) {
  let t = {},
    n = Object.keys(e),
    r,
    i = n.length,
    a;
  for (r = 0; r < i; r++) ((a = n[r]), (t[a] = e[a]));
  return t;
}
function cr(e) {
  if (!G.isArray(e)) return e;
  let t = Object.keys(e);
  return t.length !== e.length || t.some((e, t) => e !== String(t)) ? sr(e) : e;
}
function lr(e) {
  let t = [e];
  for (; t.length;) {
    let e = t.pop();
    Object.keys(e).forEach((n) => {
      let r = (e[n] = cr(e[n]));
      (G.isArray(r) || G.isPlainObject(r)) && t.push(r);
    });
  }
  return e;
}
function ur(e) {
  function t(e, n, r, i) {
    ar(i);
    let a = e[i++];
    if (a === `__proto__`) return !0;
    let o = Number.isFinite(+a),
      s = i >= e.length;
    return (
      (a = !a && G.isArray(r) ? r.length : a),
      s
        ? (G.hasOwnProp(r, a)
            ? ((r[a] = cr(r[a])), (r[a] = G.isArray(r[a]) ? r[a].concat(n) : [r[a], n]))
            : (r[a] = n),
          !o)
        : ((G.hasOwnProp(r, a) && G.isObject(r[a])) || (r[a] = []),
          t(e, n, r[a], i) && G.isArray(r[a]) && (r[a] = sr(r[a])),
          !o)
    );
  }
  if (G.isFormData(e) && G.isFunction(e.entries)) {
    let n = {};
    return (
      G.forEachEntry(e, (e, r) => {
        t(or(e), r, n, 0);
      }),
      lr(n)
    );
  }
  return null;
}
var dr = Object.freeze([
    `get`,
    `delete`,
    `head`,
    `options`,
    `post`,
    `put`,
    `patch`,
    `purge`,
    `link`,
    `unlink`,
    `query`,
  ]),
  fr = (e, t) => (e != null && G.hasOwnProp(e, t) ? e[t] : void 0);
function pr(e, t, n) {
  if (G.isString(e))
    try {
      return ((t || JSON.parse)(e), G.trim(e));
    } catch (e) {
      if (e.name !== `SyntaxError`) throw e;
    }
  return (n || JSON.stringify)(e);
}
var mr = {
  transitional: Yn,
  adapter: [`xhr`, `http`, `fetch`],
  transformRequest: [
    function (e, t) {
      let n = t.getContentType() || ``,
        r = n.indexOf(`application/json`) > -1,
        i = G.isObject(e);
      if ((i && G.isHTMLForm(e) && (e = new FormData(e)), G.isFormData(e)))
        return r ? JSON.stringify(ur(e)) : e;
      if (
        G.isArrayBuffer(e) ||
        G.isBuffer(e) ||
        G.isStream(e) ||
        G.isFile(e) ||
        G.isBlob(e) ||
        G.isReadableStream(e)
      )
        return e;
      if (G.isArrayBufferView(e)) return e.buffer;
      if (G.isURLSearchParams(e))
        return (
          t.setContentType(`application/x-www-form-urlencoded;charset=utf-8`, !1),
          e.toString()
        );
      let a;
      if (i) {
        let t = fr(this, `formSerializer`);
        if (n.indexOf(`application/x-www-form-urlencoded`) > -1) return rr(e, t).toString();
        if ((a = G.isFileList(e)) || n.indexOf(`multipart/form-data`) > -1) {
          let n = fr(this, `env`),
            r = n && n.FormData;
          return Ln(a ? { 'files[]': e } : e, r && new r(), t);
        }
      }
      return i || r ? (t.setContentType(`application/json`, !1), pr(e)) : e;
    },
  ],
  transformResponse: [
    function (e) {
      let t = fr(this, `transitional`) || mr.transitional,
        n = t && t.forcedJSONParsing,
        r = fr(this, `responseType`),
        i = r === `json`;
      if (G.isResponse(e) || G.isReadableStream(e)) return e;
      if (e && G.isString(e) && ((n && !r) || i)) {
        let n = !(t && t.silentJSONParsing) && i;
        try {
          return JSON.parse(e, fr(this, `parseReviver`));
        } catch (e) {
          if (n)
            throw e.name === `SyntaxError`
              ? q.from(e, q.ERR_BAD_RESPONSE, this, null, fr(this, `response`))
              : e;
        }
      }
      return e;
    },
  ],
  timeout: 0,
  xsrfCookieName: `XSRF-TOKEN`,
  xsrfHeaderName: `X-XSRF-TOKEN`,
  maxContentLength: -1,
  maxBodyLength: -1,
  env: { FormData: J.classes.FormData, Blob: J.classes.Blob },
  validateStatus: function (e) {
    return e >= 200 && e < 300;
  },
  headers: { common: { Accept: `application/json, text/plain, */*`, 'Content-Type': void 0 } },
};
G.forEach(dr, (e) => {
  mr.headers[e] = {};
});
function hr(e, t) {
  let n = this || mr,
    r = t || n,
    i = K.from(r.headers),
    a = r.data;
  return (
    G.forEach(e, function (e) {
      a = e.call(n, a, i.normalize(), t ? t.status : void 0);
    }),
    i.normalize(),
    a
  );
}
function gr(e) {
  return !!(e && e.__CANCEL__);
}
var _r = class extends q {
  constructor(e, t, n) {
    (super(e ?? `canceled`, q.ERR_CANCELED, t, n),
      (this.name = `CanceledError`),
      (this.__CANCEL__ = !0));
  }
};
function vr(e, t, n) {
  let r = n.config.validateStatus;
  !n.status || !r || r(n.status)
    ? e(n)
    : t(
        new q(
          `Request failed with status code ` + n.status,
          n.status >= 400 && n.status < 500 ? q.ERR_BAD_REQUEST : q.ERR_BAD_RESPONSE,
          n.config,
          n.request,
          n,
        ),
      );
}
var yr = /[\t\n\r]/g;
function br(e) {
  if (typeof e != `string`) return e;
  let t = 0;
  for (; t < e.length && e.charCodeAt(t) <= 32;) t++;
  return e.slice(t).replace(yr, ``);
}
function xr(e) {
  let t = /^([-+\w]{1,25}):(?:\/\/)?/.exec(e);
  return (t && t[1].toLowerCase()) || ``;
}
var Sr = (e) => {
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  },
  Cr = J.hasStandardBrowserEnv
    ? {
        write(e, t, n, r, i, a, o) {
          if (typeof document > `u`) return;
          let s = [`${e}=${encodeURIComponent(t)}`];
          (G.isNumber(n) && s.push(`expires=${new Date(n).toUTCString()}`),
            G.isString(r) && s.push(`path=${r}`),
            G.isString(i) && s.push(`domain=${i}`),
            a === !0 && s.push(`secure`),
            G.isString(o) && s.push(`SameSite=${o}`),
            (document.cookie = s.join(`; `)));
        },
        read(e) {
          if (typeof document > `u`) return null;
          let t = document.cookie;
          if (!t) return null;
          let n = t.split(`;`);
          for (let t = 0; t < n.length; t++) {
            let r = n[t].replace(/^\s+/, ``),
              i = r.indexOf(`=`);
            if (i !== -1 && r.slice(0, i) === e) return Sr(r.slice(i + 1));
          }
          return null;
        },
        async readAsync(e) {
          try {
            let t = typeof window < `u` && window.cookieStore;
            if (t && G.isFunction(t.get)) {
              let n = await t.get(e);
              return n ? Sr(n.value) : null;
            }
          } catch {}
          return this.read(e);
        },
        remove(e) {
          this.write(e, ``, Date.now() - 864e5, `/`);
        },
      }
    : {
        write() {},
        read() {
          return null;
        },
        async readAsync() {
          return null;
        },
        remove() {},
      };
function wr(e, t) {
  e ||= 10;
  let n = Array(e),
    r = Array(e),
    i = 0,
    a = 0,
    o;
  return (
    (t = t === void 0 ? 1e3 : t),
    function (s) {
      let c = Date.now(),
        l = r[a];
      ((o ||= c), (n[i] = s), (r[i] = c));
      let u = a,
        d = 0;
      for (; u !== i;) ((d += n[u++]), (u %= e));
      if (((i = (i + 1) % e), i === a && (a = (a + 1) % e), c - o < t)) return;
      let f = l && c - l;
      return f ? Math.round((d * 1e3) / f) : void 0;
    }
  );
}
function Tr(e, t) {
  let n = 0,
    r = 1e3 / t,
    i,
    a,
    o = (t, r = Date.now()) => {
      ((n = r), (i = null), (a &&= (clearTimeout(a), null)), e(...t));
    };
  return [
    (...e) => {
      let t = Date.now(),
        s = t - n;
      s >= r
        ? o(e, t)
        : ((i = e),
          (a ||= setTimeout(() => {
            ((a = null), o(i));
          }, r - s)));
    },
    () => i && o(i),
    (...e) => o(e),
  ];
}
var Er = (e, t, n = 3) => {
    let r = 0,
      i = wr(50, 250);
    return Tr((n) => {
      if (!n || !G.isNumber(n.loaded)) return;
      let a = n.loaded,
        o = n.lengthComputable ? n.total : void 0,
        s = Math.max(0, o == null ? a : Math.min(a, o)),
        c = Math.max(0, s - r),
        l = i(c);
      ((r = Math.max(r, s)),
        e({
          loaded: s,
          total: o,
          progress: o ? s / o : void 0,
          bytes: c,
          rate: l || void 0,
          estimated: l && o ? (o - s) / l : void 0,
          event: n,
          lengthComputable: o != null,
          [t ? `download` : `upload`]: !0,
        }));
    }, n);
  },
  Dr = (e, t) => {
    let n = e != null;
    return [(r) => t[0]({ lengthComputable: n, total: e, loaded: r }), t[1]];
  },
  Or =
    (e, t = G.asap) =>
    (...n) =>
      t(() => e(...n)),
  kr = J.hasStandardBrowserEnv
    ? ((e) => (t) => (
        (t = new URL(t, document.baseURI || J.origin)),
        e.protocol === t.protocol && e.host === t.host && e.port === t.port
      ))(new URL(J.origin))
    : () => !0;
function Ar(e) {
  return typeof e == `string` && /^([a-z][a-z\d+\-.]*:)?\/\//i.test(e);
}
function jr(e, t) {
  if (!t) return e;
  let n = e.length;
  for (; n > 0 && e.charCodeAt(n - 1) === 47;) n--;
  return n === 0
    ? `/` + t.replace(/^[/\\\t\n\r]+/, ``)
    : e.slice(0, n) + `/` + t.replace(/^\/+/, ``);
}
var Mr = /^https?:(?!\/\/)/i;
function Nr(e) {
  return e && e.replace(/(^|&)([^=&]*=)?[^&]+/g, (e, t, n = ``) => `${t}${n}${Cn}`);
}
function Pr(e) {
  let t = e.replace(/^(https?:\/{0,2})[^/?#]*@/i, `$1${Cn}@`),
    n = t.indexOf(`#`),
    r = (n === -1 ? t : t.slice(0, n)).replace(/([?&][^=&#]*=)[^&#]*/g, `$1${Cn}`);
  return n === -1 ? r : `${r}#${Nr(t.slice(n + 1))}`;
}
function Fr(e, t) {
  if (typeof e == `string`) {
    let n = br(e);
    if (Mr.test(n))
      throw new q(
        `Invalid URL ${JSON.stringify(Pr(n))}: missing "//" after protocol`,
        q.ERR_INVALID_URL,
        t,
      );
  }
}
function Ir(e, t, n, r) {
  Fr(t, r);
  let i = !Ar(t);
  return e && (i || n === !1) ? (Fr(e, r), jr(e, t)) : t;
}
function Lr(e) {
  let t = [{ value: e }],
    n = new WeakSet(),
    r = new WeakSet();
  for (; t.length;) {
    let { value: e, done: i } = t.pop();
    if (!G.isPlainObject(e) && !G.isArray(e)) continue;
    if (i) {
      n.delete(e);
      continue;
    }
    if (n.has(e)) throw new q(`Circular reference detected in params`, q.ERR_BAD_OPTION_VALUE);
    if (r.has(e)) continue;
    (r.add(e), n.add(e), t.push({ value: e, done: !0 }));
    let a = Object.keys(e);
    (Object.getOwnPropertySymbols &&
      Object.getOwnPropertyDescriptor &&
      Object.getOwnPropertySymbols(e).forEach((t) => {
        let n = Object.getOwnPropertyDescriptor(e, t);
        n && n.enumerable && a.push(t);
      }),
      a.forEach((n) => {
        if (n === `__proto__` || n === `constructor` || n === `prototype`) {
          let r = Object.getOwnPropertyDescriptor(e, n);
          r && G.hasOwnProp(r, `value`) && t.push({ value: r.value });
        } else t.push({ value: e[n] });
      }));
  }
}
var Rr = (e) => (e instanceof K ? { ...e } : e),
  zr = (e) =>
    Object.getOwnPropertySymbols && Object.getOwnPropertyDescriptor
      ? Object.keys(e).concat(
          Object.getOwnPropertySymbols(e).filter((t) => {
            let n = Object.getOwnPropertyDescriptor(e, t);
            return n && n.enumerable;
          }),
        )
      : Object.keys(e);
function Br(e, t) {
  let n = [],
    r = new WeakMap(),
    i = {};
  function a(e, t) {
    if (!G.isPlainObject(t)) return G.isArray(t) ? t.slice() : t;
    let a = G.isPlainObject(e) ? e : i,
      o = r.get(t);
    if ((o || ((o = new WeakMap()), r.set(t, o)), o.has(a))) return o.get(a);
    let s = {};
    return (o.set(a, s), n.push({ base: a, source: t, result: s }), s);
  }
  let o = G.isUndefined(t) ? a(void 0, e) : a(e, t);
  for (; n.length;) {
    let { base: e, source: t, result: r } = n.pop(),
      i = new Set(zr(e)),
      o = new Set(zr(t));
    new Set([...i, ...o]).forEach((n) => {
      if (n === `__proto__` || n === `constructor` || n === `prototype`) return;
      let s = o.has(n),
        c = s ? t[n] : void 0,
        l = (!s || G.isPlainObject(c)) && i.has(n) ? e[n] : void 0;
      r[n] = s ? a(l, c) : a(void 0, l);
    });
  }
  return (Lr(o), o);
}
function Y(e, t, n, r) {
  return G.isPlainObject(e) && G.isPlainObject(t)
    ? G.merge.call({ caseless: r }, e, t)
    : G.isPlainObject(t)
      ? G.merge({}, t)
      : G.isArray(t)
        ? t.slice()
        : t;
}
function Vr(e, t, n, r) {
  if (!G.isUndefined(t)) return Y(e, t, n, r);
  if (!G.isUndefined(e)) return Y(void 0, e, n, r);
}
function Hr(e, t) {
  if (!G.isUndefined(t)) return Y(void 0, t);
}
function X(e, t) {
  if (!G.isUndefined(t)) return Y(void 0, t);
  if (!G.isUndefined(e)) return Y(void 0, e);
}
function Ur(e, t, n) {
  let r = G.hasOwnProp(t, `transitional`) ? t.transitional : void 0;
  if (!G.isUndefined(r)) {
    if (G.isPlainObject(r)) {
      if (G.hasOwnProp(r, n)) return r[n];
    } else return;
  }
  let i = G.hasOwnProp(e, `transitional`) ? e.transitional : void 0;
  if (G.isPlainObject(i) && G.hasOwnProp(i, n)) return i[n];
}
function Wr(e, t, n, r, i) {
  if (G.hasOwnProp(i, n)) return Y(e, t);
  if (G.hasOwnProp(r, n)) return Y(void 0, e);
}
function Gr(e, t, n) {
  return Vr(Rr(e), Rr(t), n, !0);
}
var Kr = Object.freeze({
    __proto__: null,
    value: Object.prototype.hasOwnProperty,
    enumerable: !1,
    writable: !0,
    configurable: !0,
  }),
  qr = {
    url: Hr,
    method: Hr,
    data: Hr,
    baseURL: X,
    transformRequest: X,
    transformResponse: X,
    params: Br,
    paramsSerializer: X,
    timeout: X,
    timeoutErrorMessage: X,
    withCredentials: X,
    withXSRFToken: X,
    adapter: X,
    responseType: X,
    xsrfCookieName: X,
    xsrfHeaderName: X,
    onUploadProgress: X,
    onDownloadProgress: X,
    decompress: X,
    maxContentLength: X,
    maxBodyLength: X,
    beforeRedirect: X,
    transport: X,
    httpAgent: X,
    httpsAgent: X,
    cancelToken: X,
    socketPath: X,
    allowedSocketPaths: X,
    responseEncoding: X,
    validateStatus: Wr,
    headers: Gr,
  };
function Z(e, t) {
  ((e ||= {}), (t ||= {}));
  let n = Object.create(null);
  Object.defineProperty(n, 'hasOwnProperty', Kr);
  let r = zr({ ...e, ...t });
  for (let i = 0, a = r.length; i < a; i++) {
    let a = r[i];
    if (a === `__proto__` || a === `constructor` || a === `prototype`) continue;
    let o = G.hasOwnProp(qr, a) ? qr[a] : Vr,
      s = G.hasOwnProp(e, a) ? e[a] : void 0,
      c = G.hasOwnProp(t, a) ? t[a] : void 0,
      l = o === Wr ? o(s, c, a, e, t) : o(s, c, a);
    (G.isUndefined(l) && o !== Wr) || (n[a] = l);
  }
  return (
    G.hasOwnProp(t, `validateStatus`) &&
      G.isUndefined(t.validateStatus) &&
      Ur(e, t, `validateStatusUndefinedResolves`) === !1 &&
      (G.hasOwnProp(e, `validateStatus`)
        ? (n.validateStatus = Y(void 0, e.validateStatus))
        : delete n.validateStatus),
    n
  );
}
var Jr = [`content-type`, `content-length`];
function Yr(e, t, n) {
  n === `content-only`
    ? Object.entries(t || {}).forEach(([t, n]) => {
        Jr.includes(t.toLowerCase()) && e.set(t, n);
      })
    : e.set(t);
}
var Xr = (e) =>
    encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi, (e, t) =>
      String.fromCharCode(parseInt(t, 16)),
    ),
  Zr = (e) => Cr.read(e);
function Qr(e, t = Zr) {
  let n = Z({}, e),
    r = (e) => (G.hasOwnProp(n, e) ? n[e] : void 0),
    i = r(`data`),
    a = r(`withXSRFToken`),
    o = r(`xsrfHeaderName`),
    s = r(`xsrfCookieName`),
    c = r(`headers`),
    l = r(`auth`),
    u = r(`baseURL`),
    d = r(`allowAbsoluteUrls`),
    f = r(`url`);
  if (
    ((n.headers = c = K.from(c)),
    (n.url = Hn(Ir(u, f, d, n), r(`params`), r(`paramsSerializer`))),
    l)
  ) {
    let t = G.getSafeProp(l, `username`) || ``,
      n = G.getSafeProp(l, `password`) || ``,
      i = r(`transitional`),
      a = i && G.hasOwnProp(i, `encodeBasicAuthUsername`) && i.encodeBasicAuthUsername === !0;
    try {
      c.set(`Authorization`, `Basic ` + btoa((a ? Xr(t) : t) + `:` + (n ? Xr(n) : ``)));
    } catch (t) {
      throw q.from(t, q.ERR_BAD_OPTION_VALUE, e);
    }
  }
  if (G.isFormData(i)) {
    let e = G.getSafeProp(i, `getHeaders`);
    J.hasStandardBrowserEnv || J.hasStandardBrowserWebWorkerEnv || G.isReactNative(i)
      ? c.setContentType(void 0)
      : G.isFunction(e) && Yr(c, e.call(i), r(`formDataHeaderPolicy`));
  }
  if (
    J.hasStandardBrowserEnv &&
    (G.isFunction(a) && (a = a(n)), a === !0 || (a == null && kr(n.url)))
  ) {
    let e = o && s && t(s);
    e && c.set(o, e);
  }
  return n;
}
var $r =
    typeof XMLHttpRequest < `u` &&
    function (e) {
      return new Promise(function (t, n) {
        let r;
        try {
          let e = J.hasStandardBrowserEnv && typeof window < `u` && window.cookieStore;
          r = e && G.isFunction(e.get);
        } catch {}
        let i,
          a = Qr(e, r ? (e) => ((i = e), null) : void 0),
          o = a.data,
          s = K.from(a.headers).normalize(),
          { responseType: c, onUploadProgress: l, onDownloadProgress: u } = a,
          d,
          f,
          p,
          m,
          h,
          g,
          _;
        function v() {
          clearTimeout(f);
          try {
            h && h();
          } catch (e) {
            setTimeout(() => {
              throw e;
            });
          }
          try {
            g && g();
          } catch (e) {
            setTimeout(() => {
              throw e;
            });
          }
          (y &&
            (m && y.removeEventListener(`progress`, m),
            y.upload &&
              (p && y.upload.removeEventListener(`progress`, p),
              h && y.upload.removeEventListener(`loadend`, h))),
            a.cancelToken && a.cancelToken.unsubscribe(d),
            a.signal && a.signal.removeEventListener(`abort`, d));
        }
        let y = new XMLHttpRequest();
        (y.open(a.method.toUpperCase(), a.url, !0), (y.timeout = a.timeout));
        function b(r) {
          if (!y) return;
          if (
            y.status === 0 &&
            (xr(br(a.url)) || xr(J.origin)) !== `file` &&
            !(y.responseURL && y.responseURL.startsWith(`file:`))
          ) {
            (n(new q(`Request aborted`, q.ECONNABORTED, e, y)), v(), (y = null));
            return;
          }
          try {
            r ? _ && _(r) : g && g();
          } catch (e) {
            setTimeout(() => {
              throw e;
            });
          }
          if (!y) return;
          let i = K.from(`getAllResponseHeaders` in y && y.getAllResponseHeaders());
          (vr(
            function (e) {
              (t(e), v());
            },
            function (e) {
              (n(e), v());
            },
            {
              data: !c || c === `text` || c === `json` ? y.responseText : y.response,
              status: y.status,
              statusText: y.statusText,
              headers: i,
              config: e,
              request: y,
            },
          ),
            (y = null));
        }
        if (
          (`onloadend` in y
            ? (y.onloadend = b)
            : (y.onreadystatechange = function () {
                y &&
                  y.readyState === 4 &&
                  (y.status !== 0 || (y.responseURL && y.responseURL.startsWith(`file:`))) &&
                  setTimeout(b);
              }),
          (y.onabort = function () {
            y &&= (n(new q(`Request aborted`, q.ECONNABORTED, e, y)), v(), null);
          }),
          (y.onerror = function (t) {
            let r = new q(t && t.message ? t.message : `Network Error`, q.ERR_NETWORK, e, y);
            ((r.event = t || null), n(r), v(), (y = null));
          }),
          (y.ontimeout = function () {
            if (!y) return;
            let t = a.timeout ? `timeout of ` + a.timeout + `ms exceeded` : `timeout exceeded`,
              r = a.transitional || Yn;
            (a.timeoutErrorMessage && (t = a.timeoutErrorMessage),
              n(new q(t, r.clarifyTimeoutError ? q.ETIMEDOUT : q.ECONNABORTED, e, y)),
              v(),
              (y = null));
          }),
          o === void 0 && s.setContentType(null),
          G.isUndefined(a.withCredentials) || (y.withCredentials = !!a.withCredentials),
          c && c !== `json` && (y.responseType = a.responseType),
          u && (([m, g, _] = Er(u, !0)), y.addEventListener(`progress`, m)),
          l &&
            y.upload &&
            (([p, h] = Er(l)),
            y.upload.addEventListener(`progress`, p),
            y.upload.addEventListener(`loadend`, h)),
          a.cancelToken || a.signal)
        ) {
          if (
            ((d = (t) => {
              if (!y) return;
              n(!t || t.type ? new _r(null, e, y) : t);
              let r = y;
              (v(), (y = null), r.abort());
            }),
            a.cancelToken && a.cancelToken.subscribe(d),
            !y)
          )
            return;
          a.signal && (a.signal.aborted ? d() : a.signal.addEventListener(`abort`, d));
        }
        if (!y) return;
        let x = xr(a.url);
        if (x && !J.protocols.includes(x)) {
          (n(new q(`Unsupported protocol ` + x + `:`, q.ERR_BAD_REQUEST, e)), v());
          return;
        }
        let S = () => {
          y &&
            (`setRequestHeader` in y &&
              G.forEach(cn(s), function (e, t) {
                y.setRequestHeader(t, e);
              }),
            y.send(o || null));
        };
        if (i) {
          let t =
              typeof performance < `u` && G.isFunction(performance.now)
                ? () => performance.now()
                : Date.now,
            r = y.timeout > 0 ? t() + Number(y.timeout) : void 0,
            o = () => {
              if (!y) return;
              let e = y;
              (e.ontimeout(), e.abort());
            };
          if (r !== void 0) {
            let e = () => {
              let n = r - t();
              n > 0 ? (f = setTimeout(e, Math.min(n, 0x7fffffff))) : o();
            };
            e();
          }
          Cr.readAsync(i)
            .then((e) => {
              if (y) {
                if (r !== void 0 && t() >= r) o();
                else {
                  if (e) {
                    let t = G.hasOwnProp(a, `xsrfHeaderName`) && a.xsrfHeaderName;
                    s.set(t, e);
                  }
                  S();
                }
              }
            })
            .catch((t) => {
              y &&= (n(q.from(t, null, e, y)), v(), null);
            });
        } else S();
      });
    },
  ei = (e, t) => {
    if (((e = e ? e.filter(Boolean) : []), !t && !e.length)) return;
    let n = new AbortController(),
      r = !1,
      i = function (e) {
        if (!r) {
          ((r = !0), o());
          let t = e instanceof Error ? e : this.reason;
          n.abort(t instanceof q ? t : new _r(t instanceof Error ? t.message : t));
        }
      },
      a =
        t &&
        setTimeout(() => {
          ((a = null), i(new q(`timeout of ${t}ms exceeded`, q.ETIMEDOUT)));
        }, t),
      o = () => {
        e &&=
          (a && clearTimeout(a),
          (a = null),
          e.forEach((e) => {
            let t = G.getSafeProp(e, `unsubscribe`);
            G.isFunction(t) ? t.call(e, i) : e.removeEventListener(`abort`, i);
          }),
          null);
      };
    e.forEach((e) => {
      r || (e.aborted ? i.call(e) : e.addEventListener(`abort`, i, { once: !0 }));
    });
    let { signal: s } = n;
    return ((s.unsubscribe = () => G.asap(o)), s);
  },
  ti = function* (e, t) {
    let n = e.byteLength;
    if (!t || n < t) {
      yield e;
      return;
    }
    let r = 0,
      i;
    for (; r < n;) ((i = r + t), yield e.slice(r, i), (r = i));
  },
  ni = async function* (e, t) {
    for await (let n of ri(e)) yield* ti(n, t);
  },
  ri = async function* (e) {
    if (e[Symbol.asyncIterator]) {
      yield* e;
      return;
    }
    let t = e.getReader();
    try {
      for (;;) {
        let { done: e, value: n } = await t.read();
        if (e) break;
        yield n;
      }
    } finally {
      await t.cancel();
    }
  },
  ii = (e, t, n, r) => {
    let i = ni(e, t),
      a = 0,
      o,
      s = (e) => {
        o || ((o = !0), r && r(e));
      };
    return new ReadableStream(
      {
        async pull(e) {
          try {
            let { done: t, value: r } = await i.next();
            if (t) {
              (s(), e.close());
              return;
            }
            let o = r.byteLength;
            (n && n((a += o)), e.enqueue(new Uint8Array(r)));
          } catch (e) {
            throw (i.return().catch(() => {}), s(e), e);
          }
        },
        cancel(e) {
          return (s(e), i.return());
        },
      },
      { highWaterMark: 2 },
    );
  },
  ai = `\r
`,
  oi = (e) => String(e).replace(/\r\n|\r|\n/g, ai),
  si = (e) =>
    String(e).replace(/[\r\n"]/g, (e) =>
      e === `\r`
        ? `%0D`
        : e ===
            `
`
          ? `%0A`
          : `%22`,
    ),
  ci = (e, t) => {
    let n = 0;
    for (let r = 0; r < e.length; r++) {
      let i = e.charCodeAt(r);
      t && (i === 13 || i === 10)
        ? (i === 13 && e.charCodeAt(r + 1) === 10 && r++, (n += 2))
        : i < 128
          ? n++
          : i < 2048
            ? (n += 2)
            : i >= 55296 &&
                i <= 56319 &&
                e.charCodeAt(r + 1) >= 56320 &&
                e.charCodeAt(r + 1) <= 57343
              ? ((n += 4), r++)
              : (n += 3);
    }
    return n;
  },
  li = class extends TypeError {
    constructor(e, t) {
      (super(e), (this.name = `FormDataError`), (this.reason = t));
    }
  };
function ui(e, t, n, r, i) {
  if (!G.isFunction(t)) throw new li(`Blob is not supported`, `blob`);
  if (!G.isString(i) || !/^[A-Za-z0-9'()+_,./:=? -]{1,70}$/.test(i) || / $/.test(i))
    throw new li(`Invalid multipart boundary`, `boundary`);
  let a =
      `--` +
      i +
      `--\r
`,
    o = a.length,
    s = [],
    c = (e) => {
      if (o + e > n) throw r();
    };
  c(0);
  for (let [t, n] of e) {
    let e = G.isString(n),
      r = e ? ci(n, !0) : n.size;
    if (!Number.isFinite(r) || r < 0) throw new li(`Unsupported FormData part size`, `part`);
    c(r + ci(t, !0) + (!e && n.name ? ci(n.name, !1) : 0) + (!e && n.type ? ci(n.type, !1) : 0));
    let a =
      `--` +
      i +
      `\r
Content-Disposition: form-data; name="` +
      si(oi(t)) +
      `"`;
    (e ||
      (a +=
        `; filename="` +
        si(G.isString(n.name) ? n.name : `blob`) +
        `"\r
Content-Type: ` +
        String(n.type || `application/octet-stream`).replace(/[\r\n]/g, ``)),
      (a += `\r
\r
`));
    let l = ci(a, !1) + r + 2;
    (c(l), (o += l), s.push({ header: a, value: n, isString: e }));
  }
  let l = [];
  for (let e of s) l.push(e.header, e.isString ? oi(e.value) : e.value, ai);
  return (l.push(a), new t(l, { type: `multipart/form-data; boundary=` + i }));
}
function di(e, t, n, r, i) {
  if (!G.isFunction(t)) throw new q(`Blob is not supported`, q.ERR_NOT_SUPPORT);
  if (i === void 0) {
    if (G.isFunction(J.generateString)) i = `axios-` + J.generateString(36, `0123456789abcdef`);
    else {
      let e = G.global.crypto;
      if (!e || !G.isFunction(e.getRandomValues))
        throw new q(`Random byte generation is not supported`, q.ERR_NOT_SUPPORT);
      let t = new Uint8Array(18);
      (e.getRandomValues(t),
        (i = `axios-` + Array.from(t, (e) => (`0` + e.toString(16)).slice(-2)).join(``)));
    }
  }
  try {
    return ui(e, t, n, r, i);
  } catch (e) {
    if (e instanceof li) {
      let t = e.reason === `boundary` ? q.ERR_BAD_OPTION_VALUE : q.ERR_BAD_REQUEST;
      throw new q(e.message, t);
    }
    throw e;
  }
}
var fi = (e) => (e >= 48 && e <= 57) || (e >= 65 && e <= 70) || (e >= 97 && e <= 102),
  pi = (e, t, n) => t + 2 < n && fi(e.charCodeAt(t + 1)) && fi(e.charCodeAt(t + 2)),
  mi = (e) => (e <= 57 ? e - 48 : (e & 223) - 55),
  hi = (e) =>
    (e >= 65 && e <= 90) ||
    (e >= 97 && e <= 122) ||
    (e >= 48 && e <= 57) ||
    e === 43 ||
    e === 47 ||
    e === 45 ||
    e === 95,
  gi = (e) => e === 9 || e === 10 || e === 12 || e === 13 || e === 32,
  _i = (e) => {
    let t = Math.floor(e / 4),
      n = e % 4;
    return t * 3 + (n === 2 ? 1 : n === 3 ? 2 : 0);
  },
  vi = (e) => {
    let t = e.length,
      n = 0;
    return (
      t > 0 && e.charCodeAt(t - 1) === 61 && (n++, t > 1 && e.charCodeAt(t - 2) === 61 && n++),
      Math.floor(((t - n) * 3) / 4)
    );
  },
  yi = (e) => {
    let t = e.length,
      n = 0,
      r = 0,
      i = !1;
    for (let a = 0; a < t; a++) {
      let o = e.charCodeAt(a);
      (o === 37 &&
        pi(e, a, t) &&
        ((o = mi(e.charCodeAt(a + 1)) * 16 + mi(e.charCodeAt(a + 2))), (a += 2)),
        gi(o) || (o === 61 ? r++ : !hi(o) || r > 0 ? (i = !0) : n++));
    }
    return i || r > 2 || (r > 0 && (n + r) % 4 != 0) || n % 4 == 1 ? vi(e) : _i(n);
  },
  bi = (e, t, n) => {
    if (!e || typeof e != `string` || !/^data:/i.test(e)) return 0;
    let r = e.indexOf(`,`);
    if (r < 0) return 0;
    let i = e.slice(5, r),
      a = e.slice(r + 1);
    if (n.test(i)) return t(a);
    let o = 0;
    for (let e = 0, t = a.length; e < t; e++) {
      let n = a.charCodeAt(e);
      if (n === 37 && pi(a, e, t)) ((o += 1), (e += 2));
      else if (n < 128) o += 1;
      else if (n < 2048) o += 2;
      else if (n >= 55296 && n <= 56319 && e + 1 < t) {
        let t = a.charCodeAt(e + 1);
        t >= 56320 && t <= 57343 ? ((o += 4), e++) : (o += 3);
      } else o += 3;
    }
    return o;
  };
function xi(e) {
  let t = typeof e == `string` ? e.indexOf(`#`) : -1;
  return bi(t === -1 ? e : e.slice(0, t), yi, /; *base64[\t\n\f\r ]*$/i);
}
var Si = `1.22.0`,
  Ci = 65536,
  wi = {
    cache: `default`,
    redirect: `follow`,
    referrer: `about:client`,
    referrerPolicy: ``,
    mode: `cors`,
    integrity: ``,
    keepalive: !1,
    priority: `auto`,
    window: null,
  },
  { isFunction: Ti } = G,
  Ei = (e) =>
    encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi, (e, t) =>
      String.fromCharCode(parseInt(t, 16)),
    ),
  Di = (e) => {
    if (!G.isString(e)) return e;
    try {
      return decodeURIComponent(e);
    } catch {
      return e;
    }
  },
  Oi = (e, ...t) => {
    try {
      return !!e(...t);
    } catch {
      return !1;
    }
  },
  ki = (e) => {
    try {
      if (e !== null && (typeof e == `object` || typeof e == `function`)) {
        let t = e.then;
        Ti(t) && t.call(e, void 0, G.noop);
      }
    } catch {}
  },
  Ai = (e) => {
    if (e != null)
      try {
        let t = e.cancel;
        Ti(t) && ki(t.call(e));
      } catch {}
  },
  ji = (e) => {
    let t = e.indexOf(`://`),
      n = e;
    return (t !== -1 && (n = n.slice(t + 3)), n.includes(`@`) || n.includes(`:`));
  },
  Mi = (e) => {
    let t = G.global !== void 0 && G.global !== null ? G.global : globalThis,
      { ReadableStream: n, TextEncoder: r } = t;
    e = G.merge.call(
      { skipUndefined: !0 },
      { Request: t.Request, Response: t.Response, Blob: t.Blob },
      e,
    );
    let i = G.hasOwnProp(e, `fetch`) ? e.fetch : void 0,
      { Request: a, Response: o, Blob: s } = e,
      c = i ? Ti(i) : typeof fetch == `function`,
      l = Ti(a),
      u = Ti(o);
    if (!c) return !1;
    let d = c && Ti(n),
      f =
        c &&
        (typeof r == `function`
          ? (
              (e) => (t) =>
                e.encode(t)
            )(new r())
          : async (e) => new Uint8Array(await new a(e).arrayBuffer())),
      p =
        l &&
        d &&
        Oi(() => {
          let e = !1,
            t = new a(J.origin, {
              body: new n(),
              method: `POST`,
              get duplex() {
                return ((e = !0), `half`);
              },
            }),
            r = t.headers.has(`Content-Type`);
          return (t.body != null && ki(t.body.cancel()), e && !r);
        }),
      m =
        u &&
        d &&
        Oi(() => {
          let e = new o(``).body;
          try {
            return G.isReadableStream(e);
          } finally {
            Ai(e);
          }
        }),
      h = Object.assign(Object.create(null), wi);
    l &&
      !Oi(() => new a(J.origin, h)) &&
      (delete h.cache, Oi(() => new a(J.origin, h)) || (h.cache = wi.cache));
    let g = { stream: m && ((e) => e.body) };
    c &&
      [`text`, `arrayBuffer`, `blob`, `formData`, `stream`].forEach((e) => {
        !g[e] &&
          (g[e] = (t, n) => {
            let r = t && t[e];
            if (r) return r.call(t);
            throw new q(`Response type '${e}' is not supported`, q.ERR_NOT_SUPPORT, n);
          });
      });
    let _ = async (e) => {
        if (e == null) return 0;
        if (G.isBlob(e)) return e.size;
        if (G.isArrayBufferView(e) || G.isArrayBuffer(e)) return e.byteLength;
        if ((G.isURLSearchParams(e) && (e += ``), G.isString(e))) return (await f(e)).byteLength;
      },
      v = async (e, t) => G.toFiniteNumber(e.getContentLength()) ?? _(t);
    return async (e) => {
      let {
          url: t,
          method: n,
          data: c,
          signal: u,
          cancelToken: f,
          timeout: y,
          onDownloadProgress: b,
          onUploadProgress: x,
          responseType: S,
          headers: C,
          withCredentials: w = `same-origin`,
          fetchOptions: ee,
          maxContentLength: T,
          maxBodyLength: E,
          maxRedirects: te,
        } = Qr(e),
        D = G.isNumber(T) && T > -1,
        O = G.isNumber(E) && E > -1,
        ne = (t) => (G.hasOwnProp(e, t) ? e[t] : void 0),
        re = i || fetch;
      S = S ? (S + ``).toLowerCase() : `text`;
      let k = ei([u, f && f.toAbortSignal()], y),
        A = null,
        j =
          k &&
          k.unsubscribe &&
          (() => {
            k.unsubscribe();
          }),
        ie,
        M = null,
        ae = null,
        oe = () => new q(`Request body larger than maxBodyLength limit`, q.ERR_BAD_REQUEST, e, A);
      try {
        let i,
          u = ne(`auth`);
        u &&
          (i = {
            username: G.getSafeProp(u, `username`) || ``,
            password: G.getSafeProp(u, `password`) || ``,
          });
        let f;
        if (
          (ji(t) &&
            ((f = new URL(t, J.origin)),
            !i &&
              (f.username || f.password) &&
              (i = { username: Di(f.username), password: Di(f.password) }),
            (f.username || f.password) && ((f.username = ``), (f.password = ``), (t = f.href))),
          i &&
            (C.delete(`authorization`),
            C.set(
              `Authorization`,
              `Basic ` + btoa(Ei((i.username || ``) + `:` + (i.password || ``))),
            )),
          D && f && f.protocol === `data:` && xi(f.href) > T)
        )
          throw new q(`maxContentLength size of ` + T + ` exceeded`, q.ERR_BAD_RESPONSE, e, A);
        let y = G.isSpecCompliantForm(c) && K.from(ne(`headers`)).getContentType(),
          N;
        if (G.isString(y) && /^multipart\/form-data(?:\s*;|$)/i.test(y.trim())) {
          let e = K.parseParameters(y);
          G.hasOwnProp(e, `boundary`) && (N = e.boundary);
        }
        if (
          (G.isSpecCompliantForm(c) &&
            n !== `get` &&
            n !== `head` &&
            (O || (x && p) || N !== void 0) &&
            ((c = di(c, s, O ? E : 1 / 0, oe, N)),
            C.setContentType(N === void 0 ? c.type : y),
            (ie = c.size)),
          O && n !== `get` && n !== `head`)
        ) {
          let e = await _(c);
          if (typeof e == `number` && isFinite(e) && ((ie = e), e > E)) throw oe();
        }
        let se = O && (G.isReadableStream(c) || G.isStream(c)),
          ce = (e, t, n) =>
            ii(
              e,
              Ci,
              (e) => {
                if (O && e > E) throw (M = oe());
                t && t(e);
              },
              n,
            );
        if (p && n !== `get` && n !== `head` && (x || se)) {
          if (((ie ??= await v(C, c)), ie !== 0 || se)) {
            let e = new a(t, { method: `POST`, body: c, duplex: `half` }),
              n;
            if (
              (G.isFormData(c) && (n = e.headers.get(`content-type`)) && C.setContentType(n),
              e.body)
            ) {
              let [t, n] = (x && Dr(ie, Er(Or(x)))) || [];
              c = ce(e.body, t, n);
            }
          }
        } else if (se && !l && d && n !== `get` && n !== `head`) c = ce(c);
        else if (se && l && !p && n !== `get` && n !== `head`)
          throw new q(
            `Stream request bodies are not supported by the current fetch implementation`,
            q.ERR_NOT_SUPPORT,
            e,
            A,
          );
        G.isString(w) || (w = w ? `include` : `omit`);
        let le = l && `credentials` in a.prototype;
        if (G.isFormData(c)) {
          let e = C.getContentType();
          e &&
            /^multipart\/form-data/i.test(e) &&
            !/boundary=/i.test(e) &&
            C.delete(`content-type`);
        }
        C.set(`User-Agent`, `axios/` + Si, !1);
        let P = ee == null ? ee : Object.assign(Object.create(null), ee);
        P &&
          (delete P.body,
          delete P.headers,
          delete P.method,
          delete P.signal,
          delete P.duplex,
          delete P.credentials);
        let F = Object.assign(Object.create(null), P, {
          signal: k,
          method: n.toUpperCase(),
          headers: cn(C.normalize()),
          body: c,
          duplex: `half`,
          credentials: le ? w : void 0,
        });
        (l &&
          (G.forEach(h, (e, t) => {
            F[t] === void 0 && (F[t] = e);
          }),
          F.signal === void 0 && (F.signal = null),
          F.body === void 0 && (F.body = null)),
          te === 0 && ((F.redirect = `manual`), P && (P.redirect = `manual`)),
          (A = l && new a(t, F)));
        let I = await (l ? re(A, P) : re(t, F)),
          ue = K.from(I.headers);
        if (D) {
          let t = G.toFiniteNumber(ue.getContentLength());
          if (t != null && t > T)
            throw new q(`maxContentLength size of ` + T + ` exceeded`, q.ERR_BAD_RESPONSE, e, A);
        }
        let de = m && (S === `stream` || S === `response`);
        if (m && I.body && (b || D || (de && j))) {
          let t = {};
          [`status`, `statusText`, `headers`].forEach((e) => {
            t[e] = I[e];
          });
          let n = G.toFiniteNumber(ue.getContentLength()),
            [r, i] = (b && Dr(n, Er(Or(b), !0))) || [],
            a = 0;
          I = new o(
            ii(
              I.body,
              Ci,
              (t) => {
                if (D && ((a = t), a > T))
                  throw (ae = new q(
                    `maxContentLength size of ` + T + ` exceeded`,
                    q.ERR_BAD_RESPONSE,
                    e,
                    A,
                  ));
                r && r(t);
              },
              () => {
                (i && i(), j && j());
              },
            ),
            t,
          );
        }
        S ||= `text`;
        let L = await g[G.findKey(g, S) || `text`](I, e);
        if (D && !m && !de) {
          let t;
          if (
            (L != null &&
              (typeof L.byteLength == `number`
                ? (t = L.byteLength)
                : typeof L.size == `number`
                  ? (t = L.size)
                  : typeof L == `string` &&
                    (t = typeof r == `function` ? new r().encode(L).byteLength : L.length)),
            typeof t == `number` && t > T)
          )
            throw new q(`maxContentLength size of ` + T + ` exceeded`, q.ERR_BAD_RESPONSE, e, A);
        }
        return (
          !de && j && j(),
          await new Promise((t, n) => {
            vr(t, n, {
              data: L,
              headers: K.from(I.headers),
              status: I.status,
              statusText: I.statusText,
              config: e,
              request: A,
            });
          })
        );
      } catch (t) {
        if ((j && j(), k && k.aborted && k.reason instanceof q)) {
          let n = k.reason;
          throw (
            (n.config = e),
            A && (n.request = A),
            t !== n &&
              Object.defineProperty(n, 'cause', {
                __proto__: null,
                value: t,
                writable: !0,
                enumerable: !1,
                configurable: !0,
              }),
            n
          );
        }
        if (M) throw (A && !M.request && (M.request = A), M);
        if (ae) throw ae;
        if (t instanceof q) throw (A && !t.request && (t.request = A), t);
        if (t && t.name === `TypeError` && /Load failed|fetch/i.test(t.message)) {
          let n = new q(`Network Error`, q.ERR_NETWORK, e, A, t && t.response);
          throw (
            Object.defineProperty(n, 'cause', {
              __proto__: null,
              value: t.cause || t,
              writable: !0,
              enumerable: !1,
              configurable: !0,
            }),
            n
          );
        }
        throw q.from(t, t && t.code, e, A, t && t.response);
      }
    };
  },
  Ni = new Map(),
  Pi = new WeakSet(),
  Fi = (e) => {
    let t = Mi(e);
    return (t && Pi.add(t), t);
  },
  Ii = (e) => Pi.has(e),
  Li = (e) => {
    let t = Object.create(null),
      n = e && G.hasOwnProp(e, `env`) && e.env;
    [`fetch`, `Request`, `Response`, `Blob`].forEach((e) => {
      n && G.hasOwnProp(n, e) && (t[e] = n[e]);
    });
    let { fetch: r, Request: i, Response: a, Blob: o } = t,
      s = [i, a, r, o],
      c = s.length,
      l,
      u,
      d = Ni;
    for (; c--;)
      ((l = s[c]), (u = d.get(l)), u === void 0 && d.set(l, (u = c ? new Map() : Fi(t))), (d = u));
    return u;
  };
Li();
var Ri = { http: null, xhr: $r, fetch: { get: Li } };
G.forEach(Ri, (e, t) => {
  if (e) {
    try {
      Object.defineProperty(e, 'name', { __proto__: null, value: t });
    } catch {}
    Object.defineProperty(e, 'adapterName', { __proto__: null, value: t });
  }
});
var zi = (e) => `- ${e}`,
  Bi = (e) => G.isFunction(e) || e === null || e === !1;
function Vi(e, t) {
  e = G.isArray(e) ? e : [e];
  let { length: n } = e,
    r,
    i,
    a = {};
  for (let o = 0; o < n; o++) {
    r = e[o];
    let n;
    if (((i = r), !Bi(r) && ((i = Ri[(n = String(r)).toLowerCase()]), i === void 0)))
      throw new q(`Unknown adapter '${n}'`);
    if (i && (G.isFunction(i) || (i = i.get(t)))) break;
    a[n || `#` + o] = i;
  }
  if (!i) {
    let e = Object.entries(a).map(
      ([e, t]) =>
        `adapter ${e} ` +
        (t === !1 ? `is not supported by the environment` : `is not available in the build`),
    );
    throw new q(
      `There is no suitable adapter to dispatch the request ` +
        (n
          ? e.length > 1
            ? `since :
` +
              e.map(zi).join(`
`)
            : ` ` + zi(e[0])
          : `as no adapter specified`),
      q.ERR_NOT_SUPPORT,
    );
  }
  return i;
}
function Hi(e) {
  return !!e && (e === Ri.xhr || e === Ri.http || Ii(e));
}
var Ui = { getAdapter: Vi, isBuiltinAdapter: Hi, adapters: Ri };
function Wi(e, t) {
  let n = G.getSafeProp(e, `url`);
  if (n != null || G.getSafeProp(e, `baseURL`)) return;
  let r = t(),
    i = Ui.adapters.http;
  if (!(i && r === i && G.getSafeProp(e, `socketPath`)) && Ui.isBuiltinAdapter(r))
    throw new q(
      `Invalid URL: url cannot be ${n === null ? `null` : `undefined`} when baseURL is not set`,
      q.ERR_INVALID_URL,
      e,
    );
}
function Gi(e) {
  if ((e.cancelToken && e.cancelToken.throwIfRequested(), e.signal && e.signal.aborted))
    throw new _r(null, e);
}
function Ki() {
  return typeof performance < `u` && G.isFunction(performance.now)
    ? () => performance.now()
    : Date.now;
}
function qi(e, t) {
  return Math.max(0, Math.round(e() - t));
}
function Ji(e) {
  let t = G.toSafeFlatObject(e);
  (Gi(t),
    (t.headers = K.from(G.getSafeProp(t, `headers`))),
    (t.data = hr.call(t, t.transformRequest)),
    [`post`, `put`, `patch`].indexOf(t.method) !== -1 &&
      t.headers.setContentType(`application/x-www-form-urlencoded`, !1));
  let n = Ui.getAdapter(t.adapter || mr.adapter, t);
  Wi(t, () => n);
  let r = Ki(),
    i = r();
  return n(t).then(
    function (e) {
      (Gi(t), (e.duration = qi(r, i)), (t.response = e));
      try {
        e.data = hr.call(t, t.transformResponse, e);
      } finally {
        delete t.response;
      }
      return ((e.headers = K.from(e.headers)), e);
    },
    function (e) {
      if (!gr(e) && (Gi(t), e && e.response)) {
        ((e.response.duration = qi(r, i)), (t.response = e.response));
        try {
          e.response.data = hr.call(t, t.transformResponse, e.response);
        } finally {
          delete t.response;
        }
        e.response.headers = K.from(e.response.headers);
      }
      return Promise.reject(e);
    },
  );
}
var Yi = {};
[`object`, `boolean`, `number`, `function`, `string`, `symbol`].forEach((e, t) => {
  Yi[e] = function (n) {
    return typeof n === e || `a` + (t < 1 ? `n ` : ` `) + e;
  };
});
var Xi = {};
((Yi.transitional = function (e, t, n) {
  function r(e, t) {
    return `[Axios v` + Si + `] Transitional option '` + e + `'` + t + (n ? `. ` + n : ``);
  }
  return (n, i, a) => {
    if (e === !1) throw new q(r(i, ` has been removed` + (t ? ` in ` + t : ``)), q.ERR_DEPRECATED);
    return (
      t &&
        !Xi[i] &&
        ((Xi[i] = !0),
        console.warn(
          r(i, ` has been deprecated since v` + t + ` and will be removed in the near future`),
        )),
      !e || e(n, i, a)
    );
  };
}),
  (Yi.spelling = function (e) {
    return (t, n) => (console.warn(`${n} is likely a misspelling of ${e}`), !0);
  }));
function Zi(e, t, n) {
  if (typeof e != `object` || !e) throw new q(`options must be an object`, q.ERR_BAD_OPTION_VALUE);
  let r = Object.keys(e),
    i = r.length;
  for (; i-- > 0;) {
    let a = r[i],
      o = Object.prototype.hasOwnProperty.call(t, a) ? t[a] : void 0;
    if (o) {
      let t = e[a],
        n = t === void 0 || o(t, a, e);
      if (n !== !0) throw new q(`option ` + a + ` must be ` + n, q.ERR_BAD_OPTION_VALUE);
    } else if (n !== !0) throw new q(`Unknown option ` + a, q.ERR_BAD_OPTION);
  }
}
var Qi = { assertOptions: Zi, validators: Yi },
  Q = Qi.validators,
  $i = (e) => {
    if (e == null || G.isPlainObject(e) || e instanceof K) return !0;
    try {
      return (
        G.isObject(e) &&
        G.getSafeProp(e, Symbol.toStringTag) === `AxiosHeaders` &&
        [
          `toJSON`,
          `set`,
          `get`,
          `has`,
          `delete`,
          `clear`,
          `normalize`,
          `concat`,
          `toString`,
          Symbol.iterator,
        ].every((t) => G.isFunction(G.getSafeProp(e, t)))
      );
    } catch {
      return !1;
    }
  },
  ea = class {
    constructor(e) {
      ((this.defaults = e || {}), (this.interceptors = { request: new Jn(), response: new Jn() }));
    }
    async request(e, t) {
      try {
        return await this._request(e, t);
      } catch (e) {
        if (e instanceof Error)
          try {
            let t = {};
            Error.captureStackTrace ? Error.captureStackTrace(t) : (t = Error());
            let n = t.stack,
              r = ``;
            if (typeof n == `string`) {
              let e = n.indexOf(`
`);
              r = e === -1 ? `` : n.slice(e + 1);
            }
            if (!e.stack) e.stack = r;
            else if (r) {
              let t = r.indexOf(`
`),
                n =
                  t === -1
                    ? -1
                    : r.indexOf(
                        `
`,
                        t + 1,
                      ),
                i = n === -1 ? r : r.slice(n + 1),
                a = String(e.stack),
                o = An(e, a),
                s = o === -1 ? a : a.slice(0, o),
                c = o === -1 ? `` : a.slice(o);
              s.endsWith(i) ||
                (e.stack =
                  s +
                  `
` +
                  r +
                  c);
            }
          } catch {}
        throw e;
      }
    }
    _request(e, t) {
      (typeof e == `string` ? ((t ||= {}), (t.url = e)) : (t = e || {}), (t = Z(this.defaults, t)));
      let { transitional: n, paramsSerializer: r, headers: i } = t;
      (n !== void 0 &&
        Qi.assertOptions(
          n,
          {
            silentJSONParsing: Q.transitional(Q.boolean),
            forcedJSONParsing: Q.transitional(Q.boolean),
            clarifyTimeoutError: Q.transitional(Q.boolean),
            legacyInterceptorReqResOrdering: Q.transitional(Q.boolean),
            advertiseZstdAcceptEncoding: Q.transitional(Q.boolean),
            validateStatusUndefinedResolves: Q.transitional(Q.boolean),
            encodeBasicAuthUsername: Q.transitional(Q.boolean),
          },
          !1,
        ),
        r != null &&
          (G.isFunction(r)
            ? (t.paramsSerializer = { serialize: r })
            : Qi.assertOptions(r, { encode: Q.function, serialize: Q.function }, !0)),
        t.allowAbsoluteUrls !== void 0 ||
          (G.hasOwnProp(this.defaults, `allowAbsoluteUrls`) &&
          this.defaults.allowAbsoluteUrls !== void 0
            ? (t.allowAbsoluteUrls = this.defaults.allowAbsoluteUrls)
            : (t.allowAbsoluteUrls = !0)),
        Qi.assertOptions(
          t,
          { baseUrl: Q.spelling(`baseURL`), withXsrfToken: Q.spelling(`withXSRFToken`) },
          !0,
        ),
        (t.method = (
          G.getSafeProp(t, `method`) ||
          G.getSafeProp(this.defaults, `method`) ||
          `get`
        ).toLowerCase()));
      let a = G.getSafeProp(i, `common`),
        o = G.getSafeProp(i, t.method),
        s = i && G.merge($i(a) ? a : void 0, $i(o) ? o : void 0);
      (i &&
        G.forEach(dr.concat(`common`), (e) => {
          $i(G.getSafeProp(i, e)) && delete i[e];
        }),
        (t.headers = K.concat(s, i)));
      let c = [],
        l = !0;
      this.interceptors.request.forEach(function (e) {
        if (typeof e.runWhen == `function` && e.runWhen(t) === !1) return;
        l &&= e.synchronous;
        let n = t.transitional || Yn;
        n && n.legacyInterceptorReqResOrdering
          ? c.unshift(e.fulfilled, e.rejected)
          : c.push(e.fulfilled, e.rejected);
      });
      let u = [];
      this.interceptors.response.forEach(function (e) {
        u.push(e.fulfilled, e.rejected);
      });
      let d,
        f = 0,
        p;
      if (!l) {
        let e = [Ji.bind(this), void 0];
        for (e.unshift(...c), e.push(...u), p = e.length, d = Promise.resolve(t); f < p;)
          d = d.then(e[f++], e[f++]);
        return d;
      }
      p = c.length;
      let m = t;
      for (; f < p;) {
        let e = c[f++],
          t = c[f++];
        try {
          m = e ? e(m) : m;
        } catch (e) {
          if (!t) {
            d = Promise.reject(e);
            break;
          }
          try {
            let n = t.call(this, e);
            G.isThenable(n) && (d = Promise.resolve(n).then(() => Ji.call(this, m)));
          } catch (e) {
            d = Promise.reject(e);
          }
          break;
        }
      }
      if (!d)
        try {
          d = Ji.call(this, m);
        } catch (e) {
          d = Promise.reject(e);
        }
      for (f = 0, p = u.length; f < p;) d = d.then(u[f++], u[f++]);
      return d;
    }
    getUri(e) {
      return (
        (e = Z(this.defaults, e)),
        Wi(e, () => Ui.getAdapter(e.adapter || mr.adapter, e)),
        Hn(Ir(e.baseURL, e.url, e.allowAbsoluteUrls, e), e.params, e.paramsSerializer)
      );
    }
  };
(G.forEach([`delete`, `get`, `head`, `options`], function (e) {
  ea.prototype[e] = async function (t, n) {
    return this.request(
      Z(n || {}, { method: e, url: t, data: n && G.hasOwnProp(n, `data`) ? n.data : void 0 }),
    );
  };
}),
  G.forEach([`post`, `put`, `patch`, `query`], function (e) {
    function t(t) {
      return async function (n, r, i) {
        return this.request(
          Z(i || {}, {
            method: e,
            headers: t ? { 'Content-Type': `multipart/form-data` } : {},
            url: n,
            data: r,
          }),
        );
      };
    }
    ((ea.prototype[e] = t()), e !== `query` && (ea.prototype[e + `Form`] = t(!0)));
  }));
var ta = class e {
    constructor(e) {
      if (typeof e != `function`) throw TypeError(`executor must be a function.`);
      let t;
      this.promise = new Promise(function (e) {
        t = e;
      });
      let n = this;
      (this.promise.then((e) => {
        if (!n._listeners) return;
        let t = n._listeners.length;
        for (; t-- > 0;) n._listeners[t](e);
        n._listeners = null;
      }),
        (this.promise.then = (e) => {
          let t,
            r = new Promise((e) => {
              (n.subscribe(e), (t = e));
            }).then(e);
          return (
            (r.cancel = function () {
              n.unsubscribe(t);
            }),
            r
          );
        }),
        e(function (e, r, i) {
          n.reason || ((n.reason = new _r(e, r, i)), t(n.reason));
        }));
    }
    throwIfRequested() {
      if (this.reason) throw this.reason;
    }
    subscribe(e) {
      this.reason
        ? e(this.reason)
        : this._listeners
          ? this._listeners.push(e)
          : (this._listeners = [e]);
    }
    unsubscribe(e) {
      if (!this._listeners) return;
      let t = this._listeners.indexOf(e);
      t !== -1 && this._listeners.splice(t, 1);
    }
    toAbortSignal() {
      let e = new AbortController(),
        t = (t) => {
          e.abort(t);
        };
      return (this.subscribe(t), (e.signal.unsubscribe = () => this.unsubscribe(t)), e.signal);
    }
    static source() {
      let t;
      return {
        token: new e(function (e) {
          t = e;
        }),
        cancel: t,
      };
    }
  },
  na = {
    Continue: 100,
    SwitchingProtocols: 101,
    Processing: 102,
    EarlyHints: 103,
    Ok: 200,
    Created: 201,
    Accepted: 202,
    NonAuthoritativeInformation: 203,
    NoContent: 204,
    ResetContent: 205,
    PartialContent: 206,
    MultiStatus: 207,
    AlreadyReported: 208,
    ImUsed: 226,
    MultipleChoices: 300,
    MovedPermanently: 301,
    Found: 302,
    SeeOther: 303,
    NotModified: 304,
    UseProxy: 305,
    Unused: 306,
    TemporaryRedirect: 307,
    PermanentRedirect: 308,
    BadRequest: 400,
    Unauthorized: 401,
    PaymentRequired: 402,
    Forbidden: 403,
    NotFound: 404,
    MethodNotAllowed: 405,
    NotAcceptable: 406,
    ProxyAuthenticationRequired: 407,
    RequestTimeout: 408,
    Conflict: 409,
    Gone: 410,
    LengthRequired: 411,
    PreconditionFailed: 412,
    PayloadTooLarge: 413,
    ContentTooLarge: 413,
    UriTooLong: 414,
    UnsupportedMediaType: 415,
    RangeNotSatisfiable: 416,
    ExpectationFailed: 417,
    ImATeapot: 418,
    MisdirectedRequest: 421,
    UnprocessableEntity: 422,
    UnprocessableContent: 422,
    Locked: 423,
    FailedDependency: 424,
    TooEarly: 425,
    UpgradeRequired: 426,
    PreconditionRequired: 428,
    TooManyRequests: 429,
    RequestHeaderFieldsTooLarge: 431,
    UnavailableForLegalReasons: 451,
    InternalServerError: 500,
    NotImplemented: 501,
    BadGateway: 502,
    ServiceUnavailable: 503,
    GatewayTimeout: 504,
    HttpVersionNotSupported: 505,
    VariantAlsoNegotiates: 506,
    InsufficientStorage: 507,
    LoopDetected: 508,
    NotExtended: 510,
    NetworkAuthenticationRequired: 511,
    WebServerReturnsAnUnknownError: 520,
    WebServerIsDown: 521,
    ConnectionTimedOut: 522,
    OriginIsUnreachable: 523,
    TimeoutOccurred: 524,
    SslHandshakeFailed: 525,
    InvalidSslCertificate: 526,
  };
Object.entries(na).forEach(([e, t]) => {
  na[t] === void 0 && (na[t] = e);
});
function ra(e) {
  let t = new ea(e),
    n = ze(ea.prototype.request, t);
  return (
    G.extend(n, ea.prototype, t, { allOwnKeys: !0 }),
    G.extend(n, t, null, { allOwnKeys: !0 }),
    (n.create = function (t) {
      return ra(Z(e, t));
    }),
    n
  );
}
var $ = ra(mr);
(($.Axios = ea),
  ($.CanceledError = _r),
  ($.CancelToken = ta),
  ($.isCancel = gr),
  ($.VERSION = Si),
  ($.toFormData = Ln),
  ($.AxiosError = q),
  ($.Cancel = $.CanceledError),
  ($.all = function (e) {
    return Promise.all(e);
  }),
  ($.spread = function (e) {
    return function (t) {
      return e.apply(null, t);
    };
  }),
  ($.isAxiosError = function (e) {
    return G.isObject(e) && e.isAxiosError === !0;
  }),
  ($.mergeConfig = Z),
  ($.AxiosHeaders = K),
  ($.formToJSON = (e) => ur(G.isHTMLForm(e) ? new FormData(e) : e)),
  ($.getAdapter = Ui.getAdapter),
  ($.HttpStatusCode = na),
  ($.default = $));
export {
  N as _,
  ge as a,
  u as b,
  x as c,
  ae as d,
  T as f,
  w as g,
  D as h,
  be as i,
  te as l,
  b as m,
  Re as n,
  he as o,
  ee as p,
  xe as r,
  me as s,
  $ as t,
  E as u,
  h as v,
  m as y,
};
