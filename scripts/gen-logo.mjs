/**
 * dsh-jobs — regenerate src/client/logo.ts from the find-jobs skill icon PNG.
 *
 * Usage: node scripts/gen-logo.mjs [path-to-512px-png]
 * Default source: ~/temp/find-jobs-v0.1.20/find-jobs-icon-v0.1.20.png
 * Produces a 64px data URI (keeps the client bundle small).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { homedir, tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const src = process.argv[2]
  ?? join(homedir(), 'temp/find-jobs-v0.1.20/find-jobs-icon-v0.1.20.png')
if (!existsSync(src)) {
  console.error(`[gen-logo] source not found: ${src}`)
  process.exit(1)
}
const tmp = join(tmpdir(), `find-jobs-logo-64-${Date.now()}.png`)
execFileSync('sips', ['-z', '64', '64', src, '--out', tmp], { stdio: 'ignore' })
const b64 = readFileSync(tmp).toString('base64')
const out = `/**
 * dsh-jobs — find-jobs skill logo (data URI).
 *
 * Generated from find-jobs-icon (64px PNG). Regenerate with:
 *   node scripts/gen-logo.mjs
 */
export const FIND_JOBS_LOGO = 'data:image/png;base64,${b64}'
`
writeFileSync(join(root, 'src/client/logo.ts'), out, 'utf8')
console.log(`[gen-logo] wrote src/client/logo.ts (${out.length} chars) from ${src}`)
