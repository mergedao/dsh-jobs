import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { apply, name } from '../index.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

test('dsh-jobs host plugin registers 9 agent tools, /jobs command, bundled skill, and runs engine commands', async () => {
  assert.equal(name, 'dsh-jobs')
  const registeredTools = []
  const registeredCommands = []
  const registeredSkills = []
  const mockCtx = {
    get(service) {
      if (service === 'tools') return { register: (def) => { registeredTools.push(def); return () => {} } }
      if (service === 'commands') return { register: (cmd) => { registeredCommands.push(cmd); return () => {} } }
      if (service === 'skills') return { register: (sk) => { registeredSkills.push(sk); return () => {} } }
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
    'jobs_login_status',
    'jobs_profile_status',
    'jobs_login',
    'jobs_open_browser',
    'jobs_applications',
    'jobs_prepare_apply',
    'jobs_watch_check',
  ]) {
    assert.ok(toolNames.includes(expected), `missing tool ${expected}`)
  }
  // DSH 0.2.x 工具契约：必须带 parameters + output { schema, render }，不能是旧 inputSchema。
  for (const tool of registeredTools) {
    assert.ok(tool.parameters && typeof tool.parameters === 'object', `${tool.name} must declare parameters`)
    assert.ok(tool.inputSchema === undefined, `${tool.name} must not use legacy inputSchema`)
    assert.ok(tool.output && typeof tool.output.schema === 'object', `${tool.name} must declare output.schema`)
    assert.ok(typeof tool.output.render === 'function', `${tool.name} must declare output.render`)
    assert.ok(typeof tool.execute === 'function', `${tool.name} must declare execute`)
  }
  assert.equal(registeredCommands.length, 1)
  assert.equal(registeredCommands[0].name, 'jobs')
  // DSH 0.2.x 命令契约：handler 而非 execute。
  assert.ok(typeof registeredCommands[0].handler === 'function', 'command must declare handler')
  assert.equal(registeredCommands[0].execute, undefined, 'command must not use legacy execute')
  assert.equal(registeredSkills.length, 1)
  assert.equal(registeredSkills[0].name, 'find-jobs')

  const doc = await remote.doctor()
  assert.equal(doc.playwright, false)
  assert.ok(typeof doc.profileDir === 'string' && doc.profileDir.length > 0)

  const cmdOut = await registeredCommands[0].handler({ rawInput: 'doctor' })
  assert.equal(cmdOut.kind, 'success')
  assert.match(cmdOut.text, /"playwright": false/)
})

test('dsh-jobs package.json and locales satisfy DSH marketplace discovery contract', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
  for (const kw of ['dsh', 'dsh-plugin', 'dsh-plugins', 'deepseek-harness', 'cordis-plugin']) {
    assert.ok(pkg.keywords.includes(kw), `missing discovery keyword ${kw}`)
  }
  assert.equal(pkg.icon, './icon.svg')
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh?.client?.platform, 'web')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports['./cordis.patch.yml'], './cordis.patch.yml')

  const zh = JSON.parse(readFileSync(join(ROOT, 'locale/zh.json'), 'utf8'))
  const en = JSON.parse(readFileSync(join(ROOT, 'locale/en.json'), 'utf8'))
  assert.ok(zh.meta?.title && zh.meta?.description)
  assert.ok(en.meta?.title && en.meta?.description)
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
  // 当前 DSH 的 client→host RPC 通道：connection.rpc.call('/api', 'jobsearch/<method>')。
  // namespace 必须是 jobsearch：DSH 内置 Service 已占用 `jobs`。
  assert.match(content, /jobsearch\/\$\{method\}/)
  assert.match(content, /rpc\.call/)
  // Gateway 参数 wire 是 `request`：payload 必须包成 { args: { request } }，否则 remote 收到空请求。
  assert.match(content, /args: \{ request: payload \?\? null \}/)
  assert.doesNotMatch(content, /conn\.call\(|conn\.request\(|conn\.remote/)
})
