import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { apply, name } from '../index.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

test('dsh-jobs host plugin registers 13 agent tools, /jobs command, bundled skill, and runs engine commands', async () => {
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
  assert.equal(toolNames.length, 13, 'must register all 13 agent tools')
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
    'jobs_resume_list',
    'jobs_resume_get',
    'jobs_resume_save',
    'jobs_resume_delete',
  ]) {
    assert.ok(toolNames.includes(expected), `missing tool ${expected}`)
  }
  const searchTool = registeredTools.find((t) => t.name === 'jobs_search')
  for (const param of ['industry', 'scale', 'stage', 'area', 'jobType', 'maxScrolls', 'minPerPlatform', 'allowPublicSamples']) {
    assert.ok(searchTool.parameters.properties[param], `jobs_search must expose ${param}`)
  }
  const openBrowserTool = registeredTools.find((t) => t.name === 'jobs_open_browser')
  assert.deepEqual(openBrowserTool.parameters.properties.purpose.enum, ['login', 'verify', 'search', 'reopen'])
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
  assert.equal(pkg.icon, './icon.png')
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh?.client?.platform, 'web')
  assert.ok(pkg.dsh?.client?.inject?.includes('@deepseek-ai/dsh-client-ui-workspace'), 'client must inject uiWorkspace for session chat')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports['./cordis.patch.yml'], './cordis.patch.yml')

  const zh = JSON.parse(readFileSync(join(ROOT, 'locale/zh.json'), 'utf8'))
  const en = JSON.parse(readFileSync(join(ROOT, 'locale/en.json'), 'utf8'))
  assert.ok(zh.meta?.title && zh.meta?.description)
  assert.ok(en.meta?.title && en.meta?.description)
})

test('dsh-jobs ships valid cordis.patch.yml, SKILL.md, icon.png, and bundled engine', () => {
  const patch = readFileSync(join(ROOT, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /name: dsh-jobs/)
  // find-jobs skill logo shipped as package icon (PNG, must stay under 256 KiB).
  const iconPng = readFileSync(join(ROOT, 'icon.png'))
  assert.ok(iconPng.length > 0 && iconPng.length <= 256 * 1024, 'icon.png must be within the 256 KiB limit')
  assert.equal(existsSync(join(ROOT, 'lib/jobs-engine.cjs')), true)
  assert.equal(existsSync(join(ROOT, 'lib/store.js')), true)

  const skill = readFileSync(join(ROOT, 'skills/find-jobs/SKILL.md'), 'utf8')
  assert.match(skill, /capture_timeout/)
  assert.match(skill, /rendered_dom/)
  assert.match(skill, /部分覆盖/)
})

test('dsh-jobs remote exposes cache & resume RPCs and dedupes job sightings by URL', async (t) => {
  const { JobsRemoteCore } = await import('../lib/remote.js')
  const dir = mkdtempSync(join(tmpdir(), 'dsh-jobs-store-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const jobs = [
    { jobDetail: 'https://www.zhipin.com/job_detail/abc.html', source: 'zhipin', title: '前端工程师', company: 'A 公司', salary: '30-50K', address: '北京' },
    { jobDetail: 'https://www.zhipin.com/job_detail/abc.html', source: 'zhipin', title: '前端工程师', company: 'A 公司' },
    { jobDetail: 'https://www.liepin.com/job/1931234567.shtml', source: 'liepin', title: '架构师', company: 'B 公司' },
  ]
  const seenPayloads = []
  const engineStub = {
    dataDir: dir,
    defaultCity: '北京',
    defaultAccountId: 'personal',
    run: async (command, payload) => {
      seenPayloads.push({ command, payload })
      if (command === 'search') return { jobs }
      if (command === 'detail') {
        if (payload.url.includes('fail')) return { status: 'login_required', platform: 'zhipin' }
        return { status: 'ok', platform: 'zhipin', detail: { jobDescription: '岗位职责……' } }
      }
      if (command === 'prepare-apply') {
        if (payload.url.includes('fail')) return { ok: false, error: 'invalid url' }
        return { status: 'prepared' }
      }
      if (command === 'login-status') {
        return { browser: { connected: true }, platforms: [{ platform: 'zhipin' }, { platform: 'liepin' }] }
      }
      if (command === 'watch-check') {
        return {
          watchId: 'abc123456789',
          newJobs: [],
          sources: [
            { source: 'zhipin', status: 'ok', count: 10 },
            { source: 'liepin', status: 'login_required', count: 0 },
          ],
        }
      }
      return {}
    },
  }
  const core = new JobsRemoteCore(engineStub)
  for (const m of ['cacheList', 'cacheGet', 'cacheRemove', 'cacheClear', 'resumeList', 'resumeGet', 'resumeSave', 'resumeDelete', 'watchConditionList', 'watchConditionSave', 'watchConditionDelete', 'watchConditionRun']) {
    assert.equal(typeof core[m], 'function', `missing remote method ${m}`)
  }

  // search interception awaits cache write (no setImmediate race needed)
  await core.search({ keyword: '前端' })
  let list = await core.cacheList()
  assert.equal(list.total, 2, 'same-URL jobs must collapse to one record')
  assert.equal(list.jobs.find((j) => j.url === jobs[0].jobDetail).seenCount, 2)
  assert.ok(list.jobs.every((j) => j.updatedAt && j.firstSeenAt), 'cache entries must carry firstSeenAt/updatedAt')
  assert.ok(list.jobs.every((j) => j.jd === undefined), 'cacheList must not ship full JD payloads')

  // nationwide search (city: "") must NOT be forced to defaultCity
  await core.search({ keyword: '前端', city: '' })
  assert.equal(seenPayloads.at(-1).payload.city, '')

  // profileStatus with platform defaults accountId; loginStatus filters by platform
  await core.profileStatus({ platform: 'zhipin' })
  assert.equal(seenPayloads.at(-1).payload.accountId, 'personal')
  const filteredLogin = await core.loginStatus({ platform: 'zhipin' })
  assert.deepEqual(filteredLogin.platforms.map((p) => p.platform), ['zhipin'])

  // watchCheck always surfaces coverageSummary and respects city: ""
  const watchRes = await core.watchCheck({ keyword: '前端', city: '' })
  assert.equal(seenPayloads.at(-1).payload.city, '')
  assert.equal(watchRes.coverageSummary.status, 'partial')
  assert.deepEqual(watchRes.coverageSummary.coveredPlatforms, ['zhipin'])
  assert.deepEqual(watchRes.coverageSummary.uncoveredPlatforms, ['liepin'])

  // detail interception caches JD on ok, and must NOT pollute cache on login_required
  await core.detail({ url: jobs[0].jobDetail })
  const got = await core.cacheGet({ url: jobs[0].jobDetail })
  assert.equal(got.hasJd, true)
  assert.match(got.jd, /岗位职责/)
  await core.detail({ url: 'https://www.zhipin.com/job_detail/fail.html' })
  assert.equal((await core.cacheGet({ url: 'https://www.zhipin.com/job_detail/fail.html' })).ok, false)

  // failed prepareApply must NOT write appliedAt into cache
  await core.prepareApply({ platform: 'zhipin', url: 'https://www.zhipin.com/job_detail/fail.html', title: 'Bad' })
  assert.equal((await core.cacheGet({ url: 'https://www.zhipin.com/job_detail/fail.html' })).ok, false)

  // resumes round-trip + preserve type/scenario on update + infer type when omitted
  const saved = await core.resumeSave({ name: 'AI 工程师简历', scenario: 'AI 岗', html: '<html><body>hi</body></html>' })
  assert.ok(typeof saved.id === 'string' && saved.id.length > 0)
  assert.equal(saved.type, '技术岗', 'must infer 技术岗 when type omitted')
  let resumes = await core.resumeList()
  assert.equal(resumes.total, 1)
  assert.equal(resumes.resumes[0].html, undefined, 'resumeList must not ship html bodies')
  assert.equal(resumes.resumes[0].type, '技术岗')
  assert.equal(resumes.resumes[0].textChars, 2)
  assert.ok(resumes.resumes[0].atsScore < 70, 'short placeholder resume should not look ATS-ready')
  assert.ok(resumes.resumes[0].atsIssues.length > 0)
  const full = await core.resumeGet({ id: saved.id })
  assert.equal(full.type, '技术岗')
  assert.match(full.html, /<body>hi<\/body>/)
  const saved2 = await core.resumeSave({ id: saved.id, name: 'AI 工程师简历 v2', html: '<html><body>v2</body></html>' })
  assert.equal(saved2.type, '技术岗', 'updating without type must preserve existing type')
  assert.equal(saved2.scenario, 'AI 岗', 'updating without scenario must preserve existing scenario')
  resumes = await core.resumeList()
  assert.equal(resumes.total, 1, 'resave must update, not duplicate')
  await core.resumeDelete({ id: saved2.id })
  assert.equal((await core.resumeList()).total, 0)

  // JobsStore.mutate must propagate errors instead of swallowing them
  await assert.rejects(() => core.store.saveWatchCondition({}), /巡岗条件需要关键词/)

  // clear & remove
  await core.cacheRemove({ url: jobs[1].jobDetail })
  assert.equal((await core.cacheList()).total, 1)
  await core.cacheClear()
  assert.equal((await core.cacheList()).total, 0)
})

function createScheduleStub() {
  const tasks = new Map()
  let seq = 0
  const nowIso = () => new Date(Date.now() + 3_600_000).toISOString()
  return {
    tasks,
    async create(req) {
      const id = `schedule-test-${++seq}`
      const task = {
        id,
        title: req.title,
        prompt: req.prompt,
        timing: req.timing,
        target: { kind: 'new_once', sessionId: `session-test-${seq}` },
        status: 'active',
        scheduledAt: nowIso(),
      }
      tasks.set(id, task)
      return task
    },
    async view({ id }) {
      return tasks.get(id) ?? { id, code: 'schedule_not_found' }
    },
    async edit(req) {
      const task = tasks.get(req.id)
      if (!task) return { id: req.id, code: 'schedule_not_found' }
      if (req.action === 'delete') {
        tasks.delete(req.id)
        return { id: req.id, deleted: true }
      }
      const patch = req.patch ?? {}
      if (patch.title !== undefined) task.title = patch.title
      if (patch.prompt !== undefined) task.prompt = patch.prompt
      if (patch.timing !== undefined) task.timing = patch.timing
      if (patch.active === false) task.status = 'paused'
      if (patch.active === true) task.status = 'active'
      task.scheduledAt = task.status === 'active' ? nowIso() : task.scheduledAt
      return task
    },
    async run({ id }) {
      return tasks.get(id) ?? { id, code: 'schedule_not_found' }
    },
  }
}

test('watch conditions bind to DSH Schedule (daily/weekly only) and trigger the LLM task', async (t) => {
  const { JobsRemoteCore } = await import('../lib/remote.js')
  const dir = mkdtempSync(join(tmpdir(), 'dsh-jobs-watch-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const engineStub = {
    dataDir: dir,
    defaultCity: '北京',
    defaultAccountId: 'personal',
    calls: [],
    run: async (command) => {
      engineStub.calls.push(command)
      return {}
    },
  }
  const schedule = createScheduleStub()
  const core = new JobsRemoteCore(engineStub, undefined, () => schedule)

  const saved = await core.watchConditionSave({
    keyword: 'FDE', city: '北京', platforms: ['zhipin', 'liepin'],
    frequency: 'daily', time: '09:30', timeZone: 'Asia/Shanghai',
  })
  assert.equal(saved.ok, true)
  assert.ok(typeof saved.condition.id === 'string')
  assert.equal(saved.condition.enabled, true)
  assert.equal(saved.condition.time, '09:30')
  assert.ok(saved.condition.scheduleId, 'condition must persist a DSH schedule id')
  assert.equal(saved.condition.scheduleStatus, 'active')
  assert.ok(Date.parse(saved.condition.nextRunAt) > Date.now(), 'daily condition must have a future nextRunAt')
  const task = schedule.tasks.get(saved.condition.scheduleId)
  assert.equal(task.timing.kind, 'daily')
  assert.equal(task.timing.daily.time, '09:30:00.000')
  assert.match(task.prompt, /jobs_watch_check/)

  let list = await core.watchConditionList()
  assert.equal(list.scheduleReady, true)
  assert.equal(list.total, 1)
  assert.equal(list.conditions[0].keyword, 'FDE')
  assert.equal(list.conditions[0].city, '北京')
  assert.equal(list.conditions[0].scheduleStatus, 'active')

  const paused = await core.watchConditionSave({ id: saved.condition.id, enabled: false })
  assert.equal(paused.condition.enabled, false)
  assert.equal(paused.condition.nextRunAt, null, 'paused condition must not have nextRunAt')
  assert.equal(schedule.tasks.get(saved.condition.scheduleId).status, 'paused')

  // Fallback recreate when existing schedule disappeared must still honor enabled: false
  schedule.tasks.delete(saved.condition.scheduleId)
  const pausedRecreated = await core.watchConditionSave({ id: saved.condition.id, enabled: false })
  assert.equal(pausedRecreated.condition.enabled, false)
  assert.equal(schedule.tasks.get(pausedRecreated.condition.scheduleId).status, 'paused')

  const weekly = await core.watchConditionSave({
    id: saved.condition.id, frequency: 'weekly', time: '18:00', weekdays: [1, 3], enabled: true,
  })
  assert.equal(weekly.condition.frequency, 'weekly')
  assert.deepEqual(weekly.condition.weekdays, [1, 3])
  const weeklyTask = schedule.tasks.get(weekly.condition.scheduleId)
  assert.equal(weeklyTask.timing.kind, 'weekly')
  assert.deepEqual(weeklyTask.timing.weekly.weekdays, [1, 3])
  assert.equal(weeklyTask.status, 'active')

  const run = await core.watchConditionRun({ id: saved.condition.id })
  assert.equal(run.ok, true)
  assert.equal(run.result.triggered, true)
  assert.equal(engineStub.calls.length, 0, 'manual patrol must go through DSH Schedule + LLM, not the engine directly')
  list = await core.watchConditionList()
  assert.equal(list.conditions[0].lastStatus, 'triggered')

  const removed = await core.watchConditionDelete({ id: saved.condition.id })
  assert.equal(removed.removed, true)
  assert.equal(removed.scheduleDeleted, true)
  assert.equal(schedule.tasks.size, 0)
  assert.equal((await core.watchConditionList()).total, 0)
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
