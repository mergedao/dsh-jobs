/**
 * Sync the self-contained jobs engine bundle from mcp-jobs-git into dsh-jobs
 * so the plugin ships with zero runtime npm dependencies.
 * Note: skills/find-jobs/SKILL.md is maintained specifically for DSH native
 * `jobs_*` tools and is not overwritten unless `--sync-skill` is passed.
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sourceRoot = process.env.MCP_JOBS_ROOT || '/Users/liepin/temp/mcp-jobs-git'
const engineSrc = resolve(sourceRoot, 'packages/skill-jobs/bundle/jobs.cjs')
const skillSrc = resolve(sourceRoot, 'packages/skill-jobs/assets/workbuddy/instructions.md')

const engineDest = join(root, 'lib/jobs-engine.cjs')
const skillDest = join(root, 'skills/find-jobs/SKILL.md')

mkdirSync(dirname(engineDest), { recursive: true })
mkdirSync(dirname(skillDest), { recursive: true })

if (existsSync(engineSrc)) {
  copyFileSync(engineSrc, engineDest)
  console.log(`[build-engine] copied ${engineSrc} -> ${engineDest}`)
} else if (!existsSync(engineDest)) {
  throw new Error(`[build-engine] missing engine bundle at ${engineSrc}`)
}

if (process.argv.includes('--sync-skill') && existsSync(skillSrc)) {
  copyFileSync(skillSrc, skillDest)
  console.log(`[build-engine] copied ${skillSrc} -> ${skillDest}`)
}
