---
name: find-jobs
description: 全网找工作助手：通过零 Playwright / 零 Runtime 域裸 CDP 覆盖 BOSS 直聘、猎聘、51job、智联实时搜岗（含 BOSS 滚动加载 + 8 维服务端筛选）、看 JD、建档待投、投递追踪、简历管理与每日巡岗。
---

# 全网找工作（dsh-jobs）

在 DSH 会话中**直接调用本插件注册的 `jobs_*` 工具**（无需在 Bash 手写脚本或启动 Playwright）：

- **搜岗与详情**：`jobs_search`、`jobs_detail`
- **浏览器与登录**：`jobs_profile_status`、`jobs_login_status`、`jobs_login`、`jobs_open_browser`
- **投递与巡岗**：`jobs_prepare_apply`、`jobs_applications`、`jobs_watch_check`
- **本地简历库**：`jobs_resume_list`、`jobs_resume_get`、`jobs_resume_save`、`jobs_resume_delete`

平台标识：`zhipin`（BOSS 直聘）、`liepin`（猎聘）、`51job`（前程无忧）、`zhaopin`（智联招聘）。

---

## 核心策略：确保拿到足够且高质量的真实数据

### 1. BOSS 直聘滚动加载 + 8 维服务端原生筛选（杜绝只拿 10 条推荐流）

- `jobs_search` 对 BOSS 已采用**暖页复用 + 末响应去降级 + 零 Runtime 域滚动自动加载 + SSR DOM 双通道兜底**（弃用重复率 ~78% 的 URL `page=N` 循环），按 `encryptJobId` 去重，并以 `hasMore===false` 与连续无新增双条件收敛。
- **优先直传服务端原生筛选参数**：只要用户给了薪资、年限、学历、职位类型、行业、公司规模、融资阶段或区县条件，必须直接传入 `jobs_search`，让 BOSS 服务端先过滤再滚动（大厂与高匹配岗位更容易浮出）：
  - `salary`：`3K以下` / `3-5K` / `5-10K` / `10-20K` / `20-50K` / `50K以上`（或自定义区间如 `30-50K`）
  - `workYear`：`经验不限` / `应届生` / `1年以内` / `1-3年` / `3-5年` / `5-10年` / `10年以上` / `在校生`
  - `education`：`大专` / `本科` / `硕士` / `博士` / `高中` / `中专/中技` / `初中及以下`
  - `jobType`：`全职` / `兼职`
  - `industry`：支持逗号多选（如 `"互联网,人工智能"`）或预设 `"互联网/AI"`（自动展开 17 个互联网/AI 子行业）
  - `scale`：`0-20人` / `20-99人` / `100-499人` / `500-999人` / `1000-9999人` / `10000人以上`
  - `stage`：`未融资` / `天使轮` / `A轮` / `B轮` / `C轮` / `D轮及以上` / `已上市` / `不需要融资`
  - `area`：区县多选（如 `"海淀,朝阳"` 或 6 位区县码）
- **控制采样深度**：
  - 默认 BOSS 滚动 3 次（约 45–60 条）、51job/猎聘点击分页器翻 2 页、智联翻 2 页（遇无新增或 `hasMore=false` 自动收敛）；
  - 需要完整市场样貌、行业盘点或大厂深挖时，显式传 `maxScrolls: 10~20`（可拿 150–240+ 条）或 `minPerPlatform: 50~200`；51job 传 `maxPages: 8~25`（约 160–500 条），猎聘/智联按池子大小传 `maxPages: 4~8`；
  - 搜全国不限城市时显式传 `city: ""`（不要省略 `city`，省略会使用默认城市）。

### 2. 登录引导、安全验证与异常严格区分

- **前台发现 `login_required` 立即引导登录**：不要把登录弱化成文末可选菜单；直接调用 `jobs_login`（传 `platform` 和 `waitSeconds: 120`）置前打开官方登录页，明确请用户扫码/登录后重跑缺失平台补齐四站。
- **遇到 `access_restricted`（安全验证）**：禁止自动绕过，调用 `jobs_open_browser` 置前打开原站页面由用户亲自完成验证后重跑。
- **严格区分抓包失败与登录失效**：`capture_timeout` / `capture_failed` / `parse_empty` 表示已连浏览器但未捕获接口，**不是未登录**，不要调用 `jobs_login`；`coverage: "rendered_dom"` 表示降级读取了已渲染页面卡片；覆盖不全时标明「**部分覆盖**」。`interruption: "pagination_stalled"`（翻页零新增即收敛，通常该站只回了 1 页）必须按「部分覆盖」呈现，禁止当全量；搜索前已自动核验会话凭证，`diagnostics.reason` 以 `session_gate:` 开头即为掉登录（本轮未采数），应直接引导登录后重跑。
- **无人值守 / 定时巡岗场景**：禁止阻塞等待扫码，不得将未覆盖平台误报为「无新增岗位」，必须列出 `coverageSummary`（实际覆盖平台 + 条数 + 未覆盖平台 + 覆盖状态）。

### 3. 交付格式与数据诚实纪律

- **结论先行**：先汇报覆盖状态（完整覆盖 / 部分覆盖）、各平台去重条数、滚动/翻页数（`diagnostics.scrollCount` / `pagesCompleted`）、是否收敛（`diagnostics.converged`）、生效的服务端筛选（`diagnostics.appliedFilters`）及未覆盖原因；
- 按**岗位 ID / 官方链接**去重并保留官方链接与观察时间（`observedAt`），缺失字段写「待核实」，绝不编造岗位、薪资或 JD；
- 分析具体岗位前，先调用 `jobs_detail` 获取完整 JD；修改简历后调用 `jobs_resume_save`（编辑已有简历务必传原 `id` 避免重复新建）。
