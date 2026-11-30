/**
 * dsh-jobs — Host Remote namespace `jobs` (Typert).
 *
 * Single RPC entry point shared by the DSH native Web UI (`client.js`) and
 * agent tools (`lib/tools.js`). Uses host-anchored `@deepseek-ai/dsh-typert-protocol`
 * resolution so the plugin never installs a duplicate `@deepseek-ai/*` copy.
 *
 * @module lib/remote.js
 */

async function resolveTypertRuntime() {
  const { createRequire } = await import('node:module')
  const { realpathSync } = await import('node:fs')
  const SPEC = '@deepseek-ai/dsh-typert-protocol'
  const candidates = []
  for (const a of [process.argv?.[1], process.argv?.[0]]) {
    if (typeof a !== 'string' || !a) continue
    candidates.push(a)
    try { candidates.push(realpathSync(a)) } catch { /* keep */ }
  }
  for (const anchor of candidates) {
    try {
      const req = createRequire(anchor)
      const mod = req(req.resolve(SPEC))
      const resolved = mod?.TypertRemoteService ? mod : mod?.default
      if (resolved?.TypertRemoteService && resolved?.Remote) return resolved
    } catch { /* try next */ }
  }
  try {
    const req = createRequire(import.meta.url)
    const mod = req(req.resolve(SPEC))
    const resolved = mod?.TypertRemoteService ? mod : mod?.default
    if (resolved?.TypertRemoteService && resolved?.Remote) return resolved
  } catch { /* not available outside dsh host */ }
  return null
}

function markRemoteMethod(prototype, method) {
  if (!prototype || !method) return
  const decorator = typert?.Remote?.(method)
  if (!decorator) return
  // The decorator schedules its marker through `addInitializer`; call it
  // immediately on a prototype-backed object so the marker lands on the
  // prototype descriptor the Gateway reads (source-mode discovery).
  decorator(undefined, {
    name: method,
    private: false,
    static: false,
    addInitializer(fn) { fn.call(Object.create(prototype)) },
  })
}

const typert = await resolveTypertRuntime()

export class JobsRemoteCore {
  constructor(engine) {
    this.engine = engine
  }

  async doctor() {
    return this.engine.run('doctor', {})
  }

  async profileStatus(req = {}) {
    return this.engine.run('profile-status', req)
  }

  async search(req = {}) {
    return this.engine.run('search', {
      city: this.engine.defaultCity,
      ...req,
    })
  }

  async detail(req = {}) {
    return this.engine.run('detail', req)
  }

  async login(req = {}) {
    return this.engine.run('login', req)
  }

  async openBrowser(req = {}) {
    return this.engine.run('open-browser', req)
  }

  async closeBrowser() {
    return this.engine.run('close-browser', {})
  }

  async applications(req = {}) {
    return this.engine.run('applications', {
      accountId: this.engine.defaultAccountId,
      ...req,
    })
  }

  async prepareApply(req = {}) {
    return this.engine.run('prepare-apply', {
      accountId: this.engine.defaultAccountId,
      ...req,
    })
  }

  async watchCheck(req = {}) {
    return this.engine.run('watch-check', {
      city: this.engine.defaultCity,
      ...req,
    })
  }

  async watchAck(req = {}) {
    return this.engine.run('watch-ack', req)
  }

  async feedbackCheck(req = {}) {
    return this.engine.run('feedback-check', {
      accountId: this.engine.defaultAccountId,
      ...req,
    })
  }

  async myProfile(req = {}) {
    return this.engine.run('my-profile', req)
  }
}

const REMOTE_METHODS = [
  'doctor',
  'profileStatus',
  'search',
  'detail',
  'login',
  'openBrowser',
  'closeBrowser',
  'applications',
  'prepareApply',
  'watchCheck',
  'watchAck',
  'feedbackCheck',
  'myProfile',
]

/**
 * Typert strict-claim contribution describing the `jobsearch` Remote namespace,
 * so the API Gateway and client-side remote access recognize every endpoint.
 * Mirrors dsh-qiye's `companyTypertContribution`; without it the namespace
 * exists but the wire refuses invocations.
 *
 * NOTE: the namespace must NOT be `jobs` — DSH itself registers a Cordis
 * Service named `jobs` (the abstract background job registry), so a Typert
 * Remote bound to that key fails to mount and the Gateway rejects the
 * endpoint. `jobsearch` is free.
 */
export function jobsTypertContribution({ methods = REMOTE_METHODS } = {}) {
  return {
    package: 'dsh-jobs',
    face: 'host',
    schemas: [],
    invocations: methods.map((method) => ({
      id: `dsh-jobs#jobsearch/${method}`,
      service: 'jobsearch',
      namespace: 'jobsearch',
      method,
      invocation: { kind: 'direct' },
      parameters: [{ name: 'request', wire: 'request', source: 'json', codec: { mode: 'src-json' } }],
      result: { mode: 'src-json' },
    })),
  }
}

export function installJobsRemote(ctx, engine) {
  const core = new JobsRemoteCore(engine)
  if (!typert?.TypertRemoteService || !ctx) return core

  class JobsTypertRemote extends typert.TypertRemoteService {
    constructor(c) {
      super(c, 'jobsearch')
      this._core = core
    }
  }
  for (const method of REMOTE_METHODS) {
    JobsTypertRemote.prototype[method] = function (req) {
      return this._core[method](req)
    }
    markRemoteMethod(JobsTypertRemote.prototype, method)
  }
  try {
    new JobsTypertRemote(ctx)
  } catch (err) {
    ctx.logger?.warn?.(`[dsh-jobs] 注册 Typert Remote 失败：${String(err?.message ?? err)}`)
  }

  // Strict claim: register the namespace description with the Typert registry
  // so the Gateway admits `jobs/*` calls from the web panel. The registry's
  // `register` already binds the claim's lifecycle to the Typert root context
  // via its own `ctx.effect`, so wrapping it in another plugin-fiber effect
  // would withdraw the claim whenever THIS fiber stops — and Typert's
  // `hasSeen` history then blocks SRC fallback forever. Register bare.
  const typertService = typeof ctx.get === 'function' ? ctx.get('typert') : undefined
  if (typertService !== undefined && typeof typertService.register === 'function') {
    try {
      typertService.register(jobsTypertContribution())
    } catch (err) {
      ctx.logger?.warn?.(`[dsh-jobs] Typert contribution 注册失败：${String(err?.message ?? err)}`)
    }
  }
  return core
}
