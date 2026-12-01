import * as React from 'react'
import { JobsMark } from './brand-mark'

type Platform = 'zhipin' | 'liepin' | '51job' | 'zhaopin'
type TabId = 'search' | 'watch' | 'applications'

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

export type RpcCaller = (method: string, payload?: Record<string, unknown>) => Promise<any>

function platformShort(id: string): string {
  return PLATFORMS.find((p) => p.id === id)?.short ?? id
}

function sourceStatusInfo(src: any): { text: string; tone: 'ok' | 'warn' | 'err'; actionKind?: 'login' | 'verify' | 'retry' } {
  const st = String(src?.status ?? 'unknown')
  if (st === 'ok') {
    const tag = src?.coverage === 'rendered_dom' ? 'DOM ' : ''
    return { text: `${tag}${src.count ?? 0}`, tone: 'ok' }
  }
  if (st === 'empty') return { text: '0', tone: 'ok' }
  if (st === 'login_required') return { text: '需登录', tone: 'err', actionKind: 'login' }
  if (st === 'access_restricted') return { text: '需验证', tone: 'warn', actionKind: 'verify' }
  if (st === 'capture_timeout' || st === 'capture_failed' || st === 'parse_empty') {
    return { text: st === 'capture_timeout' ? '抓包超时' : '未捕获', tone: 'warn', actionKind: 'retry' }
  }
  if (st === 'rate_limited') return { text: '频控', tone: 'warn', actionKind: 'retry' }
  return { text: st, tone: 'warn', actionKind: 'retry' }
}

export function JobsApp({ callRpc }: { callRpc: RpcCaller }) {
  // tab 持久化到 sessionStorage：切换面板再回来保持上次选中的页签。
  const [tab, setTab] = React.useState<TabId>(() => {
    try {
      const saved = sessionStorage.getItem('dsh-jobs.tab.v1')
      if (saved === 'search' || saved === 'watch' || saved === 'applications' || saved === 'browser') return saved
    } catch { /* ignore */ }
    return 'search'
  })
  React.useEffect(() => {
    try { sessionStorage.setItem('dsh-jobs.tab.v1', tab) } catch { /* ignore */ }
  }, [tab])

  const [keyword, setKeyword] = React.useState('')
  const [city, setCity] = React.useState('北京')
  const [salary, setSalary] = React.useState('')
  const [workYear, setWorkYear] = React.useState('')
  const [showFilters, setShowFilters] = React.useState(false)
  const [selectedPlatforms, setSelectedPlatforms] = React.useState<Platform[]>(['zhipin', 'liepin', '51job', 'zhaopin'])

  const [loading, setLoading] = React.useState(false)
  const [detailLoading, setDetailLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  const [searchRes, setSearchRes] = React.useState<any>(null)
  const [selectedUrl, setSelectedUrl] = React.useState<string | null>(null)
  const [detailCache, setDetailCache] = React.useState<Record<string, any>>({})

  const [watchRes, setWatchRes] = React.useState<any>(null)
  const [appPlatform, setAppPlatform] = React.useState<Platform>('zhipin')
  const [appsRes, setAppsRes] = React.useState<any>(null)

  const [profileRes, setProfileRes] = React.useState<any>(null)
  const [showBrowserModal, setShowBrowserModal] = React.useState(false)

  const refreshProfile = React.useCallback(async () => {
    try {
      const res = await callRpc('profileStatus', {})
      setProfileRes(res)
    } catch { /* ignore initial probe error */ }
  }, [callRpc])

  React.useEffect(() => {
    void refreshProfile()
  }, [refreshProfile])

  // 默认自动连接 + 逐站监听登录态。
  // checkedAutoRef 记录本轮已自动检测过的平台：profileStatus 的 loggedIn 恒为
  // "unknown"（只查 cookie 线索），若不记录会因 profileRes 刷新而无限重复检测，
  // 表现为面板持续闪烁。每个平台只自动检测一次；记录持久化到 sessionStorage，
  // 切换面板再回来不会重复触发。
  const AUTO_CHECKED_KEY = 'dsh-jobs.auto-checked.v1'
  const checkedAutoRef = React.useRef<Set<string>>(() => {
    try {
      const saved = sessionStorage.getItem(AUTO_CHECKED_KEY)
      if (saved) return new Set(JSON.parse(saved) as string[])
    } catch { /* ignore */ }
    return new Set()
  })
  const rememberChecked = (key: string) => {
    checkedAutoRef.current.add(key)
    try { sessionStorage.setItem(AUTO_CHECKED_KEY, JSON.stringify([...checkedAutoRef.current])) } catch { /* ignore */ }
  }
  // 静默登录检测：自动监听用，不弹 notice、不走 loading，避免面板闪烁。
  const silentLoginCheck = async (platform: Platform) => {
    try {
      await callRpc('login', { platform, waitSeconds: 10 })
    } catch { /* 静默失败，留给手动重试 */ }
    try { await refreshProfile() } catch { /* ignore */ }
  }
  React.useEffect(() => {
    if (!profileRes) return
    if (!profileRes.managedChromeRunning && profileRes.hasSavedProfile) {
      // 浏览器没连但有历史 profile：自动重开（每个会话只做一次）。
      if (!checkedAutoRef.current.has('__open__')) {
        rememberChecked('__open__')
        void handleOpenBrowser()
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
    const res = await callRpc('search', {
      keyword: kw,
      city: c || undefined,
      platforms: plats,
      ...(salary.trim() ? { salary: salary.trim() } : {}),
      ...(workYear.trim() ? { workYear: workYear.trim() } : {}),
    })
    setSearchRes((prev: any) => {
      if (override?.platforms && prev?.jobs) {
        const replaced = new Set(override.platforms)
        const keptJobs = (prev.jobs ?? []).filter((j: any) => !replaced.has(j.source))
        const keptSources = (prev.sources ?? []).filter((s: any) => !replaced.has(s.source))
        return {
          ...res,
          jobs: [...(res.jobs ?? []), ...keptJobs],
          sources: [...keptSources, ...(res.sources ?? [])],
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
      url: job.jobDetail,
      title: job.title,
      company: job.company,
    })
    setNotice(res?.application?.status === 'already_tracked' ? '该岗位已在投递列表中' : `已加入待投：${job.title}`)
  })

  const handleWatchCheck = () => runAction(async () => {
    const kw = keyword.trim() || 'FDE'
    if (!keyword.trim()) setKeyword(kw)
    const res = await callRpc('watchCheck', {
      keyword: kw,
      city: city.trim() || undefined,
      platforms: selectedPlatforms,
    })
    setWatchRes(res)
  })

  const handleLoadApps = (platform = appPlatform) => runAction(async () => {
    setAppPlatform(platform)
    const res = await callRpc('applications', { platform })
    setAppsRes(res)
  })

  const handleLoginPlatform = (platform: Platform) => runAction(async () => {
    const res = await callRpc('login', { platform, waitSeconds: 60 })
    setNotice(`${platformShort(platform)}：${res?.detail || res?.status || '已完成'}`)
    await refreshProfile()
  })

  const handleOpenBrowser = (platform?: Platform, url?: string) => runAction(async () => {
    const res = await callRpc('openBrowser', { ...(platform ? { platform } : {}), ...(url ? { url } : {}) })
    setNotice(res?.detail || res?.status || '已打开持久化浏览器')
    await refreshProfile()
  })

  React.useEffect(() => {
    if (tab === 'applications' && !appsRes) void handleLoadApps(appPlatform)
  }, [tab])

  const jobs: any[] = searchRes?.jobs ?? []
  const selectedJob = jobs.find((j) => j.jobDetail === selectedUrl) ?? jobs[0] ?? null
  const activeDetail = selectedJob ? detailCache[selectedJob.jobDetail] : null
  const browserConnected = Boolean(profileRes?.managedChromeRunning ?? searchRes?.browserConnected)

  const togglePlatform = (p: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    )
  }

  return (
    <div className="dsh-jobs-root">
      {/* ── Topbar ── */}
      <div className="dj-topbar">
        <div className="dj-brand">
          <span className="dj-brand-icon"><JobsMark size={15} /></span>
          <span>找工作</span>
        </div>

        <div className="dj-seg" role="tablist">
          <button className={`dj-seg-btn ${tab === 'search' ? 'is-active' : ''}`} onClick={() => setTab('search')}>搜职位</button>
          <button className={`dj-seg-btn ${tab === 'watch' ? 'is-active' : ''}`} onClick={() => setTab('watch')}>新岗巡检</button>
          <button className={`dj-seg-btn ${tab === 'applications' ? 'is-active' : ''}`} onClick={() => setTab('applications')}>投递追踪</button>
        </div>

        <div className="dj-spacer" />

        <button className="dj-status-btn" onClick={() => { setShowBrowserModal(true); void refreshProfile() }} title="查看本机浏览器连接与四站登录状态">
          <span className={`dj-dot ${browserConnected ? 'is-ok' : 'is-warn'}`} />
          <span>{browserConnected ? '浏览器已连接' : '未连浏览器'}</span>
        </button>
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

      {/* ── Tab 1: Search (Master-Detail) ── */}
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
                {loading ? '检索中…' : '搜索'}
              </button>
            </div>

            {showFilters && (
              <div className="dj-search-row">
                <input className="dj-input-standalone" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="薪资 如 30-50K" />
                <input className="dj-input-standalone" value={workYear} onChange={(e) => setWorkYear(e.target.value)} placeholder="经验 如 5-10年" />
              </div>
            )}
          </div>

          {searchRes && (
            <div className="dj-coverage">
              <span style={{ fontWeight: 600 }}>
                {searchRes.coverageSummary?.status === 'full' ? '完整覆盖' : searchRes.coverageSummary?.status === 'partial' ? '部分覆盖' : '未覆盖'}
                {' · '}{jobs.length} 条
              </span>
              {(searchRes.sources ?? []).map((src: any) => {
                const info = sourceStatusInfo(src)
                const diagTip = src.diagnostics ? `耗时 ${src.diagnostics.waitMs ?? 0}ms · 匹配 ${src.diagnostics.matchedRequestCount ?? 0} · ${src.diagnostics.reason ?? ''}` : src.action
                return (
                  <span key={src.source} className="dj-cov-tag" title={diagTip}>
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
              <div className="dj-brand-icon" style={{ width: 38, height: 38, borderRadius: 10 }}>
                <JobsMark size={22} />
              </div>
              <div className="dj-empty-title">{searchRes ? '本次未找到匹配职位' : '全网实时搜岗'}</div>
              <div className="dj-empty-sub">
                {searchRes
                  ? '可检查上方各平台覆盖状态，点击「重试」或「去登录」补齐缺失来源。'
                  : '复用本机真实浏览器裸 CDP 直连 BOSS、猎聘、51job、智联，支持已渲染 DOM 降级与投递追踪。'}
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
                  <>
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
                        <button className="dj-btn" disabled={loading} onClick={() => void handlePrepareApply(selectedJob)}>
                          加入待投
                        </button>
                        <a className="dj-btn" href={selectedJob.jobDetail} target="_blank" rel="noreferrer">
                          原站打开 ↗
                        </a>
                      </div>
                    </div>

                    {activeDetail ? (
                      <div className="dj-jd-body">
                        {activeDetail.jobDescription || activeDetail.detail || JSON.stringify(activeDetail, null, 2)}
                      </div>
                    ) : (
                      <div className="dj-empty" style={{ paddingTop: 64 }}>
                        <div className="dj-empty-sub">点击右上角「读取完整 JD」通过真实浏览器拉取原站岗位要求，或直接点击「原站打开」查看。</div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Tab 2: Watch Loop ── */}
      {tab === 'watch' && (
        <div className="dj-scroll-pane">
          <div className="dj-section-bar">
            <div className="dj-input-group" style={{ maxWidth: 360 }}>
              <input className="dj-input is-kw" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="巡检关键词，如 FDE" />
              <input className="dj-input is-city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="城市" />
            </div>
            <button className="dj-btn is-primary" disabled={loading} onClick={() => void handleWatchCheck()}>
              {loading ? '巡检中…' : '立即巡检新岗位'}
            </button>
          </div>

          {watchRes ? (
            <>
              <div className="dj-coverage" style={{ borderRadius: 8, border: '1px solid var(--dsw-alias-border-l1)', marginBottom: 14 }}>
                <span style={{ fontWeight: 600 }}>
                  {watchRes.baseline ? '首次基线已建立' : `新增 ${watchRes.newCount ?? 0} 条`}
                  {' · '}
                  {watchRes.coverageSummary?.status === 'full' ? '完整覆盖' : watchRes.coverageSummary?.status === 'partial' ? '部分覆盖' : '未覆盖'}
                </span>
                {(watchRes.sources ?? []).map((src: any) => {
                  const info = sourceStatusInfo(src)
                  return (
                    <span key={src.source} className="dj-cov-tag">
                      <span className={`dj-dot is-${info.tone}`} />
                      <span>{platformShort(src.source)} {info.text}</span>
                    </span>
                  )
                })}
              </div>

              {(watchRes.newJobs ?? []).length > 0 ? (
                <table className="dj-table">
                  <thead>
                    <tr>
                      <th>职位</th>
                      <th>公司</th>
                      <th>薪资</th>
                      <th>来源</th>
                      <th style={{ textAlign: 'right' }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(watchRes.newJobs ?? []).map((job: any) => (
                      <tr key={job.jobDetail}>
                        <td style={{ fontWeight: 600 }}>{job.title}</td>
                        <td>{job.company || '—'}</td>
                        <td className="dj-job-salary">{job.salary || '—'}</td>
                        <td><span className="dj-source-badge">{platformShort(job.source)}</span></td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="dj-btn is-sm" style={{ marginRight: 6 }} onClick={() => void handlePrepareApply(job)}>待投</button>
                          <a className="dj-btn is-sm" href={job.jobDetail} target="_blank" rel="noreferrer">原站 ↗</a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="dj-empty">
                  <div className="dj-empty-sub">
                    {watchRes.coverageSummary?.status === 'partial'
                      ? `本轮仅部分覆盖（未覆盖：${(watchRes.coverageSummary?.uncoveredPlatforms ?? []).join(', ')}），已覆盖平台暂无新增。`
                      : '已覆盖平台本轮暂无新增岗位。'}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="dj-empty">
              <div className="dj-empty-title">新岗增量巡检</div>
              <div className="dj-empty-sub">首次运行建立基线，之后仅提醒新增岗位，并严格标注「完整覆盖 / 部分覆盖」，绝不将抓包失败误报为无新增。</div>
            </div>
          )}
        </div>
      )}

      {/* ── Tab 3: Applications Tracker ── */}
      {tab === 'applications' && (
        <div className="dj-scroll-pane">
          <div className="dj-section-bar">
            <div className="dj-platforms">
              {PLATFORMS.map((p) => (
                <button key={p.id} className={`dj-chip ${appPlatform === p.id ? 'is-on' : ''}`} onClick={() => void handleLoadApps(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            <button className="dj-btn is-sm" disabled={loading} onClick={() => void handleLoadApps(appPlatform)}>刷新</button>
          </div>

          {(appsRes?.applications ?? []).length === 0 ? (
            <div className="dj-empty">
              <div className="dj-empty-title">暂无本地投递记录</div>
              <div className="dj-empty-sub">在「搜职位」选中意向岗位后点击「加入待投」，即可在此统一追踪。</div>
            </div>
          ) : (
            <table className="dj-table">
              <thead>
                <tr>
                  <th>职位</th>
                  <th>公司</th>
                  <th>状态</th>
                  <th>更新时间</th>
                  <th style={{ textAlign: 'right' }}>原站</th>
                </tr>
              </thead>
              <tbody>
                {(appsRes.applications ?? []).map((app: any) => (
                  <tr key={app.url}>
                    <td style={{ fontWeight: 600 }}>{app.title || app.url}</td>
                    <td>{app.company || '—'}</td>
                    <td><span className="dj-source-badge">{app.status}</span></td>
                    <td style={{ color: 'var(--dsw-alias-label-secondary)' }}>{app.updatedAt ? String(app.updatedAt).slice(0, 16).replace('T', ' ') : '—'}</td>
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

      {/* ── Browser & Login Modal ── */}
      {showBrowserModal && (
        <div className="dj-modal-mask" onClick={() => setShowBrowserModal(false)}>
          <div className="dj-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dj-modal-head">
              <span>浏览器与四站登录</span>
              <button className="dj-btn is-sm is-ghost" onClick={() => setShowBrowserModal(false)}>✕</button>
            </div>
            <div className="dj-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className={`dj-dot ${browserConnected ? 'is-ok' : 'is-warn'}`} />
                  <strong>{browserConnected ? '已连接持久化浏览器' : '尚未连接浏览器'}</strong>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="dj-btn is-sm is-primary" disabled={loading} onClick={() => void handleOpenBrowser()}>打开 / 重开</button>
                  <button className="dj-btn is-sm" disabled={loading} onClick={() => runAction(async () => { await callRpc('closeBrowser', {}); setNotice('已优雅关闭专用浏览器'); await refreshProfile() })}>关闭</button>
                </div>
              </div>

              {profileRes?.profileDir && (
                <div style={{ fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)', wordBreak: 'break-all' }}>
                  Profile：{profileRes.profileDir}（Cookie 仅为本地线索，站点登录态以页面渲染为准）
                </div>
              )}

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
                          {info?.sessionEvidence ?? '未检测'}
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
