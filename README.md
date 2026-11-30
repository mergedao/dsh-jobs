<h1 align="center">dsh-jobs</h1>

<p align="center"><strong>在 DeepSeek Harness（dsh）里用原生面板查职位，把投递追踪和新岗巡检放进同一个工作台。</strong></p>

<p align="center">BOSS 直聘 · 猎聘 · 前程无忧（51job）· 智联招聘</p>

<p align="center">
  <a href="https://github.com/mergedao/dsh-jobs/stargazers"><img src="https://img.shields.io/github/stars/mergedao/dsh-jobs?style=flat-square&amp;logo=github&amp;label=Stars" alt="GitHub Stars"></a>
  <a href="https://www.npmjs.com/package/dsh-jobs"><img src="https://img.shields.io/npm/v/dsh-jobs?style=flat-square&amp;logo=npm&amp;label=dsh-jobs" alt="dsh-jobs npm 版本"></a>
  <a href="https://www.npmjs.com/package/dsh-jobs"><img src="https://img.shields.io/npm/dm/dsh-jobs?style=flat-square&amp;label=Downloads%20%2F%20month" alt="npm 近 30 天下载量"></a>
  <a href="https://github.com/mergedao/dsh-jobs/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <a href="#安装与挂载">安装与挂载</a> ·
  <a href="#dsh-原生工作台">DSH 原生工作台</a> ·
  <a href="#agent-工具与命令">Agent 工具与命令</a> ·
  <a href="#如何读懂搜索与覆盖状态">覆盖与诊断</a> ·
  <a href="#开发与测试">开发与测试</a> ·
  <a href="#english">English</a>
</p>

## 安装与挂载

**`dsh-jobs` 是面向 DeepSeek Harness（`dsh`）的原生求职插件**，内置零 Playwright 裸 CDP 采集引擎、DSH 原生 Web UI 工作台、8 个 Agent Tools、`/jobs` 斜杠命令以及同步版 [SKILL.md](skills/find-jobs/SKILL.md)。需要 **Node.js 22.12+**。

### 作为 DSH 插件安装

```bash
dsh plugin install dsh-jobs
```

或者在你的 DSH profile `cordis.yml` 中引入（插件自带 [cordis.patch.yml](cordis.patch.yml)）：

```yaml
- id: plugin-jobs
  name: dsh-jobs
  config:
    dataDir: '~/.mcp-jobs'
    defaultCity: '北京'
    defaultAccountId: 'personal'
```

`dataDir` 默认与 `mcp-jobs` / `skill-jobs` 共用 `~/.mcp-jobs`，持久化浏览器 Profile、本地投递追踪记录与新岗巡检基线完全互通。

## DSH 原生工作台

插件通过 DSH `sidebar.panellist` 与 `main` 槽位挂载原生 Web UI，自动适配 DSH 宿主亮/暗色主题（`--dsw-alias-*` Design Tokens），包含四个标签页：

| 面板标签 | 核心能力 |
| --- | --- |
| **职位搜索** | 四站并发实时搜岗，支持关键词、城市、薪资、经验筛选；展示每站覆盖状态胶囊与 `diagnostics` 诊断详情；支持一键查 JD、建档待投、原站打开 |
| **新岗巡检** | 按关键词/城市/平台执行 `watch-check`，首次建立基线，之后展示增量新岗，并强制展示「完整覆盖 / 部分覆盖」与未覆盖平台列表 |
| **投递追踪** | 按平台切换查看本地已建档（`prepared`）与已投递记录、更新时间及原站链接 |
| **浏览器与诊断** | 查看本机 Chrome/Edge 裸 CDP 连接状态、持久化 Profile 目录、四站 Cookie 线索；一键打开/重开浏览器、登录监听与优雅关闭 |

## Agent 工具与命令

### 原生 Agent Tools

| 工具名 | 用途 |
| --- | --- |
| `jobs_search` | 从 BOSS 直聘、猎聘、51job、智联原站实时搜岗，自动区分登录失效与抓包超时，抓包失败自动降级读已渲染 DOM |
| `jobs_detail` | 读取官方职位详情页完整 JD |
| `jobs_profile_status` | 查看 CDP 连接、持久化 Profile 及四站 Cookie 线索（页面真实渲染状态优先） |
| `jobs_login` | 在持久化 Profile 的真实浏览器打开官方登录页并持续监听登录状态（仅前台交互使用） |
| `jobs_open_browser` | 沿用原 Profile 打开/置前真实浏览器，用于重开浏览器或人工处理安全验证 |
| `jobs_applications` | 分平台与 `accountId` 查询本地投递追踪记录 |
| `jobs_prepare_apply` | 为目标岗位本地建档待投（`prepared`） |
| `jobs_watch_check` | 巡检指定条件的新增岗位并返回 `coverageSummary` |

### 斜杠命令

- `/jobs status`：查看本机 CDP 连接状态、持久化 Profile 与四站线索
- `/jobs doctor`：输出环境与浏览器模式诊断 JSON
- `/jobs <关键词>`：快速执行四站搜岗并输出覆盖状态与前 8 条结果

## 如何读懂搜索与覆盖状态

- **零 Playwright 裸 CDP 架构**：复用本机真实 Chrome/Edge 持久化 Profile，仅附加最小协议域（`Network` / `Page` / `Storage` / `DOM`），不启用 `Runtime` 域，最大限度避免风控探测。
- **严格区分「抓包失败」与「需要登录」**：
  - `capture_timeout` / `capture_failed` / `parse_empty` 表示已连接浏览器但本次未捕获到接口响应或解析为空，**不是登录失效**，也不代表无新增岗位；附带 `diagnostics`（等待耗时 `waitMs`、匹配请求数 `matchedRequestCount`、响应体长度 `bodyLength`、最终 URL）。
  - 只有站点明确返回登录错误码或页面真实跳转到登录页时才判 `login_required`。
- **已渲染 DOM 自动降级**：接口抓包超时或取体失败时，自动通过纯协议侧 `DOM.getOuterHTML` 降级提取已渲染职位卡片，标记 `coverage: "rendered_dom"`。
- **定时任务与覆盖汇总**：每次搜索和巡检都会返回 `coverageSummary`（`status: "full" | "partial" | "none"`、`coveredPlatforms`、`uncoveredPlatforms`、`countsByPlatform`）。覆盖不足时状态为「部分覆盖」，未覆盖平台记为「本轮未覆盖」，绝不误报为「无新增岗位」。

## 开发与测试

```bash
npm run build   # 同步引擎 bundle 并编译 client.js（esbuild -> DSH __ModuleLoader__ IIFE）
npm test        # 运行 Host 插件、Tools、/jobs 命令、引擎与 client.js 产物测试
```

- 反馈问题请附上平台名、插件版本、来源 `status` 与 `diagnostics`。[提交 Issue](https://github.com/mergedao/dsh-jobs/issues/new)

## English

**dsh-jobs** is a native DeepSeek Harness (`dsh`) plugin for all-site job search, application tracking, and scheduled new-job watch loops across BOSS Zhipin, Liepin, 51job, and Zhaopin. It ships a native DSH Web UI workbench (`sidebar.panellist` + `main`), 8 agent tools (`jobs_*`), the `/jobs` slash command, and a zero-Playwright raw-CDP capture engine with rendered-DOM fallback and explicit coverage diagnostics.

## License

MIT. Built on [mergedao/mcp-jobs](https://github.com/mergedao/mcp-jobs).
