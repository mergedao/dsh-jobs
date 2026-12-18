import * as React from 'react'
import { JobsMark } from './brand-mark'

type Platform = 'zhipin' | 'liepin' | '51job' | 'zhaopin'
type TabId = 'search' | 'watch' | 'applications' | 'cache' | 'resumes'

const PLATFORMS: { id: Platform; short: string; label: string }[] = [
  { id: 'zhipin', short: 'BOSS', label: 'BOSS 直聘' },
  { id: 'liepin', short: '猎聘', label: '猎聘' },
  { id: '51job', short: '51job', label: '前程无忧' },
  { id: 'zhaopin', short: '智联', label: '智联招聘' },
]

const QUICK_SEARCHES = [
  { keyword: 'FDE', city: '北京' },
  { keyword: 'AI Agent 工程师', city: '上海' },
  { keyword: '前端架构师', city: '杭州' },
  { keyword: '产品经理 AI', city: '深圳' },
]

const TABS: { id: TabId; label: string }[] = [
  { id: 'search', label: '找工作' },
  { id: 'watch', label: '巡岗' },
  { id: 'applications', label: '投递追踪' },
  { id: 'cache', label: '我的职位' },
  { id: 'resumes', label: '我的简历' },
]

const WATCH_CYCLES = [
  { id: 'daily', label: '每天' },
  { id: 'weekly', label: '每周' },
]

const WEEKDAYS = [
  { id: 1, label: '一' },
  { id: 2, label: '二' },
  { id: 3, label: '三' },
  { id: 4, label: '四' },
  { id: 5, label: '五' },
  { id: 6, label: '六' },
  { id: 7, label: '日' },
]

const RESUME_TYPES = ['技术岗', '产品岗', '设计岗', '运营岗', '管理岗', '通用']

const CACHE_PAGE_SIZE = 20
const MAX_COMPARE_JOBS = 20

type IconProps = { size?: number }

function IconChat({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  )
}

function IconFile({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
    </svg>
  )
}

function IconBookmarkPlus({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      <path d="M12 7v6M9 10h6" />
    </svg>
  )
}

function IconExternal({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14L21 3" />
    </svg>
  )
}

function IconMore({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
      <circle cx="19" cy="12" r="1.2" />
    </svg>
  )
}

function IconTrash({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  )
}

function IconChevronLeft({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function IconChevronRight({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
}

function IconRefresh({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
    </svg>
  )
}

function IconPlus({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function IconEdit({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  )
}

function IconPause({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 5v14M16 5v14" />
    </svg>
  )
}

function IconPlay({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4l13 8-13 8z" />
    </svg>
  )
}

function IconClock({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

export type RpcCaller = (method: string, payload?: Record<string, unknown>) => Promise<any>
export type SessionOpener = (prompt: string) => void

function platformShort(id: string): string {
  return PLATFORMS.find((p) => p.id === id)?.short ?? id
}

function fmtDateTime(iso?: string | null): string {
  return iso ? String(iso).slice(0, 16).replace('T', ' ') : '—'
}

function fmtWhen(iso?: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
}

function weekdaysLabel(value?: number[]): string {
  const list = Array.isArray(value) ? value : []
  if (list.length === 1) return `周${WEEKDAYS.find((d) => d.id === list[0])?.label ?? list[0]}`
  if (list.length === 5 && [1, 2, 3, 4, 5].every((d) => list.includes(d))) return '工作日'
  return `周${list.map((d) => WEEKDAYS.find((x) => x.id === d)?.label ?? d).join('、')}`
}

function watchFrequencyLabel(c: any): string {
  const time = c?.time || '09:00'
  if (c?.frequency === 'weekly') return `每周 · ${weekdaysLabel(c?.weekdays)} ${time}`
  return `每天 ${time}`
}

function watchStatusText(c: any): string {
  if (c?.scheduleStatus === 'missing') return '定时任务已失效，请重新保存'
  if (c?.scheduleStatus === 'error') return c.scheduleError || '任务状态读取失败'
  if (c?.scheduleStatus === 'ended') return '任务已结束'
  if (!c?.enabled) return '已暂停'
  if (c?.lastRunAt) return `上次触发 ${fmtWhen(c.lastRunAt)}`
  return '等待首次执行'
}

/** 缓存列表用短日期：12-02 08:13（完整时间放在 title 里）。 */
function fmtCacheTime(iso?: string | null): string {
  return iso ? String(iso).slice(5, 16).replace('T', ' ') : '—'
}

function sourceStatusInfo(src: any): { text: string; tone: 'ok' | 'warn' | 'err'; actionKind?: 'login' | 'verify' | 'retry' } {
  const st = String(src?.status ?? 'unknown')
  if (st === 'ok') return { text: `${src.count ?? 0}`, tone: 'ok' }
  if (st === 'empty') return { text: '0', tone: 'ok' }
  if (st === 'login_required') return { text: '需登录', tone: 'err', actionKind: 'login' }
  if (st === 'access_restricted') return { text: '需验证', tone: 'warn', actionKind: 'verify' }
  if (st === 'capture_timeout') return { text: '超时', tone: 'warn', actionKind: 'retry' }
  if (st === 'rate_limited') return { text: '频控', tone: 'warn', actionKind: 'retry' }
  if (st === 'capture_failed' || st === 'parse_empty') return { text: '未取到', tone: 'warn', actionKind: 'retry' }
  return { text: '未取到', tone: 'warn', actionKind: 'retry' }
}

/** 拼装“打开会话”的预填内容：当前职位的完整上下文。 */
function buildSessionPrompt(job: any, jd?: string | null): string {
  const url = job?.jobDetail ?? job?.url ?? ''
  const lines = [
    '我想围绕这个职位和你聊聊：',
    `- 职位：${job?.title ?? '未知职位'}`,
    job?.company ? `- 公司：${job.company}` : null,
    job?.salary ? `- 薪资：${job.salary}` : null,
    job?.address ? `- 地址：${job.address}` : null,
    job?.source ? `- 平台：${platformShort(job.source)}` : null,
    url ? `- 链接：${url}` : null,
  ].filter(Boolean)
  const jdText = typeof jd === 'string' ? jd.trim() : ''
  if (jdText) {
    lines.push(`- 已有 JD：\n${jdText.length > 4000 ? `${jdText.slice(0, 4000)}…` : jdText}`)
  } else {
    lines.push('- 当前只有基础信息，没有 JD 正文。')
  }
  lines.push('')
  lines.push('读取职位详情的要求：')
  if (jdText) {
    lines.push(`1. 上面已附 JD；如果需要核对原站最新内容或补充信息，调用 jobs_detail${url ? `（url 用 ${url}）` : ''}。`)
  } else {
    lines.push(`1. 当前没有 JD，必须先调用 jobs_detail 读取完整 JD${url ? `（url 用 ${url}）` : ''}，拿到后再分析。`)
  }
  lines.push('2. 如果 jobs_detail 返回 login_required、access_restricted 或 browser_required，必须调用 jobs_open_browser 打开我的真实浏览器；需要登录时调用 jobs_login，等我登录完成后再重试 jobs_detail。')
  lines.push('3. 不要只凭标题、薪资和链接猜职位要求；没拿到 JD 就说清楚缺什么，不要编造。')
  lines.push('')
  lines.push('请帮我分析：这个职位的匹配度、值得注意的点，以及面试要准备什么。')
  return lines.join('\n')
}

function sanitizeResumeHtml(html: string): string {
  return String(html ?? '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2')
}

function assertRpcOk(res: any, fallback: string) {
  if (res && typeof res === 'object' && res.ok === false) {
    throw new Error(String(res.error || res.message || fallback))
  }
}

function computeCoverageSummary(sources: any[]) {
  const list = Array.isArray(sources) ? sources : []
  const coveredPlatforms = list
    .filter((s: any) => !s?.partial && (s?.status === 'ok' || s?.status === 'empty'))
    .map((s: any) => s.source)
  const uncoveredPlatforms = list
    .filter((s: any) => !coveredPlatforms.includes(s.source))
    .map((s: any) => s.source)
  const countsByPlatform = Object.fromEntries(list.map((s: any) => [s.source, Number(s?.count) || 0]))
  return {
    status: coveredPlatforms.length === list.length && list.length > 0 ? 'full' : coveredPlatforms.length > 0 ? 'partial' : 'none',
    coveredPlatforms,
    uncoveredPlatforms,
    countsByPlatform,
  }
}

/** 面板级错误边界：任何渲染错误只影响本面板，不再白掉整个 GUI。 */
export class PanelBoundary extends React.Component<{ children: React.ReactNode }, { err: unknown }> {
  state = { err: null as unknown }
  static getDerivedStateFromError(err: unknown) {
    return { err }
  }
  componentDidCatch(err: unknown) {
    try { console.error('[dsh-jobs] panel render error:', err) } catch { /* ignore */ }
  }
  render() {
    if (this.state.err) {
      return (
        <div className="dj-empty">
          <div className="dj-empty-title">面板出错了</div>
          <div className="dj-empty-sub">{String((this.state.err as any)?.message ?? this.state.err)}</div>
          <button className="dj-btn is-primary" onClick={() => this.setState({ err: null })}>重试</button>
        </div>
      )
    }
    return this.props.children
  }
}

export function JobsApp({ callRpc, openSession }: { callRpc: RpcCaller; openSession?: SessionOpener }) {
  // tab 持久化到 sessionStorage：切换面板再回来保持上次选中的页签。
  const [tab, setTab] = React.useState<TabId>(() => {
    try {
      const saved = sessionStorage.getItem('dsh-jobs.tab.v2')
      if (saved && TABS.some((t) => t.id === saved)) return saved as TabId
    } catch { /* ignore */ }
    return 'search'
  })
  React.useEffect(() => {
    try { sessionStorage.setItem('dsh-jobs.tab.v2', tab) } catch { /* ignore */ }
  }, [tab])

  const [keyword, setKeyword] = React.useState('')
  const [city, setCity] = React.useState('北京')
  const [salary, setSalary] = React.useState('')
  const [workYear, setWorkYear] = React.useState('')
  const [education, setEducation] = React.useState('')
  const [industry, setIndustry] = React.useState('')
  const [area, setArea] = React.useState('')
  const [maxScrolls, setMaxScrolls] = React.useState('')
  const [showFilters, setShowFilters] = React.useState(false)
  const [selectedPlatforms, setSelectedPlatforms] = React.useState<Platform[]>(['zhipin', 'liepin', '51job', 'zhaopin'])

  const [loading, setLoading] = React.useState(false)
  const [detailLoading, setDetailLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  const [searchRes, setSearchRes] = React.useState<any>(null)
  const [selectedUrl, setSelectedUrl] = React.useState<string | null>(null)
  const [detailCache, setDetailCache] = React.useState<Record<string, any>>({})

  const [watchConditionsRes, setWatchConditionsRes] = React.useState<any>(null)
  const [watchSaveOpen, setWatchSaveOpen] = React.useState(false)
  const [watchEditingId, setWatchEditingId] = React.useState<string | null>(null)
  const [watchFrequency, setWatchFrequency] = React.useState('daily')
  const [watchTime, setWatchTime] = React.useState('09:00')
  const [watchWeekdays, setWatchWeekdays] = React.useState<number[]>([1])
  const [watchTimeZone] = React.useState(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai' } catch { return 'Asia/Shanghai' }
  })
  const [watchDeleteId, setWatchDeleteId] = React.useState<string | null>(null)
  const [appPlatform, setAppPlatform] = React.useState<'all' | Platform>('all')
  const [appsRes, setAppsRes] = React.useState<any>(null)

  const [profileRes, setProfileRes] = React.useState<any>(null)
  const [showBrowserModal, setShowBrowserModal] = React.useState(false)

  // 我的职位 / JD 查看
  const [cacheRes, setCacheRes] = React.useState<any>(null)
  const [cacheQuery, setCacheQuery] = React.useState('')
  const [cachePlatform, setCachePlatform] = React.useState<'all' | Platform>('all')
  const [cachePage, setCachePage] = React.useState(1)
  const [selectedCacheUrls, setSelectedCacheUrls] = React.useState<string[]>([])
  const [selectedCacheUrl, setSelectedCacheUrl] = React.useState<string | null>(null)
  const [cacheJdByUrl, setCacheJdByUrl] = React.useState<Record<string, string | null>>({})
  const cachePageSelectRef = React.useRef<HTMLInputElement | null>(null)

  // 我的简历
  const [resumesRes, setResumesRes] = React.useState<any>(null)
  const [resumeQuery, setResumeQuery] = React.useState('')
  const [resumeMenu, setResumeMenu] = React.useState<{ id: string; x: number; y: number } | null>(null)
  const [editing, setEditing] = React.useState<{ id?: string; name: string; type: string; scenario: string; html: string } | null>(null)
  const [resumePreview, setResumePreview] = React.useState<{ name: string; html: string } | null>(null)

  const refreshProfile = React.useCallback(async () => {
    try {
      const res = await callRpc('profileStatus', {})
      setProfileRes(res)
    } catch { /* ignore initial probe error */ }
  }, [callRpc])

  React.useEffect(() => {
    void refreshProfile()
  }, [refreshProfile])

  const refreshWatchConditions = React.useCallback(async () => {
    try {
      const res = await callRpc('watchConditionList', {})
      setWatchConditionsRes(res)
    } catch { /* list is non-critical; keep last snapshot */ }
  }, [callRpc])

  React.useEffect(() => {
    if (tab !== 'watch') return
    void refreshWatchConditions()
    const timer = setInterval(() => { void refreshWatchConditions() }, 60_000)
    return () => clearInterval(timer)
  }, [tab, refreshWatchConditions])

  // 默认自动连接 + 逐站监听登录态。
  // checkedAutoRef 记录本轮已自动检测过的平台：profileStatus 的 loggedIn 恒为
  // "unknown"（只查 cookie 线索），若不记录会因 profileRes 刷新而无限重复检测，
  // 表现为面板持续闪烁。每个平台只自动检测一次；记录持久化到 sessionStorage，
  // 切换面板再回来不会重复触发。
  const AUTO_CHECKED_KEY = 'dsh-jobs.auto-checked.v1'
  // 注意：useRef 不会把初始化函数当工厂调用（不同于 useState），
  // 直接传函数会把函数本身存进 current。用惰性赋值确保 current 是 Set。
  const checkedAutoRef = React.useRef<Set<string> | null>(null)
  if (checkedAutoRef.current === null) {
    let initial = new Set<string>()
    try {
      const saved = sessionStorage.getItem(AUTO_CHECKED_KEY)
      if (saved) initial = new Set(JSON.parse(saved) as string[])
    } catch { /* ignore */ }
    checkedAutoRef.current = initial
  }
  const rememberChecked = (key: string) => {
    checkedAutoRef.current.add(key)
    try { sessionStorage.setItem(AUTO_CHECKED_KEY, JSON.stringify([...checkedAutoRef.current])) } catch { /* ignore */ }
  }
  const appsReqSeqRef = React.useRef(0)
  const previewReqSeqRef = React.useRef(0)
  const cacheJdInFlightRef = React.useRef<Set<string>>(new Set())

  // 静默登录检测：自动监听用，不弹 notice、不走 loading，且使用 checkOnly 避免前台抢焦点。
  const silentLoginCheck = async (platform: Platform) => {
    try {
      await callRpc('login', { platform, waitSeconds: 0, checkOnly: true })
    } catch { /* 静默失败，留给手动重试 */ }
    try { await refreshProfile() } catch { /* ignore */ }
  }
  const silentOpenBrowser = async () => {
    try {
      await callRpc('openBrowser', { purpose: 'reopen' })
      await refreshProfile()
    } catch { /* 静默失败，留给手动打开 */ }
  }
  React.useEffect(() => {
    if (!profileRes) return
    if (!profileRes.managedChromeRunning && profileRes.hasSavedProfile) {
      // 浏览器没连但有历史 profile：自动重开（每个会话只做一次，不污染全局 loading/notice）。
      if (!checkedAutoRef.current.has('__open__')) {
        rememberChecked('__open__')
        void silentOpenBrowser()
      }
      return
    }
    if (!profileRes.managedChromeRunning) return
    // 浏览器已连：逐站检测「有凭证但登录态未确认」且本轮未检测过的平台。
    // 已确认的跳过；无凭证平台留在列表里由用户手动发起登录。
    const pending = (profileRes.platforms ?? []).find((p: any) =>
      p.loginRequired
      && p.loggedIn !== true
      && p.sessionEvidence === 'credential_present'
      && !checkedAutoRef.current.has(p.platform))
    if (pending) {
      rememberChecked(pending.platform)
      void silentLoginCheck(pending.platform)
    }
  }, [profileRes])

  const runAction = async (fn: () => Promise<void>) => {
    setLoading(true)
    setError(null)
    setNotice(null)
    try {
      await fn()
    } catch (err: any) {
      setError(String(err?.message ?? err))
    } finally {
      setLoading(false)
    }
  }

  const executeSearch = (override?: { keyword?: string; city?: string; platforms?: Platform[] }) => runAction(async () => {
    const kw = (override?.keyword ?? keyword).trim()
    const c = (override?.city ?? city).trim()
    const plats = override?.platforms ?? selectedPlatforms
    if (!kw) return
    if (override?.keyword !== undefined) setKeyword(override.keyword)
    if (override?.city !== undefined) setCity(override.city)
    const parsedScrolls = maxScrolls.trim() ? Number(maxScrolls.trim()) : undefined
    const res = await callRpc('search', {
      keyword: kw,
      city: c,
      platforms: plats,
      ...(salary.trim() ? { salary: salary.trim() } : {}),
      ...(workYear.trim() ? { workYear: workYear.trim() } : {}),
      ...(education.trim() ? { education: education.trim() } : {}),
      ...(industry.trim() ? { industry: industry.trim() } : {}),
      ...(area.trim() ? { area: area.trim() } : {}),
      ...(parsedScrolls !== undefined && Number.isInteger(parsedScrolls) && parsedScrolls >= 0 && parsedScrolls <= 40
        ? { maxScrolls: parsedScrolls }
        : {}),
    })
    assertRpcOk(res, '搜索职位失败')
    setSearchRes((prev: any) => {
      if (override?.platforms && prev?.jobs) {
        const replaced = new Set(override.platforms)
        const keptJobs = (prev.jobs ?? []).filter((j: any) => !replaced.has(j.source))
        const keptSources = (prev.sources ?? []).filter((s: any) => !replaced.has(s.source))
        const mergedSources = [...keptSources, ...(res.sources ?? [])]
        return {
          ...res,
          jobs: [...(res.jobs ?? []), ...keptJobs],
          sources: mergedSources,
          coverageSummary: computeCoverageSummary(mergedSources),
        }
      }
      return res
    })
    if (res?.jobs?.length) setSelectedUrl(res.jobs[0].jobDetail)
    void refreshProfile()
  })

  const handleReadDetail = async (url: string) => {
    setDetailLoading(true)
    setError(null)
    try {
      const res = await callRpc('detail', { url })
      setDetailCache((prev) => ({ ...prev, [url]: res }))
    } catch (err: any) {
      setError(String(err?.message ?? err))
    } finally {
      setDetailLoading(false)
    }
  }

  const handlePrepareApply = (job: any) => runAction(async () => {
    const res = await callRpc('prepareApply', {
      platform: job.source,
      url: job.jobDetail ?? job.url,
      title: job.title,
      company: job.company,
    })
    assertRpcOk(res, '加入待投失败')
    setNotice(res?.status === 'already_tracked' ? '该职位已在投递列表中' : `已加入待投：${job.title}`)
  })

  const handleSaveWatch = () => runAction(async () => {
    const kw = keyword.trim()
    if (!kw) throw new Error('先在「找工作」输入关键词，再存为巡岗条件')
    const payload: Record<string, unknown> = {
      keyword: kw,
      city: city.trim(),
      platforms: selectedPlatforms,
      frequency: watchFrequency,
      time: watchTime,
      timeZone: watchTimeZone,
      ...(watchFrequency === 'weekly' ? { weekdays: watchWeekdays } : {}),
    }
    if (watchEditingId) payload.id = watchEditingId
    const res = await callRpc('watchConditionSave', payload)
    if (res?.ok === false) throw new Error(res?.error ?? '保存巡岗条件失败')
    await refreshWatchConditions()
    const edited = Boolean(watchEditingId)
    setWatchEditingId(null)
    setWatchSaveOpen(false)
    setTab('watch')
    setNotice(edited
      ? '巡岗任务已更新，之后会按新的时间自动搜索'
      : '巡岗任务已创建：之后会按设定时间自动搜索并汇总新增职位')
  })

  const handleRunWatch = (id: string) => runAction(async () => {
    await callRpc('watchConditionRun', { id })
    await refreshWatchConditions()
    setNotice('已开始本轮巡岗，结果稍后会汇总到会话里')
  })

  const handleToggleWatch = (id: string, enabled: boolean) => runAction(async () => {
    await callRpc('watchConditionSave', { id, enabled })
    await refreshWatchConditions()
    setNotice(enabled ? '巡岗已启用' : '巡岗已暂停')
  })

  const handleDeleteWatch = (id: string) => {
    if (watchDeleteId !== id) {
      setWatchDeleteId(id)
      window.setTimeout(() => setWatchDeleteId((cur) => (cur === id ? null : cur)), 3000)
      return
    }
    setWatchDeleteId(null)
    void runAction(async () => {
      await callRpc('watchConditionDelete', { id })
      await refreshWatchConditions()
      setNotice('巡岗任务与条件已删除')
    })
  }

  const handleEditWatch = (condition: any) => {
    setKeyword(condition.keyword ?? '')
    setCity(condition.city ?? '')
    setSelectedPlatforms(condition.platforms?.length ? condition.platforms : [...PLATFORMS.map((p) => p.id)])
    setWatchFrequency(condition.frequency ?? 'daily')
    setWatchTime(condition.time ?? '09:00')
    setWatchWeekdays(Array.isArray(condition.weekdays) && condition.weekdays.length ? condition.weekdays : [1])
    setWatchEditingId(condition.id ?? null)
    setWatchSaveOpen(true)
    setTab('search')
  }

  const handleNewWatch = () => {
    setTab('search')
    setWatchEditingId(null)
    setWatchFrequency('daily')
    setWatchTime('09:00')
    setWatchWeekdays([1])
    setWatchSaveOpen(true)
    if (!keyword.trim()) setNotice('在「找工作」填好关键词、城市和平台，再点「创建巡岗任务」。')
  }

  const handleLoadApps = (platform: 'all' | Platform = appPlatform) => runAction(async () => {
    const seq = ++appsReqSeqRef.current
    setAppPlatform(platform)
    setAppsRes(null)

    const loadPlatform = async (p: Platform) => {
      const rows: any[] = []
      let offset = 0
      while (true) {
        const res = await callRpc('applications', { platform: p, limit: 100, offset })
        assertRpcOk(res, `${platformShort(p)} 读取投递记录失败`)
        for (const row of res?.applications ?? []) rows.push({ ...row, platform: p })
        const next = res?.nextOffset
        if (typeof next !== 'number' || next <= offset) break
        offset = next
      }
      return rows
    }

    if (platform !== 'all') {
      const rows = await loadPlatform(platform)
      if (seq !== appsReqSeqRef.current) return
      setAppsRes({ applications: rows, total: rows.length, platform })
      return
    }

    const results = await Promise.allSettled(PLATFORMS.map((p) => loadPlatform(p.id)))
    if (seq !== appsReqSeqRef.current) return
    const failed = results.filter((r) => r.status === 'rejected').length
    const applications = results
      .flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
      .sort((a, b) => String(b.observedAt ?? b.submittedAt ?? '').localeCompare(String(a.observedAt ?? a.submittedAt ?? '')))
    if (results.every((r) => r.status === 'rejected')) {
      const reason = results.find((r) => r.status === 'rejected') as PromiseRejectedResult
      throw reason.reason instanceof Error ? reason.reason : new Error('读取投递记录失败')
    }
    setAppsRes({ applications, total: applications.length, platform: 'all' })
    if (failed > 0) setNotice(`有 ${failed} 个平台暂时读取失败，已先显示其他平台的记录`)
  })

  const handleLoginPlatform = (platform: Platform) => runAction(async () => {
    const res = await callRpc('login', { platform, waitSeconds: 60 })
    assertRpcOk(res, `${platformShort(platform)} 登录监听失败`)
    setNotice(`${platformShort(platform)}：${res?.detail || res?.status || '已完成'}`)
    await refreshProfile()
  })

  const handleOpenBrowser = (platform?: Platform, url?: string) => runAction(async () => {
    const res = await callRpc('openBrowser', { ...(platform ? { platform } : {}), ...(url ? { url } : {}) })
    assertRpcOk(res, '打开浏览器失败')
    setNotice(res?.detail || res?.status || '已打开浏览器')
    await refreshProfile()
  })

  // ── 我的职位 ───────────────────────────────────────────────────────────────

  const loadCache = () => runAction(async () => {
    const res = await callRpc('cacheList', {})
    setCacheRes(res)
    setCacheJdByUrl({})
  })

  const clearCache = () => runAction(async () => {
    if (!window.confirm(`确定清空本地缓存的 ${cacheRes?.total ?? 0} 条职位记录？此操作不可恢复。`)) return
    const res = await callRpc('cacheClear', {})
    setCacheRes(res)
    setSelectedCacheUrl(null)
    setSelectedCacheUrls([])
    setCacheJdByUrl({})
    setNotice('职位缓存已清空')
  })

  const removeCachedJob = (url: string) => runAction(async () => {
    if (!window.confirm('删除这条缓存记录？')) return
    const res = await callRpc('cacheRemove', { url })
    setCacheRes(res)
    setSelectedCacheUrl((prev) => (prev === url ? null : prev))
    setSelectedCacheUrls((prev) => prev.filter((u) => u !== url))
    setNotice('已删除这条职位记录')
  })

  // 列表只返回 hasJd，点击某条职位时再按需读取已缓存的 JD 正文（去重防并发重复请求）。
  const readCachedJd = (url: string) => {
    if (cacheJdInFlightRef.current.has(url)) return
    cacheJdInFlightRef.current.add(url)
    void (async () => {
      try {
        const res = await callRpc('cacheGet', { url })
        const jd = typeof res?.jd === 'string' && res.jd.trim() ? res.jd : null
        setCacheJdByUrl((prev) => ({ ...prev, [url]: jd }))
      } catch {
        setCacheJdByUrl((prev) => ({ ...prev, [url]: null }))
      } finally {
        cacheJdInFlightRef.current.delete(url)
      }
    })()
  }

  // 缓存里没有 JD 时，去原站读取一次；读完写回缓存并刷新列表。
  const fetchCachedJd = (job: any) => runAction(async () => {
    const res = await callRpc('detail', { url: job.url })
    assertRpcOk(res, '读取 JD 失败')
    const jd = typeof res?.detail?.jobDescription === 'string' && res.detail.jobDescription.trim()
      ? res.detail.jobDescription
      : null
    if (!jd) {
      const status = String(res?.status ?? '')
      if (status === 'login_required') setNotice('这个平台需要先登录，登录后再读取 JD')
      else if (status === 'access_restricted') setNotice('原站要求安全验证，请打开原站完成验证后再试')
      else if (status === 'browser_required') setNotice('浏览器还没有连上，请先打开浏览器')
      else setNotice('暂时没读到 JD，可以打开原站查看，或稍后再试')
      return
    }
    setCacheJdByUrl((prev) => ({ ...prev, [job.url]: jd }))
    const next = await callRpc('cacheList', {})
    setCacheRes(next)
    setNotice('JD 已读取并保存')
  })

  const selectCachedJob = (job: any) => {
    setSelectedCacheUrl(job.url)
  }

  const toggleCacheSelect = (url: string) => {
    if (selectedCacheUrls.includes(url)) {
      setSelectedCacheUrls((prev) => prev.filter((u) => u !== url))
      return
    }
    if (selectedCacheUrls.length >= MAX_COMPARE_JOBS) {
      setNotice(`最多选择 ${MAX_COMPARE_JOBS} 个职位进行对比`)
      return
    }
    setSelectedCacheUrls((prev) => [...prev, url])
  }

  const toggleCachePageSelect = () => {
    if (allPageSelected) {
      setSelectedCacheUrls((prev) => prev.filter((u) => !pageUrls.includes(u)))
      return
    }
    const merged = [...selectedCacheUrls]
    for (const u of pageUrls) if (!merged.includes(u)) merged.push(u)
    if (merged.length > MAX_COMPARE_JOBS) setNotice(`最多选择 ${MAX_COMPARE_JOBS} 个职位进行对比`)
    setSelectedCacheUrls(merged.slice(0, MAX_COMPARE_JOBS))
  }

  const openResumeMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation()
    const rect = e.currentTarget.getBoundingClientRect()
    const menuWidth = 172
    const menuHeight = 44
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8))
    const top = rect.bottom + 6 + menuHeight > window.innerHeight
      ? Math.max(8, rect.top - menuHeight - 6)
      : rect.bottom + 6
    setResumeMenu((prev) => (prev?.id === id ? null : { id, x: left, y: top }))
  }

  const sendSelectedCacheJobsToSession = () => {
    const opener = openSession
    if (!opener) {
      setError('会话服务不可用')
      return
    }
    if (selectedCacheJobs.length < 2) {
      setNotice('至少选择 2 个职位进行对比')
      return
    }
    void runAction(async () => {
      const details = await Promise.all(selectedCacheJobs.map(async (job) => {
        let jd = ''
        try {
          const res = await callRpc('cacheGet', { url: job.url })
          if (typeof res?.jd === 'string') jd = res.jd.trim()
        } catch { /* JD 只是对比的加分项 */ }
        return { job, jd }
      }))
      const blocks = details.map(({ job, jd }, i) => [
        `${i + 1}. 职位：${job.title || '未命名职位'}`,
        `   公司：${job.company || '—'}`,
        `   薪资：${job.salary || '—'}`,
        `   平台：${platformShort(job.source ?? '')}`,
        job.address ? `   地址：${job.address}` : null,
        `   链接：${job.url}`,
        jd ? `   JD 摘要：${jd.slice(0, 500)}${jd.length > 500 ? '…' : ''}` : null,
      ].filter(Boolean).join('\n')).join('\n\n')
      opener(`请帮我对比以下 ${details.length} 个职位。\n\n${blocks}\n\n读取要求：如果某个职位没有 JD 或 JD 明显不完整，先调用 jobs_detail 读取；遇到 login_required、access_restricted 或 browser_required 时，必须调用 jobs_open_browser 打开我的真实浏览器，需要登录就调用 jobs_login，等我登录完成后再重试。不要只凭标题和薪资猜职位要求。\n\n请从匹配度、薪资与成长空间、业务/团队、通勤与地点、风险点五个维度做一张对比表，最后给出推荐排序和理由。若信息不足，请先指出还缺什么。`)
    })
  }

  // ── 打开会话 ───────────────────────────────────────────────────────────────

  const openJobSession = (job: any, jd?: string | null) => {
    if (!openSession) {
      setError('会话服务不可用')
      return
    }
    openSession(buildSessionPrompt(job, jd))
  }

  const openResumeInSession = (r: any) => {
    if (!openSession) {
      setError('会话服务不可用')
      return
    }
    void (async () => {
      try {
        const res = await callRpc('resumeGet', { id: r.id })
        if (typeof res?.html === 'string') {
          openSession(`我想在会话里优化这份简历：\n- 简历 ID：${r.id}\n- 简历名称：${r.name}\n- 类型：${r.type ?? '通用'}\n- 适用场景：${r.scenario}\n\n当前简历 HTML：\n${res.html}\n\n请按 ATS 友好 + 人工可读的标准重做：单栏、无表格/分栏/图标、标准板块标题、联系方式纯文本；正文扩到 900–1600 个中文字符，每段经历 3–5 条「动作 + 技术/方法 + 量化结果」的 bullet，至少 5 条含数字。保留真实经历，不要编造；缺什么先问我。改完把完整 HTML 用 jobs_resume_save 存回原简历（务必传 id="${r.id}"，type 沿用「${r.type ?? '通用'}」）。`)
        } else {
          setError('读取简历失败')
        }
      } catch (err: any) {
        setError(String(err?.message ?? err))
      }
    })()
  }

  const createResumeInSession = () => {
    if (!openSession) {
      setError('会话服务不可用')
      return
    }
    openSession(`我想新建一份既能过 ATS、又方便 HR 快速阅读的技术岗简历。请先向我确认这些事实：姓名、手机、邮箱、城市、目标岗位、工作年限、每段公司/职位/时间、2–3 个项目、教育背景、核心技能。缺少的信息直接问我，不要编造，也不要用【姓名】【手机】这类占位符交付。

确认后生成完整 HTML，要求：
1. 单栏排版，不用表格、分栏、图标、进度条、页眉页脚；只用 h1/h2/h3/p/ul/li 等语义标签。
2. 标准板块：个人简介 / 核心技能 / 工作经历 / 项目经历 / 教育背景 / 证书与语言；标题可中英双语。
3. 正文 900–1600 个中文字符，最多 2 页 A4；每段经历 3–5 条 bullet，按「动作 + 技术/方法 + 量化结果」写，至少 5 条含数字。
4. 技能按「语言/框架、后端/数据、工程/交付、AI/Agent」分组，关键词贴近目标 JD，但不要堆砌。
5. 联系方式用纯文本，不写「精通」等空话，不写与岗位无关的兴趣爱好。
6. 生成后调用 jobs_resume_save 保存：type 设为「技术岗」，name 用「目标岗位-版本」，scenario 写目标岗位与薪资范围。

请先列出你需要我补充的信息，等我回复后再写。`)
  }

  // ── 我的简历 ────────────────────────────────────────────────────────────────

  const loadResumes = () => runAction(async () => {
    const res = await callRpc('resumeList', {})
    setResumesRes(res)
  })

  const saveResume = () => runAction(async () => {
    if (!editing) return
    const name = editing.name.trim() || '未命名简历'
    if (!editing.html.trim()) {
      setError('简历内容不能为空')
      return
    }
    const res = await callRpc('resumeSave', {
      id: editing.id,
      name,
      type: editing.type.trim() || '通用',
      scenario: editing.scenario.trim() || '通用',
      html: editing.html,
    })
    setNotice(`已保存：${name}`)
    setEditing(null)
    const list = await callRpc('resumeList', {})
    setResumesRes(list)
    void res
  })

  const deleteResume = (r: any) => runAction(async () => {
    if (!window.confirm(`删除简历「${r.name}」？`)) return
    await callRpc('resumeDelete', { id: r.id })
    setNotice(`已删除：${r.name}`)
    const list = await callRpc('resumeList', {})
    setResumesRes(list)
  })

  const editResume = (r: any) => runAction(async () => {
    const res = await callRpc('resumeGet', { id: r.id })
    if (typeof res?.html !== 'string') {
      setError('读取简历失败')
      return
    }
    setEditing({ id: r.id, name: r.name ?? '', type: r.type ?? '通用', scenario: r.scenario ?? '通用', html: res.html })
  })

  const openResumePreview = (r: any) => {
    const seq = ++previewReqSeqRef.current
    setResumePreview({ name: r.name, html: '' })
    void (async () => {
      try {
        const res = await callRpc('resumeGet', { id: r.id })
        if (seq !== previewReqSeqRef.current) return
        if (typeof res?.html === 'string') setResumePreview({ name: r.name, html: res.html })
        else {
          setResumePreview(null)
          setError('读取简历失败')
        }
      } catch (err: any) {
        if (seq !== previewReqSeqRef.current) return
        setResumePreview(null)
        setError(String(err?.message ?? err))
      }
    })()
  }

  const importResumeFile = (file: File) => runAction(async () => {
    const html = await file.text()
    if (!html.trim()) {
      setError('文件内容为空')
      return
    }
    const guessed = file.name.replace(/\.(html?|txt)$/i, '') || '导入的简历'
    const res = await callRpc('resumeSave', { name: guessed, scenario: '导入', html })
    setNotice(`已导入：${guessed}`)
    const list = await callRpc('resumeList', {})
    setResumesRes(list)
    void res
  })

  const exportResumePdf = (html: string) => {
    const safeHtml = sanitizeResumeHtml(html)
    if (!safeHtml.trim()) return
    const frame = document.createElement('iframe')
    frame.setAttribute('aria-hidden', 'true')
    frame.setAttribute('sandbox', 'allow-same-origin allow-modals')
    Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' })
    document.body.appendChild(frame)
    const doc = frame.contentDocument
    if (!doc) { frame.remove(); return }
    let printed = false
    const cleanup = () => { try { frame.remove() } catch { /* ignore */ } }
    const printFrame = () => {
      if (printed) return
      printed = true
      try {
        frame.contentWindow?.addEventListener('afterprint', cleanup, { once: true })
        frame.contentWindow?.focus()
        frame.contentWindow?.print()
      } catch { /* 打印被浏览器拦截时，让用户在预览里自行导出 */ }
      setTimeout(cleanup, 120_000)
    }
    frame.onload = () => setTimeout(printFrame, 200)
    doc.open()
    doc.write(safeHtml)
    doc.close()
    setTimeout(printFrame, 900) // 兜底：个别环境不触发 iframe onload
  }

  const openResumeInTab = (html: string) => {
    const safeHtml = sanitizeResumeHtml(html)
    if (!safeHtml.trim()) return
    try {
      const blob = new Blob([safeHtml], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank', 'noopener,noreferrer')
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch {
      setError('无法打开新标签页，可在预览中导出 PDF')
    }
  }

  React.useEffect(() => {
    if (tab === 'applications' && !appsRes) void handleLoadApps(appPlatform)
    if (tab === 'cache' && !cacheRes) void loadCache()
    if (tab === 'resumes' && !resumesRes) void loadResumes()
  }, [tab])

  // 搜索结果按链接去重（多平台补齐时同一职位只显示一行）。
  const jobs: any[] = React.useMemo(() => {
    const seen = new Set<string>()
    return (searchRes?.jobs ?? []).filter((j: any) => {
      if (!j?.jobDetail || seen.has(j.jobDetail)) return false
      seen.add(j.jobDetail)
      return true
    })
  }, [searchRes])
  const selectedJob = jobs.find((j) => j.jobDetail === selectedUrl) ?? jobs[0] ?? null
  const activeDetail = selectedJob ? detailCache[selectedJob.jobDetail] : null
  const browserConnected = Boolean(profileRes?.managedChromeRunning ?? searchRes?.browserConnected)

  const togglePlatform = (p: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    )
  }

  // 缓存列表：平台筛选 + 关键字匹配 + 分页（职位/公司/薪资/地址/来源）。
  const allCacheJobs: any[] = cacheRes?.jobs ?? []
  const filteredCacheJobs: any[] = React.useMemo(() => {
    const tokens = cacheQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return allCacheJobs.filter((j: any) => {
      if (cachePlatform !== 'all' && j.source !== cachePlatform) return false
      if (tokens.length === 0) return true
      const haystack = `${j.title ?? ''} ${j.company ?? ''} ${j.salary ?? ''} ${j.address ?? ''} ${j.source ?? ''}`.toLowerCase()
      return tokens.every((t) => haystack.includes(t))
    })
  }, [cacheRes, cacheQuery, cachePlatform])

  const cacheTotalPages = Math.max(1, Math.ceil(filteredCacheJobs.length / CACHE_PAGE_SIZE))
  const cachePageSafe = Math.min(cachePage, cacheTotalPages)
  const pagedCacheJobs = filteredCacheJobs.slice((cachePageSafe - 1) * CACHE_PAGE_SIZE, cachePageSafe * CACHE_PAGE_SIZE)
  const pageUrls = pagedCacheJobs.map((j: any) => j.url)
  const allPageSelected = pageUrls.length > 0 && pageUrls.every((u: string) => selectedCacheUrls.includes(u))
  const somePageSelected = pageUrls.some((u: string) => selectedCacheUrls.includes(u))
  const selectedCacheJobs = selectedCacheUrls
    .map((u) => allCacheJobs.find((j: any) => j.url === u))
    .filter(Boolean) as any[]
  const selectedCacheJob = (selectedCacheUrl
    ? filteredCacheJobs.find((j: any) => j.url === selectedCacheUrl)
    : null) ?? pagedCacheJobs[0] ?? null
  const selectedCacheJd = selectedCacheJob ? cacheJdByUrl[selectedCacheJob.url] : null
  const hasCacheFilters = Boolean(cacheQuery.trim()) || cachePlatform !== 'all'

  // 简历列表：默认展示全部，按名称 / 类型 / 场景做多词匹配。
  const allResumes: any[] = resumesRes?.resumes ?? []
  const filteredResumes = React.useMemo(() => {
    const tokens = resumeQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!tokens.length) return allResumes
    return allResumes.filter((r: any) => {
      const haystack = `${r.name ?? ''} ${r.type ?? ''} ${r.scenario ?? ''}`.toLowerCase()
      return tokens.every((t: string) => haystack.includes(t))
    })
  }, [resumesRes, resumeQuery])
  const hasResumeSearch = Boolean(resumeQuery.trim())
  const editingStats = editing ? quickResumeStats(editing.html) : null

  React.useEffect(() => {
    setCachePage(1)
    setSelectedCacheUrls([])
  }, [cacheQuery, cachePlatform])

  React.useEffect(() => {
    if (cachePage > cacheTotalPages) setCachePage(cacheTotalPages)
  }, [cachePage, cacheTotalPages])

  React.useEffect(() => {
    const urls = new Set(allCacheJobs.map((j: any) => j.url))
    setSelectedCacheUrls((prev) => prev.filter((u) => urls.has(u)))
  }, [cacheRes])

  React.useEffect(() => {
    if (tab !== 'cache') return
    const job = selectedCacheJob
    if (job?.hasJd && cacheJdByUrl[job.url] === undefined) readCachedJd(job.url)
  }, [tab, selectedCacheJob?.url, selectedCacheJob?.hasJd, cacheJdByUrl])

  React.useEffect(() => {
    if (cachePageSelectRef.current) {
      cachePageSelectRef.current.indeterminate = somePageSelected && !allPageSelected
    }
  }, [somePageSelected, allPageSelected])

  React.useEffect(() => {
    if (!resumeMenu) return
    const close = () => setResumeMenu(null)
    window.addEventListener('click', close)
    window.addEventListener('scroll', close, true)
    return () => {
      window.removeEventListener('click', close)
      window.removeEventListener('scroll', close, true)
    }
  }, [resumeMenu])

  React.useEffect(() => {
    setResumeMenu(null)
  }, [tab, resumeQuery])

  return (
    <div className="dsh-jobs-root">
      {/* ── Topbar：品牌在左；浏览器状态 + 功能页签在右上角 ── */}
      <div className="dj-topbar">
        <div className="dj-brand">
          <span className="dj-brand-icon"><JobsMark size={20} /></span>
          <span>找工作</span>
        </div>

        <div className="dj-spacer" />

        <button className="dj-status-btn" onClick={() => { setShowBrowserModal(true); void refreshProfile() }} title="查看浏览器连接与各站登录状态">
          <span className={`dj-dot ${browserConnected ? 'is-ok' : 'is-warn'}`} />
          <span>{browserConnected ? '浏览器已连接' : '未连浏览器'}</span>
        </button>

        <div className="dj-seg" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`dj-seg-btn ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >{t.label}</button>
          ))}
        </div>
      </div>

      {error && (
        <div className="dj-banner is-err">
          <span>{error}</span>
          <button className="dj-btn is-sm is-ghost" onClick={() => setError(null)}>关闭</button>
        </div>
      )}
      {notice && (
        <div className="dj-banner">
          <span>{notice}</span>
          <button className="dj-btn is-sm is-ghost" onClick={() => setNotice(null)}>关闭</button>
        </div>
      )}

      {/* ── Tab 1: 找工作 (Master-Detail) ── */}
      {tab === 'search' && (
        <>
          <div className="dj-searchbar">
            <div className="dj-search-row">
              <div className="dj-input-group">
                <input
                  className="dj-input is-kw"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="输入职位关键词，回车搜索…"
                />
                <input
                  className="dj-input is-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="城市"
                />
              </div>

              <div className="dj-platforms">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`dj-chip ${selectedPlatforms.includes(p.id) ? 'is-on' : ''}`}
                    onClick={() => togglePlatform(p.id)}
                  >
                    {p.short}
                  </button>
                ))}
              </div>

              <button className="dj-btn is-ghost" onClick={() => setShowFilters((v) => !v)}>
                {showFilters ? '收起筛选' : '筛选'}
              </button>

              <button className="dj-btn is-primary" disabled={loading || !keyword.trim()} onClick={() => void executeSearch()}>
                {loading ? '搜索中…' : '搜索'}
              </button>
              <button
                className={`dj-btn is-schedule has-icon ${watchSaveOpen ? 'is-active' : ''}`}
                disabled={!keyword.trim()}
                title="用当前关键词、城市和平台创建定时巡岗"
                onClick={() => {
                  if (watchSaveOpen) { setWatchSaveOpen(false); setWatchEditingId(null); return }
                  setWatchEditingId(null)
                  setWatchSaveOpen(true)
                }}
              >
                <IconClock /> 巡岗
              </button>
            </div>

            {showFilters && (
              <div className="dj-search-row">
                <input
                  className="dj-input-standalone"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="薪资 如 20-50K"
                />
                <input
                  className="dj-input-standalone"
                  value={workYear}
                  onChange={(e) => setWorkYear(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="经验 如 3-5年"
                />
                <input
                  className="dj-input-standalone"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="学历 如 本科"
                />
                <input
                  className="dj-input-standalone"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="行业 如 互联网/AI"
                />
                <input
                  className="dj-input-standalone"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="区县 如 海淀,朝阳"
                />
                <input
                  className="dj-input-standalone"
                  style={{ maxWidth: 110 }}
                  value={maxScrolls}
                  onChange={(e) => setMaxScrolls(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && keyword.trim() && !loading) void executeSearch() }}
                  placeholder="BOSS滚动(3)"
                />
              </div>
            )}
          </div>

          {watchSaveOpen && (
            <div className="dj-watch-save">
              <div className="dj-watch-save-info">
                <strong>{watchEditingId ? '编辑巡岗任务' : '创建巡岗任务'}</strong>
                <span>{keyword.trim() || '未填关键词'} · {city.trim() || '不限城市'} · {selectedPlatforms.map(platformShort).join(' / ') || '未选平台'}</span>
                <small>到点自动搜索，只汇总新增职位。支持每天或每周。</small>
              </div>
              <div className="dj-watch-save-actions">
                <div className="dj-watch-field">
                  <label>周期</label>
                  <div className="dj-seg is-compact" role="tablist">
                    {WATCH_CYCLES.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`dj-seg-btn ${watchFrequency === f.id ? 'is-active' : ''}`}
                        onClick={() => setWatchFrequency(f.id)}
                      >{f.label}</button>
                    ))}
                  </div>
                </div>
                <div className="dj-watch-field">
                  <label htmlFor="dj-watch-time">执行时间</label>
                  <input
                    id="dj-watch-time"
                    className="dj-input is-time"
                    type="time"
                    value={watchTime}
                    onChange={(e) => setWatchTime(e.target.value)}
                  />
                </div>
                {watchFrequency === 'weekly' && (
                  <div className="dj-watch-field is-weekdays">
                    <label>星期</label>
                    <div className="dj-weekdays">
                      {WEEKDAYS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          className={`dj-chip is-weekday ${watchWeekdays.includes(d.id) ? 'is-on' : ''}`}
                          onClick={() => setWatchWeekdays((cur) => {
                            if (cur.includes(d.id)) return cur.length > 1 ? cur.filter((x) => x !== d.id) : cur
                            return [...cur, d.id].sort((a, b) => a - b)
                          })}
                        >{d.label}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="dj-watch-save-buttons">
                  <button className="dj-btn is-primary is-sm" disabled={loading || !keyword.trim()} onClick={() => void handleSaveWatch()}>
                    {watchEditingId ? '保存修改' : '创建巡岗任务'}
                  </button>
                  <button className="dj-btn is-sm" disabled={loading} onClick={() => { setWatchSaveOpen(false); setWatchEditingId(null) }}>取消</button>
                </div>
              </div>
              <div className="dj-watch-save-foot">每天或每周执行一次</div>
            </div>
          )}

          {searchRes && (
            <div className="dj-coverage">
              <span style={{ fontWeight: 600 }}>
                {searchRes.coverageSummary?.status === 'full' ? '完整覆盖' : searchRes.coverageSummary?.status === 'partial' ? '部分覆盖' : '未覆盖'}
                {' · '}{jobs.length} 条
              </span>
              {(searchRes.sources ?? []).map((src: any) => {
                const info = sourceStatusInfo(src)
                return (
                  <span key={src.source} className="dj-cov-tag">
                    <span className={`dj-dot is-${info.tone}`} />
                    <span>{platformShort(src.source)} {info.text}</span>
                    {info.actionKind === 'login' && (
                      <button className="dj-cov-action" onClick={() => void handleLoginPlatform(src.source)}>去登录</button>
                    )}
                    {info.actionKind === 'verify' && (
                      <button className="dj-cov-action" onClick={() => void handleOpenBrowser(src.source, src.openUrl)}>去验证</button>
                    )}
                    {info.actionKind === 'retry' && (
                      <button className="dj-cov-action" onClick={() => void executeSearch({ platforms: [src.source] })}>重试</button>
                    )}
                  </span>
                )
              })}
            </div>
          )}

          {jobs.length === 0 ? (
            <div className="dj-empty">
              <JobsMark size={44} />
              <div className="dj-empty-title">{searchRes ? '本次未找到匹配职位' : '全网实时搜岗'}</div>
              <div className="dj-empty-sub">
                {searchRes ? '换个关键词重试，或点上方平台标签的「重试 / 去登录」补齐来源。' : '一次搜索 BOSS 直聘、猎聘、51job、智联四站的实时职位。'}
              </div>
              {!searchRes && (
                <div className="dj-quick-chips">
                  {QUICK_SEARCHES.map((q) => (
                    <button key={q.keyword} className="dj-chip" onClick={() => void executeSearch(q)}>
                      {q.city} · {q.keyword}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="dj-split">
              <div className="dj-list-pane">
                {jobs.map((job) => {
                  const isSel = selectedJob?.jobDetail === job.jobDetail
                  return (
                    <div
                      key={job.jobDetail}
                      className={`dj-job-row ${isSel ? 'is-selected' : ''}`}
                      onClick={() => setSelectedUrl(job.jobDetail)}
                    >
                      <div className="dj-job-head">
                        <span className="dj-job-title">{job.title}</span>
                        {job.salary && <span className="dj-job-salary">{job.salary}</span>}
                      </div>
                      <div className="dj-job-sub">
                        <span className="dj-source-badge">{platformShort(job.source)}</span>
                        {job.company && <span>{job.company}</span>}
                        {job.address && <span>· {job.address}</span>}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="dj-detail-pane">
                {selectedJob && (
                  <PanelBoundary key={selectedJob.jobDetail}>
                    <div className="dj-detail-head">
                      <div>
                        <h2 className="dj-detail-title">{selectedJob.title}</h2>
                        <div className="dj-detail-meta">
                          <span className="dj-source-badge">{platformShort(selectedJob.source)}</span>
                          {selectedJob.salary && <span className="dj-job-salary">{selectedJob.salary}</span>}
                          {selectedJob.company && <span>{selectedJob.company}</span>}
                          {selectedJob.address && <span>{selectedJob.address}</span>}
                        </div>
                      </div>
                      <div className="dj-detail-actions">
                        <button className="dj-btn is-primary" disabled={detailLoading} onClick={() => void handleReadDetail(selectedJob.jobDetail)}>
                          {detailLoading ? '读取中…' : activeDetail ? '刷新 JD' : '读取完整 JD'}
                        </button>
                        {openSession && (
                          <button className="dj-btn" onClick={() => openJobSession(selectedJob, activeDetail?.detail?.jobDescription)}>
                            加入会话
                          </button>
                        )}
                        <button className="dj-btn" disabled={loading} onClick={() => void handlePrepareApply(selectedJob)}>
                          加入待投
                        </button>
                        <a className="dj-btn" href={selectedJob.jobDetail} target="_blank" rel="noreferrer">
                          原站打开 ↗
                        </a>
                      </div>
                    </div>

                    {(() => {
                      if (!activeDetail) {
                        return (
                          <div className="dj-empty" style={{ paddingTop: 64 }}>
                            <div className="dj-empty-sub">点击「读取完整 JD」查看职位要求。</div>
                          </div>
                        )
                      }
                      const d = activeDetail.detail ?? {}
                      const jd = typeof d.jobDescription === 'string' && d.jobDescription.trim()
                        ? d.jobDescription
                        : typeof activeDetail.jobDescription === 'string' ? activeDetail.jobDescription : null
                      if (jd) {
                        return (
                          <>
                            <div className="dj-jd-body">{jd}</div>
                            {typeof d.companyDescription === 'string' && d.companyDescription.trim() && (
                              <>
                                <div className="dj-jd-sec">公司介绍</div>
                                <div className="dj-jd-body">{d.companyDescription}</div>
                              </>
                            )}
                            {d.observedAt && (
                              <div className="dj-jd-foot">JD 读取时间：{fmtDateTime(d.observedAt)}</div>
                            )}
                          </>
                        )
                      }
                      const st = String(activeDetail.status ?? '')
                      if (st === 'login_required') {
                        return (
                          <div className="dj-empty" style={{ paddingTop: 48 }}>
                            <div className="dj-empty-title">该站需要登录</div>
                            <div className="dj-empty-sub">登录后即可读取完整 JD。</div>
                            <button className="dj-btn is-primary" onClick={() => void handleLoginPlatform(selectedJob.source)}>去登录</button>
                          </div>
                        )
                      }
                      if (st === 'access_restricted') {
                        return (
                          <div className="dj-empty" style={{ paddingTop: 48 }}>
                            <div className="dj-empty-title">原站要求安全验证</div>
                            <div className="dj-empty-sub">打开原站页面完成验证后再回来重试。</div>
                            <button className="dj-btn is-primary" onClick={() => void handleOpenBrowser(selectedJob.source, selectedJob.jobDetail)}>去验证</button>
                          </div>
                        )
                      }
                      if (st === 'browser_required') {
                        return (
                          <div className="dj-empty" style={{ paddingTop: 48 }}>
                            <div className="dj-empty-title">未连接浏览器</div>
                            <div className="dj-empty-sub">连接浏览器后即可读取完整 JD。</div>
                            <button className="dj-btn is-primary" onClick={() => void handleOpenBrowser()}>打开浏览器</button>
                          </div>
                        )
                      }
                      return (
                        <div className="dj-empty" style={{ paddingTop: 48 }}>
                          <div className="dj-empty-title">读取失败</div>
                          <div className="dj-empty-sub">{typeof activeDetail.error === 'string' ? activeDetail.error : typeof activeDetail.message === 'string' ? activeDetail.message : '请稍后重试。'}</div>
                          <button className="dj-btn" onClick={() => void handleReadDetail(selectedJob.jobDetail)}>重试</button>
                        </div>
                      )
                    })()}
                  </PanelBoundary>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Tab 2: 巡岗（DSH Host 定时任务 + 大模型执行） ── */}
      {tab === 'watch' && (
        <div className="dj-scroll-pane">
          <div className="dj-section-bar">
            <div>
              <div className="dj-watch-heading">巡岗任务 <span className="dj-section-meta">共 {watchConditionsRes?.total ?? 0} 条</span></div>
              <div className="dj-watch-sub">到点自动搜索，只把新增职位汇总到会话里。支持每天或每周。</div>
            </div>
            <div className="dj-row-actions">
              <button className="dj-btn is-sm has-icon" disabled={loading} onClick={() => void refreshWatchConditions()}>
                <IconRefresh /> 刷新
              </button>
              <button className="dj-btn is-sm is-primary has-icon" disabled={loading} onClick={handleNewWatch}>
                <IconPlus /> 新建巡岗
              </button>
            </div>
          </div>

          {watchConditionsRes?.scheduleReady === false && (
            <div className="dj-banner is-err">
              <span>定时任务服务暂时不可用，请稍后再试。</span>
            </div>
          )}

          {(watchConditionsRes?.conditions ?? []).length === 0 ? (
            <div className="dj-empty">
              <div className="dj-empty-title">还没有巡岗任务</div>
              <div className="dj-empty-sub">
                先点「新建巡岗」，填好关键词、城市和平台。之后到点自动搜索，只汇总新增职位。
              </div>
              <button className="dj-btn is-primary" style={{ marginTop: 14 }} onClick={handleNewWatch}>去创建巡岗任务</button>
            </div>
          ) : (
            <div className="dj-watch-list">
              {(watchConditionsRes.conditions ?? []).map((c: any) => (
                <div key={c.id} className={`dj-watch-card ${c.enabled ? '' : 'is-off'}`}>
                  <div className="dj-watch-main">
                    <div className="dj-watch-title">
                      <span className="dj-watch-kw">{c.keyword}</span>
                      <span className="dj-watch-city">{c.city || '不限城市'}</span>
                      <span className="dj-watch-freq">{watchFrequencyLabel(c)}</span>
                      {c.scheduleStatus === 'missing' && <span className="dj-watch-badge is-warn">任务失效</span>}
                      {c.enabled && <span className="dj-watch-badge is-dsh">自动</span>}
                      {!c.enabled && c.scheduleStatus !== 'missing' && <span className="dj-watch-badge">已暂停</span>}
                    </div>
                    <div className="dj-watch-meta">
                      <span>{c.platforms?.map(platformShort).join(' / ') || '全平台'}</span>
                      <span>{watchStatusText(c)}</span>
                      <span>下次 {c.enabled && c.nextRunAt ? fmtWhen(c.nextRunAt) : '—'}</span>
                      {c.timeZone && <span>{c.timeZone}</span>}
                    </div>
                    {c.lastError && <div className="dj-watch-error">上次失败：{c.lastError}</div>}
                  </div>
                  <div className="dj-watch-actions">
                    <button className="dj-btn is-sm is-primary" disabled={loading} title="现在搜索一次" onClick={() => void handleRunWatch(c.id)}>
                      {loading ? '触发中…' : '立即巡岗'}
                    </button>
                    <button className="dj-icon-btn" title="编辑条件和时间" aria-label="编辑条件和时间" onClick={() => handleEditWatch(c)}>
                      <IconEdit />
                    </button>
                    <button className="dj-icon-btn" title={c.enabled ? '暂停自动巡岗' : '开启自动巡岗'} aria-label={c.enabled ? '暂停自动巡岗' : '开启自动巡岗'} onClick={() => void handleToggleWatch(c.id, !c.enabled)}>
                      {c.enabled ? <IconPause /> : <IconPlay />}
                    </button>
                    {watchDeleteId === c.id ? (
                      <button className="dj-btn is-sm is-danger" onClick={() => handleDeleteWatch(c.id)}>确认删除</button>
                    ) : (
                      <button className="dj-icon-btn is-danger" title="删除巡岗任务" aria-label="删除巡岗任务" onClick={() => handleDeleteWatch(c.id)}>
                        <IconTrash />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab 3: 投递追踪 ── */}
      {tab === 'applications' && (
        <div className="dj-scroll-pane">
          <div className="dj-section-bar">
            <div className="dj-platforms">
              <button className={`dj-chip ${appPlatform === 'all' ? 'is-on' : ''}`} onClick={() => void handleLoadApps('all')}>
                全部
              </button>
              {PLATFORMS.map((p) => (
                <button key={p.id} className={`dj-chip ${appPlatform === p.id ? 'is-on' : ''}`} onClick={() => void handleLoadApps(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            <button className="dj-btn is-sm" disabled={loading} onClick={() => void handleLoadApps(appPlatform)}>刷新</button>
          </div>

          {appsRes === null ? (
            <div className="dj-empty">
              <div className="dj-empty-sub">{loading ? '正在读取投递记录…' : '加载投递记录…'}</div>
            </div>
          ) : (appsRes?.applications ?? []).length === 0 ? (
            <div className="dj-empty">
              <div className="dj-empty-title">暂无投递记录</div>
              <div className="dj-empty-sub">在「找工作」选中职位后点「加入待投」，即可在此统一追踪。</div>
            </div>
          ) : (
            <table className="dj-table">
              <thead>
                <tr>
                  <th>职位</th>
                  <th>公司</th>
                  <th>平台</th>
                  <th>状态</th>
                  <th>更新时间</th>
                  <th style={{ textAlign: 'right' }}>原站</th>
                </tr>
              </thead>
              <tbody>
                {(appsRes.applications ?? []).map((app: any) => (
                  <tr key={`${app.platform ?? appPlatform}:${app.url}`}>
                    <td style={{ fontWeight: 600 }}>{app.title || app.url}</td>
                    <td>{app.company || '—'}</td>
                    <td><span className="dj-source-badge">{platformShort(app.platform ?? app.source ?? '')}</span></td>
                    <td><span className="dj-source-badge">{app.status}</span></td>
                    <td style={{ color: 'var(--dsw-alias-label-secondary)' }}>{fmtDateTime(app.observedAt ?? app.updatedAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <a className="dj-btn is-sm" href={app.url} target="_blank" rel="noreferrer">打开 ↗</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Tab 4: 我的职位 ── */}
      {tab === 'cache' && (
        <div className="dj-scroll-pane dj-cache-tab">
          <div className="dj-section-bar">
            <div className="dj-cache-tools">
              <div className="dj-input-group" style={{ flex: '1 1 220px', maxWidth: 320 }}>
                <input className="dj-input is-kw" value={cacheQuery} onChange={(e) => setCacheQuery(e.target.value)} placeholder="搜索职位 / 公司 / 地址 / 来源…" />
              </div>
              <div className="dj-platforms">
                <button className={`dj-chip ${cachePlatform === 'all' ? 'is-on' : ''}`} onClick={() => setCachePlatform('all')}>全部</button>
                {PLATFORMS.map((p) => (
                  <button key={p.id} className={`dj-chip ${cachePlatform === p.id ? 'is-on' : ''}`} onClick={() => setCachePlatform(p.id)}>
                    {p.short}
                  </button>
                ))}
              </div>
            </div>
            <div className="dj-row-actions">
              <button className="dj-icon-btn" title="刷新列表" aria-label="刷新列表" disabled={loading} onClick={() => void loadCache()}>
                <IconRefresh />
              </button>
              <button className="dj-btn is-sm is-ghost" disabled={loading || !cacheRes?.total} onClick={() => void clearCache()}>清空</button>
            </div>
          </div>

          {selectedCacheUrls.length > 0 && (
            <div className="dj-batch-bar">
              <span>已选 <strong>{selectedCacheUrls.length}</strong> 条</span>
              <span className="dj-batch-hint">最多 {MAX_COMPARE_JOBS} 条</span>
              <div className="dj-spacer" />
              <button className="dj-btn is-sm is-ghost" onClick={() => setSelectedCacheUrls([])}>清空选择</button>
              <button
                className="dj-btn is-sm is-primary has-icon"
                disabled={selectedCacheUrls.length < 2 || loading}
                onClick={sendSelectedCacheJobsToSession}
              >
                <IconChat /> 发给会话对比
              </button>
            </div>
          )}

          {filteredCacheJobs.length === 0 ? (
            <div className="dj-empty">
              <div className="dj-empty-title">{hasCacheFilters ? '没有匹配的职位' : '还没有保存的职位'}</div>
              <div className="dj-empty-sub">{hasCacheFilters ? '换个关键词或平台试试。' : '搜索或巡岗时看到的职位会保存在这里，方便随时回看。'}</div>
            </div>
          ) : (
            <div className="dj-split dj-cache-split">
              <div className="dj-list-pane dj-cache-list">
                <div className="dj-cache-list-scroll">
                  {pagedCacheJobs.map((job: any) => {
                    const isSel = selectedCacheJob?.url === job.url
                    return (
                      <div
                        key={job.url}
                        className={`dj-job-row dj-cache-row ${isSel ? 'is-selected' : ''}`}
                        onClick={() => selectCachedJob(job)}
                      >
                        <input
                          className="dj-cache-check"
                          type="checkbox"
                          checked={selectedCacheUrls.includes(job.url)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={() => toggleCacheSelect(job.url)}
                          aria-label={`选择 ${job.title || '职位'}`}
                        />
                        <div className="dj-cache-row-main">
                          <div className="dj-job-head">
                            <span className="dj-job-title" title={job.title || '未命名职位'}>{job.title || '未命名职位'}</span>
                            {job.salary && <span className="dj-job-salary">{job.salary}</span>}
                          </div>
                          <div className="dj-job-sub">
                            <span className="dj-source-badge">{platformShort(job.source ?? '')}</span>
                            {job.company && <span>{job.company}</span>}
                            {job.address && <span>· {job.address}</span>}
                          </div>
                          <div className="dj-cache-row-meta">
                            <span>{fmtCacheTime(job.updatedAt)}</span>
                            {job.hasJd && <span className="dj-cache-jd-tag">已存 JD</span>}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="dj-cache-pager">
                  <label className="dj-cache-page-all">
                    <input
                      ref={cachePageSelectRef}
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleCachePageSelect}
                      aria-label="选择本页职位"
                    />
                    <span>本页</span>
                  </label>
                  <span className="dj-cache-page-count">
                    共 <strong>{filteredCacheJobs.length}</strong> 条 · 第 {cachePageSafe} / {cacheTotalPages} 页
                  </span>
                  <div className="dj-spacer" />
                  <button className="dj-icon-btn" title="上一页" aria-label="上一页" disabled={cachePageSafe <= 1} onClick={() => setCachePage(cachePageSafe - 1)}>
                    <IconChevronLeft />
                  </button>
                  <button className="dj-icon-btn" title="下一页" aria-label="下一页" disabled={cachePageSafe >= cacheTotalPages} onClick={() => setCachePage(cachePageSafe + 1)}>
                    <IconChevronRight />
                  </button>
                </div>
              </div>

              <div className="dj-detail-pane">
                {selectedCacheJob && (
                  <>
                    <div className="dj-detail-head">
                      <div>
                        <h2 className="dj-detail-title">{selectedCacheJob.title || '未命名职位'}</h2>
                        <div className="dj-detail-meta">
                          <span className="dj-source-badge">{platformShort(selectedCacheJob.source ?? '')}</span>
                          {selectedCacheJob.salary && <span className="dj-job-salary">{selectedCacheJob.salary}</span>}
                          {selectedCacheJob.company && <span>{selectedCacheJob.company}</span>}
                          {selectedCacheJob.address && <span>{selectedCacheJob.address}</span>}
                        </div>
                      </div>
                      <div className="dj-detail-actions">
                        <button
                          className={`dj-btn ${selectedCacheJd ? '' : 'is-primary'}`}
                          disabled={loading}
                          onClick={() => void fetchCachedJd(selectedCacheJob)}
                        >
                          {loading ? '读取中…' : selectedCacheJd ? '刷新 JD' : '读取 JD'}
                        </button>
                        {openSession && (
                          <button className="dj-btn" onClick={() => openJobSession(selectedCacheJob, selectedCacheJd)}>
                            加入会话
                          </button>
                        )}
                        <button className="dj-btn" disabled={loading} onClick={() => void handlePrepareApply({ ...selectedCacheJob, jobDetail: selectedCacheJob.url })}>
                          加入待投
                        </button>
                        <a className="dj-btn" href={selectedCacheJob.url} target="_blank" rel="noreferrer">
                          原站打开 ↗
                        </a>
                        <button className="dj-icon-btn is-danger" title="删除这条记录" aria-label="删除这条记录" onClick={() => void removeCachedJob(selectedCacheJob.url)}>
                          <IconTrash />
                        </button>
                      </div>
                    </div>

                    {typeof selectedCacheJd === 'string' ? (
                      <>
                        <div className="dj-jd-body">{selectedCacheJd}</div>
                        <div className="dj-jd-foot">保存时间：{fmtDateTime(selectedCacheJob.jdUpdatedAt ?? selectedCacheJob.updatedAt)}</div>
                      </>
                    ) : selectedCacheJob.hasJd && cacheJdByUrl[selectedCacheJob.url] === undefined ? (
                      <div className="dj-empty" style={{ paddingTop: 56 }}>
                        <div className="dj-empty-sub">正在读取 JD…</div>
                      </div>
                    ) : (
                      <div className="dj-empty" style={{ paddingTop: 56 }}>
                        <div className="dj-empty-title">还没有保存 JD</div>
                        <div className="dj-empty-sub">点右上角「读取 JD」，到原站读一次就会保存在这里。</div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 简历操作浮层：删除收在「更多」里 */}
      {resumeMenu && (
        <div
          className="dj-menu is-floating"
          style={{ left: resumeMenu.x, top: resumeMenu.y }}
          role="menu"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="dj-menu-item is-danger"
            role="menuitem"
            onClick={() => {
              const row = allResumes.find((r: any) => r.id === resumeMenu.id)
              setResumeMenu(null)
              if (row) void deleteResume(row)
            }}
          >
            <IconTrash /> 删除简历
          </button>
        </div>
      )}

      {/* ── Tab 5: 我的简历 ── */}
      {tab === 'resumes' && !editing && (
        <div className="dj-scroll-pane">
          <div className="dj-section-bar">
            <div className="dj-input-group dj-resume-search">
              <input
                className="dj-input is-kw"
                value={resumeQuery}
                onChange={(e) => setResumeQuery(e.target.value)}
                placeholder="搜索简历名称 / 类型 / 场景…"
                aria-label="搜索简历"
              />
            </div>
            <div className="dj-section-meta">
              <span>{hasResumeSearch ? `筛选 ${filteredResumes.length} / ${allResumes.length} 份` : `共 ${allResumes.length} 份`}</span>
              <button className="dj-icon-btn" title="刷新列表" aria-label="刷新列表" disabled={loading} onClick={() => void loadResumes()}>
                <IconRefresh />
              </button>
            </div>
          </div>

          <div className="dj-resume-actions">
            <button
              className="dj-btn is-primary"
              onClick={() => setEditing({ name: '技术岗简历', type: '技术岗', scenario: '社招 / 技术岗', html: RESUME_TEMPLATE })}
            >
              <IconPlus /> 模板新建
            </button>
            {openSession && (
              <button className="dj-btn" onClick={() => createResumeInSession()}>
                <IconChat /> 会话生成
              </button>
            )}
            <label className="dj-btn">
              <IconFile /> 导入 HTML
              <input
                type="file"
                accept=".html,.htm,text/html"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) void importResumeFile(f)
                }}
              />
            </label>
          </div>

          {resumesRes === null ? (
            <div className="dj-empty">
              <div className="dj-empty-sub">加载简历列表…</div>
            </div>
          ) : allResumes.length === 0 ? (
            <div className="dj-empty">
              <div className="dj-empty-title">还没有简历</div>
              <div className="dj-empty-sub">点上方「模板新建」「会话生成」或「导入 HTML」，先建一份 ATS 友好的底稿。</div>
            </div>
          ) : filteredResumes.length === 0 ? (
            <div className="dj-empty">
              <div className="dj-empty-title">没有匹配的简历</div>
              <div className="dj-empty-sub">换个名称、类型或场景关键词试试。</div>
            </div>
          ) : (
            <>
            <table className="dj-table dj-resume-table">
              <colgroup>
                <col />
                <col style={{ width: 74 }} />
                <col style={{ width: 58 }} />
                <col style={{ width: 62 }} />
                <col style={{ width: 78 }} />
                <col style={{ width: 108 }} />
              </colgroup>
              <thead>
                <tr>
                  <th>名称 / 场景</th>
                  <th>类型</th>
                  <th>字数</th>
                  <th>ATS</th>
                  <th>更新时间</th>
                  <th style={{ textAlign: 'right' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredResumes.map((r: any) => (
                  <tr key={r.id} className="dj-resume-row" onClick={() => openResumePreview(r)}>
                    <td>
                      <div className="dj-resume-name" title={r.name}>{r.name}</div>
                      <div className="dj-resume-scenario" title={r.scenario}>{r.scenario}</div>
                    </td>
                    <td><span className="dj-type-badge">{r.type ?? '通用'}</span></td>
                    <td className="dj-resume-num">{Number(r.textChars ?? 0).toLocaleString()}</td>
                    <td>
                      <span
                        className={`dj-ats-badge ${atsTone(r.atsScore)}`}
                        title={(r.atsIssues ?? []).join('\n') || '结构完整，未发现明显 ATS 风险'}
                      >
                        {Number.isFinite(r.atsScore) ? r.atsScore : '—'}
                      </span>
                    </td>
                    <td className="dj-cache-time">{fmtCacheTime(r.updatedAt)}</td>
                    <td className="dj-actions-cell" onClick={(e) => e.stopPropagation()}>
                      <div className="dj-row-actions">
                        <button className="dj-icon-btn" title="编辑" aria-label="编辑" onClick={() => void editResume(r)}>
                          <IconEdit />
                        </button>
                        {openSession && (
                          <button className="dj-icon-btn" title="在会话中优化" aria-label="在会话中优化" onClick={() => openResumeInSession(r)}>
                            <IconChat />
                          </button>
                        )}
                        <button
                          className={`dj-icon-btn ${resumeMenu?.id === r.id ? 'is-active' : ''}`}
                          title="更多操作"
                          aria-label="更多操作"
                          onClick={(e) => openResumeMenu(e, r.id)}
                        >
                          <IconMore />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </>
          )}
        </div>
      )}

      {tab === 'resumes' && editing && (
        <div className="dj-scroll-pane">
          <div className="dj-section-bar">
            <div className="dj-resume-edit-head">
              <div className="dj-resume-create-title">{editing.id ? '编辑简历' : '新建简历'}</div>
              <div className="dj-resume-create-desc">名称、类型、场景和 HTML 都会保存；模板已按 ATS 单栏结构重做。</div>
            </div>
            <div className="dj-row-actions">
              <button className="dj-btn" onClick={() => setEditing(null)}>取消</button>
              <button className="dj-btn is-primary" disabled={loading} onClick={() => void saveResume()}>保存</button>
            </div>
          </div>
          <div className="dj-resume-fields">
            <div className="dj-input-group">
              <input className="dj-input is-kw" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="简历名称，如「技术岗主力版」" />
            </div>
            <div className="dj-input-group">
              <input
                className="dj-input is-kw"
                list="dj-resume-type-options"
                value={editing.type}
                onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                placeholder="类型，如「技术岗」"
              />
              <datalist id="dj-resume-type-options">
                {RESUME_TYPES.map((t) => <option key={t} value={t} />)}
              </datalist>
            </div>
            <div className="dj-input-group">
              <input className="dj-input is-kw" value={editing.scenario} onChange={(e) => setEditing({ ...editing, scenario: e.target.value })} placeholder="适用场景，如「外企 / 管理岗」" />
            </div>
          </div>
          {editingStats && (
            <div className={`dj-resume-quality ${editingStats.chars < 900 || editingStats.placeholders > 0 ? 'is-warn' : ''}`}>
              <span>正文 <strong>{editingStats.chars.toLocaleString()}</strong> 字</span>
              <span>占位符 <strong>{editingStats.placeholders}</strong> 处</span>
              <span>{editingStats.chars < 900 ? '偏短，建议 900–1600 字' : editingStats.chars > 3000 ? '偏长，建议压到 2 页内' : '长度合适'}</span>
            </div>
          )}
          <div className="dj-editor">
            <textarea
              className="dj-textarea"
              value={editing.html}
              onChange={(e) => setEditing({ ...editing, html: e.target.value })}
              spellCheck={false}
              placeholder="简历 HTML 源码。可从模板改，也支持粘贴任意 HTML 简历。"
            />
            <div className="dj-editor-hint">
              模板按 ATS 友好结构编写：单栏、标准标题、纯文本联系方式、无表格/图标。模板中的公司名与数字为写法示例，投递前请替换为真实经历；【】字段也要全部替换。正文控制在 900–1600 字。「导出 PDF」会调用系统打印面板，选择「存储为 PDF」即可。
            </div>
          </div>
        </div>
      )}

      {/* ── 简历预览弹层（iframe + 导出 PDF）── */}
      {resumePreview && (
        <div className="dj-modal-mask" onClick={() => setResumePreview(null)}>
          <div className="dj-modal is-wide" onClick={(e) => e.stopPropagation()}>
            <div className="dj-modal-head">
              <span>{resumePreview.name}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="dj-btn is-sm is-primary" disabled={!resumePreview.html} onClick={() => exportResumePdf(resumePreview.html)}>导出 PDF</button>
                <button className="dj-btn is-sm" disabled={!resumePreview.html} onClick={() => openResumeInTab(resumePreview.html)}>新标签打开</button>
                <button className="dj-btn is-sm is-ghost" onClick={() => setResumePreview(null)}>✕</button>
              </div>
            </div>
            <div className="dj-modal-body is-fill">
              {resumePreview.html
                ? <iframe className="dj-resume-frame" title={resumePreview.name} srcDoc={sanitizeResumeHtml(resumePreview.html)} sandbox="" />
                : <div className="dj-empty" style={{ padding: 60 }}><div className="dj-empty-sub">加载中…</div></div>}
            </div>
          </div>
        </div>
      )}

      {/* ── 浏览器与登录弹层 ── */}
      {showBrowserModal && (
        <div className="dj-modal-mask" onClick={() => setShowBrowserModal(false)}>
          <div className="dj-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dj-modal-head">
              <span>浏览器与各站登录</span>
              <button className="dj-btn is-sm is-ghost" onClick={() => setShowBrowserModal(false)}>✕</button>
            </div>
            <div className="dj-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={`dj-dot ${browserConnected ? 'is-ok' : 'is-warn'}`} />
                  <strong>{browserConnected ? '已连接浏览器' : '尚未连接浏览器'}</strong>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="dj-btn is-sm is-primary" disabled={loading} onClick={() => void handleOpenBrowser()}>打开 / 重开</button>
                  <button className="dj-btn is-sm" disabled={loading} onClick={() => runAction(async () => { const r = await callRpc('closeBrowser', {}); assertRpcOk(r, '关闭浏览器失败'); if (r?.status === 'failed') throw new Error(r.detail || '关闭浏览器失败'); setNotice(r?.detail || '已关闭浏览器'); await refreshProfile() })}>关闭</button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {PLATFORMS.map((p) => {
                  const info = (profileRes?.platforms ?? []).find((x: any) => x.platform === p.id)
                  const hasCookie = info?.sessionEvidence === 'credential_present' || info?.sessionEvidence === 'valid'
                  return (
                    <div key={p.id} className="dj-platform-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className={`dj-dot ${hasCookie ? 'is-ok' : 'is-warn'}`} />
                        <span style={{ fontWeight: 500 }}>{p.label}</span>
                        <span style={{ fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' }}>
                          {hasCookie ? '有登录线索' : '未检测'}
                        </span>
                      </div>
                      <button className="dj-btn is-sm" disabled={loading} onClick={() => void handleLoginPlatform(p.id)}>
                        登录 / 监听
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── 简历质量轻量统计（编辑器实时提示）──────────────────────────────────────
function resumePlainText(html = '') {
  return String(html)
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function quickResumeStats(html = '') {
  const text = resumePlainText(html)
  const placeholders = text.match(/【[^】]{1,40}】|20XX(?:\.XX)?|待补充|待补/g) ?? []
  return { chars: text.length, placeholders: placeholders.length }
}

function atsTone(score: any) {
  if (!Number.isFinite(score)) return ''
  if (score >= 85) return 'is-good'
  if (score >= 70) return 'is-warn'
  return 'is-bad'
}

// ── 内置简历模板（可直接改成自己的内容）───────────────────────────────────────
const RESUME_TEMPLATE = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>【姓名】-【目标岗位】-简历</title>
<style>
  @page { size: A4; margin: 12mm 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #fff; color: #111827; font: 13.5px/1.62 -apple-system, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
  .page { max-width: 820px; margin: 0 auto; padding: 22px 8px 30px; }
  header { border-bottom: 1.5px solid #111827; padding-bottom: 10px; margin-bottom: 14px; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; }
  .headline { margin: 5px 0 4px; font-size: 14px; font-weight: 600; }
  .contact { margin: 0; color: #4b5563; font-size: 12.5px; line-height: 1.6; }
  section { margin-top: 13px; }
  h2 { margin: 0 0 7px; padding-bottom: 3px; border-bottom: 1px solid #d1d5db; font-size: 13.5px; font-weight: 700; color: #111827; }
  h3 { margin: 0; font-size: 13.5px; font-weight: 600; }
  .entry { margin: 8px 0 10px; }
  .entry-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .period { color: #4b5563; font-size: 12px; white-space: nowrap; }
  p { margin: 5px 0; }
  ul { margin: 4px 0 0; padding-left: 18px; }
  li { margin: 3px 0; }
  .skills li { margin: 2px 0; }
  .plain { margin: 0; }
  @media print { body { font-size: 12.5px; } .page { padding: 0; max-width: none; } section { break-inside: avoid; } }
</style>
</head>
<body>
<!-- 示例公司与数字用于展示写法，投递前请替换为真实经历；【】为待填字段。 -->
<main class="page">
  <header>
    <h1>【姓名】</h1>
    <p class="headline">【目标岗位】｜【X】年经验｜【城市】｜本科</p>
    <p class="contact">【手机】｜【邮箱】｜【GitHub / 作品集】</p>
  </header>

  <section aria-label="个人简介">
    <h2>个人简介 / SUMMARY</h2>
    <p>【X】年全栈开发经验，主导过内容生产中台、金融交易与 AI Agent 平台从 0 到 1 的架构设计和交付，服务过头部互联网、金融科技与政企客户。熟悉 TypeScript / React / Node.js / Go 与 K8s 私有化部署，擅长把复杂业务拆成可交付的系统，并用数据验证效果。有 20 人团队管理和跨部门协作经验，目标【目标岗位】。</p>
  </section>

  <section aria-label="核心技能">
    <h2>核心技能 / CORE SKILLS</h2>
    <ul class="skills">
      <li><strong>语言与框架：</strong>TypeScript / React / Vue / Node.js / Go / Python</li>
      <li><strong>后端与数据：</strong>PostgreSQL / Redis / Kafka / ClickHouse / gRPC</li>
      <li><strong>工程与交付：</strong>Docker / Kubernetes / CI/CD / 监控告警 / 私有化部署</li>
      <li><strong>AI 与 Agent：</strong>Function Calling / RAG / LangGraph / 评测 / 提示词工程</li>
    </ul>
  </section>

  <section aria-label="工作经历">
    <h2>工作经历 / EXPERIENCE</h2>

    <article class="entry">
      <div class="entry-head"><h3>某头部互联网公司 · 高级全栈工程师</h3><span class="period">2021.03 – 至今</span></div>
      <ul>
        <li>主导智能内容生产中台：多 Agent 流水线（选题 → 起草 → 审核 → 分发），日产出内容 10 万+，人效提升 3 倍，运营人力成本下降 60%。</li>
        <li>重构直播高并发消息链路，百万级同时在线，端到端延迟从 3s 降到 800ms，全年可用性 99.99%。</li>
        <li>推动前端工程化与质量门禁，覆盖 12 个团队、30+ 项目，构建时间缩短 45%，线上缺陷率下降 35%。</li>
        <li>带领 12 人前端团队，建立组件库与灰度发布机制，大型项目按时交付率 95%。</li>
      </ul>
    </article>

    <article class="entry">
      <div class="entry-head"><h3>某金融科技公司 · 资深全栈工程师</h3><span class="period">2018.07 – 2021.02</span></div>
      <ul>
        <li>负责海外支付 BFF 与商户端，日交易峰值 200 万笔，支撑 5 国差异化合规。</li>
        <li>设计多租户 KYC / AML 配置引擎，满足数据驻留要求，任职期零合规事故。</li>
        <li>落地跨地域双活与容灾演练，RTO &lt; 15 分钟，核心链路可用性 99.99%。</li>
      </ul>
    </article>

    <article class="entry">
      <div class="entry-head"><h3>某 SaaS 平台 · 全栈开发工程师</h3><span class="period">2016.07 – 2018.06</span></div>
      <ul>
        <li>从 0 到 1 搭建多租户工作流平台，支撑 300+ 企业客户，核心接口 P95 &lt; 120ms。</li>
        <li>主导权限与计费模块，接入 6 种支付渠道，付费转化提升 18%。</li>
        <li>沉淀组件库与文档，重复开发减少 40%，新业务接入周期缩短 30%。</li>
      </ul>
    </article>
  </section>

  <section aria-label="项目经历">
    <h2>项目经历 / PROJECTS</h2>

    <article class="entry">
      <div class="entry-head"><h3>多 Agent 内容生产平台 · 技术负责人</h3><span class="period">2023.03 – 2024.06</span></div>
      <ul>
        <li>背景：内容团队日产 1 万篇，审核与分发链路割裂；目标：人效提升 2 倍。</li>
        <li>动作：设计 Planner / Executor / Memory / Tool Registry 四层架构，接入 12 个工具与评测集。</li>
        <li>结果：日产出 10 万+，人效提升 3 倍，人工审核量下降 70%。</li>
      </ul>
    </article>

    <article class="entry">
      <div class="entry-head"><h3>私有化 AI 交付工具链 · 发起人</h3><span class="period">2022.01 – 2023.02</span></div>
      <ul>
        <li>背景：政企客户离线部署，单项目交付 6 周；目标：压到 3 周内。</li>
        <li>动作：环境模板、数据脱敏、一键部署、验收基线四件套，支持 K8s 离线集群。</li>
        <li>结果：交付 10+ 客户，单项目周期缩短 40%，部署故障率下降 60%。</li>
      </ul>
    </article>
  </section>

  <section aria-label="教育背景">
    <h2>教育背景 / EDUCATION</h2>
    <div class="entry-head"><h3>【学校】 · 【专业】 · 本科</h3><span class="period">【YYYY.MM – YYYY.MM】</span></div>
    <p class="plain">主修课程：计算机组成、操作系统、数据结构、计算机网络；【荣誉 / 排名，可选】</p>
  </section>

  <section aria-label="证书与语言">
    <h2>证书与语言 / CERTIFICATIONS</h2>
    <p class="plain">【证书，如：软考高级 / AWS / CKA】｜英语 CET-6｜技术博客与开源项目</p>
  </section>
</main>
</body>
</html>`
