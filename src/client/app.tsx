import * as React from 'react'

type Platform = 'zhipin' | 'liepin' | '51job' | 'zhaopin'
type TabId = 'search' | 'applications' | 'watch' | 'browser'

const ALL_PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'zhipin', label: 'BOSS 直聘' },
  { id: 'liepin', label: '猎聘' },
  { id: '51job', label: '前程无忧 51job' },
  { id: 'zhaopin', label: '智联招聘' },
]

export type RpcCaller = (method: string, payload?: Record<string, unknown>) => Promise<any>

function statusBadge(source: any): { label: string; tone: 'ok' | 'warn' | 'danger' } {
  const st = String(source?.status ?? 'unknown')
  if (st === 'ok') {
    return {
      label: source?.coverage === 'rendered_dom' ? `DOM降级 (${source.count ?? 0})` : `API正常 (${source.count ?? 0})`,
      tone: 'ok',
    }
  }
  if (st === 'empty') return { label: '无匹配 (0)', tone: 'ok' }
  if (st === 'capture_timeout' || st === 'capture_failed' || st === 'parse_empty') {
    return { label: `抓包未捕获 (${st})`, tone: 'warn' }
  }
  if (st === 'login_required') return { label: '需登录', tone: 'danger' }
  if (st === 'access_restricted') return { label: '需安全验证', tone: 'warn' }
  if (st === 'rate_limited') return { label: '触发频控', tone: 'warn' }
  return { label: st, tone: 'warn' }
}

export function JobsApp({ callRpc }: { callRpc: RpcCaller }) {
  const [tab, setTab] = React.useState<TabId>('search')
  const [keyword, setKeyword] = React.useState('FDE')
  const [city, setCity] = React.useState('北京')
  const [salary, setSalary] = React.useState('')
  const [workYear, setWorkYear] = React.useState('')
  const [selectedPlatforms, setSelectedPlatforms] = React.useState<Platform[]>(['zhipin', 'liepin', '51job', 'zhaopin'])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [searchRes, setSearchRes] = React.useState<any>(null)
  const [detailRes, setDetailRes] = React.useState<{ url: string; data: any } | null>(null)
  const [watchRes, setWatchRes] = React.useState<any>(null)
  const [appPlatform, setAppPlatform] = React.useState<Platform>('zhipin')
  const [appsRes, setAppsRes] = React.useState<any>(null)
  const [profileRes, setProfileRes] = React.useState<any>(null)
  const [notice, setNotice] = React.useState<string | null>(null)

  const togglePlatform = (p: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    )
  }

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

  const handleSearch = () => runAction(async () => {
    const res = await callRpc('search', {
      keyword: keyword.trim(),
      city: city.trim() || undefined,
      platforms: selectedPlatforms,
      ...(salary.trim() ? { salary: salary.trim() } : {}),
      ...(workYear.trim() ? { workYear: workYear.trim() } : {}),
    })
    setSearchRes(res)
  })

  const handleWatchCheck = () => runAction(async () => {
    const res = await callRpc('watchCheck', {
      keyword: keyword.trim(),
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

  const handleLoadProfile = () => runAction(async () => {
    const res = await callRpc('profileStatus', {})
    setProfileRes(res)
  })

  const handlePrepareApply = (job: any) => runAction(async () => {
    const res = await callRpc('prepareApply', {
      platform: job.source,
      url: job.jobDetail,
      title: job.title,
      company: job.company,
    })
    setNotice(res?.application?.status === 'already_tracked' ? '该岗位已在本地追踪列表中' : `已建档待投：${job.title}`)
  })

  const handleReadDetail = (url: string) => runAction(async () => {
    const res = await callRpc('detail', { url })
    setDetailRes({ url, data: res })
  })

  const handleLoginPlatform = (platform: Platform) => runAction(async () => {
    const res = await callRpc('login', { platform, waitSeconds: 60 })
    setNotice(`${platform} 登录状态：${res?.status ?? 'done'}${res?.detail ? ` — ${res.detail}` : ''}`)
    const refreshed = await callRpc('profileStatus', {})
    setProfileRes(refreshed)
  })

  const handleOpenBrowser = (platform?: Platform, url?: string) => runAction(async () => {
    const res = await callRpc('openBrowser', { ...(platform ? { platform } : {}), ...(url ? { url } : {}) })
    setNotice(res?.detail || res?.status || '已触发打开真实浏览器')
    const refreshed = await callRpc('profileStatus', {})
    setProfileRes(refreshed)
  })

  React.useEffect(() => {
    if (tab === 'browser' && !profileRes) void handleLoadProfile()
    if (tab === 'applications' && !appsRes) void handleLoadApps(appPlatform)
  }, [tab])

  return (
    <div className="dsh-jobs-root">
      <div className="dsh-jobs-header">
        <div className="dsh-jobs-title-group">
          <h1 className="dsh-jobs-title">找工作工作台</h1>
          <span className="dsh-jobs-subtitle">BOSS · 猎聘 · 51job · 智联（裸 CDP 原站实时）</span>
        </div>
        <div className="dsh-jobs-tabs">
          <button className={`dsh-jobs-tab ${tab === 'search' ? 'is-active' : ''}`} onClick={() => setTab('search')}>职位搜索</button>
          <button className={`dsh-jobs-tab ${tab === 'watch' ? 'is-active' : ''}`} onClick={() => setTab('watch')}>新岗巡检</button>
          <button className={`dsh-jobs-tab ${tab === 'applications' ? 'is-active' : ''}`} onClick={() => setTab('applications')}>投递追踪</button>
          <button className={`dsh-jobs-tab ${tab === 'browser' ? 'is-active' : ''}`} onClick={() => setTab('browser')}>浏览器与诊断</button>
        </div>
      </div>

      <div className="dsh-jobs-body">
        {error && <div className="dsh-jobs-card" style={{ borderColor: 'var(--dsw-alias-state-danger-primary, #b91c1c)' }}>{error}</div>}
        {notice && <div className="dsh-jobs-card">{notice}</div>}

        {tab === 'search' && (
          <>
            <div className="dsh-jobs-card">
              <div className="dsh-jobs-row" style={{ marginBottom: 10 }}>
                <input className="dsh-jobs-input" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="职位关键词，如 FDE" />
                <input className="dsh-jobs-input" style={{ minWidth: 100 }} value={city} onChange={(e) => setCity(e.target.value)} placeholder="城市" />
                <input className="dsh-jobs-input" style={{ minWidth: 110 }} value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="薪资，如 30-50K" />
                <input className="dsh-jobs-input" style={{ minWidth: 110 }} value={workYear} onChange={(e) => setWorkYear(e.target.value)} placeholder="经验，如 5-10年" />
                <button className="dsh-jobs-btn is-primary" disabled={loading || !keyword.trim()} onClick={handleSearch}>
                  {loading ? '检索中…' : '原站搜索'}
                </button>
              </div>
              <div className="dsh-jobs-row">
                {ALL_PLATFORMS.map((p) => (
                  <label key={p.id} className="dsh-jobs-pill" style={{ cursor: 'pointer' }}>
                    <input type="checkbox" checked={selectedPlatforms.includes(p.id)} onChange={() => togglePlatform(p.id)} />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {searchRes && (
              <>
                <div className="dsh-jobs-card">
                  <div className="dsh-jobs-row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                    <strong>
                      覆盖状态：
                      {searchRes.coverageSummary?.status === 'full' ? '完整覆盖' : searchRes.coverageSummary?.status === 'partial' ? '部分覆盖' : '未覆盖'}
                      （共 {searchRes.jobs?.length ?? 0} 条）
                    </strong>
                    <span className="dsh-jobs-subtitle">
                      浏览器连接：{searchRes.browserConnected ? '已连接' : '未连接'}
                    </span>
                  </div>
                  <div className="dsh-jobs-row">
                    {(searchRes.sources ?? []).map((src: any) => {
                      const badge = statusBadge(src)
                      return (
                        <span key={src.source} className={`dsh-jobs-pill is-${badge.tone}`} title={src.diagnostics ? JSON.stringify(src.diagnostics) : src.action}>
                          <strong>{src.source}</strong>: {badge.label}
                          {src.diagnostics?.waitMs ? ` · ${Math.round(src.diagnostics.waitMs / 1000)}s` : ''}
                        </span>
                      )
                    })}
                  </div>
                </div>

                <div className="dsh-jobs-list">
                  {(searchRes.jobs ?? []).map((job: any) => (
                    <div key={job.jobDetail} className="dsh-jobs-item">
                      <div>
                        <div className="dsh-jobs-item-title">{job.title}</div>
                        <div className="dsh-jobs-item-meta">
                          <span>[{job.source}]</span>
                          {job.company && <span>{job.company}</span>}
                          {job.address && <span>{job.address}</span>}
                          {job.salary && <span className="dsh-jobs-salary">{job.salary}</span>}
                        </div>
                        {detailRes?.url === job.jobDetail && (
                          <div className="dsh-jobs-detail-box">
                            {detailRes.data?.jobDescription || detailRes.data?.detail || JSON.stringify(detailRes.data, null, 2)}
                          </div>
                        )}
                      </div>
                      <div className="dsh-jobs-row" style={{ flexShrink: 0 }}>
                        <button className="dsh-jobs-btn" disabled={loading} onClick={() => handleReadDetail(job.jobDetail)}>查 JD</button>
                        <button className="dsh-jobs-btn" disabled={loading} onClick={() => handlePrepareApply(job)}>建档待投</button>
                        <a className="dsh-jobs-btn" href={job.jobDetail} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>原站打开</a>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {tab === 'watch' && (
          <div className="dsh-jobs-card">
            <div className="dsh-jobs-row" style={{ marginBottom: 12 }}>
              <input className="dsh-jobs-input" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="监控关键词" />
              <input className="dsh-jobs-input" style={{ minWidth: 100 }} value={city} onChange={(e) => setCity(e.target.value)} placeholder="城市" />
              <button className="dsh-jobs-btn is-primary" disabled={loading || !keyword.trim()} onClick={handleWatchCheck}>
                {loading ? '巡检中…' : '立即巡检新岗位'}
              </button>
            </div>
            {watchRes && (
              <div className="dsh-jobs-list">
                <div className="dsh-jobs-subtitle">
                  {watchRes.baseline ? '已建立首次基线' : `新增岗位：${watchRes.newCount ?? 0} 条`}
                  {' · '}覆盖状态：{watchRes.coverageSummary?.status === 'full' ? '完整覆盖' : watchRes.coverageSummary?.status === 'partial' ? '部分覆盖' : '未覆盖'}
                </div>
                <div className="dsh-jobs-row">
                  {(watchRes.sources ?? []).map((src: any) => {
                    const badge = statusBadge(src)
                    return <span key={src.source} className={`dsh-jobs-pill is-${badge.tone}`}>{src.source}: {badge.label}</span>
                  })}
                </div>
                {(watchRes.newJobs ?? []).map((job: any) => (
                  <div key={job.jobDetail} className="dsh-jobs-item">
                    <div>
                      <div className="dsh-jobs-item-title">{job.title}</div>
                      <div className="dsh-jobs-item-meta">
                        <span>[{job.source}]</span>
                        {job.company && <span>{job.company}</span>}
                        {job.salary && <span className="dsh-jobs-salary">{job.salary}</span>}
                      </div>
                    </div>
                    <a className="dsh-jobs-btn" href={job.jobDetail} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>原站查看</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'applications' && (
          <div className="dsh-jobs-card">
            <div className="dsh-jobs-row" style={{ marginBottom: 12 }}>
              {ALL_PLATFORMS.map((p) => (
                <button key={p.id} className={`dsh-jobs-btn ${appPlatform === p.id ? 'is-primary' : ''}`} onClick={() => handleLoadApps(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="dsh-jobs-list">
              {(appsRes?.applications ?? []).length === 0 ? (
                <div className="dsh-jobs-subtitle">当前平台暂无本地投递追踪记录。</div>
              ) : (
                (appsRes.applications ?? []).map((app: any) => (
                  <div key={app.url} className="dsh-jobs-item">
                    <div>
                      <div className="dsh-jobs-item-title">{app.title || app.url}</div>
                      <div className="dsh-jobs-item-meta">
                        <span>状态：{app.status}</span>
                        {app.company && <span>{app.company}</span>}
                        {app.updatedAt && <span>更新：{app.updatedAt}</span>}
                      </div>
                    </div>
                    <a className="dsh-jobs-btn" href={app.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>原站查看</a>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'browser' && (
          <div className="dsh-jobs-card">
            <div className="dsh-jobs-row" style={{ marginBottom: 12 }}>
              <button className="dsh-jobs-btn is-primary" disabled={loading} onClick={handleLoadProfile}>刷新诊断状态</button>
              <button className="dsh-jobs-btn" disabled={loading} onClick={() => handleOpenBrowser()}>打开 / 重开持久化浏览器</button>
              <button className="dsh-jobs-btn" disabled={loading} onClick={() => runAction(async () => { await callRpc('closeBrowser', {}); setNotice('已请求优雅关闭专用浏览器'); await handleLoadProfile() })}>优雅关闭浏览器</button>
            </div>
            {profileRes && (
              <div className="dsh-jobs-list">
                <div>CDP 连接：{profileRes.managedChromeRunning ? `已连接 (${profileRes.cdpUrl})` : '未连接'}</div>
                <div className="dsh-jobs-subtitle">Profile 目录：{profileRes.profileDir}</div>
                <div className="dsh-jobs-subtitle">提示：下方 Cookie 状态仅为本地线索，站点实际登录态以页面渲染为准。</div>
                {(profileRes.platforms ?? []).map((p: any) => (
                  <div key={p.platform} className="dsh-jobs-item">
                    <div>
                      <div className="dsh-jobs-item-title">{p.platform}</div>
                      <div className="dsh-jobs-item-meta">
                        <span>Cookie 线索：{p.sessionEvidence ?? 'unknown'}</span>
                        {p.lastLoginAt && <span>最近确认：{p.lastLoginAt}</span>}
                      </div>
                    </div>
                    <button className="dsh-jobs-btn" disabled={loading} onClick={() => handleLoginPlatform(p.platform)}>去登录 / 监听</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
