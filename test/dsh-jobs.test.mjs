import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { apply, name } from '../index.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

test('dsh-jobs host plugin registers 8 agent tools, /jobs command, and runs engine commands', async () => {
  assert.equal(name, 'dsh-jobs')
  const registeredTools = []
  const registeredCommands = []
  const mockCtx = {
    get(service) {
      if (service === 'tools') return { register: (def) => { registeredTools.push(def); return () => {} } }
      if (service === 'commands') return { register: (cmd) => { registeredCommands.push(cmd); return () => {} } }
      return undefined
    },
    effect() {},
    logger: { warn() {} },
  }

  const { remote } = apply(mockCtx, { defaultCity: '北京', defaultAccountId: 'personal' })
  const toolNames = registeredTools.map((t) => t.name)
  for (const expected of [
    'jobs_search',
    'jobs_detail',
    'jobs_profile_status',
    'jobs_login',
    'jobs_open_browser',
    'jobs_applications',
    'jobs_prepare_apply',
    'jobs_watch_check',
  ]) {
    assert.ok(toolNames.includes(expected), `missing tool ${expected}`)
  }
  assert.equal(registeredCommands.length, 1)
  assert.equal(registeredCommands[0].name, 'jobs')

  const doc = await remote.doctor()
  assert.equal(doc.playwright, false)
  assert.ok(typeof doc.profileDir === 'string' && doc.profileDir.length > 0)

  const cmdOut = await registeredCommands[0].execute({ rawInput: 'doctor' })
  assert.equal(cmdOut.kind, 'success')
  assert.match(cmdOut.text, /"playwright": false/)
})

test('dsh-jobs ships valid cordis.patch.yml, SKILL.md, icon.svg, and bundled engine', () => {
  const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /name: dsh-jobs/)
  assert.equal(existsSync(join(ROOT, 'icon.svg')), true)
  assert.equal(existsSync(join(ROOT, 'lib/jobs-engine.cjs')), true)

  const skill = readFileSync(join(ROOT, 'skills/find-jobs/SKILL.md'), 'utf8')
  assert.match(skill, /capture_timeout/)
  assert.match(skill, /rendered_dom/)
  assert.match(skill, /部分覆盖/)
})

test('dsh-jobs client.js build artifact wraps in DSH __ModuleLoader__ IIFE and registers main + sidebar slots', () => {
  const clientPath = join(ROOT, 'client.js')
  assert.equal(existsSync(clientPath), true)
  const content = readFileSync(clientPath, 'utf8')
  assert.match(content, /window\.__ModuleLoader__\.load\(\{/)
  assert.match(content, /id: 'dsh-jobs'/)
  assert.match(content, /sidebar\.panellist/)
  assert.match(content, /dsh-jobs-root/)
  assert.match(content, /capture_timeout/)
})
