/* eslint-disable */
/** dsh-jobs — client half (web). BUILD ARTIFACT — edit src/client/ and run npm run build. */
window.__ModuleLoader__.load({
  id: 'dsh-jobs',
  factory(__shellRequire) {
    const module = { exports: {} }
    const exports = module.exports
    const require = (id) => __shellRequire(id)
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var React2 = __toESM(require("react"), 1);

// src/client/styles.css
var styles_default = ".dsh-jobs-root {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  background: var(--dsw-alias-bg-base, #ffffff);\n  color: var(--dsw-alias-label-primary, #111827);\n  font-family: inherit;\n  font-size: 13px;\n}\n\n.dsh-jobs-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 14px 20px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));\n  flex-shrink: 0;\n}\n\n.dsh-jobs-title-group {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n\n.dsh-jobs-title {\n  font-size: 16px;\n  font-weight: 600;\n  margin: 0;\n}\n\n.dsh-jobs-subtitle {\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n}\n\n.dsh-jobs-tabs {\n  display: flex;\n  gap: 6px;\n}\n\n.dsh-jobs-tab {\n  padding: 6px 12px;\n  border-radius: 8px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  cursor: pointer;\n  font-size: 13px;\n  font-weight: 500;\n}\n\n.dsh-jobs-tab:hover {\n  background: var(--dsw-alias-bg-elevated, rgba(128, 128, 128, 0.08));\n  color: var(--dsw-alias-label-primary, #111827);\n}\n\n.dsh-jobs-tab.is-active {\n  background: var(--dsw-alias-brand-primary, #111827);\n  color: var(--dsw-alias-label-primary-foreground, #ffffff);\n}\n\n.dsh-jobs-body {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 18px 20px 28px;\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n}\n\n.dsh-jobs-card {\n  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.2));\n  border-radius: 12px;\n  padding: 14px 16px;\n  background: var(--dsw-alias-bg-elevated, rgba(128, 128, 128, 0.04));\n}\n\n.dsh-jobs-row {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 10px;\n}\n\n.dsh-jobs-input {\n  padding: 7px 10px;\n  border-radius: 8px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));\n  background: var(--dsw-alias-bg-base, #ffffff);\n  color: var(--dsw-alias-label-primary, #111827);\n  font-size: 13px;\n  min-width: 140px;\n}\n\n.dsh-jobs-btn {\n  padding: 7px 14px;\n  border-radius: 8px;\n  border: 1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28));\n  background: var(--dsw-alias-bg-base, #ffffff);\n  color: var(--dsw-alias-label-primary, #111827);\n  cursor: pointer;\n  font-size: 13px;\n  font-weight: 500;\n}\n\n.dsh-jobs-btn:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n.dsh-jobs-btn.is-primary {\n  background: var(--dsw-alias-brand-primary, #111827);\n  color: var(--dsw-alias-label-primary-foreground, #ffffff);\n  border-color: transparent;\n}\n\n.dsh-jobs-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 3px 9px;\n  border-radius: 999px;\n  font-size: 12px;\n  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22));\n}\n\n.dsh-jobs-pill.is-ok {\n  color: var(--dsw-alias-state-success-primary, #15803d);\n  border-color: var(--dsw-alias-state-success-primary, #15803d);\n}\n\n.dsh-jobs-pill.is-warn {\n  color: var(--dsw-alias-state-warn-primary, #b45309);\n  border-color: var(--dsw-alias-state-warn-primary, #b45309);\n}\n\n.dsh-jobs-pill.is-danger {\n  color: var(--dsw-alias-state-danger-primary, #b91c1c);\n  border-color: var(--dsw-alias-state-danger-primary, #b91c1c);\n}\n\n.dsh-jobs-list {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.dsh-jobs-item {\n  border: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.18));\n  border-radius: 10px;\n  padding: 12px 14px;\n  background: var(--dsw-alias-bg-base, #ffffff);\n  display: flex;\n  justify-content: space-between;\n  align-items: flex-start;\n  gap: 12px;\n}\n\n.dsh-jobs-item-title {\n  font-size: 14px;\n  font-weight: 600;\n  margin: 0 0 4px;\n}\n\n.dsh-jobs-item-meta {\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary, #6b7280);\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n\n.dsh-jobs-salary {\n  color: var(--dsw-alias-state-warn-primary, #b45309);\n  font-weight: 600;\n}\n\n.dsh-jobs-detail-box {\n  white-space: pre-wrap;\n  line-height: 1.55;\n  font-size: 13px;\n  max-height: 300px;\n  overflow-y: auto;\n  margin-top: 10px;\n  padding-top: 10px;\n  border-top: 1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.16));\n}\n\n.dsh-jobs-entry-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border: none;\n  background: transparent;\n  color: inherit;\n  cursor: pointer;\n  padding: 0;\n}\n";

// src/client/app.tsx
var React = __toESM(require("react"), 1);
var ALL_PLATFORMS = [
  { id: "zhipin", label: "BOSS \u76F4\u8058" },
  { id: "liepin", label: "\u730E\u8058" },
  { id: "51job", label: "\u524D\u7A0B\u65E0\u5FE7 51job" },
  { id: "zhaopin", label: "\u667A\u8054\u62DB\u8058" }
];
function statusBadge(source) {
  const st = String(source?.status ?? "unknown");
  if (st === "ok") {
    return {
      label: source?.coverage === "rendered_dom" ? `DOM\u964D\u7EA7 (${source.count ?? 0})` : `API\u6B63\u5E38 (${source.count ?? 0})`,
      tone: "ok"
    };
  }
  if (st === "empty") return { label: "\u65E0\u5339\u914D (0)", tone: "ok" };
  if (st === "capture_timeout" || st === "capture_failed" || st === "parse_empty") {
    return { label: `\u6293\u5305\u672A\u6355\u83B7 (${st})`, tone: "warn" };
  }
  if (st === "login_required") return { label: "\u9700\u767B\u5F55", tone: "danger" };
  if (st === "access_restricted") return { label: "\u9700\u5B89\u5168\u9A8C\u8BC1", tone: "warn" };
  if (st === "rate_limited") return { label: "\u89E6\u53D1\u9891\u63A7", tone: "warn" };
  return { label: st, tone: "warn" };
}
function JobsApp({ callRpc }) {
  const [tab, setTab] = React.useState("search");
  const [keyword, setKeyword] = React.useState("FDE");
  const [city, setCity] = React.useState("\u5317\u4EAC");
  const [salary, setSalary] = React.useState("");
  const [workYear, setWorkYear] = React.useState("");
  const [selectedPlatforms, setSelectedPlatforms] = React.useState(["zhipin", "liepin", "51job", "zhaopin"]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [searchRes, setSearchRes] = React.useState(null);
  const [detailRes, setDetailRes] = React.useState(null);
  const [watchRes, setWatchRes] = React.useState(null);
  const [appPlatform, setAppPlatform] = React.useState("zhipin");
  const [appsRes, setAppsRes] = React.useState(null);
  const [profileRes, setProfileRes] = React.useState(null);
  const [notice, setNotice] = React.useState(null);
  const togglePlatform = (p) => {
    setSelectedPlatforms(
      (prev) => prev.includes(p) ? prev.length > 1 ? prev.filter((x) => x !== p) : prev : [...prev, p]
    );
  };
  const runAction = async (fn) => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
    } catch (err) {
      setError(String(err?.message ?? err));
    } finally {
      setLoading(false);
    }
  };
  const handleSearch = () => runAction(async () => {
    const res = await callRpc("search", {
      keyword: keyword.trim(),
      city: city.trim() || void 0,
      platforms: selectedPlatforms,
      ...salary.trim() ? { salary: salary.trim() } : {},
      ...workYear.trim() ? { workYear: workYear.trim() } : {}
    });
    setSearchRes(res);
  });
  const handleWatchCheck = () => runAction(async () => {
    const res = await callRpc("watchCheck", {
      keyword: keyword.trim(),
      city: city.trim() || void 0,
      platforms: selectedPlatforms
    });
    setWatchRes(res);
  });
  const handleLoadApps = (platform = appPlatform) => runAction(async () => {
    setAppPlatform(platform);
    const res = await callRpc("applications", { platform });
    setAppsRes(res);
  });
  const handleLoadProfile = () => runAction(async () => {
    const res = await callRpc("profileStatus", {});
    setProfileRes(res);
  });
  const handlePrepareApply = (job) => runAction(async () => {
    const res = await callRpc("prepareApply", {
      platform: job.source,
      url: job.jobDetail,
      title: job.title,
      company: job.company
    });
    setNotice(res?.application?.status === "already_tracked" ? "\u8BE5\u5C97\u4F4D\u5DF2\u5728\u672C\u5730\u8FFD\u8E2A\u5217\u8868\u4E2D" : `\u5DF2\u5EFA\u6863\u5F85\u6295\uFF1A${job.title}`);
  });
  const handleReadDetail = (url) => runAction(async () => {
    const res = await callRpc("detail", { url });
    setDetailRes({ url, data: res });
  });
  const handleLoginPlatform = (platform) => runAction(async () => {
    const res = await callRpc("login", { platform, waitSeconds: 60 });
    setNotice(`${platform} \u767B\u5F55\u72B6\u6001\uFF1A${res?.status ?? "done"}${res?.detail ? ` \u2014 ${res.detail}` : ""}`);
    const refreshed = await callRpc("profileStatus", {});
    setProfileRes(refreshed);
  });
  const handleOpenBrowser = (platform, url) => runAction(async () => {
    const res = await callRpc("openBrowser", { ...platform ? { platform } : {}, ...url ? { url } : {} });
    setNotice(res?.detail || res?.status || "\u5DF2\u89E6\u53D1\u6253\u5F00\u771F\u5B9E\u6D4F\u89C8\u5668");
    const refreshed = await callRpc("profileStatus", {});
    setProfileRes(refreshed);
  });
  React.useEffect(() => {
    if (tab === "browser" && !profileRes) void handleLoadProfile();
    if (tab === "applications" && !appsRes) void handleLoadApps(appPlatform);
  }, [tab]);
  return /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-root" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-header" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-title-group" }, /* @__PURE__ */ React.createElement("h1", { className: "dsh-jobs-title" }, "\u627E\u5DE5\u4F5C\u5DE5\u4F5C\u53F0"), /* @__PURE__ */ React.createElement("span", { className: "dsh-jobs-subtitle" }, "BOSS \xB7 \u730E\u8058 \xB7 51job \xB7 \u667A\u8054\uFF08\u88F8 CDP \u539F\u7AD9\u5B9E\u65F6\uFF09")), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-tabs" }, /* @__PURE__ */ React.createElement("button", { className: `dsh-jobs-tab ${tab === "search" ? "is-active" : ""}`, onClick: () => setTab("search") }, "\u804C\u4F4D\u641C\u7D22"), /* @__PURE__ */ React.createElement("button", { className: `dsh-jobs-tab ${tab === "watch" ? "is-active" : ""}`, onClick: () => setTab("watch") }, "\u65B0\u5C97\u5DE1\u68C0"), /* @__PURE__ */ React.createElement("button", { className: `dsh-jobs-tab ${tab === "applications" ? "is-active" : ""}`, onClick: () => setTab("applications") }, "\u6295\u9012\u8FFD\u8E2A"), /* @__PURE__ */ React.createElement("button", { className: `dsh-jobs-tab ${tab === "browser" ? "is-active" : ""}`, onClick: () => setTab("browser") }, "\u6D4F\u89C8\u5668\u4E0E\u8BCA\u65AD"))), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-body" }, error && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card", style: { borderColor: "var(--dsw-alias-state-danger-primary, #b91c1c)" } }, error), notice && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card" }, notice), tab === "search" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row", style: { marginBottom: 10 } }, /* @__PURE__ */ React.createElement("input", { className: "dsh-jobs-input", value: keyword, onChange: (e) => setKeyword(e.target.value), placeholder: "\u804C\u4F4D\u5173\u952E\u8BCD\uFF0C\u5982 FDE" }), /* @__PURE__ */ React.createElement("input", { className: "dsh-jobs-input", style: { minWidth: 100 }, value: city, onChange: (e) => setCity(e.target.value), placeholder: "\u57CE\u5E02" }), /* @__PURE__ */ React.createElement("input", { className: "dsh-jobs-input", style: { minWidth: 110 }, value: salary, onChange: (e) => setSalary(e.target.value), placeholder: "\u85AA\u8D44\uFF0C\u5982 30-50K" }), /* @__PURE__ */ React.createElement("input", { className: "dsh-jobs-input", style: { minWidth: 110 }, value: workYear, onChange: (e) => setWorkYear(e.target.value), placeholder: "\u7ECF\u9A8C\uFF0C\u5982 5-10\u5E74" }), /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn is-primary", disabled: loading || !keyword.trim(), onClick: handleSearch }, loading ? "\u68C0\u7D22\u4E2D\u2026" : "\u539F\u7AD9\u641C\u7D22")), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row" }, ALL_PLATFORMS.map((p) => /* @__PURE__ */ React.createElement("label", { key: p.id, className: "dsh-jobs-pill", style: { cursor: "pointer" } }, /* @__PURE__ */ React.createElement("input", { type: "checkbox", checked: selectedPlatforms.includes(p.id), onChange: () => togglePlatform(p.id) }), /* @__PURE__ */ React.createElement("span", null, p.label))))), searchRes && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row", style: { justifyContent: "space-between", marginBottom: 8 } }, /* @__PURE__ */ React.createElement("strong", null, "\u8986\u76D6\u72B6\u6001\uFF1A", searchRes.coverageSummary?.status === "full" ? "\u5B8C\u6574\u8986\u76D6" : searchRes.coverageSummary?.status === "partial" ? "\u90E8\u5206\u8986\u76D6" : "\u672A\u8986\u76D6", "\uFF08\u5171 ", searchRes.jobs?.length ?? 0, " \u6761\uFF09"), /* @__PURE__ */ React.createElement("span", { className: "dsh-jobs-subtitle" }, "\u6D4F\u89C8\u5668\u8FDE\u63A5\uFF1A", searchRes.browserConnected ? "\u5DF2\u8FDE\u63A5" : "\u672A\u8FDE\u63A5")), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row" }, (searchRes.sources ?? []).map((src) => {
    const badge = statusBadge(src);
    return /* @__PURE__ */ React.createElement("span", { key: src.source, className: `dsh-jobs-pill is-${badge.tone}`, title: src.diagnostics ? JSON.stringify(src.diagnostics) : src.action }, /* @__PURE__ */ React.createElement("strong", null, src.source), ": ", badge.label, src.diagnostics?.waitMs ? ` \xB7 ${Math.round(src.diagnostics.waitMs / 1e3)}s` : "");
  }))), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-list" }, (searchRes.jobs ?? []).map((job) => /* @__PURE__ */ React.createElement("div", { key: job.jobDetail, className: "dsh-jobs-item" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-title" }, job.title), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-meta" }, /* @__PURE__ */ React.createElement("span", null, "[", job.source, "]"), job.company && /* @__PURE__ */ React.createElement("span", null, job.company), job.address && /* @__PURE__ */ React.createElement("span", null, job.address), job.salary && /* @__PURE__ */ React.createElement("span", { className: "dsh-jobs-salary" }, job.salary)), detailRes?.url === job.jobDetail && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-detail-box" }, detailRes.data?.jobDescription || detailRes.data?.detail || JSON.stringify(detailRes.data, null, 2))), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row", style: { flexShrink: 0 } }, /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn", disabled: loading, onClick: () => handleReadDetail(job.jobDetail) }, "\u67E5 JD"), /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn", disabled: loading, onClick: () => handlePrepareApply(job) }, "\u5EFA\u6863\u5F85\u6295"), /* @__PURE__ */ React.createElement("a", { className: "dsh-jobs-btn", href: job.jobDetail, target: "_blank", rel: "noreferrer", style: { textDecoration: "none" } }, "\u539F\u7AD9\u6253\u5F00"))))))), tab === "watch" && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row", style: { marginBottom: 12 } }, /* @__PURE__ */ React.createElement("input", { className: "dsh-jobs-input", value: keyword, onChange: (e) => setKeyword(e.target.value), placeholder: "\u76D1\u63A7\u5173\u952E\u8BCD" }), /* @__PURE__ */ React.createElement("input", { className: "dsh-jobs-input", style: { minWidth: 100 }, value: city, onChange: (e) => setCity(e.target.value), placeholder: "\u57CE\u5E02" }), /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn is-primary", disabled: loading || !keyword.trim(), onClick: handleWatchCheck }, loading ? "\u5DE1\u68C0\u4E2D\u2026" : "\u7ACB\u5373\u5DE1\u68C0\u65B0\u5C97\u4F4D")), watchRes && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-list" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-subtitle" }, watchRes.baseline ? "\u5DF2\u5EFA\u7ACB\u9996\u6B21\u57FA\u7EBF" : `\u65B0\u589E\u5C97\u4F4D\uFF1A${watchRes.newCount ?? 0} \u6761`, " \xB7 ", "\u8986\u76D6\u72B6\u6001\uFF1A", watchRes.coverageSummary?.status === "full" ? "\u5B8C\u6574\u8986\u76D6" : watchRes.coverageSummary?.status === "partial" ? "\u90E8\u5206\u8986\u76D6" : "\u672A\u8986\u76D6"), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row" }, (watchRes.sources ?? []).map((src) => {
    const badge = statusBadge(src);
    return /* @__PURE__ */ React.createElement("span", { key: src.source, className: `dsh-jobs-pill is-${badge.tone}` }, src.source, ": ", badge.label);
  })), (watchRes.newJobs ?? []).map((job) => /* @__PURE__ */ React.createElement("div", { key: job.jobDetail, className: "dsh-jobs-item" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-title" }, job.title), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-meta" }, /* @__PURE__ */ React.createElement("span", null, "[", job.source, "]"), job.company && /* @__PURE__ */ React.createElement("span", null, job.company), job.salary && /* @__PURE__ */ React.createElement("span", { className: "dsh-jobs-salary" }, job.salary))), /* @__PURE__ */ React.createElement("a", { className: "dsh-jobs-btn", href: job.jobDetail, target: "_blank", rel: "noreferrer", style: { textDecoration: "none" } }, "\u539F\u7AD9\u67E5\u770B"))))), tab === "applications" && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row", style: { marginBottom: 12 } }, ALL_PLATFORMS.map((p) => /* @__PURE__ */ React.createElement("button", { key: p.id, className: `dsh-jobs-btn ${appPlatform === p.id ? "is-primary" : ""}`, onClick: () => handleLoadApps(p.id) }, p.label))), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-list" }, (appsRes?.applications ?? []).length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-subtitle" }, "\u5F53\u524D\u5E73\u53F0\u6682\u65E0\u672C\u5730\u6295\u9012\u8FFD\u8E2A\u8BB0\u5F55\u3002") : (appsRes.applications ?? []).map((app) => /* @__PURE__ */ React.createElement("div", { key: app.url, className: "dsh-jobs-item" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-title" }, app.title || app.url), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-meta" }, /* @__PURE__ */ React.createElement("span", null, "\u72B6\u6001\uFF1A", app.status), app.company && /* @__PURE__ */ React.createElement("span", null, app.company), app.updatedAt && /* @__PURE__ */ React.createElement("span", null, "\u66F4\u65B0\uFF1A", app.updatedAt))), /* @__PURE__ */ React.createElement("a", { className: "dsh-jobs-btn", href: app.url, target: "_blank", rel: "noreferrer", style: { textDecoration: "none" } }, "\u539F\u7AD9\u67E5\u770B"))))), tab === "browser" && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-card" }, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-row", style: { marginBottom: 12 } }, /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn is-primary", disabled: loading, onClick: handleLoadProfile }, "\u5237\u65B0\u8BCA\u65AD\u72B6\u6001"), /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn", disabled: loading, onClick: () => handleOpenBrowser() }, "\u6253\u5F00 / \u91CD\u5F00\u6301\u4E45\u5316\u6D4F\u89C8\u5668"), /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn", disabled: loading, onClick: () => runAction(async () => {
    await callRpc("closeBrowser", {});
    setNotice("\u5DF2\u8BF7\u6C42\u4F18\u96C5\u5173\u95ED\u4E13\u7528\u6D4F\u89C8\u5668");
    await handleLoadProfile();
  }) }, "\u4F18\u96C5\u5173\u95ED\u6D4F\u89C8\u5668")), profileRes && /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-list" }, /* @__PURE__ */ React.createElement("div", null, "CDP \u8FDE\u63A5\uFF1A", profileRes.managedChromeRunning ? `\u5DF2\u8FDE\u63A5 (${profileRes.cdpUrl})` : "\u672A\u8FDE\u63A5"), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-subtitle" }, "Profile \u76EE\u5F55\uFF1A", profileRes.profileDir), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-subtitle" }, "\u63D0\u793A\uFF1A\u4E0B\u65B9 Cookie \u72B6\u6001\u4EC5\u4E3A\u672C\u5730\u7EBF\u7D22\uFF0C\u7AD9\u70B9\u5B9E\u9645\u767B\u5F55\u6001\u4EE5\u9875\u9762\u6E32\u67D3\u4E3A\u51C6\u3002"), (profileRes.platforms ?? []).map((p) => /* @__PURE__ */ React.createElement("div", { key: p.platform, className: "dsh-jobs-item" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-title" }, p.platform), /* @__PURE__ */ React.createElement("div", { className: "dsh-jobs-item-meta" }, /* @__PURE__ */ React.createElement("span", null, "Cookie \u7EBF\u7D22\uFF1A", p.sessionEvidence ?? "unknown"), p.lastLoginAt && /* @__PURE__ */ React.createElement("span", null, "\u6700\u8FD1\u786E\u8BA4\uFF1A", p.lastLoginAt))), /* @__PURE__ */ React.createElement("button", { className: "dsh-jobs-btn", disabled: loading, onClick: () => handleLoginPlatform(p.platform) }, "\u53BB\u767B\u5F55 / \u76D1\u542C")))))));
}

// src/client/index.tsx
var NS = "dsh-jobs";
var inject = ["connection", "slots", "locale", "theme", "layout"];
function createRpcCaller(ctx) {
  return async (method, payload) => {
    const conn = ctx.get("connection");
    if (!conn) throw new Error("\u8FDE\u63A5\u670D\u52A1\u5C1A\u672A\u5C31\u7EEA");
    const fullMethod = `jobs.${method}`;
    if (typeof conn.call === "function") return conn.call(fullMethod, payload ?? {});
    if (typeof conn.request === "function") return conn.request(fullMethod, payload ?? {});
    if (typeof conn.rpc === "function") return conn.rpc(fullMethod, payload ?? {});
    const remote = conn.remote?.jobs;
    if (remote && typeof remote[method] === "function") return remote[method](payload ?? {});
    throw new Error(`\u65E0\u6CD5\u8C03\u7528\u8FDC\u7AEF\u65B9\u6CD5 ${fullMethod}`);
  };
}
function PanelEntry(props) {
  return React2.createElement(
    "button",
    {
      type: "button",
      className: "dsh-jobs-entry-btn",
      title: "\u627E\u5DE5\u4F5C\u5DE5\u4F5C\u53F0 (dsh-jobs)",
      onClick: props?.onClick
    },
    React2.createElement(
      "svg",
      {
        width: 18,
        height: 18,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round"
      },
      React2.createElement("rect", { x: 3, y: 7, width: 18, height: 13, rx: 2 }),
      React2.createElement("path", { d: "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }),
      React2.createElement("path", { d: "M3 12h18" })
    )
  );
}
function apply(ctx) {
  const callRpc = createRpcCaller(ctx);
  ctx.effect(() => {
    const styleEl = document.createElement("style");
    styleEl.setAttribute("data-dsh-plugin", NS);
    styleEl.textContent = styles_default;
    document.head.appendChild(styleEl);
    return () => {
      styleEl.remove();
    };
  }, `${NS}: styles`);
  const slots = ctx.get("slots");
  if (slots) {
    ctx.effect(() => slots.inject("main", () => slots.register(
      { name: "main", key: NS, registrant: NS },
      () => React2.createElement(JobsApp, { callRpc })
    )), `${NS}: main panel`);
    ctx.effect(() => slots.inject("sidebar.panellist", () => slots.register(
      { name: "sidebar.panellist", id: NS, order: 25, label: () => "\u627E\u5DE5\u4F5C", registrant: NS },
      (props) => React2.createElement(PanelEntry, props)
    )), `${NS}: panel entry`);
  }
  const layout = ctx.get("layout");
  if (layout?.panelInfo?.subscribe && slots) {
    ctx.effect(() => {
      const storageKey = `${NS}.panel-selected.v1`;
      let restore = false;
      try {
        restore = sessionStorage.getItem(storageKey) === "1";
      } catch {
      }
      let ready = false;
      const remember = () => {
        if (!ready) return;
        try {
          sessionStorage.setItem(storageKey, layout.panelInfo.getSnapshot()?.activePanelId === NS ? "1" : "0");
        } catch {
        }
      };
      const unsubscribe = layout.panelInfo.subscribe(remember);
      const frame = requestAnimationFrame(() => {
        ready = true;
        if (restore && layout.panelInfo.getSnapshot()?.activePanelId == null) {
          try {
            layout.selectPanel(NS);
          } catch {
          }
        }
        remember();
      });
      return () => {
        cancelAnimationFrame(frame);
        unsubscribe();
      };
    }, `${NS}: panel restore`);
  }
}
    return module.exports
  },
})
