/**
 * dsh-jobs — client build (React TSX -> window.__ModuleLoader__.load IIFE).
 */
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const entry = join(root, 'src/client/index.tsx')
const out = join(root, 'client.js')

// Reuse local esbuild from mcp-jobs-git/packages/skill-jobs or dsh-hyperliquid if not installed locally
function loadEsbuild() {
  for (const base of [
    import.meta.url,
    '/Users/liepin/temp/mcp-jobs-git/packages/skill-jobs/package.json',
    '/Users/liepin/workspace/dsh-workspace/dsh-hyperliquid/package.json',
  ]) {
    try {
      const req = createRequire(base)
      return req('esbuild')
    } catch { /* try next */ }
  }
  throw new Error('[build-client] esbuild not found')
}

const { build } = loadEsbuild()

const result = await build({
  entryPoints: [entry],
  bundle: true,
  format: 'cjs',
  target: 'es2022',
  platform: 'browser',
  jsx: 'transform',
  external: ['react', 'react-dom', '@deepseek-ai/dsh-client-ui-primitives'],
  loader: { '.css': 'text' },
  write: false,
  logLevel: 'info',
})

const cjs = result.outputFiles[0].text.trimEnd()
const wrapped = [
  '/* eslint-disable */',
  '/** dsh-jobs — client half (web). BUILD ARTIFACT — edit src/client/ and run npm run build. */',
  'window.__ModuleLoader__.load({',
  "  id: 'dsh-jobs',",
  '  factory(__shellRequire) {',
  '    const module = { exports: {} }',
  '    const exports = module.exports',
  '    const require = (id) => __shellRequire(id)',
  cjs,
  '    return module.exports',
  '  },',
  '})',
  '',
].join('\n')

writeFileSync(out, wrapped, 'utf8')
console.log(`[build-client] wrote ${out} (${(Buffer.byteLength(wrapped) / 1024).toFixed(1)}KB)`)
