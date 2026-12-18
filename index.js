/**
 * dsh-jobs — host half.
 *
 * Publishes the `jobs` Remote namespace (Typert), registers `jobs_*` agent
 * tools, mounts the `/jobs` slash command, and pairs with `client.js` for the
 * native DSH Web UI job-search & tracking workbench.
 *
 * @module dsh-jobs
 */

import { JobsEngine } from './lib/engine.js'
import { installJobsRemote } from './lib/remote.js'
import { buildToolDefinitions } from './lib/tools.js'
import { registerJobsSkill } from './lib/skill.js'

export const name = 'dsh-jobs'

/** Optional services only: without `tools`, `commands`, or `skills`, the UI remote still works. Patrols use the Host `schedule` service lazily, so profile load order never blocks the panel. */
export const inject = []

let z = null
try {
  const { createRequire } = await import('node:module')
  const { realpathSync } = await import('node:fs')
  for (const a of [process.argv?.[1], process.argv?.[0]]) {
    if (typeof a !== 'string' || !a) continue
    try {
      const anchor = realpathSync(a)
      const mod = createRequire(anchor)('@deepseek-ai/schemastery')
      const candidate = mod?.object ? mod : mod?.default
      if (candidate && typeof candidate.object === 'function') { z = candidate; break }
    } catch { /* try next anchor */ }
  }
} catch { /* schemastery optional outside dsh host */ }

export const Config = z
  ? z.object({
      dataDir: z.string().description('数据与持久化浏览器 Profile 目录（默认与 mcp-jobs 共用 ~/.mcp-jobs）').default('~/.mcp-jobs'),
      defaultCity: z.string().description('默认搜索与巡检城市').default('北京'),
      defaultAccountId: z.string().description('默认本地账号代号').default('personal'),
    }).description('dsh-jobs 找工作配置')
  : undefined


export function apply(ctx, config = {}) {
  const engine = new JobsEngine(config)
  const remote = installJobsRemote(ctx, engine)

  // 1. Register DSH Agent Tools
  const tools = typeof ctx?.get === 'function' ? ctx.get('tools') : undefined
  if (tools && typeof tools.register === 'function') {
    for (const def of buildToolDefinitions(remote)) {
      const remove = tools.register(def)
      if (typeof ctx.effect === 'function') {
        ctx.effect(() => () => { try { remove?.() } catch { /* already gone */ } })
      }
    }
  } else {
    ctx?.logger?.warn?.('[dsh-jobs] tools 服务不可用，仅提供 UI 远端与命令')
  }

  // 2. Register `/jobs` human slash command
  const commands = typeof ctx?.get === 'function' ? ctx.get('commands') : undefined
  if (commands && typeof commands.register === 'function') {
    const removeCmd = commands.register({
      name: 'jobs',
      description: '检查求职浏览器连接状态、登录状态或快速搜岗：/jobs [status|login-status|doctor|<关键词>]',
      async handler(invocation) {
        const raw = String(invocation?.rawInput ?? '').trim()
        if (raw === 'login-status') {
          const st = await remote.loginStatus({})
          if (st?.ok === false) return { kind: 'error', text: `检查登录状态失败：${st.error || st.message || '未知错误'}` }
          const lines = [
            `登录状态检查（基线: ${st.baselineAt ?? '无'}` + (st.baselineFresh ? '，本次已建立基线' : '') + '）',
            `浏览器: ${st.browser?.connected ? '已连接' : '未连接'}${st.browser?.cdpUrl ? ` (${st.browser.cdpUrl})` : ''}`,
            ...(Array.isArray(st.platforms) ? st.platforms.map((p) => {
              const cred = p.credentialCookies?.length ? ` · 凭证: ${p.credentialCookies.map((c) => c.name).join('、')}` : ''
              const delta = p.delta ? ` · 新增${p.delta.added.length} 变化${p.delta.changed.length} 消失${p.delta.removed.length}` : ''
              return `  - ${p.platform}: ${p.loggedIn === true ? '已登录' : p.loggedIn === false ? '未登录' : '未知'}（${p.evidence}）${cred}${delta}`
            }) : []),
            ...(st.hint ? [`提示: ${st.hint}`] : []),
          ]
          return { kind: 'success', text: lines.join('\n') }
        }
        if (!raw || raw === 'status') {
          const st = await remote.profileStatus({})
          if (st?.ok === false) return { kind: 'error', text: `查询浏览器状态失败：${st.error || st.message || '未知错误'}` }
          const lines = [
            `CDP 连接: ${st.managedChromeRunning ? '已连接' : '未连接'}${st.cdpUrl ? ` (${st.cdpUrl})` : ''}`,
            `持久化 Profile: ${st.profileDir ?? '未知'}`,
            ...(Array.isArray(st.platforms)
              ? st.platforms.map((p) => `  - ${p.platform}: ${p.sessionEvidence ?? 'unknown'}`)
              : []),
          ]
          return { kind: 'success', text: lines.join('\n') }
        }
        if (raw === 'doctor') {
          const doc = await remote.doctor()
          return { kind: 'success', text: JSON.stringify(doc, null, 2) }
        }
        const res = await remote.search({ keyword: raw })
        if (res?.ok === false) return { kind: 'error', text: `搜索「${raw}」失败：${res.error || res.message || '未知错误'}` }
        const summary = res.coverageSummary
        const lines = [
          `关键词「${raw}」搜索完成：共 ${res.jobs?.length ?? 0} 条`,
          summary
            ? `覆盖状态：${summary.status === 'full' ? '完整覆盖' : summary.status === 'partial' ? '部分覆盖' : '未覆盖'} | 已覆盖: ${summary.coveredPlatforms.join(', ') || '无'} | 未覆盖: ${summary.uncoveredPlatforms.join(', ') || '无'}`
            : '',
          ...(res.jobs ?? []).slice(0, 8).map((j, i) => `${i + 1}. [${j.source}] ${j.title} · ${j.company ?? ''} · ${j.salary ?? '薪资待核实'} (${j.jobDetail})`),
        ].filter(Boolean)
        return { kind: 'success', text: lines.join('\n') }
      },
    })
    if (typeof ctx.effect === 'function') {
      ctx.effect(() => () => { try { removeCmd?.() } catch { /* already gone */ } })
    }
  }

  // 3. Register bundled `find-jobs` Skill into DSH skill catalog
  const skills = typeof ctx?.get === 'function' ? ctx.get('skills') : undefined
  if (skills && typeof skills.register === 'function') {
    const removeSkill = registerJobsSkill(skills)
    if (removeSkill && typeof ctx.effect === 'function') {
      ctx.effect(() => () => { try { removeSkill() } catch { /* already gone */ } })
    }
  }

  return { engine, remote }
}
