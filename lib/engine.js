/**
 * dsh-jobs — engine runner.
 *
 * Executes the self-contained raw-CDP jobs engine (`lib/jobs-engine.cjs`)
 * via child_process with isolated UTF-8 JSON input files, sharing the same
 * persistent profile and local tracker store as mcp-jobs / skill-jobs.
 *
 * @module lib/engine.js
 */

import { execFile } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DEFAULT_ENGINE = join(ROOT, 'lib/jobs-engine.cjs')

function expandHome(p) {
  if (!p || typeof p !== 'string') return p
  return p.startsWith('~/') ? join(homedir(), p.slice(2)) : p
}

export class JobsEngine {
  constructor(config = {}) {
    this.dataDir = resolve(expandHome(config.dataDir || process.env.MCP_JOBS_DATA_DIR || '~/.mcp-jobs'))
    this.profileDir = resolve(expandHome(config.profileDir || process.env.MCP_JOBS_PROFILE_DIR || join(this.dataDir, 'profile')))
    this.defaultCity = config.defaultCity || '北京'
    this.defaultAccountId = config.defaultAccountId || 'personal'
    this.enginePath = config.enginePath || DEFAULT_ENGINE
  }

  async run(command, payload = {}, opts = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'dsh-jobs-'))
    const inputPath = join(dir, 'input.json')
    writeFileSync(inputPath, JSON.stringify(payload ?? {}), 'utf8')
    const timeoutMs = opts.timeoutMs ?? (() => {
      if (command === 'login') return 620_000
      if (command === 'search') {
        const platforms = Array.isArray(payload?.platforms) && payload.platforms.length ? payload.platforms : ['zhipin', 'liepin', '51job', 'zhaopin']
        const includesZhipin = platforms.includes('zhipin')
        const nonZhipinCount = includesZhipin ? Math.max(0, platforms.length - 1) : platforms.length
        const scrolls = Number(payload?.maxScrolls) || 3
        const pages = Number(payload?.maxPages) || 2
        const zhipinEst = includesZhipin ? Math.max(45_000, scrolls * 8_000 + 30_000) : 0
        const othersEst = nonZhipinCount * Math.max(55_000, pages * 28_000)
        return Math.min(480_000, Math.max(150_000, zhipinEst + othersEst + 20_000))
      }
      if (command === 'watch-check') return 240_000
      if (command === 'detail' || command === 'open-browser') return 50_000
      return 25_000
    })()
    const totalBudgetEnv = (command === 'search' || command === 'watch-check') && timeoutMs >= 30_000
      ? { MCP_JOBS_TOTAL_TIMEOUT_MS: String(Math.max(20_000, timeoutMs - 12_000)) }
      : {}
    const env = {
      ...process.env,
      MCP_JOBS_DATA_DIR: this.dataDir,
      MCP_JOBS_PROFILE_DIR: this.profileDir,
      ...totalBudgetEnv,
      ...(opts.monitorOnly ? { MCP_JOBS_MONITOR_ONLY: '1' } : {}),
    }
    try {
      const { stdout } = await execFileAsync(
        process.execPath,
        [this.enginePath, command, inputPath],
        { env, timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, encoding: 'utf8' }
      )
      const trimmed = stdout.trim()
      if (!trimmed) return {}
      const parsed = JSON.parse(trimmed)
      if (parsed && typeof parsed === 'object' && parsed.ok === false && !parsed.error && parsed.message) {
        parsed.error = parsed.message
      }
      return parsed
    } catch (err) {
      const out = typeof err?.stdout === 'string' ? err.stdout.trim() : ''
      if (out) {
        try {
          const parsed = JSON.parse(out)
          if (parsed && typeof parsed === 'object' && parsed.ok === false && !parsed.error && parsed.message) {
            parsed.error = parsed.message
          }
          return parsed
        } catch { /* fall through */ }
      }
      const stderr = typeof err?.stderr === 'string' ? err.stderr.trim() : ''
      return {
        ok: false,
        error: stderr || err?.message || `jobs command "${command}" failed`,
        command,
      }
    } finally {
      try { rmSync(dir, { recursive: true, force: true }) } catch { /* ignore */ }
    }
  }
}
