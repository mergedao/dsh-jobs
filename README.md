<h1 align="center">dsh-jobs</h1>

[![腾讯 WorkBuddy](https://raw.githubusercontent.com/dushaobindoudou/dsh-plugin/main/assets/tencent-promo/tencent-workbuddy.png)](https://curl.qcloud.com/kmsgnXbm) [![腾讯云国际站](https://raw.githubusercontent.com/dushaobindoudou/dsh-plugin/main/assets/tencent-promo/tencent-cloud.png)](https://curl.qcloud.com/LwGF7bzd)

<p align="center"><strong>在 DeepSeek Harness（dsh）里打开「找工作」面板，查职位、跟投递、盯新岗。</strong></p>

<p align="center">BOSS 直聘 · 猎聘 · 前程无忧（51job）· 智联招聘</p>

<p align="center">
  <a href="https://github.com/mergedao/dsh-jobs/stargazers"><img src="https://img.shields.io/github/stars/mergedao/dsh-jobs?style=flat-square&amp;logo=github&amp;label=Stars" alt="GitHub Stars"></a>
  <a href="https://www.npmjs.com/package/dsh-jobs"><img src="https://img.shields.io/npm/v/dsh-jobs?style=flat-square&amp;logo=npm&amp;label=dsh-jobs" alt="dsh-jobs npm 版本"></a>
  <a href="https://www.npmjs.com/package/dsh-jobs"><img src="https://img.shields.io/npm/dm/dsh-jobs?style=flat-square&amp;label=Downloads%20%2F%20month" alt="npm 近 30 天下载量"></a>
  <a href="https://github.com/mergedao/dsh-jobs/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT License"></a>
</p>

<p align="center">
  <a href="#安装与挂载">安装与挂载</a> ·
  <a href="#dsh-原生找工作面板">DSH 原生找工作面板</a> ·
  <a href="#agent-工具与命令">Agent 工具与命令</a> ·
  <a href="#如何读懂搜索与覆盖状态">覆盖与诊断</a> ·
  <a href="#开发与测试">开发与测试</a> ·
  <a href="#english">English</a>
</p>

## 安装与挂载

**`dsh-jobs` 是面向 DeepSeek Harness（`dsh`）的原生找工作插件**，内置零 Playwright / 零 Runtime 域裸 CDP 采集引擎（BOSS 支持暖页末响应去降级 + 滚动自动加载 + 8 维服务端原生筛选）、DSH 原生 Web UI「找工作」面板、13 个 Agent Tools、`/jobs` 斜杠命令、本地岗位缓存与 HTML 简历库，以及专为 DSH 优化的 [SKILL.md](skills/find-jobs/SKILL.md)。需要 **Node.js 22.12+**。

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

`dataDir` 默认与 `mcp-jobs` / `skill-jobs` 共用 `~/.mcp-jobs`，持久化浏览器 Profile、本地投递追踪记录、巡岗条件与巡岗基线完全互通。

## DSH 原生找工作面板

插件通过 DSH `sidebar.panellist` 与 `main` 槽位挂载原生 Web UI（图标取自 [find-jobs](skills/find-jobs/SKILL.md) skill 的 logo），自动适配 DSH 宿主亮/暗色主题（`--dsw-alias-*` Design Tokens）。侧栏入口与面板标题均为「找工作」，顶栏左侧是品牌，右上角依次是浏览器连接状态与功能页签：

| 面板标签 | 核心能力 |
| --- | --- |
| **找工作** | 四站并发实时搜岗，支持关键词、城市、薪资、经验筛选；列表按职位链接去重；右侧详情可读取完整 JD（含公司介绍）、加入待投、原站打开，以及**一键打开当前岗位的 DSH 会话**（岗位上下文自动预填）。当前关键词/城市/平台可一键创建 DSH 定时巡岗任务 |
| **巡岗** | 管理绑定 DSH Host 定时任务的巡岗条件：每条条件自带关键词、城市、平台、每天/每周执行时间（可指定星期），到点由 DSH 投递到大模型会话并调用 `jobs_watch_check`；首次建立基线，之后只记新增岗位；支持立即巡岗、编辑、暂停/启用与两步删除。插件本身不再运行内部定时器，DSH 重启后任务仍然生效 |
| **投递追踪** | 按平台切换查看本地已建档（`prepared`）与已投递记录、更新时间及原站链接 |
| **我的职位** | 面板和 Agent 会话里搜到/巡检到/读过 JD 的岗位自动落本地缓存（按链接去重、刷新更新时间）；支持平台筛选、关键字多词匹配、分页、批量多选发给会话做对比；行内图标操作（会话/JD/待投/原站/更多），删除收进「更多」菜单 |
| **我的简历** | 默认展示简历列表，支持按名称 / 类型 / 场景搜索；列表显示类型、字数与 ATS 就绪度。三种新建方式：模板新建、会话生成、导入 HTML。内置模板按 ATS 单栏结构编写，标准板块标题、纯文本联系方式、无表格/图标；编辑器实时提示字数与占位符。支持预览、编辑、会话优化与导出 PDF |

面板级的岗位缓存与简历数据持久化在 `dataDir` 下的 `dsh-jobs-cache.json` / `dsh-jobs-resumes.json`，与浏览器 Profile 数据同目录管理。

## Agent 工具与命令

### 原生 Agent Tools

| 工具名 | 用途 |
| --- | --- |
| `jobs_search` | 从 BOSS 直聘、猎聘、51job、智联原站实时搜岗（BOSS 滚动加载 + 8 维服务端原生筛选），自动区分登录失效与抓包超时，抓包失败自动降级读已渲染 DOM |
| `jobs_detail` | 读取官方职位详情页完整 JD |
| `jobs_profile_status` | 查看 CDP 连接、持久化 Profile 及四站 Cookie 线索（页面真实渲染状态优先） |
| `jobs_login` | 在持久化 Profile 的真实浏览器打开官方登录页并持续监听登录状态（仅前台交互使用） |
| `jobs_open_browser` | 沿用原 Profile 打开/置前真实浏览器，用于重开浏览器或人工处理安全验证 |
| `jobs_login_status` | 对比 Cookie 基线判定四站登录状态与变化（支持按 `platform` 过滤） |
| `jobs_applications` | 分平台与 `accountId` 查询本地投递追踪记录 |
| `jobs_prepare_apply` | 为目标岗位本地建档待投（`prepared`） |
| `jobs_watch_check` | 按指定关键词/城市/平台执行一次巡岗，返回新增岗位与 `coverageSummary` |
| `jobs_resume_list` | 查看本地简历列表（名称、类型、场景、字数、ATS 评分） |
| `jobs_resume_get` | 读取指定简历的完整 HTML 内容 |
| `jobs_resume_save` | 新建或更新本地简历（编辑已有简历时传 `id`） |
| `jobs_resume_delete` | 删除指定本地简历 |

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
- **定时任务与覆盖汇总**：每次搜索和巡岗都会返回 `coverageSummary`（`status: "full" | "partial" | "none"`、`coveredPlatforms`、`uncoveredPlatforms`、`countsByPlatform`）。覆盖不足时状态为「部分覆盖」，未覆盖平台记为「本轮未覆盖」，绝不误报为「无新增岗位」。

## 开发与测试

```bash
npm run build   # 同步引擎 bundle 并编译 client.js（esbuild -> DSH __ModuleLoader__ IIFE）
npm test        # 运行 Host 插件、Tools、/jobs 命令、引擎与 client.js 产物测试
```

- 反馈问题请附上平台名、插件版本、来源 `status` 与 `diagnostics`。[提交 Issue](https://github.com/mergedao/dsh-jobs/issues/new)

## English

**dsh-jobs** is a native DeepSeek Harness (`dsh`) plugin for all-site job search, application tracking, and scheduled new-job watch loops across BOSS Zhipin, Liepin, 51job, and Zhaopin. It ships a native DSH Web UI workbench (`sidebar.panellist` + `main`) with local job caching (deduped by URL with refreshed timestamps, user-clearable), one-click "open a session about this job", a multi-resume HTML library with PDF export, 13 agent tools (`jobs_*`), the `/jobs` slash command, and a zero-Playwright / zero-Runtime raw-CDP capture engine (with BOSS scroll pagination, 8-dimension server-side filtering, rendered-DOM fallback, and explicit coverage diagnostics).

## License

MIT. Built on [mergedao/mcp-jobs](https://github.com/mergedao/mcp-jobs).
