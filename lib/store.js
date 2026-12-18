/**
 * dsh-jobs — local job cache & resume store.
 *
 * Persists under the engine dataDir (default ~/.mcp-jobs):
 *  - `dsh-jobs-cache.json`   deduped job sightings (by URL) with firstSeenAt/updatedAt
 *  - `dsh-jobs-resumes.json` user's HTML resume list
 *
 * Every job the engine returns — from the Web panel RPC or from agent
 * conversation tools — flows through JobsRemoteCore, which records the
 * sighting here: one record per job URL, updatedAt refreshed each time.
 *
 * @module lib/store.js
 */

import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const MAX_JOBS = 5_000
const MAX_JD_CHARS = 12_000
const MAX_WATCH_JOBS = 10

const WATCH_PLATFORMS = ['zhipin', 'liepin', '51job', 'zhaopin']
/** DSH Schedule only exposes wall-clock daily/weekly rules for patrols. */
const WATCH_FREQUENCIES = new Set(['daily', 'weekly'])
const DEFAULT_WATCH_TIME = '09:00'
const DEFAULT_WATCH_TIME_ZONE = 'Asia/Shanghai'

function normalizeWatchPlatforms(value) {
  const list = Array.isArray(value) ? value.filter((p) => WATCH_PLATFORMS.includes(p)) : []
  return list.length ? [...new Set(list)] : [...WATCH_PLATFORMS]
}

function normalizeFrequency(value) {
  return WATCH_FREQUENCIES.has(value) ? value : 'daily'
}

function normalizeWatchTime(value) {
  if (typeof value !== 'string') return DEFAULT_WATCH_TIME
  const t = value.trim()
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) return DEFAULT_WATCH_TIME
  return t
}

function normalizeWeekdays(value) {
  const list = Array.isArray(value)
    ? value.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 7)
    : []
  return list.length ? [...new Set(list)].sort((a, b) => a - b) : [1]
}

function normalizeTimeZone(value) {
  if (typeof value !== 'string') return DEFAULT_WATCH_TIME_ZONE
  const t = value.trim()
  return /^[A-Za-z_+\-/]+$/.test(t) && t.length <= 64 ? t : DEFAULT_WATCH_TIME_ZONE
}

function summarizeWatchSources(sources) {
  if (!Array.isArray(sources)) return []
  return sources.slice(0, 4).map((s) => ({
    source: str(s?.source, 40) ?? '',
    status: str(s?.status, 40) ?? '',
    count: Number(s?.count) || 0,
  }))
}

function summarizeWatchJobs(jobs) {
  if (!Array.isArray(jobs)) return []
  return jobs.slice(0, MAX_WATCH_JOBS).map((j) => ({
    jobDetail: str(j?.jobDetail, 2_000) ?? '',
    title: str(j?.title, 300) ?? '(未命名职位)',
    company: str(j?.company, 200) ?? '',
    salary: str(j?.salary, 100) ?? '',
    source: str(j?.source, 40) ?? '',
  })).filter((j) => j.jobDetail)
}

function expandHome(p) {
  if (!p || typeof p !== 'string') return p
  return p.startsWith('~/') ? join(homedir(), p.slice(2)) : p
}

function readJson(file, fallback) {
  try {
    const raw = readFileSync(file, 'utf8')
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function writeJsonAtomic(file, value) {
  const tmp = `${file}.tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  try {
    writeFileSync(tmp, JSON.stringify(value), 'utf8')
    renameSync(tmp, file)
  } catch (err) {
    try { rmSync(tmp, { force: true }) } catch { /* ignore */ }
    throw err
  }
}

function str(v, max = 300) {
  if (typeof v !== 'string') return undefined
  const t = v.trim()
  return t ? t.slice(0, max) : undefined
}

function nowIso() {
  return new Date().toISOString()
}

function resumePlainText(html = '') {
  return String(html)
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

function inferResumeType(row = {}) {
  const explicit = str(row.type, 40)
  if (explicit) return explicit
  const hint = `${row.name ?? ''} ${row.scenario ?? ''}`
  if (/技术|前端|后端|全栈|研发|开发|AI|Agent|架构|算法|数据|FDE|前向部署|交付/i.test(hint)) return '技术岗'
  if (/产品/.test(hint)) return '产品岗'
  if (/设计/.test(hint)) return '设计岗'
  if (/运营|市场/.test(hint)) return '运营岗'
  if (/管理|负责人|总监/.test(hint)) return '管理岗'
  return '通用'
}

function analyzeResumeHtml(html = '') {
  const text = resumePlainText(html)
  const placeholders = text.match(/【[^】]{1,40}】|20XX(?:\.XX)?|待补充|待补/g) ?? []
  const sections = [
    ['个人简介', /个人简介|个人总结|核心亮点|SUMMARY/i],
    ['核心技能', /核心技能|专业技能|技术技能|CORE SKILLS/i],
    ['工作经历', /工作经历|工作经验|EXPERIENCE/i],
    ['项目经历', /项目经历|核心项目|代表项目|PROJECTS/i],
    ['教育背景', /教育背景|教育经历|EDUCATION/i],
  ]
  const missing = sections.filter(([, re]) => !re.test(text)).map(([name]) => name)
  const hasContact = /1[3-9]\d{9}/.test(text) || /[\w.+-]+@[\w.-]+\.\w+/.test(text)
  const quantified = text.match(/\d+(?:\.\d+)?\s*(?:%|％|万|亿|千|倍|天|小时|人|个|项|家|年|月|次|k|K|M|w|W)/g) ?? []
  const hasTable = /<table\b/i.test(html)
  const hasColumns = /column-count|grid-template-columns|float\s*:\s*(?:left|right)/i.test(html)
  const issues = []
  let score = 100
  if (missing.length) {
    score -= Math.min(36, missing.length * 9)
    issues.push(`缺少板块：${missing.join('、')}`)
  }
  if (!hasContact) {
    score -= 8
    issues.push('未识别到手机号或邮箱')
  }
  if (placeholders.length) {
    score -= Math.min(20, placeholders.length * 2)
    issues.push(`${placeholders.length} 处占位符待替换`)
  }
  if (text.length < 900) {
    score -= 12
    issues.push(`正文 ${text.length} 字，偏短（建议 900–1600 字）`)
  } else if (text.length > 3000) {
    score -= 6
    issues.push(`正文 ${text.length} 字，偏长（建议压到 2 页以内）`)
  }
  if (quantified.length < 5) {
    score -= 8
    issues.push(`量化结果只有 ${quantified.length} 处，建议至少 5 处`)
  }
  if (hasTable || hasColumns) {
    score -= 10
    issues.push('使用了表格或分栏，ATS 解析风险高')
  }
  score = Math.max(0, Math.min(100, score))
  return {
    textChars: text.length,
    placeholderCount: placeholders.length,
    quantifiedCount: quantified.length,
    missingSections: missing,
    atsScore: score,
    atsIssues: issues,
  }
}

export class JobsStore {
  constructor(dataDir) {
    this.dir = expandHome(dataDir)
    this.cacheFile = join(this.dir, 'dsh-jobs-cache.json')
    this.resumesFile = join(this.dir, 'dsh-jobs-resumes.json')
    this.watchesFile = join(this.dir, 'dsh-jobs-watches.json')
    this.chain = Promise.resolve()
    try { mkdirSync(this.dir, { recursive: true }) } catch { /* keep going read-only */ }
  }

  /** Serialize all mutations while propagating errors to callers and keeping the queue alive. */
  mutate(fn) {
    const next = this.chain.then(() => fn())
    this.chain = next.catch(() => { /* keep the queue alive for subsequent mutations */ })
    return next
  }

  // ── Job cache ─────────────────────────────────────────────────────────────

  recordJobs(jobs) {
    if (!Array.isArray(jobs) || jobs.length === 0) return Promise.resolve()
    const list = jobs.filter((j) => j && typeof j === 'object' && typeof j.url === 'string' && j.url.startsWith('http'))
    if (list.length === 0) return Promise.resolve()
    return this.mutate(() => {
      const db = readJson(this.cacheFile, { jobs: {} })
      const map = db.jobs && typeof db.jobs === 'object' ? db.jobs : {}
      const at = nowIso()
      for (const j of list) {
        const prev = map[j.url]
        map[j.url] = {
          url: j.url,
          source: str(j.source, 40) ?? prev?.source,
          title: str(j.title, 300) ?? prev?.title ?? '(未命名职位)',
          company: str(j.company, 200) ?? prev?.company,
          salary: str(j.salary, 100) ?? prev?.salary,
          address: str(j.address, 200) ?? prev?.address,
          firstSeenAt: prev?.firstSeenAt ?? at,
          updatedAt: at,
          seenCount: (prev?.seenCount ?? 0) + 1,
          jd: typeof j.jd === 'string' && j.jd.trim() ? j.jd.trim().slice(0, MAX_JD_CHARS) : prev?.jd,
          jdUpdatedAt: typeof j.jd === 'string' && j.jd.trim() ? at : prev?.jdUpdatedAt,
          ...(prev?.appliedAt || j.appliedAt ? { appliedAt: j.appliedAt ?? prev.appliedAt } : {}),
        }
      }
      const keys = Object.keys(map)
      if (keys.length > MAX_JOBS) {
        // Drop the oldest-updated overflow beyond MAX_JOBS.
        const keep = keys
          .sort((a, b) => (map[a].updatedAt < map[b].updatedAt ? 1 : -1))
          .slice(0, MAX_JOBS)
        const next = {}
        for (const k of keep) next[k] = map[k]
        db.jobs = next
      } else {
        db.jobs = map
      }
      writeJsonAtomic(this.cacheFile, db)
    })
  }

  listJobs() {
    const db = readJson(this.cacheFile, { jobs: {} })
    const rows = Object.values(db.jobs ?? {})
    rows.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    return {
      total: rows.length,
      jobs: rows.map(({ jd, ...rest }) => ({ ...rest, hasJd: Boolean(jd && jd.trim()) })),
    }
  }

  getJob(url) {
    if (typeof url !== 'string') return null
    const db = readJson(this.cacheFile, { jobs: {} })
    const entry = db.jobs?.[url]
    return entry ? { ...entry, hasJd: Boolean(entry.jd && entry.jd.trim()) } : null
  }

  removeJob(url) {
    return this.mutate(() => {
      const db = readJson(this.cacheFile, { jobs: {} })
      if (db.jobs && db.jobs[url]) {
        delete db.jobs[url]
        writeJsonAtomic(this.cacheFile, db)
      }
    })
  }

  clearJobs() {
    return this.mutate(() => {
      writeJsonAtomic(this.cacheFile, { jobs: {} })
    })
  }

  // ── Resumes ───────────────────────────────────────────────────────────────

  listResumes() {
    const db = readJson(this.resumesFile, { resumes: [] })
    const rows = Array.isArray(db.resumes) ? db.resumes.filter((r) => r && typeof r === 'object' && r.id) : []
    rows.sort((a, b) => ((b.updatedAt ?? '') < (a.updatedAt ?? '') ? -1 : 1))
    return {
      total: rows.length,
      resumes: rows.map((r) => {
        const stats = analyzeResumeHtml(r.html)
        return {
          ...r,
          type: inferResumeType(r),
          html: undefined,
          sizeBytes: typeof r.html === 'string' ? Buffer.byteLength(r.html, 'utf8') : 0,
          ...stats,
        }
      }),
    }
  }

  getResume(id) {
    if (typeof id !== 'string') return null
    const db = readJson(this.resumesFile, { resumes: [] })
    const row = (Array.isArray(db.resumes) ? db.resumes : []).find((r) => r?.id === id) ?? null
    return row ? { ...row, type: inferResumeType(row) } : null
  }

  saveResume(rawInput = {}) {
    const input = rawInput && typeof rawInput === 'object' ? rawInput : {}
    const id = typeof input.id === 'string' && input.id.trim() ? input.id.trim() : `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
    const now = nowIso()
    return this.mutate(() => {
      const db = readJson(this.resumesFile, { resumes: [] })
      const rows = Array.isArray(db.resumes) ? db.resumes : []
      const idx = rows.findIndex((r) => r?.id === id)
      const existing = idx >= 0 ? rows[idx] : null
      const name = str(input.name, 120) ?? existing?.name ?? '未命名简历'
      const scenario = input.scenario !== undefined ? (str(input.scenario, 120) ?? '通用') : (existing?.scenario ?? '通用')
      const explicitType = input.type !== undefined ? str(input.type, 40) : undefined
      const type = explicitType ?? existing?.type ?? inferResumeType({ name, scenario })
      const html = typeof input.html === 'string' ? input.html.slice(0, 1_000_000) : (existing?.html ?? '')
      const entry = {
        id,
        name,
        type,
        scenario,
        html,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }
      if (idx >= 0) rows[idx] = entry
      else rows.push(entry)
      db.resumes = rows
      writeJsonAtomic(this.resumesFile, db)
      return { id, name, type, scenario }
    })
  }

  deleteResume(id) {
    if (typeof id !== 'string') return Promise.resolve(false)
    return this.mutate(() => {
      const db = readJson(this.resumesFile, { resumes: [] })
      const rows = Array.isArray(db.resumes) ? db.resumes : []
      const next = rows.filter((r) => r?.id !== id)
      const removed = next.length !== rows.length
      db.resumes = next
      writeJsonAtomic(this.resumesFile, db)
      return removed
    })
  }

  // ── Watch conditions (search criteria + DSH Schedule binding) ───────────

  listWatchConditions() {
    const db = readJson(this.watchesFile, { conditions: [] })
    const rows = Array.isArray(db.conditions) ? db.conditions.filter((c) => c && typeof c === 'object' && c.id) : []
    rows.sort((a, b) => ((b.createdAt ?? '') < (a.createdAt ?? '') ? -1 : 1))
    return {
      total: rows.length,
      conditions: rows.map((c) => ({
        ...c,
        due: Boolean(c.enabled && c.scheduleStatus === 'active' && c.nextRunAt && Date.parse(c.nextRunAt) <= Date.now()),
      })),
    }
  }

  getWatchCondition(id) {
    if (typeof id !== 'string') return null
    const db = readJson(this.watchesFile, { conditions: [] })
    return (Array.isArray(db.conditions) ? db.conditions : []).find((c) => c?.id === id) ?? null
  }

  saveWatchCondition(input = {}) {
    const now = new Date()
    return this.mutate(() => {
      const db = readJson(this.watchesFile, { conditions: [] })
      const rows = Array.isArray(db.conditions) ? db.conditions : []
      const existing = typeof input.id === 'string' ? rows.find((c) => c?.id === input.id) : null
      const keyword = str(input.keyword, 100) ?? existing?.keyword
      if (!keyword) throw new Error('巡岗条件需要关键词')
      const city = input.city === undefined ? (existing?.city ?? '') : (str(input.city, 80) ?? '')
      const platforms = input.platforms === undefined
        ? normalizeWatchPlatforms(existing?.platforms)
        : normalizeWatchPlatforms(input.platforms)
      const frequency = input.frequency === undefined
        ? normalizeFrequency(existing?.frequency)
        : normalizeFrequency(input.frequency)
      const time = input.time === undefined
        ? normalizeWatchTime(existing?.time)
        : normalizeWatchTime(input.time)
      const weekdays = input.weekdays === undefined
        ? normalizeWeekdays(existing?.weekdays)
        : normalizeWeekdays(input.weekdays)
      const timeZone = input.timeZone === undefined
        ? normalizeTimeZone(existing?.timeZone)
        : normalizeTimeZone(input.timeZone)
      const enabled = input.enabled === undefined ? (existing?.enabled ?? true) : Boolean(input.enabled)
      const scheduleId = input.scheduleId === undefined
        ? (existing?.scheduleId ?? null)
        : (str(input.scheduleId, 100) ?? null)
      const scheduleStatus = input.scheduleStatus === undefined
        ? (existing?.scheduleStatus ?? (scheduleId ? 'unknown' : 'missing'))
        : (str(input.scheduleStatus, 40) ?? 'missing')
      const nextRunAt = input.nextRunAt === undefined
        ? (existing?.nextRunAt ?? null)
        : (str(input.nextRunAt, 40) ?? null)
      const targetSessionId = input.targetSessionId === undefined
        ? (existing?.targetSessionId ?? null)
        : (str(input.targetSessionId, 100) ?? null)
      const id = existing?.id ?? `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
      const entry = {
        id,
        keyword,
        city,
        platforms,
        frequency,
        time,
        weekdays,
        timeZone,
        enabled,
        scheduleId,
        scheduleStatus,
        targetSessionId,
        createdAt: existing?.createdAt ?? now.toISOString(),
        updatedAt: now.toISOString(),
        lastRunAt: existing?.lastRunAt ?? null,
        lastNewCount: existing?.lastNewCount ?? 0,
        lastStatus: existing?.lastStatus ?? 'never',
        lastError: existing?.lastError ?? null,
        lastBaseline: existing?.lastBaseline ?? false,
        lastSources: existing?.lastSources ?? [],
        lastJobs: existing?.lastJobs ?? [],
        nextRunAt: enabled && scheduleStatus === 'active' ? nextRunAt : null,
      }
      const idx = rows.findIndex((c) => c?.id === id)
      if (idx >= 0) rows[idx] = entry
      else rows.push(entry)
      db.conditions = rows
      writeJsonAtomic(this.watchesFile, db)
      return entry
    }).then((condition) => ({ ok: true, condition }))
  }

  /** Update only DSH Schedule metadata after listing or a manual trigger. */
  updateWatchSchedule(id, patch = {}) {
    if (typeof id !== 'string') return Promise.resolve(null)
    return this.mutate(() => {
      const db = readJson(this.watchesFile, { conditions: [] })
      const rows = Array.isArray(db.conditions) ? db.conditions : []
      const idx = rows.findIndex((c) => c?.id === id)
      if (idx < 0) return null
      const current = rows[idx]
      const next = { ...current }
      for (const key of ['scheduleId', 'scheduleStatus', 'targetSessionId', 'lastRunAt', 'lastStatus']) {
        if (key in patch) next[key] = patch[key]
      }
      if ('nextRunAt' in patch) next.nextRunAt = patch.nextRunAt
      if ('enabled' in patch) next.enabled = Boolean(patch.enabled)
      if ('lastError' in patch) next.lastError = patch.lastError
      next.updatedAt = new Date().toISOString()
      rows[idx] = next
      db.conditions = rows
      writeJsonAtomic(this.watchesFile, db)
      return next
    })
  }

  deleteWatchCondition(id) {
    if (typeof id !== 'string') return Promise.resolve(false)
    return this.mutate(() => {
      const db = readJson(this.watchesFile, { conditions: [] })
      const rows = Array.isArray(db.conditions) ? db.conditions : []
      const next = rows.filter((c) => c?.id !== id)
      const removed = next.length !== rows.length
      db.conditions = next
      writeJsonAtomic(this.watchesFile, db)
      return removed
    })
  }

  markWatchConditionRun(id, result = {}) {
    return this.mutate(() => {
      const db = readJson(this.watchesFile, { conditions: [] })
      const rows = Array.isArray(db.conditions) ? db.conditions : []
      const idx = rows.findIndex((c) => c?.id === id)
      if (idx < 0) return null
      const current = rows[idx]
      const now = new Date()
      const entry = {
        ...current,
        lastRunAt: now.toISOString(),
        lastStatus: 'triggered',
        lastError: null,
        nextRunAt: result.nextRunAt === undefined ? current.nextRunAt : result.nextRunAt,
        updatedAt: now.toISOString(),
      }
      rows[idx] = entry
      db.conditions = rows
      writeJsonAtomic(this.watchesFile, db)
      return entry
    })
  }

  markWatchConditionError(id, error) {
    const message = str(typeof error === 'string' ? error : error?.message, 400) ?? '巡岗失败'
    return this.updateWatchSchedule(id, { lastRunAt: new Date().toISOString(), lastStatus: 'error', lastError: message })
  }

}
