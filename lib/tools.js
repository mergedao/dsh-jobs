/**
 * dsh-jobs — DSH Agent tool definitions.
 *
 * Exposes job search, detail, browser/profile status, login monitor,
 * application tracking, and watch-loop tools directly to DSH agents.
 *
 * @module lib/tools.js
 */

function toText(result) {
  return JSON.stringify(result, null, 2)
}

export function buildToolDefinitions(remote) {
  return [
    {
      name: 'jobs_search',
      description: '从 BOSS 直聘、猎聘、51job、智联招聘原站实时搜索职位（裸 CDP 复用用户真实浏览器，零 Playwright；自动区分 login_required 与 capture_timeout/parse_empty，抓包失败时自动降级读取已渲染 DOM）。',
      inputSchema: {
        type: 'object',
        properties: {
          keyword: { type: 'string', description: '搜索关键词，如 "FDE"、"前端架构师"' },
          city: { type: 'string', description: '城市，如 "北京"、"上海"' },
          platforms: {
            type: 'array',
            items: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
            description: '指定平台，默认全部四站',
          },
          salary: { type: 'string', description: '薪资筛选，如 "30-50K"' },
          workYear: { type: 'string', description: '经验年限筛选，如 "5-10年"' },
          education: { type: 'string', description: '学历筛选，如 "本科"' },
          page: { type: 'integer', minimum: 1, maximum: 10 },
          maxPages: { type: 'integer', minimum: 1, maximum: 5 },
          autoOpenBrowser: { type: 'boolean', description: '浏览器已关闭且存在持久化 profile 时是否自动重开' },
        },
        required: ['keyword'],
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.search(input)) }] }
      },
    },
    {
      name: 'jobs_detail',
      description: '读取指定官方职位链接的完整 JD 详情（复用真实浏览器裸 CDP）。',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: '官方职位详情 URL' },
        },
        required: ['url'],
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.detail(input)) }] }
      },
    },
    {
      name: 'jobs_profile_status',
      description: '查看本机真实浏览器 CDP 连接状态、持久化 profile 以及四站 Cookie 线索（注意：Cookie 线索不是最终仲裁，页面真实渲染状态优先）。',
      inputSchema: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          accountId: { type: 'string' },
        },
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.profileStatus(input ?? {})) }] }
      },
    },
    {
      name: 'jobs_login',
      description: '在持久化 profile 的真实浏览器中打开招聘平台官方登录页并监听登录完成（仅前台交互使用，定时任务禁止阻塞调用）。',
      inputSchema: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          waitSeconds: { type: 'integer', minimum: 0, maximum: 600 },
        },
        required: ['platform'],
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.login(input)) }] }
      },
    },
    {
      name: 'jobs_open_browser',
      description: '按原持久化 profile 打开或置前真实浏览器，用于重开已关闭的浏览器或处理原站安全验证。',
      inputSchema: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          url: { type: 'string' },
          purpose: { type: 'string' },
        },
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.openBrowser(input ?? {})) }] }
      },
    },
    {
      name: 'jobs_applications',
      description: '查看本地投递追踪列表（按平台与 accountId 分页读取）。',
      inputSchema: {
        type: 'object',
        properties: {
          platform: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          accountId: { type: 'string' },
          offset: { type: 'integer', minimum: 0 },
        },
        required: ['platform'],
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.applications(input)) }] }
      },
    },
    {
      name: 'jobs_prepare_apply',
      description: '为目标岗位在本地建档待投递（prepared），便于后续在原站核对提交与追踪。',
      inputSchema: {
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
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.prepareApply(input)) }] }
      },
    },
    {
      name: 'jobs_watch_check',
      description: '按关键词、城市和平台检查新职位变化（首次建立基线，之后增量提醒；返回 coverageSummary 标明完整/部分覆盖及未覆盖平台）。',
      inputSchema: {
        type: 'object',
        properties: {
          keyword: { type: 'string' },
          city: { type: 'string' },
          platforms: {
            type: 'array',
            items: { type: 'string', enum: ['zhipin', 'liepin', '51job', 'zhaopin'] },
          },
        },
        required: ['keyword'],
      },
      async execute(input) {
        return { content: [{ type: 'text', text: toText(await remote.watchCheck(input)) }] }
      },
    },
  ]
}
