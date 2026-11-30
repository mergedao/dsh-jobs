/**
 * Register the packaged `find-jobs` skill into DSH's native skill catalog.
 * Mirrors dsh-hyperliquid's lib/skill.js contract.
 */
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const skillUrl = new URL('../skills/find-jobs/SKILL.md', import.meta.url)

export function registerJobsSkill(skills) {
  if (typeof skills?.register !== 'function') return null
  const skillPath = fileURLToPath(skillUrl)
  if (!existsSync(skillPath)) return null
  const source = readFileSync(skillPath, 'utf8')
  const content = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim()
  return skills.register({
    name: 'find-jobs',
    description: '全网找工作助手：通过零 Playwright 裸 CDP 覆盖 BOSS 直聘、猎聘、51job、智联实时搜岗、看 JD、建档待投、投递追踪与新岗巡检，并严格区分抓包失败与登录失效。',
    whenToUse: '当用户需要搜职位、比较岗位 JD、按简历筛选、跟进投递与招聘方回复、或运行每日新岗位巡检时使用。',
    source: 'bundled',
    path: skillPath,
    content,
  })
}
