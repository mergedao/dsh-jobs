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

export const name = 'dsh-jobs'

/** Optional services only: without `tools` or `commands`, the UI remote still works. */
export const inject = []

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
      description: '检查求职浏览器连接状态或快速搜岗：/jobs [status|doctor|<关键词>]',
      async execute(invocation) {
        const raw = String(invocation?.rawInput ?? '').trim()
        if (!raw || raw === 'status') {
          const st = await remote.profileStatus({})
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

  return { engine, remote }
}
