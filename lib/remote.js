/**
 * dsh-jobs — Host Remote namespace `jobs` (Typert).
 *
 * Single RPC entry point shared by the DSH native Web UI (`client.js`) and
 * agent tools (`lib/tools.js`). Uses host-anchored `@deepseek-ai/dsh-typert-protocol`
 * resolution so the plugin never installs a duplicate `@deepseek-ai/*` copy.
 *
 * @module lib/remote.js
 */

import { JobsStore } from './store.js'

const WATCH_PLATFORMS = ['zhipin', 'liepin', '51job', 'zhaopin']
const WATCH_FREQUENCIES = new Set(['daily', 'weekly'])
const DEFAULT_WATCH_TIME = '09:00'
const DEFAULT_WATCH_TIME_ZONE = 'Asia/Shanghai'

function normalizePlatforms(value) {
  const list = Array.isArray(value) ? value.filter((p) => WATCH_PLATFORMS.includes(p)) : []
  return list.length ? [...new Set(list)] : [...WATCH_PLATFORMS]
}

function normalizeFrequency(value) {
  return WATCH_FREQUENCIES.has(value) ? value : 'daily'
}

function normalizeTime(value) {
  if (typeof value !== 'string') return DEFAULT_WATCH_TIME
  const text = value.trim()
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(text) ? text : DEFAULT_WATCH_TIME
}

function normalizeWeekdays(value) {
  const list = Array.isArray(value)
    ? value.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7)
    : []
  return list.length ? [...new Set(list)].sort((a, b) => a - b) : [1]
}

function normalizeTimeZone(value) {
  if (typeof value !== 'string') return DEFAULT_WATCH_TIME_ZONE
  const text = value.trim()
  return /^[A-Za-z_+\-/]+$/.test(text) && text.length <= 64 ? text : DEFAULT_WATCH_TIME_ZONE
}

function scheduleTiming(condition) {
  const time = `${normalizeTime(condition?.time)}:00.000`
  const time_zone = normalizeTimeZone(condition?.timeZone)
  if (condition?.frequency === 'weekly') {
    return { kind: 'weekly', weekly: { time, time_zone, weekdays: normalizeWeekdays(condition?.weekdays) } }
  }
  return { kind: 'daily', daily: { time, time_zone } }
}

function scheduleTitle(condition) {
  const platforms = normalizePlatforms(condition?.platforms)
  const label = platforms.length === WATCH_PLATFORMS.length
    ? '全平台'
    : platforms.map((p) => ({ zhipin: 'BOSS', liepin: '猎聘', '51job': '51job', zhaopin: '智联' }[p])).join('/')
  const base = `巡岗 · ${condition?.keyword ?? '未命名'}${condition?.city ? ` · ${condition.city}` : ''} · ${label}`
  return base.slice(0, 120)
}

function schedulePrompt(condition) {
  const platforms = normalizePlatforms(condition?.platforms)
  const city = typeof condition?.city === 'string' ? condition.city.trim() : ''
  const cityLine = city ? `城市：${city}` : '城市：不限（全国）'
  const cityArg = city ? `city=「${city}」，` : 'city=""（空字符串表示全国，不要省略），'
  return [
    '你是 dsh-jobs 的巡岗执行助手。现在执行一次定时巡岗，不要询问用户。',
    `巡岗条件：关键词「${condition?.keyword ?? ''}」；${cityLine}；平台：${platforms.join('、')}。`,
    '',
    '执行步骤：',
    `1. 调用工具 jobs_watch_check，参数 keyword=「${condition?.keyword ?? ''}」，${cityArg}platforms=${JSON.stringify(platforms)}。`,
    '2. 如果返回 baseline=true，说明首次基线已建立；否则只把 newJobs 当作本轮新增，不要夸大数量。',
    '3. 按 coverageSummary 说明覆盖状态：完整覆盖 / 部分覆盖 / 未覆盖，并列出 uncoveredPlatforms。部分覆盖时不要说「没有新增」，要说「未覆盖平台无法确认」。',
    '4. 用中文输出简报：新增数量、覆盖状态、未覆盖平台、最多 8 条重点岗位（标题 / 公司 / 薪资 / 链接）。',
    '5. 如果平台需要登录或验证，明确指出平台名，并提示用户到 dsh-jobs 面板处理；不要假装已登录。',
    '',
    '约束：只使用 jobs_watch_check 返回的数据，不要编造职位，不要直接操作浏览器，不要创建新的巡检任务。',
  ].join('\n')
}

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
  constructor(engine, store, scheduleProvider) {
    this.engine = engine
    this.store = store instanceof JobsStore ? store : new JobsStore(engine.dataDir)
    this.scheduleProvider = typeof scheduleProvider === 'function' ? scheduleProvider : () => undefined
  }

  getSchedule() {
    const schedule = this.scheduleProvider()
    if (!schedule || typeof schedule.create !== 'function') {
      throw new Error('DSH 定时任务服务不可用，请确认当前 profile 已加载 @deepseek-ai/dsh-schedule')
    }
    return schedule
  }

  optionalSchedule() {
    try { return this.scheduleProvider() } catch { return undefined }
  }

  /** Record job sightings into the local cache (deduped by URL, updatedAt refreshed). */
  async recordSighting(jobs) {
    try { await this.store.recordJobs(jobs) } catch { /* cache must never break the RPC */ }
  }

  async doctor() {
    return this.engine.run('doctor', {})
  }

  async profileStatus(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    const payload = (req.platform !== undefined || req.accountId !== undefined)
      ? { accountId: this.engine.defaultAccountId, ...req }
      : req
    return this.engine.run('profile-status', payload)
  }

  async loginStatus(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    const res = await this.engine.run('login-status', req)
    if (req.platform && Array.isArray(res?.platforms)) {
      return { ...res, platforms: res.platforms.filter((p) => p?.platform === req.platform) }
    }
    return res
  }

  async search(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    const payload = req.city === undefined
      ? { city: this.engine.defaultCity, ...req }
      : { ...req }
    const res = await this.engine.run('search', payload)
    if (res?.ok !== false && Array.isArray(res?.jobs)) {
      await this.recordSighting(res.jobs.map((j) => ({
        url: j.jobDetail,
        source: j.source,
        title: j.title,
        company: j.company,
        salary: j.salary,
        address: j.address,
      })))
    }
    return res
  }

  async detail(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    const res = await this.engine.run('detail', req)
    if (res && typeof res === 'object' && (res.status === 'ok' || res.status === 'browser_reported')) {
      const jd = typeof res.detail?.jobDescription === 'string' ? res.detail.jobDescription : undefined
      if (jd || res.detail?.title || res.title) {
        await this.recordSighting([{
          url: req.url,
          source: res.platform,
          title: res.detail?.title ?? res.title,
          company: res.detail?.company ?? res.company,
          jd,
        }])
      }
    }
    return res
  }

  async login(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    return this.engine.run('login', req)
  }

  async openBrowser(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    return this.engine.run('open-browser', req)
  }

  async closeBrowser() {
    return this.engine.run('close-browser', {})
  }

  async applications(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    return this.engine.run('applications', {
      accountId: this.engine.defaultAccountId,
      ...req,
    })
  }

  async prepareApply(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    const res = await this.engine.run('prepare-apply', {
      accountId: this.engine.defaultAccountId,
      ...req,
    })
    if (res?.ok !== false && res?.status !== 'error' && typeof req.url === 'string') {
      await this.recordSighting([{
        url: req.url,
        source: req.platform,
        title: req.title,
        company: req.company,
        appliedAt: new Date().toISOString(),
      }])
    }
    return res
  }

  async watchCheck(rawReq = {}) {
    const req = rawReq && typeof rawReq === 'object' ? rawReq : {}
    const payload = req.city === undefined
      ? { city: this.engine.defaultCity, ...req }
      : { ...req }
    const res = await this.engine.run('watch-check', payload)
    if (res?.ok !== false && Array.isArray(res?.newJobs)) {
      await this.recordSighting(res.newJobs.map((j) => ({
        url: j.jobDetail,
        source: j.source,
        title: j.title,
        company: j.company,
        salary: j.salary,
        address: j.address,
      })))
    }
    if (res && typeof res === 'object' && res.ok !== false && !res.coverageSummary && Array.isArray(res.sources)) {
      const coveredPlatforms = res.sources
        .filter((s) => !s?.partial && (s?.status === 'ok' || s?.status === 'empty' || s?.status === 'sample_no_match'))
        .map((s) => s.source)
      const uncoveredPlatforms = res.sources.filter((s) => !coveredPlatforms.includes(s.source)).map((s) => s.source)
      const countsByPlatform = Object.fromEntries(res.sources.map((s) => [s.source, Number(s?.count) || 0]))
      res.coverageSummary = {
        status: coveredPlatforms.length === res.sources.length ? 'full' : coveredPlatforms.length > 0 ? 'partial' : 'none',
        coveredPlatforms,
        uncoveredPlatforms,
        countsByPlatform,
      }
    }
    return res
  }

  async watchAck(req = {}) {
    return this.engine.run('watch-ack', req)
  }

  // Search criteria → DSH Schedule. The plugin never runs its own timer:
  // every patrol is a Host schedule task executed by an LLM Session.
  async watchConditionList() {
    const list = this.store.listWatchConditions()
    const schedule = this.optionalSchedule()
    if (!schedule || typeof schedule.view !== 'function') {
      return { ...list, scheduleReady: false, conditions: list.conditions.map((c) => ({ ...c, scheduleStatus: c.scheduleStatus ?? 'missing' })) }
    }

    const conditions = []
    for (const condition of list.conditions) {
      if (!condition.scheduleId) {
        conditions.push({ ...condition, enabled: false, nextRunAt: null, scheduleStatus: 'missing' })
        continue
      }
      try {
        const result = await schedule.view({ id: condition.scheduleId })
        if (!result || result.code === 'schedule_not_found') {
          conditions.push({ ...condition, enabled: false, nextRunAt: null, scheduleStatus: 'missing' })
          continue
        }
        const active = result.status === 'active'
        conditions.push({
          ...condition,
          enabled: active,
          scheduleStatus: result.status,
          nextRunAt: active ? (result.scheduledAt ?? null) : null,
          targetSessionId: result.target?.sessionId ?? condition.targetSessionId ?? null,
          lastRunAt: result.lastDelivery?.deliveredAt ?? condition.lastRunAt ?? null,
        })
      } catch (err) {
        conditions.push({
          ...condition,
          scheduleStatus: 'error',
          scheduleError: String(err?.message ?? err),
        })
      }
    }
    return { ...list, scheduleReady: true, conditions }
  }

  async watchConditionSave(req = {}) {
    const schedule = this.getSchedule()
    const existing = typeof req?.id === 'string' ? this.store.getWatchCondition(req.id) : null
    const keyword = typeof req?.keyword === 'string' ? req.keyword.trim().slice(0, 100) : existing?.keyword
    if (!keyword) throw new Error('巡岗条件需要关键词')
    const city = req?.city === undefined ? (existing?.city ?? '') : (String(req.city ?? '').trim().slice(0, 80))
    const platforms = req?.platforms === undefined ? normalizePlatforms(existing?.platforms) : normalizePlatforms(req.platforms)
    const frequency = req?.frequency === undefined ? normalizeFrequency(existing?.frequency) : normalizeFrequency(req.frequency)
    const time = req?.time === undefined ? normalizeTime(existing?.time) : normalizeTime(req.time)
    const weekdays = req?.weekdays === undefined ? normalizeWeekdays(existing?.weekdays) : normalizeWeekdays(req.weekdays)
    const timeZone = req?.timeZone === undefined ? normalizeTimeZone(existing?.timeZone) : normalizeTimeZone(req.timeZone)
    const enabled = req?.enabled === undefined ? (existing?.enabled ?? true) : Boolean(req.enabled)
    const draft = { keyword, city, platforms, frequency, time, weekdays, timeZone, enabled }

    const title = scheduleTitle(draft)
    const prompt = schedulePrompt(draft)
    const timing = scheduleTiming(draft)
    let task
    let createdTask = false

    const usableExistingId = typeof existing?.scheduleId === 'string' && existing.scheduleId
      ? existing.scheduleId
      : null
    if (usableExistingId) {
      const viewed = typeof schedule.view === 'function' ? await schedule.view({ id: usableExistingId }) : null
      if (viewed && viewed.code !== 'schedule_not_found') {
        const edited = await schedule.edit({
          id: usableExistingId,
          action: 'update',
          patch: { title, prompt, timing, active: enabled },
        })
        if (!edited || edited.code === 'schedule_not_found') {
          task = null
        } else if (edited.code) {
          throw new Error(`更新 DSH 定时任务失败：${edited.code}`)
        } else {
          task = edited
        }
      }
    }

    if (!task) {
      task = await schedule.create({ title, prompt, timing, target: { kind: 'new_once' } })
      createdTask = true
      if (!enabled) {
        const paused = await schedule.edit({ id: task.id, action: 'update', patch: { active: false } })
        if (paused && !paused.code) task = paused
      }
    }

    const status = task.status ?? (enabled ? 'active' : 'paused')
    let saved
    try {
      saved = await this.store.saveWatchCondition({
        ...(existing?.id ? { id: existing.id } : {}),
        ...draft,
        scheduleId: task.id,
        scheduleStatus: status,
        nextRunAt: status === 'active' ? (task.scheduledAt ?? null) : null,
        targetSessionId: task.target?.sessionId ?? null,
      })
    } catch (err) {
      if (createdTask && task?.id && typeof schedule.edit === 'function') {
        await schedule.edit({ id: task.id, action: 'delete' }).catch(() => {})
      }
      throw err
    }
    return {
      ok: true,
      condition: saved.condition,
      createdSchedule: createdTask,
      schedule: { id: task.id, status, nextRunAt: task.scheduledAt ?? null },
    }
  }

  async watchConditionDelete(req = {}) {
    const condition = this.store.getWatchCondition(req?.id)
    let scheduleDeleted = false
    if (condition?.scheduleId) {
      const schedule = this.optionalSchedule()
      if (schedule && typeof schedule.edit === 'function') {
        try {
          const result = await schedule.edit({ id: condition.scheduleId, action: 'delete' })
          scheduleDeleted = Boolean(result?.deleted)
        } catch (err) {
          throw new Error(`删除 DSH 定时任务失败：${String(err?.message ?? err)}`)
        }
      }
    }
    const removed = await this.store.deleteWatchCondition(req?.id)
    return { removed: removed === true, scheduleDeleted }
  }

  async watchConditionRun(req = {}) {
    const condition = this.store.getWatchCondition(req?.id)
    if (!condition) throw new Error('巡岗条件不存在')
    if (!condition.scheduleId) throw new Error('这条巡岗还没有绑定 DSH 定时任务，请先编辑并保存')
    const schedule = this.getSchedule()
    const result = await schedule.run({ id: condition.scheduleId })
    if (!result || result.code === 'schedule_not_found') throw new Error('DSH 定时任务不存在，请编辑后重新保存')
    if (result.code === 'schedule_execution_pending') throw new Error('上一轮巡岗仍在执行，请稍后再试')
    if (result.code) throw new Error(`触发 DSH 定时任务失败：${result.code}`)
    const active = result.status === 'active'
    const updated = await this.store.updateWatchSchedule(condition.id, {
      scheduleStatus: result.status ?? condition.scheduleStatus,
      nextRunAt: active ? (result.scheduledAt ?? null) : null,
      lastRunAt: new Date().toISOString(),
      lastStatus: 'triggered',
      lastError: null,
    })
    return {
      ok: true,
      condition: updated,
      result: { triggered: true, scheduleId: condition.scheduleId, status: result.status ?? null, nextRunAt: result.scheduledAt ?? null },
    }
  }

  async watchConditionError(req = {}) {
    const updated = await this.store.markWatchConditionError(req?.id, req?.error)
    return { ok: true, condition: updated }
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

  // ── Local job cache (deduped, updatedAt) ──────────────────────────────────

  async cacheList() {
    return this.store.listJobs()
  }

  async cacheGet(req = {}) {
    const job = this.store.getJob(req?.url)
    return job ?? { ok: false, error: '缓存中未找到该岗位' }
  }

  async cacheRemove(req = {}) {
    await this.store.removeJob(req?.url)
    return this.store.listJobs()
  }

  async cacheClear() {
    await this.store.clearJobs()
    return this.store.listJobs()
  }

  // ── My resumes (HTML, per-scenario, PDF-exportable from the panel) ────────

  async resumeList() {
    return this.store.listResumes()
  }

  async resumeGet(req = {}) {
    const resume = this.store.getResume(req?.id)
    return resume ?? { ok: false, error: '简历不存在' }
  }

  async resumeSave(req = {}) {
    return this.store.saveResume(req)
  }

  async resumeDelete(req = {}) {
    const removed = await this.store.deleteResume(req?.id)
    return { removed: removed === true }
  }
}

const REMOTE_METHODS = [
  'doctor',
  'profileStatus',
  'loginStatus',
  'search',
  'detail',
  'login',
  'openBrowser',
  'closeBrowser',
  'applications',
  'prepareApply',
  'watchCheck',
  'watchAck',
  'watchConditionList',
  'watchConditionSave',
  'watchConditionDelete',
  'watchConditionRun',
  'watchConditionError',
  'feedbackCheck',
  'myProfile',
  'cacheList',
  'cacheGet',
  'cacheRemove',
  'cacheClear',
  'resumeList',
  'resumeGet',
  'resumeSave',
  'resumeDelete',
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
  const core = new JobsRemoteCore(engine, undefined, () => {
    try { return typeof ctx?.get === 'function' ? ctx.get('schedule') : undefined } catch { return undefined }
  })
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
