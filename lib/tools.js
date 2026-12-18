/**
 * dsh-jobs — DSH Agent tool definitions.
 *
 * Exposes job search, detail, browser/profile status, login monitor,
 * application tracking, and watch-loop tools directly to DSH agents.
 *
 * Tool contract follows the current DSH host (0.2.x): every definition must
 * declare `parameters` plus `output: { schema, render }`, and `execute`
 * returns the canonical value (validated against `output.schema`); `render`
 * projects it into content blocks for the model. Definitions without
 * `output` make `tools.register` throw and the plugin fiber fails.
 *
 * @module lib/tools.js
 */

const OUTPUT_SCHEMA = { type: 'object', additionalProperties: true }
const renderJson = (args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }]

export function buildToolDefinitions(remote) {
  return [
    {
      name: 'jobs_search',
      description: '从 BOSS 直聘、猎聘、51job、智联招聘原站实时搜索职位（裸 CDP 复用用户真实浏览器，零 Playwright / 零 Runtime 域）。BOSS 采用暖页末响应去降级 + 滚动自动加载 + 8 维服务端原生筛选；猎聘/51job/智联自动翻页收敛；自动区分 login_required 与 capture_timeout/parse_empty，抓包失败时自动降级读取已渲染 DOM。',
      parameters: {
        type: 'object',
        properties: {
          keyword: { type: 'string', description: '搜索关键词，如 "FDE"、"AI Agent"' },
          city: { type: 'string', description: '城市，如 "北京"、"上海"；传空字符串 "" 表示全国不限城市' },
          platforms: {
            type: 'array',
            items: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
            description: '指定平台，默认全部四站',
          },
          salary: { type: 'string', description: '薪资筛选，如 "20-50K"、"10-20K"、"50K以上"（BOSS 原生 402-407 / 猎聘原生）' },
          workYear: { type: 'string', description: '经验年限筛选，如 "3-5年"、"5-10年"、"应届生"（BOSS 原生 101-108 / 猎聘原生）' },
          education: { type: 'string', description: '学历筛选，如 "本科"、"硕士"、"大专"（BOSS 原生 202-209）' },
          jobType: { type: 'string', description: '职位类型，如 "全职"、"兼职"（BOSS 原生 1901/1903）' },
          industry: { type: 'string', description: '行业筛选（BOSS 原生多选，支持中文如 "互联网,人工智能"、预设 "互联网/AI" 或代码）' },
          scale: { type: 'string', description: '公司规模（BOSS 原生：0-20人 / 20-99人 / 100-499人 / 500-999人 / 1000-9999人 / 10000人以上）' },
          stage: { type: 'string', description: '融资阶段（BOSS 原生：未融资 / 天使轮 / A轮 / B轮 / C轮 / D轮及以上 / 已上市 / 不需要融资）' },
          area: { type: 'string', description: '区县筛选（BOSS 原生多选，如 "海淀,朝阳" 或区县码 "110108,110105"）' },
          page: { type: 'integer', minimum: 1, maximum: 25 },
          maxPages: { type: 'integer', minimum: 1, maximum: 25, description: '猎聘/51job 点击翻页、智联逐页导航最大页数（默认 2，遇无新增自动收敛；51job 深度盘点可传 8~25）' },
          maxScrolls: { type: 'integer', minimum: 0, maximum: 40, description: 'BOSS 滚动加载次数（默认 3 次约 45-60 条；深度调研传 10-20 可拿 150-240+ 条）' },
          minPerPlatform: { type: 'integer', minimum: 1, maximum: 300, description: '期望每平台至少采集的去重岗位数' },
          allowPublicSamples: { type: 'boolean', description: '无浏览器/未登录时是否允许自动走公开页样本降级' },
          autoOpenBrowser: { type: 'boolean', description: '浏览器已关闭且存在持久化 profile 时是否自动重开' },
        },
        required: ['keyword'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 500_000,
      async execute(input) {
        return await remote.search(input)
      },
    },
    {
      name: 'jobs_detail',
      description: '读取指定官方职位链接的完整 JD 详情（复用真实浏览器裸 CDP）。',
      parameters: {
        type: 'object',
        properties: {
          url: { type: 'string', description: '官方职位详情 URL' },
        },
        required: ['url'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 60_000,
      async execute(input) {
        return await remote.detail(input)
      },
    },
    {
      name: 'jobs_login_status',
      description: '检查四平台登录状态并梳理登录前后 cookie 变化：按实测凭证规则判定登录（BOSS 直聘 wt2、猎聘 liepin_login_valid、智联 at/rt/zp_passport_bc、51job 登录时学习的新增会话 cookie），与上次基线对比输出新增/变化/消失的 cookie（credential=true 表示命中凭证规则）。首次调用自动建立基线（登录前状态），登录后再调用即输出变化；baseline=reset 重设基线。',
      parameters: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'], description: '只看某平台；省略为全部' },
          baseline: { type: 'string', enum: ['reset'], description: 'reset=重设 cookie 基线（用于登录前建立基线或清掉旧基线）' },
        },
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.loginStatus(input ?? {})
      },
    },
    {
      name: 'jobs_profile_status',
      description: '查看本机真实浏览器 CDP 连接状态、持久化 profile 以及四站 Cookie 线索（注意：Cookie 线索不是最终仲裁，页面真实渲染状态优先）。',
      parameters: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          accountId: { type: 'string' },
        },
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.profileStatus(input ?? {})
      },
    },
    {
      name: 'jobs_login',
      description: '在持久化 profile 的真实浏览器中打开招聘平台官方登录页并监听登录完成（仅前台交互使用，定时任务禁止阻塞调用）。',
      parameters: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          waitSeconds: { type: 'integer', minimum: 0, maximum: 600 },
        },
        required: ['platform'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 620_000,
      async execute(input) {
        return await remote.login(input)
      },
    },
    {
      name: 'jobs_open_browser',
      description: '按原持久化 profile 打开或置前真实浏览器，用于重开已关闭的浏览器或处理原站安全验证。',
      parameters: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          url: { type: 'string' },
          purpose: { type: 'string', enum: ['login', 'verify', 'search', 'reopen'] },
        },
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 60_000,
      async execute(input) {
        return await remote.openBrowser(input ?? {})
      },
    },
    {
      name: 'jobs_applications',
      description: '查看本地投递追踪列表（按平台与 accountId 分页读取）。',
      parameters: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          accountId: { type: 'string' },
          offset: { type: 'integer', minimum: 0 },
        },
        required: ['platform'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.applications(input)
      },
    },
    {
      name: 'jobs_prepare_apply',
      description: '为目标岗位在本地建档待投递（prepared），便于后续在原站核对提交与追踪。',
      parameters: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          accountId: { type: 'string' },
          url: { type: 'string' },
          title: { type: 'string' },
          company: { type: 'string' },
          resumeVersion: { type: 'string' },
        },
        required: ['platform', 'url', 'title'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.prepareApply(input)
      },
    },
    {
      name: 'jobs_watch_check',
      description: '按关键词、城市和平台检查新职位变化（首次建立基线，之后增量提醒；返回 coverageSummary 标明完整/部分覆盖及未覆盖平台）。',
      parameters: {
        type: 'object',
        properties: {
          keyword: { type: 'string' },
          city: { type: 'string', description: '城市；传空字符串 "" 表示全国不限城市' },
          platforms: {
            type: 'array',
            items: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          },
        },
        required: ['keyword'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 260_000,
      async execute(input) {
        return await remote.watchCheck(input)
      },
    },
    {
      name: 'jobs_resume_list',
      description: '查看本地简历列表（名称、类型、适用场景、字数、ATS 就绪度、更新时间）。',
      parameters: { type: 'object', properties: {} },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute() {
        return await remote.resumeList()
      },
    },
    {
      name: 'jobs_resume_get',
      description: '读取指定简历的完整 HTML 内容。',
      parameters: {
        type: 'object',
        properties: { id: { type: 'string', description: '简历 ID' } },
        required: ['id'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.resumeGet(input)
      },
    },
    {
      name: 'jobs_resume_save',
      description: '保存简历（新建或更新），传入 HTML 内容。会话中创建/编辑简历后可通过此工具落盘。',
      parameters: {
        type: 'object',
        properties: {
          id: { type: 'string', description: '简历 ID（更新时必填，新建时可省略自动生成）' },
          name: { type: 'string', description: '简历名称' },
          type: { type: 'string', description: '简历类型，如 "技术岗" / "产品岗" / "管理岗" / "通用"' },
          scenario: { type: 'string', description: '适用场景，如 "外企/管理岗"' },
          html: { type: 'string', description: '简历 HTML 源码' },
        },
        required: ['name', 'html'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.resumeSave(input)
      },
    },
    {
      name: 'jobs_resume_delete',
      description: '删除本地简历。',
      parameters: {
        type: 'object',
        properties: { id: { type: 'string', description: '简历 ID' } },
        required: ['id'],
      },
      output: { schema: OUTPUT_SCHEMA, render: renderJson },
      timeoutMs: 30_000,
      async execute(input) {
        return await remote.resumeDelete(input)
      },
    },
  ]
}
