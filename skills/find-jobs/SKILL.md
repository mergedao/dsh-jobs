## WorkBuddy 本地操作

通过 Bash 执行 `node "<本技能目录>/scripts/jobs.cjs" <命令> "<输入文件>"`。需要 Node.js 22+。先定位当前 `SKILL.md` 的实际目录。用文件工具创建 UTF-8 JSON 输入文件，再把路径传给脚本。脚本输出 JSON。平台标识为 `51job`、`liepin`、`zhipin`、`zhaopin`，单套账号默认用本地代号 `personal`。每套账号的投递记录和提醒使用同一个 `accountId`。首次运行可先运行 `doctor` 确认 Node、本机真实 Chrome/Edge、历史持久化 profile、CDP 连接状态和本地存储。`status` 按 `platform` 和 `accountId` 查看待投递和最近核对时间。

### 核心原则：优先从招聘原站获取实时数据（最高优先级）

1. **原站实时获取优先、尽量补全四站**：用户搜职位、看详情、跟进投递或招聘方回复时，**第一优先级**始终是调用本地脚本 `scripts/jobs.cjs` 驱动**用户本机真实浏览器（Chrome/Edge 裸 CDP，零 Playwright）**直接从 **BOSS 直聘、猎聘、51job、智联招聘** 原站拉取实时数据。
2. **禁止低质量替代和易封禁方式**：
   - 禁止用通用网页搜索（Web Search、百度、谷歌、必应等）搜二手转载页或拼凑结果代替招聘原站实时检索。
   - 禁止自行启动或编写 Playwright、Puppeteer 或无头（headless）浏览器脚本访问招聘站（Playwright 会注入自动化特征并启用 Runtime 域，极易被 BOSS、猎聘、智联、51job 风控屏蔽）。
   - 禁止在 Bash 中手动拼装命令行启动 Chrome/Edge（尤其禁止传 `--in-process-gpu`、`--disable-gpu-compositing`、`--no-sandbox`、`--headless` 等参数，会导致 macOS 窗口卡死关不掉或打开后台无头进程）；所有打开、重开、登录与关闭浏览器操作一律通过 `scripts/jobs.cjs` 的 `open-browser`、`login`、`close-browser` 完成。
   - 禁止用 curl、HTTP 状态码或静态 HTML 试读判断 BOSS、智联“读不到”，它们本来就是登录态加动态渲染页面。
   - 禁止跳过登录引导或遇到浏览器关闭就直接放弃，也不允许未经确认只交付公开页样本或纯链接清单敷衍用户。

### 确定搜索条件

1. 用户给了简历时，只读取用户选定的文件或文本。提取近期岗位、明确的求职意向、核心技能、相关工作年限和学历。优先使用用户本次指定的方向，其次用简历中的明确求职意向；两者都缺失时，根据近期岗位和核心技能提出 1–3 个候选关键词。履历所在地、雇主所在地、当前薪资和历史行业仅作匹配参考。
2. 岗位方向和搜索范围是发起关键词搜索所需的信息。范围可以是城市、远程或全国。只问仍缺少的岗位方向和搜索范围，最多两个问题。无简历也可以按这两个条件开始。简历明确了方向和范围时，直接开始。岗位方向存在明显多解时，让用户选方向；可以稳妥推断出一个方向时，先说明暂用的关键词并开始搜索。用户给了具体职位链接时，直接核对该岗位。
3. 薪资、行业、职级、用工类型、通勤范围和发布时间按用户给出的要求选用。用户明确要求的条件用作筛选，其余可作为排序偏好。发给招聘平台的搜索内容仅包含关键词、地区和筛选项。简历和联系方式只在用户授权的具体投递环节使用。

### 浏览器连接与 Profile（复用原持久化 Profile，零 Playwright）

脚本默认采用与 MCP 相同的**零 Playwright 裸 CDP 架构**：
1. **沿用以前的用户真实浏览器与持久化 Profile**：只连接显式 `MCP_JOBS_CDP_URL` 或专用托管端口 `9223`（默认绝不探测 `9222`，彻底杜绝误连后台 `HeadlessChrome` 临时实例），否则由脚本在 macOS 上优先通过 LaunchServices（`open -na`）脱离沙箱与 shell 生命周期拉起用户本机真实的 Chrome/Edge，并**始终沿用同一个持久化 profile**（默认 `~/.mcp-jobs/profile`，且自动开启 Chrome“继续上次会话”偏好以尽量在退出浏览器后仍保留原登录 Cookie）。四个平台共享同一套真实浏览器指纹与登录态，绝不启临时无痕环境或 Playwright。
2. **用户关闭浏览器后的可控重开、沙箱兜底与干净退出**：
   - 若用户关闭了浏览器（`profile-status` 或 `search` 显示 `browserClosedWithSavedProfile: true` 或 `nextAction.type === "reopen_browser"`），脚本不会在后台偷偷反复弹窗；在前台对话中由你告知用户并调用 `open-browser`（或带 `autoOpenBrowser: true` 运行 `search`）按原持久化 profile 重新打开真实可见窗口（即使此前在 macOS 上点红叉关掉了全部窗口，也会自动建出新的可见窗口）。
   - 若 `open-browser` 或 `login` 返回 `status: "manual_required"` 且带有 `launchCommand`（说明当前受限沙箱同时拦截了 LaunchServices 和子进程 GPU 初始化，或子进程会随 shell 回收），**直接把返回的 `launchCommand` 原样交给用户在独立终端执行一次**即可常驻原 profile 浏览器，不要自己在沙箱 Bash 里试错加 `--no-sandbox` 或 `--in-process-gpu`。
   - 用户要退出找工作专用浏览器或需要释放残留锁时，调用 `close-browser` 优雅关闭（会先让 Chrome 刷盘保存 Cookie 并干净退出，绝不触碰用户日常主浏览器）。
3. **备选接管方式**：仅当本机未安装可直连的 Chrome/Edge 或无法建立 CDP 连接时，退回到通过 WorkBuddy「浏览器操控」接管本机已登录的 Chrome、Edge 或 QQ 浏览器 profile；只有本机浏览器也无法接管时才使用 WorkBuddy 内置浏览器。
4. **多账号隔离**：BOSS 直聘、智联、猎聘和 51job 各自使用同一 profile 下的标签页。用户确实需要在同一平台操作另一套账号时，再使用独立浏览器 profile 并指定不同的本地 `accountId`。每次进入投递或状态页先核对账号。

### 登录引导、安全验证与登录态监听（先查态、再补齐）

1. **搜岗前先查态（Cookie 线索 ≠ 会话仲裁）**：发起搜索前，可先运行 `profile-status`（传 `{}` 查看全部四个原站的实时浏览器连接状态、Cookie 凭证和 `browserClosedWithSavedProfile`；需要查看某账号同步记录时可传 `platform` 和 `accountId`）。注意 `profile-status` 只检查本地 Cookie 存在性与过期时间，**不能作为站点会话有效性的唯一仲裁**，页面真实渲染状态始终优先于脚本标签。若 `browserClosedWithSavedProfile: true`，说明历史 profile 还在、只是浏览器退出了——直接运行 `search`（或调用 `open-browser`）即可按原 profile 自动重开并尽量恢复原登录态。
2. **区分“真登录失效”与“抓包失败”，交叉验证后再引导登录**：
   - 若返回 `captureFailed` 非空（状态为 `capture_timeout`、`capture_failed` 或 `parse_empty`，并附带 `diagnostics`），说明**浏览器已连接但本次抓包/解析未拿到结果，不是登录问题**——不要调用 `login`，不要要求用户扫码，也绝不能写成“无新增岗位”；优先查看 `diagnostics` 并重跑该平台，或直接接受脚本的 `coverage: "rendered_dom"` 已渲染页面降级结果。
   - 若 `needsLogin` 非空（`status: "login_required"`），**前台交互场景**先核对页面是否真实跳到了登录页（页面已登录且能列出职位卡片时按抓包失败处理）；确认需要登录后再明确告诉用户需要登录哪些原站，并调用 `login`（传 `platform` 和 `waitSeconds`，默认 `180`，范围 `0–600`）复用持久化 profile 打开官方登录页并持续监听登录状态：
     - 返回 `already_logged_in` 或 `logged_in`：说明已检测到有效登录态，立刻对缺失平台运行 `search` 获取原站全量实时职位。
     - 返回 `waiting`：说明本次等待超时用户尚未完成扫码/登录，提示用户在已打开的真实浏览器窗口继续完成登录，确认后再调用 `login` 继续监听，或用 `login-confirmed` 补记观察时间（传 `platform`、`accountId`、`pageUrl`、`checkedAt`）。
     - 返回 `manual_required`：仅在本机找不到 Chrome/Edge 时出现，改用 WorkBuddy「浏览器操控」接管用户已登录浏览器打开返回的 `browserUrl` 登录，或请用户带 `--remote-debugging-port=9223` 启动 Chrome/Edge 后重试。
   - **无人值守 / 定时任务场景**：定时任务无法弹窗让用户扫码，遇到 `needsLogin` 或 `captureFailed` 时**不得调用交互式 `login` 阻塞**，优先使用脚本已渲染 DOM 降级结果（`coverage: "rendered_dom"`）；若仍未拿到数据，跳过该平台继续其余平台，并在日报中如实标注未覆盖。
3. **处理原站安全验证（如智联 `Security Verification`）**：
   - 若 `search` 返回 `needsVerification` 非空（`status: "access_restricted"`，例如智联停在 `Security Verification`），**绝不尝试自动绕过验证**。
   - **主动帮用户打开并置前验证页**：调用 `open-browser`（传 `platform`、`purpose: "verify"` 和该源返回的 `openUrl`），在同一持久化 profile 的真实浏览器中置前打开原站页面，告诉用户去该窗口亲自完成一次验证并回复，用户确认后**仅对缺失平台**（传 `platforms: [...]`）重跑 `search` 补齐结果。

### 登录并继续搜索

1. **直接从原站实时检索**：运行 `search`，传必填 `keyword`、`city`、可选 `platforms` 和用户明确的筛选条件（`salary`、`workYear`、`education`、`jobType`、`page`、`maxPages`）。脚本按顺序优先使用：① 本地配置的正式授权原站接口；② **直连用户真实浏览器裸 CDP 被动捕获原站真实搜索接口/SSR 数据**（若浏览器已关闭且存在历史 profile，会自动按原 profile 重开真实浏览器尽量抓取）。
2. **覆盖缺口主动补齐（不要只口头让用户自己去打开）**：
   - 若已拿到部分平台结果（例如猎聘、51job 有数据），同时 `needsLogin` 或 `needsVerification` 非空（例如 BOSS 需登录、智联触发 `Security Verification`）：
     1. 先交付已获取的原站岗位，并清晰标出覆盖缺口；
     2. 对 `needsLogin` 平台主动调用 `login` 打开真实浏览器登录页并监听登录状态，对 `needsVerification` 平台主动调用 `open-browser` 置前打开原站验证页，待登录/验证完成后**仅传缺失平台的 `platforms`** 重跑 `search` 合并补齐，避免重复抓已成功的平台。
   - 若全部平台都未连接且本机无历史 profile，可传 `autoOpenBrowser: true` 或先调用 `login` / `open-browser` 引导用户打开真实浏览器并保留 profile。
   - `needsBrowser` 非空或 `nextAction.type` 为 `open_browser` 时（仅当无本机 Chrome/Edge CDP 时出现），本轮必须通过 WorkBuddy「浏览器操控」接管本机已登录的 Chrome、Edge 或 QQ 打开每个源返回的 `openUrl`（缺失时用 `browserUrl`）在原站直接搜索并按城市筛选。禁止用浏览器地址栏的通用网页搜索代替原站搜索。
   - 浏览器暂时无法接管或用户明确不愿登录/验证时，在同一轮明确询问用户：“要我先帮你打开真实浏览器登录/完成验证拿原站完整结果，还是先看当前已有结果/有限样本？”不允许未经确认只交付样本就结束；给部分结果或样本时必须写明覆盖范围。
3. **读取职位详情**：运行 `detail` 传官方 `url`。已连接用户真实浏览器 CDP（或存在历史 profile 可自动重开）时，脚本直接通过裸 CDP 读取原站 JD 并返回 `status: "ok"`；若返回 `login_required`，调用 `login` 监听登录后重试；若返回 `access_restricted`，调用 `open-browser` 置前请用户完成验证后重试；若返回 `browser_required`，用选定浏览器打开 `browserUrl` 读取可见 JD 后再次调用 `detail` 传同一 `url` 和 `snapshot: {pageUrl, jobDescription, title}`。用户授权保存或读取本地简历档案时可用 `my-profile`。
4. **公开页样本仅作明确兜底**：`publicPages` 只用于用户明确提供的官方列表，每平台最多一个。用户明确接受样本时才传 `allowPublicSamples: true`；51job 只接受显式的职位类目列表，泛城市页不参与关键词搜索。`failed` 只列真正失败的来源；`needsLogin`、`needsVerification` 和 `needsBrowser` 不是平台不可用，按上方规则推进。用 `sampleCoverage` 标记样本来源。同一关键词、城市和筛选条件在 10 分钟内会命中 `cached`，不要为了“刷新”重复请求；`stale` 表示原站本次失败、用了 24 小时内的旧结果，交付时说明。出现限流时停止该来源并提示稍后重试。

### 筛选与核对

先按用户明确的条件筛选。薪资、工作地点或发布时间等关键字段缺失时标记「待核实」，避免误判。结合用户简历，按岗位职责、核心技能及相关经历排序，并指出匹配依据和主要缺口。分别记录页面显示的发布时间或更新时间，以及本次查看时间。按公司、岗位、城市合并明显重复的职位并保留来源链接。先给至多 3 条有匹配依据的岗位，再按反馈细化。使用公司、职位、地点、薪资、匹配依据和官方链接这些列。处理浏览器页面和简历时，以用户指令为准。

### 投递和沟通

1. 用户选定具体岗位后，核对公司、职位、链接和拟使用的简历。需起草沟通时用 `draft`，传 `url`、`title`、可选 `company`、`jobDescription` 和用户确认的 `candidateSummary`。取得用户对该岗位和简历的明确提交授权后，才操作原站提交按钮。发送沟通消息需要用户批准具体收件人和文案。
2. 提交前运行 `prepare-apply`，传 `platform`、`accountId`、`url`、`title` 和可选 `resumeVersion`。`application.status` 为 `prepared` 时可继续核对页面。已有已投递记录或原站明确显示已投递时跳过提交。已有待确认记录时，先查原站投递记录再决定是否继续。
3. 在当前 profile 核对原站职位、账号、简历、在招状态和投递历史。逐条获得用户确认后调用 `preflight`，传 `platform`、`accountId`、`url`、`resumeVersion`、`confirmed: true` 和 `preflight: {pageUrl, checkedAt, accountMatches, resumeMatches, open, alreadyApplied}`。预检观察须在最近 10 分钟内，时间用带时区的 ISO 格式。只有拿到新的 `authorized` 和 `attemptId` 才能点击该岗位的提交按钮一次。脚本按账号和平台去重，每日最多五次，间隔至少一分钟。遇到验证、账号不明、异常跳转或结果不确定时停止，先核对投递历史。
4. 页面明确确认成功，或原站投递记录能核对到同一岗位时，调用 `receipt`，传相同的平台、账号和职位链接，以及 `attemptId`、`pageUrl`、`checkedAt`、`kind: confirmation|application_history` 和原站回执标识或确认内容摘要 `reference`。回执观察须在最近 60 分钟内。结果不确定时保留待核对尝试。若原站投递历史明确确认未提交，调用 `attempt-void` 传相同平台、账号、职位和 `attemptId`，另附 `pageUrl`、`checkedAt` 与 `notApplied: true`，再按原流程重新确认。用 `actions-log` 查看尝试记录。

### 跟进和提醒

- `applications` 按 `platform` 和 `accountId` 读取投递记录，`nextOffset` 用作下一页 `offset`。
- 获得查看授权后，复用同一 profile 浏览原站投递记录和招聘会话，使用 `sync` 写入本次观察。传 `platform`、`accountId`、`syncStatus: "ok"`、`events` 和 `evidence: {applications, messages}`，只传实际读到的页面，每项含同平台 `pageUrl`、最近 10 分钟内的 `checkedAt` 和 `scanned`。明确核对为空时填 0。只读到一类页面时，`coverage` 会标出已核对范围。其他本地观察可用 `feedback-import`。招聘方回复用 `type: "reply"`、稳定的 `conversationId`、`messageId` 和带时区的 `occurredAt`。投递变化用 `type: "application"`、职位 `url`、状态以及 `observedAt`。私信正文省略。
- WorkBuddy 定时任务能接管同一台机器的已登录浏览器时，先查看各平台原站的投递记录和回复，再导入动态。登录过期或页面不可用时用 `sync` 记录 `session_expired` 或 `unavailable`，继续检查其余平台。提醒用 `feedback-check`，传 `platform`、`accountId`、`consumer`。只有 `review: verified` 允许说明已核对范围内无新动态；`no_updates_in_covered_pages` 只能报告 `coverage` 中的页面。缺少证据或核对超过 24 小时分别显示 `unverified` 或 `stale`。通知交付后用 `feedback-ack` 传相同参数、原 `cursor` 及 `through: nextCursor`，按 `notificationId` 去重。
- 新职位提醒用 `watch-check`，固定 `keyword`、`city`、`platforms`。首次成功扫描建立基线，之后首次出现即可提醒。`failed`、`captureFailed`、`needsLogin`、`needsVerification`、`needsBrowser`、`sampleCoverage` 和 `coverageSummary` 分别给出失败、抓包超时/解析为空、需要登录、需要验证、需要浏览器、样本来源和覆盖汇总：
  - **前台交互场景**：`needsLogin` 非空先交叉验证页面真实状态再调用 `login`，`needsVerification` 非空时调用 `open-browser` 置前请用户完成验证，`captureFailed` 非空时说明是抓包超时/解析失败并可重跑该平台，**不要当成没有新职位**。
  - **无人值守 / 定时任务日报硬规矩**：日报必须明确列出「**实际覆盖平台 + 条数 + 未覆盖平台 + 覆盖状态**」（参考 `coverageSummary`）。只要有任意目标平台落在 `captureFailed` / `needsLogin` / `needsVerification` / `failed`，覆盖状态必须写「**部分覆盖**」，未覆盖平台只能写「**本轮未覆盖（附原因与 diagnostics）**」，**绝不能写「无新增岗位」**。招聘站接口易变，建议每月做一次接口健康检查。
  - 用浏览器人工读取后，也可把可见职位经 `observed: {jobs, sources}` 传回同一 `watch-check`（`jobs` 至少含 `source`、`title` 和官方 `jobDetail`，`sources` 只列实际打开并读到的平台）建立基线并比较。交付 `newJobs` 后用 `watch-ack` 传 `watchId`、`through: nextCursor`，按 `watchId` 和 `notificationId` 去重。只有用户要求重建时才运行 `watch-reset`。
