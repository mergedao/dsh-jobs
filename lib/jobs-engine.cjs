"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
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

// src/core/cdp.ts
function rawConnect(wsUrl) {
  const cached = rawSessions.get(wsUrl);
  if (cached && cached.ws.readyState === 1) return Promise.resolve(cached);
  rawSessions.delete(wsUrl);
  if (!WS_IMPL) return Promise.reject(new Error("\u5F53\u524D Node \u65E0 WebSocket \u652F\u6301"));
  return new Promise((resolve11, reject) => {
    const ws = new WS_IMPL(wsUrl);
    const session = { ws, seq: 1, pending: /* @__PURE__ */ new Map(), listeners: /* @__PURE__ */ new Set() };
    ws.onopen = () => {
      rawSessions.set(wsUrl, session);
      resolve11(session);
    };
    ws.onerror = () => reject(new Error("CDP WebSocket \u8FDE\u63A5\u5931\u8D25"));
    ws.onclose = () => {
      rawSessions.delete(wsUrl);
      for (const [, entry] of session.pending) {
        if (entry.timer) clearTimeout(entry.timer);
        entry.reject(new Error("CDP \u8FDE\u63A5\u5DF2\u5173\u95ED"));
      }
      session.pending.clear();
    };
    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(String(ev.data));
      } catch {
        return;
      }
      if (msg.id && session.pending.has(msg.id)) {
        const entry = session.pending.get(msg.id);
        session.pending.delete(msg.id);
        if (entry.timer) clearTimeout(entry.timer);
        if (msg.error) entry.reject(new Error(String(msg.error.message ?? "CDP \u9519\u8BEF")));
        else entry.resolve(msg.result);
      } else if (msg.method) {
        for (const listener of session.listeners) {
          try {
            listener(msg);
          } catch {
          }
        }
      }
    };
  });
}
function rawSend(session, method, params) {
  const id = session.seq++;
  return new Promise((resolve11, reject) => {
    const timer = setTimeout(() => {
      if (session.pending.has(id)) {
        session.pending.delete(id);
        reject(new Error(`CDP ${method} \u8D85\u65F6`));
      }
    }, 15e3);
    timer.unref?.();
    session.pending.set(id, { resolve: resolve11, reject, timer });
    session.ws.send(JSON.stringify({ id, method, params: params ?? {} }));
  });
}
function rawClose(wsUrl) {
  const session = rawSessions.get(wsUrl);
  if (session) {
    for (const [, entry] of session.pending) {
      if (entry.timer) clearTimeout(entry.timer);
    }
    session.pending.clear();
    try {
      session.ws.close();
    } catch {
    }
    rawSessions.delete(wsUrl);
  }
}
function rawCloseAll() {
  for (const [, session] of rawSessions) {
    for (const [, entry] of session.pending) {
      if (entry.timer) clearTimeout(entry.timer);
    }
    session.pending.clear();
    try {
      session.ws.close();
    } catch {
    }
  }
  rawSessions.clear();
}
async function rawBrowserSession(cdpUrl) {
  const version = await httpJson(`${cdpUrl}/json/version`);
  const wsUrl = version?.webSocketDebuggerUrl;
  if (!wsUrl) return null;
  return rawConnect(wsUrl).catch(() => null);
}
function pause(ms) {
  return new Promise((resolve11) => setTimeout(resolve11, ms));
}
function jitterPause(minMs, maxMs) {
  const ms = Math.floor(minMs + Math.random() * Math.max(maxMs - minMs, 1));
  return pause(ms);
}
async function httpJson(url, init) {
  const timeout = AbortSignal.timeout(4e3);
  const signal = init?.signal ? AbortSignal.any([timeout, init.signal]) : timeout;
  return fetch(url, { ...init, signal }).then((r) => r.ok ? r.json() : null).catch(() => null);
}
function safeJsonParse(text4) {
  try {
    return JSON.parse(text4);
  } catch {
    return null;
  }
}
function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}
function portOpen(cdpUrl, timeoutMs = 800) {
  return new Promise((resolve11) => {
    let hostname = "127.0.0.1";
    let port = 9223;
    try {
      const parsed = new URL(cdpUrl);
      if (parsed.hostname) hostname = parsed.hostname;
      if (parsed.port) port = Number(parsed.port);
    } catch {
    }
    const socket = net.connect({ host: hostname, port });
    const finish = (open) => {
      socket.destroy();
      resolve11(open);
    };
    socket.setTimeout(timeoutMs, () => finish(false));
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
  });
}
async function rawBoundPageUrl(cdpUrl, roleKey) {
  const key = `${cdpUrl}#${roleKey}`;
  const cached = boundPages.get(key);
  if (!cached || cached.session.ws.readyState !== 1) return null;
  const tabs = await httpJson(`${cdpUrl}/json/list`);
  const tab = (tabs ?? []).find((t) => t.id === cached.targetId && t.type === "page");
  if (!tab) return null;
  const liveUrl = typeof tab.url === "string" && tab.url ? tab.url : cached.lastUrl;
  if (liveUrl) cached.lastUrl = liveUrl;
  return liveUrl ?? null;
}
async function rawEnsurePage(cdpUrl, roleKey, preferredUrl) {
  const key = `${cdpUrl}#${roleKey}`;
  const cached = boundPages.get(key);
  if (cached && cached.session.ws.readyState === 1) {
    const tabs = await httpJson(`${cdpUrl}/json/list`);
    if (tabs?.some((t) => t.id === cached.targetId && t.type === "page")) return cached;
    rawClose(cached.wsUrl);
    boundPages.delete(key);
  }
  const lastSpawn = lastTabSpawnAt.get(key) ?? 0;
  if (Date.now() - lastSpawn < 2e4) return null;
  const spawnTab = async () => {
    const tabs = await httpJson(`${cdpUrl}/json/list`);
    const pageTabs = (tabs ?? []).filter((t) => t.type === "page" && !String(t.url ?? "").startsWith("chrome://profile-picker"));
    const host = hostOf(preferredUrl);
    const rootDomain = host.split(".").slice(-2).join(".");
    const sameSite = pageTabs.find((t) => hostOf(t.url ?? "") === host) ?? (rootDomain ? pageTabs.find((t) => {
      const th = hostOf(t.url ?? "");
      return th === rootDomain || th.endsWith(`.${rootDomain}`);
    }) : void 0);
    if (sameSite?.webSocketDebuggerUrl) return sameSite;
    if (pageTabs.length === 0) {
      const browser = await rawBrowserSession(cdpUrl);
      const createdTarget = browser ? await rawSend(browser, "Target.createTarget", { url: preferredUrl, newWindow: true }).catch(() => null) : null;
      if (createdTarget?.targetId) {
        const refreshed = await httpJson(`${cdpUrl}/json/list`);
        const found = (refreshed ?? []).find((t) => t.id === createdTarget.targetId);
        if (found?.webSocketDebuggerUrl) return found;
      }
    }
    const created = await httpJson(`${cdpUrl}/json/new?${encodeURIComponent(preferredUrl)}`, { method: "PUT" });
    return created?.id ? created : null;
  };
  lastTabSpawnAt.set(key, Date.now());
  const tab = await spawnTab();
  if (!tab?.webSocketDebuggerUrl) return null;
  const session = await rawConnect(tab.webSocketDebuggerUrl).catch(() => null);
  if (!session) return null;
  await rawSend(session, "Page.enable").catch(() => {
  });
  await rawSend(session, "Network.enable").catch(() => {
  });
  const entry = { session, wsUrl: tab.webSocketDebuggerUrl, targetId: tab.id, ...tab.url ? { lastUrl: String(tab.url) } : {} };
  boundPages.set(key, entry);
  return entry;
}
async function getResponseBodyWithRetry(session, requestId, retries = 3) {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await rawSend(session, "Network.getResponseBody", { requestId });
      if (res && typeof res.body === "string" && res.body.length > 0) {
        return { body: res.body, base64Encoded: Boolean(res.base64Encoded) };
      }
      if (res && typeof res.base64Body === "string" && res.base64Body.length > 0) {
        return { body: res.base64Body, base64Encoded: true };
      }
    } catch {
    }
    if (attempt + 1 < retries) await pause(250 * (attempt + 1));
  }
  return null;
}
async function rawScrollPage(session) {
  try {
    await rawSend(session, "Page.navigate", { url: SCROLL_TO_BOTTOM_JS });
    return true;
  } catch {
    return false;
  }
}
async function rawCaptureDomSnapshot(cdpUrl, roleKey, preferredUrl) {
  const entry = await rawEnsurePage(cdpUrl, roleKey, preferredUrl);
  if (!entry) return null;
  const { session, targetId } = entry;
  try {
    await rawSend(session, "DOM.enable").catch(() => {
    });
    const doc = await rawSend(session, "DOM.getDocument", { depth: 1 });
    const nodeId = doc?.root?.nodeId;
    if (!nodeId) return null;
    const outer = await rawSend(session, "DOM.getOuterHTML", { nodeId });
    const html3 = typeof outer?.outerHTML === "string" ? outer.outerHTML : "";
    const tabs = await httpJson(`${cdpUrl}/json/list`);
    const tab = (tabs ?? []).find((t) => t.id === targetId);
    return {
      html: html3,
      url: String(tab?.url ?? preferredUrl),
      title: String(tab?.title ?? "")
    };
  } catch {
    return null;
  }
}
async function rawCaptureJsonByAction(cdpUrl, roleKey, preferredUrl, responsePattern, timeoutMs, action, signal, validate) {
  const startedAt = Date.now();
  if (signal?.aborted) {
    return { data: null, waitMs: 0, matchedRequestCount: 0, bodyLength: 0, finalUrl: preferredUrl, reason: "aborted" };
  }
  const entry = await rawEnsurePage(cdpUrl, roleKey, preferredUrl);
  if (!entry || signal?.aborted) {
    return {
      data: null,
      waitMs: Date.now() - startedAt,
      matchedRequestCount: 0,
      bodyLength: 0,
      finalUrl: preferredUrl,
      reason: signal?.aborted ? "aborted" : "page_unavailable"
    };
  }
  const { session } = entry;
  return new Promise((resolve11) => {
    let settled = false;
    let matchedRequestCount = 0;
    let lastBodyLength = 0;
    let finalUrl = entry.lastUrl ?? preferredUrl;
    let best = null;
    let settleTimer;
    const candidates = /* @__PURE__ */ new Set();
    const tried = /* @__PURE__ */ new Set();
    const responseUrls = /* @__PURE__ */ new Map();
    const finish = (reason) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (settleTimer) clearTimeout(settleTimer);
      session.listeners.delete(handler);
      signal?.removeEventListener("abort", onAbort);
      const fallbackReason = matchedRequestCount > 0 ? "body_or_validate_failed" : "capture_timeout";
      resolve11({
        data: best,
        waitMs: Date.now() - startedAt,
        matchedRequestCount,
        bodyLength: lastBodyLength,
        finalUrl,
        ...best === null ? { reason: reason ?? fallbackReason } : {}
      });
    };
    const tryRead = (requestId) => {
      if (tried.has(requestId)) return;
      tried.add(requestId);
      getResponseBodyWithRetry(session, requestId, 3).then((body) => {
        if (!body) return;
        const text4 = body.base64Encoded ? Buffer.from(body.body, "base64").toString("utf8") : body.body;
        lastBodyLength = Math.max(lastBodyLength, text4.length);
        const parsed = safeJsonParse(text4);
        if (parsed === null || typeof parsed !== "object") return;
        const url = responseUrls.get(requestId) ?? "";
        if (validate && !validate(parsed, url)) return;
        best = parsed;
        if (settleTimer) clearTimeout(settleTimer);
        settleTimer = setTimeout(() => finish(), 900);
      }).catch(() => {
      });
    };
    const handler = (msg) => {
      if (msg.method === "Page.frameNavigated" && !msg.params?.frame?.parentId && msg.params?.frame?.url) {
        finalUrl = String(msg.params.frame.url);
        entry.lastUrl = finalUrl;
      }
      if (msg.method === "Network.responseReceived") {
        const url = String(msg.params?.response?.url ?? "");
        if (responsePattern.test(url)) {
          matchedRequestCount++;
          const reqId = String(msg.params.requestId);
          candidates.add(reqId);
          responseUrls.set(reqId, url);
        }
      }
      if (msg.method === "Network.loadingFinished" && candidates.has(String(msg.params?.requestId))) {
        tryRead(String(msg.params.requestId));
      }
      if (msg.method === "Network.loadingFailed") candidates.delete(String(msg.params?.requestId));
    };
    const onAbort = () => finish("aborted");
    const timer = setTimeout(() => finish(), Math.max(timeoutMs, 4e3));
    session.listeners.add(handler);
    signal?.addEventListener("abort", onAbort, { once: true });
    jitterPause(150, 600).then(() => {
      if (!settled) rawSend(session, "Page.navigate", { url: `javascript:void(${action})` }).catch(() => finish("navigate_failed"));
    });
  });
}
async function rawScrollBoundPage(cdpUrl, roleKey, preferredUrl, settleMs = 1400) {
  const entry = await rawEnsurePage(cdpUrl, roleKey, preferredUrl);
  if (!entry) return false;
  const ok = await rawScrollPage(entry.session);
  if (ok) await pause(settleMs);
  return ok;
}
async function rawCaptureJsonDetailed(cdpUrl, roleKey, targetUrl, responsePattern, timeoutMs, signal, validate, onTextResponse) {
  const startedAt = Date.now();
  if (signal?.aborted) {
    return { data: null, waitMs: 0, matchedRequestCount: 0, bodyLength: 0, finalUrl: targetUrl, reason: "aborted" };
  }
  const entry = await rawEnsurePage(cdpUrl, roleKey, targetUrl);
  if (!entry || signal?.aborted) {
    return { data: null, waitMs: Date.now() - startedAt, matchedRequestCount: 0, bodyLength: 0, finalUrl: targetUrl, reason: "page_unavailable" };
  }
  const { session } = entry;
  return new Promise((resolve11) => {
    let settled = false;
    let matchedRequestCount = 0;
    let lastBodyLength = 0;
    let finalUrl = targetUrl;
    const candidates = /* @__PURE__ */ new Set();
    const tried = /* @__PURE__ */ new Set();
    const responseUrls = /* @__PURE__ */ new Map();
    const finish = (data2, reason) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      session.listeners.delete(handler);
      signal?.removeEventListener("abort", onAbort);
      resolve11({
        data: data2,
        waitMs: Date.now() - startedAt,
        matchedRequestCount,
        bodyLength: lastBodyLength,
        finalUrl,
        ...reason ? { reason } : {}
      });
    };
    const tryRead = (requestId) => {
      if (tried.has(requestId)) return;
      tried.add(requestId);
      getResponseBodyWithRetry(session, requestId, 3).then((body) => {
        if (!body) {
          candidates.delete(requestId);
          return;
        }
        const text4 = body.base64Encoded ? Buffer.from(body.body, "base64").toString("utf8") : body.body;
        lastBodyLength = Math.max(lastBodyLength, text4.length);
        const parsed = safeJsonParse(text4);
        const url = responseUrls.get(requestId) ?? "";
        if (parsed !== null && typeof parsed === "object" && (!validate || validate(parsed, url))) {
          finish(parsed);
        } else if (onTextResponse) {
          const alt = onTextResponse(text4, url);
          if (alt !== void 0) finish(alt);
          else candidates.delete(requestId);
        } else {
          candidates.delete(requestId);
        }
      }).catch(() => candidates.delete(requestId));
    };
    const handler = (msg) => {
      if (msg.method === "Page.frameNavigated" && !msg.params?.frame?.parentId && msg.params?.frame?.url) {
        finalUrl = String(msg.params.frame.url);
        entry.lastUrl = finalUrl;
      }
      if (msg.method === "Network.responseReceived") {
        const url = String(msg.params?.response?.url ?? "");
        if (responsePattern.test(url)) {
          matchedRequestCount++;
          candidates.add(String(msg.params.requestId));
          responseUrls.set(String(msg.params.requestId), url);
        }
      }
      if (msg.method === "Network.loadingFinished" && candidates.has(String(msg.params?.requestId))) {
        tryRead(String(msg.params.requestId));
      }
      if (msg.method === "Network.loadingFailed") {
        candidates.delete(String(msg.params?.requestId));
      }
    };
    const onAbort = () => finish(null, "aborted");
    const timer = setTimeout(() => finish(null, matchedRequestCount > 0 ? "body_or_validate_failed" : "capture_timeout"), Math.max(timeoutMs, 4e3));
    session.listeners.add(handler);
    signal?.addEventListener("abort", onAbort, { once: true });
    jitterPause(350, 1200).then(() => {
      if (!settled) {
        entry.lastUrl = targetUrl;
        rawSend(session, "Page.navigate", { url: targetUrl }).catch(() => finish(null, "navigate_failed"));
      }
    });
  });
}
async function rawCaptureDocument(cdpUrl, roleKey, targetUrl, timeoutMs, signal) {
  if (signal?.aborted) return null;
  const entry = await rawEnsurePage(cdpUrl, roleKey, targetUrl);
  if (!entry || signal?.aborted) return null;
  const { session } = entry;
  const host = hostOf(targetUrl);
  return new Promise((resolve11) => {
    let settled = false;
    let docId = null;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      session.listeners.delete(handler);
      signal?.removeEventListener("abort", onAbort);
      resolve11(value);
    };
    const handler = (msg) => {
      if (msg.method === "Network.responseReceived" && msg.params?.type === "Document" && hostOf(String(msg.params?.response?.url ?? "")).endsWith(host)) {
        docId = String(msg.params.requestId);
      }
      if (docId && msg.method === "Network.loadingFinished" && String(msg.params?.requestId) === docId) {
        rawSend(session, "Network.getResponseBody", { requestId: docId }).then((body) => finish(body.base64Encoded ? Buffer.from(body.body, "base64").toString("utf8") : body.body)).catch(() => finish(null));
      }
    };
    const onAbort = () => finish(null);
    const timer = setTimeout(() => finish(null), Math.max(timeoutMs, 4e3));
    session.listeners.add(handler);
    signal?.addEventListener("abort", onAbort, { once: true });
    jitterPause(350, 1200).then(() => {
      if (!settled) rawSend(session, "Page.navigate", { url: targetUrl }).catch(() => finish(null));
    });
  });
}
var net, WS_IMPL, rawSessions, boundPages, lastTabSpawnAt, SCROLL_TO_BOTTOM_JS;
var init_cdp = __esm({
  "src/core/cdp.ts"() {
    "use strict";
    net = __toESM(require("net"));
    WS_IMPL = globalThis.WebSocket;
    rawSessions = /* @__PURE__ */ new Map();
    boundPages = /* @__PURE__ */ new Map();
    lastTabSpawnAt = /* @__PURE__ */ new Map();
    SCROLL_TO_BOTTOM_JS = 'javascript:void((()=>{try{const c=[document.scrollingElement,document.body,...document.querySelectorAll("div")].filter(e=>e&&e.scrollHeight>e.clientHeight+200);if(c.length){const b=c.sort((a,b)=>b.scrollHeight-a.scrollHeight)[0];b.scrollTop=b.scrollHeight;b.dispatchEvent(new Event("scroll",{bubbles:true}));}window.scrollTo(0,document.body.scrollHeight);window.dispatchEvent(new Event("scroll"));}catch{}})())';
  }
});

// src/core/helper.ts
var helper_exports = {};
__export(helper_exports, {
  HELPER_PORT_DEFAULT: () => HELPER_PORT_DEFAULT,
  helperConfigFile: () => helperConfigFile,
  helperInstallHint: () => helperInstallHint,
  helperLaunch: () => helperLaunch,
  helperPing: () => helperPing,
  helperPingDetailed: () => helperPingDetailed,
  helperPlistPath: () => helperPlistPath,
  helperPort: () => helperPort,
  installHelper: () => installHelper,
  renderHelperPlist: () => renderHelperPlist,
  startHelperServer: () => startHelperServer
});
function helperConfigFile() {
  return path.join(os.homedir(), ".mcp-jobs", "helper.json");
}
function readHelperConfigPort() {
  try {
    const raw = JSON.parse(fs.readFileSync(helperConfigFile(), "utf8"));
    const n = Number(raw?.port);
    return Number.isInteger(n) && n > 0 && n < 65536 ? n : null;
  } catch {
    return null;
  }
}
function writeHelperConfig(port) {
  const file = helperConfigFile();
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 448 });
    fs.writeFileSync(file, JSON.stringify({ port, pid: process.pid, startedAt: (/* @__PURE__ */ new Date()).toISOString() }, null, 2) + "\n", { mode: 384 });
  } catch {
  }
}
function helperPort() {
  const envVal = process.env.MCP_JOBS_HELPER_PORT;
  if (envVal !== void 0 && envVal !== "") {
    const n = Number(envVal);
    if (Number.isInteger(n) && n > 0 && n < 65536) return n;
  }
  return readHelperConfigPort() ?? HELPER_PORT_DEFAULT;
}
function tokenFile() {
  return path.join(os.homedir(), ".mcp-jobs", "helper-token");
}
function ensureToken() {
  const file = tokenFile();
  try {
    const t = fs.readFileSync(file, "utf8").trim();
    if (t.length >= 32) return t;
  } catch {
  }
  const token = crypto.randomBytes(24).toString("hex");
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 448 });
    fs.writeFileSync(file, token + "\n", { mode: 384 });
  } catch {
  }
  return token;
}
function helperPlistPath() {
  return path.join(os.homedir(), "Library", "LaunchAgents", "com.mcp-jobs.helper.plist");
}
function renderHelperPlist(nodePath, bundlePath, port, cdpPort = process.env.MCP_JOBS_CDP_PORT || "9223") {
  const log = path.join(os.homedir(), ".mcp-jobs", "helper.log");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.mcp-jobs.helper</string>
  <key>ProgramArguments</key>
  <array>
    <string>${nodePath}</string>
    <string>${bundlePath}</string>
    <string>helper</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>MCP_JOBS_HELPER_PORT</key><string>${port}</string>
    <key>MCP_JOBS_CDP_PORT</key><string>${cdpPort}</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>${log}</string>
  <key>StandardErrorPath</key><string>${log}</string>
</dict>
</plist>
`;
}
async function helperCall(action, payload, timeoutMs = 1200) {
  let token = "";
  try {
    token = fs.readFileSync(tokenFile(), "utf8").trim();
  } catch {
    return null;
  }
  try {
    const res = await fetch(`http://127.0.0.1:${helperPort()}/${action}`, {
      method: action === "ping" ? "GET" : "POST",
      headers: { "content-type": "application/json", "x-helper-token": token },
      ...payload ? { body: JSON.stringify(payload) } : {},
      signal: AbortSignal.timeout(timeoutMs)
    });
    const body = await res.json().catch(() => null);
    return { status: res.status, body };
  } catch {
    return null;
  }
}
async function helperPingDetailed(timeoutMs = 800) {
  const r = await helperCall("ping", void 0, timeoutMs);
  if (!r) return { ok: false, status: "helper_absent", detail: "helper \u672A\u8FD0\u884C\u6216\u4E0D\u53EF\u8FBE" };
  if (r.status === 403) return { ok: false, status: "helper_token_bad", detail: "helper \u5BC6\u94A5\u4E0D\u5339\u914D\uFF08HTTP 403\uFF09\uFF0C\u8BF7\u91CD\u65B0\u6267\u884C install-helper" };
  if (r.status !== 200 || r.body?.ok !== true) {
    return { ok: false, status: "helper_rejected", detail: r.body?.error ?? `helper \u8FD4\u56DE\u5F02\u5E38\u72B6\u6001\uFF08HTTP ${r.status}\uFF09` };
  }
  return { ok: true, status: "ok", pid: r.body.pid, port: r.body.port };
}
async function helperPing(timeoutMs = 800) {
  return (await helperPingDetailed(timeoutMs)).ok;
}
async function helperLaunch(args, timeoutMs = 2500) {
  const r = await helperCall("launch", { args }, timeoutMs);
  if (!r) return { ok: false, code: "helper_absent", detail: "helper \u4E0D\u53EF\u8FBE" };
  if (r.status === 403) return { ok: false, code: "helper_token_bad", detail: "helper \u5BC6\u94A5\u4E0D\u5339\u914D\uFF08HTTP 403\uFF09\uFF0C\u9700\u91CD\u65B0\u6267\u884C install-helper" };
  if (r.status !== 200) return { ok: false, code: "helper_rejected", detail: `helper \u62D2\u7EDD\uFF08HTTP ${r.status}${r.body?.error ? `: ${r.body.error}` : ""}\uFF09` };
  return r.body?.ok === true ? { ok: true } : { ok: false, code: "helper_rejected", detail: r.body?.error ?? "helper \u672A\u77E5\u9519\u8BEF" };
}
function startHelperServer(opts) {
  const port = opts?.port ?? helperPort();
  const token = ensureToken();
  const server = http.createServer((req, res) => {
    const done = (status, body) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.headers["x-helper-token"] !== token) return done(403, { ok: false, error: "token \u4E0D\u5339\u914D" });
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", async () => {
      if (req.method === "GET" && req.url === "/ping") {
        return done(200, { ok: true, pid: process.pid, port });
      }
      if (req.method === "POST" && (req.url === "/launch" || req.url === "/close")) {
        let payload = {};
        try {
          payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
        } catch {
          return done(400, { ok: false, error: "JSON \u65E0\u6548" });
        }
        if (req.url === "/launch") {
          const args = payload.args;
          if (!Array.isArray(args) || !args.every((a) => typeof a === "string") || !args.some((a) => String(a).startsWith("--remote-debugging-port="))) {
            return done(400, { ok: false, error: "args \u5FC5\u987B\u662F\u542B --remote-debugging-port \u7684\u5B57\u7B26\u4E32\u6570\u7EC4" });
          }
          try {
            const child = (0, import_child_process.spawn)(chromeBinary(), args, { detached: true, stdio: "ignore" });
            child.once("error", (err) => console.error("[helper] launch error:", err.message));
            child.unref();
            return done(200, { ok: true, pid: child.pid ?? null });
          } catch (err) {
            return done(500, { ok: false, error: err?.message ?? "spawn \u5931\u8D25" });
          }
        }
        try {
          const dir = typeof payload.profileDir === "string" && payload.profileDir ? payload.profileDir : profileDir();
          const result = await closeManagedChrome(dir);
          return done(200, { ok: true, ...result });
        } catch (err) {
          return done(500, { ok: false, error: err?.message ?? "close \u5931\u8D25" });
        }
      }
      done(404, { ok: false, error: "\u672A\u77E5\u8DEF\u5F84" });
    });
  });
  return new Promise((resolve11) => {
    server.once("error", () => {
      resolve11({ port, close: () => {
      } });
    });
    server.listen(port, "127.0.0.1", () => {
      writeHelperConfig(port);
      resolve11({ port, close: () => server.close() });
    });
  });
}
function helperInstallHint() {
  const bundlePath = process.argv[1] ? path.resolve(process.argv[1]) : "jobs.cjs";
  return `\u5728\u6C99\u76D2\u5916\u7684\u7EC8\u7AEF\u6267\u884C\u4E00\u6B21\uFF08\u6C38\u4E45\u89E3\u9501\u6C99\u76D2\u542F\u52A8\uFF09\uFF1Anode ${bundlePath} install-helper`;
}
async function installHelper() {
  const plistPath = helperPlistPath();
  const port = helperPort();
  const plist = renderHelperPlist(process.execPath, process.argv[1] ? path.resolve(process.argv[1]) : "jobs.cjs", port);
  try {
    fs.mkdirSync(path.dirname(plistPath), { recursive: true, mode: 493 });
    fs.writeFileSync(plistPath, plist, { mode: 420 });
  } catch (err) {
    return { ok: false, plistPath, detail: `plist \u5199\u5165\u5931\u8D25\uFF1A${err?.message ?? err}` };
  }
  const uid = process.getuid?.() ?? 501;
  const bootstrap = (cmd, args) => new Promise((resolve11) => {
    try {
      const child = (0, import_child_process.spawn)(cmd, args, { stdio: "ignore" });
      child.once("error", () => resolve11(null));
      child.once("exit", (code2) => resolve11(code2));
    } catch {
      resolve11(null);
    }
  });
  await bootstrap("/bin/launchctl", ["bootout", `gui/${uid}/com.mcp-jobs.helper`]);
  const code = await bootstrap("/bin/launchctl", ["bootstrap", `gui/${uid}`, plistPath]);
  if (code === 0) {
    for (let i = 0; i < 10; i++) {
      await new Promise((r) => setTimeout(r, 300));
      if (await helperPing(500)) {
        return { ok: true, plistPath, detail: `helper \u5DF2\u5B89\u88C5\u5E76\u8FD0\u884C\uFF08127.0.0.1:${port}\uFF0Claunchd \u5F00\u673A\u81EA\u542F\uFF09` };
      }
    }
    return { ok: true, plistPath, detail: `plist \u5DF2\u88C5\u8F7D\u4F46 ping \u672A\u901A\uFF0C\u67E5\u770B\u65E5\u5FD7 ~/.mcp-jobs/helper.log` };
  }
  return {
    ok: false,
    plistPath,
    detail: `plist \u5DF2\u5199\u5165\u4F46 launchctl bootstrap \u5931\u8D25\uFF08exit ${code}\uFF0C\u5E38\u89C1\u4E8E\u5F53\u524D\u8FDB\u7A0B\u4E5F\u5728\u6C99\u76D2\u5185\uFF09\u3002\u8BF7\u5728\u6C99\u76D2\u5916\u7EC8\u7AEF\u624B\u52A8\u6267\u884C\uFF1Alaunchctl bootstrap gui/${uid} ${plistPath} \u7136\u540E\u9A8C\u8BC1\uFF1Acurl -m 2 http://127.0.0.1:${port}/ping -H "x-helper-token: $(cat ~/.mcp-jobs/helper-token)"`
  };
}
var http, crypto, fs, path, os, import_child_process, HELPER_PORT_DEFAULT;
var init_helper = __esm({
  "src/core/helper.ts"() {
    "use strict";
    http = __toESM(require("http"));
    crypto = __toESM(require("crypto"));
    fs = __toESM(require("fs"));
    path = __toESM(require("path"));
    os = __toESM(require("os"));
    import_child_process = require("child_process");
    init_browser();
    HELPER_PORT_DEFAULT = 9329;
  }
});

// src/core/browser.ts
var browser_exports = {};
__export(browser_exports, {
  activateTab: () => activateTab,
  chromeBinary: () => chromeBinary,
  chromeProfileName: () => chromeProfileName,
  cleanupStaleProfileLock: () => cleanupStaleProfileLock,
  closeManagedChrome: () => closeManagedChrome,
  ensureManagedChrome: () => ensureManagedChrome,
  ensureManagedChromeDetailed: () => ensureManagedChromeDetailed,
  ensureSessionPersistence: () => ensureSessionPersistence,
  hasSavedProfile: () => hasSavedProfile,
  isHeadlessBrowserVersion: () => isHeadlessBrowserVersion,
  isLoopbackCdpUrl: () => isLoopbackCdpUrl,
  isMacNonGuiSession: () => isMacNonGuiSession,
  macAppBundlePath: () => macAppBundlePath,
  managedCdpUrl: () => managedCdpUrl,
  openPage: () => openPage,
  pickFreeLoopbackPort: () => pickFreeLoopbackPort,
  probeCdpEndpoint: () => probeCdpEndpoint,
  probeManagedCdp: () => probeManagedCdp,
  profileDir: () => profileDir,
  readDevToolsActivePort: () => readDevToolsActivePort,
  readProfileLockPid: () => readProfileLockPid,
  recommendedLaunchCommand: () => recommendedLaunchCommand,
  releaseLaunchLock: () => releaseLaunchLock,
  resolveCdpUrl: () => resolveCdpUrl,
  tryAcquireLaunchLock: () => tryAcquireLaunchLock
});
function isMacNonGuiSession() {
  if (process.platform !== "darwin") return false;
  if (process.env.MCP_JOBS_ALLOW_NON_GUI_LAUNCH === "1") return false;
  const bundleId = process.env.__CFBundleIdentifier ?? "";
  return !process.env.SECURITYSESSIONID && /workbuddy/i.test(bundleId);
}
function profileDir() {
  return process.env.MCP_JOBS_PROFILE_DIR || path2.join(os2.homedir(), ".mcp-jobs", "profile");
}
function chromeProfileName() {
  return process.env.MCP_JOBS_CHROME_PROFILE || "Default";
}
function managedCdpUrl() {
  return `http://127.0.0.1:${process.env.MCP_JOBS_CDP_PORT || "9223"}`;
}
function isLoopbackCdpUrl(url) {
  try {
    const parsed = new URL(url);
    const port = Number(parsed.port || (parsed.protocol === "https:" ? 443 : 80));
    return ["http:", "https:"].includes(parsed.protocol) && ["127.0.0.1", "localhost", "[::1]"].includes(parsed.hostname) && Number.isInteger(port) && port > 0 && port <= 65535;
  } catch {
    return false;
  }
}
function chromeBinary() {
  if (process.env.MCP_JOBS_CHROME_PATH) return process.env.MCP_JOBS_CHROME_PATH;
  if (process.env.BOSS_CHROME_PATH) return process.env.BOSS_CHROME_PATH;
  const candidates = process.platform === "darwin" ? [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
    "/Applications/Chromium.app/Contents/MacOS/Chromium"
  ] : process.platform === "win32" ? [
    path2.join(process.env.PROGRAMFILES || "C:\\Program Files", "Google", "Chrome", "Application", "chrome.exe"),
    path2.join(process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)", "Google", "Chrome", "Application", "chrome.exe"),
    path2.join(process.env.LOCALAPPDATA || "", "Google", "Chrome", "Application", "chrome.exe"),
    path2.join(process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)", "Microsoft", "Edge", "Application", "msedge.exe"),
    path2.join(process.env.PROGRAMFILES || "C:\\Program Files", "Microsoft", "Edge", "Application", "msedge.exe")
  ] : [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/microsoft-edge",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
  ];
  return candidates.find((candidate) => candidate && fs2.existsSync(candidate)) ?? candidates[0];
}
function macAppBundlePath(binaryPath) {
  if (process.platform !== "darwin") return null;
  const match2 = /^(.*\.app)\/Contents\/MacOS\/[^/]+$/.exec(binaryPath);
  return match2 && fs2.existsSync(match2[1]) ? match2[1] : null;
}
function isHeadlessBrowserVersion(version) {
  if (!version) return false;
  return /Headless/i.test(String(version.Browser ?? "")) || /Headless/i.test(String(version["User-Agent"] ?? ""));
}
function recommendedLaunchCommand(preferredUrl = "about:blank") {
  const port = (() => {
    try {
      return new URL(managedCdpUrl()).port || "9223";
    } catch {
      return "9223";
    }
  })();
  const dir = path2.resolve(profileDir());
  const binary = chromeBinary();
  const appBundle = macAppBundlePath(binary);
  const profileFlag = ` --profile-directory="${chromeProfileName()}"`;
  if (appBundle) {
    return `open -na "${appBundle}" --args --remote-debugging-port=${port} --user-data-dir="${dir}"${profileFlag} --no-first-run --no-default-browser-check --disable-fre "${preferredUrl}"`;
  }
  return `"${binary}" --remote-debugging-port=${port} --user-data-dir="${dir}"${profileFlag} --no-first-run --no-default-browser-check --disable-fre "${preferredUrl}"`;
}
function listeningPidForPort(port) {
  if (process.platform === "win32") return null;
  try {
    const out = (0, import_child_process2.execFileSync)("/usr/sbin/lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"], { encoding: "utf8", timeout: 1500 }).trim();
    const first2 = Number(out.split(/\s+/)[0]);
    return Number.isInteger(first2) && first2 > 1 ? first2 : null;
  } catch {
    return null;
  }
}
function processCommand(pid) {
  if (process.platform === "win32" || !isPidAlive(pid)) return null;
  try {
    return (0, import_child_process2.execFileSync)("ps", ["-p", String(pid), "-o", "command="], { encoding: "utf8", timeout: 1500 }).trim();
  } catch {
    return null;
  }
}
async function probeCdpEndpoint(cdpUrl, opts) {
  if (!isLoopbackCdpUrl(cdpUrl)) {
    return { ok: false, reason: "port_disabled", detail: "CDP \u8C03\u8BD5\u7AEF\u53E3\u5DF2\u7981\u7528\u6216\u975E\u672C\u673A\u56DE\u73AF\u5730\u5740" };
  }
  if (!await portOpen(cdpUrl)) {
    return { ok: false, reason: "cdp_down", detail: `\u8C03\u8BD5\u7AEF\u53E3 ${cdpUrl} \u672A\u76D1\u542C` };
  }
  const version = await httpJson(`${cdpUrl}/json/version`);
  const wsUrl = typeof version?.webSocketDebuggerUrl === "string" ? version.webSocketDebuggerUrl : "";
  const browserName = typeof version?.Browser === "string" ? version.Browser : "";
  const validBrowser = !browserName || /Chrome\/|Edg\/|Chromium\//i.test(browserName);
  if (!wsUrl || !/^wss?:\/\//i.test(wsUrl) || !validBrowser || isHeadlessBrowserVersion(version)) {
    const port = (() => {
      try {
        return new URL(cdpUrl).port || "9223";
      } catch {
        return "9223";
      }
    })();
    return {
      ok: false,
      reason: "cdp_foreign_process",
      ...browserName ? { browser: browserName } : {},
      listenerPid: listeningPidForPort(port),
      detail: `\u7AEF\u53E3 ${port} \u5DF2\u88AB\u975E\u672C\u5DE5\u5177 Chrome \u8FDB\u7A0B\u5360\u7528\uFF08\u672A\u8FD4\u56DE\u6709\u6548 Chrome CDP /json/version\uFF09\u3002\u8BF7\u52FF\u5F3A\u6740\uFF0C\u53EF\u901A\u8FC7\u8BBE\u7F6E MCP_JOBS_CDP_PORT=9277 \u66F4\u6362\u7AEF\u53E3\u3002`
    };
  }
  if (opts?.checkProfileOwnership) {
    const dir = opts.dir ?? profileDir();
    const port = (() => {
      try {
        return new URL(cdpUrl).port || "9223";
      } catch {
        return "9223";
      }
    })();
    const listenerPid = listeningPidForPort(port);
    if (listenerPid) {
      const cmd = processCommand(listenerPid);
      if (cmd && /(?:Google Chrome|Microsoft Edge|Chromium|chrome\.exe|msedge)/i.test(cmd)) {
        const resolved = path2.resolve(dir);
        const matchesDir = cmd.includes(`--user-data-dir=${resolved}`) || cmd.includes(`--user-data-dir=${dir}`);
        const lockPid = readProfileLockPid(dir);
        if (!matchesDir && lockPid !== listenerPid) {
          return {
            ok: false,
            reason: "cdp_wrong_profile",
            browser: browserName || void 0,
            listenerPid,
            detail: `\u7AEF\u53E3 ${port} \u88AB\u53E6\u4E00\u4E2A profile \u7684 Chrome\uFF08PID ${listenerPid}\uFF09\u5360\u7528\uFF0C\u4E0D\u662F\u672C\u5DE5\u5177\u4E13\u7528\u76EE\u5F55 ${resolved}\u3002\u4E0D\u4F1A\u5173\u95ED\u8BE5\u6D4F\u89C8\u5668\uFF0C\u5EFA\u8BAE\u6362\u7AEF\u53E3\uFF08MCP_JOBS_CDP_PORT=9277\uFF09\u6216\u5173\u95ED\u51B2\u7A81\u5B9E\u4F8B\u3002`
          };
        }
      }
    }
  }
  return { ok: true, url: cdpUrl, ...browserName ? { browser: browserName } : {} };
}
function readDevToolsActivePort(dir = profileDir()) {
  try {
    const content = fs2.readFileSync(path2.join(dir, "DevToolsActivePort"), "utf8");
    const firstLine = content.split(/\r?\n/)[0]?.trim() ?? "";
    const port = Number(firstLine);
    return Number.isInteger(port) && port > 0 && port < 65536 ? port : null;
  } catch {
    return null;
  }
}
async function pickFreeLoopbackPort(preferred = [9277, 9400]) {
  const tryBind = (port) => new Promise((resolve11) => {
    const srv = net2.createServer();
    srv.unref();
    srv.once("error", () => resolve11(null));
    srv.listen(port, "127.0.0.1", () => {
      const addr = srv.address();
      const chosen = typeof addr === "object" && addr ? addr.port : null;
      srv.close(() => resolve11(chosen));
    });
  });
  for (const candidate of preferred) {
    const bound = await tryBind(candidate);
    if (bound) return bound;
  }
  const ephemeral = await tryBind(0);
  if (!ephemeral) throw new Error("\u65E0\u6CD5\u5206\u914D\u7A7A\u95F2\u672C\u5730\u8C03\u8BD5\u7AEF\u53E3");
  return ephemeral;
}
async function probeManagedCdp(dir = profileDir()) {
  const explicit = process.env.MCP_JOBS_CDP_URL;
  if (explicit) {
    const res = await probeCdpEndpoint(explicit, { checkProfileOwnership: false, dir });
    if (res.ok || res.reason === "cdp_foreign_process") return res;
  }
  const managed = managedCdpUrl();
  if (process.env.MCP_JOBS_CDP_PORT === "0") {
    return { ok: false, reason: "port_disabled", detail: "\u5DF2\u901A\u8FC7 MCP_JOBS_CDP_PORT=0 \u7981\u7528\u6258\u7BA1\u8C03\u8BD5\u7AEF\u53E3" };
  }
  const managedProbe = await probeCdpEndpoint(managed, { checkProfileOwnership: true, dir });
  if (managedProbe.ok) {
    return managedProbe;
  }
  const activePort = readDevToolsActivePort(dir);
  if (activePort) {
    const discoveredUrl = `http://127.0.0.1:${activePort}`;
    if (discoveredUrl !== managed) {
      const discoveredProbe = await probeCdpEndpoint(discoveredUrl, { checkProfileOwnership: true, dir });
      if (discoveredProbe.ok) return discoveredProbe;
    }
  }
  if (managedProbe.reason === "cdp_foreign_process" || managedProbe.reason === "cdp_wrong_profile") {
    return managedProbe;
  }
  if (process.env.MCP_JOBS_PROBE_USER_CDP === "1" && !process.env.MCP_JOBS_CDP_PORT && !explicit) {
    const userPort = "http://127.0.0.1:9222";
    if (userPort !== managed) {
      const userProbe = await probeCdpEndpoint(userPort, { checkProfileOwnership: false, dir });
      if (userProbe.ok) return userProbe;
    }
  }
  return managedProbe;
}
async function resolveCdpUrl() {
  const probe = await probeManagedCdp();
  return probe.ok && probe.url ? probe.url : null;
}
function hasSavedProfile(dir = profileDir()) {
  const activeProfile = chromeProfileName();
  return [
    path2.join(dir, "Local State"),
    path2.join(dir, activeProfile, "Cookies"),
    path2.join(dir, activeProfile, "Network", "Cookies"),
    path2.join(dir, activeProfile, "Preferences"),
    path2.join(dir, "Default", "Cookies"),
    path2.join(dir, "Default", "Network", "Cookies"),
    path2.join(dir, "Default", "Preferences")
  ].some((candidate) => fs2.existsSync(candidate));
}
function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}
function readProfileLockPid(dir = profileDir()) {
  try {
    const target = fs2.readlinkSync(path2.join(dir, "SingletonLock"));
    const match2 = /-(\d+)$/.exec(target);
    return match2 ? Number(match2[1]) : null;
  } catch {
    return null;
  }
}
function cleanupStaleProfileLock(dir = profileDir()) {
  const lockPath = path2.join(dir, "SingletonLock");
  let exists = false;
  try {
    fs2.lstatSync(lockPath);
    exists = true;
  } catch {
    return { alivePid: null, cleaned: false };
  }
  const pid = readProfileLockPid(dir);
  if (pid && isPidAlive(pid)) {
    return { alivePid: pid, cleaned: false };
  }
  let cleaned = false;
  for (const name of ["SingletonLock", "SingletonSocket", "SingletonCookie"]) {
    try {
      fs2.unlinkSync(path2.join(dir, name));
      cleaned = true;
    } catch {
    }
  }
  return { alivePid: null, cleaned: exists && cleaned };
}
function processMatchesProfileDir(pid, dir) {
  if (process.platform === "win32" || !isPidAlive(pid)) return false;
  try {
    const cmd = (0, import_child_process2.execFileSync)("ps", ["-p", String(pid), "-o", "command="], { encoding: "utf8", timeout: 2e3 });
    return cmd.includes(`--user-data-dir=${path2.resolve(dir)}`) || cmd.includes(`--user-data-dir=${dir}`);
  } catch {
    return false;
  }
}
async function closeManagedChrome(dir = profileDir()) {
  const probe = await probeManagedCdp(dir);
  const cdpUrl = probe.ok && probe.url ? probe.url : managedCdpUrl();
  const cdpOpen = probe.ok;
  if (cdpOpen) {
    const session = await rawBrowserSession(cdpUrl);
    if (session) {
      await rawSend(session, "Browser.close").catch(() => {
      });
      rawCloseAll();
    }
    const deadline = Date.now() + 5e3;
    while (Date.now() < deadline) {
      if (!await portOpen(cdpUrl) && !cleanupStaleProfileLock(dir).alivePid) {
        return { closed: true, method: "cdp" };
      }
      await new Promise((resolve11) => setTimeout(resolve11, 250));
    }
  }
  const { alivePid } = cleanupStaleProfileLock(dir);
  if (alivePid && processMatchesProfileDir(alivePid, dir)) {
    try {
      process.kill(alivePid, "SIGTERM");
    } catch {
    }
    const deadline = Date.now() + 4e3;
    while (Date.now() < deadline && isPidAlive(alivePid)) {
      await new Promise((resolve11) => setTimeout(resolve11, 200));
    }
    if (isPidAlive(alivePid)) {
      try {
        process.kill(alivePid, "SIGKILL");
      } catch {
      }
      const killDeadline = Date.now() + 1500;
      while (Date.now() < killDeadline && isPidAlive(alivePid)) {
        await new Promise((resolve11) => setTimeout(resolve11, 150));
      }
    }
    cleanupStaleProfileLock(dir);
    return { closed: !isPidAlive(alivePid), method: "signal" };
  }
  return { closed: true, method: cdpOpen ? "cdp" : "not_running" };
}
function ensureSessionPersistence(dir = profileDir()) {
  const profileName = chromeProfileName();
  try {
    fs2.mkdirSync(dir, { recursive: true });
    const firstRunFile = path2.join(dir, "First Run");
    if (!fs2.existsSync(firstRunFile)) {
      fs2.writeFileSync(firstRunFile, "", "utf8");
    }
  } catch {
  }
  try {
    const localStateFile = path2.join(dir, "Local State");
    let localState = {};
    if (fs2.existsSync(localStateFile)) {
      const parsed = JSON.parse(fs2.readFileSync(localStateFile, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        localState = parsed;
      }
    }
    const existingProfile = localState.profile && typeof localState.profile === "object" ? localState.profile : {};
    const existingBrowser = localState.browser && typeof localState.browser === "object" ? localState.browser : {};
    const needLocalStateUpdate = existingProfile.picker_shown_on_startup !== false || !existingProfile.last_used || existingBrowser.has_seen_welcome_page !== true || existingBrowser.first_run_finished !== true;
    if (needLocalStateUpdate) {
      localState.profile = {
        ...existingProfile,
        last_used: existingProfile.last_used || profileName,
        picker_shown_on_startup: false
      };
      localState.browser = {
        ...existingBrowser,
        has_seen_welcome_page: true,
        first_run_finished: true
      };
      fs2.writeFileSync(localStateFile, JSON.stringify(localState), "utf8");
    }
  } catch {
  }
  try {
    const targetProfileDir = path2.join(dir, profileName);
    fs2.mkdirSync(targetProfileDir, { recursive: true });
    const prefFile = path2.join(targetProfileDir, "Preferences");
    let prefs = {};
    if (fs2.existsSync(prefFile)) {
      const parsed = JSON.parse(fs2.readFileSync(prefFile, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        prefs = parsed;
      }
    }
    if (prefs.session?.restore_on_startup === 1 && prefs.profile?.exit_type === "Normal" && prefs.browser?.has_seen_welcome_page === true) return;
    prefs.session = { ...prefs.session && typeof prefs.session === "object" ? prefs.session : {}, restore_on_startup: 1 };
    prefs.profile = { ...prefs.profile && typeof prefs.profile === "object" ? prefs.profile : {}, exit_type: "Normal", exited_cleanly: true };
    prefs.browser = { ...prefs.browser && typeof prefs.browser === "object" ? prefs.browser : {}, has_seen_welcome_page: true };
    fs2.writeFileSync(prefFile, JSON.stringify(prefs), "utf8");
  } catch {
  }
}
function migrateLegacyProfiles(target) {
  if (fs2.existsSync(target)) return;
  const legacy = path2.join(os2.homedir(), ".mcp-jobs", "boss-profile");
  if (fs2.existsSync(legacy)) {
    try {
      fs2.cpSync(legacy, target, { recursive: true, force: false });
    } catch {
    }
  }
}
async function waitForCdpReady(cdpUrl, timeoutMs, shouldStop) {
  const deadline = Date.now() + timeoutMs;
  while (!shouldStop() && Date.now() < deadline) {
    if (await portOpen(cdpUrl)) {
      const version = await httpJson(`${cdpUrl}/json/version`);
      if (version?.webSocketDebuggerUrl) return true;
    }
    await new Promise((resolve11) => setTimeout(resolve11, 400));
  }
  return false;
}
function launchLockPath(dir = profileDir()) {
  return path2.join(path2.dirname(path2.resolve(dir)), "launch.lock");
}
function tryAcquireLaunchLock(channel, dir = profileDir()) {
  const lockPath = launchLockPath(dir);
  try {
    fs2.mkdirSync(path2.dirname(lockPath), { recursive: true, mode: 448 });
  } catch {
  }
  const payload = JSON.stringify({ pid: process.pid, ts: Date.now(), channel }) + "\n";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fd = fs2.openSync(lockPath, "wx", 384);
      try {
        fs2.writeSync(fd, payload);
      } finally {
        fs2.closeSync(fd);
      }
      return { acquired: true, lockPath };
    } catch (err) {
      if (err?.code !== "EEXIST") return { acquired: true, lockPath };
      let stale = false;
      try {
        const raw = JSON.parse(fs2.readFileSync(lockPath, "utf8"));
        const age = Date.now() - Number(raw?.ts ?? 0);
        const holderPid = Number(raw?.pid ?? 0);
        if (age > LAUNCH_LOCK_TTL_MS || holderPid > 1 && !isPidAlive(holderPid)) {
          stale = true;
        }
      } catch {
        stale = true;
      }
      if (!stale) return { acquired: false, lockPath };
      try {
        fs2.unlinkSync(lockPath);
      } catch {
      }
    }
  }
  return { acquired: false, lockPath };
}
function releaseLaunchLock(lockPath) {
  try {
    const raw = JSON.parse(fs2.readFileSync(lockPath, "utf8"));
    if (Number(raw?.pid) === process.pid) fs2.unlinkSync(lockPath);
  } catch {
  }
}
async function ensureManagedChromeDetailed(preferredUrl = "about:blank") {
  const dir = profileDir();
  const launchCommand = recommendedLaunchCommand(preferredUrl);
  const initialProbe = await probeManagedCdp(dir);
  if (initialProbe.ok && initialProbe.url) {
    return { ok: true, cdpUrl: initialProbe.url, method: "existing" };
  }
  if (initialProbe.reason === "port_disabled") {
    return { ok: false, reason: "port_disabled", detail: initialProbe.detail, launchCommand };
  }
  let cdpUrl = managedCdpUrl();
  if (initialProbe.reason === "cdp_foreign_process" || initialProbe.reason === "cdp_wrong_profile") {
    if (process.env.MCP_JOBS_CDP_PORT) {
      return { ok: false, reason: initialProbe.reason, detail: initialProbe.detail, launchCommand };
    }
    try {
      const freePort = await pickFreeLoopbackPort();
      cdpUrl = `http://127.0.0.1:${freePort}`;
    } catch {
      return { ok: false, reason: initialProbe.reason, detail: initialProbe.detail, launchCommand };
    }
  }
  if (!isLoopbackCdpUrl(cdpUrl)) {
    return { ok: false, reason: "port_disabled", launchCommand };
  }
  const binary = chromeBinary();
  if (!fs2.existsSync(binary)) {
    return { ok: false, reason: "binary_missing", launchCommand };
  }
  let nonGuiOnlyHelper = false;
  if (isMacNonGuiSession()) {
    if (process.env.MCP_JOBS_DISABLE_HELPER !== "1") {
      const ping = await helperPingDetailed(800);
      if (ping.ok) {
        nonGuiOnlyHelper = true;
      } else if (ping.status === "helper_token_bad") {
        return {
          ok: false,
          reason: "helper_token_bad",
          helperStatus: ping.status,
          detail: ping.detail,
          launchCommand,
          helperHint: helperInstallHint()
        };
      } else {
        return {
          ok: false,
          reason: "no_gui_session",
          helperStatus: ping.status,
          detail: "\u5F53\u524D\u5BBF\u4E3B\u547D\u4EE4\u884C\u4E0D\u5728 macOS \u56FE\u5F62\u767B\u5F55\u4F1A\u8BDD\u5185\u4E14\u5E38\u9A7B helper \u672A\u8FD0\u884C\u3002\u8BF7\u53CC\u51FB\u4F60\u7684\u300C\u627E\u5DE5\u4F5C\u6D4F\u89C8\u5668\u300D\u6216\u5728\u672C\u673A\u7EC8\u7AEF\u6267\u884C\u4E00\u6B21 install-helper / launchCommand\u3002",
          launchCommand,
          helperHint: helperInstallHint()
        };
      }
    } else {
      return { ok: false, reason: "no_gui_session", helperStatus: "helper_absent", launchCommand, helperHint: helperInstallHint() };
    }
  }
  const lockAcquire = tryAcquireLaunchLock(nonGuiOnlyHelper ? "helper" : "auto", dir);
  if (!lockAcquire.acquired) {
    const waitDeadline = Date.now() + 15e3;
    while (Date.now() < waitDeadline) {
      await new Promise((resolve11) => setTimeout(resolve11, 400));
      const waited = await probeManagedCdp(dir);
      if (waited.ok && waited.url) {
        return { ok: true, cdpUrl: waited.url, method: "existing" };
      }
    }
  }
  try {
    let safeSpawn2 = function(cmd, cmdArgs) {
      try {
        const child = (0, import_child_process2.spawn)(cmd, cmdArgs, { detached: true, stdio: "ignore" });
        child.unref();
        return { child, error: null };
      } catch (err) {
        return { child: null, error: err instanceof Error ? err : new Error(String(err)) };
      }
    }, shq2 = function(s) {
      return `'${String(s).replace(/'/g, `'\\''`)}'`;
    }, waitForExit2 = function(child) {
      return new Promise((resolve11) => {
        let settled = false;
        const done = (r) => {
          if (!settled) {
            settled = true;
            resolve11(r);
          }
        };
        child.once("error", (err) => done({ error: err, exitCode: null, exitSignal: null }));
        child.once("exit", (code, signal) => done({ error: null, exitCode: code, exitSignal: signal }));
        setTimeout(() => done({ error: null, exitCode: null, exitSignal: null }), 15e3);
      });
    };
    var safeSpawn = safeSpawn2, shq = shq2, waitForExit = waitForExit2;
    if (!process.env.MCP_JOBS_PROFILE_DIR) migrateLegacyProfiles(dir);
    fs2.mkdirSync(dir, { recursive: true });
    const lock = cleanupStaleProfileLock(dir);
    if (lock.alivePid) {
      for (let i = 0; i < 3; i++) {
        await new Promise((resolve11) => setTimeout(resolve11, 500));
        const reProbe = await probeCdpEndpoint(cdpUrl, { checkProfileOwnership: true, dir });
        if (reProbe.ok && reProbe.url) return { ok: true, cdpUrl: reProbe.url, method: "existing" };
        if (!isPidAlive(lock.alivePid)) {
          cleanupStaleProfileLock(dir);
          break;
        }
      }
      if (isPidAlive(lock.alivePid)) {
        if (processMatchesProfileDir(lock.alivePid, dir)) {
          await closeManagedChrome(dir);
        } else {
          return {
            ok: false,
            reason: "profile_locked_by_other",
            detail: `\u4F1A\u8BDD\u76EE\u5F55 ${path2.resolve(dir)} \u6B63\u88AB\u5176\u4ED6\u6D4F\u89C8\u5668\u8FDB\u7A0B\uFF08PID ${lock.alivePid}\uFF09\u5360\u7528\uFF0C\u4E0D\u4F1A\u5F3A\u6740\u8BE5\u8FDB\u7A0B\u3002`,
            launchCommand
          };
        }
      }
    }
    ensureSessionPersistence(dir);
    const args = [
      `--remote-debugging-port=${new URL(cdpUrl).port}`,
      `--user-data-dir=${dir}`,
      `--profile-directory=${chromeProfileName()}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-fre",
      "--disable-session-crashed-bubble",
      "--hide-crash-restore-bubble",
      preferredUrl
    ];
    const port = new URL(cdpUrl).port;
    const HARDENED = ["--disable-gpu", "--in-process-gpu"];
    const isMac = process.platform === "darwin";
    const autoOrder = nonGuiOnlyHelper ? ["helper"] : [
      ...process.env.MCP_JOBS_DISABLE_HELPER !== "1" ? ["helper"] : [],
      ...isMac && process.env.MCP_JOBS_DISABLE_MACOS_OPEN !== "1" ? ["macos_open"] : [],
      "spawn",
      "spawn_hardened",
      ...isMac && process.env.MCP_JOBS_DISABLE_LAUNCHCTL !== "1" ? ["launchctl"] : [],
      ...process.env.MCP_JOBS_DISABLE_OSASCRIPT !== "1" ? ["osascript"] : []
    ];
    const explicit = (process.env.MCP_JOBS_LAUNCH_STRATEGY ?? "").trim().toLowerCase();
    const validNames = ["macos_open", "open", "spawn", "spawn_hardened", "helper", "launchctl", "osascript"];
    const order = explicit ? explicit.split(",").map((s) => s.trim()).filter((s) => validNames.includes(s)).map((s) => s === "open" ? "macos_open" : s) : autoOrder;
    const enabled = new Set(order);
    const attempts = [];
    let sawCrashLike = false;
    let helperFailureCode;
    const debug = process.env.MCP_JOBS_LAUNCH_DEBUG === "1";
    const dlog = (msg) => {
      if (debug) console.error(`[jobs launch] ${msg}`);
    };
    for (const strategy of order) {
      if (!enabled.has(strategy)) continue;
      cleanupStaleProfileLock(dir);
      const attempt = { method: strategy };
      let launched = false;
      dlog(`strategy=${strategy} \u5C1D\u8BD5\u4E2D`);
      if (strategy === "macos_open") {
        const appBundle = macAppBundlePath(binary);
        if (!appBundle) {
          attempts.push({ ...attempt, error: "app bundle not found" });
          continue;
        }
        const { child, error } = safeSpawn2("/usr/bin/open", ["-na", appBundle, "--args", ...args]);
        if (error || !child) {
          attempts.push({ ...attempt, error: error?.message ?? "spawn failed" });
          continue;
        }
        const exit = await Promise.race([waitForExit2(child).then((r) => r), (async () => {
          if (await waitForCdpReady(cdpUrl, 12e3, () => false)) return null;
          return { error: null, exitCode: null, exitSignal: null };
        })()]);
        if (exit === null || await portOpen(cdpUrl) && await waitForCdpReady(cdpUrl, 100, () => false)) {
          launched = true;
        } else if (exit.error) {
          attempts.push({ ...attempt, error: exit.error.message });
          continue;
        } else if (exit.exitCode !== null && exit.exitCode !== 0) {
          attempts.push({ ...attempt, exitCode: exit.exitCode, exitSignal: exit.exitSignal });
          continue;
        } else {
          const afterOpen = cleanupStaleProfileLock(dir);
          if (afterOpen.alivePid && processMatchesProfileDir(afterOpen.alivePid, dir)) {
            if (await waitForCdpReady(cdpUrl, 6e3, () => !isPidAlive(afterOpen.alivePid))) {
              launched = true;
            }
          } else if (await waitForCdpReady(cdpUrl, 1e3, () => false)) {
            launched = true;
          }
          if (!launched) attempts.push({ ...attempt, error: "open exited silently without starting Chrome (sandbox propagation?)" });
        }
      } else if (strategy === "spawn" || strategy === "spawn_hardened") {
        const spawnArgs = strategy === "spawn_hardened" ? [...HARDENED, ...process.env.MCP_JOBS_ALLOW_NO_SANDBOX === "1" ? ["--no-sandbox"] : [], ...args] : args;
        const { child, error } = safeSpawn2(binary, spawnArgs);
        if (error || !child) {
          attempts.push({ ...attempt, error: error?.message ?? "spawn failed" });
          continue;
        }
        const exit = await Promise.race([
          waitForExit2(child),
          (async () => await waitForCdpReady(cdpUrl, 12e3, () => false) ? null : { error: null, exitCode: null, exitSignal: null })()
        ]);
        if (exit === null) {
          launched = true;
        } else if (exit.error) {
          attempts.push({ ...attempt, error: exit.error.message });
          continue;
        } else {
          const crashLike = exit.exitCode === 133 || exit.exitCode === 134 || exit.exitSignal === "SIGTRAP" || exit.exitSignal === "SIGABRT";
          if (crashLike) sawCrashLike = true;
          attempts.push({ ...attempt, exitCode: exit.exitCode, exitSignal: exit.exitSignal, ...crashLike ? { error: "crash-like exit (GPU/sandbox)" } : {} });
          continue;
        }
      } else if (strategy === "helper") {
        const r = await helperLaunch(args);
        if (r.ok) {
          if (await waitForCdpReady(cdpUrl, 12e3, () => false)) {
            launched = true;
          } else attempts.push({ ...attempt, error: "helper \u5DF2\u53D7\u7406\u4F46 CDP \u672A\u5C31\u7EEA" });
        } else {
          if (r.code === "helper_token_bad" || r.code === "helper_rejected") helperFailureCode = r.code;
          attempts.push({ ...attempt, error: r.code ? `${r.code}: ${r.detail ?? ""}` : r.detail ?? "helper \u4E0D\u53EF\u8FBE" });
        }
      } else if (strategy === "launchctl") {
        const label = `dsh-jobs-chrome-${port}`;
        try {
          const rm = safeSpawn2("/bin/launchctl", ["remove", label]);
          rm.child?.once("exit", () => {
          });
        } catch {
        }
        const { child, error } = safeSpawn2("/bin/launchctl", ["submit", "-l", label, "--", binary, ...args]);
        if (error || !child) {
          attempts.push({ ...attempt, error: error?.message ?? "spawn failed" });
          continue;
        }
        const exit = await waitForExit2(child);
        if (exit.error || exit.exitCode !== null && exit.exitCode !== 0) {
          attempts.push({ ...attempt, error: exit.error?.message ?? `launchctl exit ${exit.exitCode}` });
          continue;
        }
        if (await waitForCdpReady(cdpUrl, 12e3, () => false)) {
          launched = true;
        } else {
          attempts.push({ ...attempt, error: "launchctl submitted but Chrome never opened CDP" });
          try {
            const rm = safeSpawn2("/bin/launchctl", ["remove", label]);
            rm.child?.once("exit", () => {
            });
          } catch {
          }
        }
      } else if (strategy === "osascript") {
        const shellCmd = `${shq2(binary)} ${args.map((a) => shq2(a)).join(" ")} > /dev/null 2>&1 &`;
        const { child, error } = safeSpawn2("/usr/bin/osascript", ["-e", `do shell script ${JSON.stringify(shellCmd)}`]);
        if (error || !child) {
          attempts.push({ ...attempt, error: error?.message ?? "spawn failed" });
          continue;
        }
        const exit = await waitForExit2(child);
        if (exit.error || exit.exitCode !== null && exit.exitCode !== 0) {
          attempts.push({ ...attempt, error: exit.error?.message ?? `osascript exit ${exit.exitCode}` });
          continue;
        }
        if (await waitForCdpReady(cdpUrl, 12e3, () => false)) {
          launched = true;
        } else attempts.push({ ...attempt, error: "osascript ran but Chrome never opened CDP (child inherited sandbox)" });
      }
      dlog(`strategy=${strategy} ${launched ? "\u6210\u529F" : `\u5931\u8D25: ${JSON.stringify(attempts[attempts.length - 1])}`}`);
      if (launched) {
        return { ok: true, cdpUrl, method: strategy };
      }
    }
    cleanupStaleProfileLock(dir);
    const failed = attempts.length > 0;
    dlog(`\u5168\u9636\u68AF\u5931\u8D25\uFF0C\u5171 ${attempts.length} \u5C42`);
    return {
      ok: false,
      reason: helperFailureCode ?? (sawCrashLike ? "sandbox_or_gpu_crash" : "launch_error"),
      ...failed && attempts[attempts.length - 1]?.exitCode !== void 0 ? { exitCode: attempts[attempts.length - 1].exitCode } : {},
      launchCommand,
      ...attempts.length ? { attempts } : {},
      helperHint: helperInstallHint()
    };
  } finally {
    if (lockAcquire.acquired) releaseLaunchLock(lockAcquire.lockPath);
  }
}
async function ensureManagedChrome(preferredUrl = "about:blank") {
  return (await ensureManagedChromeDetailed(preferredUrl)).ok;
}
async function activateTab(cdpUrl, targetId) {
  if (!targetId) return;
  const session = await rawBrowserSession(cdpUrl);
  if (!session) return;
  await rawSend(session, "Target.activateTarget", { targetId }).catch(() => {
  });
  const win = await rawSend(session, "Browser.getWindowForTarget", { targetId }).catch(() => null);
  if (win?.windowId !== void 0 && win.bounds?.windowState === "minimized") {
    await rawSend(session, "Browser.setWindowBounds", { windowId: win.windowId, bounds: { windowState: "normal" } }).catch(() => {
    });
  }
}
async function openPage(cdpUrl, url, opts) {
  const tabs = await httpJson(`${cdpUrl}/json/list`);
  if (!tabs) return null;
  const pageTabs = tabs.filter((t) => t.type === "page" && !String(t.url ?? "").startsWith("chrome://profile-picker"));
  let tab;
  if (opts?.reuseHostOf) {
    const host = hostOf(opts.reuseHostOf);
    tab = pageTabs.find((t) => hostOf(t.url ?? "") === host);
  }
  if (!tab && url) {
    await jitterPause(300, 900);
    if (pageTabs.length === 0) {
      const session = await rawBrowserSession(cdpUrl);
      const created = session ? await rawSend(session, "Target.createTarget", { url, newWindow: true }).catch(() => null) : null;
      if (created?.targetId) {
        if (opts?.activate) await activateTab(cdpUrl, created.targetId);
        return created.targetId;
      }
    }
    tab = await httpJson(`${cdpUrl}/json/new?${encodeURIComponent(url)}`, { method: "PUT" });
  }
  if (!tab?.id) return null;
  if (opts?.activate) await activateTab(cdpUrl, tab.id);
  return tab.id;
}
var fs2, net2, path2, os2, import_child_process2, LAUNCH_LOCK_TTL_MS;
var init_browser = __esm({
  "src/core/browser.ts"() {
    "use strict";
    fs2 = __toESM(require("fs"));
    net2 = __toESM(require("net"));
    path2 = __toESM(require("path"));
    os2 = __toESM(require("os"));
    import_child_process2 = require("child_process");
    init_cdp();
    init_helper();
    LAUNCH_LOCK_TTL_MS = 3e4;
  }
});

// node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/types.js
var require_types = __commonJS({
  "node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/types.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AttributeAction = exports2.IgnoreCaseMode = exports2.SelectorType = void 0;
    var SelectorType5;
    (function(SelectorType6) {
      SelectorType6["Attribute"] = "attribute";
      SelectorType6["Pseudo"] = "pseudo";
      SelectorType6["PseudoElement"] = "pseudo-element";
      SelectorType6["Tag"] = "tag";
      SelectorType6["Universal"] = "universal";
      SelectorType6["Adjacent"] = "adjacent";
      SelectorType6["Child"] = "child";
      SelectorType6["Descendant"] = "descendant";
      SelectorType6["Parent"] = "parent";
      SelectorType6["Sibling"] = "sibling";
      SelectorType6["ColumnCombinator"] = "column-combinator";
    })(SelectorType5 = exports2.SelectorType || (exports2.SelectorType = {}));
    exports2.IgnoreCaseMode = {
      Unknown: null,
      QuirksMode: "quirks",
      IgnoreCase: true,
      CaseSensitive: false
    };
    var AttributeAction2;
    (function(AttributeAction3) {
      AttributeAction3["Any"] = "any";
      AttributeAction3["Element"] = "element";
      AttributeAction3["End"] = "end";
      AttributeAction3["Equals"] = "equals";
      AttributeAction3["Exists"] = "exists";
      AttributeAction3["Hyphen"] = "hyphen";
      AttributeAction3["Not"] = "not";
      AttributeAction3["Start"] = "start";
    })(AttributeAction2 = exports2.AttributeAction || (exports2.AttributeAction = {}));
  }
});

// node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/parse.js
var require_parse = __commonJS({
  "node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/parse.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.parse = exports2.isTraversal = void 0;
    var types_1 = require_types();
    var reName = /^[^\\#]?(?:\\(?:[\da-f]{1,6}\s?|.)|[\w\-\u00b0-\uFFFF])+/;
    var reEscape = /\\([\da-f]{1,6}\s?|(\s)|.)/gi;
    var actionTypes = /* @__PURE__ */ new Map([
      [126, types_1.AttributeAction.Element],
      [94, types_1.AttributeAction.Start],
      [36, types_1.AttributeAction.End],
      [42, types_1.AttributeAction.Any],
      [33, types_1.AttributeAction.Not],
      [124, types_1.AttributeAction.Hyphen]
    ]);
    var unpackPseudos = /* @__PURE__ */ new Set([
      "has",
      "not",
      "matches",
      "is",
      "where",
      "host",
      "host-context"
    ]);
    function isTraversal3(selector) {
      switch (selector.type) {
        case types_1.SelectorType.Adjacent:
        case types_1.SelectorType.Child:
        case types_1.SelectorType.Descendant:
        case types_1.SelectorType.Parent:
        case types_1.SelectorType.Sibling:
        case types_1.SelectorType.ColumnCombinator:
          return true;
        default:
          return false;
      }
    }
    exports2.isTraversal = isTraversal3;
    var stripQuotesFromPseudos = /* @__PURE__ */ new Set(["contains", "icontains"]);
    function funescape(_, escaped, escapedWhitespace) {
      var high = parseInt(escaped, 16) - 65536;
      return high !== high || escapedWhitespace ? escaped : high < 0 ? (
        // BMP codepoint
        String.fromCharCode(high + 65536)
      ) : (
        // Supplemental Plane codepoint (surrogate pair)
        String.fromCharCode(high >> 10 | 55296, high & 1023 | 56320)
      );
    }
    function unescapeCSS(str) {
      return str.replace(reEscape, funescape);
    }
    function isQuote(c) {
      return c === 39 || c === 34;
    }
    function isWhitespace3(c) {
      return c === 32 || c === 9 || c === 10 || c === 12 || c === 13;
    }
    function parse8(selector) {
      var subselects2 = [];
      var endIndex = parseSelector(subselects2, "".concat(selector), 0);
      if (endIndex < selector.length) {
        throw new Error("Unmatched selector: ".concat(selector.slice(endIndex)));
      }
      return subselects2;
    }
    exports2.parse = parse8;
    function parseSelector(subselects2, selector, selectorIndex) {
      var tokens = [];
      function getName2(offset) {
        var match2 = selector.slice(selectorIndex + offset).match(reName);
        if (!match2) {
          throw new Error("Expected name, found ".concat(selector.slice(selectorIndex)));
        }
        var name = match2[0];
        selectorIndex += offset + name.length;
        return unescapeCSS(name);
      }
      function stripWhitespace(offset) {
        selectorIndex += offset;
        while (selectorIndex < selector.length && isWhitespace3(selector.charCodeAt(selectorIndex))) {
          selectorIndex++;
        }
      }
      function readValueWithParenthesis() {
        selectorIndex += 1;
        var start = selectorIndex;
        var counter = 1;
        for (; counter > 0 && selectorIndex < selector.length; selectorIndex++) {
          if (selector.charCodeAt(selectorIndex) === 40 && !isEscaped(selectorIndex)) {
            counter++;
          } else if (selector.charCodeAt(selectorIndex) === 41 && !isEscaped(selectorIndex)) {
            counter--;
          }
        }
        if (counter) {
          throw new Error("Parenthesis not matched");
        }
        return unescapeCSS(selector.slice(start, selectorIndex - 1));
      }
      function isEscaped(pos) {
        var slashCount = 0;
        while (selector.charCodeAt(--pos) === 92)
          slashCount++;
        return (slashCount & 1) === 1;
      }
      function ensureNotTraversal() {
        if (tokens.length > 0 && isTraversal3(tokens[tokens.length - 1])) {
          throw new Error("Did not expect successive traversals.");
        }
      }
      function addTraversal(type) {
        if (tokens.length > 0 && tokens[tokens.length - 1].type === types_1.SelectorType.Descendant) {
          tokens[tokens.length - 1].type = type;
          return;
        }
        ensureNotTraversal();
        tokens.push({ type });
      }
      function addSpecialAttribute(name, action2) {
        tokens.push({
          type: types_1.SelectorType.Attribute,
          name,
          action: action2,
          value: getName2(1),
          namespace: null,
          ignoreCase: "quirks"
        });
      }
      function finalizeSubselector() {
        if (tokens.length && tokens[tokens.length - 1].type === types_1.SelectorType.Descendant) {
          tokens.pop();
        }
        if (tokens.length === 0) {
          throw new Error("Empty sub-selector");
        }
        subselects2.push(tokens);
      }
      stripWhitespace(0);
      if (selector.length === selectorIndex) {
        return selectorIndex;
      }
      loop: while (selectorIndex < selector.length) {
        var firstChar = selector.charCodeAt(selectorIndex);
        switch (firstChar) {
          // Whitespace
          case 32:
          case 9:
          case 10:
          case 12:
          case 13: {
            if (tokens.length === 0 || tokens[0].type !== types_1.SelectorType.Descendant) {
              ensureNotTraversal();
              tokens.push({ type: types_1.SelectorType.Descendant });
            }
            stripWhitespace(1);
            break;
          }
          // Traversals
          case 62: {
            addTraversal(types_1.SelectorType.Child);
            stripWhitespace(1);
            break;
          }
          case 60: {
            addTraversal(types_1.SelectorType.Parent);
            stripWhitespace(1);
            break;
          }
          case 126: {
            addTraversal(types_1.SelectorType.Sibling);
            stripWhitespace(1);
            break;
          }
          case 43: {
            addTraversal(types_1.SelectorType.Adjacent);
            stripWhitespace(1);
            break;
          }
          // Special attribute selectors: .class, #id
          case 46: {
            addSpecialAttribute("class", types_1.AttributeAction.Element);
            break;
          }
          case 35: {
            addSpecialAttribute("id", types_1.AttributeAction.Equals);
            break;
          }
          case 91: {
            stripWhitespace(1);
            var name_1 = void 0;
            var namespace = null;
            if (selector.charCodeAt(selectorIndex) === 124) {
              name_1 = getName2(1);
            } else if (selector.startsWith("*|", selectorIndex)) {
              namespace = "*";
              name_1 = getName2(2);
            } else {
              name_1 = getName2(0);
              if (selector.charCodeAt(selectorIndex) === 124 && selector.charCodeAt(selectorIndex + 1) !== 61) {
                namespace = name_1;
                name_1 = getName2(1);
              }
            }
            stripWhitespace(0);
            var action = types_1.AttributeAction.Exists;
            var possibleAction = actionTypes.get(selector.charCodeAt(selectorIndex));
            if (possibleAction) {
              action = possibleAction;
              if (selector.charCodeAt(selectorIndex + 1) !== 61) {
                throw new Error("Expected `=`");
              }
              stripWhitespace(2);
            } else if (selector.charCodeAt(selectorIndex) === 61) {
              action = types_1.AttributeAction.Equals;
              stripWhitespace(1);
            }
            var value = "";
            var ignoreCase = null;
            if (action !== "exists") {
              if (isQuote(selector.charCodeAt(selectorIndex))) {
                var quote = selector.charCodeAt(selectorIndex);
                var sectionEnd = selectorIndex + 1;
                while (sectionEnd < selector.length && (selector.charCodeAt(sectionEnd) !== quote || isEscaped(sectionEnd))) {
                  sectionEnd += 1;
                }
                if (selector.charCodeAt(sectionEnd) !== quote) {
                  throw new Error("Attribute value didn't end");
                }
                value = unescapeCSS(selector.slice(selectorIndex + 1, sectionEnd));
                selectorIndex = sectionEnd + 1;
              } else {
                var valueStart = selectorIndex;
                while (selectorIndex < selector.length && (!isWhitespace3(selector.charCodeAt(selectorIndex)) && selector.charCodeAt(selectorIndex) !== 93 || isEscaped(selectorIndex))) {
                  selectorIndex += 1;
                }
                value = unescapeCSS(selector.slice(valueStart, selectorIndex));
              }
              stripWhitespace(0);
              var forceIgnore = selector.charCodeAt(selectorIndex) | 32;
              if (forceIgnore === 115) {
                ignoreCase = false;
                stripWhitespace(1);
              } else if (forceIgnore === 105) {
                ignoreCase = true;
                stripWhitespace(1);
              }
            }
            if (selector.charCodeAt(selectorIndex) !== 93) {
              throw new Error("Attribute selector didn't terminate");
            }
            selectorIndex += 1;
            var attributeSelector = {
              type: types_1.SelectorType.Attribute,
              name: name_1,
              action,
              value,
              namespace,
              ignoreCase
            };
            tokens.push(attributeSelector);
            break;
          }
          case 58: {
            if (selector.charCodeAt(selectorIndex + 1) === 58) {
              tokens.push({
                type: types_1.SelectorType.PseudoElement,
                name: getName2(2).toLowerCase(),
                data: selector.charCodeAt(selectorIndex) === 40 ? readValueWithParenthesis() : null
              });
              continue;
            }
            var name_2 = getName2(1).toLowerCase();
            var data2 = null;
            if (selector.charCodeAt(selectorIndex) === 40) {
              if (unpackPseudos.has(name_2)) {
                if (isQuote(selector.charCodeAt(selectorIndex + 1))) {
                  throw new Error("Pseudo-selector ".concat(name_2, " cannot be quoted"));
                }
                data2 = [];
                selectorIndex = parseSelector(data2, selector, selectorIndex + 1);
                if (selector.charCodeAt(selectorIndex) !== 41) {
                  throw new Error("Missing closing parenthesis in :".concat(name_2, " (").concat(selector, ")"));
                }
                selectorIndex += 1;
              } else {
                data2 = readValueWithParenthesis();
                if (stripQuotesFromPseudos.has(name_2)) {
                  var quot = data2.charCodeAt(0);
                  if (quot === data2.charCodeAt(data2.length - 1) && isQuote(quot)) {
                    data2 = data2.slice(1, -1);
                  }
                }
                data2 = unescapeCSS(data2);
              }
            }
            tokens.push({ type: types_1.SelectorType.Pseudo, name: name_2, data: data2 });
            break;
          }
          case 44: {
            finalizeSubselector();
            tokens = [];
            stripWhitespace(1);
            break;
          }
          default: {
            if (selector.startsWith("/*", selectorIndex)) {
              var endIndex = selector.indexOf("*/", selectorIndex + 2);
              if (endIndex < 0) {
                throw new Error("Comment was not terminated");
              }
              selectorIndex = endIndex + 2;
              if (tokens.length === 0) {
                stripWhitespace(0);
              }
              break;
            }
            var namespace = null;
            var name_3 = void 0;
            if (firstChar === 42) {
              selectorIndex += 1;
              name_3 = "*";
            } else if (firstChar === 124) {
              name_3 = "";
              if (selector.charCodeAt(selectorIndex + 1) === 124) {
                addTraversal(types_1.SelectorType.ColumnCombinator);
                stripWhitespace(2);
                break;
              }
            } else if (reName.test(selector.slice(selectorIndex))) {
              name_3 = getName2(0);
            } else {
              break loop;
            }
            if (selector.charCodeAt(selectorIndex) === 124 && selector.charCodeAt(selectorIndex + 1) !== 124) {
              namespace = name_3;
              if (selector.charCodeAt(selectorIndex + 1) === 42) {
                name_3 = "*";
                selectorIndex += 2;
              } else {
                name_3 = getName2(1);
              }
            }
            tokens.push(name_3 === "*" ? { type: types_1.SelectorType.Universal, namespace } : { type: types_1.SelectorType.Tag, name: name_3, namespace });
          }
        }
      }
      finalizeSubselector();
      return selectorIndex;
    }
  }
});

// node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/stringify.js
var require_stringify = __commonJS({
  "node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/stringify.js"(exports2) {
    "use strict";
    var __spreadArray = exports2 && exports2.__spreadArray || function(to, from, pack) {
      if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
          if (!ar) ar = Array.prototype.slice.call(from, 0, i);
          ar[i] = from[i];
        }
      }
      return to.concat(ar || Array.prototype.slice.call(from));
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.stringify = void 0;
    var types_1 = require_types();
    var attribValChars = ["\\", '"'];
    var pseudoValChars = __spreadArray(__spreadArray([], attribValChars, true), ["(", ")"], false);
    var charsToEscapeInAttributeValue = new Set(attribValChars.map(function(c) {
      return c.charCodeAt(0);
    }));
    var charsToEscapeInPseudoValue = new Set(pseudoValChars.map(function(c) {
      return c.charCodeAt(0);
    }));
    var charsToEscapeInName = new Set(__spreadArray(__spreadArray([], pseudoValChars, true), [
      "~",
      "^",
      "$",
      "*",
      "+",
      "!",
      "|",
      ":",
      "[",
      "]",
      " ",
      "."
    ], false).map(function(c) {
      return c.charCodeAt(0);
    }));
    function stringify2(selector) {
      return selector.map(function(token) {
        return token.map(stringifyToken).join("");
      }).join(", ");
    }
    exports2.stringify = stringify2;
    function stringifyToken(token, index2, arr) {
      switch (token.type) {
        // Simple types
        case types_1.SelectorType.Child:
          return index2 === 0 ? "> " : " > ";
        case types_1.SelectorType.Parent:
          return index2 === 0 ? "< " : " < ";
        case types_1.SelectorType.Sibling:
          return index2 === 0 ? "~ " : " ~ ";
        case types_1.SelectorType.Adjacent:
          return index2 === 0 ? "+ " : " + ";
        case types_1.SelectorType.Descendant:
          return " ";
        case types_1.SelectorType.ColumnCombinator:
          return index2 === 0 ? "|| " : " || ";
        case types_1.SelectorType.Universal:
          return token.namespace === "*" && index2 + 1 < arr.length && "name" in arr[index2 + 1] ? "" : "".concat(getNamespace(token.namespace), "*");
        case types_1.SelectorType.Tag:
          return getNamespacedName(token);
        case types_1.SelectorType.PseudoElement:
          return "::".concat(escapeName(token.name, charsToEscapeInName)).concat(token.data === null ? "" : "(".concat(escapeName(token.data, charsToEscapeInPseudoValue), ")"));
        case types_1.SelectorType.Pseudo:
          return ":".concat(escapeName(token.name, charsToEscapeInName)).concat(token.data === null ? "" : "(".concat(typeof token.data === "string" ? escapeName(token.data, charsToEscapeInPseudoValue) : stringify2(token.data), ")"));
        case types_1.SelectorType.Attribute: {
          if (token.name === "id" && token.action === types_1.AttributeAction.Equals && token.ignoreCase === "quirks" && !token.namespace) {
            return "#".concat(escapeName(token.value, charsToEscapeInName));
          }
          if (token.name === "class" && token.action === types_1.AttributeAction.Element && token.ignoreCase === "quirks" && !token.namespace) {
            return ".".concat(escapeName(token.value, charsToEscapeInName));
          }
          var name_1 = getNamespacedName(token);
          if (token.action === types_1.AttributeAction.Exists) {
            return "[".concat(name_1, "]");
          }
          return "[".concat(name_1).concat(getActionValue(token.action), '="').concat(escapeName(token.value, charsToEscapeInAttributeValue), '"').concat(token.ignoreCase === null ? "" : token.ignoreCase ? " i" : " s", "]");
        }
      }
    }
    function getActionValue(action) {
      switch (action) {
        case types_1.AttributeAction.Equals:
          return "";
        case types_1.AttributeAction.Element:
          return "~";
        case types_1.AttributeAction.Start:
          return "^";
        case types_1.AttributeAction.End:
          return "$";
        case types_1.AttributeAction.Any:
          return "*";
        case types_1.AttributeAction.Not:
          return "!";
        case types_1.AttributeAction.Hyphen:
          return "|";
        case types_1.AttributeAction.Exists:
          throw new Error("Shouldn't be here");
      }
    }
    function getNamespacedName(token) {
      return "".concat(getNamespace(token.namespace)).concat(escapeName(token.name, charsToEscapeInName));
    }
    function getNamespace(namespace) {
      return namespace !== null ? "".concat(namespace === "*" ? "*" : escapeName(namespace, charsToEscapeInName), "|") : "";
    }
    function escapeName(str, charsToEscape) {
      var lastIdx = 0;
      var ret = "";
      for (var i = 0; i < str.length; i++) {
        if (charsToEscape.has(str.charCodeAt(i))) {
          ret += "".concat(str.slice(lastIdx, i), "\\").concat(str.charAt(i));
          lastIdx = i + 1;
        }
      }
      return ret.length > 0 ? ret + str.slice(lastIdx) : str;
    }
  }
});

// node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/index.js
var require_commonjs = __commonJS({
  "node_modules/.pnpm/css-what@6.1.0/node_modules/css-what/lib/commonjs/index.js"(exports2) {
    "use strict";
    var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __exportStar = exports2 && exports2.__exportStar || function(m, exports3) {
      for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports3, p)) __createBinding(exports3, m, p);
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.stringify = exports2.parse = exports2.isTraversal = void 0;
    __exportStar(require_types(), exports2);
    var parse_1 = require_parse();
    Object.defineProperty(exports2, "isTraversal", { enumerable: true, get: function() {
      return parse_1.isTraversal;
    } });
    Object.defineProperty(exports2, "parse", { enumerable: true, get: function() {
      return parse_1.parse;
    } });
    var stringify_1 = require_stringify();
    Object.defineProperty(exports2, "stringify", { enumerable: true, get: function() {
      return stringify_1.stringify;
    } });
  }
});

// node_modules/.pnpm/boolbase@1.0.0/node_modules/boolbase/index.js
var require_boolbase = __commonJS({
  "node_modules/.pnpm/boolbase@1.0.0/node_modules/boolbase/index.js"(exports2, module2) {
    module2.exports = {
      trueFunc: function trueFunc2() {
        return true;
      },
      falseFunc: function falseFunc() {
        return false;
      }
    };
  }
});

// src/workbuddy.ts
var import_node_fs3 = require("node:fs");
var import_promises3 = require("node:fs/promises");
var import_node_path3 = require("node:path");

// src/core/myProfile.ts
var fs3 = __toESM(require("fs"));
var path3 = __toESM(require("path"));
init_browser();
var MAX_PROFILE_BYTES = 100 * 1024;
var MY_PROFILE_FILE = () => path3.join(profileDir(), "..", "my-profile.json");
function getMyProfile() {
  try {
    const parsed = JSON.parse(fs3.readFileSync(MY_PROFILE_FILE(), "utf8"));
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
function setMyProfile(profile) {
  const serialized = JSON.stringify(profile, null, 2);
  if (Buffer.byteLength(serialized, "utf8") > MAX_PROFILE_BYTES) {
    throw new Error(`my-profile \u5185\u5BB9\u8D85\u8FC7\u4E0A\u9650\uFF08${MAX_PROFILE_BYTES} \u5B57\u8282\uFF09\uFF0C\u8BF7\u7CBE\u7B80\u540E\u91CD\u8BD5`);
  }
  const file = MY_PROFILE_FILE();
  const dir = path3.dirname(file);
  fs3.mkdirSync(dir, { recursive: true, mode: 448 });
  const tmp = `${file}.tmp.${process.pid}.${Date.now()}`;
  fs3.writeFileSync(tmp, serialized, { mode: 384 });
  fs3.renameSync(tmp, file);
  try {
    fs3.chmodSync(file, 384);
  } catch {
  }
  return profile;
}
function clearMyProfile() {
  const file = MY_PROFILE_FILE();
  if (!fs3.existsSync(file)) return false;
  fs3.rmSync(file, { force: true });
  return true;
}

// src/core/expertProgress.ts
var crypto2 = __toESM(require("node:crypto"));
var fs4 = __toESM(require("node:fs"));
var os3 = __toESM(require("node:os"));
var path4 = __toESM(require("node:path"));

// src/core/applicationTracker.ts
var import_node_crypto = require("node:crypto");
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

// src/config/jobLinks.ts
var platforms = [
  "zhipin.com",
  "liepin.com",
  "zhaopin.com",
  "51job.com"
];
function officialJobLink(value, base) {
  try {
    const url = new URL(value, base);
    const allowed = platforms.some((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`));
    if (allowed && url.protocol === "https:" && !url.username && !url.password && !url.port) return url;
  } catch {
  }
  return void 0;
}
function jobPlatform(url) {
  return platforms.find((domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`))?.split(".")[0];
}
function officialPositionLink(value, platform) {
  const url = officialJobLink(value);
  if (!url || jobPlatform(url) !== platform) return void 0;
  const paths = {
    liepin: /^https:\/\/(?:www|m)\.liepin\.com\/(?:job\/(\d+)|a\/([A-Za-z0-9]+))\.shtml$/,
    "51job": /^https:\/\/(?:jobs|msearch)\.51job\.com\/(?:jobs\/)?[a-z0-9-]+\/(\d+)\.html$/i,
    zhipin: /^https:\/\/(?:www|m)\.zhipin\.com\/job_detail\/([A-Za-z0-9_-]+)\.html$/,
    zhaopin: /^https:\/\/(?:www\.zhaopin\.com\/jobdetail|m\.zhaopin\.com\/jobs)\/([A-Za-z0-9]+)\.htm$/
  };
  const match2 = paths[platform].exec(url.origin + url.pathname);
  if (!match2) return void 0;
  url.search = "";
  url.hash = "";
  if (platform === "liepin") url.hostname = "www.liepin.com";
  return { jobId: match2[1] ?? match2[2], url };
}

// src/core/applicationTracker.ts
init_browser();
var TRACKED_PLATFORMS = ["51job", "liepin", "zhipin", "zhaopin"];
var APPLICATION_STATUSES = ["submitted", "viewed", "interview", "rejected", "withdrawn", "closed", "unknown"];
var SYNC_STATUSES = ["ok", "login_required", "session_expired", "unavailable"];
function text(value, field, limit = 160) {
  if (typeof value !== "string" || !value.trim() || value.length > limit) throw new Error(`${field} \u65E0\u6548`);
  return value.trim();
}
function optionalText(value, field, limit) {
  return value === void 0 ? void 0 : text(value, field, limit);
}
function record(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("\u8BB0\u5F55\u683C\u5F0F\u65E0\u6548");
  return value;
}
function isTrackedPlatform(value) {
  return TRACKED_PLATFORMS.some((platform) => platform === value);
}
function scopeOf(fields) {
  if (!isTrackedPlatform(fields.platform)) throw new Error("\u6295\u9012\u8FFD\u8E2A\u4EC5\u652F\u6301 51job\u3001\u730E\u8058\u3001BOSS \u76F4\u8058\u548C\u667A\u8054");
  const accountId = text(fields.accountId, "accountId", 64);
  if (!/^[a-z0-9_-]+$/i.test(accountId)) throw new Error("accountId \u5E94\u4E3A\u672C\u5730\u8D26\u53F7\u4EE3\u53F7");
  return { platform: fields.platform, accountId };
}
function jobOf(platform, fields) {
  const input = text(fields.url, "url", 2048);
  if (!officialJobLink(input)) throw new Error("\u9700\u8981\u5B98\u65B9 HTTPS \u804C\u4F4D\u94FE\u63A5");
  const position2 = officialPositionLink(input, platform);
  if (!position2) throw new Error("\u804C\u4F4D\u94FE\u63A5\u4E0E\u6240\u9009\u5E73\u53F0\u4E0D\u5339\u914D");
  return {
    jobId: position2.jobId,
    url: position2.url.href,
    title: optionalText(fields.title, "title"),
    company: optionalText(fields.company, "company")
  };
}
function timestamp(value, field) {
  const input = text(value, field, 40);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(input) || !Number.isFinite(Date.parse(input))) throw new Error(`${field} \u9700\u8981\u5E26\u65F6\u533A\u7684 ISO \u65F6\u95F4`);
  return new Date(input).toISOString();
}
function ledgerPath(scope) {
  const key = (0, import_node_crypto.createHash)("sha256").update(scope.accountId).digest("hex");
  return (0, import_node_path.join)(`${(0, import_node_path.resolve)(profileDir())}.application-tracker`, scope.platform, key);
}
function loadLedger(dir) {
  let names;
  try {
    names = (0, import_node_fs.readdirSync)(dir);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  return names.filter((name) => /^\d{12}\.json$/.test(name)).sort().map((name, index2) => {
    if (Number(name.slice(0, 12)) !== index2 + 1) throw new Error("\u6295\u9012\u8FFD\u8E2A\u8BB0\u5F55\u4E0D\u8FDE\u7EED");
    return JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.join)(dir, name), "utf8"));
  });
}
function transact(scope, update2) {
  const dir = ledgerPath(scope);
  for (let attempt = 0; attempt < 8; attempt++) {
    const entries = loadLedger(dir);
    const { entry, result } = update2(entries);
    if (!entry) return result;
    (0, import_node_fs.mkdirSync)(dir, { mode: 448, recursive: true });
    const temp = (0, import_node_path.join)(dir, `.${(0, import_node_crypto.randomUUID)()}.tmp`);
    const handle = (0, import_node_fs.openSync)(temp, "wx", 384);
    try {
      try {
        (0, import_node_fs.writeFileSync)(handle, JSON.stringify(entry));
        (0, import_node_fs.fsyncSync)(handle);
      } finally {
        (0, import_node_fs.closeSync)(handle);
      }
      (0, import_node_fs.linkSync)(temp, (0, import_node_path.join)(dir, `${String(entries.length + 1).padStart(12, "0")}.json`));
      return result;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
    } finally {
      try {
        (0, import_node_fs.unlinkSync)(temp);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
  }
  throw new Error("\u6295\u9012\u8FFD\u8E2A\u6B63\u5728\u88AB\u5176\u4ED6\u8FDB\u7A0B\u66F4\u65B0\uFF0C\u8BF7\u91CD\u8BD5");
}
function project(entries) {
  const applications = /* @__PURE__ */ new Map();
  const replies = /* @__PURE__ */ new Set();
  const cursors = /* @__PURE__ */ new Map();
  let lastVerifiedAt;
  let lastLoginAt;
  let sync;
  for (const entry of entries) {
    if (entry.type === "ack") {
      cursors.set(entry.consumer, entry.through);
      continue;
    }
    if (entry.type === "login_confirmed") lastLoginAt = entry.at;
    if (entry.type !== "update") continue;
    if (entry.sync) {
      sync = entry.sync;
      if (sync.evidence && (!lastVerifiedAt || sync.checkedAt > lastVerifiedAt)) lastVerifiedAt = sync.checkedAt;
    }
    for (const event of entry.events) {
      if (event.type === "application") applications.set(event.application.jobId, event.application);
      else replies.add(JSON.stringify([event.conversationId, event.messageId]));
    }
  }
  return { applications, replies, cursors, sync, lastVerifiedAt, lastLoginAt };
}
function prepareTrackedApplication(fields) {
  const scope = scopeOf(fields);
  const job = jobOf(scope.platform, fields);
  const resumeVersion = optionalText(fields.resumeVersion, "resumeVersion");
  return transact(scope, (entries) => {
    const previous = project(entries).applications.get(job.jobId);
    if (previous) return {
      result: { ...scope, status: "already_tracked", application: previous, browserUrl: previous.url }
    };
    const application = { ...job, status: "prepared", source: "local", observedAt: (/* @__PURE__ */ new Date()).toISOString(), resumeVersion };
    return {
      result: { ...scope, status: "manual_required", application, browserUrl: job.url, instruction: "\u8BF7\u5728\u5B98\u65B9\u9875\u9762\u6838\u5BF9\u804C\u4F4D\u3001\u7B80\u5386\u6216\u6C9F\u901A\u6587\u6848\uFF0C\u5B8C\u6210\u64CD\u4F5C\u540E\u56DE\u586B\u7ED3\u679C\u3002" },
      entry: { type: "update", events: [{ type: "application", application, changed: false }] }
    };
  });
}
function listApplications(fields) {
  const scope = scopeOf(fields);
  const { applications, sync } = project(loadLedger(ledgerPath(scope)));
  const limit = fields.limit === void 0 ? 100 : fields.limit;
  const offset = fields.offset === void 0 ? 0 : fields.offset;
  if (typeof limit !== "number" || !Number.isSafeInteger(limit) || limit < 1 || limit > 100 || typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0) {
    throw new Error("limit \u5FC5\u987B\u662F 1 \u81F3 100 \u7684\u6574\u6570\uFF0Coffset \u5FC5\u987B\u662F\u975E\u8D1F\u6574\u6570");
  }
  const sorted = [...applications.values()].sort((a, b) => b.observedAt.localeCompare(a.observedAt) || a.jobId.localeCompare(b.jobId));
  const page = sorted.slice(offset, offset + limit);
  return {
    ...scope,
    sync: sync ?? { status: "not_synced" },
    applications: page,
    total: sorted.length,
    nextOffset: offset + page.length < sorted.length ? offset + page.length : null
  };
}
var freshnessMs = 24 * 60 * 60 * 1e3;
var recentBrowserCheckMs = 10 * 60 * 1e3;
function browserPage(value, platform) {
  const url = officialJobLink(text(value, "pageUrl", 2048));
  if (!url || jobPlatform(url) !== platform || /(?:login|signin|passport|security|captcha|verify)/i.test(url.hostname + url.pathname)) {
    throw new Error("\u9700\u8981\u540C\u5E73\u53F0\u7684\u5DF2\u6838\u5BF9\u539F\u7AD9\u9875\u9762");
  }
  url.search = "";
  url.hash = "";
  return url.href;
}
function recentObservation(value, maximumAge = recentBrowserCheckMs) {
  const checkedAt = timestamp(value, "checkedAt");
  const age = Date.now() - Date.parse(checkedAt);
  if (age < -6e4 || age > maximumAge) throw new Error("\u6D4F\u89C8\u5668\u89C2\u5BDF\u65F6\u95F4\u8D85\u51FA\u6709\u6548\u8303\u56F4\uFF0C\u8BF7\u91CD\u65B0\u6838\u5BF9");
  return checkedAt;
}
function readPageEvidence(value, platform) {
  const input = record(value);
  const { scanned } = input;
  if (typeof scanned !== "number" || !Number.isSafeInteger(scanned) || scanned < 0) {
    throw new Error("scanned \u5FC5\u987B\u662F\u5DF2\u68C0\u67E5\u6761\u6570\uFF0C\u5305\u62EC\u660E\u786E\u7684 0 \u6761");
  }
  return { pageUrl: browserPage(input.pageUrl, platform), checkedAt: recentObservation(input.checkedAt), scanned };
}
function browserEvidence(value, platform) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("\u540C\u6B65 ok \u9700\u8981\u81F3\u5C11\u4E00\u7C7B\u6D4F\u89C8\u5668\u9875\u9762\u8BC1\u636E");
  }
  const raw = record(value);
  const evidence = {};
  if (raw.applications !== void 0) evidence.applications = readPageEvidence(raw.applications, platform);
  if (raw.messages !== void 0) evidence.messages = readPageEvidence(raw.messages, platform);
  if (!evidence.applications && !evidence.messages) throw new Error("\u540C\u6B65 ok \u9700\u8981\u81F3\u5C11\u4E00\u7C7B\u6D4F\u89C8\u5668\u9875\u9762\u8BC1\u636E");
  return evidence;
}
function confirmTrackedLogin(fields) {
  const scope = scopeOf(fields);
  browserPage(fields.pageUrl, scope.platform);
  const at = recentObservation(fields.checkedAt);
  return transact(scope, () => ({
    entry: { type: "login_confirmed", at },
    result: { ...scope, status: "browser_reported", lastLoginAt: at }
  }));
}
function voidTrackedAttempt(fields) {
  const scope = scopeOf(fields);
  const job = jobOf(scope.platform, fields);
  const attemptId = text(fields.attemptId, "attemptId");
  const pageUrl = browserPage(fields.pageUrl, scope.platform);
  const checkedAt = recentObservation(fields.checkedAt);
  if (fields.notApplied !== true) throw new Error("\u9700\u8981\u539F\u7AD9\u8BB0\u5F55\u786E\u8BA4\u8BE5\u804C\u4F4D\u672A\u6295\u9012");
  return transact(scope, (entries) => {
    const attempt = entries.find((entry) => entry.type === "attempt" && entry.id === attemptId && entry.jobId === job.jobId);
    const application = project(entries).applications.get(job.jobId);
    if (!attempt || application?.status !== "prepared" || Date.parse(checkedAt) < Date.parse(attempt.at) - 999) {
      throw new Error("\u672A\u627E\u5230\u53EF\u89E3\u9664\u7684\u5F85\u6838\u5BF9\u6295\u9012");
    }
    const voided = entries.some((entry) => entry.type === "void_attempt" && entry.attemptId === attemptId);
    return {
      ...voided ? {} : { entry: { type: "void_attempt", attemptId, pageUrl, checkedAt } },
      result: { status: "voided", attemptId }
    };
  });
}
function trackedActionHistory(fields) {
  const scope = scopeOf(fields);
  const entries = loadLedger(ledgerPath(scope));
  const attempts = entries.filter((entry) => entry.type === "attempt").slice(-20).reverse();
  const { applications } = project(entries);
  return { ...scope, recent: attempts.map((attempt) => {
    const status = entries.some((entry) => entry.type === "void_attempt" && entry.attemptId === attempt.id) ? "voided" : applications.get(attempt.jobId)?.submittedAt ? "submitted" : "pending_confirmation";
    return { attemptId: attempt.id, jobId: attempt.jobId, observedAt: attempt.at, status };
  }) };
}
function authorizeTrackedSubmission(fields) {
  const scope = scopeOf(fields);
  const job = jobOf(scope.platform, fields);
  const resumeVersion = text(fields.resumeVersion, "resumeVersion");
  const page = record(fields.preflight);
  recentObservation(page.checkedAt);
  if (jobOf(scope.platform, { url: page.pageUrl }).jobId !== job.jobId || fields.confirmed !== true || page.accountMatches !== true || page.resumeMatches !== true || page.open !== true || page.alreadyApplied !== false) {
    throw new Error("\u9700\u8981\u9010\u6761\u786E\u8BA4\u5E76\u6838\u5BF9\u8D26\u53F7\u3001\u7B80\u5386\u3001\u5728\u62DB\u72B6\u6001\u53CA\u662F\u5426\u5DF2\u6295");
  }
  return transact(scope, (entries) => {
    const application = project(entries).applications.get(job.jobId);
    if (!application || application.status !== "prepared") throw new Error("\u5C97\u4F4D\u9700\u8981\u5904\u4E8E\u5F85\u6295\u9012\u72B6\u6001");
    if (application.resumeVersion && application.resumeVersion !== resumeVersion) throw new Error("\u9884\u68C0\u7B80\u5386\u4E0E\u51C6\u5907\u8BB0\u5F55\u4E0D\u4E00\u81F4");
    const attempts = entries.filter((entry2) => entry2.type === "attempt");
    const voided = new Set(entries.flatMap((entry2) => entry2.type === "void_attempt" ? [entry2.attemptId] : []));
    if (attempts.some((entry2) => entry2.jobId === job.jobId && !voided.has(entry2.id))) {
      throw new Error("\u5DF2\u6709\u63D0\u4EA4\u8BB0\u5F55\u6216\u5F85\u6838\u5BF9\u5C1D\u8BD5\uFF0C\u8BF7\u5148\u67E5\u539F\u7AD9\u6295\u9012\u5386\u53F2");
    }
    const now = /* @__PURE__ */ new Date();
    const day = now.toLocaleDateString("en-CA", { timeZone: "Asia/Shanghai" });
    const attemptsToday = attempts.filter((entry2) => new Date(entry2.at).toLocaleDateString("en-CA", { timeZone: "Asia/Shanghai" }) === day);
    if (attemptsToday.length >= 5 || attempts.length && now.getTime() - Date.parse(attempts[attempts.length - 1].at) < 6e4) {
      throw new Error("\u5DF2\u8FBE\u5230\u6BCF\u5E73\u53F0\u6BCF\u8D26\u53F7\u6BCF\u65E5\u4E94\u6B21\u6216\u6700\u8FD1\u4E00\u6B21\u63D0\u4EA4\u4E0D\u8DB3\u4E00\u5206\u949F");
    }
    const entry = { type: "attempt", id: (0, import_node_crypto.randomUUID)(), jobId: job.jobId, at: now.toISOString(), resumeVersion };
    return { entry, result: { status: "authorized", attemptId: entry.id, browserUrl: job.url } };
  });
}
function importFeedback(fields, options = {}) {
  const scope = scopeOf(fields);
  const checks = fields.events === void 0 ? [] : fields.events;
  if (!Array.isArray(checks) || checks.length > 25) throw new Error("\u6BCF\u6B21\u6700\u591A\u5BFC\u5165 25 \u6761\u52A8\u6001");
  const status = fields.syncStatus;
  if (status !== void 0 && !SYNC_STATUSES.some((candidate) => candidate === status)) throw new Error("\u540C\u6B65\u72B6\u6001\u65E0\u6548");
  const evidence = options.browser && status === "ok" ? browserEvidence(fields.evidence, scope.platform) : void 0;
  if (evidence && (checks.filter((value) => record(value).type === "application").length > (evidence.applications?.scanned ?? 0) || checks.filter((value) => record(value).type === "reply").length > (evidence.messages?.scanned ?? 0))) {
    throw new Error("\u5BFC\u5165\u7684\u8BB0\u5F55\u6570\u8D85\u8FC7\u5BF9\u5E94\u6D4F\u89C8\u5668\u9875\u9762\u6838\u5BF9\u6761\u6570");
  }
  if (!checks.length && status === void 0) throw new Error("\u8BF7\u63D0\u4F9B\u52A8\u6001\u6216\u540C\u6B65\u72B6\u6001");
  if (checks.length && status !== void 0 && status !== "ok") throw new Error("\u540C\u6B65\u5931\u8D25\u8BF7\u5355\u72EC\u4E0A\u62A5\uFF0C\u4FDD\u7559\u4E0A\u6B21\u5DF2\u77E5\u72B6\u6001");
  return transact(scope, (entries) => {
    const { applications, replies } = project(entries);
    const events = [];
    let duplicates = 0;
    for (const value of checks) {
      const input = record(value);
      if (input.type === "application") {
        const job = jobOf(scope.platform, input);
        const next2 = input.status;
        if (!APPLICATION_STATUSES.includes(next2)) throw new Error("\u6295\u9012\u72B6\u6001\u65E0\u6548");
        const observedAt = timestamp(input.observedAt, "observedAt");
        const previous = applications.get(job.jobId);
        if (options.browser && next2 === "submitted" && !evidence?.applications) {
          const attempt = entries.find((entry) => entry.type === "attempt" && entry.id === options.receiptId && entry.jobId === job.jobId);
          if (!attempt || Date.parse(observedAt) < Date.parse(attempt.at) - 999 || entries.some((entry) => entry.type === "void_attempt" && entry.attemptId === attempt.id)) throw new Error("\u5DF2\u6295\u9012\u5FC5\u987B\u901A\u8FC7\u5BF9\u5E94\u9884\u68C0\u7684\u539F\u7AD9\u56DE\u6267\u6216\u539F\u7AD9\u540C\u6B65\u8BB0\u5F55");
          if (previous?.submittedAt) {
            duplicates++;
            continue;
          }
        }
        if (next2 === "unknown" && previous?.source === "user_reported" && previous.status !== "unknown") {
          if (observedAt <= (previous.needsVerificationAt ?? previous.observedAt)) {
            duplicates++;
            continue;
          }
          const application2 = { ...previous, needsVerificationAt: observedAt };
          applications.set(job.jobId, application2);
          events.push({ type: "application", application: application2, changed: false });
          continue;
        }
        if (previous?.source === "user_reported" && observedAt <= previous.observedAt) {
          duplicates++;
          continue;
        }
        const application = {
          ...job,
          title: job.title ?? previous?.title,
          company: job.company ?? previous?.company,
          resumeVersion: optionalText(input.resumeVersion, "resumeVersion") ?? previous?.resumeVersion,
          status: next2,
          source: "user_reported",
          observedAt,
          receiptReference: optionalText(input.receiptReference, "receiptReference") ?? previous?.receiptReference,
          needsVerificationAt: previous?.needsVerificationAt && observedAt < previous.needsVerificationAt ? previous.needsVerificationAt : void 0,
          submittedAt: previous?.submittedAt ?? (next2 === "submitted" ? observedAt : void 0)
        };
        applications.set(job.jobId, application);
        events.push({ type: "application", application, changed: previous?.status !== next2 });
      } else if (input.type === "reply") {
        const conversationId = text(input.conversationId, "conversationId");
        const messageId = text(input.messageId, "messageId");
        const key = JSON.stringify([conversationId, messageId]);
        const occurredAt = timestamp(input.occurredAt, "occurredAt");
        const company = optionalText(input.company, "company");
        const jobId = input.url === void 0 ? void 0 : jobOf(scope.platform, input).jobId;
        if (replies.has(key)) {
          duplicates++;
          continue;
        }
        replies.add(key);
        events.push({ type: "reply", conversationId, messageId, occurredAt, company, jobId });
      } else {
        throw new Error("\u52A8\u6001\u7C7B\u578B\u5FC5\u987B\u4E3A application \u6216 reply");
      }
    }
    const sync = status === void 0 ? void 0 : {
      status,
      checkedAt: evidence ? Object.values(evidence).map((page) => page.checkedAt).sort()[0] : (/* @__PURE__ */ new Date()).toISOString(),
      ...evidence ? { evidence } : {}
    };
    return {
      entry: events.length || sync ? { type: "update", events, sync } : void 0,
      result: { ...scope, recorded: events.length, duplicates, source: "user_reported", sync }
    };
  });
}
function feedbackWindow(entries, cursor) {
  const updates = [];
  for (let index2 = cursor; index2 < entries.length && updates.length < 11; index2++) {
    const entry = entries[index2];
    if (entry.type === "update") updates.push({ revision: index2 + 1, entry });
  }
  const page = updates.slice(0, 10);
  return {
    nextCursor: page[page.length - 1]?.revision ?? cursor,
    hasMore: updates.length > 10,
    events: page.flatMap(({ entry, revision }) => entry.events.flatMap((event, index2) => event.type === "application" && !event.changed ? [] : [{ ...event, revision, notificationId: `${revision}:${index2}` }]))
  };
}
function recordTrackedReceipt(fields) {
  const scope = scopeOf(fields);
  const job = jobOf(scope.platform, fields);
  const attemptId = text(fields.attemptId, "attemptId");
  const pageUrl = browserPage(fields.pageUrl, scope.platform);
  if (fields.kind !== "confirmation" && fields.kind !== "application_history") {
    throw new Error("\u4EC5\u63A5\u53D7\u660E\u786E\u7684\u63D0\u4EA4\u786E\u8BA4\u6216\u539F\u7AD9\u6295\u9012\u8BB0\u5F55");
  }
  const observedAt = recentObservation(fields.checkedAt, 60 * 60 * 1e3);
  const reference = text(fields.reference, "reference");
  const receiptReference = (0, import_node_crypto.createHash)("sha256").update(JSON.stringify([pageUrl, fields.kind, reference])).digest("hex");
  return importFeedback({
    ...scope,
    events: [{ type: "application", url: job.url, status: "submitted", observedAt, receiptReference }]
  }, { browser: true, receiptId: attemptId });
}
function checkTrackedFeedback(fields, browser = false) {
  const scope = scopeOf(fields);
  const consumer = optionalText(fields.consumer, "consumer", 80) ?? "workbuddy";
  const entries = loadLedger(ledgerPath(scope));
  const { sync, cursors, lastVerifiedAt, lastLoginAt } = project(entries);
  const cursor = cursors.get(consumer) ?? 0;
  const window = feedbackWindow(entries, cursor);
  const coverage = Object.keys(sync?.evidence ?? {});
  const review = browser && sync?.status === "ok" ? !sync.evidence ? "unverified" : Date.now() - Date.parse(sync.checkedAt) > freshnessMs ? "stale" : "verified" : sync?.status ?? "not_synced";
  const status = window.events.length ? "updates_available" : window.hasMore ? "more_available" : review === "ok" || review === "verified" ? browser && coverage.length === 1 ? "no_updates_in_covered_pages" : "no_updates" : review;
  return {
    ...scope,
    consumer,
    cursor,
    status,
    source: browser && sync?.evidence ? "browser_reported" : "user_reported",
    sync: browser && sync && (review === "unverified" || review === "stale") ? { ...sync, status: review } : sync ?? { status: "not_synced" },
    ...browser ? { review, coverage, lastVerifiedAt, lastLoginAt } : {},
    ...window
  };
}
function acknowledgeFeedback(fields) {
  const scope = scopeOf(fields);
  const consumer = optionalText(fields.consumer, "consumer", 80) ?? "workbuddy";
  const cursor = fields.cursor;
  const through = fields.through;
  if (typeof cursor !== "number" || typeof through !== "number" || !Number.isSafeInteger(cursor) || !Number.isSafeInteger(through) || cursor < 0 || through < cursor) {
    throw new Error("\u53CD\u9988\u6E38\u6807\u65E0\u6548");
  }
  return transact(scope, (entries) => {
    const current = project(entries).cursors.get(consumer) ?? 0;
    if (through <= current) return { result: { ...scope, consumer, cursor: current } };
    if (cursor !== current || through > feedbackWindow(entries, current).nextCursor || entries[through - 1]?.type !== "update") throw new Error("\u53CD\u9988\u6E38\u6807\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u8BFB\u53D6\u52A8\u6001");
    return { entry: { type: "ack", consumer, through }, result: { ...scope, consumer, cursor: through } };
  });
}

// src/core/expertProgress.ts
var FIXED_GUARANTEE_DAYS = 14;
var MIN_VERIFIED_APPLICATIONS = 10;
function dataDirectory() {
  return path4.resolve(process.env.MCP_JOBS_DATA_DIR || path4.join(os3.homedir(), ".mcp-jobs"));
}
var ALL_PLATFORMS = ["zhipin", "liepin", "51job", "zhaopin"];
function progressFilePath(accountId = "personal") {
  const safe = accountId.replace(/[^a-zA-Z0-9_-]/g, "_") || "personal";
  return path4.join(dataDirectory(), `expert-progress-${safe}.json`);
}
function readExistingStrict(accountId) {
  const file = progressFilePath(accountId);
  if (!fs4.existsSync(file)) return null;
  const raw = fs4.readFileSync(file, "utf8");
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || typeof parsed.startedAt !== "string") {
      throw new Error("invalid structure");
    }
    return parsed;
  } catch {
    const quarantine = `${file}.corrupt.${Date.now()}`;
    try {
      fs4.renameSync(file, quarantine);
    } catch {
    }
    throw new Error(`\u8FDB\u5EA6\u6587\u4EF6\u5DF2\u635F\u574F\uFF0C\u5DF2\u9694\u79BB\u81F3 ${quarantine}\uFF0C\u62D2\u7EDD\u9759\u9ED8\u91CD\u7F6E\u5468\u671F\uFF0C\u8BF7\u4EBA\u5DE5\u6838\u5BF9\u540E\u6062\u590D`);
  }
}
function atomicWriteJson(file, data2) {
  const dir = path4.dirname(file);
  fs4.mkdirSync(dir, { recursive: true, mode: 448 });
  const tmp = `${file}.tmp.${process.pid}.${Date.now()}`;
  fs4.writeFileSync(tmp, JSON.stringify(data2, null, 2), { mode: 384 });
  fs4.renameSync(tmp, file);
  try {
    fs4.chmodSync(file, 384);
  } catch {
  }
}
function validateStage1(input) {
  if (!input.targetCity?.trim() || !input.broadRole?.trim() || !input.primaryBranch?.trim()) {
    throw new Error("stage1Branches \u9700\u8981\u975E\u7A7A\u7684 targetCity\u3001broadRole \u548C primaryBranch");
  }
  if (!Array.isArray(input.branches) || input.branches.length < 3) {
    throw new Error("stage1Branches.branches \u81F3\u5C11\u9700\u8981\u62C6\u89E3 3 \u6761\u7EC6\u5206\u5C97\u4F4D\u5206\u652F");
  }
}
function validateStage2(input) {
  if (input.score !== void 0 && (typeof input.score !== "number" || !Number.isFinite(input.score) || input.score < 0 || input.score > 100)) {
    throw new Error("stage2Assessment.score \u5FC5\u987B\u5728 0\u2013100 \u4E4B\u95F4");
  }
  if (!Array.isArray(input.strengths) || input.strengths.length === 0 || !Array.isArray(input.risks) || input.risks.length === 0) {
    throw new Error("stage2Assessment \u9700\u8981\u975E\u7A7A\u7684 strengths \u548C risks");
  }
}
function validateStage3(input) {
  if (!input.baseSummary?.trim()) {
    throw new Error("stage3Resume.baseSummary \u4E0D\u80FD\u4E3A\u7A7A");
  }
  if (!Array.isArray(input.tailoredJobs) || input.tailoredJobs.length === 0) {
    throw new Error("stage3Resume.tailoredJobs \u81F3\u5C11\u5305\u542B 1 \u4E2A\u5B9A\u5411\u4F18\u5316\u5C97\u4F4D");
  }
}
function saveExpertProgress(input) {
  const accountId = (input.accountId ?? "personal").trim() || "personal";
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const existing = readExistingStrict(accountId);
  const record2 = existing ?? {
    schemaVersion: 2,
    startedAt: now,
    updatedAt: now,
    accountId,
    // 周期天数锁定为固定 14 天，禁止外部调用方任意修改
    guaranteeDays: FIXED_GUARANTEE_DAYS,
    interviewsRecorded: []
  };
  record2.guaranteeDays = FIXED_GUARANTEE_DAYS;
  if (typeof input.orderId === "string" && input.orderId.trim() && !record2.orderId) {
    record2.orderId = input.orderId.trim().slice(0, 128);
  }
  if (input.stage1Branches) {
    validateStage1(input.stage1Branches);
    record2.stage1Branches = { ...input.stage1Branches, updatedAt: now };
  }
  if (input.stage2Assessment) {
    validateStage2(input.stage2Assessment);
    record2.stage2Assessment = { ...input.stage2Assessment, updatedAt: now };
  }
  if (input.stage3Resume) {
    validateStage3(input.stage3Resume);
    const prevTailored = record2.stage3Resume?.tailoredJobs ?? [];
    const incomingTailored = input.stage3Resume.tailoredJobs.map((item) => ({
      ...item,
      updatedAt: item.updatedAt || now
    }));
    const mergedMap = /* @__PURE__ */ new Map();
    for (const item of [...prevTailored, ...incomingTailored]) {
      const key = item.url || `${item.company ?? ""}|${item.title}`;
      mergedMap.set(key, item);
    }
    record2.stage3Resume = {
      baseSummary: input.stage3Resume.baseSummary,
      keyChanges: input.stage3Resume.keyChanges ?? [],
      tailoredJobs: [...mergedMap.values()],
      updatedAt: now
    };
  }
  if (input.recordInterview) {
    if (!input.recordInterview.company?.trim() || !input.recordInterview.title?.trim()) {
      throw new Error("recordInterview \u9700\u8981 company \u548C title");
    }
    record2.interviewsRecorded.push({
      ...input.recordInterview,
      recordedAt: now
    });
  }
  record2.updatedAt = now;
  atomicWriteJson(progressFilePath(accountId), record2);
  return record2;
}
function clearExpertProgress(accountId = "personal") {
  const file = progressFilePath(accountId);
  if (!fs4.existsSync(file)) return false;
  fs4.rmSync(file, { force: true });
  return true;
}
function getExpertStatus(accountId = "personal") {
  const cleanAccount = accountId.trim() || "personal";
  const record2 = readExistingStrict(cleanAccount);
  const applicationsByPlatform = {};
  const unreadPlatforms = [];
  let totalPrepared = 0;
  let totalSubmitted = 0;
  let totalTracked = 0;
  for (const platform of ALL_PLATFORMS) {
    try {
      let offset = 0;
      let prepared = 0;
      let submitted = 0;
      let total = 0;
      while (offset !== null) {
        const page = listApplications({ platform, accountId: cleanAccount, offset });
        for (const application of page.applications) {
          if (application.status === "prepared") prepared++;
          if (application.submittedAt || application.status === "submitted" || application.status === "interview") submitted++;
        }
        total += page.applications.length;
        offset = page.nextOffset;
      }
      applicationsByPlatform[platform] = { prepared, submitted, total };
      totalPrepared += prepared;
      totalSubmitted += submitted;
      totalTracked += total;
    } catch {
      unreadPlatforms.push(platform);
    }
  }
  const completedStages = {
    stage1Branches: Boolean(record2?.stage1Branches),
    stage2Assessment: Boolean(record2?.stage2Assessment),
    stage3Resume: Boolean(record2?.stage3Resume)
  };
  const stagesCompletedCount = Object.values(completedStages).filter(Boolean).length;
  const startedAt = record2?.startedAt ?? null;
  const guaranteeDays = FIXED_GUARANTEE_DAYS;
  const elapsedDays = startedAt ? Math.max(0, Math.floor((Date.now() - Date.parse(startedAt)) / (24 * 3600 * 1e3))) : 0;
  const remainingDays = startedAt ? Math.max(0, guaranteeDays - elapsedDays) : guaranteeDays;
  const interviewsCount = record2?.interviewsRecorded?.length ?? 0;
  const missingRequirements = [];
  if (stagesCompletedCount < 3) missingRequirements.push(`\u9700\u5148\u5B8C\u6210\u5168\u90E8 3 \u4E2A\u4E13\u5BB6\u9636\u6BB5\uFF08\u5F53\u524D ${stagesCompletedCount}/3\uFF09`);
  if (unreadPlatforms.length) missingRequirements.push(`\u9700\u6838\u5BF9\u8BFB\u53D6\u5931\u8D25\u7684\u5E73\u53F0\u53F0\u8D26\uFF08${unreadPlatforms.join("\u3001")}\uFF09`);
  if (totalSubmitted < MIN_VERIFIED_APPLICATIONS) missingRequirements.push(`\u5DF2\u6838\u5B9E\u6295\u9012\u6570\u4E0D\u8DB3\uFF08\u5F53\u524D ${totalSubmitted}/${MIN_VERIFIED_APPLICATIONS}\uFF09`);
  if (interviewsCount > 0) missingRequirements.push(`\u5DF2\u8BB0\u5F55 ${interviewsCount} \u6761\u9762\u8BD5\u9080\u8BF7`);
  const eligibleForReview = missingRequirements.length === 0;
  const summaryCore = {
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    accountId: cleanAccount,
    orderId: record2?.orderId ?? null,
    stagesCompleted: `${stagesCompletedCount}/3`,
    primaryBranch: record2?.stage1Branches?.primaryBranch ?? null,
    tailoredJobsCount: record2?.stage3Resume?.tailoredJobs?.length ?? 0,
    totalTrackedApplications: totalTracked,
    unreadApplicationPlatforms: unreadPlatforms,
    totalSubmittedApplications: totalSubmitted,
    interviewsCount,
    eligibility: eligibleForReview ? "eligible_for_developer_review" : "not_eligible",
    missingRequirements,
    localPrivacyNote: "\u5168\u7A0B\u672C\u5730\u5B58\u50A8\uFF080600 \u6743\u9650\uFF09\uFF0C\u4F1A\u8BDD\u5185\u7531\u5F53\u524D\u6A21\u578B\u5904\u7406\uFF0C\u5F00\u53D1\u8005\u4E0D\u53E6\u5B58\u4E5F\u4E0D\u5411\u7B2C\u4E09\u65B9\u670D\u52A1\u5668\u4E0A\u62A5\u3002",
    servicePolicyNote: "\u672C\u8FDB\u5EA6\u8868\u4EC5\u4F9B\u672C\u5730\u590D\u76D8\u4E0E\u5F00\u53D1\u8005\u552E\u540E\u8F85\u52A9\u6838\u5BF9\uFF0C\u4E0D\u542B\u652F\u4ED8\u6216\u81EA\u52A8\u9000\u6B3E\u80FD\u529B\uFF1B\u552E\u540E\u670D\u52A1\u4E0E\u4FDD\u969C\u89C4\u5219\u7531\u5F00\u53D1\u8005\u6309\u5546\u5E97\u8BA2\u5355\u9875\u6761\u6B3E\u53D7\u7406\u3002"
  };
  const contentDigest = crypto2.createHash("sha256").update(JSON.stringify(summaryCore)).digest("hex").slice(0, 16);
  return {
    accountId: cleanAccount,
    initialized: Boolean(record2),
    startedAt,
    updatedAt: record2?.updatedAt ?? null,
    guaranteeDays,
    elapsedDays,
    remainingDays,
    completedStages,
    stagesCompletedCount,
    applications: {
      totalPrepared,
      totalSubmitted,
      totalTracked,
      unreadPlatforms,
      byPlatform: applicationsByPlatform
    },
    interviewsCount,
    interviews: record2?.interviewsRecorded ?? [],
    progress: record2,
    progressSummary: { ...summaryCore, contentDigest }
  };
}

// src/core/resumeVariants.ts
var fs5 = __toESM(require("node:fs"));
var os4 = __toESM(require("node:os"));
var path5 = __toESM(require("node:path"));
var MAX_VARIANTS = 20;
var MAX_VARIANT_BYTES = 120 * 1024;
function variantsFile() {
  const base = path5.resolve(process.env.MCP_JOBS_DATA_DIR || path5.join(os4.homedir(), ".mcp-jobs"));
  return path5.join(base, "resume-variants.json");
}
function readStore() {
  const file = variantsFile();
  if (!fs5.existsSync(file)) return { schemaVersion: 1, variants: {} };
  try {
    const parsed = JSON.parse(fs5.readFileSync(file, "utf8"));
    if (parsed && typeof parsed === "object" && parsed.variants && typeof parsed.variants === "object") {
      return parsed;
    }
  } catch {
  }
  return { schemaVersion: 1, variants: {} };
}
function writeStore(store) {
  const serialized = JSON.stringify(store, null, 2);
  if (Buffer.byteLength(serialized, "utf8") > MAX_VARIANT_BYTES * 5) {
    throw new Error("\u7B80\u5386\u7248\u672C\u5E93\u603B\u5927\u5C0F\u8D85\u51FA\u4E0A\u9650\uFF0C\u8BF7\u5220\u9664\u4E0D\u518D\u4F7F\u7528\u7684\u65E7\u7248\u672C");
  }
  const file = variantsFile();
  fs5.mkdirSync(path5.dirname(file), { recursive: true, mode: 448 });
  const tmp = `${file}.tmp.${process.pid}.${Date.now()}`;
  fs5.writeFileSync(tmp, serialized, { mode: 384 });
  fs5.renameSync(tmp, file);
  try {
    fs5.chmodSync(file, 384);
  } catch {
  }
}
function listResumeVariants() {
  return Object.values(readStore().variants).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}
function getResumeVariant(variantId) {
  const key = variantId.trim();
  if (!key) return null;
  return readStore().variants[key] ?? null;
}
function saveResumeVariant(input) {
  const variantId = input.variantId?.trim().replace(/[^a-zA-Z0-9_-]/g, "-");
  if (!variantId || !input.label?.trim() || !input.targetBranch?.trim() || !input.summary?.trim()) {
    throw new Error("resume-variant save \u9700\u8981 variantId\u3001label\u3001targetBranch \u548C summary");
  }
  if (input.resumeMarkdown && Buffer.byteLength(input.resumeMarkdown, "utf8") > MAX_VARIANT_BYTES) {
    throw new Error(`\u5355\u4EFD\u7B80\u5386\u6B63\u6587\u8D85\u8FC7\u4E0A\u9650\uFF08${MAX_VARIANT_BYTES} \u5B57\u8282\uFF09`);
  }
  const store = readStore();
  if (!store.variants[variantId] && Object.keys(store.variants).length >= MAX_VARIANTS) {
    throw new Error(`\u6700\u591A\u4FDD\u5B58 ${MAX_VARIANTS} \u5957\u7B80\u5386\u7248\u672C\uFF0C\u8BF7\u5148\u5220\u9664\u65E7\u7248\u672C`);
  }
  const saved = {
    variantId,
    label: input.label.trim(),
    targetBranch: input.targetBranch.trim(),
    targetKeywords: Array.isArray(input.targetKeywords) ? input.targetKeywords.map((k) => String(k).trim()).filter(Boolean) : [],
    summary: input.summary.trim(),
    highlightedExperiences: Array.isArray(input.highlightedExperiences) ? input.highlightedExperiences.map((h) => String(h).trim()).filter(Boolean) : [],
    ...input.resumeMarkdown ? { resumeMarkdown: input.resumeMarkdown } : {},
    ...input.filePath ? { filePath: input.filePath } : {},
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  store.variants[variantId] = saved;
  writeStore(store);
  return saved;
}
function matchResumeVariant(branchOrKeyword) {
  const q = branchOrKeyword.trim().toLowerCase();
  if (!q) return null;
  const all = listResumeVariants();
  return all.find(
    (v) => v.variantId.toLowerCase() === q || v.targetBranch.toLowerCase().includes(q) || q.includes(v.targetBranch.toLowerCase()) || v.targetKeywords.some((k) => k.toLowerCase().includes(q) || q.includes(k.toLowerCase()))
  ) ?? null;
}
function deleteResumeVariant(variantId) {
  const store = readStore();
  if (!store.variants[variantId]) return false;
  delete store.variants[variantId];
  writeStore(store);
  return true;
}
function clearResumeVariants() {
  const file = variantsFile();
  if (!fs5.existsSync(file)) return false;
  fs5.rmSync(file, { force: true });
  return true;
}

// src/core/resumeRenderer.ts
var import_node_child_process = require("node:child_process");
var fs6 = __toESM(require("node:fs"));
var os5 = __toESM(require("node:os"));
var path6 = __toESM(require("node:path"));
init_browser();
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function normalizeSkillGroups(skills) {
  const out = [];
  const plain = [];
  for (const entry of skills ?? []) {
    if (typeof entry === "string") {
      const t = entry.trim();
      if (t) plain.push(t);
    } else if (entry && typeof entry === "object" && Array.isArray(entry.items)) {
      const items = entry.items.map((x) => String(x).trim()).filter(Boolean);
      if (items.length) out.push({ category: String(entry.category || "\u6838\u5FC3\u6280\u80FD").trim(), items });
    }
  }
  if (plain.length) out.unshift({ category: "\u6838\u5FC3\u6280\u80FD", items: plain });
  return out;
}
function evaluateAtsReadiness(input, fullText) {
  const warnings = [];
  let score = 100;
  if (!input.candidate?.name?.trim() || !input.candidate?.targetTitle?.trim()) {
    warnings.push("\u7F3A\u5C11\u59D3\u540D\u6216\u76EE\u6807\u5C97\u4F4D\u6807\u9898");
    score -= 15;
  }
  if (!input.candidate?.phone?.trim() && !input.candidate?.email?.trim()) {
    warnings.push("\u672A\u63D0\u4F9B\u7535\u8BDD\u6216\u90AE\u7BB1\uFF08\u5EFA\u8BAE\u81F3\u5C11\u4FDD\u7559\u4E00\u9879\u8131\u654F/\u771F\u5B9E\u8054\u7CFB\u65B9\u5F0F\uFF09");
    score -= 10;
  }
  const allBullets = [
    ...(input.experiences ?? []).flatMap((e) => e.highlights ?? []),
    ...(input.projects ?? []).flatMap((p) => p.highlights ?? [])
  ];
  const quantifiedBulletCount = allBullets.filter((line) => /\d+(?:\.\d+)?\s*(?:%|％|万|亿|千|倍|天|小时|人|个|项|家|年|月|次|k|K|M)/.test(line)).length;
  if (allBullets.length > 0 && quantifiedBulletCount === 0) {
    warnings.push("\u7ECF\u5386\u8981\u70B9\u7F3A\u5C11\u91CF\u5316\u6570\u5B57\u6210\u679C\uFF08\u5EFA\u8BAE\u8865\u5145 %\u3001\u91D1\u989D\u3001\u6548\u7387\u63D0\u5347\u6216\u89C4\u6A21\u6570\u636E\uFF09");
    score -= 15;
  } else if (allBullets.length >= 4 && quantifiedBulletCount / allBullets.length < 0.35) {
    warnings.push(`\u91CF\u5316\u6210\u679C\u6BD4\u4F8B\u504F\u4F4E\uFF08${quantifiedBulletCount}/${allBullets.length}\uFF09\uFF0C\u5EFA\u8BAE\u8865\u5145\u66F4\u591A\u53EF\u6838\u9A8C\u6570\u5B57`);
    score -= 8;
  }
  const placeholders = fullText.match(/\[待补充[^\]]*\]|待补充/g) ?? [];
  if (placeholders.length > 0) {
    warnings.push(`\u5C1A\u6709 ${placeholders.length} \u5904\u300C\u5F85\u8865\u5145\u300D\u5360\u4F4D\u7B26\uFF0C\u5BFC\u51FA\u6295\u9012\u524D\u8BF7\u66FF\u6362\u4E3A\u771F\u5B9E\u6570\u636E`);
    score -= Math.min(15, placeholders.length * 3);
  }
  const targetKeywords = (input.targetKeywords ?? []).map((k) => k.trim()).filter(Boolean);
  const lower = fullText.toLowerCase();
  const matchedKeywords = targetKeywords.filter((k) => lower.includes(k.toLowerCase()));
  if (targetKeywords.length > 0 && matchedKeywords.length < Math.ceil(targetKeywords.length * 0.6)) {
    const missing = targetKeywords.filter((k) => !lower.includes(k.toLowerCase()));
    warnings.push(`\u76EE\u6807\u5C97\u4F4D\u5173\u952E\u8BCD\u547D\u4E2D\u7387\u504F\u4F4E\uFF08${matchedKeywords.length}/${targetKeywords.length}\uFF09\uFF0C\u7F3A\u5931\uFF1A${missing.slice(0, 6).join("\u3001")}`);
    score -= 12;
  }
  if (fullText.length < 220) {
    warnings.push("\u7B80\u5386\u603B\u5B57\u6570\u504F\u5C11\uFF0C\u4FE1\u606F\u5BC6\u5EA6\u4E0D\u8DB3");
    score -= 15;
  } else if (fullText.length > 3600) {
    warnings.push("\u7B80\u5386\u7BC7\u5E45\u504F\u957F\uFF08\u5EFA\u8BAE\u7CBE\u7B80\u81F3 1\u20132 \u9875 A4 \u4EE5\u4FDD\u8BC1 HR 6 \u79D2\u626B\u8BFB\u6548\u7387\uFF09");
    score -= 8;
  }
  score = Math.max(0, Math.min(100, score));
  return {
    score,
    passed: score >= 75 && placeholders.length === 0,
    singleColumnSemantic: true,
    keywordMatchCount: matchedKeywords.length,
    quantifiedBulletCount,
    totalBulletCount: allBullets.length,
    placeholderCount: placeholders.length,
    warnings
  };
}
function buildResumeMarkdown(input) {
  const c = input.candidate;
  const metaParts = [c.city, c.yearsOfExperience, c.phone, c.email, ...c.links ?? []].filter(Boolean);
  const skillGroups = normalizeSkillGroups(input.skills);
  const lines = [
    `# ${c.name} \u2014 ${c.targetTitle}`,
    "",
    metaParts.join(" | "),
    "",
    "## \u4E2A\u4EBA\u6838\u5FC3\u4EAE\u70B9",
    "",
    input.summary.trim(),
    ""
  ];
  if (skillGroups.length) {
    lines.push("## \u6838\u5FC3\u6280\u80FD", "");
    for (const g of skillGroups) {
      lines.push(`- **${g.category}**\uFF1A${g.items.join(" / ")}`);
    }
    lines.push("");
  }
  if (input.experiences?.length) {
    lines.push("## \u5DE5\u4F5C\u7ECF\u5386", "");
    for (const exp of input.experiences) {
      lines.push(`### ${exp.company} | ${exp.role} (${exp.period}${exp.location ? ` \xB7 ${exp.location}` : ""})`);
      for (const h of exp.highlights ?? []) lines.push(`- ${h}`);
      lines.push("");
    }
  }
  if (input.projects?.length) {
    lines.push("## \u6838\u5FC3\u9879\u76EE", "");
    for (const proj of input.projects) {
      lines.push(`### ${proj.name}${proj.role ? ` | ${proj.role}` : ""}${proj.period ? ` (${proj.period})` : ""}`);
      for (const h of proj.highlights ?? []) lines.push(`- ${h}`);
      lines.push("");
    }
  }
  if (input.education?.length) {
    lines.push("## \u6559\u80B2\u80CC\u666F", "");
    for (const edu of input.education) {
      lines.push(`- **${edu.school}**${edu.major ? ` \xB7 ${edu.major}` : ""}${edu.degree ? ` \xB7 ${edu.degree}` : ""}${edu.period ? `\uFF08${edu.period}\uFF09` : ""}`);
    }
    lines.push("");
  }
  if (input.certifications?.length) {
    lines.push("## \u8BC1\u4E66\u4E0E\u8BED\u8A00", "");
    lines.push(input.certifications.join(" \xB7 "), "");
  }
  return lines.join("\n");
}
function buildAtsResumeHtml(input, versionLabel) {
  const c = input.candidate;
  const metaParts = [c.city, c.yearsOfExperience, c.phone, c.email, ...c.links ?? []].filter(Boolean);
  const skillGroups = normalizeSkillGroups(input.skills);
  const skillsHtml = skillGroups.length ? `<section aria-label="\u6838\u5FC3\u6280\u80FD">
        <h2>\u6838\u5FC3\u6280\u80FD <span class="en">CORE SKILLS</span></h2>
        <ul class="skills-list">
          ${skillGroups.map((g) => `<li><strong>${esc(g.category)}\uFF1A</strong>${esc(g.items.join(" / "))}</li>`).join("\n")}
        </ul>
      </section>` : "";
  const expHtml = (input.experiences ?? []).length ? `<section aria-label="\u5DE5\u4F5C\u7ECF\u5386">
        <h2>\u5DE5\u4F5C\u7ECF\u5386 <span class="en">WORK EXPERIENCE</span></h2>
        ${input.experiences.map((exp) => `
        <article class="entry">
          <div class="entry-head">
            <h3>${esc(exp.company)} \xB7 ${esc(exp.role)}</h3>
            <span class="period">${esc(exp.period)}${exp.location ? ` \xB7 ${esc(exp.location)}` : ""}</span>
          </div>
          <ul>
            ${(exp.highlights ?? []).map((h) => `<li>${esc(h)}</li>`).join("\n")}
          </ul>
        </article>`).join("\n")}
      </section>` : "";
  const projHtml = (input.projects ?? []).length ? `<section aria-label="\u6838\u5FC3\u9879\u76EE">
        <h2>\u6838\u5FC3\u9879\u76EE <span class="en">KEY PROJECTS</span></h2>
        ${(input.projects ?? []).map((proj) => `
        <article class="entry">
          <div class="entry-head">
            <h3>${esc(proj.name)}${proj.role ? ` \xB7 ${esc(proj.role)}` : ""}</h3>
            ${proj.period ? `<span class="period">${esc(proj.period)}</span>` : ""}
          </div>
          <ul>
            ${(proj.highlights ?? []).map((h) => `<li>${esc(h)}</li>`).join("\n")}
          </ul>
        </article>`).join("\n")}
      </section>` : "";
  const eduHtml = (input.education ?? []).length ? `<section aria-label="\u6559\u80B2\u80CC\u666F">
        <h2>\u6559\u80B2\u80CC\u666F <span class="en">EDUCATION</span></h2>
        ${(input.education ?? []).map((edu) => `
        <div class="edu-row">
          <span><strong>${esc(edu.school)}</strong>${edu.major ? ` \xB7 ${esc(edu.major)}` : ""}${edu.degree ? ` \xB7 ${esc(edu.degree)}` : ""}</span>
          ${edu.period ? `<span class="period">${esc(edu.period)}</span>` : ""}
        </div>`).join("\n")}
      </section>` : "";
  const certHtml = (input.certifications ?? []).length ? `<section aria-label="\u8BC1\u4E66\u4E0E\u8BED\u8A00">
        <h2>\u8BC1\u4E66\u4E0E\u8BED\u8A00 <span class="en">CERTIFICATIONS</span></h2>
        <p class="plain">${esc((input.certifications ?? []).join(" \xB7 "))}</p>
      </section>` : "";
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(c.name)} - ${esc(c.targetTitle)} (${esc(versionLabel)})</title>
  <style>
    @page { size: A4; margin: 13mm 15mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 16px 48px;
      background: #f3f4f6;
      color: #111827;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", Roboto, sans-serif;
      font-size: 13.5px;
      line-height: 1.58;
      -webkit-font-smoothing: antialiased;
    }
    .toolbar {
      max-width: 820px;
      margin: 0 auto 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      font-size: 12.5px;
      color: #4b5563;
    }
    .toolbar strong { color: #111827; }
    .toolbar-actions { display: flex; gap: 8px; }
    .btn {
      padding: 6px 14px;
      border-radius: 7px;
      border: 1px solid #d1d5db;
      background: #111827;
      color: #ffffff;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
    }
    .btn:hover { background: #1f2937; }
    main.page {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      padding: 34px 40px 38px;
      border-radius: 6px;
      box-shadow: 0 2px 14px rgba(15, 23, 42, 0.06);
    }
    header {
      border-bottom: 1.5px solid #111827;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    h1 {
      margin: 0 0 4px;
      font-size: 23px;
      font-weight: 700;
      letter-spacing: -0.01em;
      color: #0f172a;
    }
    .target-title {
      font-size: 14.5px;
      font-weight: 600;
      color: #1d4ed8;
      margin-bottom: 6px;
    }
    .meta {
      font-size: 12.5px;
      color: #4b5563;
    }
    section {
      margin-bottom: 15px;
    }
    h2 {
      margin: 0 0 8px;
      padding-bottom: 4px;
      border-bottom: 1px solid #e5e7eb;
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      letter-spacing: 0.02em;
    }
    h2 .en {
      font-size: 10.5px;
      font-weight: 600;
      color: #6b7280;
      margin-left: 6px;
      letter-spacing: 0.06em;
    }
    .entry {
      margin-bottom: 11px;
      break-inside: avoid;
    }
    .entry-head, .edu-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 4px;
    }
    h3 {
      margin: 0;
      font-size: 13.5px;
      font-weight: 650;
      color: #111827;
    }
    .period {
      flex: none;
      font-size: 12px;
      color: #4b5563;
      font-variant-numeric: tabular-nums;
    }
    p.plain {
      margin: 0;
      color: #1f2937;
    }
    ul {
      margin: 0;
      padding-left: 18px;
    }
    li {
      margin-bottom: 3.5px;
      color: #1f2937;
    }
    .skills-list {
      list-style: none;
      padding-left: 0;
    }
    .skills-list li {
      margin-bottom: 3px;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none !important; }
      main.page {
        max-width: none;
        padding: 0;
        border-radius: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div><strong>ATS \u6807\u51C6\u5355\u680F\u7B80\u5386</strong> \xB7 \u7248\u672C\uFF1A${esc(versionLabel)}\uFF08\u53EF\u76F4\u63A5\u6253\u5370\u6216\u5BFC\u51FA\u6587\u672C\u53EF\u9009\u4E2D PDF\uFF09</div>
    <div class="toolbar-actions">
      <button class="btn" onclick="window.print()">\u5BFC\u51FA PDF / \u6253\u5370</button>
    </div>
  </div>
  <main class="page">
    <header>
      <h1>${esc(c.name)}</h1>
      <div class="target-title">${esc(c.targetTitle)}</div>
      <div class="meta">${esc(metaParts.join("  |  "))}</div>
    </header>
    <section aria-label="\u4E2A\u4EBA\u6838\u5FC3\u4EAE\u70B9">
      <h2>\u4E2A\u4EBA\u6838\u5FC3\u4EAE\u70B9 <span class="en">SUMMARY</span></h2>
      <p class="plain">${esc(input.summary.trim())}</p>
    </section>
    ${skillsHtml}
    ${expHtml}
    ${projHtml}
    ${eduHtml}
    ${certHtml}
  </main>
</body>
</html>
`;
}
function tryChromePrintPdf(htmlPath, pdfPath) {
  const bin = chromeBinary();
  if (!bin || !fs6.existsSync(bin)) {
    return { ok: false, reason: "\u672A\u68C0\u6D4B\u5230\u672C\u673A Chrome/Edge\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u6253\u5F00 HTML \u540E\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u5BFC\u51FA PDF / \u6253\u5370\u300D" };
  }
  try {
    const fileUrl = `file://${path6.resolve(htmlPath)}`;
    (0, import_node_child_process.execFileSync)(bin, [
      "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      `--print-to-pdf=${path6.resolve(pdfPath)}`,
      fileUrl
    ], { timeout: 15e3, stdio: "pipe" });
    if (fs6.existsSync(pdfPath) && fs6.statSync(pdfPath).size > 1e3) {
      return { ok: true };
    }
    return { ok: false, reason: "PDF \u6587\u4EF6\u672A\u751F\u6210\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u6253\u5F00 HTML \u70B9\u53F3\u4E0A\u89D2\u300C\u5BFC\u51FA PDF / \u6253\u5370\u300D" };
  } catch {
    return { ok: false, reason: "\u5F53\u524D\u73AF\u5883\u9650\u5236\u65E0\u5934\u6253\u5370\uFF0C\u5DF2\u751F\u6210 A4 \u6253\u5370\u7EA7 HTML\uFF0C\u6D4F\u89C8\u5668\u6253\u5F00\u5373\u53EF\u4E00\u952E\u5BFC\u51FA PDF" };
  }
}
function renderAndSaveResume(input) {
  if (!input?.candidate?.name?.trim() || !input?.candidate?.targetTitle?.trim() || !input?.summary?.trim()) {
    throw new Error("resume-render \u9700\u8981 candidate.name\u3001candidate.targetTitle \u548C summary");
  }
  const variantId = (input.variantId || "base").trim().replace(/[^a-zA-Z0-9_-]/g, "-") || "base";
  const targetBranch = (input.targetBranch || input.candidate.targetTitle).trim();
  const label = (input.label || `${targetBranch}\u7248`).trim();
  const defaultDir = path6.join(path6.resolve(process.env.MCP_JOBS_DATA_DIR || path6.join(os5.homedir(), ".mcp-jobs")), "resumes");
  const outDir = path6.resolve(input.outputDir || defaultDir);
  fs6.mkdirSync(outDir, { recursive: true, mode: 448 });
  const htmlPath = path6.join(outDir, `resume-${variantId}.html`);
  const mdPath = path6.join(outDir, `resume-${variantId}.md`);
  const pdfPath = path6.join(outDir, `resume-${variantId}.pdf`);
  const markdown = buildResumeMarkdown(input);
  const html3 = buildAtsResumeHtml(input, label);
  const atsReport = evaluateAtsReadiness(input, markdown);
  fs6.writeFileSync(htmlPath, html3, { encoding: "utf8", mode: 384 });
  fs6.writeFileSync(mdPath, markdown, { encoding: "utf8", mode: 384 });
  let pdfGenerated = false;
  let pdfNote = "\u672A\u8BF7\u6C42\u76F4\u63A5\u751F\u6210 PDF\uFF0C\u53EF\u5728\u6D4F\u89C8\u5668\u6253\u5F00 HTML \u540E\u70B9\u53F3\u4E0A\u89D2\u300C\u5BFC\u51FA PDF / \u6253\u5370\u300D\u4FDD\u5B58\u6807\u51C6 A4 PDF";
  if (input.exportPdf === true) {
    const printed = tryChromePrintPdf(htmlPath, pdfPath);
    pdfGenerated = printed.ok;
    pdfNote = printed.ok ? "\u5DF2\u751F\u6210 ATS \u6587\u672C\u53EF\u9009\u4E2D\u6807\u51C6 A4 PDF" : printed.reason ?? pdfNote;
  }
  const variant = saveResumeVariant({
    variantId,
    label,
    targetBranch,
    targetKeywords: input.targetKeywords ?? [],
    summary: input.summary,
    highlightedExperiences: (input.experiences ?? []).slice(0, 3).map((e) => `${e.company} \xB7 ${e.role} (${e.period})`),
    resumeMarkdown: markdown,
    filePath: htmlPath
  });
  return {
    status: "rendered",
    variantId: variant.variantId,
    label: variant.label,
    targetBranch: variant.targetBranch,
    htmlPath,
    mdPath,
    ...pdfGenerated ? { pdfPath } : {},
    pdfGenerated,
    pdfNote,
    atsReport,
    howToExportPdf: "\u5728\u6D4F\u89C8\u5668\u6216\u9884\u89C8\u9762\u677F\u6253\u5F00 htmlPath\uFF0C\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u5BFC\u51FA PDF / \u6253\u5370\u300D\uFF08\u6216\u6309 Cmd/Ctrl+P \u9009\u62E9\u300C\u53E6\u5B58\u4E3A PDF\u300D\uFF09\u5373\u53EF\u5BFC\u51FA\u6807\u51C6\u5355\u680F ATS \u53CB\u597D A4 PDF\u3002"
  };
}

// src/workbuddy.ts
init_browser();
init_helper();
init_cdp();

// src/core/login.ts
var import_fs = require("fs");
init_browser();
init_cdp();

// src/core/profileState.ts
var fs7 = __toESM(require("fs"));
var path7 = __toESM(require("path"));
init_browser();
init_cdp();

// src/platforms/harvest.ts
var FIELD_PLANS = {
  "51job": {
    title: ["jobName", "jobTitle", "title", "positionName"],
    company: ["fullCompanyName", "companyName", "relateCompName", "companyFullName", "compName"],
    salary: ["provideSalaryString", "salaryDc", "salary", "jobSalary", "salaryDesc"],
    address: ["jobAreaString", "jobArea", "area", "workLocationText", "cityName"],
    link: ["jobHref", "jobHrefUrl", "link", "detailUrl"],
    id: ["jobId", "number"]
  },
  liepin: {
    title: ["jobName", "title", "name"],
    company: ["compName", "companyName", "companyFullName", "compTitle"],
    salary: ["salary", "salaryDesc"],
    address: ["city", "dq", "workCity", "jobArea", "compLocation"],
    link: ["link", "jobHref", "url", "detailUrl"],
    id: ["jobId"]
  },
  zhipin: {
    title: ["jobName", "title", "positionName"],
    company: ["brandName", "companyName", "brandComName"],
    salary: ["salaryDesc", "salary"],
    address: ["cityDistrict", "areaDistrict", "cityName", "city", "businessDistrict"],
    link: ["link", "jobHref", "url"],
    id: ["encryptJobId", "jobId"]
  },
  zhaopin: {
    title: ["name", "jobName", "title", "positionName"],
    company: ["companyName", "company", "compName", "companyFullName"],
    salary: ["salary60", "salaryReal", "salary", "salaryDesc"],
    address: ["cityDistrict", "workCity", "city", "jobArea", "location"],
    link: ["positionURL", "positionUrl", "detailUrl", "link", "jobUrl", "url"],
    id: ["jobId", "number"]
  }
};
function pickText(item, names) {
  for (const name of names) {
    const value = item[name];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}
function pickCompany(item, names) {
  const direct = pickText(item, names);
  if (direct) return direct;
  for (const child of Object.values(item)) {
    if (child && typeof child === "object" && !Array.isArray(child)) {
      const value = pickText(child, names);
      if (value) return value;
    }
  }
  return "";
}
function harvestJobs(root3, platform, base) {
  const plan = FIELD_PLANS[platform];
  const jobs = [];
  const seen = /* @__PURE__ */ new Set();
  const visit = (value, depth, inheritedCompany = "") => {
    if (depth > 8 || !value) return;
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry, depth + 1, inheritedCompany);
      return;
    }
    if (typeof value !== "object") return;
    const item = value;
    const ownCompany = pickCompany(item, plan.company) || inheritedCompany;
    const title = pickText(item, plan.title);
    if (!title) {
      for (const child of Object.values(item)) visit(child, depth + 1, ownCompany);
      return;
    }
    let link = pickText(item, plan.link);
    if (link) {
      const resolved = officialJobLink(link, base);
      if (!resolved || jobPlatform(resolved) !== platform) link = "";
      else link = resolved.href;
    }
    if (!link && plan.id) {
      const id = pickText(item, plan.id);
      if (platform === "zhipin" && /^[A-Za-z0-9_-]+$/.test(id)) link = `https://www.zhipin.com/job_detail/${id}.html`;
      else if (platform === "51job" && /^\d{4,16}$/.test(id)) link = `https://jobs.51job.com/all/${id}.html`;
    }
    if (!link || seen.has(link)) return;
    seen.add(link);
    let address = pickText(item, plan.address) || void 0;
    if (platform === "zhipin" && !pickText(item, ["cityDistrict"])) {
      const composed = [item.cityName, item.areaDistrict, item.businessDistrict].filter((part) => typeof part === "string" && part.trim().length > 0).map((part) => part.trim()).join("\xB7");
      if (composed) address = composed;
    }
    jobs.push({
      title,
      jobDetail: link,
      company: ownCompany || void 0,
      salary: pickText(item, plan.salary) || void 0,
      address,
      ...item
    });
  };
  visit(root3, 0);
  return jobs;
}

// src/platforms/filters.ts
function parseSalaryK(text4) {
  const t = text4.replace(/\s/g, "");
  const unitK = /K|千/i.test(t);
  const unitW = /万/i.test(t);
  const num = (s) => {
    const n = parseFloat(s);
    if (Number.isNaN(n)) return NaN;
    if (unitW) return n * 10;
    if (unitK) return n;
    return n / 1e3;
  };
  const above = /以上|≥|大于/.test(t);
  const below = /以下|≤|小于/.test(t);
  const range = /([\d.]+)\s*[-~到]\s*([\d.]+)/.exec(t);
  if (range) {
    const min = num(range[1]);
    const max = num(range[2]);
    if (Number.isNaN(min) || Number.isNaN(max)) return null;
    return [Math.min(min, max), Math.max(min, max)];
  }
  const single = /([\d.]+)/.exec(t);
  if (single) {
    const v = num(single[1]);
    if (Number.isNaN(v)) return null;
    return above ? [v, Infinity] : below ? [0, v] : [v, v];
  }
  return null;
}
function parseWorkYears(text4) {
  if (!text4) return null;
  if (/不限|无经验|无需|应届以下/.test(text4)) return [0, 99];
  if (/应届|在校/.test(text4)) return [0, 0];
  const range = /(\d+)\s*[-~到]\s*(\d+)/.exec(text4);
  if (range) return [Number(range[1]), Number(range[2])];
  const above = /(\d+)\s*年以上|(\d+)\s*年及其以上/.exec(text4);
  if (above) return [Number(above[1] || above[2]), 99];
  const below = /(\d+)\s*年以[内下]/.exec(text4);
  if (below) return [0, Number(below[1])];
  const single = /(\d+)\s*年/.exec(text4);
  if (single) return [Number(single[1]), Number(single[1])];
  return null;
}
var EDU_RANK = {
  "\u521D\u4E2D\u53CA\u4EE5\u4E0B": 1,
  "\u9AD8\u4E2D": 2,
  "\u4E2D\u4E13/\u4E2D\u6280": 2,
  "\u4E2D\u4E13": 2,
  "\u4E2D\u6280": 2,
  "\u5927\u4E13": 3,
  "\u672C\u79D1": 4,
  "\u7855\u58EB": 5,
  "\u535A\u58EB": 6,
  "MBA/EMBA": 6
};
function jobSalaryRangeK(job) {
  const text4 = String(job.salary ?? job.salaryDesc ?? job.salary60 ?? job.salaryReal ?? job.provideSalaryString ?? "");
  return parseSalaryK(text4);
}
function jobWorkYears(job) {
  const text4 = String(job.workYearString ?? job.workingExp ?? job.requireWorkYears ?? job.workYear ?? job.jobExperience ?? "");
  return parseWorkYears(text4);
}
function jobEducationRank(job) {
  const text4 = String(job.education ?? job.degreeString ?? job.requireEduLevel ?? job.jobDegree ?? "");
  const hit = Object.keys(EDU_RANK).find((key) => text4.includes(key.split("/")[0]));
  return hit ? EDU_RANK[hit] : null;
}
function clientFilter(jobs, filters2) {
  const wantsSalary = filters2.salaryMinK !== void 0 || filters2.salaryMaxK !== void 0;
  return jobs.filter((job) => {
    if (wantsSalary) {
      const range = jobSalaryRangeK(job);
      if (range) {
        const min = filters2.salaryMinK ?? 0;
        const max = filters2.salaryMaxK ?? Infinity;
        if (range[1] < min || range[0] > max && range[0] !== Infinity) return false;
      }
    }
    if (filters2.workYear && filters2.workYear !== "\u4E0D\u9650" && filters2.workYear !== "\u7ECF\u9A8C\u4E0D\u9650") {
      const want = parseWorkYears(filters2.workYear);
      const have = jobWorkYears(job);
      if (want && have) {
        const overlaps = have[0] <= want[1] && want[0] <= have[1];
        if (!overlaps) return false;
      }
    }
    if (filters2.education && filters2.education !== "\u4E0D\u9650") {
      const wantRank = EDU_RANK[filters2.education];
      const jobRank = jobEducationRank(job);
      if (wantRank && jobRank !== null) {
        if (jobRank > wantRank) return false;
      }
    }
    return true;
  });
}
var ZHIPIN_JOB_TYPE = {
  "\u5168\u804C": "1901",
  "\u517C\u804C": "1903"
};
var ZHIPIN_SALARY = {
  "3K\u4EE5\u4E0B": "402",
  "3-5K": "403",
  "5-10K": "404",
  "10-20K": "405",
  "20-50K": "406",
  "50K\u4EE5\u4E0A": "407"
};
var ZHIPIN_EXPERIENCE = {
  "\u7ECF\u9A8C\u4E0D\u9650": "101",
  "\u4E0D\u9650": "101",
  "\u5E94\u5C4A\u751F": "102",
  "1\u5E74\u4EE5\u5185": "103",
  "1\u5E74\u4EE5\u4E0B": "103",
  "1-3\u5E74": "104",
  "3-5\u5E74": "105",
  "5-10\u5E74": "106",
  "10\u5E74\u4EE5\u4E0A": "107",
  "\u5728\u6821\u751F": "108",
  "\u5728\u6821/\u5E94\u5C4A": "108"
};
var ZHIPIN_DEGREE = {
  "\u5927\u4E13": "202",
  "\u672C\u79D1": "203",
  "\u7855\u58EB": "204",
  "\u535A\u58EB": "205",
  "\u9AD8\u4E2D": "206",
  "\u4E2D\u4E13/\u4E2D\u6280": "208",
  "\u4E2D\u4E13": "208",
  "\u4E2D\u6280": "208",
  "\u521D\u4E2D\u53CA\u4EE5\u4E0B": "209"
};
var ZHIPIN_SCALE = {
  "0-20\u4EBA": "301",
  "20-99\u4EBA": "302",
  "100-499\u4EBA": "303",
  "500-999\u4EBA": "304",
  "1000-9999\u4EBA": "305",
  "10000\u4EBA\u4EE5\u4E0A": "306"
};
var ZHIPIN_STAGE = {
  "\u672A\u878D\u8D44": "801",
  "\u5929\u4F7F\u8F6E": "802",
  "A\u8F6E": "803",
  "B\u8F6E": "804",
  "C\u8F6E": "805",
  "D\u8F6E\u53CA\u4EE5\u4E0A": "806",
  "\u5DF2\u4E0A\u5E02": "807",
  "\u4E0D\u9700\u8981\u878D\u8D44": "808"
};
var ZHIPIN_INDUSTRY = {
  "\u7535\u5B50\u5546\u52A1": "100001",
  "\u6E38\u620F": "100002",
  "\u793E\u4EA4\u7F51\u7EDC\u4E0E\u5A92\u4F53": "100003",
  "\u5E7F\u544A\u8425\u9500": "100004",
  "\u5927\u6570\u636E": "100005",
  "\u533B\u7597\u5065\u5EB7": "100006",
  "\u751F\u6D3B\u670D\u52A1(O2O)": "100007",
  "\u751F\u6D3B\u670D\u52A1": "100007",
  "\u5728\u7EBF\u6559\u80B2": "100012",
  "\u4F01\u4E1A\u670D\u52A1": "100015",
  "\u4FE1\u606F\u5B89\u5168": "100016",
  "\u65B0\u96F6\u552E": "100017",
  "\u4E92\u8054\u7F51": "100020",
  "\u8BA1\u7B97\u673A\u8F6F\u4EF6": "100021",
  "\u8BA1\u7B97\u673A\u670D\u52A1": "100023",
  "\u4EBA\u5DE5\u667A\u80FD": "100028",
  "AI": "100028",
  "\u4E91\u8BA1\u7B97": "100029",
  "\u7269\u8054\u7F51": "100030"
};
var ZHIPIN_INTERNET_AI_INDUSTRIES = "100020,100001,100021,100007,100015,100006,100002,100003,100028,100029,100012,100023,100005,100004,100030,100017,100016";
var ZHIPIN_BEIJING_AREAS = {
  "\u4E1C\u57CE": "110101",
  "\u4E1C\u57CE\u533A": "110101",
  "\u897F\u57CE": "110102",
  "\u897F\u57CE\u533A": "110102",
  "\u671D\u9633": "110105",
  "\u671D\u9633\u533A": "110105",
  "\u4E30\u53F0": "110106",
  "\u4E30\u53F0\u533A": "110106",
  "\u77F3\u666F\u5C71": "110107",
  "\u77F3\u666F\u5C71\u533A": "110107",
  "\u6D77\u6DC0": "110108",
  "\u6D77\u6DC0\u533A": "110108",
  "\u95E8\u5934\u6C9F": "110109",
  "\u95E8\u5934\u6C9F\u533A": "110109",
  "\u623F\u5C71": "110111",
  "\u623F\u5C71\u533A": "110111",
  "\u901A\u5DDE": "110112",
  "\u901A\u5DDE\u533A": "110112",
  "\u987A\u4E49": "110113",
  "\u987A\u4E49\u533A": "110113",
  "\u660C\u5E73": "110114",
  "\u660C\u5E73\u533A": "110114",
  "\u5927\u5174": "110115",
  "\u5927\u5174\u533A": "110115",
  "\u6000\u67D4": "110116",
  "\u6000\u67D4\u533A": "110116",
  "\u5E73\u8C37": "110117",
  "\u5E73\u8C37\u533A": "110117",
  "\u5BC6\u4E91": "110118",
  "\u5BC6\u4E91\u533A": "110118",
  "\u5EF6\u5E86": "110119",
  "\u5EF6\u5E86\u533A": "110119"
};
var REVERSE_ZHIPIN_LABELS = {
  jobType: { "1901": "\u5168\u804C", "1903": "\u517C\u804C" },
  salary: { "402": "3K\u4EE5\u4E0B", "403": "3-5K", "404": "5-10K", "405": "10-20K", "406": "20-50K", "407": "50K\u4EE5\u4E0A" },
  experience: { "101": "\u7ECF\u9A8C\u4E0D\u9650", "102": "\u5E94\u5C4A\u751F", "103": "1\u5E74\u4EE5\u5185", "104": "1-3\u5E74", "105": "3-5\u5E74", "106": "5-10\u5E74", "107": "10\u5E74\u4EE5\u4E0A", "108": "\u5728\u6821\u751F" },
  degree: { "202": "\u5927\u4E13", "203": "\u672C\u79D1", "204": "\u7855\u58EB", "205": "\u535A\u58EB", "206": "\u9AD8\u4E2D", "208": "\u4E2D\u4E13/\u4E2D\u6280", "209": "\u521D\u4E2D\u53CA\u4EE5\u4E0B" },
  scale: { "301": "0-20\u4EBA", "302": "20-99\u4EBA", "303": "100-499\u4EBA", "304": "500-999\u4EBA", "305": "1000-9999\u4EBA", "306": "10000\u4EBA\u4EE5\u4E0A" },
  stage: { "801": "\u672A\u878D\u8D44", "802": "\u5929\u4F7F\u8F6E", "803": "A\u8F6E", "804": "B\u8F6E", "805": "C\u8F6E", "806": "D\u8F6E\u53CA\u4EE5\u4E0A", "807": "\u5DF2\u4E0A\u5E02", "808": "\u4E0D\u9700\u8981\u878D\u8D44" },
  industry: Object.fromEntries(Object.entries(ZHIPIN_INDUSTRY).filter(([k]) => k !== "AI" && k !== "\u751F\u6D3B\u670D\u52A1").map(([k, v]) => [v, k])),
  multiBusinessDistrict: Object.fromEntries(Object.entries(ZHIPIN_BEIJING_AREAS).filter(([k]) => !k.endsWith("\u533A")).map(([k, v]) => [v, k]))
};
function mapSingleCode(value, table, codePattern) {
  const clean = value?.trim();
  if (!clean || clean === "0" || clean === "\u4E0D\u9650") return void 0;
  if (table[clean]) return table[clean];
  const lower = clean.toLowerCase();
  const hit = Object.entries(table).find(([k]) => k.toLowerCase() === lower);
  if (hit) return hit[1];
  if (codePattern.test(clean)) return clean;
  return void 0;
}
function mapMultiCodes(value, table, codePattern, presets) {
  const clean = value?.trim();
  if (!clean || clean === "0" || clean === "\u4E0D\u9650") return void 0;
  const codes = [];
  for (const rawToken of clean.split(/[,，、|]+/)) {
    const token = rawToken.trim();
    if (!token || token === "0" || token === "\u4E0D\u9650") continue;
    if (presets) {
      const presetHit = Object.entries(presets).find(([k]) => k.toLowerCase() === token.toLowerCase());
      if (presetHit) {
        for (const c of presetHit[1].split(",")) if (!codes.includes(c)) codes.push(c);
        continue;
      }
    }
    const mapped = mapSingleCode(token, table, codePattern);
    if (mapped && !codes.includes(mapped)) codes.push(mapped);
  }
  return codes.length ? codes.join(",") : void 0;
}
function mapZhipinSalary(value) {
  const direct = mapSingleCode(value, ZHIPIN_SALARY, /^40[2-7]$/);
  if (direct) return direct;
  if (!value) return void 0;
  const range = parseSalaryK(value);
  if (!range) return void 0;
  const [minK, maxK] = range;
  if (maxK <= 3) return "402";
  if (minK >= 3 && maxK <= 5) return "403";
  if (minK >= 5 && maxK <= 10) return "404";
  if (minK >= 10 && maxK <= 20) return "405";
  if (minK >= 20 && maxK <= 50) return "406";
  if (minK >= 50) return "407";
  return void 0;
}
var LIEPIN_SALARY_CODE = {
  "10\u4E07\u4EE5\u4E0B": "1",
  "10-15\u4E07": "2",
  "16-20\u4E07": "3",
  "21-30\u4E07": "4",
  "31-50\u4E07": "5",
  "51-100\u4E07": "6",
  "100\u4E07\u4EE5\u4E0A": "7"
};
var LIEPIN_WORK_YEAR_CODE = {
  "\u5E94\u5C4A\u751F": "1",
  "\u5B9E\u4E60\u751F": "2",
  "1\u5E74\u4EE5\u4E0B": "0$1",
  "1-3\u5E74": "1$3",
  "3-5\u5E74": "3$5",
  "5-10\u5E74": "5$10",
  "10\u5E74\u4EE5\u4E0A": "10$999"
};
function zhipinNativeFilters(filters2) {
  const out = {};
  const jobType = mapSingleCode(filters2.jobType, ZHIPIN_JOB_TYPE, /^190[13]$/);
  if (jobType) out.jobType = jobType;
  const salary = mapZhipinSalary(filters2.salary);
  if (salary) out.salary = salary;
  const exp = mapSingleCode(filters2.experience ?? filters2.workYear, ZHIPIN_EXPERIENCE, /^10[1-8]$/);
  if (exp && exp !== "101") out.experience = exp;
  const degree = mapSingleCode(filters2.degree ?? filters2.education, ZHIPIN_DEGREE, /^20[2-9]$/);
  if (degree) out.degree = degree;
  const scale = mapMultiCodes(filters2.scale, ZHIPIN_SCALE, /^30[1-6]$/);
  if (scale) out.scale = scale;
  const stage = mapMultiCodes(filters2.stage, ZHIPIN_STAGE, /^80[1-8]$/);
  if (stage) out.stage = stage;
  const industry = mapMultiCodes(filters2.industry, ZHIPIN_INDUSTRY, /^1000\d{2}$/, {
    "\u4E92\u8054\u7F51/AI": ZHIPIN_INTERNET_AI_INDUSTRIES,
    "\u4E92\u8054\u7F51AI": ZHIPIN_INTERNET_AI_INDUSTRIES,
    "\u4E92\u8054\u7F51\u4E0EAI": ZHIPIN_INTERNET_AI_INDUSTRIES
  });
  if (industry) out.industry = industry;
  const area = mapMultiCodes(filters2.multiBusinessDistrict ?? filters2.area, ZHIPIN_BEIJING_AREAS, /^\d{6}$/);
  if (area) out.multiBusinessDistrict = area;
  return out;
}
function describeZhipinFilters(native) {
  const out = {};
  for (const [key, value] of Object.entries(native)) {
    const labels = REVERSE_ZHIPIN_LABELS[key];
    out[key] = labels ? value.split(",").map((code) => labels[code] ?? code).join("/") : value;
  }
  return out;
}
function liepinNativeFilters(filters2) {
  const out = {};
  if (filters2.salary && LIEPIN_SALARY_CODE[filters2.salary]) out.salaryCode = LIEPIN_SALARY_CODE[filters2.salary];
  const wy = filters2.workYear ?? filters2.experience;
  if (wy && LIEPIN_WORK_YEAR_CODE[wy]) out.workYearCode = LIEPIN_WORK_YEAR_CODE[wy];
  return out;
}
function normalizeFilters(raw) {
  const out = {};
  if (raw.salary) {
    const salaryText = REVERSE_ZHIPIN_LABELS.salary[raw.salary.trim()] ?? raw.salary;
    const range = parseSalaryK(salaryText);
    if (range) {
      out.salaryMinK = range[0];
      out.salaryMaxK = range[1];
    }
  }
  const wy = raw.workYear ?? raw.experience;
  if (wy) out.workYear = REVERSE_ZHIPIN_LABELS.experience[wy.trim()] ?? wy;
  const edu = raw.education ?? raw.degree;
  if (edu) out.education = REVERSE_ZHIPIN_LABELS.degree[edu.trim()] ?? edu;
  if (raw.jobType) out.jobType = REVERSE_ZHIPIN_LABELS.jobType[raw.jobType.trim()] ?? raw.jobType;
  if (raw.industry) out.industry = raw.industry;
  if (raw.scale) out.scale = raw.scale;
  if (raw.stage) out.stage = raw.stage;
  if (raw.area ?? raw.multiBusinessDistrict) out.area = raw.area ?? raw.multiBusinessDistrict;
  return out;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/options.js
var defaultOpts = {
  xml: false,
  decodeEntities: true
};
var options_default = defaultOpts;
var xmlModeDefault = {
  _useHtmlParser2: true,
  xmlMode: true
};
function flatten(options) {
  return (options === null || options === void 0 ? void 0 : options.xml) ? typeof options.xml === "boolean" ? xmlModeDefault : { ...xmlModeDefault, ...options.xml } : options !== null && options !== void 0 ? options : void 0;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/static.js
var static_exports = {};
__export(static_exports, {
  contains: () => contains,
  html: () => html,
  merge: () => merge,
  parseHTML: () => parseHTML,
  root: () => root,
  text: () => text2,
  xml: () => xml
});

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/index.js
var esm_exports2 = {};
__export(esm_exports2, {
  DocumentPosition: () => DocumentPosition,
  append: () => append,
  appendChild: () => appendChild,
  compareDocumentPosition: () => compareDocumentPosition,
  existsOne: () => existsOne,
  filter: () => filter,
  find: () => find,
  findAll: () => findAll,
  findOne: () => findOne,
  findOneChild: () => findOneChild,
  getAttributeValue: () => getAttributeValue,
  getChildren: () => getChildren,
  getElementById: () => getElementById,
  getElements: () => getElements,
  getElementsByClassName: () => getElementsByClassName,
  getElementsByTagName: () => getElementsByTagName,
  getElementsByTagType: () => getElementsByTagType,
  getFeed: () => getFeed,
  getInnerHTML: () => getInnerHTML,
  getName: () => getName,
  getOuterHTML: () => getOuterHTML,
  getParent: () => getParent,
  getSiblings: () => getSiblings,
  getText: () => getText,
  hasAttrib: () => hasAttrib,
  hasChildren: () => hasChildren,
  innerText: () => innerText,
  isCDATA: () => isCDATA,
  isComment: () => isComment,
  isDocument: () => isDocument,
  isTag: () => isTag2,
  isText: () => isText,
  nextElementSibling: () => nextElementSibling,
  prepend: () => prepend,
  prependChild: () => prependChild,
  prevElementSibling: () => prevElementSibling,
  removeElement: () => removeElement,
  removeSubsets: () => removeSubsets,
  replaceElement: () => replaceElement,
  testElement: () => testElement,
  textContent: () => textContent,
  uniqueSort: () => uniqueSort
});

// node_modules/.pnpm/domelementtype@2.3.0/node_modules/domelementtype/lib/esm/index.js
var ElementType;
(function(ElementType2) {
  ElementType2["Root"] = "root";
  ElementType2["Text"] = "text";
  ElementType2["Directive"] = "directive";
  ElementType2["Comment"] = "comment";
  ElementType2["Script"] = "script";
  ElementType2["Style"] = "style";
  ElementType2["Tag"] = "tag";
  ElementType2["CDATA"] = "cdata";
  ElementType2["Doctype"] = "doctype";
})(ElementType || (ElementType = {}));
function isTag(elem) {
  return elem.type === ElementType.Tag || elem.type === ElementType.Script || elem.type === ElementType.Style;
}
var Root = ElementType.Root;
var Text = ElementType.Text;
var Directive = ElementType.Directive;
var Comment = ElementType.Comment;
var Script = ElementType.Script;
var Style = ElementType.Style;
var Tag = ElementType.Tag;
var CDATA = ElementType.CDATA;
var Doctype = ElementType.Doctype;

// node_modules/.pnpm/domhandler@5.0.3/node_modules/domhandler/lib/esm/node.js
var Node = class {
  constructor() {
    this.parent = null;
    this.prev = null;
    this.next = null;
    this.startIndex = null;
    this.endIndex = null;
  }
  // Read-write aliases for properties
  /**
   * Same as {@link parent}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get parentNode() {
    return this.parent;
  }
  set parentNode(parent2) {
    this.parent = parent2;
  }
  /**
   * Same as {@link prev}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get previousSibling() {
    return this.prev;
  }
  set previousSibling(prev2) {
    this.prev = prev2;
  }
  /**
   * Same as {@link next}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nextSibling() {
    return this.next;
  }
  set nextSibling(next2) {
    this.next = next2;
  }
  /**
   * Clone this node, and optionally its children.
   *
   * @param recursive Clone child nodes as well.
   * @returns A clone of the node.
   */
  cloneNode(recursive = false) {
    return cloneNode(this, recursive);
  }
};
var DataNode = class extends Node {
  /**
   * @param data The content of the data node
   */
  constructor(data2) {
    super();
    this.data = data2;
  }
  /**
   * Same as {@link data}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get nodeValue() {
    return this.data;
  }
  set nodeValue(data2) {
    this.data = data2;
  }
};
var Text2 = class extends DataNode {
  constructor() {
    super(...arguments);
    this.type = ElementType.Text;
  }
  get nodeType() {
    return 3;
  }
};
var Comment2 = class extends DataNode {
  constructor() {
    super(...arguments);
    this.type = ElementType.Comment;
  }
  get nodeType() {
    return 8;
  }
};
var ProcessingInstruction = class extends DataNode {
  constructor(name, data2) {
    super(data2);
    this.name = name;
    this.type = ElementType.Directive;
  }
  get nodeType() {
    return 1;
  }
};
var NodeWithChildren = class extends Node {
  /**
   * @param children Children of the node. Only certain node types can have children.
   */
  constructor(children2) {
    super();
    this.children = children2;
  }
  // Aliases
  /** First child of the node. */
  get firstChild() {
    var _a2;
    return (_a2 = this.children[0]) !== null && _a2 !== void 0 ? _a2 : null;
  }
  /** Last child of the node. */
  get lastChild() {
    return this.children.length > 0 ? this.children[this.children.length - 1] : null;
  }
  /**
   * Same as {@link children}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get childNodes() {
    return this.children;
  }
  set childNodes(children2) {
    this.children = children2;
  }
};
var CDATA2 = class extends NodeWithChildren {
  constructor() {
    super(...arguments);
    this.type = ElementType.CDATA;
  }
  get nodeType() {
    return 4;
  }
};
var Document = class extends NodeWithChildren {
  constructor() {
    super(...arguments);
    this.type = ElementType.Root;
  }
  get nodeType() {
    return 9;
  }
};
var Element = class extends NodeWithChildren {
  /**
   * @param name Name of the tag, eg. `div`, `span`.
   * @param attribs Object mapping attribute names to attribute values.
   * @param children Children of the node.
   */
  constructor(name, attribs, children2 = [], type = name === "script" ? ElementType.Script : name === "style" ? ElementType.Style : ElementType.Tag) {
    super(children2);
    this.name = name;
    this.attribs = attribs;
    this.type = type;
  }
  get nodeType() {
    return 1;
  }
  // DOM Level 1 aliases
  /**
   * Same as {@link name}.
   * [DOM spec](https://dom.spec.whatwg.org)-compatible alias.
   */
  get tagName() {
    return this.name;
  }
  set tagName(name) {
    this.name = name;
  }
  get attributes() {
    return Object.keys(this.attribs).map((name) => {
      var _a2, _b;
      return {
        name,
        value: this.attribs[name],
        namespace: (_a2 = this["x-attribsNamespace"]) === null || _a2 === void 0 ? void 0 : _a2[name],
        prefix: (_b = this["x-attribsPrefix"]) === null || _b === void 0 ? void 0 : _b[name]
      };
    });
  }
};
function isTag2(node) {
  return isTag(node);
}
function isCDATA(node) {
  return node.type === ElementType.CDATA;
}
function isText(node) {
  return node.type === ElementType.Text;
}
function isComment(node) {
  return node.type === ElementType.Comment;
}
function isDirective(node) {
  return node.type === ElementType.Directive;
}
function isDocument(node) {
  return node.type === ElementType.Root;
}
function hasChildren(node) {
  return Object.prototype.hasOwnProperty.call(node, "children");
}
function cloneNode(node, recursive = false) {
  let result;
  if (isText(node)) {
    result = new Text2(node.data);
  } else if (isComment(node)) {
    result = new Comment2(node.data);
  } else if (isTag2(node)) {
    const children2 = recursive ? cloneChildren(node.children) : [];
    const clone2 = new Element(node.name, { ...node.attribs }, children2);
    children2.forEach((child) => child.parent = clone2);
    if (node.namespace != null) {
      clone2.namespace = node.namespace;
    }
    if (node["x-attribsNamespace"]) {
      clone2["x-attribsNamespace"] = { ...node["x-attribsNamespace"] };
    }
    if (node["x-attribsPrefix"]) {
      clone2["x-attribsPrefix"] = { ...node["x-attribsPrefix"] };
    }
    result = clone2;
  } else if (isCDATA(node)) {
    const children2 = recursive ? cloneChildren(node.children) : [];
    const clone2 = new CDATA2(children2);
    children2.forEach((child) => child.parent = clone2);
    result = clone2;
  } else if (isDocument(node)) {
    const children2 = recursive ? cloneChildren(node.children) : [];
    const clone2 = new Document(children2);
    children2.forEach((child) => child.parent = clone2);
    if (node["x-mode"]) {
      clone2["x-mode"] = node["x-mode"];
    }
    result = clone2;
  } else if (isDirective(node)) {
    const instruction = new ProcessingInstruction(node.name, node.data);
    if (node["x-name"] != null) {
      instruction["x-name"] = node["x-name"];
      instruction["x-publicId"] = node["x-publicId"];
      instruction["x-systemId"] = node["x-systemId"];
    }
    result = instruction;
  } else {
    throw new Error(`Not implemented yet: ${node.type}`);
  }
  result.startIndex = node.startIndex;
  result.endIndex = node.endIndex;
  if (node.sourceCodeLocation != null) {
    result.sourceCodeLocation = node.sourceCodeLocation;
  }
  return result;
}
function cloneChildren(childs) {
  const children2 = childs.map((child) => cloneNode(child, true));
  for (let i = 1; i < children2.length; i++) {
    children2[i].prev = children2[i - 1];
    children2[i - 1].next = children2[i];
  }
  return children2;
}

// node_modules/.pnpm/domhandler@5.0.3/node_modules/domhandler/lib/esm/index.js
var defaultOpts2 = {
  withStartIndices: false,
  withEndIndices: false,
  xmlMode: false
};
var DomHandler = class {
  /**
   * @param callback Called once parsing has completed.
   * @param options Settings for the handler.
   * @param elementCB Callback whenever a tag is closed.
   */
  constructor(callback, options, elementCB) {
    this.dom = [];
    this.root = new Document(this.dom);
    this.done = false;
    this.tagStack = [this.root];
    this.lastNode = null;
    this.parser = null;
    if (typeof options === "function") {
      elementCB = options;
      options = defaultOpts2;
    }
    if (typeof callback === "object") {
      options = callback;
      callback = void 0;
    }
    this.callback = callback !== null && callback !== void 0 ? callback : null;
    this.options = options !== null && options !== void 0 ? options : defaultOpts2;
    this.elementCB = elementCB !== null && elementCB !== void 0 ? elementCB : null;
  }
  onparserinit(parser) {
    this.parser = parser;
  }
  // Resets the handler back to starting state
  onreset() {
    this.dom = [];
    this.root = new Document(this.dom);
    this.done = false;
    this.tagStack = [this.root];
    this.lastNode = null;
    this.parser = null;
  }
  // Signals the handler that parsing is done
  onend() {
    if (this.done)
      return;
    this.done = true;
    this.parser = null;
    this.handleCallback(null);
  }
  onerror(error) {
    this.handleCallback(error);
  }
  onclosetag() {
    this.lastNode = null;
    const elem = this.tagStack.pop();
    if (this.options.withEndIndices) {
      elem.endIndex = this.parser.endIndex;
    }
    if (this.elementCB)
      this.elementCB(elem);
  }
  onopentag(name, attribs) {
    const type = this.options.xmlMode ? ElementType.Tag : void 0;
    const element = new Element(name, attribs, void 0, type);
    this.addNode(element);
    this.tagStack.push(element);
  }
  ontext(data2) {
    const { lastNode } = this;
    if (lastNode && lastNode.type === ElementType.Text) {
      lastNode.data += data2;
      if (this.options.withEndIndices) {
        lastNode.endIndex = this.parser.endIndex;
      }
    } else {
      const node = new Text2(data2);
      this.addNode(node);
      this.lastNode = node;
    }
  }
  oncomment(data2) {
    if (this.lastNode && this.lastNode.type === ElementType.Comment) {
      this.lastNode.data += data2;
      return;
    }
    const node = new Comment2(data2);
    this.addNode(node);
    this.lastNode = node;
  }
  oncommentend() {
    this.lastNode = null;
  }
  oncdatastart() {
    const text4 = new Text2("");
    const node = new CDATA2([text4]);
    this.addNode(node);
    text4.parent = node;
    this.lastNode = text4;
  }
  oncdataend() {
    this.lastNode = null;
  }
  onprocessinginstruction(name, data2) {
    const node = new ProcessingInstruction(name, data2);
    this.addNode(node);
  }
  handleCallback(error) {
    if (typeof this.callback === "function") {
      this.callback(error, this.dom);
    } else if (error) {
      throw error;
    }
  }
  addNode(node) {
    const parent2 = this.tagStack[this.tagStack.length - 1];
    const previousSibling = parent2.children[parent2.children.length - 1];
    if (this.options.withStartIndices) {
      node.startIndex = this.parser.startIndex;
    }
    if (this.options.withEndIndices) {
      node.endIndex = this.parser.endIndex;
    }
    parent2.children.push(node);
    if (previousSibling) {
      node.prev = previousSibling;
      previousSibling.next = node;
    }
    node.parent = parent2;
    this.lastNode = null;
  }
};

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/generated/decode-data-html.js
var decode_data_html_default = new Uint16Array(
  // prettier-ignore
  '\u1D41<\xD5\u0131\u028A\u049D\u057B\u05D0\u0675\u06DE\u07A2\u07D6\u080F\u0A4A\u0A91\u0DA1\u0E6D\u0F09\u0F26\u10CA\u1228\u12E1\u1415\u149D\u14C3\u14DF\u1525\0\0\0\0\0\0\u156B\u16CD\u198D\u1C12\u1DDD\u1F7E\u2060\u21B0\u228D\u23C0\u23FB\u2442\u2824\u2912\u2D08\u2E48\u2FCE\u3016\u32BA\u3639\u37AC\u38FE\u3A28\u3A71\u3AE0\u3B2E\u0800EMabcfglmnoprstu\\bfms\x7F\x84\x8B\x90\x95\x98\xA6\xB3\xB9\xC8\xCFlig\u803B\xC6\u40C6P\u803B&\u4026cute\u803B\xC1\u40C1reve;\u4102\u0100iyx}rc\u803B\xC2\u40C2;\u4410r;\uC000\u{1D504}rave\u803B\xC0\u40C0pha;\u4391acr;\u4100d;\u6A53\u0100gp\x9D\xA1on;\u4104f;\uC000\u{1D538}plyFunction;\u6061ing\u803B\xC5\u40C5\u0100cs\xBE\xC3r;\uC000\u{1D49C}ign;\u6254ilde\u803B\xC3\u40C3ml\u803B\xC4\u40C4\u0400aceforsu\xE5\xFB\xFE\u0117\u011C\u0122\u0127\u012A\u0100cr\xEA\xF2kslash;\u6216\u0176\xF6\xF8;\u6AE7ed;\u6306y;\u4411\u0180crt\u0105\u010B\u0114ause;\u6235noullis;\u612Ca;\u4392r;\uC000\u{1D505}pf;\uC000\u{1D539}eve;\u42D8c\xF2\u0113mpeq;\u624E\u0700HOacdefhilorsu\u014D\u0151\u0156\u0180\u019E\u01A2\u01B5\u01B7\u01BA\u01DC\u0215\u0273\u0278\u027Ecy;\u4427PY\u803B\xA9\u40A9\u0180cpy\u015D\u0162\u017Aute;\u4106\u0100;i\u0167\u0168\u62D2talDifferentialD;\u6145leys;\u612D\u0200aeio\u0189\u018E\u0194\u0198ron;\u410Cdil\u803B\xC7\u40C7rc;\u4108nint;\u6230ot;\u410A\u0100dn\u01A7\u01ADilla;\u40B8terDot;\u40B7\xF2\u017Fi;\u43A7rcle\u0200DMPT\u01C7\u01CB\u01D1\u01D6ot;\u6299inus;\u6296lus;\u6295imes;\u6297o\u0100cs\u01E2\u01F8kwiseContourIntegral;\u6232eCurly\u0100DQ\u0203\u020FoubleQuote;\u601Duote;\u6019\u0200lnpu\u021E\u0228\u0247\u0255on\u0100;e\u0225\u0226\u6237;\u6A74\u0180git\u022F\u0236\u023Aruent;\u6261nt;\u622FourIntegral;\u622E\u0100fr\u024C\u024E;\u6102oduct;\u6210nterClockwiseContourIntegral;\u6233oss;\u6A2Fcr;\uC000\u{1D49E}p\u0100;C\u0284\u0285\u62D3ap;\u624D\u0580DJSZacefios\u02A0\u02AC\u02B0\u02B4\u02B8\u02CB\u02D7\u02E1\u02E6\u0333\u048D\u0100;o\u0179\u02A5trahd;\u6911cy;\u4402cy;\u4405cy;\u440F\u0180grs\u02BF\u02C4\u02C7ger;\u6021r;\u61A1hv;\u6AE4\u0100ay\u02D0\u02D5ron;\u410E;\u4414l\u0100;t\u02DD\u02DE\u6207a;\u4394r;\uC000\u{1D507}\u0100af\u02EB\u0327\u0100cm\u02F0\u0322ritical\u0200ADGT\u0300\u0306\u0316\u031Ccute;\u40B4o\u0174\u030B\u030D;\u42D9bleAcute;\u42DDrave;\u4060ilde;\u42DCond;\u62C4ferentialD;\u6146\u0470\u033D\0\0\0\u0342\u0354\0\u0405f;\uC000\u{1D53B}\u0180;DE\u0348\u0349\u034D\u40A8ot;\u60DCqual;\u6250ble\u0300CDLRUV\u0363\u0372\u0382\u03CF\u03E2\u03F8ontourIntegra\xEC\u0239o\u0274\u0379\0\0\u037B\xBB\u0349nArrow;\u61D3\u0100eo\u0387\u03A4ft\u0180ART\u0390\u0396\u03A1rrow;\u61D0ightArrow;\u61D4e\xE5\u02CAng\u0100LR\u03AB\u03C4eft\u0100AR\u03B3\u03B9rrow;\u67F8ightArrow;\u67FAightArrow;\u67F9ight\u0100AT\u03D8\u03DErrow;\u61D2ee;\u62A8p\u0241\u03E9\0\0\u03EFrrow;\u61D1ownArrow;\u61D5erticalBar;\u6225n\u0300ABLRTa\u0412\u042A\u0430\u045E\u047F\u037Crrow\u0180;BU\u041D\u041E\u0422\u6193ar;\u6913pArrow;\u61F5reve;\u4311eft\u02D2\u043A\0\u0446\0\u0450ightVector;\u6950eeVector;\u695Eector\u0100;B\u0459\u045A\u61BDar;\u6956ight\u01D4\u0467\0\u0471eeVector;\u695Fector\u0100;B\u047A\u047B\u61C1ar;\u6957ee\u0100;A\u0486\u0487\u62A4rrow;\u61A7\u0100ct\u0492\u0497r;\uC000\u{1D49F}rok;\u4110\u0800NTacdfglmopqstux\u04BD\u04C0\u04C4\u04CB\u04DE\u04E2\u04E7\u04EE\u04F5\u0521\u052F\u0536\u0552\u055D\u0560\u0565G;\u414AH\u803B\xD0\u40D0cute\u803B\xC9\u40C9\u0180aiy\u04D2\u04D7\u04DCron;\u411Arc\u803B\xCA\u40CA;\u442Dot;\u4116r;\uC000\u{1D508}rave\u803B\xC8\u40C8ement;\u6208\u0100ap\u04FA\u04FEcr;\u4112ty\u0253\u0506\0\0\u0512mallSquare;\u65FBerySmallSquare;\u65AB\u0100gp\u0526\u052Aon;\u4118f;\uC000\u{1D53C}silon;\u4395u\u0100ai\u053C\u0549l\u0100;T\u0542\u0543\u6A75ilde;\u6242librium;\u61CC\u0100ci\u0557\u055Ar;\u6130m;\u6A73a;\u4397ml\u803B\xCB\u40CB\u0100ip\u056A\u056Fsts;\u6203onentialE;\u6147\u0280cfios\u0585\u0588\u058D\u05B2\u05CCy;\u4424r;\uC000\u{1D509}lled\u0253\u0597\0\0\u05A3mallSquare;\u65FCerySmallSquare;\u65AA\u0370\u05BA\0\u05BF\0\0\u05C4f;\uC000\u{1D53D}All;\u6200riertrf;\u6131c\xF2\u05CB\u0600JTabcdfgorst\u05E8\u05EC\u05EF\u05FA\u0600\u0612\u0616\u061B\u061D\u0623\u066C\u0672cy;\u4403\u803B>\u403Emma\u0100;d\u05F7\u05F8\u4393;\u43DCreve;\u411E\u0180eiy\u0607\u060C\u0610dil;\u4122rc;\u411C;\u4413ot;\u4120r;\uC000\u{1D50A};\u62D9pf;\uC000\u{1D53E}eater\u0300EFGLST\u0635\u0644\u064E\u0656\u065B\u0666qual\u0100;L\u063E\u063F\u6265ess;\u62DBullEqual;\u6267reater;\u6AA2ess;\u6277lantEqual;\u6A7Eilde;\u6273cr;\uC000\u{1D4A2};\u626B\u0400Aacfiosu\u0685\u068B\u0696\u069B\u069E\u06AA\u06BE\u06CARDcy;\u442A\u0100ct\u0690\u0694ek;\u42C7;\u405Eirc;\u4124r;\u610ClbertSpace;\u610B\u01F0\u06AF\0\u06B2f;\u610DizontalLine;\u6500\u0100ct\u06C3\u06C5\xF2\u06A9rok;\u4126mp\u0144\u06D0\u06D8ownHum\xF0\u012Fqual;\u624F\u0700EJOacdfgmnostu\u06FA\u06FE\u0703\u0707\u070E\u071A\u071E\u0721\u0728\u0744\u0778\u078B\u078F\u0795cy;\u4415lig;\u4132cy;\u4401cute\u803B\xCD\u40CD\u0100iy\u0713\u0718rc\u803B\xCE\u40CE;\u4418ot;\u4130r;\u6111rave\u803B\xCC\u40CC\u0180;ap\u0720\u072F\u073F\u0100cg\u0734\u0737r;\u412AinaryI;\u6148lie\xF3\u03DD\u01F4\u0749\0\u0762\u0100;e\u074D\u074E\u622C\u0100gr\u0753\u0758ral;\u622Bsection;\u62C2isible\u0100CT\u076C\u0772omma;\u6063imes;\u6062\u0180gpt\u077F\u0783\u0788on;\u412Ef;\uC000\u{1D540}a;\u4399cr;\u6110ilde;\u4128\u01EB\u079A\0\u079Ecy;\u4406l\u803B\xCF\u40CF\u0280cfosu\u07AC\u07B7\u07BC\u07C2\u07D0\u0100iy\u07B1\u07B5rc;\u4134;\u4419r;\uC000\u{1D50D}pf;\uC000\u{1D541}\u01E3\u07C7\0\u07CCr;\uC000\u{1D4A5}rcy;\u4408kcy;\u4404\u0380HJacfos\u07E4\u07E8\u07EC\u07F1\u07FD\u0802\u0808cy;\u4425cy;\u440Cppa;\u439A\u0100ey\u07F6\u07FBdil;\u4136;\u441Ar;\uC000\u{1D50E}pf;\uC000\u{1D542}cr;\uC000\u{1D4A6}\u0580JTaceflmost\u0825\u0829\u082C\u0850\u0863\u09B3\u09B8\u09C7\u09CD\u0A37\u0A47cy;\u4409\u803B<\u403C\u0280cmnpr\u0837\u083C\u0841\u0844\u084Dute;\u4139bda;\u439Bg;\u67EAlacetrf;\u6112r;\u619E\u0180aey\u0857\u085C\u0861ron;\u413Ddil;\u413B;\u441B\u0100fs\u0868\u0970t\u0500ACDFRTUVar\u087E\u08A9\u08B1\u08E0\u08E6\u08FC\u092F\u095B\u0390\u096A\u0100nr\u0883\u088FgleBracket;\u67E8row\u0180;BR\u0899\u089A\u089E\u6190ar;\u61E4ightArrow;\u61C6eiling;\u6308o\u01F5\u08B7\0\u08C3bleBracket;\u67E6n\u01D4\u08C8\0\u08D2eeVector;\u6961ector\u0100;B\u08DB\u08DC\u61C3ar;\u6959loor;\u630Aight\u0100AV\u08EF\u08F5rrow;\u6194ector;\u694E\u0100er\u0901\u0917e\u0180;AV\u0909\u090A\u0910\u62A3rrow;\u61A4ector;\u695Aiangle\u0180;BE\u0924\u0925\u0929\u62B2ar;\u69CFqual;\u62B4p\u0180DTV\u0937\u0942\u094CownVector;\u6951eeVector;\u6960ector\u0100;B\u0956\u0957\u61BFar;\u6958ector\u0100;B\u0965\u0966\u61BCar;\u6952ight\xE1\u039Cs\u0300EFGLST\u097E\u098B\u0995\u099D\u09A2\u09ADqualGreater;\u62DAullEqual;\u6266reater;\u6276ess;\u6AA1lantEqual;\u6A7Dilde;\u6272r;\uC000\u{1D50F}\u0100;e\u09BD\u09BE\u62D8ftarrow;\u61DAidot;\u413F\u0180npw\u09D4\u0A16\u0A1Bg\u0200LRlr\u09DE\u09F7\u0A02\u0A10eft\u0100AR\u09E6\u09ECrrow;\u67F5ightArrow;\u67F7ightArrow;\u67F6eft\u0100ar\u03B3\u0A0Aight\xE1\u03BFight\xE1\u03CAf;\uC000\u{1D543}er\u0100LR\u0A22\u0A2CeftArrow;\u6199ightArrow;\u6198\u0180cht\u0A3E\u0A40\u0A42\xF2\u084C;\u61B0rok;\u4141;\u626A\u0400acefiosu\u0A5A\u0A5D\u0A60\u0A77\u0A7C\u0A85\u0A8B\u0A8Ep;\u6905y;\u441C\u0100dl\u0A65\u0A6FiumSpace;\u605Flintrf;\u6133r;\uC000\u{1D510}nusPlus;\u6213pf;\uC000\u{1D544}c\xF2\u0A76;\u439C\u0480Jacefostu\u0AA3\u0AA7\u0AAD\u0AC0\u0B14\u0B19\u0D91\u0D97\u0D9Ecy;\u440Acute;\u4143\u0180aey\u0AB4\u0AB9\u0ABEron;\u4147dil;\u4145;\u441D\u0180gsw\u0AC7\u0AF0\u0B0Eative\u0180MTV\u0AD3\u0ADF\u0AE8ediumSpace;\u600Bhi\u0100cn\u0AE6\u0AD8\xEB\u0AD9eryThi\xEE\u0AD9ted\u0100GL\u0AF8\u0B06reaterGreate\xF2\u0673essLes\xF3\u0A48Line;\u400Ar;\uC000\u{1D511}\u0200Bnpt\u0B22\u0B28\u0B37\u0B3Areak;\u6060BreakingSpace;\u40A0f;\u6115\u0680;CDEGHLNPRSTV\u0B55\u0B56\u0B6A\u0B7C\u0BA1\u0BEB\u0C04\u0C5E\u0C84\u0CA6\u0CD8\u0D61\u0D85\u6AEC\u0100ou\u0B5B\u0B64ngruent;\u6262pCap;\u626DoubleVerticalBar;\u6226\u0180lqx\u0B83\u0B8A\u0B9Bement;\u6209ual\u0100;T\u0B92\u0B93\u6260ilde;\uC000\u2242\u0338ists;\u6204reater\u0380;EFGLST\u0BB6\u0BB7\u0BBD\u0BC9\u0BD3\u0BD8\u0BE5\u626Fqual;\u6271ullEqual;\uC000\u2267\u0338reater;\uC000\u226B\u0338ess;\u6279lantEqual;\uC000\u2A7E\u0338ilde;\u6275ump\u0144\u0BF2\u0BFDownHump;\uC000\u224E\u0338qual;\uC000\u224F\u0338e\u0100fs\u0C0A\u0C27tTriangle\u0180;BE\u0C1A\u0C1B\u0C21\u62EAar;\uC000\u29CF\u0338qual;\u62ECs\u0300;EGLST\u0C35\u0C36\u0C3C\u0C44\u0C4B\u0C58\u626Equal;\u6270reater;\u6278ess;\uC000\u226A\u0338lantEqual;\uC000\u2A7D\u0338ilde;\u6274ested\u0100GL\u0C68\u0C79reaterGreater;\uC000\u2AA2\u0338essLess;\uC000\u2AA1\u0338recedes\u0180;ES\u0C92\u0C93\u0C9B\u6280qual;\uC000\u2AAF\u0338lantEqual;\u62E0\u0100ei\u0CAB\u0CB9verseElement;\u620CghtTriangle\u0180;BE\u0CCB\u0CCC\u0CD2\u62EBar;\uC000\u29D0\u0338qual;\u62ED\u0100qu\u0CDD\u0D0CuareSu\u0100bp\u0CE8\u0CF9set\u0100;E\u0CF0\u0CF3\uC000\u228F\u0338qual;\u62E2erset\u0100;E\u0D03\u0D06\uC000\u2290\u0338qual;\u62E3\u0180bcp\u0D13\u0D24\u0D4Eset\u0100;E\u0D1B\u0D1E\uC000\u2282\u20D2qual;\u6288ceeds\u0200;EST\u0D32\u0D33\u0D3B\u0D46\u6281qual;\uC000\u2AB0\u0338lantEqual;\u62E1ilde;\uC000\u227F\u0338erset\u0100;E\u0D58\u0D5B\uC000\u2283\u20D2qual;\u6289ilde\u0200;EFT\u0D6E\u0D6F\u0D75\u0D7F\u6241qual;\u6244ullEqual;\u6247ilde;\u6249erticalBar;\u6224cr;\uC000\u{1D4A9}ilde\u803B\xD1\u40D1;\u439D\u0700Eacdfgmoprstuv\u0DBD\u0DC2\u0DC9\u0DD5\u0DDB\u0DE0\u0DE7\u0DFC\u0E02\u0E20\u0E22\u0E32\u0E3F\u0E44lig;\u4152cute\u803B\xD3\u40D3\u0100iy\u0DCE\u0DD3rc\u803B\xD4\u40D4;\u441Eblac;\u4150r;\uC000\u{1D512}rave\u803B\xD2\u40D2\u0180aei\u0DEE\u0DF2\u0DF6cr;\u414Cga;\u43A9cron;\u439Fpf;\uC000\u{1D546}enCurly\u0100DQ\u0E0E\u0E1AoubleQuote;\u601Cuote;\u6018;\u6A54\u0100cl\u0E27\u0E2Cr;\uC000\u{1D4AA}ash\u803B\xD8\u40D8i\u016C\u0E37\u0E3Cde\u803B\xD5\u40D5es;\u6A37ml\u803B\xD6\u40D6er\u0100BP\u0E4B\u0E60\u0100ar\u0E50\u0E53r;\u603Eac\u0100ek\u0E5A\u0E5C;\u63DEet;\u63B4arenthesis;\u63DC\u0480acfhilors\u0E7F\u0E87\u0E8A\u0E8F\u0E92\u0E94\u0E9D\u0EB0\u0EFCrtialD;\u6202y;\u441Fr;\uC000\u{1D513}i;\u43A6;\u43A0usMinus;\u40B1\u0100ip\u0EA2\u0EADncareplan\xE5\u069Df;\u6119\u0200;eio\u0EB9\u0EBA\u0EE0\u0EE4\u6ABBcedes\u0200;EST\u0EC8\u0EC9\u0ECF\u0EDA\u627Aqual;\u6AAFlantEqual;\u627Cilde;\u627Eme;\u6033\u0100dp\u0EE9\u0EEEuct;\u620Fortion\u0100;a\u0225\u0EF9l;\u621D\u0100ci\u0F01\u0F06r;\uC000\u{1D4AB};\u43A8\u0200Ufos\u0F11\u0F16\u0F1B\u0F1FOT\u803B"\u4022r;\uC000\u{1D514}pf;\u611Acr;\uC000\u{1D4AC}\u0600BEacefhiorsu\u0F3E\u0F43\u0F47\u0F60\u0F73\u0FA7\u0FAA\u0FAD\u1096\u10A9\u10B4\u10BEarr;\u6910G\u803B\xAE\u40AE\u0180cnr\u0F4E\u0F53\u0F56ute;\u4154g;\u67EBr\u0100;t\u0F5C\u0F5D\u61A0l;\u6916\u0180aey\u0F67\u0F6C\u0F71ron;\u4158dil;\u4156;\u4420\u0100;v\u0F78\u0F79\u611Cerse\u0100EU\u0F82\u0F99\u0100lq\u0F87\u0F8Eement;\u620Builibrium;\u61CBpEquilibrium;\u696Fr\xBB\u0F79o;\u43A1ght\u0400ACDFTUVa\u0FC1\u0FEB\u0FF3\u1022\u1028\u105B\u1087\u03D8\u0100nr\u0FC6\u0FD2gleBracket;\u67E9row\u0180;BL\u0FDC\u0FDD\u0FE1\u6192ar;\u61E5eftArrow;\u61C4eiling;\u6309o\u01F5\u0FF9\0\u1005bleBracket;\u67E7n\u01D4\u100A\0\u1014eeVector;\u695Dector\u0100;B\u101D\u101E\u61C2ar;\u6955loor;\u630B\u0100er\u102D\u1043e\u0180;AV\u1035\u1036\u103C\u62A2rrow;\u61A6ector;\u695Biangle\u0180;BE\u1050\u1051\u1055\u62B3ar;\u69D0qual;\u62B5p\u0180DTV\u1063\u106E\u1078ownVector;\u694FeeVector;\u695Cector\u0100;B\u1082\u1083\u61BEar;\u6954ector\u0100;B\u1091\u1092\u61C0ar;\u6953\u0100pu\u109B\u109Ef;\u611DndImplies;\u6970ightarrow;\u61DB\u0100ch\u10B9\u10BCr;\u611B;\u61B1leDelayed;\u69F4\u0680HOacfhimoqstu\u10E4\u10F1\u10F7\u10FD\u1119\u111E\u1151\u1156\u1161\u1167\u11B5\u11BB\u11BF\u0100Cc\u10E9\u10EEHcy;\u4429y;\u4428FTcy;\u442Ccute;\u415A\u0280;aeiy\u1108\u1109\u110E\u1113\u1117\u6ABCron;\u4160dil;\u415Erc;\u415C;\u4421r;\uC000\u{1D516}ort\u0200DLRU\u112A\u1134\u113E\u1149ownArrow\xBB\u041EeftArrow\xBB\u089AightArrow\xBB\u0FDDpArrow;\u6191gma;\u43A3allCircle;\u6218pf;\uC000\u{1D54A}\u0272\u116D\0\0\u1170t;\u621Aare\u0200;ISU\u117B\u117C\u1189\u11AF\u65A1ntersection;\u6293u\u0100bp\u118F\u119Eset\u0100;E\u1197\u1198\u628Fqual;\u6291erset\u0100;E\u11A8\u11A9\u6290qual;\u6292nion;\u6294cr;\uC000\u{1D4AE}ar;\u62C6\u0200bcmp\u11C8\u11DB\u1209\u120B\u0100;s\u11CD\u11CE\u62D0et\u0100;E\u11CD\u11D5qual;\u6286\u0100ch\u11E0\u1205eeds\u0200;EST\u11ED\u11EE\u11F4\u11FF\u627Bqual;\u6AB0lantEqual;\u627Dilde;\u627FTh\xE1\u0F8C;\u6211\u0180;es\u1212\u1213\u1223\u62D1rset\u0100;E\u121C\u121D\u6283qual;\u6287et\xBB\u1213\u0580HRSacfhiors\u123E\u1244\u1249\u1255\u125E\u1271\u1276\u129F\u12C2\u12C8\u12D1ORN\u803B\xDE\u40DEADE;\u6122\u0100Hc\u124E\u1252cy;\u440By;\u4426\u0100bu\u125A\u125C;\u4009;\u43A4\u0180aey\u1265\u126A\u126Fron;\u4164dil;\u4162;\u4422r;\uC000\u{1D517}\u0100ei\u127B\u1289\u01F2\u1280\0\u1287efore;\u6234a;\u4398\u0100cn\u128E\u1298kSpace;\uC000\u205F\u200ASpace;\u6009lde\u0200;EFT\u12AB\u12AC\u12B2\u12BC\u623Cqual;\u6243ullEqual;\u6245ilde;\u6248pf;\uC000\u{1D54B}ipleDot;\u60DB\u0100ct\u12D6\u12DBr;\uC000\u{1D4AF}rok;\u4166\u0AE1\u12F7\u130E\u131A\u1326\0\u132C\u1331\0\0\0\0\0\u1338\u133D\u1377\u1385\0\u13FF\u1404\u140A\u1410\u0100cr\u12FB\u1301ute\u803B\xDA\u40DAr\u0100;o\u1307\u1308\u619Fcir;\u6949r\u01E3\u1313\0\u1316y;\u440Eve;\u416C\u0100iy\u131E\u1323rc\u803B\xDB\u40DB;\u4423blac;\u4170r;\uC000\u{1D518}rave\u803B\xD9\u40D9acr;\u416A\u0100di\u1341\u1369er\u0100BP\u1348\u135D\u0100ar\u134D\u1350r;\u405Fac\u0100ek\u1357\u1359;\u63DFet;\u63B5arenthesis;\u63DDon\u0100;P\u1370\u1371\u62C3lus;\u628E\u0100gp\u137B\u137Fon;\u4172f;\uC000\u{1D54C}\u0400ADETadps\u1395\u13AE\u13B8\u13C4\u03E8\u13D2\u13D7\u13F3rrow\u0180;BD\u1150\u13A0\u13A4ar;\u6912ownArrow;\u61C5ownArrow;\u6195quilibrium;\u696Eee\u0100;A\u13CB\u13CC\u62A5rrow;\u61A5own\xE1\u03F3er\u0100LR\u13DE\u13E8eftArrow;\u6196ightArrow;\u6197i\u0100;l\u13F9\u13FA\u43D2on;\u43A5ing;\u416Ecr;\uC000\u{1D4B0}ilde;\u4168ml\u803B\xDC\u40DC\u0480Dbcdefosv\u1427\u142C\u1430\u1433\u143E\u1485\u148A\u1490\u1496ash;\u62ABar;\u6AEBy;\u4412ash\u0100;l\u143B\u143C\u62A9;\u6AE6\u0100er\u1443\u1445;\u62C1\u0180bty\u144C\u1450\u147Aar;\u6016\u0100;i\u144F\u1455cal\u0200BLST\u1461\u1465\u146A\u1474ar;\u6223ine;\u407Ceparator;\u6758ilde;\u6240ThinSpace;\u600Ar;\uC000\u{1D519}pf;\uC000\u{1D54D}cr;\uC000\u{1D4B1}dash;\u62AA\u0280cefos\u14A7\u14AC\u14B1\u14B6\u14BCirc;\u4174dge;\u62C0r;\uC000\u{1D51A}pf;\uC000\u{1D54E}cr;\uC000\u{1D4B2}\u0200fios\u14CB\u14D0\u14D2\u14D8r;\uC000\u{1D51B};\u439Epf;\uC000\u{1D54F}cr;\uC000\u{1D4B3}\u0480AIUacfosu\u14F1\u14F5\u14F9\u14FD\u1504\u150F\u1514\u151A\u1520cy;\u442Fcy;\u4407cy;\u442Ecute\u803B\xDD\u40DD\u0100iy\u1509\u150Drc;\u4176;\u442Br;\uC000\u{1D51C}pf;\uC000\u{1D550}cr;\uC000\u{1D4B4}ml;\u4178\u0400Hacdefos\u1535\u1539\u153F\u154B\u154F\u155D\u1560\u1564cy;\u4416cute;\u4179\u0100ay\u1544\u1549ron;\u417D;\u4417ot;\u417B\u01F2\u1554\0\u155BoWidt\xE8\u0AD9a;\u4396r;\u6128pf;\u6124cr;\uC000\u{1D4B5}\u0BE1\u1583\u158A\u1590\0\u15B0\u15B6\u15BF\0\0\0\0\u15C6\u15DB\u15EB\u165F\u166D\0\u1695\u169B\u16B2\u16B9\0\u16BEcute\u803B\xE1\u40E1reve;\u4103\u0300;Ediuy\u159C\u159D\u15A1\u15A3\u15A8\u15AD\u623E;\uC000\u223E\u0333;\u623Frc\u803B\xE2\u40E2te\u80BB\xB4\u0306;\u4430lig\u803B\xE6\u40E6\u0100;r\xB2\u15BA;\uC000\u{1D51E}rave\u803B\xE0\u40E0\u0100ep\u15CA\u15D6\u0100fp\u15CF\u15D4sym;\u6135\xE8\u15D3ha;\u43B1\u0100ap\u15DFc\u0100cl\u15E4\u15E7r;\u4101g;\u6A3F\u0264\u15F0\0\0\u160A\u0280;adsv\u15FA\u15FB\u15FF\u1601\u1607\u6227nd;\u6A55;\u6A5Clope;\u6A58;\u6A5A\u0380;elmrsz\u1618\u1619\u161B\u161E\u163F\u164F\u1659\u6220;\u69A4e\xBB\u1619sd\u0100;a\u1625\u1626\u6221\u0461\u1630\u1632\u1634\u1636\u1638\u163A\u163C\u163E;\u69A8;\u69A9;\u69AA;\u69AB;\u69AC;\u69AD;\u69AE;\u69AFt\u0100;v\u1645\u1646\u621Fb\u0100;d\u164C\u164D\u62BE;\u699D\u0100pt\u1654\u1657h;\u6222\xBB\xB9arr;\u637C\u0100gp\u1663\u1667on;\u4105f;\uC000\u{1D552}\u0380;Eaeiop\u12C1\u167B\u167D\u1682\u1684\u1687\u168A;\u6A70cir;\u6A6F;\u624Ad;\u624Bs;\u4027rox\u0100;e\u12C1\u1692\xF1\u1683ing\u803B\xE5\u40E5\u0180cty\u16A1\u16A6\u16A8r;\uC000\u{1D4B6};\u402Amp\u0100;e\u12C1\u16AF\xF1\u0288ilde\u803B\xE3\u40E3ml\u803B\xE4\u40E4\u0100ci\u16C2\u16C8onin\xF4\u0272nt;\u6A11\u0800Nabcdefiklnoprsu\u16ED\u16F1\u1730\u173C\u1743\u1748\u1778\u177D\u17E0\u17E6\u1839\u1850\u170D\u193D\u1948\u1970ot;\u6AED\u0100cr\u16F6\u171Ek\u0200ceps\u1700\u1705\u170D\u1713ong;\u624Cpsilon;\u43F6rime;\u6035im\u0100;e\u171A\u171B\u623Dq;\u62CD\u0176\u1722\u1726ee;\u62BDed\u0100;g\u172C\u172D\u6305e\xBB\u172Drk\u0100;t\u135C\u1737brk;\u63B6\u0100oy\u1701\u1741;\u4431quo;\u601E\u0280cmprt\u1753\u175B\u1761\u1764\u1768aus\u0100;e\u010A\u0109ptyv;\u69B0s\xE9\u170Cno\xF5\u0113\u0180ahw\u176F\u1771\u1773;\u43B2;\u6136een;\u626Cr;\uC000\u{1D51F}g\u0380costuvw\u178D\u179D\u17B3\u17C1\u17D5\u17DB\u17DE\u0180aiu\u1794\u1796\u179A\xF0\u0760rc;\u65EFp\xBB\u1371\u0180dpt\u17A4\u17A8\u17ADot;\u6A00lus;\u6A01imes;\u6A02\u0271\u17B9\0\0\u17BEcup;\u6A06ar;\u6605riangle\u0100du\u17CD\u17D2own;\u65BDp;\u65B3plus;\u6A04e\xE5\u1444\xE5\u14ADarow;\u690D\u0180ako\u17ED\u1826\u1835\u0100cn\u17F2\u1823k\u0180lst\u17FA\u05AB\u1802ozenge;\u69EBriangle\u0200;dlr\u1812\u1813\u1818\u181D\u65B4own;\u65BEeft;\u65C2ight;\u65B8k;\u6423\u01B1\u182B\0\u1833\u01B2\u182F\0\u1831;\u6592;\u65914;\u6593ck;\u6588\u0100eo\u183E\u184D\u0100;q\u1843\u1846\uC000=\u20E5uiv;\uC000\u2261\u20E5t;\u6310\u0200ptwx\u1859\u185E\u1867\u186Cf;\uC000\u{1D553}\u0100;t\u13CB\u1863om\xBB\u13CCtie;\u62C8\u0600DHUVbdhmptuv\u1885\u1896\u18AA\u18BB\u18D7\u18DB\u18EC\u18FF\u1905\u190A\u1910\u1921\u0200LRlr\u188E\u1890\u1892\u1894;\u6557;\u6554;\u6556;\u6553\u0280;DUdu\u18A1\u18A2\u18A4\u18A6\u18A8\u6550;\u6566;\u6569;\u6564;\u6567\u0200LRlr\u18B3\u18B5\u18B7\u18B9;\u655D;\u655A;\u655C;\u6559\u0380;HLRhlr\u18CA\u18CB\u18CD\u18CF\u18D1\u18D3\u18D5\u6551;\u656C;\u6563;\u6560;\u656B;\u6562;\u655Fox;\u69C9\u0200LRlr\u18E4\u18E6\u18E8\u18EA;\u6555;\u6552;\u6510;\u650C\u0280;DUdu\u06BD\u18F7\u18F9\u18FB\u18FD;\u6565;\u6568;\u652C;\u6534inus;\u629Flus;\u629Eimes;\u62A0\u0200LRlr\u1919\u191B\u191D\u191F;\u655B;\u6558;\u6518;\u6514\u0380;HLRhlr\u1930\u1931\u1933\u1935\u1937\u1939\u193B\u6502;\u656A;\u6561;\u655E;\u653C;\u6524;\u651C\u0100ev\u0123\u1942bar\u803B\xA6\u40A6\u0200ceio\u1951\u1956\u195A\u1960r;\uC000\u{1D4B7}mi;\u604Fm\u0100;e\u171A\u171Cl\u0180;bh\u1968\u1969\u196B\u405C;\u69C5sub;\u67C8\u016C\u1974\u197El\u0100;e\u1979\u197A\u6022t\xBB\u197Ap\u0180;Ee\u012F\u1985\u1987;\u6AAE\u0100;q\u06DC\u06DB\u0CE1\u19A7\0\u19E8\u1A11\u1A15\u1A32\0\u1A37\u1A50\0\0\u1AB4\0\0\u1AC1\0\0\u1B21\u1B2E\u1B4D\u1B52\0\u1BFD\0\u1C0C\u0180cpr\u19AD\u19B2\u19DDute;\u4107\u0300;abcds\u19BF\u19C0\u19C4\u19CA\u19D5\u19D9\u6229nd;\u6A44rcup;\u6A49\u0100au\u19CF\u19D2p;\u6A4Bp;\u6A47ot;\u6A40;\uC000\u2229\uFE00\u0100eo\u19E2\u19E5t;\u6041\xEE\u0693\u0200aeiu\u19F0\u19FB\u1A01\u1A05\u01F0\u19F5\0\u19F8s;\u6A4Don;\u410Ddil\u803B\xE7\u40E7rc;\u4109ps\u0100;s\u1A0C\u1A0D\u6A4Cm;\u6A50ot;\u410B\u0180dmn\u1A1B\u1A20\u1A26il\u80BB\xB8\u01ADptyv;\u69B2t\u8100\xA2;e\u1A2D\u1A2E\u40A2r\xE4\u01B2r;\uC000\u{1D520}\u0180cei\u1A3D\u1A40\u1A4Dy;\u4447ck\u0100;m\u1A47\u1A48\u6713ark\xBB\u1A48;\u43C7r\u0380;Ecefms\u1A5F\u1A60\u1A62\u1A6B\u1AA4\u1AAA\u1AAE\u65CB;\u69C3\u0180;el\u1A69\u1A6A\u1A6D\u42C6q;\u6257e\u0261\u1A74\0\0\u1A88rrow\u0100lr\u1A7C\u1A81eft;\u61BAight;\u61BB\u0280RSacd\u1A92\u1A94\u1A96\u1A9A\u1A9F\xBB\u0F47;\u64C8st;\u629Birc;\u629Aash;\u629Dnint;\u6A10id;\u6AEFcir;\u69C2ubs\u0100;u\u1ABB\u1ABC\u6663it\xBB\u1ABC\u02EC\u1AC7\u1AD4\u1AFA\0\u1B0Aon\u0100;e\u1ACD\u1ACE\u403A\u0100;q\xC7\xC6\u026D\u1AD9\0\0\u1AE2a\u0100;t\u1ADE\u1ADF\u402C;\u4040\u0180;fl\u1AE8\u1AE9\u1AEB\u6201\xEE\u1160e\u0100mx\u1AF1\u1AF6ent\xBB\u1AE9e\xF3\u024D\u01E7\u1AFE\0\u1B07\u0100;d\u12BB\u1B02ot;\u6A6Dn\xF4\u0246\u0180fry\u1B10\u1B14\u1B17;\uC000\u{1D554}o\xE4\u0254\u8100\xA9;s\u0155\u1B1Dr;\u6117\u0100ao\u1B25\u1B29rr;\u61B5ss;\u6717\u0100cu\u1B32\u1B37r;\uC000\u{1D4B8}\u0100bp\u1B3C\u1B44\u0100;e\u1B41\u1B42\u6ACF;\u6AD1\u0100;e\u1B49\u1B4A\u6AD0;\u6AD2dot;\u62EF\u0380delprvw\u1B60\u1B6C\u1B77\u1B82\u1BAC\u1BD4\u1BF9arr\u0100lr\u1B68\u1B6A;\u6938;\u6935\u0270\u1B72\0\0\u1B75r;\u62DEc;\u62DFarr\u0100;p\u1B7F\u1B80\u61B6;\u693D\u0300;bcdos\u1B8F\u1B90\u1B96\u1BA1\u1BA5\u1BA8\u622Arcap;\u6A48\u0100au\u1B9B\u1B9Ep;\u6A46p;\u6A4Aot;\u628Dr;\u6A45;\uC000\u222A\uFE00\u0200alrv\u1BB5\u1BBF\u1BDE\u1BE3rr\u0100;m\u1BBC\u1BBD\u61B7;\u693Cy\u0180evw\u1BC7\u1BD4\u1BD8q\u0270\u1BCE\0\0\u1BD2re\xE3\u1B73u\xE3\u1B75ee;\u62CEedge;\u62CFen\u803B\xA4\u40A4earrow\u0100lr\u1BEE\u1BF3eft\xBB\u1B80ight\xBB\u1BBDe\xE4\u1BDD\u0100ci\u1C01\u1C07onin\xF4\u01F7nt;\u6231lcty;\u632D\u0980AHabcdefhijlorstuwz\u1C38\u1C3B\u1C3F\u1C5D\u1C69\u1C75\u1C8A\u1C9E\u1CAC\u1CB7\u1CFB\u1CFF\u1D0D\u1D7B\u1D91\u1DAB\u1DBB\u1DC6\u1DCDr\xF2\u0381ar;\u6965\u0200glrs\u1C48\u1C4D\u1C52\u1C54ger;\u6020eth;\u6138\xF2\u1133h\u0100;v\u1C5A\u1C5B\u6010\xBB\u090A\u016B\u1C61\u1C67arow;\u690Fa\xE3\u0315\u0100ay\u1C6E\u1C73ron;\u410F;\u4434\u0180;ao\u0332\u1C7C\u1C84\u0100gr\u02BF\u1C81r;\u61CAtseq;\u6A77\u0180glm\u1C91\u1C94\u1C98\u803B\xB0\u40B0ta;\u43B4ptyv;\u69B1\u0100ir\u1CA3\u1CA8sht;\u697F;\uC000\u{1D521}ar\u0100lr\u1CB3\u1CB5\xBB\u08DC\xBB\u101E\u0280aegsv\u1CC2\u0378\u1CD6\u1CDC\u1CE0m\u0180;os\u0326\u1CCA\u1CD4nd\u0100;s\u0326\u1CD1uit;\u6666amma;\u43DDin;\u62F2\u0180;io\u1CE7\u1CE8\u1CF8\u40F7de\u8100\xF7;o\u1CE7\u1CF0ntimes;\u62C7n\xF8\u1CF7cy;\u4452c\u026F\u1D06\0\0\u1D0Arn;\u631Eop;\u630D\u0280lptuw\u1D18\u1D1D\u1D22\u1D49\u1D55lar;\u4024f;\uC000\u{1D555}\u0280;emps\u030B\u1D2D\u1D37\u1D3D\u1D42q\u0100;d\u0352\u1D33ot;\u6251inus;\u6238lus;\u6214quare;\u62A1blebarwedg\xE5\xFAn\u0180adh\u112E\u1D5D\u1D67ownarrow\xF3\u1C83arpoon\u0100lr\u1D72\u1D76ef\xF4\u1CB4igh\xF4\u1CB6\u0162\u1D7F\u1D85karo\xF7\u0F42\u026F\u1D8A\0\0\u1D8Ern;\u631Fop;\u630C\u0180cot\u1D98\u1DA3\u1DA6\u0100ry\u1D9D\u1DA1;\uC000\u{1D4B9};\u4455l;\u69F6rok;\u4111\u0100dr\u1DB0\u1DB4ot;\u62F1i\u0100;f\u1DBA\u1816\u65BF\u0100ah\u1DC0\u1DC3r\xF2\u0429a\xF2\u0FA6angle;\u69A6\u0100ci\u1DD2\u1DD5y;\u445Fgrarr;\u67FF\u0900Dacdefglmnopqrstux\u1E01\u1E09\u1E19\u1E38\u0578\u1E3C\u1E49\u1E61\u1E7E\u1EA5\u1EAF\u1EBD\u1EE1\u1F2A\u1F37\u1F44\u1F4E\u1F5A\u0100Do\u1E06\u1D34o\xF4\u1C89\u0100cs\u1E0E\u1E14ute\u803B\xE9\u40E9ter;\u6A6E\u0200aioy\u1E22\u1E27\u1E31\u1E36ron;\u411Br\u0100;c\u1E2D\u1E2E\u6256\u803B\xEA\u40EAlon;\u6255;\u444Dot;\u4117\u0100Dr\u1E41\u1E45ot;\u6252;\uC000\u{1D522}\u0180;rs\u1E50\u1E51\u1E57\u6A9Aave\u803B\xE8\u40E8\u0100;d\u1E5C\u1E5D\u6A96ot;\u6A98\u0200;ils\u1E6A\u1E6B\u1E72\u1E74\u6A99nters;\u63E7;\u6113\u0100;d\u1E79\u1E7A\u6A95ot;\u6A97\u0180aps\u1E85\u1E89\u1E97cr;\u4113ty\u0180;sv\u1E92\u1E93\u1E95\u6205et\xBB\u1E93p\u01001;\u1E9D\u1EA4\u0133\u1EA1\u1EA3;\u6004;\u6005\u6003\u0100gs\u1EAA\u1EAC;\u414Bp;\u6002\u0100gp\u1EB4\u1EB8on;\u4119f;\uC000\u{1D556}\u0180als\u1EC4\u1ECE\u1ED2r\u0100;s\u1ECA\u1ECB\u62D5l;\u69E3us;\u6A71i\u0180;lv\u1EDA\u1EDB\u1EDF\u43B5on\xBB\u1EDB;\u43F5\u0200csuv\u1EEA\u1EF3\u1F0B\u1F23\u0100io\u1EEF\u1E31rc\xBB\u1E2E\u0269\u1EF9\0\0\u1EFB\xED\u0548ant\u0100gl\u1F02\u1F06tr\xBB\u1E5Dess\xBB\u1E7A\u0180aei\u1F12\u1F16\u1F1Als;\u403Dst;\u625Fv\u0100;D\u0235\u1F20D;\u6A78parsl;\u69E5\u0100Da\u1F2F\u1F33ot;\u6253rr;\u6971\u0180cdi\u1F3E\u1F41\u1EF8r;\u612Fo\xF4\u0352\u0100ah\u1F49\u1F4B;\u43B7\u803B\xF0\u40F0\u0100mr\u1F53\u1F57l\u803B\xEB\u40EBo;\u60AC\u0180cip\u1F61\u1F64\u1F67l;\u4021s\xF4\u056E\u0100eo\u1F6C\u1F74ctatio\xEE\u0559nential\xE5\u0579\u09E1\u1F92\0\u1F9E\0\u1FA1\u1FA7\0\0\u1FC6\u1FCC\0\u1FD3\0\u1FE6\u1FEA\u2000\0\u2008\u205Allingdotse\xF1\u1E44y;\u4444male;\u6640\u0180ilr\u1FAD\u1FB3\u1FC1lig;\u8000\uFB03\u0269\u1FB9\0\0\u1FBDg;\u8000\uFB00ig;\u8000\uFB04;\uC000\u{1D523}lig;\u8000\uFB01lig;\uC000fj\u0180alt\u1FD9\u1FDC\u1FE1t;\u666Dig;\u8000\uFB02ns;\u65B1of;\u4192\u01F0\u1FEE\0\u1FF3f;\uC000\u{1D557}\u0100ak\u05BF\u1FF7\u0100;v\u1FFC\u1FFD\u62D4;\u6AD9artint;\u6A0D\u0100ao\u200C\u2055\u0100cs\u2011\u2052\u03B1\u201A\u2030\u2038\u2045\u2048\0\u2050\u03B2\u2022\u2025\u2027\u202A\u202C\0\u202E\u803B\xBD\u40BD;\u6153\u803B\xBC\u40BC;\u6155;\u6159;\u615B\u01B3\u2034\0\u2036;\u6154;\u6156\u02B4\u203E\u2041\0\0\u2043\u803B\xBE\u40BE;\u6157;\u615C5;\u6158\u01B6\u204C\0\u204E;\u615A;\u615D8;\u615El;\u6044wn;\u6322cr;\uC000\u{1D4BB}\u0880Eabcdefgijlnorstv\u2082\u2089\u209F\u20A5\u20B0\u20B4\u20F0\u20F5\u20FA\u20FF\u2103\u2112\u2138\u0317\u213E\u2152\u219E\u0100;l\u064D\u2087;\u6A8C\u0180cmp\u2090\u2095\u209Dute;\u41F5ma\u0100;d\u209C\u1CDA\u43B3;\u6A86reve;\u411F\u0100iy\u20AA\u20AErc;\u411D;\u4433ot;\u4121\u0200;lqs\u063E\u0642\u20BD\u20C9\u0180;qs\u063E\u064C\u20C4lan\xF4\u0665\u0200;cdl\u0665\u20D2\u20D5\u20E5c;\u6AA9ot\u0100;o\u20DC\u20DD\u6A80\u0100;l\u20E2\u20E3\u6A82;\u6A84\u0100;e\u20EA\u20ED\uC000\u22DB\uFE00s;\u6A94r;\uC000\u{1D524}\u0100;g\u0673\u061Bmel;\u6137cy;\u4453\u0200;Eaj\u065A\u210C\u210E\u2110;\u6A92;\u6AA5;\u6AA4\u0200Eaes\u211B\u211D\u2129\u2134;\u6269p\u0100;p\u2123\u2124\u6A8Arox\xBB\u2124\u0100;q\u212E\u212F\u6A88\u0100;q\u212E\u211Bim;\u62E7pf;\uC000\u{1D558}\u0100ci\u2143\u2146r;\u610Am\u0180;el\u066B\u214E\u2150;\u6A8E;\u6A90\u8300>;cdlqr\u05EE\u2160\u216A\u216E\u2173\u2179\u0100ci\u2165\u2167;\u6AA7r;\u6A7Aot;\u62D7Par;\u6995uest;\u6A7C\u0280adels\u2184\u216A\u2190\u0656\u219B\u01F0\u2189\0\u218Epro\xF8\u209Er;\u6978q\u0100lq\u063F\u2196les\xF3\u2088i\xED\u066B\u0100en\u21A3\u21ADrtneqq;\uC000\u2269\uFE00\xC5\u21AA\u0500Aabcefkosy\u21C4\u21C7\u21F1\u21F5\u21FA\u2218\u221D\u222F\u2268\u227Dr\xF2\u03A0\u0200ilmr\u21D0\u21D4\u21D7\u21DBrs\xF0\u1484f\xBB\u2024il\xF4\u06A9\u0100dr\u21E0\u21E4cy;\u444A\u0180;cw\u08F4\u21EB\u21EFir;\u6948;\u61ADar;\u610Firc;\u4125\u0180alr\u2201\u220E\u2213rts\u0100;u\u2209\u220A\u6665it\xBB\u220Alip;\u6026con;\u62B9r;\uC000\u{1D525}s\u0100ew\u2223\u2229arow;\u6925arow;\u6926\u0280amopr\u223A\u223E\u2243\u225E\u2263rr;\u61FFtht;\u623Bk\u0100lr\u2249\u2253eftarrow;\u61A9ightarrow;\u61AAf;\uC000\u{1D559}bar;\u6015\u0180clt\u226F\u2274\u2278r;\uC000\u{1D4BD}as\xE8\u21F4rok;\u4127\u0100bp\u2282\u2287ull;\u6043hen\xBB\u1C5B\u0AE1\u22A3\0\u22AA\0\u22B8\u22C5\u22CE\0\u22D5\u22F3\0\0\u22F8\u2322\u2367\u2362\u237F\0\u2386\u23AA\u23B4cute\u803B\xED\u40ED\u0180;iy\u0771\u22B0\u22B5rc\u803B\xEE\u40EE;\u4438\u0100cx\u22BC\u22BFy;\u4435cl\u803B\xA1\u40A1\u0100fr\u039F\u22C9;\uC000\u{1D526}rave\u803B\xEC\u40EC\u0200;ino\u073E\u22DD\u22E9\u22EE\u0100in\u22E2\u22E6nt;\u6A0Ct;\u622Dfin;\u69DCta;\u6129lig;\u4133\u0180aop\u22FE\u231A\u231D\u0180cgt\u2305\u2308\u2317r;\u412B\u0180elp\u071F\u230F\u2313in\xE5\u078Ear\xF4\u0720h;\u4131f;\u62B7ed;\u41B5\u0280;cfot\u04F4\u232C\u2331\u233D\u2341are;\u6105in\u0100;t\u2338\u2339\u621Eie;\u69DDdo\xF4\u2319\u0280;celp\u0757\u234C\u2350\u235B\u2361al;\u62BA\u0100gr\u2355\u2359er\xF3\u1563\xE3\u234Darhk;\u6A17rod;\u6A3C\u0200cgpt\u236F\u2372\u2376\u237By;\u4451on;\u412Ff;\uC000\u{1D55A}a;\u43B9uest\u803B\xBF\u40BF\u0100ci\u238A\u238Fr;\uC000\u{1D4BE}n\u0280;Edsv\u04F4\u239B\u239D\u23A1\u04F3;\u62F9ot;\u62F5\u0100;v\u23A6\u23A7\u62F4;\u62F3\u0100;i\u0777\u23AElde;\u4129\u01EB\u23B8\0\u23BCcy;\u4456l\u803B\xEF\u40EF\u0300cfmosu\u23CC\u23D7\u23DC\u23E1\u23E7\u23F5\u0100iy\u23D1\u23D5rc;\u4135;\u4439r;\uC000\u{1D527}ath;\u4237pf;\uC000\u{1D55B}\u01E3\u23EC\0\u23F1r;\uC000\u{1D4BF}rcy;\u4458kcy;\u4454\u0400acfghjos\u240B\u2416\u2422\u2427\u242D\u2431\u2435\u243Bppa\u0100;v\u2413\u2414\u43BA;\u43F0\u0100ey\u241B\u2420dil;\u4137;\u443Ar;\uC000\u{1D528}reen;\u4138cy;\u4445cy;\u445Cpf;\uC000\u{1D55C}cr;\uC000\u{1D4C0}\u0B80ABEHabcdefghjlmnoprstuv\u2470\u2481\u2486\u248D\u2491\u250E\u253D\u255A\u2580\u264E\u265E\u2665\u2679\u267D\u269A\u26B2\u26D8\u275D\u2768\u278B\u27C0\u2801\u2812\u0180art\u2477\u247A\u247Cr\xF2\u09C6\xF2\u0395ail;\u691Barr;\u690E\u0100;g\u0994\u248B;\u6A8Bar;\u6962\u0963\u24A5\0\u24AA\0\u24B1\0\0\0\0\0\u24B5\u24BA\0\u24C6\u24C8\u24CD\0\u24F9ute;\u413Amptyv;\u69B4ra\xEE\u084Cbda;\u43BBg\u0180;dl\u088E\u24C1\u24C3;\u6991\xE5\u088E;\u6A85uo\u803B\xAB\u40ABr\u0400;bfhlpst\u0899\u24DE\u24E6\u24E9\u24EB\u24EE\u24F1\u24F5\u0100;f\u089D\u24E3s;\u691Fs;\u691D\xEB\u2252p;\u61ABl;\u6939im;\u6973l;\u61A2\u0180;ae\u24FF\u2500\u2504\u6AABil;\u6919\u0100;s\u2509\u250A\u6AAD;\uC000\u2AAD\uFE00\u0180abr\u2515\u2519\u251Drr;\u690Crk;\u6772\u0100ak\u2522\u252Cc\u0100ek\u2528\u252A;\u407B;\u405B\u0100es\u2531\u2533;\u698Bl\u0100du\u2539\u253B;\u698F;\u698D\u0200aeuy\u2546\u254B\u2556\u2558ron;\u413E\u0100di\u2550\u2554il;\u413C\xEC\u08B0\xE2\u2529;\u443B\u0200cqrs\u2563\u2566\u256D\u257Da;\u6936uo\u0100;r\u0E19\u1746\u0100du\u2572\u2577har;\u6967shar;\u694Bh;\u61B2\u0280;fgqs\u258B\u258C\u0989\u25F3\u25FF\u6264t\u0280ahlrt\u2598\u25A4\u25B7\u25C2\u25E8rrow\u0100;t\u0899\u25A1a\xE9\u24F6arpoon\u0100du\u25AF\u25B4own\xBB\u045Ap\xBB\u0966eftarrows;\u61C7ight\u0180ahs\u25CD\u25D6\u25DErrow\u0100;s\u08F4\u08A7arpoon\xF3\u0F98quigarro\xF7\u21F0hreetimes;\u62CB\u0180;qs\u258B\u0993\u25FAlan\xF4\u09AC\u0280;cdgs\u09AC\u260A\u260D\u261D\u2628c;\u6AA8ot\u0100;o\u2614\u2615\u6A7F\u0100;r\u261A\u261B\u6A81;\u6A83\u0100;e\u2622\u2625\uC000\u22DA\uFE00s;\u6A93\u0280adegs\u2633\u2639\u263D\u2649\u264Bppro\xF8\u24C6ot;\u62D6q\u0100gq\u2643\u2645\xF4\u0989gt\xF2\u248C\xF4\u099Bi\xED\u09B2\u0180ilr\u2655\u08E1\u265Asht;\u697C;\uC000\u{1D529}\u0100;E\u099C\u2663;\u6A91\u0161\u2669\u2676r\u0100du\u25B2\u266E\u0100;l\u0965\u2673;\u696Alk;\u6584cy;\u4459\u0280;acht\u0A48\u2688\u268B\u2691\u2696r\xF2\u25C1orne\xF2\u1D08ard;\u696Bri;\u65FA\u0100io\u269F\u26A4dot;\u4140ust\u0100;a\u26AC\u26AD\u63B0che\xBB\u26AD\u0200Eaes\u26BB\u26BD\u26C9\u26D4;\u6268p\u0100;p\u26C3\u26C4\u6A89rox\xBB\u26C4\u0100;q\u26CE\u26CF\u6A87\u0100;q\u26CE\u26BBim;\u62E6\u0400abnoptwz\u26E9\u26F4\u26F7\u271A\u272F\u2741\u2747\u2750\u0100nr\u26EE\u26F1g;\u67ECr;\u61FDr\xEB\u08C1g\u0180lmr\u26FF\u270D\u2714eft\u0100ar\u09E6\u2707ight\xE1\u09F2apsto;\u67FCight\xE1\u09FDparrow\u0100lr\u2725\u2729ef\xF4\u24EDight;\u61AC\u0180afl\u2736\u2739\u273Dr;\u6985;\uC000\u{1D55D}us;\u6A2Dimes;\u6A34\u0161\u274B\u274Fst;\u6217\xE1\u134E\u0180;ef\u2757\u2758\u1800\u65CAnge\xBB\u2758ar\u0100;l\u2764\u2765\u4028t;\u6993\u0280achmt\u2773\u2776\u277C\u2785\u2787r\xF2\u08A8orne\xF2\u1D8Car\u0100;d\u0F98\u2783;\u696D;\u600Eri;\u62BF\u0300achiqt\u2798\u279D\u0A40\u27A2\u27AE\u27BBquo;\u6039r;\uC000\u{1D4C1}m\u0180;eg\u09B2\u27AA\u27AC;\u6A8D;\u6A8F\u0100bu\u252A\u27B3o\u0100;r\u0E1F\u27B9;\u601Arok;\u4142\u8400<;cdhilqr\u082B\u27D2\u2639\u27DC\u27E0\u27E5\u27EA\u27F0\u0100ci\u27D7\u27D9;\u6AA6r;\u6A79re\xE5\u25F2mes;\u62C9arr;\u6976uest;\u6A7B\u0100Pi\u27F5\u27F9ar;\u6996\u0180;ef\u2800\u092D\u181B\u65C3r\u0100du\u2807\u280Dshar;\u694Ahar;\u6966\u0100en\u2817\u2821rtneqq;\uC000\u2268\uFE00\xC5\u281E\u0700Dacdefhilnopsu\u2840\u2845\u2882\u288E\u2893\u28A0\u28A5\u28A8\u28DA\u28E2\u28E4\u0A83\u28F3\u2902Dot;\u623A\u0200clpr\u284E\u2852\u2863\u287Dr\u803B\xAF\u40AF\u0100et\u2857\u2859;\u6642\u0100;e\u285E\u285F\u6720se\xBB\u285F\u0100;s\u103B\u2868to\u0200;dlu\u103B\u2873\u2877\u287Bow\xEE\u048Cef\xF4\u090F\xF0\u13D1ker;\u65AE\u0100oy\u2887\u288Cmma;\u6A29;\u443Cash;\u6014asuredangle\xBB\u1626r;\uC000\u{1D52A}o;\u6127\u0180cdn\u28AF\u28B4\u28C9ro\u803B\xB5\u40B5\u0200;acd\u1464\u28BD\u28C0\u28C4s\xF4\u16A7ir;\u6AF0ot\u80BB\xB7\u01B5us\u0180;bd\u28D2\u1903\u28D3\u6212\u0100;u\u1D3C\u28D8;\u6A2A\u0163\u28DE\u28E1p;\u6ADB\xF2\u2212\xF0\u0A81\u0100dp\u28E9\u28EEels;\u62A7f;\uC000\u{1D55E}\u0100ct\u28F8\u28FDr;\uC000\u{1D4C2}pos\xBB\u159D\u0180;lm\u2909\u290A\u290D\u43BCtimap;\u62B8\u0C00GLRVabcdefghijlmoprstuvw\u2942\u2953\u297E\u2989\u2998\u29DA\u29E9\u2A15\u2A1A\u2A58\u2A5D\u2A83\u2A95\u2AA4\u2AA8\u2B04\u2B07\u2B44\u2B7F\u2BAE\u2C34\u2C67\u2C7C\u2CE9\u0100gt\u2947\u294B;\uC000\u22D9\u0338\u0100;v\u2950\u0BCF\uC000\u226B\u20D2\u0180elt\u295A\u2972\u2976ft\u0100ar\u2961\u2967rrow;\u61CDightarrow;\u61CE;\uC000\u22D8\u0338\u0100;v\u297B\u0C47\uC000\u226A\u20D2ightarrow;\u61CF\u0100Dd\u298E\u2993ash;\u62AFash;\u62AE\u0280bcnpt\u29A3\u29A7\u29AC\u29B1\u29CCla\xBB\u02DEute;\u4144g;\uC000\u2220\u20D2\u0280;Eiop\u0D84\u29BC\u29C0\u29C5\u29C8;\uC000\u2A70\u0338d;\uC000\u224B\u0338s;\u4149ro\xF8\u0D84ur\u0100;a\u29D3\u29D4\u666El\u0100;s\u29D3\u0B38\u01F3\u29DF\0\u29E3p\u80BB\xA0\u0B37mp\u0100;e\u0BF9\u0C00\u0280aeouy\u29F4\u29FE\u2A03\u2A10\u2A13\u01F0\u29F9\0\u29FB;\u6A43on;\u4148dil;\u4146ng\u0100;d\u0D7E\u2A0Aot;\uC000\u2A6D\u0338p;\u6A42;\u443Dash;\u6013\u0380;Aadqsx\u0B92\u2A29\u2A2D\u2A3B\u2A41\u2A45\u2A50rr;\u61D7r\u0100hr\u2A33\u2A36k;\u6924\u0100;o\u13F2\u13F0ot;\uC000\u2250\u0338ui\xF6\u0B63\u0100ei\u2A4A\u2A4Ear;\u6928\xED\u0B98ist\u0100;s\u0BA0\u0B9Fr;\uC000\u{1D52B}\u0200Eest\u0BC5\u2A66\u2A79\u2A7C\u0180;qs\u0BBC\u2A6D\u0BE1\u0180;qs\u0BBC\u0BC5\u2A74lan\xF4\u0BE2i\xED\u0BEA\u0100;r\u0BB6\u2A81\xBB\u0BB7\u0180Aap\u2A8A\u2A8D\u2A91r\xF2\u2971rr;\u61AEar;\u6AF2\u0180;sv\u0F8D\u2A9C\u0F8C\u0100;d\u2AA1\u2AA2\u62FC;\u62FAcy;\u445A\u0380AEadest\u2AB7\u2ABA\u2ABE\u2AC2\u2AC5\u2AF6\u2AF9r\xF2\u2966;\uC000\u2266\u0338rr;\u619Ar;\u6025\u0200;fqs\u0C3B\u2ACE\u2AE3\u2AEFt\u0100ar\u2AD4\u2AD9rro\xF7\u2AC1ightarro\xF7\u2A90\u0180;qs\u0C3B\u2ABA\u2AEAlan\xF4\u0C55\u0100;s\u0C55\u2AF4\xBB\u0C36i\xED\u0C5D\u0100;r\u0C35\u2AFEi\u0100;e\u0C1A\u0C25i\xE4\u0D90\u0100pt\u2B0C\u2B11f;\uC000\u{1D55F}\u8180\xAC;in\u2B19\u2B1A\u2B36\u40ACn\u0200;Edv\u0B89\u2B24\u2B28\u2B2E;\uC000\u22F9\u0338ot;\uC000\u22F5\u0338\u01E1\u0B89\u2B33\u2B35;\u62F7;\u62F6i\u0100;v\u0CB8\u2B3C\u01E1\u0CB8\u2B41\u2B43;\u62FE;\u62FD\u0180aor\u2B4B\u2B63\u2B69r\u0200;ast\u0B7B\u2B55\u2B5A\u2B5Flle\xEC\u0B7Bl;\uC000\u2AFD\u20E5;\uC000\u2202\u0338lint;\u6A14\u0180;ce\u0C92\u2B70\u2B73u\xE5\u0CA5\u0100;c\u0C98\u2B78\u0100;e\u0C92\u2B7D\xF1\u0C98\u0200Aait\u2B88\u2B8B\u2B9D\u2BA7r\xF2\u2988rr\u0180;cw\u2B94\u2B95\u2B99\u619B;\uC000\u2933\u0338;\uC000\u219D\u0338ghtarrow\xBB\u2B95ri\u0100;e\u0CCB\u0CD6\u0380chimpqu\u2BBD\u2BCD\u2BD9\u2B04\u0B78\u2BE4\u2BEF\u0200;cer\u0D32\u2BC6\u0D37\u2BC9u\xE5\u0D45;\uC000\u{1D4C3}ort\u026D\u2B05\0\0\u2BD6ar\xE1\u2B56m\u0100;e\u0D6E\u2BDF\u0100;q\u0D74\u0D73su\u0100bp\u2BEB\u2BED\xE5\u0CF8\xE5\u0D0B\u0180bcp\u2BF6\u2C11\u2C19\u0200;Ees\u2BFF\u2C00\u0D22\u2C04\u6284;\uC000\u2AC5\u0338et\u0100;e\u0D1B\u2C0Bq\u0100;q\u0D23\u2C00c\u0100;e\u0D32\u2C17\xF1\u0D38\u0200;Ees\u2C22\u2C23\u0D5F\u2C27\u6285;\uC000\u2AC6\u0338et\u0100;e\u0D58\u2C2Eq\u0100;q\u0D60\u2C23\u0200gilr\u2C3D\u2C3F\u2C45\u2C47\xEC\u0BD7lde\u803B\xF1\u40F1\xE7\u0C43iangle\u0100lr\u2C52\u2C5Ceft\u0100;e\u0C1A\u2C5A\xF1\u0C26ight\u0100;e\u0CCB\u2C65\xF1\u0CD7\u0100;m\u2C6C\u2C6D\u43BD\u0180;es\u2C74\u2C75\u2C79\u4023ro;\u6116p;\u6007\u0480DHadgilrs\u2C8F\u2C94\u2C99\u2C9E\u2CA3\u2CB0\u2CB6\u2CD3\u2CE3ash;\u62ADarr;\u6904p;\uC000\u224D\u20D2ash;\u62AC\u0100et\u2CA8\u2CAC;\uC000\u2265\u20D2;\uC000>\u20D2nfin;\u69DE\u0180Aet\u2CBD\u2CC1\u2CC5rr;\u6902;\uC000\u2264\u20D2\u0100;r\u2CCA\u2CCD\uC000<\u20D2ie;\uC000\u22B4\u20D2\u0100At\u2CD8\u2CDCrr;\u6903rie;\uC000\u22B5\u20D2im;\uC000\u223C\u20D2\u0180Aan\u2CF0\u2CF4\u2D02rr;\u61D6r\u0100hr\u2CFA\u2CFDk;\u6923\u0100;o\u13E7\u13E5ear;\u6927\u1253\u1A95\0\0\0\0\0\0\0\0\0\0\0\0\0\u2D2D\0\u2D38\u2D48\u2D60\u2D65\u2D72\u2D84\u1B07\0\0\u2D8D\u2DAB\0\u2DC8\u2DCE\0\u2DDC\u2E19\u2E2B\u2E3E\u2E43\u0100cs\u2D31\u1A97ute\u803B\xF3\u40F3\u0100iy\u2D3C\u2D45r\u0100;c\u1A9E\u2D42\u803B\xF4\u40F4;\u443E\u0280abios\u1AA0\u2D52\u2D57\u01C8\u2D5Alac;\u4151v;\u6A38old;\u69BClig;\u4153\u0100cr\u2D69\u2D6Dir;\u69BF;\uC000\u{1D52C}\u036F\u2D79\0\0\u2D7C\0\u2D82n;\u42DBave\u803B\xF2\u40F2;\u69C1\u0100bm\u2D88\u0DF4ar;\u69B5\u0200acit\u2D95\u2D98\u2DA5\u2DA8r\xF2\u1A80\u0100ir\u2D9D\u2DA0r;\u69BEoss;\u69BBn\xE5\u0E52;\u69C0\u0180aei\u2DB1\u2DB5\u2DB9cr;\u414Dga;\u43C9\u0180cdn\u2DC0\u2DC5\u01CDron;\u43BF;\u69B6pf;\uC000\u{1D560}\u0180ael\u2DD4\u2DD7\u01D2r;\u69B7rp;\u69B9\u0380;adiosv\u2DEA\u2DEB\u2DEE\u2E08\u2E0D\u2E10\u2E16\u6228r\xF2\u1A86\u0200;efm\u2DF7\u2DF8\u2E02\u2E05\u6A5Dr\u0100;o\u2DFE\u2DFF\u6134f\xBB\u2DFF\u803B\xAA\u40AA\u803B\xBA\u40BAgof;\u62B6r;\u6A56lope;\u6A57;\u6A5B\u0180clo\u2E1F\u2E21\u2E27\xF2\u2E01ash\u803B\xF8\u40F8l;\u6298i\u016C\u2E2F\u2E34de\u803B\xF5\u40F5es\u0100;a\u01DB\u2E3As;\u6A36ml\u803B\xF6\u40F6bar;\u633D\u0AE1\u2E5E\0\u2E7D\0\u2E80\u2E9D\0\u2EA2\u2EB9\0\0\u2ECB\u0E9C\0\u2F13\0\0\u2F2B\u2FBC\0\u2FC8r\u0200;ast\u0403\u2E67\u2E72\u0E85\u8100\xB6;l\u2E6D\u2E6E\u40B6le\xEC\u0403\u0269\u2E78\0\0\u2E7Bm;\u6AF3;\u6AFDy;\u443Fr\u0280cimpt\u2E8B\u2E8F\u2E93\u1865\u2E97nt;\u4025od;\u402Eil;\u6030enk;\u6031r;\uC000\u{1D52D}\u0180imo\u2EA8\u2EB0\u2EB4\u0100;v\u2EAD\u2EAE\u43C6;\u43D5ma\xF4\u0A76ne;\u660E\u0180;tv\u2EBF\u2EC0\u2EC8\u43C0chfork\xBB\u1FFD;\u43D6\u0100au\u2ECF\u2EDFn\u0100ck\u2ED5\u2EDDk\u0100;h\u21F4\u2EDB;\u610E\xF6\u21F4s\u0480;abcdemst\u2EF3\u2EF4\u1908\u2EF9\u2EFD\u2F04\u2F06\u2F0A\u2F0E\u402Bcir;\u6A23ir;\u6A22\u0100ou\u1D40\u2F02;\u6A25;\u6A72n\u80BB\xB1\u0E9Dim;\u6A26wo;\u6A27\u0180ipu\u2F19\u2F20\u2F25ntint;\u6A15f;\uC000\u{1D561}nd\u803B\xA3\u40A3\u0500;Eaceinosu\u0EC8\u2F3F\u2F41\u2F44\u2F47\u2F81\u2F89\u2F92\u2F7E\u2FB6;\u6AB3p;\u6AB7u\xE5\u0ED9\u0100;c\u0ECE\u2F4C\u0300;acens\u0EC8\u2F59\u2F5F\u2F66\u2F68\u2F7Eppro\xF8\u2F43urlye\xF1\u0ED9\xF1\u0ECE\u0180aes\u2F6F\u2F76\u2F7Approx;\u6AB9qq;\u6AB5im;\u62E8i\xED\u0EDFme\u0100;s\u2F88\u0EAE\u6032\u0180Eas\u2F78\u2F90\u2F7A\xF0\u2F75\u0180dfp\u0EEC\u2F99\u2FAF\u0180als\u2FA0\u2FA5\u2FAAlar;\u632Eine;\u6312urf;\u6313\u0100;t\u0EFB\u2FB4\xEF\u0EFBrel;\u62B0\u0100ci\u2FC0\u2FC5r;\uC000\u{1D4C5};\u43C8ncsp;\u6008\u0300fiopsu\u2FDA\u22E2\u2FDF\u2FE5\u2FEB\u2FF1r;\uC000\u{1D52E}pf;\uC000\u{1D562}rime;\u6057cr;\uC000\u{1D4C6}\u0180aeo\u2FF8\u3009\u3013t\u0100ei\u2FFE\u3005rnion\xF3\u06B0nt;\u6A16st\u0100;e\u3010\u3011\u403F\xF1\u1F19\xF4\u0F14\u0A80ABHabcdefhilmnoprstux\u3040\u3051\u3055\u3059\u30E0\u310E\u312B\u3147\u3162\u3172\u318E\u3206\u3215\u3224\u3229\u3258\u326E\u3272\u3290\u32B0\u32B7\u0180art\u3047\u304A\u304Cr\xF2\u10B3\xF2\u03DDail;\u691Car\xF2\u1C65ar;\u6964\u0380cdenqrt\u3068\u3075\u3078\u307F\u308F\u3094\u30CC\u0100eu\u306D\u3071;\uC000\u223D\u0331te;\u4155i\xE3\u116Emptyv;\u69B3g\u0200;del\u0FD1\u3089\u308B\u308D;\u6992;\u69A5\xE5\u0FD1uo\u803B\xBB\u40BBr\u0580;abcfhlpstw\u0FDC\u30AC\u30AF\u30B7\u30B9\u30BC\u30BE\u30C0\u30C3\u30C7\u30CAp;\u6975\u0100;f\u0FE0\u30B4s;\u6920;\u6933s;\u691E\xEB\u225D\xF0\u272El;\u6945im;\u6974l;\u61A3;\u619D\u0100ai\u30D1\u30D5il;\u691Ao\u0100;n\u30DB\u30DC\u6236al\xF3\u0F1E\u0180abr\u30E7\u30EA\u30EEr\xF2\u17E5rk;\u6773\u0100ak\u30F3\u30FDc\u0100ek\u30F9\u30FB;\u407D;\u405D\u0100es\u3102\u3104;\u698Cl\u0100du\u310A\u310C;\u698E;\u6990\u0200aeuy\u3117\u311C\u3127\u3129ron;\u4159\u0100di\u3121\u3125il;\u4157\xEC\u0FF2\xE2\u30FA;\u4440\u0200clqs\u3134\u3137\u313D\u3144a;\u6937dhar;\u6969uo\u0100;r\u020E\u020Dh;\u61B3\u0180acg\u314E\u315F\u0F44l\u0200;ips\u0F78\u3158\u315B\u109Cn\xE5\u10BBar\xF4\u0FA9t;\u65AD\u0180ilr\u3169\u1023\u316Esht;\u697D;\uC000\u{1D52F}\u0100ao\u3177\u3186r\u0100du\u317D\u317F\xBB\u047B\u0100;l\u1091\u3184;\u696C\u0100;v\u318B\u318C\u43C1;\u43F1\u0180gns\u3195\u31F9\u31FCht\u0300ahlrst\u31A4\u31B0\u31C2\u31D8\u31E4\u31EErrow\u0100;t\u0FDC\u31ADa\xE9\u30C8arpoon\u0100du\u31BB\u31BFow\xEE\u317Ep\xBB\u1092eft\u0100ah\u31CA\u31D0rrow\xF3\u0FEAarpoon\xF3\u0551ightarrows;\u61C9quigarro\xF7\u30CBhreetimes;\u62CCg;\u42DAingdotse\xF1\u1F32\u0180ahm\u320D\u3210\u3213r\xF2\u0FEAa\xF2\u0551;\u600Foust\u0100;a\u321E\u321F\u63B1che\xBB\u321Fmid;\u6AEE\u0200abpt\u3232\u323D\u3240\u3252\u0100nr\u3237\u323Ag;\u67EDr;\u61FEr\xEB\u1003\u0180afl\u3247\u324A\u324Er;\u6986;\uC000\u{1D563}us;\u6A2Eimes;\u6A35\u0100ap\u325D\u3267r\u0100;g\u3263\u3264\u4029t;\u6994olint;\u6A12ar\xF2\u31E3\u0200achq\u327B\u3280\u10BC\u3285quo;\u603Ar;\uC000\u{1D4C7}\u0100bu\u30FB\u328Ao\u0100;r\u0214\u0213\u0180hir\u3297\u329B\u32A0re\xE5\u31F8mes;\u62CAi\u0200;efl\u32AA\u1059\u1821\u32AB\u65B9tri;\u69CEluhar;\u6968;\u611E\u0D61\u32D5\u32DB\u32DF\u332C\u3338\u3371\0\u337A\u33A4\0\0\u33EC\u33F0\0\u3428\u3448\u345A\u34AD\u34B1\u34CA\u34F1\0\u3616\0\0\u3633cute;\u415Bqu\xEF\u27BA\u0500;Eaceinpsy\u11ED\u32F3\u32F5\u32FF\u3302\u330B\u330F\u331F\u3326\u3329;\u6AB4\u01F0\u32FA\0\u32FC;\u6AB8on;\u4161u\xE5\u11FE\u0100;d\u11F3\u3307il;\u415Frc;\u415D\u0180Eas\u3316\u3318\u331B;\u6AB6p;\u6ABAim;\u62E9olint;\u6A13i\xED\u1204;\u4441ot\u0180;be\u3334\u1D47\u3335\u62C5;\u6A66\u0380Aacmstx\u3346\u334A\u3357\u335B\u335E\u3363\u336Drr;\u61D8r\u0100hr\u3350\u3352\xEB\u2228\u0100;o\u0A36\u0A34t\u803B\xA7\u40A7i;\u403Bwar;\u6929m\u0100in\u3369\xF0nu\xF3\xF1t;\u6736r\u0100;o\u3376\u2055\uC000\u{1D530}\u0200acoy\u3382\u3386\u3391\u33A0rp;\u666F\u0100hy\u338B\u338Fcy;\u4449;\u4448rt\u026D\u3399\0\0\u339Ci\xE4\u1464ara\xEC\u2E6F\u803B\xAD\u40AD\u0100gm\u33A8\u33B4ma\u0180;fv\u33B1\u33B2\u33B2\u43C3;\u43C2\u0400;deglnpr\u12AB\u33C5\u33C9\u33CE\u33D6\u33DE\u33E1\u33E6ot;\u6A6A\u0100;q\u12B1\u12B0\u0100;E\u33D3\u33D4\u6A9E;\u6AA0\u0100;E\u33DB\u33DC\u6A9D;\u6A9Fe;\u6246lus;\u6A24arr;\u6972ar\xF2\u113D\u0200aeit\u33F8\u3408\u340F\u3417\u0100ls\u33FD\u3404lsetm\xE9\u336Ahp;\u6A33parsl;\u69E4\u0100dl\u1463\u3414e;\u6323\u0100;e\u341C\u341D\u6AAA\u0100;s\u3422\u3423\u6AAC;\uC000\u2AAC\uFE00\u0180flp\u342E\u3433\u3442tcy;\u444C\u0100;b\u3438\u3439\u402F\u0100;a\u343E\u343F\u69C4r;\u633Ff;\uC000\u{1D564}a\u0100dr\u344D\u0402es\u0100;u\u3454\u3455\u6660it\xBB\u3455\u0180csu\u3460\u3479\u349F\u0100au\u3465\u346Fp\u0100;s\u1188\u346B;\uC000\u2293\uFE00p\u0100;s\u11B4\u3475;\uC000\u2294\uFE00u\u0100bp\u347F\u348F\u0180;es\u1197\u119C\u3486et\u0100;e\u1197\u348D\xF1\u119D\u0180;es\u11A8\u11AD\u3496et\u0100;e\u11A8\u349D\xF1\u11AE\u0180;af\u117B\u34A6\u05B0r\u0165\u34AB\u05B1\xBB\u117Car\xF2\u1148\u0200cemt\u34B9\u34BE\u34C2\u34C5r;\uC000\u{1D4C8}tm\xEE\xF1i\xEC\u3415ar\xE6\u11BE\u0100ar\u34CE\u34D5r\u0100;f\u34D4\u17BF\u6606\u0100an\u34DA\u34EDight\u0100ep\u34E3\u34EApsilo\xEE\u1EE0h\xE9\u2EAFs\xBB\u2852\u0280bcmnp\u34FB\u355E\u1209\u358B\u358E\u0480;Edemnprs\u350E\u350F\u3511\u3515\u351E\u3523\u352C\u3531\u3536\u6282;\u6AC5ot;\u6ABD\u0100;d\u11DA\u351Aot;\u6AC3ult;\u6AC1\u0100Ee\u3528\u352A;\u6ACB;\u628Alus;\u6ABFarr;\u6979\u0180eiu\u353D\u3552\u3555t\u0180;en\u350E\u3545\u354Bq\u0100;q\u11DA\u350Feq\u0100;q\u352B\u3528m;\u6AC7\u0100bp\u355A\u355C;\u6AD5;\u6AD3c\u0300;acens\u11ED\u356C\u3572\u3579\u357B\u3326ppro\xF8\u32FAurlye\xF1\u11FE\xF1\u11F3\u0180aes\u3582\u3588\u331Bppro\xF8\u331Aq\xF1\u3317g;\u666A\u0680123;Edehlmnps\u35A9\u35AC\u35AF\u121C\u35B2\u35B4\u35C0\u35C9\u35D5\u35DA\u35DF\u35E8\u35ED\u803B\xB9\u40B9\u803B\xB2\u40B2\u803B\xB3\u40B3;\u6AC6\u0100os\u35B9\u35BCt;\u6ABEub;\u6AD8\u0100;d\u1222\u35C5ot;\u6AC4s\u0100ou\u35CF\u35D2l;\u67C9b;\u6AD7arr;\u697Bult;\u6AC2\u0100Ee\u35E4\u35E6;\u6ACC;\u628Blus;\u6AC0\u0180eiu\u35F4\u3609\u360Ct\u0180;en\u121C\u35FC\u3602q\u0100;q\u1222\u35B2eq\u0100;q\u35E7\u35E4m;\u6AC8\u0100bp\u3611\u3613;\u6AD4;\u6AD6\u0180Aan\u361C\u3620\u362Drr;\u61D9r\u0100hr\u3626\u3628\xEB\u222E\u0100;o\u0A2B\u0A29war;\u692Alig\u803B\xDF\u40DF\u0BE1\u3651\u365D\u3660\u12CE\u3673\u3679\0\u367E\u36C2\0\0\0\0\0\u36DB\u3703\0\u3709\u376C\0\0\0\u3787\u0272\u3656\0\0\u365Bget;\u6316;\u43C4r\xEB\u0E5F\u0180aey\u3666\u366B\u3670ron;\u4165dil;\u4163;\u4442lrec;\u6315r;\uC000\u{1D531}\u0200eiko\u3686\u369D\u36B5\u36BC\u01F2\u368B\0\u3691e\u01004f\u1284\u1281a\u0180;sv\u3698\u3699\u369B\u43B8ym;\u43D1\u0100cn\u36A2\u36B2k\u0100as\u36A8\u36AEppro\xF8\u12C1im\xBB\u12ACs\xF0\u129E\u0100as\u36BA\u36AE\xF0\u12C1rn\u803B\xFE\u40FE\u01EC\u031F\u36C6\u22E7es\u8180\xD7;bd\u36CF\u36D0\u36D8\u40D7\u0100;a\u190F\u36D5r;\u6A31;\u6A30\u0180eps\u36E1\u36E3\u3700\xE1\u2A4D\u0200;bcf\u0486\u36EC\u36F0\u36F4ot;\u6336ir;\u6AF1\u0100;o\u36F9\u36FC\uC000\u{1D565}rk;\u6ADA\xE1\u3362rime;\u6034\u0180aip\u370F\u3712\u3764d\xE5\u1248\u0380adempst\u3721\u374D\u3740\u3751\u3757\u375C\u375Fngle\u0280;dlqr\u3730\u3731\u3736\u3740\u3742\u65B5own\xBB\u1DBBeft\u0100;e\u2800\u373E\xF1\u092E;\u625Cight\u0100;e\u32AA\u374B\xF1\u105Aot;\u65ECinus;\u6A3Alus;\u6A39b;\u69CDime;\u6A3Bezium;\u63E2\u0180cht\u3772\u377D\u3781\u0100ry\u3777\u377B;\uC000\u{1D4C9};\u4446cy;\u445Brok;\u4167\u0100io\u378B\u378Ex\xF4\u1777head\u0100lr\u3797\u37A0eftarro\xF7\u084Fightarrow\xBB\u0F5D\u0900AHabcdfghlmoprstuw\u37D0\u37D3\u37D7\u37E4\u37F0\u37FC\u380E\u381C\u3823\u3834\u3851\u385D\u386B\u38A9\u38CC\u38D2\u38EA\u38F6r\xF2\u03EDar;\u6963\u0100cr\u37DC\u37E2ute\u803B\xFA\u40FA\xF2\u1150r\u01E3\u37EA\0\u37EDy;\u445Eve;\u416D\u0100iy\u37F5\u37FArc\u803B\xFB\u40FB;\u4443\u0180abh\u3803\u3806\u380Br\xF2\u13ADlac;\u4171a\xF2\u13C3\u0100ir\u3813\u3818sht;\u697E;\uC000\u{1D532}rave\u803B\xF9\u40F9\u0161\u3827\u3831r\u0100lr\u382C\u382E\xBB\u0957\xBB\u1083lk;\u6580\u0100ct\u3839\u384D\u026F\u383F\0\0\u384Arn\u0100;e\u3845\u3846\u631Cr\xBB\u3846op;\u630Fri;\u65F8\u0100al\u3856\u385Acr;\u416B\u80BB\xA8\u0349\u0100gp\u3862\u3866on;\u4173f;\uC000\u{1D566}\u0300adhlsu\u114B\u3878\u387D\u1372\u3891\u38A0own\xE1\u13B3arpoon\u0100lr\u3888\u388Cef\xF4\u382Digh\xF4\u382Fi\u0180;hl\u3899\u389A\u389C\u43C5\xBB\u13FAon\xBB\u389Aparrows;\u61C8\u0180cit\u38B0\u38C4\u38C8\u026F\u38B6\0\0\u38C1rn\u0100;e\u38BC\u38BD\u631Dr\xBB\u38BDop;\u630Eng;\u416Fri;\u65F9cr;\uC000\u{1D4CA}\u0180dir\u38D9\u38DD\u38E2ot;\u62F0lde;\u4169i\u0100;f\u3730\u38E8\xBB\u1813\u0100am\u38EF\u38F2r\xF2\u38A8l\u803B\xFC\u40FCangle;\u69A7\u0780ABDacdeflnoprsz\u391C\u391F\u3929\u392D\u39B5\u39B8\u39BD\u39DF\u39E4\u39E8\u39F3\u39F9\u39FD\u3A01\u3A20r\xF2\u03F7ar\u0100;v\u3926\u3927\u6AE8;\u6AE9as\xE8\u03E1\u0100nr\u3932\u3937grt;\u699C\u0380eknprst\u34E3\u3946\u394B\u3952\u395D\u3964\u3996app\xE1\u2415othin\xE7\u1E96\u0180hir\u34EB\u2EC8\u3959op\xF4\u2FB5\u0100;h\u13B7\u3962\xEF\u318D\u0100iu\u3969\u396Dgm\xE1\u33B3\u0100bp\u3972\u3984setneq\u0100;q\u397D\u3980\uC000\u228A\uFE00;\uC000\u2ACB\uFE00setneq\u0100;q\u398F\u3992\uC000\u228B\uFE00;\uC000\u2ACC\uFE00\u0100hr\u399B\u399Fet\xE1\u369Ciangle\u0100lr\u39AA\u39AFeft\xBB\u0925ight\xBB\u1051y;\u4432ash\xBB\u1036\u0180elr\u39C4\u39D2\u39D7\u0180;be\u2DEA\u39CB\u39CFar;\u62BBq;\u625Alip;\u62EE\u0100bt\u39DC\u1468a\xF2\u1469r;\uC000\u{1D533}tr\xE9\u39AEsu\u0100bp\u39EF\u39F1\xBB\u0D1C\xBB\u0D59pf;\uC000\u{1D567}ro\xF0\u0EFBtr\xE9\u39B4\u0100cu\u3A06\u3A0Br;\uC000\u{1D4CB}\u0100bp\u3A10\u3A18n\u0100Ee\u3980\u3A16\xBB\u397En\u0100Ee\u3992\u3A1E\xBB\u3990igzag;\u699A\u0380cefoprs\u3A36\u3A3B\u3A56\u3A5B\u3A54\u3A61\u3A6Airc;\u4175\u0100di\u3A40\u3A51\u0100bg\u3A45\u3A49ar;\u6A5Fe\u0100;q\u15FA\u3A4F;\u6259erp;\u6118r;\uC000\u{1D534}pf;\uC000\u{1D568}\u0100;e\u1479\u3A66at\xE8\u1479cr;\uC000\u{1D4CC}\u0AE3\u178E\u3A87\0\u3A8B\0\u3A90\u3A9B\0\0\u3A9D\u3AA8\u3AAB\u3AAF\0\0\u3AC3\u3ACE\0\u3AD8\u17DC\u17DFtr\xE9\u17D1r;\uC000\u{1D535}\u0100Aa\u3A94\u3A97r\xF2\u03C3r\xF2\u09F6;\u43BE\u0100Aa\u3AA1\u3AA4r\xF2\u03B8r\xF2\u09EBa\xF0\u2713is;\u62FB\u0180dpt\u17A4\u3AB5\u3ABE\u0100fl\u3ABA\u17A9;\uC000\u{1D569}im\xE5\u17B2\u0100Aa\u3AC7\u3ACAr\xF2\u03CEr\xF2\u0A01\u0100cq\u3AD2\u17B8r;\uC000\u{1D4CD}\u0100pt\u17D6\u3ADCr\xE9\u17D4\u0400acefiosu\u3AF0\u3AFD\u3B08\u3B0C\u3B11\u3B15\u3B1B\u3B21c\u0100uy\u3AF6\u3AFBte\u803B\xFD\u40FD;\u444F\u0100iy\u3B02\u3B06rc;\u4177;\u444Bn\u803B\xA5\u40A5r;\uC000\u{1D536}cy;\u4457pf;\uC000\u{1D56A}cr;\uC000\u{1D4CE}\u0100cm\u3B26\u3B29y;\u444El\u803B\xFF\u40FF\u0500acdefhiosw\u3B42\u3B48\u3B54\u3B58\u3B64\u3B69\u3B6D\u3B74\u3B7A\u3B80cute;\u417A\u0100ay\u3B4D\u3B52ron;\u417E;\u4437ot;\u417C\u0100et\u3B5D\u3B61tr\xE6\u155Fa;\u43B6r;\uC000\u{1D537}cy;\u4436grarr;\u61DDpf;\uC000\u{1D56B}cr;\uC000\u{1D4CF}\u0100jn\u3B85\u3B87;\u600Dj;\u600C'.split("").map((c) => c.charCodeAt(0))
);

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/generated/decode-data-xml.js
var decode_data_xml_default = new Uint16Array(
  // prettier-ignore
  "\u0200aglq	\x1B\u026D\0\0p;\u4026os;\u4027t;\u403Et;\u403Cuot;\u4022".split("").map((c) => c.charCodeAt(0))
);

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/decode_codepoint.js
var _a;
var decodeMap = /* @__PURE__ */ new Map([
  [0, 65533],
  // C1 Unicode control character reference replacements
  [128, 8364],
  [130, 8218],
  [131, 402],
  [132, 8222],
  [133, 8230],
  [134, 8224],
  [135, 8225],
  [136, 710],
  [137, 8240],
  [138, 352],
  [139, 8249],
  [140, 338],
  [142, 381],
  [145, 8216],
  [146, 8217],
  [147, 8220],
  [148, 8221],
  [149, 8226],
  [150, 8211],
  [151, 8212],
  [152, 732],
  [153, 8482],
  [154, 353],
  [155, 8250],
  [156, 339],
  [158, 382],
  [159, 376]
]);
var fromCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, node/no-unsupported-features/es-builtins
  (_a = String.fromCodePoint) !== null && _a !== void 0 ? _a : function(codePoint) {
    let output = "";
    if (codePoint > 65535) {
      codePoint -= 65536;
      output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
      codePoint = 56320 | codePoint & 1023;
    }
    output += String.fromCharCode(codePoint);
    return output;
  }
);
function replaceCodePoint(codePoint) {
  var _a2;
  if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
    return 65533;
  }
  return (_a2 = decodeMap.get(codePoint)) !== null && _a2 !== void 0 ? _a2 : codePoint;
}

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/decode.js
var CharCodes;
(function(CharCodes3) {
  CharCodes3[CharCodes3["NUM"] = 35] = "NUM";
  CharCodes3[CharCodes3["SEMI"] = 59] = "SEMI";
  CharCodes3[CharCodes3["EQUALS"] = 61] = "EQUALS";
  CharCodes3[CharCodes3["ZERO"] = 48] = "ZERO";
  CharCodes3[CharCodes3["NINE"] = 57] = "NINE";
  CharCodes3[CharCodes3["LOWER_A"] = 97] = "LOWER_A";
  CharCodes3[CharCodes3["LOWER_F"] = 102] = "LOWER_F";
  CharCodes3[CharCodes3["LOWER_X"] = 120] = "LOWER_X";
  CharCodes3[CharCodes3["LOWER_Z"] = 122] = "LOWER_Z";
  CharCodes3[CharCodes3["UPPER_A"] = 65] = "UPPER_A";
  CharCodes3[CharCodes3["UPPER_F"] = 70] = "UPPER_F";
  CharCodes3[CharCodes3["UPPER_Z"] = 90] = "UPPER_Z";
})(CharCodes || (CharCodes = {}));
var TO_LOWER_BIT = 32;
var BinTrieFlags;
(function(BinTrieFlags2) {
  BinTrieFlags2[BinTrieFlags2["VALUE_LENGTH"] = 49152] = "VALUE_LENGTH";
  BinTrieFlags2[BinTrieFlags2["BRANCH_LENGTH"] = 16256] = "BRANCH_LENGTH";
  BinTrieFlags2[BinTrieFlags2["JUMP_TABLE"] = 127] = "JUMP_TABLE";
})(BinTrieFlags || (BinTrieFlags = {}));
function isNumber(code) {
  return code >= CharCodes.ZERO && code <= CharCodes.NINE;
}
function isHexadecimalCharacter(code) {
  return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_F || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_F;
}
function isAsciiAlphaNumeric(code) {
  return code >= CharCodes.UPPER_A && code <= CharCodes.UPPER_Z || code >= CharCodes.LOWER_A && code <= CharCodes.LOWER_Z || isNumber(code);
}
function isEntityInAttributeInvalidEnd(code) {
  return code === CharCodes.EQUALS || isAsciiAlphaNumeric(code);
}
var EntityDecoderState;
(function(EntityDecoderState2) {
  EntityDecoderState2[EntityDecoderState2["EntityStart"] = 0] = "EntityStart";
  EntityDecoderState2[EntityDecoderState2["NumericStart"] = 1] = "NumericStart";
  EntityDecoderState2[EntityDecoderState2["NumericDecimal"] = 2] = "NumericDecimal";
  EntityDecoderState2[EntityDecoderState2["NumericHex"] = 3] = "NumericHex";
  EntityDecoderState2[EntityDecoderState2["NamedEntity"] = 4] = "NamedEntity";
})(EntityDecoderState || (EntityDecoderState = {}));
var DecodingMode;
(function(DecodingMode2) {
  DecodingMode2[DecodingMode2["Legacy"] = 0] = "Legacy";
  DecodingMode2[DecodingMode2["Strict"] = 1] = "Strict";
  DecodingMode2[DecodingMode2["Attribute"] = 2] = "Attribute";
})(DecodingMode || (DecodingMode = {}));
var EntityDecoder = class {
  constructor(decodeTree, emitCodePoint, errors) {
    this.decodeTree = decodeTree;
    this.emitCodePoint = emitCodePoint;
    this.errors = errors;
    this.state = EntityDecoderState.EntityStart;
    this.consumed = 1;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.decodeMode = DecodingMode.Strict;
  }
  /** Resets the instance to make it reusable. */
  startEntity(decodeMode) {
    this.decodeMode = decodeMode;
    this.state = EntityDecoderState.EntityStart;
    this.result = 0;
    this.treeIndex = 0;
    this.excess = 1;
    this.consumed = 1;
  }
  /**
   * Write an entity to the decoder. This can be called multiple times with partial entities.
   * If the entity is incomplete, the decoder will return -1.
   *
   * Mirrors the implementation of `getDecoder`, but with the ability to stop decoding if the
   * entity is incomplete, and resume when the next string is written.
   *
   * @param string The string containing the entity (or a continuation of the entity).
   * @param offset The offset at which the entity begins. Should be 0 if this is not the first call.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  write(str, offset) {
    switch (this.state) {
      case EntityDecoderState.EntityStart: {
        if (str.charCodeAt(offset) === CharCodes.NUM) {
          this.state = EntityDecoderState.NumericStart;
          this.consumed += 1;
          return this.stateNumericStart(str, offset + 1);
        }
        this.state = EntityDecoderState.NamedEntity;
        return this.stateNamedEntity(str, offset);
      }
      case EntityDecoderState.NumericStart: {
        return this.stateNumericStart(str, offset);
      }
      case EntityDecoderState.NumericDecimal: {
        return this.stateNumericDecimal(str, offset);
      }
      case EntityDecoderState.NumericHex: {
        return this.stateNumericHex(str, offset);
      }
      case EntityDecoderState.NamedEntity: {
        return this.stateNamedEntity(str, offset);
      }
    }
  }
  /**
   * Switches between the numeric decimal and hexadecimal states.
   *
   * Equivalent to the `Numeric character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericStart(str, offset) {
    if (offset >= str.length) {
      return -1;
    }
    if ((str.charCodeAt(offset) | TO_LOWER_BIT) === CharCodes.LOWER_X) {
      this.state = EntityDecoderState.NumericHex;
      this.consumed += 1;
      return this.stateNumericHex(str, offset + 1);
    }
    this.state = EntityDecoderState.NumericDecimal;
    return this.stateNumericDecimal(str, offset);
  }
  addToNumericResult(str, start, end2, base) {
    if (start !== end2) {
      const digitCount = end2 - start;
      this.result = this.result * Math.pow(base, digitCount) + parseInt(str.substr(start, digitCount), base);
      this.consumed += digitCount;
    }
  }
  /**
   * Parses a hexadecimal numeric entity.
   *
   * Equivalent to the `Hexademical character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericHex(str, offset) {
    const startIdx = offset;
    while (offset < str.length) {
      const char = str.charCodeAt(offset);
      if (isNumber(char) || isHexadecimalCharacter(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str, startIdx, offset, 16);
        return this.emitNumericEntity(char, 3);
      }
    }
    this.addToNumericResult(str, startIdx, offset, 16);
    return -1;
  }
  /**
   * Parses a decimal numeric entity.
   *
   * Equivalent to the `Decimal character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNumericDecimal(str, offset) {
    const startIdx = offset;
    while (offset < str.length) {
      const char = str.charCodeAt(offset);
      if (isNumber(char)) {
        offset += 1;
      } else {
        this.addToNumericResult(str, startIdx, offset, 10);
        return this.emitNumericEntity(char, 2);
      }
    }
    this.addToNumericResult(str, startIdx, offset, 10);
    return -1;
  }
  /**
   * Validate and emit a numeric entity.
   *
   * Implements the logic from the `Hexademical character reference start
   * state` and `Numeric character reference end state` in the HTML spec.
   *
   * @param lastCp The last code point of the entity. Used to see if the
   *               entity was terminated with a semicolon.
   * @param expectedLength The minimum number of characters that should be
   *                       consumed. Used to validate that at least one digit
   *                       was consumed.
   * @returns The number of characters that were consumed.
   */
  emitNumericEntity(lastCp, expectedLength) {
    var _a2;
    if (this.consumed <= expectedLength) {
      (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
      return 0;
    }
    if (lastCp === CharCodes.SEMI) {
      this.consumed += 1;
    } else if (this.decodeMode === DecodingMode.Strict) {
      return 0;
    }
    this.emitCodePoint(replaceCodePoint(this.result), this.consumed);
    if (this.errors) {
      if (lastCp !== CharCodes.SEMI) {
        this.errors.missingSemicolonAfterCharacterReference();
      }
      this.errors.validateNumericCharacterReference(this.result);
    }
    return this.consumed;
  }
  /**
   * Parses a named entity.
   *
   * Equivalent to the `Named character reference state` in the HTML spec.
   *
   * @param str The string containing the entity (or a continuation of the entity).
   * @param offset The current offset.
   * @returns The number of characters that were consumed, or -1 if the entity is incomplete.
   */
  stateNamedEntity(str, offset) {
    const { decodeTree } = this;
    let current = decodeTree[this.treeIndex];
    let valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
    for (; offset < str.length; offset++, this.excess++) {
      const char = str.charCodeAt(offset);
      this.treeIndex = determineBranch(decodeTree, current, this.treeIndex + Math.max(1, valueLength), char);
      if (this.treeIndex < 0) {
        return this.result === 0 || // If we are parsing an attribute
        this.decodeMode === DecodingMode.Attribute && // We shouldn't have consumed any characters after the entity,
        (valueLength === 0 || // And there should be no invalid characters.
        isEntityInAttributeInvalidEnd(char)) ? 0 : this.emitNotTerminatedNamedEntity();
      }
      current = decodeTree[this.treeIndex];
      valueLength = (current & BinTrieFlags.VALUE_LENGTH) >> 14;
      if (valueLength !== 0) {
        if (char === CharCodes.SEMI) {
          return this.emitNamedEntityData(this.treeIndex, valueLength, this.consumed + this.excess);
        }
        if (this.decodeMode !== DecodingMode.Strict) {
          this.result = this.treeIndex;
          this.consumed += this.excess;
          this.excess = 0;
        }
      }
    }
    return -1;
  }
  /**
   * Emit a named entity that was not terminated with a semicolon.
   *
   * @returns The number of characters consumed.
   */
  emitNotTerminatedNamedEntity() {
    var _a2;
    const { result, decodeTree } = this;
    const valueLength = (decodeTree[result] & BinTrieFlags.VALUE_LENGTH) >> 14;
    this.emitNamedEntityData(result, valueLength, this.consumed);
    (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.missingSemicolonAfterCharacterReference();
    return this.consumed;
  }
  /**
   * Emit a named entity.
   *
   * @param result The index of the entity in the decode tree.
   * @param valueLength The number of bytes in the entity.
   * @param consumed The number of characters consumed.
   *
   * @returns The number of characters consumed.
   */
  emitNamedEntityData(result, valueLength, consumed) {
    const { decodeTree } = this;
    this.emitCodePoint(valueLength === 1 ? decodeTree[result] & ~BinTrieFlags.VALUE_LENGTH : decodeTree[result + 1], consumed);
    if (valueLength === 3) {
      this.emitCodePoint(decodeTree[result + 2], consumed);
    }
    return consumed;
  }
  /**
   * Signal to the parser that the end of the input was reached.
   *
   * Remaining data will be emitted and relevant errors will be produced.
   *
   * @returns The number of characters consumed.
   */
  end() {
    var _a2;
    switch (this.state) {
      case EntityDecoderState.NamedEntity: {
        return this.result !== 0 && (this.decodeMode !== DecodingMode.Attribute || this.result === this.treeIndex) ? this.emitNotTerminatedNamedEntity() : 0;
      }
      // Otherwise, emit a numeric entity if we have one.
      case EntityDecoderState.NumericDecimal: {
        return this.emitNumericEntity(0, 2);
      }
      case EntityDecoderState.NumericHex: {
        return this.emitNumericEntity(0, 3);
      }
      case EntityDecoderState.NumericStart: {
        (_a2 = this.errors) === null || _a2 === void 0 ? void 0 : _a2.absenceOfDigitsInNumericCharacterReference(this.consumed);
        return 0;
      }
      case EntityDecoderState.EntityStart: {
        return 0;
      }
    }
  }
};
function getDecoder(decodeTree) {
  let ret = "";
  const decoder = new EntityDecoder(decodeTree, (str) => ret += fromCodePoint(str));
  return function decodeWithTrie(str, decodeMode) {
    let lastIndex = 0;
    let offset = 0;
    while ((offset = str.indexOf("&", offset)) >= 0) {
      ret += str.slice(lastIndex, offset);
      decoder.startEntity(decodeMode);
      const len = decoder.write(
        str,
        // Skip the "&"
        offset + 1
      );
      if (len < 0) {
        lastIndex = offset + decoder.end();
        break;
      }
      lastIndex = offset + len;
      offset = len === 0 ? lastIndex + 1 : lastIndex;
    }
    const result = ret + str.slice(lastIndex);
    ret = "";
    return result;
  };
}
function determineBranch(decodeTree, current, nodeIdx, char) {
  const branchCount = (current & BinTrieFlags.BRANCH_LENGTH) >> 7;
  const jumpOffset = current & BinTrieFlags.JUMP_TABLE;
  if (branchCount === 0) {
    return jumpOffset !== 0 && char === jumpOffset ? nodeIdx : -1;
  }
  if (jumpOffset) {
    const value = char - jumpOffset;
    return value < 0 || value >= branchCount ? -1 : decodeTree[nodeIdx + value] - 1;
  }
  let lo = nodeIdx;
  let hi = lo + branchCount - 1;
  while (lo <= hi) {
    const mid = lo + hi >>> 1;
    const midVal = decodeTree[mid];
    if (midVal < char) {
      lo = mid + 1;
    } else if (midVal > char) {
      hi = mid - 1;
    } else {
      return decodeTree[mid + branchCount];
    }
  }
  return -1;
}
var htmlDecoder = getDecoder(decode_data_html_default);
var xmlDecoder = getDecoder(decode_data_xml_default);

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/generated/encode-html.js
function restoreDiff(arr) {
  for (let i = 1; i < arr.length; i++) {
    arr[i][0] += arr[i - 1][0] + 1;
  }
  return arr;
}
var encode_html_default = new Map(/* @__PURE__ */ restoreDiff([[9, "&Tab;"], [0, "&NewLine;"], [22, "&excl;"], [0, "&quot;"], [0, "&num;"], [0, "&dollar;"], [0, "&percnt;"], [0, "&amp;"], [0, "&apos;"], [0, "&lpar;"], [0, "&rpar;"], [0, "&ast;"], [0, "&plus;"], [0, "&comma;"], [1, "&period;"], [0, "&sol;"], [10, "&colon;"], [0, "&semi;"], [0, { v: "&lt;", n: 8402, o: "&nvlt;" }], [0, { v: "&equals;", n: 8421, o: "&bne;" }], [0, { v: "&gt;", n: 8402, o: "&nvgt;" }], [0, "&quest;"], [0, "&commat;"], [26, "&lbrack;"], [0, "&bsol;"], [0, "&rbrack;"], [0, "&Hat;"], [0, "&lowbar;"], [0, "&DiacriticalGrave;"], [5, { n: 106, o: "&fjlig;" }], [20, "&lbrace;"], [0, "&verbar;"], [0, "&rbrace;"], [34, "&nbsp;"], [0, "&iexcl;"], [0, "&cent;"], [0, "&pound;"], [0, "&curren;"], [0, "&yen;"], [0, "&brvbar;"], [0, "&sect;"], [0, "&die;"], [0, "&copy;"], [0, "&ordf;"], [0, "&laquo;"], [0, "&not;"], [0, "&shy;"], [0, "&circledR;"], [0, "&macr;"], [0, "&deg;"], [0, "&PlusMinus;"], [0, "&sup2;"], [0, "&sup3;"], [0, "&acute;"], [0, "&micro;"], [0, "&para;"], [0, "&centerdot;"], [0, "&cedil;"], [0, "&sup1;"], [0, "&ordm;"], [0, "&raquo;"], [0, "&frac14;"], [0, "&frac12;"], [0, "&frac34;"], [0, "&iquest;"], [0, "&Agrave;"], [0, "&Aacute;"], [0, "&Acirc;"], [0, "&Atilde;"], [0, "&Auml;"], [0, "&angst;"], [0, "&AElig;"], [0, "&Ccedil;"], [0, "&Egrave;"], [0, "&Eacute;"], [0, "&Ecirc;"], [0, "&Euml;"], [0, "&Igrave;"], [0, "&Iacute;"], [0, "&Icirc;"], [0, "&Iuml;"], [0, "&ETH;"], [0, "&Ntilde;"], [0, "&Ograve;"], [0, "&Oacute;"], [0, "&Ocirc;"], [0, "&Otilde;"], [0, "&Ouml;"], [0, "&times;"], [0, "&Oslash;"], [0, "&Ugrave;"], [0, "&Uacute;"], [0, "&Ucirc;"], [0, "&Uuml;"], [0, "&Yacute;"], [0, "&THORN;"], [0, "&szlig;"], [0, "&agrave;"], [0, "&aacute;"], [0, "&acirc;"], [0, "&atilde;"], [0, "&auml;"], [0, "&aring;"], [0, "&aelig;"], [0, "&ccedil;"], [0, "&egrave;"], [0, "&eacute;"], [0, "&ecirc;"], [0, "&euml;"], [0, "&igrave;"], [0, "&iacute;"], [0, "&icirc;"], [0, "&iuml;"], [0, "&eth;"], [0, "&ntilde;"], [0, "&ograve;"], [0, "&oacute;"], [0, "&ocirc;"], [0, "&otilde;"], [0, "&ouml;"], [0, "&div;"], [0, "&oslash;"], [0, "&ugrave;"], [0, "&uacute;"], [0, "&ucirc;"], [0, "&uuml;"], [0, "&yacute;"], [0, "&thorn;"], [0, "&yuml;"], [0, "&Amacr;"], [0, "&amacr;"], [0, "&Abreve;"], [0, "&abreve;"], [0, "&Aogon;"], [0, "&aogon;"], [0, "&Cacute;"], [0, "&cacute;"], [0, "&Ccirc;"], [0, "&ccirc;"], [0, "&Cdot;"], [0, "&cdot;"], [0, "&Ccaron;"], [0, "&ccaron;"], [0, "&Dcaron;"], [0, "&dcaron;"], [0, "&Dstrok;"], [0, "&dstrok;"], [0, "&Emacr;"], [0, "&emacr;"], [2, "&Edot;"], [0, "&edot;"], [0, "&Eogon;"], [0, "&eogon;"], [0, "&Ecaron;"], [0, "&ecaron;"], [0, "&Gcirc;"], [0, "&gcirc;"], [0, "&Gbreve;"], [0, "&gbreve;"], [0, "&Gdot;"], [0, "&gdot;"], [0, "&Gcedil;"], [1, "&Hcirc;"], [0, "&hcirc;"], [0, "&Hstrok;"], [0, "&hstrok;"], [0, "&Itilde;"], [0, "&itilde;"], [0, "&Imacr;"], [0, "&imacr;"], [2, "&Iogon;"], [0, "&iogon;"], [0, "&Idot;"], [0, "&imath;"], [0, "&IJlig;"], [0, "&ijlig;"], [0, "&Jcirc;"], [0, "&jcirc;"], [0, "&Kcedil;"], [0, "&kcedil;"], [0, "&kgreen;"], [0, "&Lacute;"], [0, "&lacute;"], [0, "&Lcedil;"], [0, "&lcedil;"], [0, "&Lcaron;"], [0, "&lcaron;"], [0, "&Lmidot;"], [0, "&lmidot;"], [0, "&Lstrok;"], [0, "&lstrok;"], [0, "&Nacute;"], [0, "&nacute;"], [0, "&Ncedil;"], [0, "&ncedil;"], [0, "&Ncaron;"], [0, "&ncaron;"], [0, "&napos;"], [0, "&ENG;"], [0, "&eng;"], [0, "&Omacr;"], [0, "&omacr;"], [2, "&Odblac;"], [0, "&odblac;"], [0, "&OElig;"], [0, "&oelig;"], [0, "&Racute;"], [0, "&racute;"], [0, "&Rcedil;"], [0, "&rcedil;"], [0, "&Rcaron;"], [0, "&rcaron;"], [0, "&Sacute;"], [0, "&sacute;"], [0, "&Scirc;"], [0, "&scirc;"], [0, "&Scedil;"], [0, "&scedil;"], [0, "&Scaron;"], [0, "&scaron;"], [0, "&Tcedil;"], [0, "&tcedil;"], [0, "&Tcaron;"], [0, "&tcaron;"], [0, "&Tstrok;"], [0, "&tstrok;"], [0, "&Utilde;"], [0, "&utilde;"], [0, "&Umacr;"], [0, "&umacr;"], [0, "&Ubreve;"], [0, "&ubreve;"], [0, "&Uring;"], [0, "&uring;"], [0, "&Udblac;"], [0, "&udblac;"], [0, "&Uogon;"], [0, "&uogon;"], [0, "&Wcirc;"], [0, "&wcirc;"], [0, "&Ycirc;"], [0, "&ycirc;"], [0, "&Yuml;"], [0, "&Zacute;"], [0, "&zacute;"], [0, "&Zdot;"], [0, "&zdot;"], [0, "&Zcaron;"], [0, "&zcaron;"], [19, "&fnof;"], [34, "&imped;"], [63, "&gacute;"], [65, "&jmath;"], [142, "&circ;"], [0, "&caron;"], [16, "&breve;"], [0, "&DiacriticalDot;"], [0, "&ring;"], [0, "&ogon;"], [0, "&DiacriticalTilde;"], [0, "&dblac;"], [51, "&DownBreve;"], [127, "&Alpha;"], [0, "&Beta;"], [0, "&Gamma;"], [0, "&Delta;"], [0, "&Epsilon;"], [0, "&Zeta;"], [0, "&Eta;"], [0, "&Theta;"], [0, "&Iota;"], [0, "&Kappa;"], [0, "&Lambda;"], [0, "&Mu;"], [0, "&Nu;"], [0, "&Xi;"], [0, "&Omicron;"], [0, "&Pi;"], [0, "&Rho;"], [1, "&Sigma;"], [0, "&Tau;"], [0, "&Upsilon;"], [0, "&Phi;"], [0, "&Chi;"], [0, "&Psi;"], [0, "&ohm;"], [7, "&alpha;"], [0, "&beta;"], [0, "&gamma;"], [0, "&delta;"], [0, "&epsi;"], [0, "&zeta;"], [0, "&eta;"], [0, "&theta;"], [0, "&iota;"], [0, "&kappa;"], [0, "&lambda;"], [0, "&mu;"], [0, "&nu;"], [0, "&xi;"], [0, "&omicron;"], [0, "&pi;"], [0, "&rho;"], [0, "&sigmaf;"], [0, "&sigma;"], [0, "&tau;"], [0, "&upsi;"], [0, "&phi;"], [0, "&chi;"], [0, "&psi;"], [0, "&omega;"], [7, "&thetasym;"], [0, "&Upsi;"], [2, "&phiv;"], [0, "&piv;"], [5, "&Gammad;"], [0, "&digamma;"], [18, "&kappav;"], [0, "&rhov;"], [3, "&epsiv;"], [0, "&backepsilon;"], [10, "&IOcy;"], [0, "&DJcy;"], [0, "&GJcy;"], [0, "&Jukcy;"], [0, "&DScy;"], [0, "&Iukcy;"], [0, "&YIcy;"], [0, "&Jsercy;"], [0, "&LJcy;"], [0, "&NJcy;"], [0, "&TSHcy;"], [0, "&KJcy;"], [1, "&Ubrcy;"], [0, "&DZcy;"], [0, "&Acy;"], [0, "&Bcy;"], [0, "&Vcy;"], [0, "&Gcy;"], [0, "&Dcy;"], [0, "&IEcy;"], [0, "&ZHcy;"], [0, "&Zcy;"], [0, "&Icy;"], [0, "&Jcy;"], [0, "&Kcy;"], [0, "&Lcy;"], [0, "&Mcy;"], [0, "&Ncy;"], [0, "&Ocy;"], [0, "&Pcy;"], [0, "&Rcy;"], [0, "&Scy;"], [0, "&Tcy;"], [0, "&Ucy;"], [0, "&Fcy;"], [0, "&KHcy;"], [0, "&TScy;"], [0, "&CHcy;"], [0, "&SHcy;"], [0, "&SHCHcy;"], [0, "&HARDcy;"], [0, "&Ycy;"], [0, "&SOFTcy;"], [0, "&Ecy;"], [0, "&YUcy;"], [0, "&YAcy;"], [0, "&acy;"], [0, "&bcy;"], [0, "&vcy;"], [0, "&gcy;"], [0, "&dcy;"], [0, "&iecy;"], [0, "&zhcy;"], [0, "&zcy;"], [0, "&icy;"], [0, "&jcy;"], [0, "&kcy;"], [0, "&lcy;"], [0, "&mcy;"], [0, "&ncy;"], [0, "&ocy;"], [0, "&pcy;"], [0, "&rcy;"], [0, "&scy;"], [0, "&tcy;"], [0, "&ucy;"], [0, "&fcy;"], [0, "&khcy;"], [0, "&tscy;"], [0, "&chcy;"], [0, "&shcy;"], [0, "&shchcy;"], [0, "&hardcy;"], [0, "&ycy;"], [0, "&softcy;"], [0, "&ecy;"], [0, "&yucy;"], [0, "&yacy;"], [1, "&iocy;"], [0, "&djcy;"], [0, "&gjcy;"], [0, "&jukcy;"], [0, "&dscy;"], [0, "&iukcy;"], [0, "&yicy;"], [0, "&jsercy;"], [0, "&ljcy;"], [0, "&njcy;"], [0, "&tshcy;"], [0, "&kjcy;"], [1, "&ubrcy;"], [0, "&dzcy;"], [7074, "&ensp;"], [0, "&emsp;"], [0, "&emsp13;"], [0, "&emsp14;"], [1, "&numsp;"], [0, "&puncsp;"], [0, "&ThinSpace;"], [0, "&hairsp;"], [0, "&NegativeMediumSpace;"], [0, "&zwnj;"], [0, "&zwj;"], [0, "&lrm;"], [0, "&rlm;"], [0, "&dash;"], [2, "&ndash;"], [0, "&mdash;"], [0, "&horbar;"], [0, "&Verbar;"], [1, "&lsquo;"], [0, "&CloseCurlyQuote;"], [0, "&lsquor;"], [1, "&ldquo;"], [0, "&CloseCurlyDoubleQuote;"], [0, "&bdquo;"], [1, "&dagger;"], [0, "&Dagger;"], [0, "&bull;"], [2, "&nldr;"], [0, "&hellip;"], [9, "&permil;"], [0, "&pertenk;"], [0, "&prime;"], [0, "&Prime;"], [0, "&tprime;"], [0, "&backprime;"], [3, "&lsaquo;"], [0, "&rsaquo;"], [3, "&oline;"], [2, "&caret;"], [1, "&hybull;"], [0, "&frasl;"], [10, "&bsemi;"], [7, "&qprime;"], [7, { v: "&MediumSpace;", n: 8202, o: "&ThickSpace;" }], [0, "&NoBreak;"], [0, "&af;"], [0, "&InvisibleTimes;"], [0, "&ic;"], [72, "&euro;"], [46, "&tdot;"], [0, "&DotDot;"], [37, "&complexes;"], [2, "&incare;"], [4, "&gscr;"], [0, "&hamilt;"], [0, "&Hfr;"], [0, "&Hopf;"], [0, "&planckh;"], [0, "&hbar;"], [0, "&imagline;"], [0, "&Ifr;"], [0, "&lagran;"], [0, "&ell;"], [1, "&naturals;"], [0, "&numero;"], [0, "&copysr;"], [0, "&weierp;"], [0, "&Popf;"], [0, "&Qopf;"], [0, "&realine;"], [0, "&real;"], [0, "&reals;"], [0, "&rx;"], [3, "&trade;"], [1, "&integers;"], [2, "&mho;"], [0, "&zeetrf;"], [0, "&iiota;"], [2, "&bernou;"], [0, "&Cayleys;"], [1, "&escr;"], [0, "&Escr;"], [0, "&Fouriertrf;"], [1, "&Mellintrf;"], [0, "&order;"], [0, "&alefsym;"], [0, "&beth;"], [0, "&gimel;"], [0, "&daleth;"], [12, "&CapitalDifferentialD;"], [0, "&dd;"], [0, "&ee;"], [0, "&ii;"], [10, "&frac13;"], [0, "&frac23;"], [0, "&frac15;"], [0, "&frac25;"], [0, "&frac35;"], [0, "&frac45;"], [0, "&frac16;"], [0, "&frac56;"], [0, "&frac18;"], [0, "&frac38;"], [0, "&frac58;"], [0, "&frac78;"], [49, "&larr;"], [0, "&ShortUpArrow;"], [0, "&rarr;"], [0, "&darr;"], [0, "&harr;"], [0, "&updownarrow;"], [0, "&nwarr;"], [0, "&nearr;"], [0, "&LowerRightArrow;"], [0, "&LowerLeftArrow;"], [0, "&nlarr;"], [0, "&nrarr;"], [1, { v: "&rarrw;", n: 824, o: "&nrarrw;" }], [0, "&Larr;"], [0, "&Uarr;"], [0, "&Rarr;"], [0, "&Darr;"], [0, "&larrtl;"], [0, "&rarrtl;"], [0, "&LeftTeeArrow;"], [0, "&mapstoup;"], [0, "&map;"], [0, "&DownTeeArrow;"], [1, "&hookleftarrow;"], [0, "&hookrightarrow;"], [0, "&larrlp;"], [0, "&looparrowright;"], [0, "&harrw;"], [0, "&nharr;"], [1, "&lsh;"], [0, "&rsh;"], [0, "&ldsh;"], [0, "&rdsh;"], [1, "&crarr;"], [0, "&cularr;"], [0, "&curarr;"], [2, "&circlearrowleft;"], [0, "&circlearrowright;"], [0, "&leftharpoonup;"], [0, "&DownLeftVector;"], [0, "&RightUpVector;"], [0, "&LeftUpVector;"], [0, "&rharu;"], [0, "&DownRightVector;"], [0, "&dharr;"], [0, "&dharl;"], [0, "&RightArrowLeftArrow;"], [0, "&udarr;"], [0, "&LeftArrowRightArrow;"], [0, "&leftleftarrows;"], [0, "&upuparrows;"], [0, "&rightrightarrows;"], [0, "&ddarr;"], [0, "&leftrightharpoons;"], [0, "&Equilibrium;"], [0, "&nlArr;"], [0, "&nhArr;"], [0, "&nrArr;"], [0, "&DoubleLeftArrow;"], [0, "&DoubleUpArrow;"], [0, "&DoubleRightArrow;"], [0, "&dArr;"], [0, "&DoubleLeftRightArrow;"], [0, "&DoubleUpDownArrow;"], [0, "&nwArr;"], [0, "&neArr;"], [0, "&seArr;"], [0, "&swArr;"], [0, "&lAarr;"], [0, "&rAarr;"], [1, "&zigrarr;"], [6, "&larrb;"], [0, "&rarrb;"], [15, "&DownArrowUpArrow;"], [7, "&loarr;"], [0, "&roarr;"], [0, "&hoarr;"], [0, "&forall;"], [0, "&comp;"], [0, { v: "&part;", n: 824, o: "&npart;" }], [0, "&exist;"], [0, "&nexist;"], [0, "&empty;"], [1, "&Del;"], [0, "&Element;"], [0, "&NotElement;"], [1, "&ni;"], [0, "&notni;"], [2, "&prod;"], [0, "&coprod;"], [0, "&sum;"], [0, "&minus;"], [0, "&MinusPlus;"], [0, "&dotplus;"], [1, "&Backslash;"], [0, "&lowast;"], [0, "&compfn;"], [1, "&radic;"], [2, "&prop;"], [0, "&infin;"], [0, "&angrt;"], [0, { v: "&ang;", n: 8402, o: "&nang;" }], [0, "&angmsd;"], [0, "&angsph;"], [0, "&mid;"], [0, "&nmid;"], [0, "&DoubleVerticalBar;"], [0, "&NotDoubleVerticalBar;"], [0, "&and;"], [0, "&or;"], [0, { v: "&cap;", n: 65024, o: "&caps;" }], [0, { v: "&cup;", n: 65024, o: "&cups;" }], [0, "&int;"], [0, "&Int;"], [0, "&iiint;"], [0, "&conint;"], [0, "&Conint;"], [0, "&Cconint;"], [0, "&cwint;"], [0, "&ClockwiseContourIntegral;"], [0, "&awconint;"], [0, "&there4;"], [0, "&becaus;"], [0, "&ratio;"], [0, "&Colon;"], [0, "&dotminus;"], [1, "&mDDot;"], [0, "&homtht;"], [0, { v: "&sim;", n: 8402, o: "&nvsim;" }], [0, { v: "&backsim;", n: 817, o: "&race;" }], [0, { v: "&ac;", n: 819, o: "&acE;" }], [0, "&acd;"], [0, "&VerticalTilde;"], [0, "&NotTilde;"], [0, { v: "&eqsim;", n: 824, o: "&nesim;" }], [0, "&sime;"], [0, "&NotTildeEqual;"], [0, "&cong;"], [0, "&simne;"], [0, "&ncong;"], [0, "&ap;"], [0, "&nap;"], [0, "&ape;"], [0, { v: "&apid;", n: 824, o: "&napid;" }], [0, "&backcong;"], [0, { v: "&asympeq;", n: 8402, o: "&nvap;" }], [0, { v: "&bump;", n: 824, o: "&nbump;" }], [0, { v: "&bumpe;", n: 824, o: "&nbumpe;" }], [0, { v: "&doteq;", n: 824, o: "&nedot;" }], [0, "&doteqdot;"], [0, "&efDot;"], [0, "&erDot;"], [0, "&Assign;"], [0, "&ecolon;"], [0, "&ecir;"], [0, "&circeq;"], [1, "&wedgeq;"], [0, "&veeeq;"], [1, "&triangleq;"], [2, "&equest;"], [0, "&ne;"], [0, { v: "&Congruent;", n: 8421, o: "&bnequiv;" }], [0, "&nequiv;"], [1, { v: "&le;", n: 8402, o: "&nvle;" }], [0, { v: "&ge;", n: 8402, o: "&nvge;" }], [0, { v: "&lE;", n: 824, o: "&nlE;" }], [0, { v: "&gE;", n: 824, o: "&ngE;" }], [0, { v: "&lnE;", n: 65024, o: "&lvertneqq;" }], [0, { v: "&gnE;", n: 65024, o: "&gvertneqq;" }], [0, { v: "&ll;", n: new Map(/* @__PURE__ */ restoreDiff([[824, "&nLtv;"], [7577, "&nLt;"]])) }], [0, { v: "&gg;", n: new Map(/* @__PURE__ */ restoreDiff([[824, "&nGtv;"], [7577, "&nGt;"]])) }], [0, "&between;"], [0, "&NotCupCap;"], [0, "&nless;"], [0, "&ngt;"], [0, "&nle;"], [0, "&nge;"], [0, "&lesssim;"], [0, "&GreaterTilde;"], [0, "&nlsim;"], [0, "&ngsim;"], [0, "&LessGreater;"], [0, "&gl;"], [0, "&NotLessGreater;"], [0, "&NotGreaterLess;"], [0, "&pr;"], [0, "&sc;"], [0, "&prcue;"], [0, "&sccue;"], [0, "&PrecedesTilde;"], [0, { v: "&scsim;", n: 824, o: "&NotSucceedsTilde;" }], [0, "&NotPrecedes;"], [0, "&NotSucceeds;"], [0, { v: "&sub;", n: 8402, o: "&NotSubset;" }], [0, { v: "&sup;", n: 8402, o: "&NotSuperset;" }], [0, "&nsub;"], [0, "&nsup;"], [0, "&sube;"], [0, "&supe;"], [0, "&NotSubsetEqual;"], [0, "&NotSupersetEqual;"], [0, { v: "&subne;", n: 65024, o: "&varsubsetneq;" }], [0, { v: "&supne;", n: 65024, o: "&varsupsetneq;" }], [1, "&cupdot;"], [0, "&UnionPlus;"], [0, { v: "&sqsub;", n: 824, o: "&NotSquareSubset;" }], [0, { v: "&sqsup;", n: 824, o: "&NotSquareSuperset;" }], [0, "&sqsube;"], [0, "&sqsupe;"], [0, { v: "&sqcap;", n: 65024, o: "&sqcaps;" }], [0, { v: "&sqcup;", n: 65024, o: "&sqcups;" }], [0, "&CirclePlus;"], [0, "&CircleMinus;"], [0, "&CircleTimes;"], [0, "&osol;"], [0, "&CircleDot;"], [0, "&circledcirc;"], [0, "&circledast;"], [1, "&circleddash;"], [0, "&boxplus;"], [0, "&boxminus;"], [0, "&boxtimes;"], [0, "&dotsquare;"], [0, "&RightTee;"], [0, "&dashv;"], [0, "&DownTee;"], [0, "&bot;"], [1, "&models;"], [0, "&DoubleRightTee;"], [0, "&Vdash;"], [0, "&Vvdash;"], [0, "&VDash;"], [0, "&nvdash;"], [0, "&nvDash;"], [0, "&nVdash;"], [0, "&nVDash;"], [0, "&prurel;"], [1, "&LeftTriangle;"], [0, "&RightTriangle;"], [0, { v: "&LeftTriangleEqual;", n: 8402, o: "&nvltrie;" }], [0, { v: "&RightTriangleEqual;", n: 8402, o: "&nvrtrie;" }], [0, "&origof;"], [0, "&imof;"], [0, "&multimap;"], [0, "&hercon;"], [0, "&intcal;"], [0, "&veebar;"], [1, "&barvee;"], [0, "&angrtvb;"], [0, "&lrtri;"], [0, "&bigwedge;"], [0, "&bigvee;"], [0, "&bigcap;"], [0, "&bigcup;"], [0, "&diam;"], [0, "&sdot;"], [0, "&sstarf;"], [0, "&divideontimes;"], [0, "&bowtie;"], [0, "&ltimes;"], [0, "&rtimes;"], [0, "&leftthreetimes;"], [0, "&rightthreetimes;"], [0, "&backsimeq;"], [0, "&curlyvee;"], [0, "&curlywedge;"], [0, "&Sub;"], [0, "&Sup;"], [0, "&Cap;"], [0, "&Cup;"], [0, "&fork;"], [0, "&epar;"], [0, "&lessdot;"], [0, "&gtdot;"], [0, { v: "&Ll;", n: 824, o: "&nLl;" }], [0, { v: "&Gg;", n: 824, o: "&nGg;" }], [0, { v: "&leg;", n: 65024, o: "&lesg;" }], [0, { v: "&gel;", n: 65024, o: "&gesl;" }], [2, "&cuepr;"], [0, "&cuesc;"], [0, "&NotPrecedesSlantEqual;"], [0, "&NotSucceedsSlantEqual;"], [0, "&NotSquareSubsetEqual;"], [0, "&NotSquareSupersetEqual;"], [2, "&lnsim;"], [0, "&gnsim;"], [0, "&precnsim;"], [0, "&scnsim;"], [0, "&nltri;"], [0, "&NotRightTriangle;"], [0, "&nltrie;"], [0, "&NotRightTriangleEqual;"], [0, "&vellip;"], [0, "&ctdot;"], [0, "&utdot;"], [0, "&dtdot;"], [0, "&disin;"], [0, "&isinsv;"], [0, "&isins;"], [0, { v: "&isindot;", n: 824, o: "&notindot;" }], [0, "&notinvc;"], [0, "&notinvb;"], [1, { v: "&isinE;", n: 824, o: "&notinE;" }], [0, "&nisd;"], [0, "&xnis;"], [0, "&nis;"], [0, "&notnivc;"], [0, "&notnivb;"], [6, "&barwed;"], [0, "&Barwed;"], [1, "&lceil;"], [0, "&rceil;"], [0, "&LeftFloor;"], [0, "&rfloor;"], [0, "&drcrop;"], [0, "&dlcrop;"], [0, "&urcrop;"], [0, "&ulcrop;"], [0, "&bnot;"], [1, "&profline;"], [0, "&profsurf;"], [1, "&telrec;"], [0, "&target;"], [5, "&ulcorn;"], [0, "&urcorn;"], [0, "&dlcorn;"], [0, "&drcorn;"], [2, "&frown;"], [0, "&smile;"], [9, "&cylcty;"], [0, "&profalar;"], [7, "&topbot;"], [6, "&ovbar;"], [1, "&solbar;"], [60, "&angzarr;"], [51, "&lmoustache;"], [0, "&rmoustache;"], [2, "&OverBracket;"], [0, "&bbrk;"], [0, "&bbrktbrk;"], [37, "&OverParenthesis;"], [0, "&UnderParenthesis;"], [0, "&OverBrace;"], [0, "&UnderBrace;"], [2, "&trpezium;"], [4, "&elinters;"], [59, "&blank;"], [164, "&circledS;"], [55, "&boxh;"], [1, "&boxv;"], [9, "&boxdr;"], [3, "&boxdl;"], [3, "&boxur;"], [3, "&boxul;"], [3, "&boxvr;"], [7, "&boxvl;"], [7, "&boxhd;"], [7, "&boxhu;"], [7, "&boxvh;"], [19, "&boxH;"], [0, "&boxV;"], [0, "&boxdR;"], [0, "&boxDr;"], [0, "&boxDR;"], [0, "&boxdL;"], [0, "&boxDl;"], [0, "&boxDL;"], [0, "&boxuR;"], [0, "&boxUr;"], [0, "&boxUR;"], [0, "&boxuL;"], [0, "&boxUl;"], [0, "&boxUL;"], [0, "&boxvR;"], [0, "&boxVr;"], [0, "&boxVR;"], [0, "&boxvL;"], [0, "&boxVl;"], [0, "&boxVL;"], [0, "&boxHd;"], [0, "&boxhD;"], [0, "&boxHD;"], [0, "&boxHu;"], [0, "&boxhU;"], [0, "&boxHU;"], [0, "&boxvH;"], [0, "&boxVh;"], [0, "&boxVH;"], [19, "&uhblk;"], [3, "&lhblk;"], [3, "&block;"], [8, "&blk14;"], [0, "&blk12;"], [0, "&blk34;"], [13, "&square;"], [8, "&blacksquare;"], [0, "&EmptyVerySmallSquare;"], [1, "&rect;"], [0, "&marker;"], [2, "&fltns;"], [1, "&bigtriangleup;"], [0, "&blacktriangle;"], [0, "&triangle;"], [2, "&blacktriangleright;"], [0, "&rtri;"], [3, "&bigtriangledown;"], [0, "&blacktriangledown;"], [0, "&dtri;"], [2, "&blacktriangleleft;"], [0, "&ltri;"], [6, "&loz;"], [0, "&cir;"], [32, "&tridot;"], [2, "&bigcirc;"], [8, "&ultri;"], [0, "&urtri;"], [0, "&lltri;"], [0, "&EmptySmallSquare;"], [0, "&FilledSmallSquare;"], [8, "&bigstar;"], [0, "&star;"], [7, "&phone;"], [49, "&female;"], [1, "&male;"], [29, "&spades;"], [2, "&clubs;"], [1, "&hearts;"], [0, "&diamondsuit;"], [3, "&sung;"], [2, "&flat;"], [0, "&natural;"], [0, "&sharp;"], [163, "&check;"], [3, "&cross;"], [8, "&malt;"], [21, "&sext;"], [33, "&VerticalSeparator;"], [25, "&lbbrk;"], [0, "&rbbrk;"], [84, "&bsolhsub;"], [0, "&suphsol;"], [28, "&LeftDoubleBracket;"], [0, "&RightDoubleBracket;"], [0, "&lang;"], [0, "&rang;"], [0, "&Lang;"], [0, "&Rang;"], [0, "&loang;"], [0, "&roang;"], [7, "&longleftarrow;"], [0, "&longrightarrow;"], [0, "&longleftrightarrow;"], [0, "&DoubleLongLeftArrow;"], [0, "&DoubleLongRightArrow;"], [0, "&DoubleLongLeftRightArrow;"], [1, "&longmapsto;"], [2, "&dzigrarr;"], [258, "&nvlArr;"], [0, "&nvrArr;"], [0, "&nvHarr;"], [0, "&Map;"], [6, "&lbarr;"], [0, "&bkarow;"], [0, "&lBarr;"], [0, "&dbkarow;"], [0, "&drbkarow;"], [0, "&DDotrahd;"], [0, "&UpArrowBar;"], [0, "&DownArrowBar;"], [2, "&Rarrtl;"], [2, "&latail;"], [0, "&ratail;"], [0, "&lAtail;"], [0, "&rAtail;"], [0, "&larrfs;"], [0, "&rarrfs;"], [0, "&larrbfs;"], [0, "&rarrbfs;"], [2, "&nwarhk;"], [0, "&nearhk;"], [0, "&hksearow;"], [0, "&hkswarow;"], [0, "&nwnear;"], [0, "&nesear;"], [0, "&seswar;"], [0, "&swnwar;"], [8, { v: "&rarrc;", n: 824, o: "&nrarrc;" }], [1, "&cudarrr;"], [0, "&ldca;"], [0, "&rdca;"], [0, "&cudarrl;"], [0, "&larrpl;"], [2, "&curarrm;"], [0, "&cularrp;"], [7, "&rarrpl;"], [2, "&harrcir;"], [0, "&Uarrocir;"], [0, "&lurdshar;"], [0, "&ldrushar;"], [2, "&LeftRightVector;"], [0, "&RightUpDownVector;"], [0, "&DownLeftRightVector;"], [0, "&LeftUpDownVector;"], [0, "&LeftVectorBar;"], [0, "&RightVectorBar;"], [0, "&RightUpVectorBar;"], [0, "&RightDownVectorBar;"], [0, "&DownLeftVectorBar;"], [0, "&DownRightVectorBar;"], [0, "&LeftUpVectorBar;"], [0, "&LeftDownVectorBar;"], [0, "&LeftTeeVector;"], [0, "&RightTeeVector;"], [0, "&RightUpTeeVector;"], [0, "&RightDownTeeVector;"], [0, "&DownLeftTeeVector;"], [0, "&DownRightTeeVector;"], [0, "&LeftUpTeeVector;"], [0, "&LeftDownTeeVector;"], [0, "&lHar;"], [0, "&uHar;"], [0, "&rHar;"], [0, "&dHar;"], [0, "&luruhar;"], [0, "&ldrdhar;"], [0, "&ruluhar;"], [0, "&rdldhar;"], [0, "&lharul;"], [0, "&llhard;"], [0, "&rharul;"], [0, "&lrhard;"], [0, "&udhar;"], [0, "&duhar;"], [0, "&RoundImplies;"], [0, "&erarr;"], [0, "&simrarr;"], [0, "&larrsim;"], [0, "&rarrsim;"], [0, "&rarrap;"], [0, "&ltlarr;"], [1, "&gtrarr;"], [0, "&subrarr;"], [1, "&suplarr;"], [0, "&lfisht;"], [0, "&rfisht;"], [0, "&ufisht;"], [0, "&dfisht;"], [5, "&lopar;"], [0, "&ropar;"], [4, "&lbrke;"], [0, "&rbrke;"], [0, "&lbrkslu;"], [0, "&rbrksld;"], [0, "&lbrksld;"], [0, "&rbrkslu;"], [0, "&langd;"], [0, "&rangd;"], [0, "&lparlt;"], [0, "&rpargt;"], [0, "&gtlPar;"], [0, "&ltrPar;"], [3, "&vzigzag;"], [1, "&vangrt;"], [0, "&angrtvbd;"], [6, "&ange;"], [0, "&range;"], [0, "&dwangle;"], [0, "&uwangle;"], [0, "&angmsdaa;"], [0, "&angmsdab;"], [0, "&angmsdac;"], [0, "&angmsdad;"], [0, "&angmsdae;"], [0, "&angmsdaf;"], [0, "&angmsdag;"], [0, "&angmsdah;"], [0, "&bemptyv;"], [0, "&demptyv;"], [0, "&cemptyv;"], [0, "&raemptyv;"], [0, "&laemptyv;"], [0, "&ohbar;"], [0, "&omid;"], [0, "&opar;"], [1, "&operp;"], [1, "&olcross;"], [0, "&odsold;"], [1, "&olcir;"], [0, "&ofcir;"], [0, "&olt;"], [0, "&ogt;"], [0, "&cirscir;"], [0, "&cirE;"], [0, "&solb;"], [0, "&bsolb;"], [3, "&boxbox;"], [3, "&trisb;"], [0, "&rtriltri;"], [0, { v: "&LeftTriangleBar;", n: 824, o: "&NotLeftTriangleBar;" }], [0, { v: "&RightTriangleBar;", n: 824, o: "&NotRightTriangleBar;" }], [11, "&iinfin;"], [0, "&infintie;"], [0, "&nvinfin;"], [4, "&eparsl;"], [0, "&smeparsl;"], [0, "&eqvparsl;"], [5, "&blacklozenge;"], [8, "&RuleDelayed;"], [1, "&dsol;"], [9, "&bigodot;"], [0, "&bigoplus;"], [0, "&bigotimes;"], [1, "&biguplus;"], [1, "&bigsqcup;"], [5, "&iiiint;"], [0, "&fpartint;"], [2, "&cirfnint;"], [0, "&awint;"], [0, "&rppolint;"], [0, "&scpolint;"], [0, "&npolint;"], [0, "&pointint;"], [0, "&quatint;"], [0, "&intlarhk;"], [10, "&pluscir;"], [0, "&plusacir;"], [0, "&simplus;"], [0, "&plusdu;"], [0, "&plussim;"], [0, "&plustwo;"], [1, "&mcomma;"], [0, "&minusdu;"], [2, "&loplus;"], [0, "&roplus;"], [0, "&Cross;"], [0, "&timesd;"], [0, "&timesbar;"], [1, "&smashp;"], [0, "&lotimes;"], [0, "&rotimes;"], [0, "&otimesas;"], [0, "&Otimes;"], [0, "&odiv;"], [0, "&triplus;"], [0, "&triminus;"], [0, "&tritime;"], [0, "&intprod;"], [2, "&amalg;"], [0, "&capdot;"], [1, "&ncup;"], [0, "&ncap;"], [0, "&capand;"], [0, "&cupor;"], [0, "&cupcap;"], [0, "&capcup;"], [0, "&cupbrcap;"], [0, "&capbrcup;"], [0, "&cupcup;"], [0, "&capcap;"], [0, "&ccups;"], [0, "&ccaps;"], [2, "&ccupssm;"], [2, "&And;"], [0, "&Or;"], [0, "&andand;"], [0, "&oror;"], [0, "&orslope;"], [0, "&andslope;"], [1, "&andv;"], [0, "&orv;"], [0, "&andd;"], [0, "&ord;"], [1, "&wedbar;"], [6, "&sdote;"], [3, "&simdot;"], [2, { v: "&congdot;", n: 824, o: "&ncongdot;" }], [0, "&easter;"], [0, "&apacir;"], [0, { v: "&apE;", n: 824, o: "&napE;" }], [0, "&eplus;"], [0, "&pluse;"], [0, "&Esim;"], [0, "&Colone;"], [0, "&Equal;"], [1, "&ddotseq;"], [0, "&equivDD;"], [0, "&ltcir;"], [0, "&gtcir;"], [0, "&ltquest;"], [0, "&gtquest;"], [0, { v: "&leqslant;", n: 824, o: "&nleqslant;" }], [0, { v: "&geqslant;", n: 824, o: "&ngeqslant;" }], [0, "&lesdot;"], [0, "&gesdot;"], [0, "&lesdoto;"], [0, "&gesdoto;"], [0, "&lesdotor;"], [0, "&gesdotol;"], [0, "&lap;"], [0, "&gap;"], [0, "&lne;"], [0, "&gne;"], [0, "&lnap;"], [0, "&gnap;"], [0, "&lEg;"], [0, "&gEl;"], [0, "&lsime;"], [0, "&gsime;"], [0, "&lsimg;"], [0, "&gsiml;"], [0, "&lgE;"], [0, "&glE;"], [0, "&lesges;"], [0, "&gesles;"], [0, "&els;"], [0, "&egs;"], [0, "&elsdot;"], [0, "&egsdot;"], [0, "&el;"], [0, "&eg;"], [2, "&siml;"], [0, "&simg;"], [0, "&simlE;"], [0, "&simgE;"], [0, { v: "&LessLess;", n: 824, o: "&NotNestedLessLess;" }], [0, { v: "&GreaterGreater;", n: 824, o: "&NotNestedGreaterGreater;" }], [1, "&glj;"], [0, "&gla;"], [0, "&ltcc;"], [0, "&gtcc;"], [0, "&lescc;"], [0, "&gescc;"], [0, "&smt;"], [0, "&lat;"], [0, { v: "&smte;", n: 65024, o: "&smtes;" }], [0, { v: "&late;", n: 65024, o: "&lates;" }], [0, "&bumpE;"], [0, { v: "&PrecedesEqual;", n: 824, o: "&NotPrecedesEqual;" }], [0, { v: "&sce;", n: 824, o: "&NotSucceedsEqual;" }], [2, "&prE;"], [0, "&scE;"], [0, "&precneqq;"], [0, "&scnE;"], [0, "&prap;"], [0, "&scap;"], [0, "&precnapprox;"], [0, "&scnap;"], [0, "&Pr;"], [0, "&Sc;"], [0, "&subdot;"], [0, "&supdot;"], [0, "&subplus;"], [0, "&supplus;"], [0, "&submult;"], [0, "&supmult;"], [0, "&subedot;"], [0, "&supedot;"], [0, { v: "&subE;", n: 824, o: "&nsubE;" }], [0, { v: "&supE;", n: 824, o: "&nsupE;" }], [0, "&subsim;"], [0, "&supsim;"], [2, { v: "&subnE;", n: 65024, o: "&varsubsetneqq;" }], [0, { v: "&supnE;", n: 65024, o: "&varsupsetneqq;" }], [2, "&csub;"], [0, "&csup;"], [0, "&csube;"], [0, "&csupe;"], [0, "&subsup;"], [0, "&supsub;"], [0, "&subsub;"], [0, "&supsup;"], [0, "&suphsub;"], [0, "&supdsub;"], [0, "&forkv;"], [0, "&topfork;"], [0, "&mlcp;"], [8, "&Dashv;"], [1, "&Vdashl;"], [0, "&Barv;"], [0, "&vBar;"], [0, "&vBarv;"], [1, "&Vbar;"], [0, "&Not;"], [0, "&bNot;"], [0, "&rnmid;"], [0, "&cirmid;"], [0, "&midcir;"], [0, "&topcir;"], [0, "&nhpar;"], [0, "&parsim;"], [9, { v: "&parsl;", n: 8421, o: "&nparsl;" }], [44343, { n: new Map(/* @__PURE__ */ restoreDiff([[56476, "&Ascr;"], [1, "&Cscr;"], [0, "&Dscr;"], [2, "&Gscr;"], [2, "&Jscr;"], [0, "&Kscr;"], [2, "&Nscr;"], [0, "&Oscr;"], [0, "&Pscr;"], [0, "&Qscr;"], [1, "&Sscr;"], [0, "&Tscr;"], [0, "&Uscr;"], [0, "&Vscr;"], [0, "&Wscr;"], [0, "&Xscr;"], [0, "&Yscr;"], [0, "&Zscr;"], [0, "&ascr;"], [0, "&bscr;"], [0, "&cscr;"], [0, "&dscr;"], [1, "&fscr;"], [1, "&hscr;"], [0, "&iscr;"], [0, "&jscr;"], [0, "&kscr;"], [0, "&lscr;"], [0, "&mscr;"], [0, "&nscr;"], [1, "&pscr;"], [0, "&qscr;"], [0, "&rscr;"], [0, "&sscr;"], [0, "&tscr;"], [0, "&uscr;"], [0, "&vscr;"], [0, "&wscr;"], [0, "&xscr;"], [0, "&yscr;"], [0, "&zscr;"], [52, "&Afr;"], [0, "&Bfr;"], [1, "&Dfr;"], [0, "&Efr;"], [0, "&Ffr;"], [0, "&Gfr;"], [2, "&Jfr;"], [0, "&Kfr;"], [0, "&Lfr;"], [0, "&Mfr;"], [0, "&Nfr;"], [0, "&Ofr;"], [0, "&Pfr;"], [0, "&Qfr;"], [1, "&Sfr;"], [0, "&Tfr;"], [0, "&Ufr;"], [0, "&Vfr;"], [0, "&Wfr;"], [0, "&Xfr;"], [0, "&Yfr;"], [1, "&afr;"], [0, "&bfr;"], [0, "&cfr;"], [0, "&dfr;"], [0, "&efr;"], [0, "&ffr;"], [0, "&gfr;"], [0, "&hfr;"], [0, "&ifr;"], [0, "&jfr;"], [0, "&kfr;"], [0, "&lfr;"], [0, "&mfr;"], [0, "&nfr;"], [0, "&ofr;"], [0, "&pfr;"], [0, "&qfr;"], [0, "&rfr;"], [0, "&sfr;"], [0, "&tfr;"], [0, "&ufr;"], [0, "&vfr;"], [0, "&wfr;"], [0, "&xfr;"], [0, "&yfr;"], [0, "&zfr;"], [0, "&Aopf;"], [0, "&Bopf;"], [1, "&Dopf;"], [0, "&Eopf;"], [0, "&Fopf;"], [0, "&Gopf;"], [1, "&Iopf;"], [0, "&Jopf;"], [0, "&Kopf;"], [0, "&Lopf;"], [0, "&Mopf;"], [1, "&Oopf;"], [3, "&Sopf;"], [0, "&Topf;"], [0, "&Uopf;"], [0, "&Vopf;"], [0, "&Wopf;"], [0, "&Xopf;"], [0, "&Yopf;"], [1, "&aopf;"], [0, "&bopf;"], [0, "&copf;"], [0, "&dopf;"], [0, "&eopf;"], [0, "&fopf;"], [0, "&gopf;"], [0, "&hopf;"], [0, "&iopf;"], [0, "&jopf;"], [0, "&kopf;"], [0, "&lopf;"], [0, "&mopf;"], [0, "&nopf;"], [0, "&oopf;"], [0, "&popf;"], [0, "&qopf;"], [0, "&ropf;"], [0, "&sopf;"], [0, "&topf;"], [0, "&uopf;"], [0, "&vopf;"], [0, "&wopf;"], [0, "&xopf;"], [0, "&yopf;"], [0, "&zopf;"]])) }], [8906, "&fflig;"], [0, "&filig;"], [0, "&fllig;"], [0, "&ffilig;"], [0, "&ffllig;"]]));

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/escape.js
var xmlReplacer = /["&'<>$\x80-\uFFFF]/g;
var xmlCodeMap = /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [39, "&apos;"],
  [60, "&lt;"],
  [62, "&gt;"]
]);
var getCodePoint = (
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  String.prototype.codePointAt != null ? (str, index2) => str.codePointAt(index2) : (
    // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
    (c, index2) => (c.charCodeAt(index2) & 64512) === 55296 ? (c.charCodeAt(index2) - 55296) * 1024 + c.charCodeAt(index2 + 1) - 56320 + 65536 : c.charCodeAt(index2)
  )
);
function encodeXML(str) {
  let ret = "";
  let lastIdx = 0;
  let match2;
  while ((match2 = xmlReplacer.exec(str)) !== null) {
    const i = match2.index;
    const char = str.charCodeAt(i);
    const next2 = xmlCodeMap.get(char);
    if (next2 !== void 0) {
      ret += str.substring(lastIdx, i) + next2;
      lastIdx = i + 1;
    } else {
      ret += `${str.substring(lastIdx, i)}&#x${getCodePoint(str, i).toString(16)};`;
      lastIdx = xmlReplacer.lastIndex += Number((char & 64512) === 55296);
    }
  }
  return ret + str.substr(lastIdx);
}
function getEscaper(regex, map2) {
  return function escape2(data2) {
    let match2;
    let lastIdx = 0;
    let result = "";
    while (match2 = regex.exec(data2)) {
      if (lastIdx !== match2.index) {
        result += data2.substring(lastIdx, match2.index);
      }
      result += map2.get(match2[0].charCodeAt(0));
      lastIdx = match2.index + 1;
    }
    return result + data2.substring(lastIdx);
  };
}
var escapeUTF8 = getEscaper(/[&<>'"]/g, xmlCodeMap);
var escapeAttribute = getEscaper(/["&\u00A0]/g, /* @__PURE__ */ new Map([
  [34, "&quot;"],
  [38, "&amp;"],
  [160, "&nbsp;"]
]));
var escapeText = getEscaper(/[&<>\u00A0]/g, /* @__PURE__ */ new Map([
  [38, "&amp;"],
  [60, "&lt;"],
  [62, "&gt;"],
  [160, "&nbsp;"]
]));

// node_modules/.pnpm/entities@4.5.0/node_modules/entities/lib/esm/index.js
var EntityLevel;
(function(EntityLevel2) {
  EntityLevel2[EntityLevel2["XML"] = 0] = "XML";
  EntityLevel2[EntityLevel2["HTML"] = 1] = "HTML";
})(EntityLevel || (EntityLevel = {}));
var EncodingMode;
(function(EncodingMode2) {
  EncodingMode2[EncodingMode2["UTF8"] = 0] = "UTF8";
  EncodingMode2[EncodingMode2["ASCII"] = 1] = "ASCII";
  EncodingMode2[EncodingMode2["Extensive"] = 2] = "Extensive";
  EncodingMode2[EncodingMode2["Attribute"] = 3] = "Attribute";
  EncodingMode2[EncodingMode2["Text"] = 4] = "Text";
})(EncodingMode || (EncodingMode = {}));

// node_modules/.pnpm/dom-serializer@2.0.0/node_modules/dom-serializer/lib/esm/foreignNames.js
var elementNames = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((val2) => [val2.toLowerCase(), val2]));
var attributeNames = new Map([
  "definitionURL",
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((val2) => [val2.toLowerCase(), val2]));

// node_modules/.pnpm/dom-serializer@2.0.0/node_modules/dom-serializer/lib/esm/index.js
var unencodedElements = /* @__PURE__ */ new Set([
  "style",
  "script",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "noscript"
]);
function replaceQuotes(value) {
  return value.replace(/"/g, "&quot;");
}
function formatAttributes(attributes2, opts) {
  var _a2;
  if (!attributes2)
    return;
  const encode = ((_a2 = opts.encodeEntities) !== null && _a2 !== void 0 ? _a2 : opts.decodeEntities) === false ? replaceQuotes : opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML : escapeAttribute;
  return Object.keys(attributes2).map((key) => {
    var _a3, _b;
    const value = (_a3 = attributes2[key]) !== null && _a3 !== void 0 ? _a3 : "";
    if (opts.xmlMode === "foreign") {
      key = (_b = attributeNames.get(key)) !== null && _b !== void 0 ? _b : key;
    }
    if (!opts.emptyAttrs && !opts.xmlMode && value === "") {
      return key;
    }
    return `${key}="${encode(value)}"`;
  }).join(" ");
}
var singleTag = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
function render(node, options = {}) {
  const nodes = "length" in node ? node : [node];
  let output = "";
  for (let i = 0; i < nodes.length; i++) {
    output += renderNode(nodes[i], options);
  }
  return output;
}
var esm_default = render;
function renderNode(node, options) {
  switch (node.type) {
    case Root:
      return render(node.children, options);
    // @ts-expect-error We don't use `Doctype` yet
    case Doctype:
    case Directive:
      return renderDirective(node);
    case Comment:
      return renderComment(node);
    case CDATA:
      return renderCdata(node);
    case Script:
    case Style:
    case Tag:
      return renderTag(node, options);
    case Text:
      return renderText(node, options);
  }
}
var foreignModeIntegrationPoints = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignObject",
  "desc",
  "title"
]);
var foreignElements = /* @__PURE__ */ new Set(["svg", "math"]);
function renderTag(elem, opts) {
  var _a2;
  if (opts.xmlMode === "foreign") {
    elem.name = (_a2 = elementNames.get(elem.name)) !== null && _a2 !== void 0 ? _a2 : elem.name;
    if (elem.parent && foreignModeIntegrationPoints.has(elem.parent.name)) {
      opts = { ...opts, xmlMode: false };
    }
  }
  if (!opts.xmlMode && foreignElements.has(elem.name)) {
    opts = { ...opts, xmlMode: "foreign" };
  }
  let tag = `<${elem.name}`;
  const attribs = formatAttributes(elem.attribs, opts);
  if (attribs) {
    tag += ` ${attribs}`;
  }
  if (elem.children.length === 0 && (opts.xmlMode ? (
    // In XML mode or foreign mode, and user hasn't explicitly turned off self-closing tags
    opts.selfClosingTags !== false
  ) : (
    // User explicitly asked for self-closing tags, even in HTML mode
    opts.selfClosingTags && singleTag.has(elem.name)
  ))) {
    if (!opts.xmlMode)
      tag += " ";
    tag += "/>";
  } else {
    tag += ">";
    if (elem.children.length > 0) {
      tag += render(elem.children, opts);
    }
    if (opts.xmlMode || !singleTag.has(elem.name)) {
      tag += `</${elem.name}>`;
    }
  }
  return tag;
}
function renderDirective(elem) {
  return `<${elem.data}>`;
}
function renderText(elem, opts) {
  var _a2;
  let data2 = elem.data || "";
  if (((_a2 = opts.encodeEntities) !== null && _a2 !== void 0 ? _a2 : opts.decodeEntities) !== false && !(!opts.xmlMode && elem.parent && unencodedElements.has(elem.parent.name))) {
    data2 = opts.xmlMode || opts.encodeEntities !== "utf8" ? encodeXML(data2) : escapeText(data2);
  }
  return data2;
}
function renderCdata(elem) {
  return `<![CDATA[${elem.children[0].data}]]>`;
}
function renderComment(elem) {
  return `<!--${elem.data}-->`;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/stringify.js
function getOuterHTML(node, options) {
  return esm_default(node, options);
}
function getInnerHTML(node, options) {
  return hasChildren(node) ? node.children.map((node2) => getOuterHTML(node2, options)).join("") : "";
}
function getText(node) {
  if (Array.isArray(node))
    return node.map(getText).join("");
  if (isTag2(node))
    return node.name === "br" ? "\n" : getText(node.children);
  if (isCDATA(node))
    return getText(node.children);
  if (isText(node))
    return node.data;
  return "";
}
function textContent(node) {
  if (Array.isArray(node))
    return node.map(textContent).join("");
  if (hasChildren(node) && !isComment(node)) {
    return textContent(node.children);
  }
  if (isText(node))
    return node.data;
  return "";
}
function innerText(node) {
  if (Array.isArray(node))
    return node.map(innerText).join("");
  if (hasChildren(node) && (node.type === ElementType.Tag || isCDATA(node))) {
    return innerText(node.children);
  }
  if (isText(node))
    return node.data;
  return "";
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/traversal.js
function getChildren(elem) {
  return hasChildren(elem) ? elem.children : [];
}
function getParent(elem) {
  return elem.parent || null;
}
function getSiblings(elem) {
  const parent2 = getParent(elem);
  if (parent2 != null)
    return getChildren(parent2);
  const siblings2 = [elem];
  let { prev: prev2, next: next2 } = elem;
  while (prev2 != null) {
    siblings2.unshift(prev2);
    ({ prev: prev2 } = prev2);
  }
  while (next2 != null) {
    siblings2.push(next2);
    ({ next: next2 } = next2);
  }
  return siblings2;
}
function getAttributeValue(elem, name) {
  var _a2;
  return (_a2 = elem.attribs) === null || _a2 === void 0 ? void 0 : _a2[name];
}
function hasAttrib(elem, name) {
  return elem.attribs != null && Object.prototype.hasOwnProperty.call(elem.attribs, name) && elem.attribs[name] != null;
}
function getName(elem) {
  return elem.name;
}
function nextElementSibling(elem) {
  let { next: next2 } = elem;
  while (next2 !== null && !isTag2(next2))
    ({ next: next2 } = next2);
  return next2;
}
function prevElementSibling(elem) {
  let { prev: prev2 } = elem;
  while (prev2 !== null && !isTag2(prev2))
    ({ prev: prev2 } = prev2);
  return prev2;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/manipulation.js
function removeElement(elem) {
  if (elem.prev)
    elem.prev.next = elem.next;
  if (elem.next)
    elem.next.prev = elem.prev;
  if (elem.parent) {
    const childs = elem.parent.children;
    const childsIndex = childs.lastIndexOf(elem);
    if (childsIndex >= 0) {
      childs.splice(childsIndex, 1);
    }
  }
  elem.next = null;
  elem.prev = null;
  elem.parent = null;
}
function replaceElement(elem, replacement) {
  const prev2 = replacement.prev = elem.prev;
  if (prev2) {
    prev2.next = replacement;
  }
  const next2 = replacement.next = elem.next;
  if (next2) {
    next2.prev = replacement;
  }
  const parent2 = replacement.parent = elem.parent;
  if (parent2) {
    const childs = parent2.children;
    childs[childs.lastIndexOf(elem)] = replacement;
    elem.parent = null;
  }
}
function appendChild(parent2, child) {
  removeElement(child);
  child.next = null;
  child.parent = parent2;
  if (parent2.children.push(child) > 1) {
    const sibling = parent2.children[parent2.children.length - 2];
    sibling.next = child;
    child.prev = sibling;
  } else {
    child.prev = null;
  }
}
function append(elem, next2) {
  removeElement(next2);
  const { parent: parent2 } = elem;
  const currNext = elem.next;
  next2.next = currNext;
  next2.prev = elem;
  elem.next = next2;
  next2.parent = parent2;
  if (currNext) {
    currNext.prev = next2;
    if (parent2) {
      const childs = parent2.children;
      childs.splice(childs.lastIndexOf(currNext), 0, next2);
    }
  } else if (parent2) {
    parent2.children.push(next2);
  }
}
function prependChild(parent2, child) {
  removeElement(child);
  child.parent = parent2;
  child.prev = null;
  if (parent2.children.unshift(child) !== 1) {
    const sibling = parent2.children[1];
    sibling.prev = child;
    child.next = sibling;
  } else {
    child.next = null;
  }
}
function prepend(elem, prev2) {
  removeElement(prev2);
  const { parent: parent2 } = elem;
  if (parent2) {
    const childs = parent2.children;
    childs.splice(childs.indexOf(elem), 0, prev2);
  }
  if (elem.prev) {
    elem.prev.next = prev2;
  }
  prev2.parent = parent2;
  prev2.prev = elem.prev;
  prev2.next = elem;
  elem.prev = prev2;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/querying.js
function filter(test, node, recurse = true, limit = Infinity) {
  return find(test, Array.isArray(node) ? node : [node], recurse, limit);
}
function find(test, nodes, recurse, limit) {
  const result = [];
  const nodeStack = [Array.isArray(nodes) ? nodes : [nodes]];
  const indexStack = [0];
  for (; ; ) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (indexStack.length === 1) {
        return result;
      }
      nodeStack.shift();
      indexStack.shift();
      continue;
    }
    const elem = nodeStack[0][indexStack[0]++];
    if (test(elem)) {
      result.push(elem);
      if (--limit <= 0)
        return result;
    }
    if (recurse && hasChildren(elem) && elem.children.length > 0) {
      indexStack.unshift(0);
      nodeStack.unshift(elem.children);
    }
  }
}
function findOneChild(test, nodes) {
  return nodes.find(test);
}
function findOne(test, nodes, recurse = true) {
  const searchedNodes = Array.isArray(nodes) ? nodes : [nodes];
  for (let i = 0; i < searchedNodes.length; i++) {
    const node = searchedNodes[i];
    if (isTag2(node) && test(node)) {
      return node;
    }
    if (recurse && hasChildren(node) && node.children.length > 0) {
      const found = findOne(test, node.children, true);
      if (found)
        return found;
    }
  }
  return null;
}
function existsOne(test, nodes) {
  return (Array.isArray(nodes) ? nodes : [nodes]).some((node) => isTag2(node) && test(node) || hasChildren(node) && existsOne(test, node.children));
}
function findAll(test, nodes) {
  const result = [];
  const nodeStack = [Array.isArray(nodes) ? nodes : [nodes]];
  const indexStack = [0];
  for (; ; ) {
    if (indexStack[0] >= nodeStack[0].length) {
      if (nodeStack.length === 1) {
        return result;
      }
      nodeStack.shift();
      indexStack.shift();
      continue;
    }
    const elem = nodeStack[0][indexStack[0]++];
    if (isTag2(elem) && test(elem))
      result.push(elem);
    if (hasChildren(elem) && elem.children.length > 0) {
      indexStack.unshift(0);
      nodeStack.unshift(elem.children);
    }
  }
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/legacy.js
var Checks = {
  tag_name(name) {
    if (typeof name === "function") {
      return (elem) => isTag2(elem) && name(elem.name);
    } else if (name === "*") {
      return isTag2;
    }
    return (elem) => isTag2(elem) && elem.name === name;
  },
  tag_type(type) {
    if (typeof type === "function") {
      return (elem) => type(elem.type);
    }
    return (elem) => elem.type === type;
  },
  tag_contains(data2) {
    if (typeof data2 === "function") {
      return (elem) => isText(elem) && data2(elem.data);
    }
    return (elem) => isText(elem) && elem.data === data2;
  }
};
function getAttribCheck(attrib, value) {
  if (typeof value === "function") {
    return (elem) => isTag2(elem) && value(elem.attribs[attrib]);
  }
  return (elem) => isTag2(elem) && elem.attribs[attrib] === value;
}
function combineFuncs(a, b) {
  return (elem) => a(elem) || b(elem);
}
function compileTest(options) {
  const funcs = Object.keys(options).map((key) => {
    const value = options[key];
    return Object.prototype.hasOwnProperty.call(Checks, key) ? Checks[key](value) : getAttribCheck(key, value);
  });
  return funcs.length === 0 ? null : funcs.reduce(combineFuncs);
}
function testElement(options, node) {
  const test = compileTest(options);
  return test ? test(node) : true;
}
function getElements(options, nodes, recurse, limit = Infinity) {
  const test = compileTest(options);
  return test ? filter(test, nodes, recurse, limit) : [];
}
function getElementById(id, nodes, recurse = true) {
  if (!Array.isArray(nodes))
    nodes = [nodes];
  return findOne(getAttribCheck("id", id), nodes, recurse);
}
function getElementsByTagName(tagName, nodes, recurse = true, limit = Infinity) {
  return filter(Checks["tag_name"](tagName), nodes, recurse, limit);
}
function getElementsByClassName(className, nodes, recurse = true, limit = Infinity) {
  return filter(getAttribCheck("class", className), nodes, recurse, limit);
}
function getElementsByTagType(type, nodes, recurse = true, limit = Infinity) {
  return filter(Checks["tag_type"](type), nodes, recurse, limit);
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/helpers.js
function removeSubsets(nodes) {
  let idx = nodes.length;
  while (--idx >= 0) {
    const node = nodes[idx];
    if (idx > 0 && nodes.lastIndexOf(node, idx - 1) >= 0) {
      nodes.splice(idx, 1);
      continue;
    }
    for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
      if (nodes.includes(ancestor)) {
        nodes.splice(idx, 1);
        break;
      }
    }
  }
  return nodes;
}
var DocumentPosition;
(function(DocumentPosition2) {
  DocumentPosition2[DocumentPosition2["DISCONNECTED"] = 1] = "DISCONNECTED";
  DocumentPosition2[DocumentPosition2["PRECEDING"] = 2] = "PRECEDING";
  DocumentPosition2[DocumentPosition2["FOLLOWING"] = 4] = "FOLLOWING";
  DocumentPosition2[DocumentPosition2["CONTAINS"] = 8] = "CONTAINS";
  DocumentPosition2[DocumentPosition2["CONTAINED_BY"] = 16] = "CONTAINED_BY";
})(DocumentPosition || (DocumentPosition = {}));
function compareDocumentPosition(nodeA, nodeB) {
  const aParents = [];
  const bParents = [];
  if (nodeA === nodeB) {
    return 0;
  }
  let current = hasChildren(nodeA) ? nodeA : nodeA.parent;
  while (current) {
    aParents.unshift(current);
    current = current.parent;
  }
  current = hasChildren(nodeB) ? nodeB : nodeB.parent;
  while (current) {
    bParents.unshift(current);
    current = current.parent;
  }
  const maxIdx = Math.min(aParents.length, bParents.length);
  let idx = 0;
  while (idx < maxIdx && aParents[idx] === bParents[idx]) {
    idx++;
  }
  if (idx === 0) {
    return DocumentPosition.DISCONNECTED;
  }
  const sharedParent = aParents[idx - 1];
  const siblings2 = sharedParent.children;
  const aSibling = aParents[idx];
  const bSibling = bParents[idx];
  if (siblings2.indexOf(aSibling) > siblings2.indexOf(bSibling)) {
    if (sharedParent === nodeB) {
      return DocumentPosition.FOLLOWING | DocumentPosition.CONTAINED_BY;
    }
    return DocumentPosition.FOLLOWING;
  }
  if (sharedParent === nodeA) {
    return DocumentPosition.PRECEDING | DocumentPosition.CONTAINS;
  }
  return DocumentPosition.PRECEDING;
}
function uniqueSort(nodes) {
  nodes = nodes.filter((node, i, arr) => !arr.includes(node, i + 1));
  nodes.sort((a, b) => {
    const relative = compareDocumentPosition(a, b);
    if (relative & DocumentPosition.PRECEDING) {
      return -1;
    } else if (relative & DocumentPosition.FOLLOWING) {
      return 1;
    }
    return 0;
  });
  return nodes;
}

// node_modules/.pnpm/domutils@3.2.2/node_modules/domutils/lib/esm/feeds.js
function getFeed(doc) {
  const feedRoot = getOneElement(isValidFeed, doc);
  return !feedRoot ? null : feedRoot.name === "feed" ? getAtomFeed(feedRoot) : getRssFeed(feedRoot);
}
function getAtomFeed(feedRoot) {
  var _a2;
  const childs = feedRoot.children;
  const feed = {
    type: "atom",
    items: getElementsByTagName("entry", childs).map((item) => {
      var _a3;
      const { children: children2 } = item;
      const entry = { media: getMediaElements(children2) };
      addConditionally(entry, "id", "id", children2);
      addConditionally(entry, "title", "title", children2);
      const href2 = (_a3 = getOneElement("link", children2)) === null || _a3 === void 0 ? void 0 : _a3.attribs["href"];
      if (href2) {
        entry.link = href2;
      }
      const description = fetch2("summary", children2) || fetch2("content", children2);
      if (description) {
        entry.description = description;
      }
      const pubDate = fetch2("updated", children2);
      if (pubDate) {
        entry.pubDate = new Date(pubDate);
      }
      return entry;
    })
  };
  addConditionally(feed, "id", "id", childs);
  addConditionally(feed, "title", "title", childs);
  const href = (_a2 = getOneElement("link", childs)) === null || _a2 === void 0 ? void 0 : _a2.attribs["href"];
  if (href) {
    feed.link = href;
  }
  addConditionally(feed, "description", "subtitle", childs);
  const updated = fetch2("updated", childs);
  if (updated) {
    feed.updated = new Date(updated);
  }
  addConditionally(feed, "author", "email", childs, true);
  return feed;
}
function getRssFeed(feedRoot) {
  var _a2, _b;
  const childs = (_b = (_a2 = getOneElement("channel", feedRoot.children)) === null || _a2 === void 0 ? void 0 : _a2.children) !== null && _b !== void 0 ? _b : [];
  const feed = {
    type: feedRoot.name.substr(0, 3),
    id: "",
    items: getElementsByTagName("item", feedRoot.children).map((item) => {
      const { children: children2 } = item;
      const entry = { media: getMediaElements(children2) };
      addConditionally(entry, "id", "guid", children2);
      addConditionally(entry, "title", "title", children2);
      addConditionally(entry, "link", "link", children2);
      addConditionally(entry, "description", "description", children2);
      const pubDate = fetch2("pubDate", children2) || fetch2("dc:date", children2);
      if (pubDate)
        entry.pubDate = new Date(pubDate);
      return entry;
    })
  };
  addConditionally(feed, "title", "title", childs);
  addConditionally(feed, "link", "link", childs);
  addConditionally(feed, "description", "description", childs);
  const updated = fetch2("lastBuildDate", childs);
  if (updated) {
    feed.updated = new Date(updated);
  }
  addConditionally(feed, "author", "managingEditor", childs, true);
  return feed;
}
var MEDIA_KEYS_STRING = ["url", "type", "lang"];
var MEDIA_KEYS_INT = [
  "fileSize",
  "bitrate",
  "framerate",
  "samplingrate",
  "channels",
  "duration",
  "height",
  "width"
];
function getMediaElements(where) {
  return getElementsByTagName("media:content", where).map((elem) => {
    const { attribs } = elem;
    const media = {
      medium: attribs["medium"],
      isDefault: !!attribs["isDefault"]
    };
    for (const attrib of MEDIA_KEYS_STRING) {
      if (attribs[attrib]) {
        media[attrib] = attribs[attrib];
      }
    }
    for (const attrib of MEDIA_KEYS_INT) {
      if (attribs[attrib]) {
        media[attrib] = parseInt(attribs[attrib], 10);
      }
    }
    if (attribs["expression"]) {
      media.expression = attribs["expression"];
    }
    return media;
  });
}
function getOneElement(tagName, node) {
  return getElementsByTagName(tagName, node, true, 1)[0];
}
function fetch2(tagName, where, recurse = false) {
  return textContent(getElementsByTagName(tagName, where, recurse, 1)).trim();
}
function addConditionally(obj, prop2, tagName, where, recurse = false) {
  const val2 = fetch2(tagName, where, recurse);
  if (val2)
    obj[prop2] = val2;
}
function isValidFeed(value) {
  return value === "rss" || value === "feed" || value === "rdf:RDF";
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/static.js
function render2(that, dom, options) {
  if (!that)
    return "";
  return that(dom !== null && dom !== void 0 ? dom : that._root.children, null, void 0, options).toString();
}
function isOptions(dom, options) {
  return !options && typeof dom === "object" && dom != null && !("length" in dom) && !("type" in dom);
}
function html(dom, options) {
  const toRender = isOptions(dom) ? (options = dom, void 0) : dom;
  const opts = {
    ...options_default,
    ...this === null || this === void 0 ? void 0 : this._options,
    ...flatten(options !== null && options !== void 0 ? options : {})
  };
  return render2(this, toRender, opts);
}
function xml(dom) {
  const options = { ...this._options, xmlMode: true };
  return render2(this, dom, options);
}
function text2(elements) {
  const elems = elements ? elements : this ? this.root() : [];
  let ret = "";
  for (let i = 0; i < elems.length; i++) {
    ret += textContent(elems[i]);
  }
  return ret;
}
function parseHTML(data2, context, keepScripts = typeof context === "boolean" ? context : false) {
  if (!data2 || typeof data2 !== "string") {
    return null;
  }
  if (typeof context === "boolean") {
    keepScripts = context;
  }
  const parsed = this.load(data2, options_default, false);
  if (!keepScripts) {
    parsed("script").remove();
  }
  return parsed.root()[0].children.slice();
}
function root() {
  return this(this._root);
}
function contains(container, contained) {
  if (contained === container) {
    return false;
  }
  let next2 = contained;
  while (next2 && next2 !== next2.parent) {
    next2 = next2.parent;
    if (next2 === container) {
      return true;
    }
  }
  return false;
}
function merge(arr1, arr2) {
  if (!isArrayLike(arr1) || !isArrayLike(arr2)) {
    return;
  }
  let newLength = arr1.length;
  const len = +arr2.length;
  for (let i = 0; i < len; i++) {
    arr1[newLength++] = arr2[i];
  }
  arr1.length = newLength;
  return arr1;
}
function isArrayLike(item) {
  if (Array.isArray(item)) {
    return true;
  }
  if (typeof item !== "object" || !Object.prototype.hasOwnProperty.call(item, "length") || typeof item.length !== "number" || item.length < 0) {
    return false;
  }
  for (let i = 0; i < item.length; i++) {
    if (!(i in item)) {
      return false;
    }
  }
  return true;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/attributes.js
var attributes_exports = {};
__export(attributes_exports, {
  addClass: () => addClass,
  attr: () => attr,
  data: () => data,
  hasClass: () => hasClass,
  prop: () => prop,
  removeAttr: () => removeAttr,
  removeClass: () => removeClass,
  toggleClass: () => toggleClass,
  val: () => val
});

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/utils.js
function isCheerio(maybeCheerio) {
  return maybeCheerio.cheerio != null;
}
function camelCase(str) {
  return str.replace(/[_.-](\w|$)/g, (_, x) => x.toUpperCase());
}
function cssCase(str) {
  return str.replace(/[A-Z]/g, "-$&").toLowerCase();
}
function domEach(array, fn) {
  const len = array.length;
  for (let i = 0; i < len; i++)
    fn(array[i], i);
  return array;
}
function cloneDom(dom) {
  const clone2 = "length" in dom ? Array.prototype.map.call(dom, (el) => cloneNode(el, true)) : [cloneNode(dom, true)];
  const root3 = new Document(clone2);
  clone2.forEach((node) => {
    node.parent = root3;
  });
  return clone2;
}
var CharacterCodes;
(function(CharacterCodes2) {
  CharacterCodes2[CharacterCodes2["LowerA"] = 97] = "LowerA";
  CharacterCodes2[CharacterCodes2["LowerZ"] = 122] = "LowerZ";
  CharacterCodes2[CharacterCodes2["UpperA"] = 65] = "UpperA";
  CharacterCodes2[CharacterCodes2["UpperZ"] = 90] = "UpperZ";
  CharacterCodes2[CharacterCodes2["Exclamation"] = 33] = "Exclamation";
})(CharacterCodes || (CharacterCodes = {}));
function isHtml(str) {
  const tagStart = str.indexOf("<");
  if (tagStart < 0 || tagStart > str.length - 3)
    return false;
  const tagChar = str.charCodeAt(tagStart + 1);
  return (tagChar >= CharacterCodes.LowerA && tagChar <= CharacterCodes.LowerZ || tagChar >= CharacterCodes.UpperA && tagChar <= CharacterCodes.UpperZ || tagChar === CharacterCodes.Exclamation) && str.includes(">", tagStart + 2);
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/attributes.js
var hasOwn = Object.prototype.hasOwnProperty;
var rspace = /\s+/;
var dataAttrPrefix = "data-";
var primitives = {
  null: null,
  true: true,
  false: false
};
var rboolean = /^(?:autofocus|autoplay|async|checked|controls|defer|disabled|hidden|loop|multiple|open|readonly|required|scoped|selected)$/i;
var rbrace = /^{[^]*}$|^\[[^]*]$/;
function getAttr(elem, name, xmlMode) {
  var _a2;
  if (!elem || !isTag2(elem))
    return void 0;
  (_a2 = elem.attribs) !== null && _a2 !== void 0 ? _a2 : elem.attribs = {};
  if (!name) {
    return elem.attribs;
  }
  if (hasOwn.call(elem.attribs, name)) {
    return !xmlMode && rboolean.test(name) ? name : elem.attribs[name];
  }
  if (elem.name === "option" && name === "value") {
    return text2(elem.children);
  }
  if (elem.name === "input" && (elem.attribs["type"] === "radio" || elem.attribs["type"] === "checkbox") && name === "value") {
    return "on";
  }
  return void 0;
}
function setAttr(el, name, value) {
  if (value === null) {
    removeAttribute(el, name);
  } else {
    el.attribs[name] = `${value}`;
  }
}
function attr(name, value) {
  if (typeof name === "object" || value !== void 0) {
    if (typeof value === "function") {
      if (typeof name !== "string") {
        {
          throw new Error("Bad combination of arguments.");
        }
      }
      return domEach(this, (el, i) => {
        if (isTag2(el))
          setAttr(el, name, value.call(el, i, el.attribs[name]));
      });
    }
    return domEach(this, (el) => {
      if (!isTag2(el))
        return;
      if (typeof name === "object") {
        Object.keys(name).forEach((objName) => {
          const objValue = name[objName];
          setAttr(el, objName, objValue);
        });
      } else {
        setAttr(el, name, value);
      }
    });
  }
  return arguments.length > 1 ? this : getAttr(this[0], name, this.options.xmlMode);
}
function getProp(el, name, xmlMode) {
  return name in el ? (
    // @ts-expect-error TS doesn't like us accessing the value directly here.
    el[name]
  ) : !xmlMode && rboolean.test(name) ? getAttr(el, name, false) !== void 0 : getAttr(el, name, xmlMode);
}
function setProp(el, name, value, xmlMode) {
  if (name in el) {
    el[name] = value;
  } else {
    setAttr(el, name, !xmlMode && rboolean.test(name) ? value ? "" : null : `${value}`);
  }
}
function prop(name, value) {
  var _a2;
  if (typeof name === "string" && value === void 0) {
    const el = this[0];
    if (!el || !isTag2(el))
      return void 0;
    switch (name) {
      case "style": {
        const property = this.css();
        const keys = Object.keys(property);
        keys.forEach((p, i) => {
          property[i] = p;
        });
        property.length = keys.length;
        return property;
      }
      case "tagName":
      case "nodeName": {
        return el.name.toUpperCase();
      }
      case "href":
      case "src": {
        const prop2 = (_a2 = el.attribs) === null || _a2 === void 0 ? void 0 : _a2[name];
        if (typeof URL !== "undefined" && (name === "href" && (el.tagName === "a" || el.name === "link") || name === "src" && (el.tagName === "img" || el.tagName === "iframe" || el.tagName === "audio" || el.tagName === "video" || el.tagName === "source")) && prop2 !== void 0 && this.options.baseURI) {
          return new URL(prop2, this.options.baseURI).href;
        }
        return prop2;
      }
      case "innerText": {
        return innerText(el);
      }
      case "textContent": {
        return textContent(el);
      }
      case "outerHTML":
        return this.clone().wrap("<container />").parent().html();
      case "innerHTML":
        return this.html();
      default:
        return getProp(el, name, this.options.xmlMode);
    }
  }
  if (typeof name === "object" || value !== void 0) {
    if (typeof value === "function") {
      if (typeof name === "object") {
        throw new Error("Bad combination of arguments.");
      }
      return domEach(this, (el, i) => {
        if (isTag2(el)) {
          setProp(el, name, value.call(el, i, getProp(el, name, this.options.xmlMode)), this.options.xmlMode);
        }
      });
    }
    return domEach(this, (el) => {
      if (!isTag2(el))
        return;
      if (typeof name === "object") {
        Object.keys(name).forEach((key) => {
          const val2 = name[key];
          setProp(el, key, val2, this.options.xmlMode);
        });
      } else {
        setProp(el, name, value, this.options.xmlMode);
      }
    });
  }
  return void 0;
}
function setData(el, name, value) {
  var _a2;
  const elem = el;
  (_a2 = elem.data) !== null && _a2 !== void 0 ? _a2 : elem.data = {};
  if (typeof name === "object")
    Object.assign(elem.data, name);
  else if (typeof name === "string" && value !== void 0) {
    elem.data[name] = value;
  }
}
function readData(el, name) {
  let domNames;
  let jsNames;
  let value;
  if (name == null) {
    domNames = Object.keys(el.attribs).filter((attrName) => attrName.startsWith(dataAttrPrefix));
    jsNames = domNames.map((domName) => camelCase(domName.slice(dataAttrPrefix.length)));
  } else {
    domNames = [dataAttrPrefix + cssCase(name)];
    jsNames = [name];
  }
  for (let idx = 0; idx < domNames.length; ++idx) {
    const domName = domNames[idx];
    const jsName = jsNames[idx];
    if (hasOwn.call(el.attribs, domName) && !hasOwn.call(el.data, jsName)) {
      value = el.attribs[domName];
      if (hasOwn.call(primitives, value)) {
        value = primitives[value];
      } else if (value === String(Number(value))) {
        value = Number(value);
      } else if (rbrace.test(value)) {
        try {
          value = JSON.parse(value);
        } catch (e) {
        }
      }
      el.data[jsName] = value;
    }
  }
  return name == null ? el.data : value;
}
function data(name, value) {
  var _a2;
  const elem = this[0];
  if (!elem || !isTag2(elem))
    return;
  const dataEl = elem;
  (_a2 = dataEl.data) !== null && _a2 !== void 0 ? _a2 : dataEl.data = {};
  if (!name) {
    return readData(dataEl);
  }
  if (typeof name === "object" || value !== void 0) {
    domEach(this, (el) => {
      if (isTag2(el)) {
        if (typeof name === "object")
          setData(el, name);
        else
          setData(el, name, value);
      }
    });
    return this;
  }
  if (hasOwn.call(dataEl.data, name)) {
    return dataEl.data[name];
  }
  return readData(dataEl, name);
}
function val(value) {
  const querying = arguments.length === 0;
  const element = this[0];
  if (!element || !isTag2(element))
    return querying ? void 0 : this;
  switch (element.name) {
    case "textarea":
      return this.text(value);
    case "select": {
      const option = this.find("option:selected");
      if (!querying) {
        if (this.attr("multiple") == null && typeof value === "object") {
          return this;
        }
        this.find("option").removeAttr("selected");
        const values = typeof value !== "object" ? [value] : value;
        for (let i = 0; i < values.length; i++) {
          this.find(`option[value="${values[i]}"]`).attr("selected", "");
        }
        return this;
      }
      return this.attr("multiple") ? option.toArray().map((el) => text2(el.children)) : option.attr("value");
    }
    case "input":
    case "option":
      return querying ? this.attr("value") : this.attr("value", value);
  }
  return void 0;
}
function removeAttribute(elem, name) {
  if (!elem.attribs || !hasOwn.call(elem.attribs, name))
    return;
  delete elem.attribs[name];
}
function splitNames(names) {
  return names ? names.trim().split(rspace) : [];
}
function removeAttr(name) {
  const attrNames = splitNames(name);
  for (let i = 0; i < attrNames.length; i++) {
    domEach(this, (elem) => {
      if (isTag2(elem))
        removeAttribute(elem, attrNames[i]);
    });
  }
  return this;
}
function hasClass(className) {
  return this.toArray().some((elem) => {
    const clazz = isTag2(elem) && elem.attribs["class"];
    let idx = -1;
    if (clazz && className.length) {
      while ((idx = clazz.indexOf(className, idx + 1)) > -1) {
        const end2 = idx + className.length;
        if ((idx === 0 || rspace.test(clazz[idx - 1])) && (end2 === clazz.length || rspace.test(clazz[end2]))) {
          return true;
        }
      }
    }
    return false;
  });
}
function addClass(value) {
  if (typeof value === "function") {
    return domEach(this, (el, i) => {
      if (isTag2(el)) {
        const className = el.attribs["class"] || "";
        addClass.call([el], value.call(el, i, className));
      }
    });
  }
  if (!value || typeof value !== "string")
    return this;
  const classNames = value.split(rspace);
  const numElements = this.length;
  for (let i = 0; i < numElements; i++) {
    const el = this[i];
    if (!isTag2(el))
      continue;
    const className = getAttr(el, "class", false);
    if (!className) {
      setAttr(el, "class", classNames.join(" ").trim());
    } else {
      let setClass = ` ${className} `;
      for (let j = 0; j < classNames.length; j++) {
        const appendClass = `${classNames[j]} `;
        if (!setClass.includes(` ${appendClass}`))
          setClass += appendClass;
      }
      setAttr(el, "class", setClass.trim());
    }
  }
  return this;
}
function removeClass(name) {
  if (typeof name === "function") {
    return domEach(this, (el, i) => {
      if (isTag2(el)) {
        removeClass.call([el], name.call(el, i, el.attribs["class"] || ""));
      }
    });
  }
  const classes = splitNames(name);
  const numClasses = classes.length;
  const removeAll = arguments.length === 0;
  return domEach(this, (el) => {
    if (!isTag2(el))
      return;
    if (removeAll) {
      el.attribs["class"] = "";
    } else {
      const elClasses = splitNames(el.attribs["class"]);
      let changed = false;
      for (let j = 0; j < numClasses; j++) {
        const index2 = elClasses.indexOf(classes[j]);
        if (index2 >= 0) {
          elClasses.splice(index2, 1);
          changed = true;
          j--;
        }
      }
      if (changed) {
        el.attribs["class"] = elClasses.join(" ");
      }
    }
  });
}
function toggleClass(value, stateVal) {
  if (typeof value === "function") {
    return domEach(this, (el, i) => {
      if (isTag2(el)) {
        toggleClass.call([el], value.call(el, i, el.attribs["class"] || "", stateVal), stateVal);
      }
    });
  }
  if (!value || typeof value !== "string")
    return this;
  const classNames = value.split(rspace);
  const numClasses = classNames.length;
  const state = typeof stateVal === "boolean" ? stateVal ? 1 : -1 : 0;
  const numElements = this.length;
  for (let i = 0; i < numElements; i++) {
    const el = this[i];
    if (!isTag2(el))
      continue;
    const elementClasses = splitNames(el.attribs["class"]);
    for (let j = 0; j < numClasses; j++) {
      const index2 = elementClasses.indexOf(classNames[j]);
      if (state >= 0 && index2 < 0) {
        elementClasses.push(classNames[j]);
      } else if (state <= 0 && index2 >= 0) {
        elementClasses.splice(index2, 1);
      }
    }
    el.attribs["class"] = elementClasses.join(" ");
  }
  return this;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/traversing.js
var traversing_exports = {};
__export(traversing_exports, {
  add: () => add,
  addBack: () => addBack,
  children: () => children,
  closest: () => closest,
  contents: () => contents,
  each: () => each,
  end: () => end,
  eq: () => eq,
  filter: () => filter3,
  filterArray: () => filterArray,
  find: () => find3,
  first: () => first,
  get: () => get,
  has: () => has,
  index: () => index,
  is: () => is3,
  last: () => last,
  map: () => map,
  next: () => next,
  nextAll: () => nextAll,
  nextUntil: () => nextUntil,
  not: () => not,
  parent: () => parent,
  parents: () => parents,
  parentsUntil: () => parentsUntil,
  prev: () => prev,
  prevAll: () => prevAll,
  prevUntil: () => prevUntil,
  siblings: () => siblings,
  slice: () => slice,
  toArray: () => toArray
});

// node_modules/.pnpm/cheerio-select@2.1.0/node_modules/cheerio-select/lib/esm/index.js
var import_css_what5 = __toESM(require_commonjs(), 1);

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/index.js
var import_boolbase6 = __toESM(require_boolbase(), 1);

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/compile.js
var import_css_what4 = __toESM(require_commonjs(), 1);
var import_boolbase5 = __toESM(require_boolbase(), 1);

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/sort.js
var import_css_what = __toESM(require_commonjs(), 1);
var procedure = /* @__PURE__ */ new Map([
  [import_css_what.SelectorType.Universal, 50],
  [import_css_what.SelectorType.Tag, 30],
  [import_css_what.SelectorType.Attribute, 1],
  [import_css_what.SelectorType.Pseudo, 0]
]);
function isTraversal(token) {
  return !procedure.has(token.type);
}
var attributes = /* @__PURE__ */ new Map([
  [import_css_what.AttributeAction.Exists, 10],
  [import_css_what.AttributeAction.Equals, 8],
  [import_css_what.AttributeAction.Not, 7],
  [import_css_what.AttributeAction.Start, 6],
  [import_css_what.AttributeAction.End, 6],
  [import_css_what.AttributeAction.Any, 5]
]);
function sortByProcedure(arr) {
  const procs = arr.map(getProcedure);
  for (let i = 1; i < arr.length; i++) {
    const procNew = procs[i];
    if (procNew < 0)
      continue;
    for (let j = i - 1; j >= 0 && procNew < procs[j]; j--) {
      const token = arr[j + 1];
      arr[j + 1] = arr[j];
      arr[j] = token;
      procs[j + 1] = procs[j];
      procs[j] = procNew;
    }
  }
}
function getProcedure(token) {
  var _a2, _b;
  let proc = (_a2 = procedure.get(token.type)) !== null && _a2 !== void 0 ? _a2 : -1;
  if (token.type === import_css_what.SelectorType.Attribute) {
    proc = (_b = attributes.get(token.action)) !== null && _b !== void 0 ? _b : 4;
    if (token.action === import_css_what.AttributeAction.Equals && token.name === "id") {
      proc = 9;
    }
    if (token.ignoreCase) {
      proc >>= 1;
    }
  } else if (token.type === import_css_what.SelectorType.Pseudo) {
    if (!token.data) {
      proc = 3;
    } else if (token.name === "has" || token.name === "contains") {
      proc = 0;
    } else if (Array.isArray(token.data)) {
      proc = Math.min(...token.data.map((d) => Math.min(...d.map(getProcedure))));
      if (proc < 0) {
        proc = 0;
      }
    } else {
      proc = 2;
    }
  }
  return proc;
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/attributes.js
var import_boolbase = __toESM(require_boolbase(), 1);
var reChars = /[-[\]{}()*+?.,\\^$|#\s]/g;
function escapeRegex(value) {
  return value.replace(reChars, "\\$&");
}
var caseInsensitiveAttributes = /* @__PURE__ */ new Set([
  "accept",
  "accept-charset",
  "align",
  "alink",
  "axis",
  "bgcolor",
  "charset",
  "checked",
  "clear",
  "codetype",
  "color",
  "compact",
  "declare",
  "defer",
  "dir",
  "direction",
  "disabled",
  "enctype",
  "face",
  "frame",
  "hreflang",
  "http-equiv",
  "lang",
  "language",
  "link",
  "media",
  "method",
  "multiple",
  "nohref",
  "noresize",
  "noshade",
  "nowrap",
  "readonly",
  "rel",
  "rev",
  "rules",
  "scope",
  "scrolling",
  "selected",
  "shape",
  "target",
  "text",
  "type",
  "valign",
  "valuetype",
  "vlink"
]);
function shouldIgnoreCase(selector, options) {
  return typeof selector.ignoreCase === "boolean" ? selector.ignoreCase : selector.ignoreCase === "quirks" ? !!options.quirksMode : !options.xmlMode && caseInsensitiveAttributes.has(selector.name);
}
var attributeRules = {
  equals(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name } = data2;
    let { value } = data2;
    if (shouldIgnoreCase(data2, options)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && attr2.length === value.length && attr2.toLowerCase() === value && next2(elem);
      };
    }
    return (elem) => adapter2.getAttributeValue(elem, name) === value && next2(elem);
  },
  hyphen(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name } = data2;
    let { value } = data2;
    const len = value.length;
    if (shouldIgnoreCase(data2, options)) {
      value = value.toLowerCase();
      return function hyphenIC(elem) {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && (attr2.length === len || attr2.charAt(len) === "-") && attr2.substr(0, len).toLowerCase() === value && next2(elem);
      };
    }
    return function hyphen(elem) {
      const attr2 = adapter2.getAttributeValue(elem, name);
      return attr2 != null && (attr2.length === len || attr2.charAt(len) === "-") && attr2.substr(0, len) === value && next2(elem);
    };
  },
  element(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name, value } = data2;
    if (/\s/.test(value)) {
      return import_boolbase.default.falseFunc;
    }
    const regex = new RegExp(`(?:^|\\s)${escapeRegex(value)}(?:$|\\s)`, shouldIgnoreCase(data2, options) ? "i" : "");
    return function element(elem) {
      const attr2 = adapter2.getAttributeValue(elem, name);
      return attr2 != null && attr2.length >= value.length && regex.test(attr2) && next2(elem);
    };
  },
  exists(next2, { name }, { adapter: adapter2 }) {
    return (elem) => adapter2.hasAttrib(elem, name) && next2(elem);
  },
  start(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name } = data2;
    let { value } = data2;
    const len = value.length;
    if (len === 0) {
      return import_boolbase.default.falseFunc;
    }
    if (shouldIgnoreCase(data2, options)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && attr2.length >= len && attr2.substr(0, len).toLowerCase() === value && next2(elem);
      };
    }
    return (elem) => {
      var _a2;
      return !!((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.startsWith(value)) && next2(elem);
    };
  },
  end(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name } = data2;
    let { value } = data2;
    const len = -value.length;
    if (len === 0) {
      return import_boolbase.default.falseFunc;
    }
    if (shouldIgnoreCase(data2, options)) {
      value = value.toLowerCase();
      return (elem) => {
        var _a2;
        return ((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.substr(len).toLowerCase()) === value && next2(elem);
      };
    }
    return (elem) => {
      var _a2;
      return !!((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.endsWith(value)) && next2(elem);
    };
  },
  any(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name, value } = data2;
    if (value === "") {
      return import_boolbase.default.falseFunc;
    }
    if (shouldIgnoreCase(data2, options)) {
      const regex = new RegExp(escapeRegex(value), "i");
      return function anyIC(elem) {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return attr2 != null && attr2.length >= value.length && regex.test(attr2) && next2(elem);
      };
    }
    return (elem) => {
      var _a2;
      return !!((_a2 = adapter2.getAttributeValue(elem, name)) === null || _a2 === void 0 ? void 0 : _a2.includes(value)) && next2(elem);
    };
  },
  not(next2, data2, options) {
    const { adapter: adapter2 } = options;
    const { name } = data2;
    let { value } = data2;
    if (value === "") {
      return (elem) => !!adapter2.getAttributeValue(elem, name) && next2(elem);
    } else if (shouldIgnoreCase(data2, options)) {
      value = value.toLowerCase();
      return (elem) => {
        const attr2 = adapter2.getAttributeValue(elem, name);
        return (attr2 == null || attr2.length !== value.length || attr2.toLowerCase() !== value) && next2(elem);
      };
    }
    return (elem) => adapter2.getAttributeValue(elem, name) !== value && next2(elem);
  }
};

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/pseudo-selectors/index.js
var import_css_what2 = __toESM(require_commonjs(), 1);

// node_modules/.pnpm/nth-check@2.1.1/node_modules/nth-check/lib/esm/parse.js
var whitespace = /* @__PURE__ */ new Set([9, 10, 12, 13, 32]);
var ZERO = "0".charCodeAt(0);
var NINE = "9".charCodeAt(0);
function parse(formula) {
  formula = formula.trim().toLowerCase();
  if (formula === "even") {
    return [2, 0];
  } else if (formula === "odd") {
    return [2, 1];
  }
  let idx = 0;
  let a = 0;
  let sign = readSign();
  let number = readNumber();
  if (idx < formula.length && formula.charAt(idx) === "n") {
    idx++;
    a = sign * (number !== null && number !== void 0 ? number : 1);
    skipWhitespace();
    if (idx < formula.length) {
      sign = readSign();
      skipWhitespace();
      number = readNumber();
    } else {
      sign = number = 0;
    }
  }
  if (number === null || idx < formula.length) {
    throw new Error(`n-th rule couldn't be parsed ('${formula}')`);
  }
  return [a, sign * number];
  function readSign() {
    if (formula.charAt(idx) === "-") {
      idx++;
      return -1;
    }
    if (formula.charAt(idx) === "+") {
      idx++;
    }
    return 1;
  }
  function readNumber() {
    const start = idx;
    let value = 0;
    while (idx < formula.length && formula.charCodeAt(idx) >= ZERO && formula.charCodeAt(idx) <= NINE) {
      value = value * 10 + (formula.charCodeAt(idx) - ZERO);
      idx++;
    }
    return idx === start ? null : value;
  }
  function skipWhitespace() {
    while (idx < formula.length && whitespace.has(formula.charCodeAt(idx))) {
      idx++;
    }
  }
}

// node_modules/.pnpm/nth-check@2.1.1/node_modules/nth-check/lib/esm/compile.js
var import_boolbase2 = __toESM(require_boolbase(), 1);
function compile(parsed) {
  const a = parsed[0];
  const b = parsed[1] - 1;
  if (b < 0 && a <= 0)
    return import_boolbase2.default.falseFunc;
  if (a === -1)
    return (index2) => index2 <= b;
  if (a === 0)
    return (index2) => index2 === b;
  if (a === 1)
    return b < 0 ? import_boolbase2.default.trueFunc : (index2) => index2 >= b;
  const absA = Math.abs(a);
  const bMod = (b % absA + absA) % absA;
  return a > 1 ? (index2) => index2 >= b && index2 % absA === bMod : (index2) => index2 <= b && index2 % absA === bMod;
}

// node_modules/.pnpm/nth-check@2.1.1/node_modules/nth-check/lib/esm/index.js
function nthCheck(formula) {
  return compile(parse(formula));
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/pseudo-selectors/filters.js
var import_boolbase3 = __toESM(require_boolbase(), 1);
function getChildFunc(next2, adapter2) {
  return (elem) => {
    const parent2 = adapter2.getParent(elem);
    return parent2 != null && adapter2.isTag(parent2) && next2(elem);
  };
}
var filters = {
  contains(next2, text4, { adapter: adapter2 }) {
    return function contains3(elem) {
      return next2(elem) && adapter2.getText(elem).includes(text4);
    };
  },
  icontains(next2, text4, { adapter: adapter2 }) {
    const itext = text4.toLowerCase();
    return function icontains(elem) {
      return next2(elem) && adapter2.getText(elem).toLowerCase().includes(itext);
    };
  },
  // Location specific methods
  "nth-child"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthChild(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = 0; i < siblings2.length; i++) {
        if (equals(elem, siblings2[i]))
          break;
        if (adapter2.isTag(siblings2[i])) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  "nth-last-child"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthLastChild(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = siblings2.length - 1; i >= 0; i--) {
        if (equals(elem, siblings2[i]))
          break;
        if (adapter2.isTag(siblings2[i])) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  "nth-of-type"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthOfType(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = 0; i < siblings2.length; i++) {
        const currentSibling = siblings2[i];
        if (equals(elem, currentSibling))
          break;
        if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === adapter2.getName(elem)) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  "nth-last-of-type"(next2, rule, { adapter: adapter2, equals }) {
    const func = nthCheck(rule);
    if (func === import_boolbase3.default.falseFunc)
      return import_boolbase3.default.falseFunc;
    if (func === import_boolbase3.default.trueFunc)
      return getChildFunc(next2, adapter2);
    return function nthLastOfType(elem) {
      const siblings2 = adapter2.getSiblings(elem);
      let pos = 0;
      for (let i = siblings2.length - 1; i >= 0; i--) {
        const currentSibling = siblings2[i];
        if (equals(elem, currentSibling))
          break;
        if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === adapter2.getName(elem)) {
          pos++;
        }
      }
      return func(pos) && next2(elem);
    };
  },
  // TODO determine the actual root element
  root(next2, _rule, { adapter: adapter2 }) {
    return (elem) => {
      const parent2 = adapter2.getParent(elem);
      return (parent2 == null || !adapter2.isTag(parent2)) && next2(elem);
    };
  },
  scope(next2, rule, options, context) {
    const { equals } = options;
    if (!context || context.length === 0) {
      return filters["root"](next2, rule, options);
    }
    if (context.length === 1) {
      return (elem) => equals(context[0], elem) && next2(elem);
    }
    return (elem) => context.includes(elem) && next2(elem);
  },
  hover: dynamicStatePseudo("isHovered"),
  visited: dynamicStatePseudo("isVisited"),
  active: dynamicStatePseudo("isActive")
};
function dynamicStatePseudo(name) {
  return function dynamicPseudo(next2, _rule, { adapter: adapter2 }) {
    const func = adapter2[name];
    if (typeof func !== "function") {
      return import_boolbase3.default.falseFunc;
    }
    return function active(elem) {
      return func(elem) && next2(elem);
    };
  };
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/pseudo-selectors/pseudos.js
var pseudos = {
  empty(elem, { adapter: adapter2 }) {
    return !adapter2.getChildren(elem).some((elem2) => (
      // FIXME: `getText` call is potentially expensive.
      adapter2.isTag(elem2) || adapter2.getText(elem2) !== ""
    ));
  },
  "first-child"(elem, { adapter: adapter2, equals }) {
    if (adapter2.prevElementSibling) {
      return adapter2.prevElementSibling(elem) == null;
    }
    const firstChild = adapter2.getSiblings(elem).find((elem2) => adapter2.isTag(elem2));
    return firstChild != null && equals(elem, firstChild);
  },
  "last-child"(elem, { adapter: adapter2, equals }) {
    const siblings2 = adapter2.getSiblings(elem);
    for (let i = siblings2.length - 1; i >= 0; i--) {
      if (equals(elem, siblings2[i]))
        return true;
      if (adapter2.isTag(siblings2[i]))
        break;
    }
    return false;
  },
  "first-of-type"(elem, { adapter: adapter2, equals }) {
    const siblings2 = adapter2.getSiblings(elem);
    const elemName = adapter2.getName(elem);
    for (let i = 0; i < siblings2.length; i++) {
      const currentSibling = siblings2[i];
      if (equals(elem, currentSibling))
        return true;
      if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === elemName) {
        break;
      }
    }
    return false;
  },
  "last-of-type"(elem, { adapter: adapter2, equals }) {
    const siblings2 = adapter2.getSiblings(elem);
    const elemName = adapter2.getName(elem);
    for (let i = siblings2.length - 1; i >= 0; i--) {
      const currentSibling = siblings2[i];
      if (equals(elem, currentSibling))
        return true;
      if (adapter2.isTag(currentSibling) && adapter2.getName(currentSibling) === elemName) {
        break;
      }
    }
    return false;
  },
  "only-of-type"(elem, { adapter: adapter2, equals }) {
    const elemName = adapter2.getName(elem);
    return adapter2.getSiblings(elem).every((sibling) => equals(elem, sibling) || !adapter2.isTag(sibling) || adapter2.getName(sibling) !== elemName);
  },
  "only-child"(elem, { adapter: adapter2, equals }) {
    return adapter2.getSiblings(elem).every((sibling) => equals(elem, sibling) || !adapter2.isTag(sibling));
  }
};
function verifyPseudoArgs(func, name, subselect, argIndex) {
  if (subselect === null) {
    if (func.length > argIndex) {
      throw new Error(`Pseudo-class :${name} requires an argument`);
    }
  } else if (func.length === argIndex) {
    throw new Error(`Pseudo-class :${name} doesn't have any arguments`);
  }
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/pseudo-selectors/aliases.js
var aliases = {
  // Links
  "any-link": ":is(a, area, link)[href]",
  link: ":any-link:not(:visited)",
  // Forms
  // https://html.spec.whatwg.org/multipage/scripting.html#disabled-elements
  disabled: `:is(
        :is(button, input, select, textarea, optgroup, option)[disabled],
        optgroup[disabled] > option,
        fieldset[disabled]:not(fieldset[disabled] legend:first-of-type *)
    )`,
  enabled: ":not(:disabled)",
  checked: ":is(:is(input[type=radio], input[type=checkbox])[checked], option:selected)",
  required: ":is(input, select, textarea)[required]",
  optional: ":is(input, select, textarea):not([required])",
  // JQuery extensions
  // https://html.spec.whatwg.org/multipage/form-elements.html#concept-option-selectedness
  selected: "option:is([selected], select:not([multiple]):not(:has(> option[selected])) > :first-of-type)",
  checkbox: "[type=checkbox]",
  file: "[type=file]",
  password: "[type=password]",
  radio: "[type=radio]",
  reset: "[type=reset]",
  image: "[type=image]",
  submit: "[type=submit]",
  parent: ":not(:empty)",
  header: ":is(h1, h2, h3, h4, h5, h6)",
  button: ":is(button, input[type=button])",
  input: ":is(input, textarea, select, button)",
  text: "input:is(:not([type!='']), [type=text])"
};

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/pseudo-selectors/subselects.js
var import_boolbase4 = __toESM(require_boolbase(), 1);
var PLACEHOLDER_ELEMENT = {};
function ensureIsTag(next2, adapter2) {
  if (next2 === import_boolbase4.default.falseFunc)
    return import_boolbase4.default.falseFunc;
  return (elem) => adapter2.isTag(elem) && next2(elem);
}
function getNextSiblings(elem, adapter2) {
  const siblings2 = adapter2.getSiblings(elem);
  if (siblings2.length <= 1)
    return [];
  const elemIndex = siblings2.indexOf(elem);
  if (elemIndex < 0 || elemIndex === siblings2.length - 1)
    return [];
  return siblings2.slice(elemIndex + 1).filter(adapter2.isTag);
}
function copyOptions(options) {
  return {
    xmlMode: !!options.xmlMode,
    lowerCaseAttributeNames: !!options.lowerCaseAttributeNames,
    lowerCaseTags: !!options.lowerCaseTags,
    quirksMode: !!options.quirksMode,
    cacheResults: !!options.cacheResults,
    pseudos: options.pseudos,
    adapter: options.adapter,
    equals: options.equals
  };
}
var is = (next2, token, options, context, compileToken2) => {
  const func = compileToken2(token, copyOptions(options), context);
  return func === import_boolbase4.default.trueFunc ? next2 : func === import_boolbase4.default.falseFunc ? import_boolbase4.default.falseFunc : (elem) => func(elem) && next2(elem);
};
var subselects = {
  is,
  /**
   * `:matches` and `:where` are aliases for `:is`.
   */
  matches: is,
  where: is,
  not(next2, token, options, context, compileToken2) {
    const func = compileToken2(token, copyOptions(options), context);
    return func === import_boolbase4.default.falseFunc ? next2 : func === import_boolbase4.default.trueFunc ? import_boolbase4.default.falseFunc : (elem) => !func(elem) && next2(elem);
  },
  has(next2, subselect, options, _context, compileToken2) {
    const { adapter: adapter2 } = options;
    const opts = copyOptions(options);
    opts.relativeSelector = true;
    const context = subselect.some((s) => s.some(isTraversal)) ? (
      // Used as a placeholder. Will be replaced with the actual element.
      [PLACEHOLDER_ELEMENT]
    ) : void 0;
    const compiled = compileToken2(subselect, opts, context);
    if (compiled === import_boolbase4.default.falseFunc)
      return import_boolbase4.default.falseFunc;
    const hasElement = ensureIsTag(compiled, adapter2);
    if (context && compiled !== import_boolbase4.default.trueFunc) {
      const { shouldTestNextSiblings = false } = compiled;
      return (elem) => {
        if (!next2(elem))
          return false;
        context[0] = elem;
        const childs = adapter2.getChildren(elem);
        const nextElements = shouldTestNextSiblings ? [...childs, ...getNextSiblings(elem, adapter2)] : childs;
        return adapter2.existsOne(hasElement, nextElements);
      };
    }
    return (elem) => next2(elem) && adapter2.existsOne(hasElement, adapter2.getChildren(elem));
  }
};

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/pseudo-selectors/index.js
function compilePseudoSelector(next2, selector, options, context, compileToken2) {
  var _a2;
  const { name, data: data2 } = selector;
  if (Array.isArray(data2)) {
    if (!(name in subselects)) {
      throw new Error(`Unknown pseudo-class :${name}(${data2})`);
    }
    return subselects[name](next2, data2, options, context, compileToken2);
  }
  const userPseudo = (_a2 = options.pseudos) === null || _a2 === void 0 ? void 0 : _a2[name];
  const stringPseudo = typeof userPseudo === "string" ? userPseudo : aliases[name];
  if (typeof stringPseudo === "string") {
    if (data2 != null) {
      throw new Error(`Pseudo ${name} doesn't have any arguments`);
    }
    const alias = (0, import_css_what2.parse)(stringPseudo);
    return subselects["is"](next2, alias, options, context, compileToken2);
  }
  if (typeof userPseudo === "function") {
    verifyPseudoArgs(userPseudo, name, data2, 1);
    return (elem) => userPseudo(elem, data2) && next2(elem);
  }
  if (name in filters) {
    return filters[name](next2, data2, options, context);
  }
  if (name in pseudos) {
    const pseudo = pseudos[name];
    verifyPseudoArgs(pseudo, name, data2, 2);
    return (elem) => pseudo(elem, options, data2) && next2(elem);
  }
  throw new Error(`Unknown pseudo-class :${name}`);
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/general.js
var import_css_what3 = __toESM(require_commonjs(), 1);
function getElementParent(node, adapter2) {
  const parent2 = adapter2.getParent(node);
  if (parent2 && adapter2.isTag(parent2)) {
    return parent2;
  }
  return null;
}
function compileGeneralSelector(next2, selector, options, context, compileToken2) {
  const { adapter: adapter2, equals } = options;
  switch (selector.type) {
    case import_css_what3.SelectorType.PseudoElement: {
      throw new Error("Pseudo-elements are not supported by css-select");
    }
    case import_css_what3.SelectorType.ColumnCombinator: {
      throw new Error("Column combinators are not yet supported by css-select");
    }
    case import_css_what3.SelectorType.Attribute: {
      if (selector.namespace != null) {
        throw new Error("Namespaced attributes are not yet supported by css-select");
      }
      if (!options.xmlMode || options.lowerCaseAttributeNames) {
        selector.name = selector.name.toLowerCase();
      }
      return attributeRules[selector.action](next2, selector, options);
    }
    case import_css_what3.SelectorType.Pseudo: {
      return compilePseudoSelector(next2, selector, options, context, compileToken2);
    }
    // Tags
    case import_css_what3.SelectorType.Tag: {
      if (selector.namespace != null) {
        throw new Error("Namespaced tag names are not yet supported by css-select");
      }
      let { name } = selector;
      if (!options.xmlMode || options.lowerCaseTags) {
        name = name.toLowerCase();
      }
      return function tag(elem) {
        return adapter2.getName(elem) === name && next2(elem);
      };
    }
    // Traversal
    case import_css_what3.SelectorType.Descendant: {
      if (options.cacheResults === false || typeof WeakSet === "undefined") {
        return function descendant(elem) {
          let current = elem;
          while (current = getElementParent(current, adapter2)) {
            if (next2(current)) {
              return true;
            }
          }
          return false;
        };
      }
      const isFalseCache = /* @__PURE__ */ new WeakSet();
      return function cachedDescendant(elem) {
        let current = elem;
        while (current = getElementParent(current, adapter2)) {
          if (!isFalseCache.has(current)) {
            if (adapter2.isTag(current) && next2(current)) {
              return true;
            }
            isFalseCache.add(current);
          }
        }
        return false;
      };
    }
    case "_flexibleDescendant": {
      return function flexibleDescendant(elem) {
        let current = elem;
        do {
          if (next2(current))
            return true;
        } while (current = getElementParent(current, adapter2));
        return false;
      };
    }
    case import_css_what3.SelectorType.Parent: {
      return function parent2(elem) {
        return adapter2.getChildren(elem).some((elem2) => adapter2.isTag(elem2) && next2(elem2));
      };
    }
    case import_css_what3.SelectorType.Child: {
      return function child(elem) {
        const parent2 = adapter2.getParent(elem);
        return parent2 != null && adapter2.isTag(parent2) && next2(parent2);
      };
    }
    case import_css_what3.SelectorType.Sibling: {
      return function sibling(elem) {
        const siblings2 = adapter2.getSiblings(elem);
        for (let i = 0; i < siblings2.length; i++) {
          const currentSibling = siblings2[i];
          if (equals(elem, currentSibling))
            break;
          if (adapter2.isTag(currentSibling) && next2(currentSibling)) {
            return true;
          }
        }
        return false;
      };
    }
    case import_css_what3.SelectorType.Adjacent: {
      if (adapter2.prevElementSibling) {
        return function adjacent(elem) {
          const previous = adapter2.prevElementSibling(elem);
          return previous != null && next2(previous);
        };
      }
      return function adjacent(elem) {
        const siblings2 = adapter2.getSiblings(elem);
        let lastElement;
        for (let i = 0; i < siblings2.length; i++) {
          const currentSibling = siblings2[i];
          if (equals(elem, currentSibling))
            break;
          if (adapter2.isTag(currentSibling)) {
            lastElement = currentSibling;
          }
        }
        return !!lastElement && next2(lastElement);
      };
    }
    case import_css_what3.SelectorType.Universal: {
      if (selector.namespace != null && selector.namespace !== "*") {
        throw new Error("Namespaced universal selectors are not yet supported by css-select");
      }
      return next2;
    }
  }
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/compile.js
function compile2(selector, options, context) {
  const next2 = compileUnsafe(selector, options, context);
  return ensureIsTag(next2, options.adapter);
}
function compileUnsafe(selector, options, context) {
  const token = typeof selector === "string" ? (0, import_css_what4.parse)(selector) : selector;
  return compileToken(token, options, context);
}
function includesScopePseudo(t) {
  return t.type === import_css_what4.SelectorType.Pseudo && (t.name === "scope" || Array.isArray(t.data) && t.data.some((data2) => data2.some(includesScopePseudo)));
}
var DESCENDANT_TOKEN = { type: import_css_what4.SelectorType.Descendant };
var FLEXIBLE_DESCENDANT_TOKEN = {
  type: "_flexibleDescendant"
};
var SCOPE_TOKEN = {
  type: import_css_what4.SelectorType.Pseudo,
  name: "scope",
  data: null
};
function absolutize(token, { adapter: adapter2 }, context) {
  const hasContext = !!(context === null || context === void 0 ? void 0 : context.every((e) => {
    const parent2 = adapter2.isTag(e) && adapter2.getParent(e);
    return e === PLACEHOLDER_ELEMENT || parent2 && adapter2.isTag(parent2);
  }));
  for (const t of token) {
    if (t.length > 0 && isTraversal(t[0]) && t[0].type !== import_css_what4.SelectorType.Descendant) {
    } else if (hasContext && !t.some(includesScopePseudo)) {
      t.unshift(DESCENDANT_TOKEN);
    } else {
      continue;
    }
    t.unshift(SCOPE_TOKEN);
  }
}
function compileToken(token, options, context) {
  var _a2;
  token.forEach(sortByProcedure);
  context = (_a2 = options.context) !== null && _a2 !== void 0 ? _a2 : context;
  const isArrayContext = Array.isArray(context);
  const finalContext = context && (Array.isArray(context) ? context : [context]);
  if (options.relativeSelector !== false) {
    absolutize(token, options, finalContext);
  } else if (token.some((t) => t.length > 0 && isTraversal(t[0]))) {
    throw new Error("Relative selectors are not allowed when the `relativeSelector` option is disabled");
  }
  let shouldTestNextSiblings = false;
  const query = token.map((rules) => {
    if (rules.length >= 2) {
      const [first2, second] = rules;
      if (first2.type !== import_css_what4.SelectorType.Pseudo || first2.name !== "scope") {
      } else if (isArrayContext && second.type === import_css_what4.SelectorType.Descendant) {
        rules[1] = FLEXIBLE_DESCENDANT_TOKEN;
      } else if (second.type === import_css_what4.SelectorType.Adjacent || second.type === import_css_what4.SelectorType.Sibling) {
        shouldTestNextSiblings = true;
      }
    }
    return compileRules(rules, options, finalContext);
  }).reduce(reduceRules, import_boolbase5.default.falseFunc);
  query.shouldTestNextSiblings = shouldTestNextSiblings;
  return query;
}
function compileRules(rules, options, context) {
  var _a2;
  return rules.reduce((previous, rule) => previous === import_boolbase5.default.falseFunc ? import_boolbase5.default.falseFunc : compileGeneralSelector(previous, rule, options, context, compileToken), (_a2 = options.rootFunc) !== null && _a2 !== void 0 ? _a2 : import_boolbase5.default.trueFunc);
}
function reduceRules(a, b) {
  if (b === import_boolbase5.default.falseFunc || a === import_boolbase5.default.trueFunc) {
    return a;
  }
  if (a === import_boolbase5.default.falseFunc || b === import_boolbase5.default.trueFunc) {
    return b;
  }
  return function combine(elem) {
    return a(elem) || b(elem);
  };
}

// node_modules/.pnpm/css-select@5.1.0/node_modules/css-select/lib/esm/index.js
var defaultEquals = (a, b) => a === b;
var defaultOptions = {
  adapter: esm_exports2,
  equals: defaultEquals
};
function convertOptionFormats(options) {
  var _a2, _b, _c, _d;
  const opts = options !== null && options !== void 0 ? options : defaultOptions;
  (_a2 = opts.adapter) !== null && _a2 !== void 0 ? _a2 : opts.adapter = esm_exports2;
  (_b = opts.equals) !== null && _b !== void 0 ? _b : opts.equals = (_d = (_c = opts.adapter) === null || _c === void 0 ? void 0 : _c.equals) !== null && _d !== void 0 ? _d : defaultEquals;
  return opts;
}
function wrapCompile(func) {
  return function addAdapter(selector, options, context) {
    const opts = convertOptionFormats(options);
    return func(selector, opts, context);
  };
}
var compile3 = wrapCompile(compile2);
var _compileUnsafe = wrapCompile(compileUnsafe);
var _compileToken = wrapCompile(compileToken);
function getSelectorFunc(searchFunc) {
  return function select2(query, elements, options) {
    const opts = convertOptionFormats(options);
    if (typeof query !== "function") {
      query = compileUnsafe(query, opts, elements);
    }
    const filteredElements = prepareContext(elements, opts.adapter, query.shouldTestNextSiblings);
    return searchFunc(query, filteredElements, opts);
  };
}
function prepareContext(elems, adapter2, shouldTestNextSiblings = false) {
  if (shouldTestNextSiblings) {
    elems = appendNextSiblings(elems, adapter2);
  }
  return Array.isArray(elems) ? adapter2.removeSubsets(elems) : adapter2.getChildren(elems);
}
function appendNextSiblings(elem, adapter2) {
  const elems = Array.isArray(elem) ? elem.slice(0) : [elem];
  const elemsLength = elems.length;
  for (let i = 0; i < elemsLength; i++) {
    const nextSiblings = getNextSiblings(elems[i], adapter2);
    elems.push(...nextSiblings);
  }
  return elems;
}
var selectAll = getSelectorFunc((query, elems, options) => query === import_boolbase6.default.falseFunc || !elems || elems.length === 0 ? [] : options.adapter.findAll(query, elems));
var selectOne = getSelectorFunc((query, elems, options) => query === import_boolbase6.default.falseFunc || !elems || elems.length === 0 ? null : options.adapter.findOne(query, elems));

// node_modules/.pnpm/cheerio-select@2.1.0/node_modules/cheerio-select/lib/esm/index.js
var boolbase7 = __toESM(require_boolbase(), 1);

// node_modules/.pnpm/cheerio-select@2.1.0/node_modules/cheerio-select/lib/esm/positionals.js
var filterNames = /* @__PURE__ */ new Set([
  "first",
  "last",
  "eq",
  "gt",
  "nth",
  "lt",
  "even",
  "odd"
]);
function isFilter(s) {
  if (s.type !== "pseudo")
    return false;
  if (filterNames.has(s.name))
    return true;
  if (s.name === "not" && Array.isArray(s.data)) {
    return s.data.some((s2) => s2.some(isFilter));
  }
  return false;
}
function getLimit(filter4, data2, partLimit) {
  const num = data2 != null ? parseInt(data2, 10) : NaN;
  switch (filter4) {
    case "first":
      return 1;
    case "nth":
    case "eq":
      return isFinite(num) ? num >= 0 ? num + 1 : Infinity : 0;
    case "lt":
      return isFinite(num) ? num >= 0 ? Math.min(num, partLimit) : Infinity : 0;
    case "gt":
      return isFinite(num) ? Infinity : 0;
    case "odd":
      return 2 * partLimit;
    case "even":
      return 2 * partLimit - 1;
    case "last":
    case "not":
      return Infinity;
  }
}

// node_modules/.pnpm/cheerio-select@2.1.0/node_modules/cheerio-select/lib/esm/helpers.js
function getDocumentRoot(node) {
  while (node.parent)
    node = node.parent;
  return node;
}
function groupSelectors(selectors) {
  const filteredSelectors = [];
  const plainSelectors = [];
  for (const selector of selectors) {
    if (selector.some(isFilter)) {
      filteredSelectors.push(selector);
    } else {
      plainSelectors.push(selector);
    }
  }
  return [plainSelectors, filteredSelectors];
}

// node_modules/.pnpm/cheerio-select@2.1.0/node_modules/cheerio-select/lib/esm/index.js
var UNIVERSAL_SELECTOR = {
  type: import_css_what5.SelectorType.Universal,
  namespace: null
};
var SCOPE_PSEUDO = {
  type: import_css_what5.SelectorType.Pseudo,
  name: "scope",
  data: null
};
function is2(element, selector, options = {}) {
  return some([element], selector, options);
}
function some(elements, selector, options = {}) {
  if (typeof selector === "function")
    return elements.some(selector);
  const [plain, filtered] = groupSelectors((0, import_css_what5.parse)(selector));
  return plain.length > 0 && elements.some(_compileToken(plain, options)) || filtered.some((sel) => filterBySelector(sel, elements, options).length > 0);
}
function filterByPosition(filter4, elems, data2, options) {
  const num = typeof data2 === "string" ? parseInt(data2, 10) : NaN;
  switch (filter4) {
    case "first":
    case "lt":
      return elems;
    case "last":
      return elems.length > 0 ? [elems[elems.length - 1]] : elems;
    case "nth":
    case "eq":
      return isFinite(num) && Math.abs(num) < elems.length ? [num < 0 ? elems[elems.length + num] : elems[num]] : [];
    case "gt":
      return isFinite(num) ? elems.slice(num + 1) : [];
    case "even":
      return elems.filter((_, i) => i % 2 === 0);
    case "odd":
      return elems.filter((_, i) => i % 2 === 1);
    case "not": {
      const filtered = new Set(filterParsed(data2, elems, options));
      return elems.filter((e) => !filtered.has(e));
    }
  }
}
function filter2(selector, elements, options = {}) {
  return filterParsed((0, import_css_what5.parse)(selector), elements, options);
}
function filterParsed(selector, elements, options) {
  if (elements.length === 0)
    return [];
  const [plainSelectors, filteredSelectors] = groupSelectors(selector);
  let found;
  if (plainSelectors.length) {
    const filtered = filterElements(elements, plainSelectors, options);
    if (filteredSelectors.length === 0) {
      return filtered;
    }
    if (filtered.length) {
      found = new Set(filtered);
    }
  }
  for (let i = 0; i < filteredSelectors.length && (found === null || found === void 0 ? void 0 : found.size) !== elements.length; i++) {
    const filteredSelector = filteredSelectors[i];
    const missing = found ? elements.filter((e) => isTag2(e) && !found.has(e)) : elements;
    if (missing.length === 0)
      break;
    const filtered = filterBySelector(filteredSelector, elements, options);
    if (filtered.length) {
      if (!found) {
        if (i === filteredSelectors.length - 1) {
          return filtered;
        }
        found = new Set(filtered);
      } else {
        filtered.forEach((el) => found.add(el));
      }
    }
  }
  return typeof found !== "undefined" ? found.size === elements.length ? elements : (
    // Filter elements to preserve order
    elements.filter((el) => found.has(el))
  ) : [];
}
function filterBySelector(selector, elements, options) {
  var _a2;
  if (selector.some(import_css_what5.isTraversal)) {
    const root3 = (_a2 = options.root) !== null && _a2 !== void 0 ? _a2 : getDocumentRoot(elements[0]);
    const opts = { ...options, context: elements, relativeSelector: false };
    selector.push(SCOPE_PSEUDO);
    return findFilterElements(root3, selector, opts, true, elements.length);
  }
  return findFilterElements(elements, selector, options, false, elements.length);
}
function select(selector, root3, options = {}, limit = Infinity) {
  if (typeof selector === "function") {
    return find2(root3, selector);
  }
  const [plain, filtered] = groupSelectors((0, import_css_what5.parse)(selector));
  const results = filtered.map((sel) => findFilterElements(root3, sel, options, true, limit));
  if (plain.length) {
    results.push(findElements(root3, plain, options, limit));
  }
  if (results.length === 0) {
    return [];
  }
  if (results.length === 1) {
    return results[0];
  }
  return uniqueSort(results.reduce((a, b) => [...a, ...b]));
}
function findFilterElements(root3, selector, options, queryForSelector, totalLimit) {
  const filterIndex = selector.findIndex(isFilter);
  const sub = selector.slice(0, filterIndex);
  const filter4 = selector[filterIndex];
  const partLimit = selector.length - 1 === filterIndex ? totalLimit : Infinity;
  const limit = getLimit(filter4.name, filter4.data, partLimit);
  if (limit === 0)
    return [];
  const elemsNoLimit = sub.length === 0 && !Array.isArray(root3) ? getChildren(root3).filter(isTag2) : sub.length === 0 ? (Array.isArray(root3) ? root3 : [root3]).filter(isTag2) : queryForSelector || sub.some(import_css_what5.isTraversal) ? findElements(root3, [sub], options, limit) : filterElements(root3, [sub], options);
  const elems = elemsNoLimit.slice(0, limit);
  let result = filterByPosition(filter4.name, elems, filter4.data, options);
  if (result.length === 0 || selector.length === filterIndex + 1) {
    return result;
  }
  const remainingSelector = selector.slice(filterIndex + 1);
  const remainingHasTraversal = remainingSelector.some(import_css_what5.isTraversal);
  if (remainingHasTraversal) {
    if ((0, import_css_what5.isTraversal)(remainingSelector[0])) {
      const { type } = remainingSelector[0];
      if (type === import_css_what5.SelectorType.Sibling || type === import_css_what5.SelectorType.Adjacent) {
        result = prepareContext(result, esm_exports2, true);
      }
      remainingSelector.unshift(UNIVERSAL_SELECTOR);
    }
    options = {
      ...options,
      // Avoid absolutizing the selector
      relativeSelector: false,
      /*
       * Add a custom root func, to make sure traversals don't match elements
       * that aren't a part of the considered tree.
       */
      rootFunc: (el) => result.includes(el)
    };
  } else if (options.rootFunc && options.rootFunc !== boolbase7.trueFunc) {
    options = { ...options, rootFunc: boolbase7.trueFunc };
  }
  return remainingSelector.some(isFilter) ? findFilterElements(result, remainingSelector, options, false, totalLimit) : remainingHasTraversal ? (
    // Query existing elements to resolve traversal.
    findElements(result, [remainingSelector], options, totalLimit)
  ) : (
    // If we don't have any more traversals, simply filter elements.
    filterElements(result, [remainingSelector], options)
  );
}
function findElements(root3, sel, options, limit) {
  const query = _compileToken(sel, options, root3);
  return find2(root3, query, limit);
}
function find2(root3, query, limit = Infinity) {
  const elems = prepareContext(root3, esm_exports2, query.shouldTestNextSiblings);
  return find((node) => isTag2(node) && query(node), elems, true, limit);
}
function filterElements(elements, sel, options) {
  const els = (Array.isArray(elements) ? elements : [elements]).filter(isTag2);
  if (els.length === 0)
    return els;
  const query = _compileToken(sel, options);
  return query === boolbase7.trueFunc ? els : els.filter(query);
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/traversing.js
var reSiblingSelector = /^\s*[~+]/;
function find3(selectorOrHaystack) {
  var _a2;
  if (!selectorOrHaystack) {
    return this._make([]);
  }
  const context = this.toArray();
  if (typeof selectorOrHaystack !== "string") {
    const haystack = isCheerio(selectorOrHaystack) ? selectorOrHaystack.toArray() : [selectorOrHaystack];
    return this._make(haystack.filter((elem) => context.some((node) => contains(node, elem))));
  }
  const elems = reSiblingSelector.test(selectorOrHaystack) ? context : this.children().toArray();
  const options = {
    context,
    root: (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0],
    // Pass options that are recognized by `cheerio-select`
    xmlMode: this.options.xmlMode,
    lowerCaseTags: this.options.lowerCaseTags,
    lowerCaseAttributeNames: this.options.lowerCaseAttributeNames,
    pseudos: this.options.pseudos,
    quirksMode: this.options.quirksMode
  };
  return this._make(select(selectorOrHaystack, elems, options));
}
function _getMatcher(matchMap) {
  return function(fn, ...postFns) {
    return function(selector) {
      var _a2;
      let matched = matchMap(fn, this);
      if (selector) {
        matched = filterArray(matched, selector, this.options.xmlMode, (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0]);
      }
      return this._make(
        // Post processing is only necessary if there is more than one element.
        this.length > 1 && matched.length > 1 ? postFns.reduce((elems, fn2) => fn2(elems), matched) : matched
      );
    };
  };
}
var _matcher = _getMatcher((fn, elems) => {
  const ret = [];
  for (let i = 0; i < elems.length; i++) {
    const value = fn(elems[i]);
    ret.push(value);
  }
  return new Array().concat(...ret);
});
var _singleMatcher = _getMatcher((fn, elems) => {
  const ret = [];
  for (let i = 0; i < elems.length; i++) {
    const value = fn(elems[i]);
    if (value !== null) {
      ret.push(value);
    }
  }
  return ret;
});
function _matchUntil(nextElem, ...postFns) {
  let matches = null;
  const innerMatcher = _getMatcher((nextElem2, elems) => {
    const matched = [];
    domEach(elems, (elem) => {
      for (let next2; next2 = nextElem2(elem); elem = next2) {
        if (matches === null || matches === void 0 ? void 0 : matches(next2, matched.length))
          break;
        matched.push(next2);
      }
    });
    return matched;
  })(nextElem, ...postFns);
  return function(selector, filterSelector) {
    matches = typeof selector === "string" ? (elem) => is2(elem, selector, this.options) : selector ? getFilterFn(selector) : null;
    const ret = innerMatcher.call(this, filterSelector);
    matches = null;
    return ret;
  };
}
function _removeDuplicates(elems) {
  return Array.from(new Set(elems));
}
var parent = _singleMatcher(({ parent: parent2 }) => parent2 && !isDocument(parent2) ? parent2 : null, _removeDuplicates);
var parents = _matcher((elem) => {
  const matched = [];
  while (elem.parent && !isDocument(elem.parent)) {
    matched.push(elem.parent);
    elem = elem.parent;
  }
  return matched;
}, uniqueSort, (elems) => elems.reverse());
var parentsUntil = _matchUntil(({ parent: parent2 }) => parent2 && !isDocument(parent2) ? parent2 : null, uniqueSort, (elems) => elems.reverse());
function closest(selector) {
  var _a2;
  const set = [];
  if (!selector) {
    return this._make(set);
  }
  const selectOpts = {
    xmlMode: this.options.xmlMode,
    root: (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0]
  };
  const selectFn = typeof selector === "string" ? (elem) => is2(elem, selector, selectOpts) : getFilterFn(selector);
  domEach(this, (elem) => {
    while (elem && isTag2(elem)) {
      if (selectFn(elem, 0)) {
        if (!set.includes(elem)) {
          set.push(elem);
        }
        break;
      }
      elem = elem.parent;
    }
  });
  return this._make(set);
}
var next = _singleMatcher((elem) => nextElementSibling(elem));
var nextAll = _matcher((elem) => {
  const matched = [];
  while (elem.next) {
    elem = elem.next;
    if (isTag2(elem))
      matched.push(elem);
  }
  return matched;
}, _removeDuplicates);
var nextUntil = _matchUntil((el) => nextElementSibling(el), _removeDuplicates);
var prev = _singleMatcher((elem) => prevElementSibling(elem));
var prevAll = _matcher((elem) => {
  const matched = [];
  while (elem.prev) {
    elem = elem.prev;
    if (isTag2(elem))
      matched.push(elem);
  }
  return matched;
}, _removeDuplicates);
var prevUntil = _matchUntil((el) => prevElementSibling(el), _removeDuplicates);
var siblings = _matcher((elem) => getSiblings(elem).filter((el) => isTag2(el) && el !== elem), uniqueSort);
var children = _matcher((elem) => getChildren(elem).filter(isTag2), _removeDuplicates);
function contents() {
  const elems = this.toArray().reduce((newElems, elem) => hasChildren(elem) ? newElems.concat(elem.children) : newElems, []);
  return this._make(elems);
}
function each(fn) {
  let i = 0;
  const len = this.length;
  while (i < len && fn.call(this[i], i, this[i]) !== false)
    ++i;
  return this;
}
function map(fn) {
  let elems = [];
  for (let i = 0; i < this.length; i++) {
    const el = this[i];
    const val2 = fn.call(el, i, el);
    if (val2 != null) {
      elems = elems.concat(val2);
    }
  }
  return this._make(elems);
}
function getFilterFn(match2) {
  if (typeof match2 === "function") {
    return (el, i) => match2.call(el, i, el);
  }
  if (isCheerio(match2)) {
    return (el) => Array.prototype.includes.call(match2, el);
  }
  return function(el) {
    return match2 === el;
  };
}
function filter3(match2) {
  var _a2;
  return this._make(filterArray(this.toArray(), match2, this.options.xmlMode, (_a2 = this._root) === null || _a2 === void 0 ? void 0 : _a2[0]));
}
function filterArray(nodes, match2, xmlMode, root3) {
  return typeof match2 === "string" ? filter2(match2, nodes, { xmlMode, root: root3 }) : nodes.filter(getFilterFn(match2));
}
function is3(selector) {
  const nodes = this.toArray();
  return typeof selector === "string" ? some(nodes.filter(isTag2), selector, this.options) : selector ? nodes.some(getFilterFn(selector)) : false;
}
function not(match2) {
  let nodes = this.toArray();
  if (typeof match2 === "string") {
    const matches = new Set(filter2(match2, nodes, this.options));
    nodes = nodes.filter((el) => !matches.has(el));
  } else {
    const filterFn = getFilterFn(match2);
    nodes = nodes.filter((el, i) => !filterFn(el, i));
  }
  return this._make(nodes);
}
function has(selectorOrHaystack) {
  return this.filter(typeof selectorOrHaystack === "string" ? (
    // Using the `:has` selector here short-circuits searches.
    `:has(${selectorOrHaystack})`
  ) : (_, el) => this._make(el).find(selectorOrHaystack).length > 0);
}
function first() {
  return this.length > 1 ? this._make(this[0]) : this;
}
function last() {
  return this.length > 0 ? this._make(this[this.length - 1]) : this;
}
function eq(i) {
  var _a2;
  i = +i;
  if (i === 0 && this.length <= 1)
    return this;
  if (i < 0)
    i = this.length + i;
  return this._make((_a2 = this[i]) !== null && _a2 !== void 0 ? _a2 : []);
}
function get(i) {
  if (i == null) {
    return this.toArray();
  }
  return this[i < 0 ? this.length + i : i];
}
function toArray() {
  return Array.prototype.slice.call(this);
}
function index(selectorOrNeedle) {
  let $haystack;
  let needle;
  if (selectorOrNeedle == null) {
    $haystack = this.parent().children();
    needle = this[0];
  } else if (typeof selectorOrNeedle === "string") {
    $haystack = this._make(selectorOrNeedle);
    needle = this[0];
  } else {
    $haystack = this;
    needle = isCheerio(selectorOrNeedle) ? selectorOrNeedle[0] : selectorOrNeedle;
  }
  return Array.prototype.indexOf.call($haystack, needle);
}
function slice(start, end2) {
  return this._make(Array.prototype.slice.call(this, start, end2));
}
function end() {
  var _a2;
  return (_a2 = this.prevObject) !== null && _a2 !== void 0 ? _a2 : this._make([]);
}
function add(other, context) {
  const selection = this._make(other, context);
  const contents2 = uniqueSort([...this.get(), ...selection.get()]);
  return this._make(contents2);
}
function addBack(selector) {
  return this.prevObject ? this.add(selector ? this.prevObject.filter(selector) : this.prevObject) : this;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/manipulation.js
var manipulation_exports = {};
__export(manipulation_exports, {
  _makeDomArray: () => _makeDomArray,
  after: () => after,
  append: () => append2,
  appendTo: () => appendTo,
  before: () => before,
  clone: () => clone,
  empty: () => empty,
  html: () => html2,
  insertAfter: () => insertAfter,
  insertBefore: () => insertBefore,
  prepend: () => prepend2,
  prependTo: () => prependTo,
  remove: () => remove,
  replaceWith: () => replaceWith,
  text: () => text3,
  toString: () => toString,
  unwrap: () => unwrap,
  wrap: () => wrap,
  wrapAll: () => wrapAll,
  wrapInner: () => wrapInner
});

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/parse.js
function getParse(parser) {
  return function parse8(content, options, isDocument2, context) {
    if (typeof Buffer !== "undefined" && Buffer.isBuffer(content)) {
      content = content.toString();
    }
    if (typeof content === "string") {
      return parser(content, options, isDocument2, context);
    }
    const doc = content;
    if (!Array.isArray(doc) && isDocument(doc)) {
      return doc;
    }
    const root3 = new Document([]);
    update(doc, root3);
    return root3;
  };
}
function update(newChilds, parent2) {
  const arr = Array.isArray(newChilds) ? newChilds : [newChilds];
  if (parent2) {
    parent2.children = arr;
  } else {
    parent2 = null;
  }
  for (let i = 0; i < arr.length; i++) {
    const node = arr[i];
    if (node.parent && node.parent.children !== arr) {
      removeElement(node);
    }
    if (parent2) {
      node.prev = arr[i - 1] || null;
      node.next = arr[i + 1] || null;
    } else {
      node.prev = node.next = null;
    }
    node.parent = parent2;
  }
  return parent2;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/manipulation.js
function _makeDomArray(elem, clone2) {
  if (elem == null) {
    return [];
  }
  if (isCheerio(elem)) {
    return clone2 ? cloneDom(elem.get()) : elem.get();
  }
  if (Array.isArray(elem)) {
    return elem.reduce((newElems, el) => newElems.concat(this._makeDomArray(el, clone2)), []);
  }
  if (typeof elem === "string") {
    return this._parse(elem, this.options, false, null).children;
  }
  return clone2 ? cloneDom([elem]) : [elem];
}
function _insert(concatenator) {
  return function(...elems) {
    const lastIdx = this.length - 1;
    return domEach(this, (el, i) => {
      if (!hasChildren(el))
        return;
      const domSrc = typeof elems[0] === "function" ? elems[0].call(el, i, this._render(el.children)) : elems;
      const dom = this._makeDomArray(domSrc, i < lastIdx);
      concatenator(dom, el.children, el);
    });
  };
}
function uniqueSplice(array, spliceIdx, spliceCount, newElems, parent2) {
  var _a2, _b;
  const spliceArgs = [
    spliceIdx,
    spliceCount,
    ...newElems
  ];
  const prev2 = spliceIdx === 0 ? null : array[spliceIdx - 1];
  const next2 = spliceIdx + spliceCount >= array.length ? null : array[spliceIdx + spliceCount];
  for (let idx = 0; idx < newElems.length; ++idx) {
    const node = newElems[idx];
    const oldParent = node.parent;
    if (oldParent) {
      const oldSiblings = oldParent.children;
      const prevIdx = oldSiblings.indexOf(node);
      if (prevIdx > -1) {
        oldParent.children.splice(prevIdx, 1);
        if (parent2 === oldParent && spliceIdx > prevIdx) {
          spliceArgs[0]--;
        }
      }
    }
    node.parent = parent2;
    if (node.prev) {
      node.prev.next = (_a2 = node.next) !== null && _a2 !== void 0 ? _a2 : null;
    }
    if (node.next) {
      node.next.prev = (_b = node.prev) !== null && _b !== void 0 ? _b : null;
    }
    node.prev = idx === 0 ? prev2 : newElems[idx - 1];
    node.next = idx === newElems.length - 1 ? next2 : newElems[idx + 1];
  }
  if (prev2) {
    prev2.next = newElems[0];
  }
  if (next2) {
    next2.prev = newElems[newElems.length - 1];
  }
  return array.splice(...spliceArgs);
}
function appendTo(target) {
  const appendTarget = isCheerio(target) ? target : this._make(target);
  appendTarget.append(this);
  return this;
}
function prependTo(target) {
  const prependTarget = isCheerio(target) ? target : this._make(target);
  prependTarget.prepend(this);
  return this;
}
var append2 = _insert((dom, children2, parent2) => {
  uniqueSplice(children2, children2.length, 0, dom, parent2);
});
var prepend2 = _insert((dom, children2, parent2) => {
  uniqueSplice(children2, 0, 0, dom, parent2);
});
function _wrap(insert) {
  return function(wrapper) {
    const lastIdx = this.length - 1;
    const lastParent = this.parents().last();
    for (let i = 0; i < this.length; i++) {
      const el = this[i];
      const wrap2 = typeof wrapper === "function" ? wrapper.call(el, i, el) : typeof wrapper === "string" && !isHtml(wrapper) ? lastParent.find(wrapper).clone() : wrapper;
      const [wrapperDom] = this._makeDomArray(wrap2, i < lastIdx);
      if (!wrapperDom || !hasChildren(wrapperDom))
        continue;
      let elInsertLocation = wrapperDom;
      let j = 0;
      while (j < elInsertLocation.children.length) {
        const child = elInsertLocation.children[j];
        if (isTag2(child)) {
          elInsertLocation = child;
          j = 0;
        } else {
          j++;
        }
      }
      insert(el, elInsertLocation, [wrapperDom]);
    }
    return this;
  };
}
var wrap = _wrap((el, elInsertLocation, wrapperDom) => {
  const { parent: parent2 } = el;
  if (!parent2)
    return;
  const siblings2 = parent2.children;
  const index2 = siblings2.indexOf(el);
  update([el], elInsertLocation);
  uniqueSplice(siblings2, index2, 0, wrapperDom, parent2);
});
var wrapInner = _wrap((el, elInsertLocation, wrapperDom) => {
  if (!hasChildren(el))
    return;
  update(el.children, elInsertLocation);
  update(wrapperDom, el);
});
function unwrap(selector) {
  this.parent(selector).not("body").each((_, el) => {
    this._make(el).replaceWith(el.children);
  });
  return this;
}
function wrapAll(wrapper) {
  const el = this[0];
  if (el) {
    const wrap2 = this._make(typeof wrapper === "function" ? wrapper.call(el, 0, el) : wrapper).insertBefore(el);
    let elInsertLocation;
    for (let i = 0; i < wrap2.length; i++) {
      if (wrap2[i].type === "tag")
        elInsertLocation = wrap2[i];
    }
    let j = 0;
    while (elInsertLocation && j < elInsertLocation.children.length) {
      const child = elInsertLocation.children[j];
      if (child.type === "tag") {
        elInsertLocation = child;
        j = 0;
      } else {
        j++;
      }
    }
    if (elInsertLocation)
      this._make(elInsertLocation).append(this);
  }
  return this;
}
function after(...elems) {
  const lastIdx = this.length - 1;
  return domEach(this, (el, i) => {
    const { parent: parent2 } = el;
    if (!hasChildren(el) || !parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    const domSrc = typeof elems[0] === "function" ? elems[0].call(el, i, this._render(el.children)) : elems;
    const dom = this._makeDomArray(domSrc, i < lastIdx);
    uniqueSplice(siblings2, index2 + 1, 0, dom, parent2);
  });
}
function insertAfter(target) {
  if (typeof target === "string") {
    target = this._make(target);
  }
  this.remove();
  const clones = [];
  this._makeDomArray(target).forEach((el) => {
    const clonedSelf = this.clone().toArray();
    const { parent: parent2 } = el;
    if (!parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    uniqueSplice(siblings2, index2 + 1, 0, clonedSelf, parent2);
    clones.push(...clonedSelf);
  });
  return this._make(clones);
}
function before(...elems) {
  const lastIdx = this.length - 1;
  return domEach(this, (el, i) => {
    const { parent: parent2 } = el;
    if (!hasChildren(el) || !parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    const domSrc = typeof elems[0] === "function" ? elems[0].call(el, i, this._render(el.children)) : elems;
    const dom = this._makeDomArray(domSrc, i < lastIdx);
    uniqueSplice(siblings2, index2, 0, dom, parent2);
  });
}
function insertBefore(target) {
  const targetArr = this._make(target);
  this.remove();
  const clones = [];
  domEach(targetArr, (el) => {
    const clonedSelf = this.clone().toArray();
    const { parent: parent2 } = el;
    if (!parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const index2 = siblings2.indexOf(el);
    if (index2 < 0)
      return;
    uniqueSplice(siblings2, index2, 0, clonedSelf, parent2);
    clones.push(...clonedSelf);
  });
  return this._make(clones);
}
function remove(selector) {
  const elems = selector ? this.filter(selector) : this;
  domEach(elems, (el) => {
    removeElement(el);
    el.prev = el.next = el.parent = null;
  });
  return this;
}
function replaceWith(content) {
  return domEach(this, (el, i) => {
    const { parent: parent2 } = el;
    if (!parent2) {
      return;
    }
    const siblings2 = parent2.children;
    const cont = typeof content === "function" ? content.call(el, i, el) : content;
    const dom = this._makeDomArray(cont);
    update(dom, null);
    const index2 = siblings2.indexOf(el);
    uniqueSplice(siblings2, index2, 1, dom, parent2);
    if (!dom.includes(el)) {
      el.parent = el.prev = el.next = null;
    }
  });
}
function empty() {
  return domEach(this, (el) => {
    if (!hasChildren(el))
      return;
    el.children.forEach((child) => {
      child.next = child.prev = child.parent = null;
    });
    el.children.length = 0;
  });
}
function html2(str) {
  if (str === void 0) {
    const el = this[0];
    if (!el || !hasChildren(el))
      return null;
    return this._render(el.children);
  }
  return domEach(this, (el) => {
    if (!hasChildren(el))
      return;
    el.children.forEach((child) => {
      child.next = child.prev = child.parent = null;
    });
    const content = isCheerio(str) ? str.toArray() : this._parse(`${str}`, this.options, false, el).children;
    update(content, el);
  });
}
function toString() {
  return this._render(this);
}
function text3(str) {
  if (str === void 0) {
    return text2(this);
  }
  if (typeof str === "function") {
    return domEach(this, (el, i) => this._make(el).text(str.call(el, i, text2([el]))));
  }
  return domEach(this, (el) => {
    if (!hasChildren(el))
      return;
    el.children.forEach((child) => {
      child.next = child.prev = child.parent = null;
    });
    const textNode = new Text2(`${str}`);
    update(textNode, el);
  });
}
function clone() {
  return this._make(cloneDom(this.get()));
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/css.js
var css_exports = {};
__export(css_exports, {
  css: () => css
});
function css(prop2, val2) {
  if (prop2 != null && val2 != null || // When `prop` is a "plain" object
  typeof prop2 === "object" && !Array.isArray(prop2)) {
    return domEach(this, (el, i) => {
      if (isTag2(el)) {
        setCss(el, prop2, val2, i);
      }
    });
  }
  if (this.length === 0) {
    return void 0;
  }
  return getCss(this[0], prop2);
}
function setCss(el, prop2, value, idx) {
  if (typeof prop2 === "string") {
    const styles = getCss(el);
    const val2 = typeof value === "function" ? value.call(el, idx, styles[prop2]) : value;
    if (val2 === "") {
      delete styles[prop2];
    } else if (val2 != null) {
      styles[prop2] = val2;
    }
    el.attribs["style"] = stringify(styles);
  } else if (typeof prop2 === "object") {
    Object.keys(prop2).forEach((k, i) => {
      setCss(el, k, prop2[k], i);
    });
  }
}
function getCss(el, prop2) {
  if (!el || !isTag2(el))
    return;
  const styles = parse5(el.attribs["style"]);
  if (typeof prop2 === "string") {
    return styles[prop2];
  }
  if (Array.isArray(prop2)) {
    const newStyles = {};
    prop2.forEach((item) => {
      if (styles[item] != null) {
        newStyles[item] = styles[item];
      }
    });
    return newStyles;
  }
  return styles;
}
function stringify(obj) {
  return Object.keys(obj).reduce((str, prop2) => `${str}${str ? " " : ""}${prop2}: ${obj[prop2]};`, "");
}
function parse5(styles) {
  styles = (styles || "").trim();
  if (!styles)
    return {};
  const obj = {};
  let key;
  for (const str of styles.split(";")) {
    const n = str.indexOf(":");
    if (n < 1 || n === str.length - 1) {
      const trimmed = str.trimEnd();
      if (trimmed.length > 0 && key !== void 0) {
        obj[key] += `;${trimmed}`;
      }
    } else {
      key = str.slice(0, n).trim();
      obj[key] = str.slice(n + 1).trim();
    }
  }
  return obj;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/api/forms.js
var forms_exports = {};
__export(forms_exports, {
  serialize: () => serialize,
  serializeArray: () => serializeArray
});
var submittableSelector = "input,select,textarea,keygen";
var r20 = /%20/g;
var rCRLF = /\r?\n/g;
function serialize() {
  const arr = this.serializeArray();
  const retArr = arr.map((data2) => `${encodeURIComponent(data2.name)}=${encodeURIComponent(data2.value)}`);
  return retArr.join("&").replace(r20, "+");
}
function serializeArray() {
  return this.map((_, elem) => {
    const $elem = this._make(elem);
    if (isTag2(elem) && elem.name === "form") {
      return $elem.find(submittableSelector).toArray();
    }
    return $elem.filter(submittableSelector).toArray();
  }).filter(
    // Verify elements have a name (`attr.name`) and are not disabled (`:enabled`)
    '[name!=""]:enabled:not(:submit, :button, :image, :reset, :file):matches([checked], :not(:checkbox, :radio))'
    // Convert each of the elements to its value(s)
  ).map((_, elem) => {
    var _a2;
    const $elem = this._make(elem);
    const name = $elem.attr("name");
    const value = (_a2 = $elem.val()) !== null && _a2 !== void 0 ? _a2 : "";
    if (Array.isArray(value)) {
      return value.map((val2) => (
        /*
         * We trim replace any line endings (e.g. `\r` or `\r\n` with `\r\n`) to guarantee consistency across platforms
         * These can occur inside of `<textarea>'s`
         */
        { name, value: val2.replace(rCRLF, "\r\n") }
      ));
    }
    return { name, value: value.replace(rCRLF, "\r\n") };
  }).toArray();
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/cheerio.js
var Cheerio = class {
  /**
   * Instance of cheerio. Methods are specified in the modules. Usage of this
   * constructor is not recommended. Please use `$.load` instead.
   *
   * @private
   * @param elements - The new selection.
   * @param root - Sets the root node.
   * @param options - Options for the instance.
   */
  constructor(elements, root3, options) {
    this.length = 0;
    this.options = options;
    this._root = root3;
    if (elements) {
      for (let idx = 0; idx < elements.length; idx++) {
        this[idx] = elements[idx];
      }
      this.length = elements.length;
    }
  }
};
Cheerio.prototype.cheerio = "[cheerio object]";
Cheerio.prototype.splice = Array.prototype.splice;
Cheerio.prototype[Symbol.iterator] = Array.prototype[Symbol.iterator];
Object.assign(Cheerio.prototype, attributes_exports, traversing_exports, manipulation_exports, css_exports, forms_exports);

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/load.js
function getLoad(parse8, render3) {
  return function load2(content, options, isDocument2 = true) {
    if (content == null) {
      throw new Error("cheerio.load() expects a string");
    }
    const internalOpts = { ...options_default, ...flatten(options) };
    const initialRoot = parse8(content, internalOpts, isDocument2, null);
    class LoadedCheerio extends Cheerio {
      _make(selector, context) {
        const cheerio = initialize(selector, context);
        cheerio.prevObject = this;
        return cheerio;
      }
      _parse(content2, options2, isDocument3, context) {
        return parse8(content2, options2, isDocument3, context);
      }
      _render(dom) {
        return render3(dom, this.options);
      }
    }
    function initialize(selector, context, root3 = initialRoot, opts) {
      if (selector && isCheerio(selector))
        return selector;
      const options2 = {
        ...internalOpts,
        ...flatten(opts)
      };
      const r = typeof root3 === "string" ? [parse8(root3, options2, false, null)] : "length" in root3 ? root3 : [root3];
      const rootInstance = isCheerio(r) ? r : new LoadedCheerio(r, null, options2);
      rootInstance._root = rootInstance;
      if (!selector) {
        return new LoadedCheerio(void 0, rootInstance, options2);
      }
      const elements = typeof selector === "string" && isHtml(selector) ? (
        // $(<html>)
        parse8(selector, options2, false, null).children
      ) : isNode(selector) ? (
        // $(dom)
        [selector]
      ) : Array.isArray(selector) ? (
        // $([dom])
        selector
      ) : void 0;
      const instance = new LoadedCheerio(elements, rootInstance, options2);
      if (elements) {
        return instance;
      }
      if (typeof selector !== "string") {
        throw new Error("Unexpected type of selector");
      }
      let search = selector;
      const searchContext = !context ? (
        // If we don't have a context, maybe we have a root, from loading
        rootInstance
      ) : typeof context === "string" ? isHtml(context) ? (
        // $('li', '<ul>...</ul>')
        new LoadedCheerio([parse8(context, options2, false, null)], rootInstance, options2)
      ) : (
        // $('li', 'ul')
        (search = `${context} ${search}`, rootInstance)
      ) : isCheerio(context) ? (
        // $('li', $)
        context
      ) : (
        // $('li', node), $('li', [nodes])
        new LoadedCheerio(Array.isArray(context) ? context : [context], rootInstance, options2)
      );
      if (!searchContext)
        return instance;
      return searchContext.find(search);
    }
    Object.assign(initialize, static_exports, {
      load: load2,
      // `_root` and `_options` are used in static methods.
      _root: initialRoot,
      _options: internalOpts,
      // Add `fn` for plugins
      fn: LoadedCheerio.prototype,
      // Add the prototype here to maintain `instanceof` behavior.
      prototype: LoadedCheerio.prototype
    });
    return initialize;
  };
}
function isNode(obj) {
  return !!obj.name || obj.type === "root" || obj.type === "text" || obj.type === "comment";
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/common/unicode.js
var UNDEFINED_CODE_POINTS = /* @__PURE__ */ new Set([
  65534,
  65535,
  131070,
  131071,
  196606,
  196607,
  262142,
  262143,
  327678,
  327679,
  393214,
  393215,
  458750,
  458751,
  524286,
  524287,
  589822,
  589823,
  655358,
  655359,
  720894,
  720895,
  786430,
  786431,
  851966,
  851967,
  917502,
  917503,
  983038,
  983039,
  1048574,
  1048575,
  1114110,
  1114111
]);
var REPLACEMENT_CHARACTER = "\uFFFD";
var CODE_POINTS;
(function(CODE_POINTS2) {
  CODE_POINTS2[CODE_POINTS2["EOF"] = -1] = "EOF";
  CODE_POINTS2[CODE_POINTS2["NULL"] = 0] = "NULL";
  CODE_POINTS2[CODE_POINTS2["TABULATION"] = 9] = "TABULATION";
  CODE_POINTS2[CODE_POINTS2["CARRIAGE_RETURN"] = 13] = "CARRIAGE_RETURN";
  CODE_POINTS2[CODE_POINTS2["LINE_FEED"] = 10] = "LINE_FEED";
  CODE_POINTS2[CODE_POINTS2["FORM_FEED"] = 12] = "FORM_FEED";
  CODE_POINTS2[CODE_POINTS2["SPACE"] = 32] = "SPACE";
  CODE_POINTS2[CODE_POINTS2["EXCLAMATION_MARK"] = 33] = "EXCLAMATION_MARK";
  CODE_POINTS2[CODE_POINTS2["QUOTATION_MARK"] = 34] = "QUOTATION_MARK";
  CODE_POINTS2[CODE_POINTS2["AMPERSAND"] = 38] = "AMPERSAND";
  CODE_POINTS2[CODE_POINTS2["APOSTROPHE"] = 39] = "APOSTROPHE";
  CODE_POINTS2[CODE_POINTS2["HYPHEN_MINUS"] = 45] = "HYPHEN_MINUS";
  CODE_POINTS2[CODE_POINTS2["SOLIDUS"] = 47] = "SOLIDUS";
  CODE_POINTS2[CODE_POINTS2["DIGIT_0"] = 48] = "DIGIT_0";
  CODE_POINTS2[CODE_POINTS2["DIGIT_9"] = 57] = "DIGIT_9";
  CODE_POINTS2[CODE_POINTS2["SEMICOLON"] = 59] = "SEMICOLON";
  CODE_POINTS2[CODE_POINTS2["LESS_THAN_SIGN"] = 60] = "LESS_THAN_SIGN";
  CODE_POINTS2[CODE_POINTS2["EQUALS_SIGN"] = 61] = "EQUALS_SIGN";
  CODE_POINTS2[CODE_POINTS2["GREATER_THAN_SIGN"] = 62] = "GREATER_THAN_SIGN";
  CODE_POINTS2[CODE_POINTS2["QUESTION_MARK"] = 63] = "QUESTION_MARK";
  CODE_POINTS2[CODE_POINTS2["LATIN_CAPITAL_A"] = 65] = "LATIN_CAPITAL_A";
  CODE_POINTS2[CODE_POINTS2["LATIN_CAPITAL_Z"] = 90] = "LATIN_CAPITAL_Z";
  CODE_POINTS2[CODE_POINTS2["RIGHT_SQUARE_BRACKET"] = 93] = "RIGHT_SQUARE_BRACKET";
  CODE_POINTS2[CODE_POINTS2["GRAVE_ACCENT"] = 96] = "GRAVE_ACCENT";
  CODE_POINTS2[CODE_POINTS2["LATIN_SMALL_A"] = 97] = "LATIN_SMALL_A";
  CODE_POINTS2[CODE_POINTS2["LATIN_SMALL_Z"] = 122] = "LATIN_SMALL_Z";
})(CODE_POINTS || (CODE_POINTS = {}));
var SEQUENCES = {
  DASH_DASH: "--",
  CDATA_START: "[CDATA[",
  DOCTYPE: "doctype",
  SCRIPT: "script",
  PUBLIC: "public",
  SYSTEM: "system"
};
function isSurrogate(cp) {
  return cp >= 55296 && cp <= 57343;
}
function isSurrogatePair(cp) {
  return cp >= 56320 && cp <= 57343;
}
function getSurrogatePairCodePoint(cp1, cp2) {
  return (cp1 - 55296) * 1024 + 9216 + cp2;
}
function isControlCodePoint(cp) {
  return cp !== 32 && cp !== 10 && cp !== 13 && cp !== 9 && cp !== 12 && cp >= 1 && cp <= 31 || cp >= 127 && cp <= 159;
}
function isUndefinedCodePoint(cp) {
  return cp >= 64976 && cp <= 65007 || UNDEFINED_CODE_POINTS.has(cp);
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/common/error-codes.js
var ERR;
(function(ERR2) {
  ERR2["controlCharacterInInputStream"] = "control-character-in-input-stream";
  ERR2["noncharacterInInputStream"] = "noncharacter-in-input-stream";
  ERR2["surrogateInInputStream"] = "surrogate-in-input-stream";
  ERR2["nonVoidHtmlElementStartTagWithTrailingSolidus"] = "non-void-html-element-start-tag-with-trailing-solidus";
  ERR2["endTagWithAttributes"] = "end-tag-with-attributes";
  ERR2["endTagWithTrailingSolidus"] = "end-tag-with-trailing-solidus";
  ERR2["unexpectedSolidusInTag"] = "unexpected-solidus-in-tag";
  ERR2["unexpectedNullCharacter"] = "unexpected-null-character";
  ERR2["unexpectedQuestionMarkInsteadOfTagName"] = "unexpected-question-mark-instead-of-tag-name";
  ERR2["invalidFirstCharacterOfTagName"] = "invalid-first-character-of-tag-name";
  ERR2["unexpectedEqualsSignBeforeAttributeName"] = "unexpected-equals-sign-before-attribute-name";
  ERR2["missingEndTagName"] = "missing-end-tag-name";
  ERR2["unexpectedCharacterInAttributeName"] = "unexpected-character-in-attribute-name";
  ERR2["unknownNamedCharacterReference"] = "unknown-named-character-reference";
  ERR2["missingSemicolonAfterCharacterReference"] = "missing-semicolon-after-character-reference";
  ERR2["unexpectedCharacterAfterDoctypeSystemIdentifier"] = "unexpected-character-after-doctype-system-identifier";
  ERR2["unexpectedCharacterInUnquotedAttributeValue"] = "unexpected-character-in-unquoted-attribute-value";
  ERR2["eofBeforeTagName"] = "eof-before-tag-name";
  ERR2["eofInTag"] = "eof-in-tag";
  ERR2["missingAttributeValue"] = "missing-attribute-value";
  ERR2["missingWhitespaceBetweenAttributes"] = "missing-whitespace-between-attributes";
  ERR2["missingWhitespaceAfterDoctypePublicKeyword"] = "missing-whitespace-after-doctype-public-keyword";
  ERR2["missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers"] = "missing-whitespace-between-doctype-public-and-system-identifiers";
  ERR2["missingWhitespaceAfterDoctypeSystemKeyword"] = "missing-whitespace-after-doctype-system-keyword";
  ERR2["missingQuoteBeforeDoctypePublicIdentifier"] = "missing-quote-before-doctype-public-identifier";
  ERR2["missingQuoteBeforeDoctypeSystemIdentifier"] = "missing-quote-before-doctype-system-identifier";
  ERR2["missingDoctypePublicIdentifier"] = "missing-doctype-public-identifier";
  ERR2["missingDoctypeSystemIdentifier"] = "missing-doctype-system-identifier";
  ERR2["abruptDoctypePublicIdentifier"] = "abrupt-doctype-public-identifier";
  ERR2["abruptDoctypeSystemIdentifier"] = "abrupt-doctype-system-identifier";
  ERR2["cdataInHtmlContent"] = "cdata-in-html-content";
  ERR2["incorrectlyOpenedComment"] = "incorrectly-opened-comment";
  ERR2["eofInScriptHtmlCommentLikeText"] = "eof-in-script-html-comment-like-text";
  ERR2["eofInDoctype"] = "eof-in-doctype";
  ERR2["nestedComment"] = "nested-comment";
  ERR2["abruptClosingOfEmptyComment"] = "abrupt-closing-of-empty-comment";
  ERR2["eofInComment"] = "eof-in-comment";
  ERR2["incorrectlyClosedComment"] = "incorrectly-closed-comment";
  ERR2["eofInCdata"] = "eof-in-cdata";
  ERR2["absenceOfDigitsInNumericCharacterReference"] = "absence-of-digits-in-numeric-character-reference";
  ERR2["nullCharacterReference"] = "null-character-reference";
  ERR2["surrogateCharacterReference"] = "surrogate-character-reference";
  ERR2["characterReferenceOutsideUnicodeRange"] = "character-reference-outside-unicode-range";
  ERR2["controlCharacterReference"] = "control-character-reference";
  ERR2["noncharacterCharacterReference"] = "noncharacter-character-reference";
  ERR2["missingWhitespaceBeforeDoctypeName"] = "missing-whitespace-before-doctype-name";
  ERR2["missingDoctypeName"] = "missing-doctype-name";
  ERR2["invalidCharacterSequenceAfterDoctypeName"] = "invalid-character-sequence-after-doctype-name";
  ERR2["duplicateAttribute"] = "duplicate-attribute";
  ERR2["nonConformingDoctype"] = "non-conforming-doctype";
  ERR2["missingDoctype"] = "missing-doctype";
  ERR2["misplacedDoctype"] = "misplaced-doctype";
  ERR2["endTagWithoutMatchingOpenElement"] = "end-tag-without-matching-open-element";
  ERR2["closingOfElementWithOpenChildElements"] = "closing-of-element-with-open-child-elements";
  ERR2["disallowedContentInNoscriptInHead"] = "disallowed-content-in-noscript-in-head";
  ERR2["openElementsLeftAfterEof"] = "open-elements-left-after-eof";
  ERR2["abandonedHeadElementChild"] = "abandoned-head-element-child";
  ERR2["misplacedStartTagForHeadElement"] = "misplaced-start-tag-for-head-element";
  ERR2["nestedNoscriptInHead"] = "nested-noscript-in-head";
  ERR2["eofInElementThatCanContainOnlyText"] = "eof-in-element-that-can-contain-only-text";
})(ERR || (ERR = {}));

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/tokenizer/preprocessor.js
var DEFAULT_BUFFER_WATERLINE = 1 << 16;
var Preprocessor = class {
  constructor(handler) {
    this.handler = handler;
    this.html = "";
    this.pos = -1;
    this.lastGapPos = -2;
    this.gapStack = [];
    this.skipNextNewLine = false;
    this.lastChunkWritten = false;
    this.endOfChunkHit = false;
    this.bufferWaterline = DEFAULT_BUFFER_WATERLINE;
    this.isEol = false;
    this.lineStartPos = 0;
    this.droppedBufferSize = 0;
    this.line = 1;
    this.lastErrOffset = -1;
  }
  /** The column on the current line. If we just saw a gap (eg. a surrogate pair), return the index before. */
  get col() {
    return this.pos - this.lineStartPos + Number(this.lastGapPos !== this.pos);
  }
  get offset() {
    return this.droppedBufferSize + this.pos;
  }
  getError(code, cpOffset) {
    const { line, col, offset } = this;
    const startCol = col + cpOffset;
    const startOffset = offset + cpOffset;
    return {
      code,
      startLine: line,
      endLine: line,
      startCol,
      endCol: startCol,
      startOffset,
      endOffset: startOffset
    };
  }
  _err(code) {
    if (this.handler.onParseError && this.lastErrOffset !== this.offset) {
      this.lastErrOffset = this.offset;
      this.handler.onParseError(this.getError(code, 0));
    }
  }
  _addGap() {
    this.gapStack.push(this.lastGapPos);
    this.lastGapPos = this.pos;
  }
  _processSurrogate(cp) {
    if (this.pos !== this.html.length - 1) {
      const nextCp = this.html.charCodeAt(this.pos + 1);
      if (isSurrogatePair(nextCp)) {
        this.pos++;
        this._addGap();
        return getSurrogatePairCodePoint(cp, nextCp);
      }
    } else if (!this.lastChunkWritten) {
      this.endOfChunkHit = true;
      return CODE_POINTS.EOF;
    }
    this._err(ERR.surrogateInInputStream);
    return cp;
  }
  willDropParsedChunk() {
    return this.pos > this.bufferWaterline;
  }
  dropParsedChunk() {
    if (this.willDropParsedChunk()) {
      this.html = this.html.substring(this.pos);
      this.lineStartPos -= this.pos;
      this.droppedBufferSize += this.pos;
      this.pos = 0;
      this.lastGapPos = -2;
      this.gapStack.length = 0;
    }
  }
  write(chunk, isLastChunk) {
    if (this.html.length > 0) {
      this.html += chunk;
    } else {
      this.html = chunk;
    }
    this.endOfChunkHit = false;
    this.lastChunkWritten = isLastChunk;
  }
  insertHtmlAtCurrentPos(chunk) {
    this.html = this.html.substring(0, this.pos + 1) + chunk + this.html.substring(this.pos + 1);
    this.endOfChunkHit = false;
  }
  startsWith(pattern, caseSensitive) {
    if (this.pos + pattern.length > this.html.length) {
      this.endOfChunkHit = !this.lastChunkWritten;
      return false;
    }
    if (caseSensitive) {
      return this.html.startsWith(pattern, this.pos);
    }
    for (let i = 0; i < pattern.length; i++) {
      const cp = this.html.charCodeAt(this.pos + i) | 32;
      if (cp !== pattern.charCodeAt(i)) {
        return false;
      }
    }
    return true;
  }
  peek(offset) {
    const pos = this.pos + offset;
    if (pos >= this.html.length) {
      this.endOfChunkHit = !this.lastChunkWritten;
      return CODE_POINTS.EOF;
    }
    const code = this.html.charCodeAt(pos);
    return code === CODE_POINTS.CARRIAGE_RETURN ? CODE_POINTS.LINE_FEED : code;
  }
  advance() {
    this.pos++;
    if (this.isEol) {
      this.isEol = false;
      this.line++;
      this.lineStartPos = this.pos;
    }
    if (this.pos >= this.html.length) {
      this.endOfChunkHit = !this.lastChunkWritten;
      return CODE_POINTS.EOF;
    }
    let cp = this.html.charCodeAt(this.pos);
    if (cp === CODE_POINTS.CARRIAGE_RETURN) {
      this.isEol = true;
      this.skipNextNewLine = true;
      return CODE_POINTS.LINE_FEED;
    }
    if (cp === CODE_POINTS.LINE_FEED) {
      this.isEol = true;
      if (this.skipNextNewLine) {
        this.line--;
        this.skipNextNewLine = false;
        this._addGap();
        return this.advance();
      }
    }
    this.skipNextNewLine = false;
    if (isSurrogate(cp)) {
      cp = this._processSurrogate(cp);
    }
    const isCommonValidRange = this.handler.onParseError === null || cp > 31 && cp < 127 || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.CARRIAGE_RETURN || cp > 159 && cp < 64976;
    if (!isCommonValidRange) {
      this._checkForProblematicCharacters(cp);
    }
    return cp;
  }
  _checkForProblematicCharacters(cp) {
    if (isControlCodePoint(cp)) {
      this._err(ERR.controlCharacterInInputStream);
    } else if (isUndefinedCodePoint(cp)) {
      this._err(ERR.noncharacterInInputStream);
    }
  }
  retreat(count) {
    this.pos -= count;
    while (this.pos < this.lastGapPos) {
      this.lastGapPos = this.gapStack.pop();
      this.pos--;
    }
    this.isEol = false;
  }
};

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/common/token.js
var TokenType;
(function(TokenType2) {
  TokenType2[TokenType2["CHARACTER"] = 0] = "CHARACTER";
  TokenType2[TokenType2["NULL_CHARACTER"] = 1] = "NULL_CHARACTER";
  TokenType2[TokenType2["WHITESPACE_CHARACTER"] = 2] = "WHITESPACE_CHARACTER";
  TokenType2[TokenType2["START_TAG"] = 3] = "START_TAG";
  TokenType2[TokenType2["END_TAG"] = 4] = "END_TAG";
  TokenType2[TokenType2["COMMENT"] = 5] = "COMMENT";
  TokenType2[TokenType2["DOCTYPE"] = 6] = "DOCTYPE";
  TokenType2[TokenType2["EOF"] = 7] = "EOF";
  TokenType2[TokenType2["HIBERNATION"] = 8] = "HIBERNATION";
})(TokenType || (TokenType = {}));
function getTokenAttr(token, attrName) {
  for (let i = token.attrs.length - 1; i >= 0; i--) {
    if (token.attrs[i].name === attrName) {
      return token.attrs[i].value;
    }
  }
  return null;
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/common/html.js
var html_exports = {};
__export(html_exports, {
  ATTRS: () => ATTRS,
  DOCUMENT_MODE: () => DOCUMENT_MODE,
  NS: () => NS,
  NUMBERED_HEADERS: () => NUMBERED_HEADERS,
  SPECIAL_ELEMENTS: () => SPECIAL_ELEMENTS,
  TAG_ID: () => TAG_ID,
  TAG_NAMES: () => TAG_NAMES,
  getTagID: () => getTagID,
  hasUnescapedText: () => hasUnescapedText
});
var NS;
(function(NS2) {
  NS2["HTML"] = "http://www.w3.org/1999/xhtml";
  NS2["MATHML"] = "http://www.w3.org/1998/Math/MathML";
  NS2["SVG"] = "http://www.w3.org/2000/svg";
  NS2["XLINK"] = "http://www.w3.org/1999/xlink";
  NS2["XML"] = "http://www.w3.org/XML/1998/namespace";
  NS2["XMLNS"] = "http://www.w3.org/2000/xmlns/";
})(NS || (NS = {}));
var ATTRS;
(function(ATTRS2) {
  ATTRS2["TYPE"] = "type";
  ATTRS2["ACTION"] = "action";
  ATTRS2["ENCODING"] = "encoding";
  ATTRS2["PROMPT"] = "prompt";
  ATTRS2["NAME"] = "name";
  ATTRS2["COLOR"] = "color";
  ATTRS2["FACE"] = "face";
  ATTRS2["SIZE"] = "size";
})(ATTRS || (ATTRS = {}));
var DOCUMENT_MODE;
(function(DOCUMENT_MODE2) {
  DOCUMENT_MODE2["NO_QUIRKS"] = "no-quirks";
  DOCUMENT_MODE2["QUIRKS"] = "quirks";
  DOCUMENT_MODE2["LIMITED_QUIRKS"] = "limited-quirks";
})(DOCUMENT_MODE || (DOCUMENT_MODE = {}));
var TAG_NAMES;
(function(TAG_NAMES2) {
  TAG_NAMES2["A"] = "a";
  TAG_NAMES2["ADDRESS"] = "address";
  TAG_NAMES2["ANNOTATION_XML"] = "annotation-xml";
  TAG_NAMES2["APPLET"] = "applet";
  TAG_NAMES2["AREA"] = "area";
  TAG_NAMES2["ARTICLE"] = "article";
  TAG_NAMES2["ASIDE"] = "aside";
  TAG_NAMES2["B"] = "b";
  TAG_NAMES2["BASE"] = "base";
  TAG_NAMES2["BASEFONT"] = "basefont";
  TAG_NAMES2["BGSOUND"] = "bgsound";
  TAG_NAMES2["BIG"] = "big";
  TAG_NAMES2["BLOCKQUOTE"] = "blockquote";
  TAG_NAMES2["BODY"] = "body";
  TAG_NAMES2["BR"] = "br";
  TAG_NAMES2["BUTTON"] = "button";
  TAG_NAMES2["CAPTION"] = "caption";
  TAG_NAMES2["CENTER"] = "center";
  TAG_NAMES2["CODE"] = "code";
  TAG_NAMES2["COL"] = "col";
  TAG_NAMES2["COLGROUP"] = "colgroup";
  TAG_NAMES2["DD"] = "dd";
  TAG_NAMES2["DESC"] = "desc";
  TAG_NAMES2["DETAILS"] = "details";
  TAG_NAMES2["DIALOG"] = "dialog";
  TAG_NAMES2["DIR"] = "dir";
  TAG_NAMES2["DIV"] = "div";
  TAG_NAMES2["DL"] = "dl";
  TAG_NAMES2["DT"] = "dt";
  TAG_NAMES2["EM"] = "em";
  TAG_NAMES2["EMBED"] = "embed";
  TAG_NAMES2["FIELDSET"] = "fieldset";
  TAG_NAMES2["FIGCAPTION"] = "figcaption";
  TAG_NAMES2["FIGURE"] = "figure";
  TAG_NAMES2["FONT"] = "font";
  TAG_NAMES2["FOOTER"] = "footer";
  TAG_NAMES2["FOREIGN_OBJECT"] = "foreignObject";
  TAG_NAMES2["FORM"] = "form";
  TAG_NAMES2["FRAME"] = "frame";
  TAG_NAMES2["FRAMESET"] = "frameset";
  TAG_NAMES2["H1"] = "h1";
  TAG_NAMES2["H2"] = "h2";
  TAG_NAMES2["H3"] = "h3";
  TAG_NAMES2["H4"] = "h4";
  TAG_NAMES2["H5"] = "h5";
  TAG_NAMES2["H6"] = "h6";
  TAG_NAMES2["HEAD"] = "head";
  TAG_NAMES2["HEADER"] = "header";
  TAG_NAMES2["HGROUP"] = "hgroup";
  TAG_NAMES2["HR"] = "hr";
  TAG_NAMES2["HTML"] = "html";
  TAG_NAMES2["I"] = "i";
  TAG_NAMES2["IMG"] = "img";
  TAG_NAMES2["IMAGE"] = "image";
  TAG_NAMES2["INPUT"] = "input";
  TAG_NAMES2["IFRAME"] = "iframe";
  TAG_NAMES2["KEYGEN"] = "keygen";
  TAG_NAMES2["LABEL"] = "label";
  TAG_NAMES2["LI"] = "li";
  TAG_NAMES2["LINK"] = "link";
  TAG_NAMES2["LISTING"] = "listing";
  TAG_NAMES2["MAIN"] = "main";
  TAG_NAMES2["MALIGNMARK"] = "malignmark";
  TAG_NAMES2["MARQUEE"] = "marquee";
  TAG_NAMES2["MATH"] = "math";
  TAG_NAMES2["MENU"] = "menu";
  TAG_NAMES2["META"] = "meta";
  TAG_NAMES2["MGLYPH"] = "mglyph";
  TAG_NAMES2["MI"] = "mi";
  TAG_NAMES2["MO"] = "mo";
  TAG_NAMES2["MN"] = "mn";
  TAG_NAMES2["MS"] = "ms";
  TAG_NAMES2["MTEXT"] = "mtext";
  TAG_NAMES2["NAV"] = "nav";
  TAG_NAMES2["NOBR"] = "nobr";
  TAG_NAMES2["NOFRAMES"] = "noframes";
  TAG_NAMES2["NOEMBED"] = "noembed";
  TAG_NAMES2["NOSCRIPT"] = "noscript";
  TAG_NAMES2["OBJECT"] = "object";
  TAG_NAMES2["OL"] = "ol";
  TAG_NAMES2["OPTGROUP"] = "optgroup";
  TAG_NAMES2["OPTION"] = "option";
  TAG_NAMES2["P"] = "p";
  TAG_NAMES2["PARAM"] = "param";
  TAG_NAMES2["PLAINTEXT"] = "plaintext";
  TAG_NAMES2["PRE"] = "pre";
  TAG_NAMES2["RB"] = "rb";
  TAG_NAMES2["RP"] = "rp";
  TAG_NAMES2["RT"] = "rt";
  TAG_NAMES2["RTC"] = "rtc";
  TAG_NAMES2["RUBY"] = "ruby";
  TAG_NAMES2["S"] = "s";
  TAG_NAMES2["SCRIPT"] = "script";
  TAG_NAMES2["SEARCH"] = "search";
  TAG_NAMES2["SECTION"] = "section";
  TAG_NAMES2["SELECT"] = "select";
  TAG_NAMES2["SOURCE"] = "source";
  TAG_NAMES2["SMALL"] = "small";
  TAG_NAMES2["SPAN"] = "span";
  TAG_NAMES2["STRIKE"] = "strike";
  TAG_NAMES2["STRONG"] = "strong";
  TAG_NAMES2["STYLE"] = "style";
  TAG_NAMES2["SUB"] = "sub";
  TAG_NAMES2["SUMMARY"] = "summary";
  TAG_NAMES2["SUP"] = "sup";
  TAG_NAMES2["TABLE"] = "table";
  TAG_NAMES2["TBODY"] = "tbody";
  TAG_NAMES2["TEMPLATE"] = "template";
  TAG_NAMES2["TEXTAREA"] = "textarea";
  TAG_NAMES2["TFOOT"] = "tfoot";
  TAG_NAMES2["TD"] = "td";
  TAG_NAMES2["TH"] = "th";
  TAG_NAMES2["THEAD"] = "thead";
  TAG_NAMES2["TITLE"] = "title";
  TAG_NAMES2["TR"] = "tr";
  TAG_NAMES2["TRACK"] = "track";
  TAG_NAMES2["TT"] = "tt";
  TAG_NAMES2["U"] = "u";
  TAG_NAMES2["UL"] = "ul";
  TAG_NAMES2["SVG"] = "svg";
  TAG_NAMES2["VAR"] = "var";
  TAG_NAMES2["WBR"] = "wbr";
  TAG_NAMES2["XMP"] = "xmp";
})(TAG_NAMES || (TAG_NAMES = {}));
var TAG_ID;
(function(TAG_ID2) {
  TAG_ID2[TAG_ID2["UNKNOWN"] = 0] = "UNKNOWN";
  TAG_ID2[TAG_ID2["A"] = 1] = "A";
  TAG_ID2[TAG_ID2["ADDRESS"] = 2] = "ADDRESS";
  TAG_ID2[TAG_ID2["ANNOTATION_XML"] = 3] = "ANNOTATION_XML";
  TAG_ID2[TAG_ID2["APPLET"] = 4] = "APPLET";
  TAG_ID2[TAG_ID2["AREA"] = 5] = "AREA";
  TAG_ID2[TAG_ID2["ARTICLE"] = 6] = "ARTICLE";
  TAG_ID2[TAG_ID2["ASIDE"] = 7] = "ASIDE";
  TAG_ID2[TAG_ID2["B"] = 8] = "B";
  TAG_ID2[TAG_ID2["BASE"] = 9] = "BASE";
  TAG_ID2[TAG_ID2["BASEFONT"] = 10] = "BASEFONT";
  TAG_ID2[TAG_ID2["BGSOUND"] = 11] = "BGSOUND";
  TAG_ID2[TAG_ID2["BIG"] = 12] = "BIG";
  TAG_ID2[TAG_ID2["BLOCKQUOTE"] = 13] = "BLOCKQUOTE";
  TAG_ID2[TAG_ID2["BODY"] = 14] = "BODY";
  TAG_ID2[TAG_ID2["BR"] = 15] = "BR";
  TAG_ID2[TAG_ID2["BUTTON"] = 16] = "BUTTON";
  TAG_ID2[TAG_ID2["CAPTION"] = 17] = "CAPTION";
  TAG_ID2[TAG_ID2["CENTER"] = 18] = "CENTER";
  TAG_ID2[TAG_ID2["CODE"] = 19] = "CODE";
  TAG_ID2[TAG_ID2["COL"] = 20] = "COL";
  TAG_ID2[TAG_ID2["COLGROUP"] = 21] = "COLGROUP";
  TAG_ID2[TAG_ID2["DD"] = 22] = "DD";
  TAG_ID2[TAG_ID2["DESC"] = 23] = "DESC";
  TAG_ID2[TAG_ID2["DETAILS"] = 24] = "DETAILS";
  TAG_ID2[TAG_ID2["DIALOG"] = 25] = "DIALOG";
  TAG_ID2[TAG_ID2["DIR"] = 26] = "DIR";
  TAG_ID2[TAG_ID2["DIV"] = 27] = "DIV";
  TAG_ID2[TAG_ID2["DL"] = 28] = "DL";
  TAG_ID2[TAG_ID2["DT"] = 29] = "DT";
  TAG_ID2[TAG_ID2["EM"] = 30] = "EM";
  TAG_ID2[TAG_ID2["EMBED"] = 31] = "EMBED";
  TAG_ID2[TAG_ID2["FIELDSET"] = 32] = "FIELDSET";
  TAG_ID2[TAG_ID2["FIGCAPTION"] = 33] = "FIGCAPTION";
  TAG_ID2[TAG_ID2["FIGURE"] = 34] = "FIGURE";
  TAG_ID2[TAG_ID2["FONT"] = 35] = "FONT";
  TAG_ID2[TAG_ID2["FOOTER"] = 36] = "FOOTER";
  TAG_ID2[TAG_ID2["FOREIGN_OBJECT"] = 37] = "FOREIGN_OBJECT";
  TAG_ID2[TAG_ID2["FORM"] = 38] = "FORM";
  TAG_ID2[TAG_ID2["FRAME"] = 39] = "FRAME";
  TAG_ID2[TAG_ID2["FRAMESET"] = 40] = "FRAMESET";
  TAG_ID2[TAG_ID2["H1"] = 41] = "H1";
  TAG_ID2[TAG_ID2["H2"] = 42] = "H2";
  TAG_ID2[TAG_ID2["H3"] = 43] = "H3";
  TAG_ID2[TAG_ID2["H4"] = 44] = "H4";
  TAG_ID2[TAG_ID2["H5"] = 45] = "H5";
  TAG_ID2[TAG_ID2["H6"] = 46] = "H6";
  TAG_ID2[TAG_ID2["HEAD"] = 47] = "HEAD";
  TAG_ID2[TAG_ID2["HEADER"] = 48] = "HEADER";
  TAG_ID2[TAG_ID2["HGROUP"] = 49] = "HGROUP";
  TAG_ID2[TAG_ID2["HR"] = 50] = "HR";
  TAG_ID2[TAG_ID2["HTML"] = 51] = "HTML";
  TAG_ID2[TAG_ID2["I"] = 52] = "I";
  TAG_ID2[TAG_ID2["IMG"] = 53] = "IMG";
  TAG_ID2[TAG_ID2["IMAGE"] = 54] = "IMAGE";
  TAG_ID2[TAG_ID2["INPUT"] = 55] = "INPUT";
  TAG_ID2[TAG_ID2["IFRAME"] = 56] = "IFRAME";
  TAG_ID2[TAG_ID2["KEYGEN"] = 57] = "KEYGEN";
  TAG_ID2[TAG_ID2["LABEL"] = 58] = "LABEL";
  TAG_ID2[TAG_ID2["LI"] = 59] = "LI";
  TAG_ID2[TAG_ID2["LINK"] = 60] = "LINK";
  TAG_ID2[TAG_ID2["LISTING"] = 61] = "LISTING";
  TAG_ID2[TAG_ID2["MAIN"] = 62] = "MAIN";
  TAG_ID2[TAG_ID2["MALIGNMARK"] = 63] = "MALIGNMARK";
  TAG_ID2[TAG_ID2["MARQUEE"] = 64] = "MARQUEE";
  TAG_ID2[TAG_ID2["MATH"] = 65] = "MATH";
  TAG_ID2[TAG_ID2["MENU"] = 66] = "MENU";
  TAG_ID2[TAG_ID2["META"] = 67] = "META";
  TAG_ID2[TAG_ID2["MGLYPH"] = 68] = "MGLYPH";
  TAG_ID2[TAG_ID2["MI"] = 69] = "MI";
  TAG_ID2[TAG_ID2["MO"] = 70] = "MO";
  TAG_ID2[TAG_ID2["MN"] = 71] = "MN";
  TAG_ID2[TAG_ID2["MS"] = 72] = "MS";
  TAG_ID2[TAG_ID2["MTEXT"] = 73] = "MTEXT";
  TAG_ID2[TAG_ID2["NAV"] = 74] = "NAV";
  TAG_ID2[TAG_ID2["NOBR"] = 75] = "NOBR";
  TAG_ID2[TAG_ID2["NOFRAMES"] = 76] = "NOFRAMES";
  TAG_ID2[TAG_ID2["NOEMBED"] = 77] = "NOEMBED";
  TAG_ID2[TAG_ID2["NOSCRIPT"] = 78] = "NOSCRIPT";
  TAG_ID2[TAG_ID2["OBJECT"] = 79] = "OBJECT";
  TAG_ID2[TAG_ID2["OL"] = 80] = "OL";
  TAG_ID2[TAG_ID2["OPTGROUP"] = 81] = "OPTGROUP";
  TAG_ID2[TAG_ID2["OPTION"] = 82] = "OPTION";
  TAG_ID2[TAG_ID2["P"] = 83] = "P";
  TAG_ID2[TAG_ID2["PARAM"] = 84] = "PARAM";
  TAG_ID2[TAG_ID2["PLAINTEXT"] = 85] = "PLAINTEXT";
  TAG_ID2[TAG_ID2["PRE"] = 86] = "PRE";
  TAG_ID2[TAG_ID2["RB"] = 87] = "RB";
  TAG_ID2[TAG_ID2["RP"] = 88] = "RP";
  TAG_ID2[TAG_ID2["RT"] = 89] = "RT";
  TAG_ID2[TAG_ID2["RTC"] = 90] = "RTC";
  TAG_ID2[TAG_ID2["RUBY"] = 91] = "RUBY";
  TAG_ID2[TAG_ID2["S"] = 92] = "S";
  TAG_ID2[TAG_ID2["SCRIPT"] = 93] = "SCRIPT";
  TAG_ID2[TAG_ID2["SEARCH"] = 94] = "SEARCH";
  TAG_ID2[TAG_ID2["SECTION"] = 95] = "SECTION";
  TAG_ID2[TAG_ID2["SELECT"] = 96] = "SELECT";
  TAG_ID2[TAG_ID2["SOURCE"] = 97] = "SOURCE";
  TAG_ID2[TAG_ID2["SMALL"] = 98] = "SMALL";
  TAG_ID2[TAG_ID2["SPAN"] = 99] = "SPAN";
  TAG_ID2[TAG_ID2["STRIKE"] = 100] = "STRIKE";
  TAG_ID2[TAG_ID2["STRONG"] = 101] = "STRONG";
  TAG_ID2[TAG_ID2["STYLE"] = 102] = "STYLE";
  TAG_ID2[TAG_ID2["SUB"] = 103] = "SUB";
  TAG_ID2[TAG_ID2["SUMMARY"] = 104] = "SUMMARY";
  TAG_ID2[TAG_ID2["SUP"] = 105] = "SUP";
  TAG_ID2[TAG_ID2["TABLE"] = 106] = "TABLE";
  TAG_ID2[TAG_ID2["TBODY"] = 107] = "TBODY";
  TAG_ID2[TAG_ID2["TEMPLATE"] = 108] = "TEMPLATE";
  TAG_ID2[TAG_ID2["TEXTAREA"] = 109] = "TEXTAREA";
  TAG_ID2[TAG_ID2["TFOOT"] = 110] = "TFOOT";
  TAG_ID2[TAG_ID2["TD"] = 111] = "TD";
  TAG_ID2[TAG_ID2["TH"] = 112] = "TH";
  TAG_ID2[TAG_ID2["THEAD"] = 113] = "THEAD";
  TAG_ID2[TAG_ID2["TITLE"] = 114] = "TITLE";
  TAG_ID2[TAG_ID2["TR"] = 115] = "TR";
  TAG_ID2[TAG_ID2["TRACK"] = 116] = "TRACK";
  TAG_ID2[TAG_ID2["TT"] = 117] = "TT";
  TAG_ID2[TAG_ID2["U"] = 118] = "U";
  TAG_ID2[TAG_ID2["UL"] = 119] = "UL";
  TAG_ID2[TAG_ID2["SVG"] = 120] = "SVG";
  TAG_ID2[TAG_ID2["VAR"] = 121] = "VAR";
  TAG_ID2[TAG_ID2["WBR"] = 122] = "WBR";
  TAG_ID2[TAG_ID2["XMP"] = 123] = "XMP";
})(TAG_ID || (TAG_ID = {}));
var TAG_NAME_TO_ID = /* @__PURE__ */ new Map([
  [TAG_NAMES.A, TAG_ID.A],
  [TAG_NAMES.ADDRESS, TAG_ID.ADDRESS],
  [TAG_NAMES.ANNOTATION_XML, TAG_ID.ANNOTATION_XML],
  [TAG_NAMES.APPLET, TAG_ID.APPLET],
  [TAG_NAMES.AREA, TAG_ID.AREA],
  [TAG_NAMES.ARTICLE, TAG_ID.ARTICLE],
  [TAG_NAMES.ASIDE, TAG_ID.ASIDE],
  [TAG_NAMES.B, TAG_ID.B],
  [TAG_NAMES.BASE, TAG_ID.BASE],
  [TAG_NAMES.BASEFONT, TAG_ID.BASEFONT],
  [TAG_NAMES.BGSOUND, TAG_ID.BGSOUND],
  [TAG_NAMES.BIG, TAG_ID.BIG],
  [TAG_NAMES.BLOCKQUOTE, TAG_ID.BLOCKQUOTE],
  [TAG_NAMES.BODY, TAG_ID.BODY],
  [TAG_NAMES.BR, TAG_ID.BR],
  [TAG_NAMES.BUTTON, TAG_ID.BUTTON],
  [TAG_NAMES.CAPTION, TAG_ID.CAPTION],
  [TAG_NAMES.CENTER, TAG_ID.CENTER],
  [TAG_NAMES.CODE, TAG_ID.CODE],
  [TAG_NAMES.COL, TAG_ID.COL],
  [TAG_NAMES.COLGROUP, TAG_ID.COLGROUP],
  [TAG_NAMES.DD, TAG_ID.DD],
  [TAG_NAMES.DESC, TAG_ID.DESC],
  [TAG_NAMES.DETAILS, TAG_ID.DETAILS],
  [TAG_NAMES.DIALOG, TAG_ID.DIALOG],
  [TAG_NAMES.DIR, TAG_ID.DIR],
  [TAG_NAMES.DIV, TAG_ID.DIV],
  [TAG_NAMES.DL, TAG_ID.DL],
  [TAG_NAMES.DT, TAG_ID.DT],
  [TAG_NAMES.EM, TAG_ID.EM],
  [TAG_NAMES.EMBED, TAG_ID.EMBED],
  [TAG_NAMES.FIELDSET, TAG_ID.FIELDSET],
  [TAG_NAMES.FIGCAPTION, TAG_ID.FIGCAPTION],
  [TAG_NAMES.FIGURE, TAG_ID.FIGURE],
  [TAG_NAMES.FONT, TAG_ID.FONT],
  [TAG_NAMES.FOOTER, TAG_ID.FOOTER],
  [TAG_NAMES.FOREIGN_OBJECT, TAG_ID.FOREIGN_OBJECT],
  [TAG_NAMES.FORM, TAG_ID.FORM],
  [TAG_NAMES.FRAME, TAG_ID.FRAME],
  [TAG_NAMES.FRAMESET, TAG_ID.FRAMESET],
  [TAG_NAMES.H1, TAG_ID.H1],
  [TAG_NAMES.H2, TAG_ID.H2],
  [TAG_NAMES.H3, TAG_ID.H3],
  [TAG_NAMES.H4, TAG_ID.H4],
  [TAG_NAMES.H5, TAG_ID.H5],
  [TAG_NAMES.H6, TAG_ID.H6],
  [TAG_NAMES.HEAD, TAG_ID.HEAD],
  [TAG_NAMES.HEADER, TAG_ID.HEADER],
  [TAG_NAMES.HGROUP, TAG_ID.HGROUP],
  [TAG_NAMES.HR, TAG_ID.HR],
  [TAG_NAMES.HTML, TAG_ID.HTML],
  [TAG_NAMES.I, TAG_ID.I],
  [TAG_NAMES.IMG, TAG_ID.IMG],
  [TAG_NAMES.IMAGE, TAG_ID.IMAGE],
  [TAG_NAMES.INPUT, TAG_ID.INPUT],
  [TAG_NAMES.IFRAME, TAG_ID.IFRAME],
  [TAG_NAMES.KEYGEN, TAG_ID.KEYGEN],
  [TAG_NAMES.LABEL, TAG_ID.LABEL],
  [TAG_NAMES.LI, TAG_ID.LI],
  [TAG_NAMES.LINK, TAG_ID.LINK],
  [TAG_NAMES.LISTING, TAG_ID.LISTING],
  [TAG_NAMES.MAIN, TAG_ID.MAIN],
  [TAG_NAMES.MALIGNMARK, TAG_ID.MALIGNMARK],
  [TAG_NAMES.MARQUEE, TAG_ID.MARQUEE],
  [TAG_NAMES.MATH, TAG_ID.MATH],
  [TAG_NAMES.MENU, TAG_ID.MENU],
  [TAG_NAMES.META, TAG_ID.META],
  [TAG_NAMES.MGLYPH, TAG_ID.MGLYPH],
  [TAG_NAMES.MI, TAG_ID.MI],
  [TAG_NAMES.MO, TAG_ID.MO],
  [TAG_NAMES.MN, TAG_ID.MN],
  [TAG_NAMES.MS, TAG_ID.MS],
  [TAG_NAMES.MTEXT, TAG_ID.MTEXT],
  [TAG_NAMES.NAV, TAG_ID.NAV],
  [TAG_NAMES.NOBR, TAG_ID.NOBR],
  [TAG_NAMES.NOFRAMES, TAG_ID.NOFRAMES],
  [TAG_NAMES.NOEMBED, TAG_ID.NOEMBED],
  [TAG_NAMES.NOSCRIPT, TAG_ID.NOSCRIPT],
  [TAG_NAMES.OBJECT, TAG_ID.OBJECT],
  [TAG_NAMES.OL, TAG_ID.OL],
  [TAG_NAMES.OPTGROUP, TAG_ID.OPTGROUP],
  [TAG_NAMES.OPTION, TAG_ID.OPTION],
  [TAG_NAMES.P, TAG_ID.P],
  [TAG_NAMES.PARAM, TAG_ID.PARAM],
  [TAG_NAMES.PLAINTEXT, TAG_ID.PLAINTEXT],
  [TAG_NAMES.PRE, TAG_ID.PRE],
  [TAG_NAMES.RB, TAG_ID.RB],
  [TAG_NAMES.RP, TAG_ID.RP],
  [TAG_NAMES.RT, TAG_ID.RT],
  [TAG_NAMES.RTC, TAG_ID.RTC],
  [TAG_NAMES.RUBY, TAG_ID.RUBY],
  [TAG_NAMES.S, TAG_ID.S],
  [TAG_NAMES.SCRIPT, TAG_ID.SCRIPT],
  [TAG_NAMES.SEARCH, TAG_ID.SEARCH],
  [TAG_NAMES.SECTION, TAG_ID.SECTION],
  [TAG_NAMES.SELECT, TAG_ID.SELECT],
  [TAG_NAMES.SOURCE, TAG_ID.SOURCE],
  [TAG_NAMES.SMALL, TAG_ID.SMALL],
  [TAG_NAMES.SPAN, TAG_ID.SPAN],
  [TAG_NAMES.STRIKE, TAG_ID.STRIKE],
  [TAG_NAMES.STRONG, TAG_ID.STRONG],
  [TAG_NAMES.STYLE, TAG_ID.STYLE],
  [TAG_NAMES.SUB, TAG_ID.SUB],
  [TAG_NAMES.SUMMARY, TAG_ID.SUMMARY],
  [TAG_NAMES.SUP, TAG_ID.SUP],
  [TAG_NAMES.TABLE, TAG_ID.TABLE],
  [TAG_NAMES.TBODY, TAG_ID.TBODY],
  [TAG_NAMES.TEMPLATE, TAG_ID.TEMPLATE],
  [TAG_NAMES.TEXTAREA, TAG_ID.TEXTAREA],
  [TAG_NAMES.TFOOT, TAG_ID.TFOOT],
  [TAG_NAMES.TD, TAG_ID.TD],
  [TAG_NAMES.TH, TAG_ID.TH],
  [TAG_NAMES.THEAD, TAG_ID.THEAD],
  [TAG_NAMES.TITLE, TAG_ID.TITLE],
  [TAG_NAMES.TR, TAG_ID.TR],
  [TAG_NAMES.TRACK, TAG_ID.TRACK],
  [TAG_NAMES.TT, TAG_ID.TT],
  [TAG_NAMES.U, TAG_ID.U],
  [TAG_NAMES.UL, TAG_ID.UL],
  [TAG_NAMES.SVG, TAG_ID.SVG],
  [TAG_NAMES.VAR, TAG_ID.VAR],
  [TAG_NAMES.WBR, TAG_ID.WBR],
  [TAG_NAMES.XMP, TAG_ID.XMP]
]);
function getTagID(tagName) {
  var _a2;
  return (_a2 = TAG_NAME_TO_ID.get(tagName)) !== null && _a2 !== void 0 ? _a2 : TAG_ID.UNKNOWN;
}
var $ = TAG_ID;
var SPECIAL_ELEMENTS = {
  [NS.HTML]: /* @__PURE__ */ new Set([
    $.ADDRESS,
    $.APPLET,
    $.AREA,
    $.ARTICLE,
    $.ASIDE,
    $.BASE,
    $.BASEFONT,
    $.BGSOUND,
    $.BLOCKQUOTE,
    $.BODY,
    $.BR,
    $.BUTTON,
    $.CAPTION,
    $.CENTER,
    $.COL,
    $.COLGROUP,
    $.DD,
    $.DETAILS,
    $.DIR,
    $.DIV,
    $.DL,
    $.DT,
    $.EMBED,
    $.FIELDSET,
    $.FIGCAPTION,
    $.FIGURE,
    $.FOOTER,
    $.FORM,
    $.FRAME,
    $.FRAMESET,
    $.H1,
    $.H2,
    $.H3,
    $.H4,
    $.H5,
    $.H6,
    $.HEAD,
    $.HEADER,
    $.HGROUP,
    $.HR,
    $.HTML,
    $.IFRAME,
    $.IMG,
    $.INPUT,
    $.LI,
    $.LINK,
    $.LISTING,
    $.MAIN,
    $.MARQUEE,
    $.MENU,
    $.META,
    $.NAV,
    $.NOEMBED,
    $.NOFRAMES,
    $.NOSCRIPT,
    $.OBJECT,
    $.OL,
    $.P,
    $.PARAM,
    $.PLAINTEXT,
    $.PRE,
    $.SCRIPT,
    $.SECTION,
    $.SELECT,
    $.SOURCE,
    $.STYLE,
    $.SUMMARY,
    $.TABLE,
    $.TBODY,
    $.TD,
    $.TEMPLATE,
    $.TEXTAREA,
    $.TFOOT,
    $.TH,
    $.THEAD,
    $.TITLE,
    $.TR,
    $.TRACK,
    $.UL,
    $.WBR,
    $.XMP
  ]),
  [NS.MATHML]: /* @__PURE__ */ new Set([$.MI, $.MO, $.MN, $.MS, $.MTEXT, $.ANNOTATION_XML]),
  [NS.SVG]: /* @__PURE__ */ new Set([$.TITLE, $.FOREIGN_OBJECT, $.DESC]),
  [NS.XLINK]: /* @__PURE__ */ new Set(),
  [NS.XML]: /* @__PURE__ */ new Set(),
  [NS.XMLNS]: /* @__PURE__ */ new Set()
};
var NUMBERED_HEADERS = /* @__PURE__ */ new Set([$.H1, $.H2, $.H3, $.H4, $.H5, $.H6]);
var UNESCAPED_TEXT = /* @__PURE__ */ new Set([
  TAG_NAMES.STYLE,
  TAG_NAMES.SCRIPT,
  TAG_NAMES.XMP,
  TAG_NAMES.IFRAME,
  TAG_NAMES.NOEMBED,
  TAG_NAMES.NOFRAMES,
  TAG_NAMES.PLAINTEXT
]);
function hasUnescapedText(tn, scriptingEnabled) {
  return UNESCAPED_TEXT.has(tn) || scriptingEnabled && tn === TAG_NAMES.NOSCRIPT;
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/tokenizer/index.js
var State;
(function(State3) {
  State3[State3["DATA"] = 0] = "DATA";
  State3[State3["RCDATA"] = 1] = "RCDATA";
  State3[State3["RAWTEXT"] = 2] = "RAWTEXT";
  State3[State3["SCRIPT_DATA"] = 3] = "SCRIPT_DATA";
  State3[State3["PLAINTEXT"] = 4] = "PLAINTEXT";
  State3[State3["TAG_OPEN"] = 5] = "TAG_OPEN";
  State3[State3["END_TAG_OPEN"] = 6] = "END_TAG_OPEN";
  State3[State3["TAG_NAME"] = 7] = "TAG_NAME";
  State3[State3["RCDATA_LESS_THAN_SIGN"] = 8] = "RCDATA_LESS_THAN_SIGN";
  State3[State3["RCDATA_END_TAG_OPEN"] = 9] = "RCDATA_END_TAG_OPEN";
  State3[State3["RCDATA_END_TAG_NAME"] = 10] = "RCDATA_END_TAG_NAME";
  State3[State3["RAWTEXT_LESS_THAN_SIGN"] = 11] = "RAWTEXT_LESS_THAN_SIGN";
  State3[State3["RAWTEXT_END_TAG_OPEN"] = 12] = "RAWTEXT_END_TAG_OPEN";
  State3[State3["RAWTEXT_END_TAG_NAME"] = 13] = "RAWTEXT_END_TAG_NAME";
  State3[State3["SCRIPT_DATA_LESS_THAN_SIGN"] = 14] = "SCRIPT_DATA_LESS_THAN_SIGN";
  State3[State3["SCRIPT_DATA_END_TAG_OPEN"] = 15] = "SCRIPT_DATA_END_TAG_OPEN";
  State3[State3["SCRIPT_DATA_END_TAG_NAME"] = 16] = "SCRIPT_DATA_END_TAG_NAME";
  State3[State3["SCRIPT_DATA_ESCAPE_START"] = 17] = "SCRIPT_DATA_ESCAPE_START";
  State3[State3["SCRIPT_DATA_ESCAPE_START_DASH"] = 18] = "SCRIPT_DATA_ESCAPE_START_DASH";
  State3[State3["SCRIPT_DATA_ESCAPED"] = 19] = "SCRIPT_DATA_ESCAPED";
  State3[State3["SCRIPT_DATA_ESCAPED_DASH"] = 20] = "SCRIPT_DATA_ESCAPED_DASH";
  State3[State3["SCRIPT_DATA_ESCAPED_DASH_DASH"] = 21] = "SCRIPT_DATA_ESCAPED_DASH_DASH";
  State3[State3["SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN"] = 22] = "SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN";
  State3[State3["SCRIPT_DATA_ESCAPED_END_TAG_OPEN"] = 23] = "SCRIPT_DATA_ESCAPED_END_TAG_OPEN";
  State3[State3["SCRIPT_DATA_ESCAPED_END_TAG_NAME"] = 24] = "SCRIPT_DATA_ESCAPED_END_TAG_NAME";
  State3[State3["SCRIPT_DATA_DOUBLE_ESCAPE_START"] = 25] = "SCRIPT_DATA_DOUBLE_ESCAPE_START";
  State3[State3["SCRIPT_DATA_DOUBLE_ESCAPED"] = 26] = "SCRIPT_DATA_DOUBLE_ESCAPED";
  State3[State3["SCRIPT_DATA_DOUBLE_ESCAPED_DASH"] = 27] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH";
  State3[State3["SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH"] = 28] = "SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH";
  State3[State3["SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN"] = 29] = "SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN";
  State3[State3["SCRIPT_DATA_DOUBLE_ESCAPE_END"] = 30] = "SCRIPT_DATA_DOUBLE_ESCAPE_END";
  State3[State3["BEFORE_ATTRIBUTE_NAME"] = 31] = "BEFORE_ATTRIBUTE_NAME";
  State3[State3["ATTRIBUTE_NAME"] = 32] = "ATTRIBUTE_NAME";
  State3[State3["AFTER_ATTRIBUTE_NAME"] = 33] = "AFTER_ATTRIBUTE_NAME";
  State3[State3["BEFORE_ATTRIBUTE_VALUE"] = 34] = "BEFORE_ATTRIBUTE_VALUE";
  State3[State3["ATTRIBUTE_VALUE_DOUBLE_QUOTED"] = 35] = "ATTRIBUTE_VALUE_DOUBLE_QUOTED";
  State3[State3["ATTRIBUTE_VALUE_SINGLE_QUOTED"] = 36] = "ATTRIBUTE_VALUE_SINGLE_QUOTED";
  State3[State3["ATTRIBUTE_VALUE_UNQUOTED"] = 37] = "ATTRIBUTE_VALUE_UNQUOTED";
  State3[State3["AFTER_ATTRIBUTE_VALUE_QUOTED"] = 38] = "AFTER_ATTRIBUTE_VALUE_QUOTED";
  State3[State3["SELF_CLOSING_START_TAG"] = 39] = "SELF_CLOSING_START_TAG";
  State3[State3["BOGUS_COMMENT"] = 40] = "BOGUS_COMMENT";
  State3[State3["MARKUP_DECLARATION_OPEN"] = 41] = "MARKUP_DECLARATION_OPEN";
  State3[State3["COMMENT_START"] = 42] = "COMMENT_START";
  State3[State3["COMMENT_START_DASH"] = 43] = "COMMENT_START_DASH";
  State3[State3["COMMENT"] = 44] = "COMMENT";
  State3[State3["COMMENT_LESS_THAN_SIGN"] = 45] = "COMMENT_LESS_THAN_SIGN";
  State3[State3["COMMENT_LESS_THAN_SIGN_BANG"] = 46] = "COMMENT_LESS_THAN_SIGN_BANG";
  State3[State3["COMMENT_LESS_THAN_SIGN_BANG_DASH"] = 47] = "COMMENT_LESS_THAN_SIGN_BANG_DASH";
  State3[State3["COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH"] = 48] = "COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH";
  State3[State3["COMMENT_END_DASH"] = 49] = "COMMENT_END_DASH";
  State3[State3["COMMENT_END"] = 50] = "COMMENT_END";
  State3[State3["COMMENT_END_BANG"] = 51] = "COMMENT_END_BANG";
  State3[State3["DOCTYPE"] = 52] = "DOCTYPE";
  State3[State3["BEFORE_DOCTYPE_NAME"] = 53] = "BEFORE_DOCTYPE_NAME";
  State3[State3["DOCTYPE_NAME"] = 54] = "DOCTYPE_NAME";
  State3[State3["AFTER_DOCTYPE_NAME"] = 55] = "AFTER_DOCTYPE_NAME";
  State3[State3["AFTER_DOCTYPE_PUBLIC_KEYWORD"] = 56] = "AFTER_DOCTYPE_PUBLIC_KEYWORD";
  State3[State3["BEFORE_DOCTYPE_PUBLIC_IDENTIFIER"] = 57] = "BEFORE_DOCTYPE_PUBLIC_IDENTIFIER";
  State3[State3["DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED"] = 58] = "DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED";
  State3[State3["DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED"] = 59] = "DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED";
  State3[State3["AFTER_DOCTYPE_PUBLIC_IDENTIFIER"] = 60] = "AFTER_DOCTYPE_PUBLIC_IDENTIFIER";
  State3[State3["BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS"] = 61] = "BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS";
  State3[State3["AFTER_DOCTYPE_SYSTEM_KEYWORD"] = 62] = "AFTER_DOCTYPE_SYSTEM_KEYWORD";
  State3[State3["BEFORE_DOCTYPE_SYSTEM_IDENTIFIER"] = 63] = "BEFORE_DOCTYPE_SYSTEM_IDENTIFIER";
  State3[State3["DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED"] = 64] = "DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED";
  State3[State3["DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED"] = 65] = "DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED";
  State3[State3["AFTER_DOCTYPE_SYSTEM_IDENTIFIER"] = 66] = "AFTER_DOCTYPE_SYSTEM_IDENTIFIER";
  State3[State3["BOGUS_DOCTYPE"] = 67] = "BOGUS_DOCTYPE";
  State3[State3["CDATA_SECTION"] = 68] = "CDATA_SECTION";
  State3[State3["CDATA_SECTION_BRACKET"] = 69] = "CDATA_SECTION_BRACKET";
  State3[State3["CDATA_SECTION_END"] = 70] = "CDATA_SECTION_END";
  State3[State3["CHARACTER_REFERENCE"] = 71] = "CHARACTER_REFERENCE";
  State3[State3["AMBIGUOUS_AMPERSAND"] = 72] = "AMBIGUOUS_AMPERSAND";
})(State || (State = {}));
var TokenizerMode = {
  DATA: State.DATA,
  RCDATA: State.RCDATA,
  RAWTEXT: State.RAWTEXT,
  SCRIPT_DATA: State.SCRIPT_DATA,
  PLAINTEXT: State.PLAINTEXT,
  CDATA_SECTION: State.CDATA_SECTION
};
function isAsciiDigit(cp) {
  return cp >= CODE_POINTS.DIGIT_0 && cp <= CODE_POINTS.DIGIT_9;
}
function isAsciiUpper(cp) {
  return cp >= CODE_POINTS.LATIN_CAPITAL_A && cp <= CODE_POINTS.LATIN_CAPITAL_Z;
}
function isAsciiLower(cp) {
  return cp >= CODE_POINTS.LATIN_SMALL_A && cp <= CODE_POINTS.LATIN_SMALL_Z;
}
function isAsciiLetter(cp) {
  return isAsciiLower(cp) || isAsciiUpper(cp);
}
function isAsciiAlphaNumeric2(cp) {
  return isAsciiLetter(cp) || isAsciiDigit(cp);
}
function toAsciiLower(cp) {
  return cp + 32;
}
function isWhitespace(cp) {
  return cp === CODE_POINTS.SPACE || cp === CODE_POINTS.LINE_FEED || cp === CODE_POINTS.TABULATION || cp === CODE_POINTS.FORM_FEED;
}
function isScriptDataDoubleEscapeSequenceEnd(cp) {
  return isWhitespace(cp) || cp === CODE_POINTS.SOLIDUS || cp === CODE_POINTS.GREATER_THAN_SIGN;
}
function getErrorForNumericCharacterReference(code) {
  if (code === CODE_POINTS.NULL) {
    return ERR.nullCharacterReference;
  } else if (code > 1114111) {
    return ERR.characterReferenceOutsideUnicodeRange;
  } else if (isSurrogate(code)) {
    return ERR.surrogateCharacterReference;
  } else if (isUndefinedCodePoint(code)) {
    return ERR.noncharacterCharacterReference;
  } else if (isControlCodePoint(code) || code === CODE_POINTS.CARRIAGE_RETURN) {
    return ERR.controlCharacterReference;
  }
  return null;
}
var Tokenizer = class {
  constructor(options, handler) {
    this.options = options;
    this.handler = handler;
    this.paused = false;
    this.inLoop = false;
    this.inForeignNode = false;
    this.lastStartTagName = "";
    this.active = false;
    this.state = State.DATA;
    this.returnState = State.DATA;
    this.entityStartPos = 0;
    this.consumedAfterSnapshot = -1;
    this.currentCharacterToken = null;
    this.currentToken = null;
    this.currentAttr = { name: "", value: "" };
    this.preprocessor = new Preprocessor(handler);
    this.currentLocation = this.getCurrentLocation(-1);
    this.entityDecoder = new EntityDecoder(decode_data_html_default, (cp, consumed) => {
      this.preprocessor.pos = this.entityStartPos + consumed - 1;
      this._flushCodePointConsumedAsCharacterReference(cp);
    }, handler.onParseError ? {
      missingSemicolonAfterCharacterReference: () => {
        this._err(ERR.missingSemicolonAfterCharacterReference, 1);
      },
      absenceOfDigitsInNumericCharacterReference: (consumed) => {
        this._err(ERR.absenceOfDigitsInNumericCharacterReference, this.entityStartPos - this.preprocessor.pos + consumed);
      },
      validateNumericCharacterReference: (code) => {
        const error = getErrorForNumericCharacterReference(code);
        if (error)
          this._err(error, 1);
      }
    } : void 0);
  }
  //Errors
  _err(code, cpOffset = 0) {
    var _a2, _b;
    (_b = (_a2 = this.handler).onParseError) === null || _b === void 0 ? void 0 : _b.call(_a2, this.preprocessor.getError(code, cpOffset));
  }
  // NOTE: `offset` may never run across line boundaries.
  getCurrentLocation(offset) {
    if (!this.options.sourceCodeLocationInfo) {
      return null;
    }
    return {
      startLine: this.preprocessor.line,
      startCol: this.preprocessor.col - offset,
      startOffset: this.preprocessor.offset - offset,
      endLine: -1,
      endCol: -1,
      endOffset: -1
    };
  }
  _runParsingLoop() {
    if (this.inLoop)
      return;
    this.inLoop = true;
    while (this.active && !this.paused) {
      this.consumedAfterSnapshot = 0;
      const cp = this._consume();
      if (!this._ensureHibernation()) {
        this._callState(cp);
      }
    }
    this.inLoop = false;
  }
  //API
  pause() {
    this.paused = true;
  }
  resume(writeCallback) {
    if (!this.paused) {
      throw new Error("Parser was already resumed");
    }
    this.paused = false;
    if (this.inLoop)
      return;
    this._runParsingLoop();
    if (!this.paused) {
      writeCallback === null || writeCallback === void 0 ? void 0 : writeCallback();
    }
  }
  write(chunk, isLastChunk, writeCallback) {
    this.active = true;
    this.preprocessor.write(chunk, isLastChunk);
    this._runParsingLoop();
    if (!this.paused) {
      writeCallback === null || writeCallback === void 0 ? void 0 : writeCallback();
    }
  }
  insertHtmlAtCurrentPos(chunk) {
    this.active = true;
    this.preprocessor.insertHtmlAtCurrentPos(chunk);
    this._runParsingLoop();
  }
  //Hibernation
  _ensureHibernation() {
    if (this.preprocessor.endOfChunkHit) {
      this.preprocessor.retreat(this.consumedAfterSnapshot);
      this.consumedAfterSnapshot = 0;
      this.active = false;
      return true;
    }
    return false;
  }
  //Consumption
  _consume() {
    this.consumedAfterSnapshot++;
    return this.preprocessor.advance();
  }
  _advanceBy(count) {
    this.consumedAfterSnapshot += count;
    for (let i = 0; i < count; i++) {
      this.preprocessor.advance();
    }
  }
  _consumeSequenceIfMatch(pattern, caseSensitive) {
    if (this.preprocessor.startsWith(pattern, caseSensitive)) {
      this._advanceBy(pattern.length - 1);
      return true;
    }
    return false;
  }
  //Token creation
  _createStartTagToken() {
    this.currentToken = {
      type: TokenType.START_TAG,
      tagName: "",
      tagID: TAG_ID.UNKNOWN,
      selfClosing: false,
      ackSelfClosing: false,
      attrs: [],
      location: this.getCurrentLocation(1)
    };
  }
  _createEndTagToken() {
    this.currentToken = {
      type: TokenType.END_TAG,
      tagName: "",
      tagID: TAG_ID.UNKNOWN,
      selfClosing: false,
      ackSelfClosing: false,
      attrs: [],
      location: this.getCurrentLocation(2)
    };
  }
  _createCommentToken(offset) {
    this.currentToken = {
      type: TokenType.COMMENT,
      data: "",
      location: this.getCurrentLocation(offset)
    };
  }
  _createDoctypeToken(initialName) {
    this.currentToken = {
      type: TokenType.DOCTYPE,
      name: initialName,
      forceQuirks: false,
      publicId: null,
      systemId: null,
      location: this.currentLocation
    };
  }
  _createCharacterToken(type, chars) {
    this.currentCharacterToken = {
      type,
      chars,
      location: this.currentLocation
    };
  }
  //Tag attributes
  _createAttr(attrNameFirstCh) {
    this.currentAttr = {
      name: attrNameFirstCh,
      value: ""
    };
    this.currentLocation = this.getCurrentLocation(0);
  }
  _leaveAttrName() {
    var _a2;
    var _b;
    const token = this.currentToken;
    if (getTokenAttr(token, this.currentAttr.name) === null) {
      token.attrs.push(this.currentAttr);
      if (token.location && this.currentLocation) {
        const attrLocations = (_a2 = (_b = token.location).attrs) !== null && _a2 !== void 0 ? _a2 : _b.attrs = /* @__PURE__ */ Object.create(null);
        attrLocations[this.currentAttr.name] = this.currentLocation;
        this._leaveAttrValue();
      }
    } else {
      this._err(ERR.duplicateAttribute);
    }
  }
  _leaveAttrValue() {
    if (this.currentLocation) {
      this.currentLocation.endLine = this.preprocessor.line;
      this.currentLocation.endCol = this.preprocessor.col;
      this.currentLocation.endOffset = this.preprocessor.offset;
    }
  }
  //Token emission
  prepareToken(ct) {
    this._emitCurrentCharacterToken(ct.location);
    this.currentToken = null;
    if (ct.location) {
      ct.location.endLine = this.preprocessor.line;
      ct.location.endCol = this.preprocessor.col + 1;
      ct.location.endOffset = this.preprocessor.offset + 1;
    }
    this.currentLocation = this.getCurrentLocation(-1);
  }
  emitCurrentTagToken() {
    const ct = this.currentToken;
    this.prepareToken(ct);
    ct.tagID = getTagID(ct.tagName);
    if (ct.type === TokenType.START_TAG) {
      this.lastStartTagName = ct.tagName;
      this.handler.onStartTag(ct);
    } else {
      if (ct.attrs.length > 0) {
        this._err(ERR.endTagWithAttributes);
      }
      if (ct.selfClosing) {
        this._err(ERR.endTagWithTrailingSolidus);
      }
      this.handler.onEndTag(ct);
    }
    this.preprocessor.dropParsedChunk();
  }
  emitCurrentComment(ct) {
    this.prepareToken(ct);
    this.handler.onComment(ct);
    this.preprocessor.dropParsedChunk();
  }
  emitCurrentDoctype(ct) {
    this.prepareToken(ct);
    this.handler.onDoctype(ct);
    this.preprocessor.dropParsedChunk();
  }
  _emitCurrentCharacterToken(nextLocation) {
    if (this.currentCharacterToken) {
      if (nextLocation && this.currentCharacterToken.location) {
        this.currentCharacterToken.location.endLine = nextLocation.startLine;
        this.currentCharacterToken.location.endCol = nextLocation.startCol;
        this.currentCharacterToken.location.endOffset = nextLocation.startOffset;
      }
      switch (this.currentCharacterToken.type) {
        case TokenType.CHARACTER: {
          this.handler.onCharacter(this.currentCharacterToken);
          break;
        }
        case TokenType.NULL_CHARACTER: {
          this.handler.onNullCharacter(this.currentCharacterToken);
          break;
        }
        case TokenType.WHITESPACE_CHARACTER: {
          this.handler.onWhitespaceCharacter(this.currentCharacterToken);
          break;
        }
      }
      this.currentCharacterToken = null;
    }
  }
  _emitEOFToken() {
    const location = this.getCurrentLocation(0);
    if (location) {
      location.endLine = location.startLine;
      location.endCol = location.startCol;
      location.endOffset = location.startOffset;
    }
    this._emitCurrentCharacterToken(location);
    this.handler.onEof({ type: TokenType.EOF, location });
    this.active = false;
  }
  //Characters emission
  //OPTIMIZATION: The specification uses only one type of character token (one token per character).
  //This causes a huge memory overhead and a lot of unnecessary parser loops. parse5 uses 3 groups of characters.
  //If we have a sequence of characters that belong to the same group, the parser can process it
  //as a single solid character token.
  //So, there are 3 types of character tokens in parse5:
  //1)TokenType.NULL_CHARACTER - \u0000-character sequences (e.g. '\u0000\u0000\u0000')
  //2)TokenType.WHITESPACE_CHARACTER - any whitespace/new-line character sequences (e.g. '\n  \r\t   \f')
  //3)TokenType.CHARACTER - any character sequence which don't belong to groups 1 and 2 (e.g. 'abcdef1234@@#$%^')
  _appendCharToCurrentCharacterToken(type, ch) {
    if (this.currentCharacterToken) {
      if (this.currentCharacterToken.type === type) {
        this.currentCharacterToken.chars += ch;
        return;
      } else {
        this.currentLocation = this.getCurrentLocation(0);
        this._emitCurrentCharacterToken(this.currentLocation);
        this.preprocessor.dropParsedChunk();
      }
    }
    this._createCharacterToken(type, ch);
  }
  _emitCodePoint(cp) {
    const type = isWhitespace(cp) ? TokenType.WHITESPACE_CHARACTER : cp === CODE_POINTS.NULL ? TokenType.NULL_CHARACTER : TokenType.CHARACTER;
    this._appendCharToCurrentCharacterToken(type, String.fromCodePoint(cp));
  }
  //NOTE: used when we emit characters explicitly.
  //This is always for non-whitespace and non-null characters, which allows us to avoid additional checks.
  _emitChars(ch) {
    this._appendCharToCurrentCharacterToken(TokenType.CHARACTER, ch);
  }
  // Character reference helpers
  _startCharacterReference() {
    this.returnState = this.state;
    this.state = State.CHARACTER_REFERENCE;
    this.entityStartPos = this.preprocessor.pos;
    this.entityDecoder.startEntity(this._isCharacterReferenceInAttribute() ? DecodingMode.Attribute : DecodingMode.Legacy);
  }
  _isCharacterReferenceInAttribute() {
    return this.returnState === State.ATTRIBUTE_VALUE_DOUBLE_QUOTED || this.returnState === State.ATTRIBUTE_VALUE_SINGLE_QUOTED || this.returnState === State.ATTRIBUTE_VALUE_UNQUOTED;
  }
  _flushCodePointConsumedAsCharacterReference(cp) {
    if (this._isCharacterReferenceInAttribute()) {
      this.currentAttr.value += String.fromCodePoint(cp);
    } else {
      this._emitCodePoint(cp);
    }
  }
  // Calling states this way turns out to be much faster than any other approach.
  _callState(cp) {
    switch (this.state) {
      case State.DATA: {
        this._stateData(cp);
        break;
      }
      case State.RCDATA: {
        this._stateRcdata(cp);
        break;
      }
      case State.RAWTEXT: {
        this._stateRawtext(cp);
        break;
      }
      case State.SCRIPT_DATA: {
        this._stateScriptData(cp);
        break;
      }
      case State.PLAINTEXT: {
        this._statePlaintext(cp);
        break;
      }
      case State.TAG_OPEN: {
        this._stateTagOpen(cp);
        break;
      }
      case State.END_TAG_OPEN: {
        this._stateEndTagOpen(cp);
        break;
      }
      case State.TAG_NAME: {
        this._stateTagName(cp);
        break;
      }
      case State.RCDATA_LESS_THAN_SIGN: {
        this._stateRcdataLessThanSign(cp);
        break;
      }
      case State.RCDATA_END_TAG_OPEN: {
        this._stateRcdataEndTagOpen(cp);
        break;
      }
      case State.RCDATA_END_TAG_NAME: {
        this._stateRcdataEndTagName(cp);
        break;
      }
      case State.RAWTEXT_LESS_THAN_SIGN: {
        this._stateRawtextLessThanSign(cp);
        break;
      }
      case State.RAWTEXT_END_TAG_OPEN: {
        this._stateRawtextEndTagOpen(cp);
        break;
      }
      case State.RAWTEXT_END_TAG_NAME: {
        this._stateRawtextEndTagName(cp);
        break;
      }
      case State.SCRIPT_DATA_LESS_THAN_SIGN: {
        this._stateScriptDataLessThanSign(cp);
        break;
      }
      case State.SCRIPT_DATA_END_TAG_OPEN: {
        this._stateScriptDataEndTagOpen(cp);
        break;
      }
      case State.SCRIPT_DATA_END_TAG_NAME: {
        this._stateScriptDataEndTagName(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPE_START: {
        this._stateScriptDataEscapeStart(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPE_START_DASH: {
        this._stateScriptDataEscapeStartDash(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPED: {
        this._stateScriptDataEscaped(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPED_DASH: {
        this._stateScriptDataEscapedDash(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPED_DASH_DASH: {
        this._stateScriptDataEscapedDashDash(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN: {
        this._stateScriptDataEscapedLessThanSign(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN: {
        this._stateScriptDataEscapedEndTagOpen(cp);
        break;
      }
      case State.SCRIPT_DATA_ESCAPED_END_TAG_NAME: {
        this._stateScriptDataEscapedEndTagName(cp);
        break;
      }
      case State.SCRIPT_DATA_DOUBLE_ESCAPE_START: {
        this._stateScriptDataDoubleEscapeStart(cp);
        break;
      }
      case State.SCRIPT_DATA_DOUBLE_ESCAPED: {
        this._stateScriptDataDoubleEscaped(cp);
        break;
      }
      case State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH: {
        this._stateScriptDataDoubleEscapedDash(cp);
        break;
      }
      case State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH: {
        this._stateScriptDataDoubleEscapedDashDash(cp);
        break;
      }
      case State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN: {
        this._stateScriptDataDoubleEscapedLessThanSign(cp);
        break;
      }
      case State.SCRIPT_DATA_DOUBLE_ESCAPE_END: {
        this._stateScriptDataDoubleEscapeEnd(cp);
        break;
      }
      case State.BEFORE_ATTRIBUTE_NAME: {
        this._stateBeforeAttributeName(cp);
        break;
      }
      case State.ATTRIBUTE_NAME: {
        this._stateAttributeName(cp);
        break;
      }
      case State.AFTER_ATTRIBUTE_NAME: {
        this._stateAfterAttributeName(cp);
        break;
      }
      case State.BEFORE_ATTRIBUTE_VALUE: {
        this._stateBeforeAttributeValue(cp);
        break;
      }
      case State.ATTRIBUTE_VALUE_DOUBLE_QUOTED: {
        this._stateAttributeValueDoubleQuoted(cp);
        break;
      }
      case State.ATTRIBUTE_VALUE_SINGLE_QUOTED: {
        this._stateAttributeValueSingleQuoted(cp);
        break;
      }
      case State.ATTRIBUTE_VALUE_UNQUOTED: {
        this._stateAttributeValueUnquoted(cp);
        break;
      }
      case State.AFTER_ATTRIBUTE_VALUE_QUOTED: {
        this._stateAfterAttributeValueQuoted(cp);
        break;
      }
      case State.SELF_CLOSING_START_TAG: {
        this._stateSelfClosingStartTag(cp);
        break;
      }
      case State.BOGUS_COMMENT: {
        this._stateBogusComment(cp);
        break;
      }
      case State.MARKUP_DECLARATION_OPEN: {
        this._stateMarkupDeclarationOpen(cp);
        break;
      }
      case State.COMMENT_START: {
        this._stateCommentStart(cp);
        break;
      }
      case State.COMMENT_START_DASH: {
        this._stateCommentStartDash(cp);
        break;
      }
      case State.COMMENT: {
        this._stateComment(cp);
        break;
      }
      case State.COMMENT_LESS_THAN_SIGN: {
        this._stateCommentLessThanSign(cp);
        break;
      }
      case State.COMMENT_LESS_THAN_SIGN_BANG: {
        this._stateCommentLessThanSignBang(cp);
        break;
      }
      case State.COMMENT_LESS_THAN_SIGN_BANG_DASH: {
        this._stateCommentLessThanSignBangDash(cp);
        break;
      }
      case State.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH: {
        this._stateCommentLessThanSignBangDashDash(cp);
        break;
      }
      case State.COMMENT_END_DASH: {
        this._stateCommentEndDash(cp);
        break;
      }
      case State.COMMENT_END: {
        this._stateCommentEnd(cp);
        break;
      }
      case State.COMMENT_END_BANG: {
        this._stateCommentEndBang(cp);
        break;
      }
      case State.DOCTYPE: {
        this._stateDoctype(cp);
        break;
      }
      case State.BEFORE_DOCTYPE_NAME: {
        this._stateBeforeDoctypeName(cp);
        break;
      }
      case State.DOCTYPE_NAME: {
        this._stateDoctypeName(cp);
        break;
      }
      case State.AFTER_DOCTYPE_NAME: {
        this._stateAfterDoctypeName(cp);
        break;
      }
      case State.AFTER_DOCTYPE_PUBLIC_KEYWORD: {
        this._stateAfterDoctypePublicKeyword(cp);
        break;
      }
      case State.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER: {
        this._stateBeforeDoctypePublicIdentifier(cp);
        break;
      }
      case State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED: {
        this._stateDoctypePublicIdentifierDoubleQuoted(cp);
        break;
      }
      case State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED: {
        this._stateDoctypePublicIdentifierSingleQuoted(cp);
        break;
      }
      case State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER: {
        this._stateAfterDoctypePublicIdentifier(cp);
        break;
      }
      case State.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS: {
        this._stateBetweenDoctypePublicAndSystemIdentifiers(cp);
        break;
      }
      case State.AFTER_DOCTYPE_SYSTEM_KEYWORD: {
        this._stateAfterDoctypeSystemKeyword(cp);
        break;
      }
      case State.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER: {
        this._stateBeforeDoctypeSystemIdentifier(cp);
        break;
      }
      case State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED: {
        this._stateDoctypeSystemIdentifierDoubleQuoted(cp);
        break;
      }
      case State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED: {
        this._stateDoctypeSystemIdentifierSingleQuoted(cp);
        break;
      }
      case State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER: {
        this._stateAfterDoctypeSystemIdentifier(cp);
        break;
      }
      case State.BOGUS_DOCTYPE: {
        this._stateBogusDoctype(cp);
        break;
      }
      case State.CDATA_SECTION: {
        this._stateCdataSection(cp);
        break;
      }
      case State.CDATA_SECTION_BRACKET: {
        this._stateCdataSectionBracket(cp);
        break;
      }
      case State.CDATA_SECTION_END: {
        this._stateCdataSectionEnd(cp);
        break;
      }
      case State.CHARACTER_REFERENCE: {
        this._stateCharacterReference();
        break;
      }
      case State.AMBIGUOUS_AMPERSAND: {
        this._stateAmbiguousAmpersand(cp);
        break;
      }
      default: {
        throw new Error("Unknown state");
      }
    }
  }
  // State machine
  // Data state
  //------------------------------------------------------------------
  _stateData(cp) {
    switch (cp) {
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.TAG_OPEN;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitCodePoint(cp);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  //  RCDATA state
  //------------------------------------------------------------------
  _stateRcdata(cp) {
    switch (cp) {
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.RCDATA_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // RAWTEXT state
  //------------------------------------------------------------------
  _stateRawtext(cp) {
    switch (cp) {
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.RAWTEXT_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data state
  //------------------------------------------------------------------
  _stateScriptData(cp) {
    switch (cp) {
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // PLAINTEXT state
  //------------------------------------------------------------------
  _statePlaintext(cp) {
    switch (cp) {
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Tag open state
  //------------------------------------------------------------------
  _stateTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this._createStartTagToken();
      this.state = State.TAG_NAME;
      this._stateTagName(cp);
    } else
      switch (cp) {
        case CODE_POINTS.EXCLAMATION_MARK: {
          this.state = State.MARKUP_DECLARATION_OPEN;
          break;
        }
        case CODE_POINTS.SOLIDUS: {
          this.state = State.END_TAG_OPEN;
          break;
        }
        case CODE_POINTS.QUESTION_MARK: {
          this._err(ERR.unexpectedQuestionMarkInsteadOfTagName);
          this._createCommentToken(1);
          this.state = State.BOGUS_COMMENT;
          this._stateBogusComment(cp);
          break;
        }
        case CODE_POINTS.EOF: {
          this._err(ERR.eofBeforeTagName);
          this._emitChars("<");
          this._emitEOFToken();
          break;
        }
        default: {
          this._err(ERR.invalidFirstCharacterOfTagName);
          this._emitChars("<");
          this.state = State.DATA;
          this._stateData(cp);
        }
      }
  }
  // End tag open state
  //------------------------------------------------------------------
  _stateEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this._createEndTagToken();
      this.state = State.TAG_NAME;
      this._stateTagName(cp);
    } else
      switch (cp) {
        case CODE_POINTS.GREATER_THAN_SIGN: {
          this._err(ERR.missingEndTagName);
          this.state = State.DATA;
          break;
        }
        case CODE_POINTS.EOF: {
          this._err(ERR.eofBeforeTagName);
          this._emitChars("</");
          this._emitEOFToken();
          break;
        }
        default: {
          this._err(ERR.invalidFirstCharacterOfTagName);
          this._createCommentToken(2);
          this.state = State.BOGUS_COMMENT;
          this._stateBogusComment(cp);
        }
      }
  }
  // Tag name state
  //------------------------------------------------------------------
  _stateTagName(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State.BEFORE_ATTRIBUTE_NAME;
        break;
      }
      case CODE_POINTS.SOLIDUS: {
        this.state = State.SELF_CLOSING_START_TAG;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.tagName += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        token.tagName += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
      }
    }
  }
  // RCDATA less-than sign state
  //------------------------------------------------------------------
  _stateRcdataLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State.RCDATA_END_TAG_OPEN;
    } else {
      this._emitChars("<");
      this.state = State.RCDATA;
      this._stateRcdata(cp);
    }
  }
  // RCDATA end tag open state
  //------------------------------------------------------------------
  _stateRcdataEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State.RCDATA_END_TAG_NAME;
      this._stateRcdataEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State.RCDATA;
      this._stateRcdata(cp);
    }
  }
  handleSpecialEndTag(_cp) {
    if (!this.preprocessor.startsWith(this.lastStartTagName, false)) {
      return !this._ensureHibernation();
    }
    this._createEndTagToken();
    const token = this.currentToken;
    token.tagName = this.lastStartTagName;
    const cp = this.preprocessor.peek(this.lastStartTagName.length);
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this._advanceBy(this.lastStartTagName.length);
        this.state = State.BEFORE_ATTRIBUTE_NAME;
        return false;
      }
      case CODE_POINTS.SOLIDUS: {
        this._advanceBy(this.lastStartTagName.length);
        this.state = State.SELF_CLOSING_START_TAG;
        return false;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._advanceBy(this.lastStartTagName.length);
        this.emitCurrentTagToken();
        this.state = State.DATA;
        return false;
      }
      default: {
        return !this._ensureHibernation();
      }
    }
  }
  // RCDATA end tag name state
  //------------------------------------------------------------------
  _stateRcdataEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State.RCDATA;
      this._stateRcdata(cp);
    }
  }
  // RAWTEXT less-than sign state
  //------------------------------------------------------------------
  _stateRawtextLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State.RAWTEXT_END_TAG_OPEN;
    } else {
      this._emitChars("<");
      this.state = State.RAWTEXT;
      this._stateRawtext(cp);
    }
  }
  // RAWTEXT end tag open state
  //------------------------------------------------------------------
  _stateRawtextEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State.RAWTEXT_END_TAG_NAME;
      this._stateRawtextEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State.RAWTEXT;
      this._stateRawtext(cp);
    }
  }
  // RAWTEXT end tag name state
  //------------------------------------------------------------------
  _stateRawtextEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State.RAWTEXT;
      this._stateRawtext(cp);
    }
  }
  // Script data less-than sign state
  //------------------------------------------------------------------
  _stateScriptDataLessThanSign(cp) {
    switch (cp) {
      case CODE_POINTS.SOLIDUS: {
        this.state = State.SCRIPT_DATA_END_TAG_OPEN;
        break;
      }
      case CODE_POINTS.EXCLAMATION_MARK: {
        this.state = State.SCRIPT_DATA_ESCAPE_START;
        this._emitChars("<!");
        break;
      }
      default: {
        this._emitChars("<");
        this.state = State.SCRIPT_DATA;
        this._stateScriptData(cp);
      }
    }
  }
  // Script data end tag open state
  //------------------------------------------------------------------
  _stateScriptDataEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State.SCRIPT_DATA_END_TAG_NAME;
      this._stateScriptDataEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data end tag name state
  //------------------------------------------------------------------
  _stateScriptDataEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data escape start state
  //------------------------------------------------------------------
  _stateScriptDataEscapeStart(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State.SCRIPT_DATA_ESCAPE_START_DASH;
      this._emitChars("-");
    } else {
      this.state = State.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data escape start dash state
  //------------------------------------------------------------------
  _stateScriptDataEscapeStartDash(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State.SCRIPT_DATA_ESCAPED_DASH_DASH;
      this._emitChars("-");
    } else {
      this.state = State.SCRIPT_DATA;
      this._stateScriptData(cp);
    }
  }
  // Script data escaped state
  //------------------------------------------------------------------
  _stateScriptDataEscaped(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.SCRIPT_DATA_ESCAPED_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data escaped dash state
  //------------------------------------------------------------------
  _stateScriptDataEscapedDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.SCRIPT_DATA_ESCAPED_DASH_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State.SCRIPT_DATA_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State.SCRIPT_DATA_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data escaped dash dash state
  //------------------------------------------------------------------
  _stateScriptDataEscapedDashDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_ESCAPED_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.SCRIPT_DATA;
        this._emitChars(">");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State.SCRIPT_DATA_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State.SCRIPT_DATA_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data escaped less-than sign state
  //------------------------------------------------------------------
  _stateScriptDataEscapedLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State.SCRIPT_DATA_ESCAPED_END_TAG_OPEN;
    } else if (isAsciiLetter(cp)) {
      this._emitChars("<");
      this.state = State.SCRIPT_DATA_DOUBLE_ESCAPE_START;
      this._stateScriptDataDoubleEscapeStart(cp);
    } else {
      this._emitChars("<");
      this.state = State.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data escaped end tag open state
  //------------------------------------------------------------------
  _stateScriptDataEscapedEndTagOpen(cp) {
    if (isAsciiLetter(cp)) {
      this.state = State.SCRIPT_DATA_ESCAPED_END_TAG_NAME;
      this._stateScriptDataEscapedEndTagName(cp);
    } else {
      this._emitChars("</");
      this.state = State.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data escaped end tag name state
  //------------------------------------------------------------------
  _stateScriptDataEscapedEndTagName(cp) {
    if (this.handleSpecialEndTag(cp)) {
      this._emitChars("</");
      this.state = State.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data double escape start state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapeStart(cp) {
    if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
      this._emitCodePoint(cp);
      for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) {
        this._emitCodePoint(this._consume());
      }
      this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
    } else if (!this._ensureHibernation()) {
      this.state = State.SCRIPT_DATA_ESCAPED;
      this._stateScriptDataEscaped(cp);
    }
  }
  // Script data double escaped state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscaped(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
        this._emitChars("<");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data double escaped dash state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapedDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_DASH_DASH;
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
        this._emitChars("<");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data double escaped dash dash state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapedDashDash(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this._emitChars("-");
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED_LESS_THAN_SIGN;
        this._emitChars("<");
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.SCRIPT_DATA;
        this._emitChars(">");
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitChars(REPLACEMENT_CHARACTER);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInScriptHtmlCommentLikeText);
        this._emitEOFToken();
        break;
      }
      default: {
        this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
        this._emitCodePoint(cp);
      }
    }
  }
  // Script data double escaped less-than sign state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapedLessThanSign(cp) {
    if (cp === CODE_POINTS.SOLIDUS) {
      this.state = State.SCRIPT_DATA_DOUBLE_ESCAPE_END;
      this._emitChars("/");
    } else {
      this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
      this._stateScriptDataDoubleEscaped(cp);
    }
  }
  // Script data double escape end state
  //------------------------------------------------------------------
  _stateScriptDataDoubleEscapeEnd(cp) {
    if (this.preprocessor.startsWith(SEQUENCES.SCRIPT, false) && isScriptDataDoubleEscapeSequenceEnd(this.preprocessor.peek(SEQUENCES.SCRIPT.length))) {
      this._emitCodePoint(cp);
      for (let i = 0; i < SEQUENCES.SCRIPT.length; i++) {
        this._emitCodePoint(this._consume());
      }
      this.state = State.SCRIPT_DATA_ESCAPED;
    } else if (!this._ensureHibernation()) {
      this.state = State.SCRIPT_DATA_DOUBLE_ESCAPED;
      this._stateScriptDataDoubleEscaped(cp);
    }
  }
  // Before attribute name state
  //------------------------------------------------------------------
  _stateBeforeAttributeName(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.SOLIDUS:
      case CODE_POINTS.GREATER_THAN_SIGN:
      case CODE_POINTS.EOF: {
        this.state = State.AFTER_ATTRIBUTE_NAME;
        this._stateAfterAttributeName(cp);
        break;
      }
      case CODE_POINTS.EQUALS_SIGN: {
        this._err(ERR.unexpectedEqualsSignBeforeAttributeName);
        this._createAttr("=");
        this.state = State.ATTRIBUTE_NAME;
        break;
      }
      default: {
        this._createAttr("");
        this.state = State.ATTRIBUTE_NAME;
        this._stateAttributeName(cp);
      }
    }
  }
  // Attribute name state
  //------------------------------------------------------------------
  _stateAttributeName(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED:
      case CODE_POINTS.SOLIDUS:
      case CODE_POINTS.GREATER_THAN_SIGN:
      case CODE_POINTS.EOF: {
        this._leaveAttrName();
        this.state = State.AFTER_ATTRIBUTE_NAME;
        this._stateAfterAttributeName(cp);
        break;
      }
      case CODE_POINTS.EQUALS_SIGN: {
        this._leaveAttrName();
        this.state = State.BEFORE_ATTRIBUTE_VALUE;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK:
      case CODE_POINTS.APOSTROPHE:
      case CODE_POINTS.LESS_THAN_SIGN: {
        this._err(ERR.unexpectedCharacterInAttributeName);
        this.currentAttr.name += String.fromCodePoint(cp);
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.name += REPLACEMENT_CHARACTER;
        break;
      }
      default: {
        this.currentAttr.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
      }
    }
  }
  // After attribute name state
  //------------------------------------------------------------------
  _stateAfterAttributeName(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.SOLIDUS: {
        this.state = State.SELF_CLOSING_START_TAG;
        break;
      }
      case CODE_POINTS.EQUALS_SIGN: {
        this.state = State.BEFORE_ATTRIBUTE_VALUE;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this._createAttr("");
        this.state = State.ATTRIBUTE_NAME;
        this._stateAttributeName(cp);
      }
    }
  }
  // Before attribute value state
  //------------------------------------------------------------------
  _stateBeforeAttributeValue(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State.ATTRIBUTE_VALUE_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this.state = State.ATTRIBUTE_VALUE_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingAttributeValue);
        this.state = State.DATA;
        this.emitCurrentTagToken();
        break;
      }
      default: {
        this.state = State.ATTRIBUTE_VALUE_UNQUOTED;
        this._stateAttributeValueUnquoted(cp);
      }
    }
  }
  // Attribute value (double-quoted) state
  //------------------------------------------------------------------
  _stateAttributeValueDoubleQuoted(cp) {
    switch (cp) {
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State.AFTER_ATTRIBUTE_VALUE_QUOTED;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.value += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this.currentAttr.value += String.fromCodePoint(cp);
      }
    }
  }
  // Attribute value (single-quoted) state
  //------------------------------------------------------------------
  _stateAttributeValueSingleQuoted(cp) {
    switch (cp) {
      case CODE_POINTS.APOSTROPHE: {
        this.state = State.AFTER_ATTRIBUTE_VALUE_QUOTED;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.value += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this.currentAttr.value += String.fromCodePoint(cp);
      }
    }
  }
  // Attribute value (unquoted) state
  //------------------------------------------------------------------
  _stateAttributeValueUnquoted(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this._leaveAttrValue();
        this.state = State.BEFORE_ATTRIBUTE_NAME;
        break;
      }
      case CODE_POINTS.AMPERSAND: {
        this._startCharacterReference();
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._leaveAttrValue();
        this.state = State.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        this.currentAttr.value += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK:
      case CODE_POINTS.APOSTROPHE:
      case CODE_POINTS.LESS_THAN_SIGN:
      case CODE_POINTS.EQUALS_SIGN:
      case CODE_POINTS.GRAVE_ACCENT: {
        this._err(ERR.unexpectedCharacterInUnquotedAttributeValue);
        this.currentAttr.value += String.fromCodePoint(cp);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this.currentAttr.value += String.fromCodePoint(cp);
      }
    }
  }
  // After attribute value (quoted) state
  //------------------------------------------------------------------
  _stateAfterAttributeValueQuoted(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this._leaveAttrValue();
        this.state = State.BEFORE_ATTRIBUTE_NAME;
        break;
      }
      case CODE_POINTS.SOLIDUS: {
        this._leaveAttrValue();
        this.state = State.SELF_CLOSING_START_TAG;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._leaveAttrValue();
        this.state = State.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingWhitespaceBetweenAttributes);
        this.state = State.BEFORE_ATTRIBUTE_NAME;
        this._stateBeforeAttributeName(cp);
      }
    }
  }
  // Self-closing start tag state
  //------------------------------------------------------------------
  _stateSelfClosingStartTag(cp) {
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        const token = this.currentToken;
        token.selfClosing = true;
        this.state = State.DATA;
        this.emitCurrentTagToken();
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInTag);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.unexpectedSolidusInTag);
        this.state = State.BEFORE_ATTRIBUTE_NAME;
        this._stateBeforeAttributeName(cp);
      }
    }
  }
  // Bogus comment state
  //------------------------------------------------------------------
  _stateBogusComment(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.data += REPLACEMENT_CHARACTER;
        break;
      }
      default: {
        token.data += String.fromCodePoint(cp);
      }
    }
  }
  // Markup declaration open state
  //------------------------------------------------------------------
  _stateMarkupDeclarationOpen(cp) {
    if (this._consumeSequenceIfMatch(SEQUENCES.DASH_DASH, true)) {
      this._createCommentToken(SEQUENCES.DASH_DASH.length + 1);
      this.state = State.COMMENT_START;
    } else if (this._consumeSequenceIfMatch(SEQUENCES.DOCTYPE, false)) {
      this.currentLocation = this.getCurrentLocation(SEQUENCES.DOCTYPE.length + 1);
      this.state = State.DOCTYPE;
    } else if (this._consumeSequenceIfMatch(SEQUENCES.CDATA_START, true)) {
      if (this.inForeignNode) {
        this.state = State.CDATA_SECTION;
      } else {
        this._err(ERR.cdataInHtmlContent);
        this._createCommentToken(SEQUENCES.CDATA_START.length + 1);
        this.currentToken.data = "[CDATA[";
        this.state = State.BOGUS_COMMENT;
      }
    } else if (!this._ensureHibernation()) {
      this._err(ERR.incorrectlyOpenedComment);
      this._createCommentToken(2);
      this.state = State.BOGUS_COMMENT;
      this._stateBogusComment(cp);
    }
  }
  // Comment start state
  //------------------------------------------------------------------
  _stateCommentStart(cp) {
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.COMMENT_START_DASH;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptClosingOfEmptyComment);
        this.state = State.DATA;
        const token = this.currentToken;
        this.emitCurrentComment(token);
        break;
      }
      default: {
        this.state = State.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment start dash state
  //------------------------------------------------------------------
  _stateCommentStartDash(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.COMMENT_END;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptClosingOfEmptyComment);
        this.state = State.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "-";
        this.state = State.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment state
  //------------------------------------------------------------------
  _stateComment(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.COMMENT_END_DASH;
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        token.data += "<";
        this.state = State.COMMENT_LESS_THAN_SIGN;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.data += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += String.fromCodePoint(cp);
      }
    }
  }
  // Comment less-than sign state
  //------------------------------------------------------------------
  _stateCommentLessThanSign(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.EXCLAMATION_MARK: {
        token.data += "!";
        this.state = State.COMMENT_LESS_THAN_SIGN_BANG;
        break;
      }
      case CODE_POINTS.LESS_THAN_SIGN: {
        token.data += "<";
        break;
      }
      default: {
        this.state = State.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment less-than sign bang state
  //------------------------------------------------------------------
  _stateCommentLessThanSignBang(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State.COMMENT_LESS_THAN_SIGN_BANG_DASH;
    } else {
      this.state = State.COMMENT;
      this._stateComment(cp);
    }
  }
  // Comment less-than sign bang dash state
  //------------------------------------------------------------------
  _stateCommentLessThanSignBangDash(cp) {
    if (cp === CODE_POINTS.HYPHEN_MINUS) {
      this.state = State.COMMENT_LESS_THAN_SIGN_BANG_DASH_DASH;
    } else {
      this.state = State.COMMENT_END_DASH;
      this._stateCommentEndDash(cp);
    }
  }
  // Comment less-than sign bang dash dash state
  //------------------------------------------------------------------
  _stateCommentLessThanSignBangDashDash(cp) {
    if (cp !== CODE_POINTS.GREATER_THAN_SIGN && cp !== CODE_POINTS.EOF) {
      this._err(ERR.nestedComment);
    }
    this.state = State.COMMENT_END;
    this._stateCommentEnd(cp);
  }
  // Comment end dash state
  //------------------------------------------------------------------
  _stateCommentEndDash(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        this.state = State.COMMENT_END;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "-";
        this.state = State.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment end state
  //------------------------------------------------------------------
  _stateCommentEnd(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EXCLAMATION_MARK: {
        this.state = State.COMMENT_END_BANG;
        break;
      }
      case CODE_POINTS.HYPHEN_MINUS: {
        token.data += "-";
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "--";
        this.state = State.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // Comment end bang state
  //------------------------------------------------------------------
  _stateCommentEndBang(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.HYPHEN_MINUS: {
        token.data += "--!";
        this.state = State.COMMENT_END_DASH;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.incorrectlyClosedComment);
        this.state = State.DATA;
        this.emitCurrentComment(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInComment);
        this.emitCurrentComment(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.data += "--!";
        this.state = State.COMMENT;
        this._stateComment(cp);
      }
    }
  }
  // DOCTYPE state
  //------------------------------------------------------------------
  _stateDoctype(cp) {
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State.BEFORE_DOCTYPE_NAME;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.BEFORE_DOCTYPE_NAME;
        this._stateBeforeDoctypeName(cp);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        this._createDoctypeToken(null);
        const token = this.currentToken;
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingWhitespaceBeforeDoctypeName);
        this.state = State.BEFORE_DOCTYPE_NAME;
        this._stateBeforeDoctypeName(cp);
      }
    }
  }
  // Before DOCTYPE name state
  //------------------------------------------------------------------
  _stateBeforeDoctypeName(cp) {
    if (isAsciiUpper(cp)) {
      this._createDoctypeToken(String.fromCharCode(toAsciiLower(cp)));
      this.state = State.DOCTYPE_NAME;
    } else
      switch (cp) {
        case CODE_POINTS.SPACE:
        case CODE_POINTS.LINE_FEED:
        case CODE_POINTS.TABULATION:
        case CODE_POINTS.FORM_FEED: {
          break;
        }
        case CODE_POINTS.NULL: {
          this._err(ERR.unexpectedNullCharacter);
          this._createDoctypeToken(REPLACEMENT_CHARACTER);
          this.state = State.DOCTYPE_NAME;
          break;
        }
        case CODE_POINTS.GREATER_THAN_SIGN: {
          this._err(ERR.missingDoctypeName);
          this._createDoctypeToken(null);
          const token = this.currentToken;
          token.forceQuirks = true;
          this.emitCurrentDoctype(token);
          this.state = State.DATA;
          break;
        }
        case CODE_POINTS.EOF: {
          this._err(ERR.eofInDoctype);
          this._createDoctypeToken(null);
          const token = this.currentToken;
          token.forceQuirks = true;
          this.emitCurrentDoctype(token);
          this._emitEOFToken();
          break;
        }
        default: {
          this._createDoctypeToken(String.fromCodePoint(cp));
          this.state = State.DOCTYPE_NAME;
        }
      }
  }
  // DOCTYPE name state
  //------------------------------------------------------------------
  _stateDoctypeName(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State.AFTER_DOCTYPE_NAME;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.name += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.name += String.fromCodePoint(isAsciiUpper(cp) ? toAsciiLower(cp) : cp);
      }
    }
  }
  // After DOCTYPE name state
  //------------------------------------------------------------------
  _stateAfterDoctypeName(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        if (this._consumeSequenceIfMatch(SEQUENCES.PUBLIC, false)) {
          this.state = State.AFTER_DOCTYPE_PUBLIC_KEYWORD;
        } else if (this._consumeSequenceIfMatch(SEQUENCES.SYSTEM, false)) {
          this.state = State.AFTER_DOCTYPE_SYSTEM_KEYWORD;
        } else if (!this._ensureHibernation()) {
          this._err(ERR.invalidCharacterSequenceAfterDoctypeName);
          token.forceQuirks = true;
          this.state = State.BOGUS_DOCTYPE;
          this._stateBogusDoctype(cp);
        }
      }
    }
  }
  // After DOCTYPE public keyword state
  //------------------------------------------------------------------
  _stateAfterDoctypePublicKeyword(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State.BEFORE_DOCTYPE_PUBLIC_IDENTIFIER;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
        token.publicId = "";
        this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this._err(ERR.missingWhitespaceAfterDoctypePublicKeyword);
        token.publicId = "";
        this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Before DOCTYPE public identifier state
  //------------------------------------------------------------------
  _stateBeforeDoctypePublicIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        token.publicId = "";
        this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        token.publicId = "";
        this.state = State.DOCTYPE_PUBLIC_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // DOCTYPE public identifier (double-quoted) state
  //------------------------------------------------------------------
  _stateDoctypePublicIdentifierDoubleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.publicId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.publicId += String.fromCodePoint(cp);
      }
    }
  }
  // DOCTYPE public identifier (single-quoted) state
  //------------------------------------------------------------------
  _stateDoctypePublicIdentifierSingleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.APOSTROPHE: {
        this.state = State.AFTER_DOCTYPE_PUBLIC_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.publicId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypePublicIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.publicId += String.fromCodePoint(cp);
      }
    }
  }
  // After DOCTYPE public identifier state
  //------------------------------------------------------------------
  _stateAfterDoctypePublicIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State.BETWEEN_DOCTYPE_PUBLIC_AND_SYSTEM_IDENTIFIERS;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this._err(ERR.missingWhitespaceBetweenDoctypePublicAndSystemIdentifiers);
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Between DOCTYPE public and system identifiers state
  //------------------------------------------------------------------
  _stateBetweenDoctypePublicAndSystemIdentifiers(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // After DOCTYPE system keyword state
  //------------------------------------------------------------------
  _stateAfterDoctypeSystemKeyword(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        this.state = State.BEFORE_DOCTYPE_SYSTEM_IDENTIFIER;
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        this._err(ERR.missingWhitespaceAfterDoctypeSystemKeyword);
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Before DOCTYPE system identifier state
  //------------------------------------------------------------------
  _stateBeforeDoctypeSystemIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.QUOTATION_MARK: {
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_DOUBLE_QUOTED;
        break;
      }
      case CODE_POINTS.APOSTROPHE: {
        token.systemId = "";
        this.state = State.DOCTYPE_SYSTEM_IDENTIFIER_SINGLE_QUOTED;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.missingDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State.DATA;
        this.emitCurrentDoctype(token);
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.missingQuoteBeforeDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // DOCTYPE system identifier (double-quoted) state
  //------------------------------------------------------------------
  _stateDoctypeSystemIdentifierDoubleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.QUOTATION_MARK: {
        this.state = State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.systemId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.systemId += String.fromCodePoint(cp);
      }
    }
  }
  // DOCTYPE system identifier (single-quoted) state
  //------------------------------------------------------------------
  _stateDoctypeSystemIdentifierSingleQuoted(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.APOSTROPHE: {
        this.state = State.AFTER_DOCTYPE_SYSTEM_IDENTIFIER;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        token.systemId += REPLACEMENT_CHARACTER;
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this._err(ERR.abruptDoctypeSystemIdentifier);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        token.systemId += String.fromCodePoint(cp);
      }
    }
  }
  // After DOCTYPE system identifier state
  //------------------------------------------------------------------
  _stateAfterDoctypeSystemIdentifier(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.SPACE:
      case CODE_POINTS.LINE_FEED:
      case CODE_POINTS.TABULATION:
      case CODE_POINTS.FORM_FEED: {
        break;
      }
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInDoctype);
        token.forceQuirks = true;
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default: {
        this._err(ERR.unexpectedCharacterAfterDoctypeSystemIdentifier);
        this.state = State.BOGUS_DOCTYPE;
        this._stateBogusDoctype(cp);
      }
    }
  }
  // Bogus DOCTYPE state
  //------------------------------------------------------------------
  _stateBogusDoctype(cp) {
    const token = this.currentToken;
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.emitCurrentDoctype(token);
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.NULL: {
        this._err(ERR.unexpectedNullCharacter);
        break;
      }
      case CODE_POINTS.EOF: {
        this.emitCurrentDoctype(token);
        this._emitEOFToken();
        break;
      }
      default:
    }
  }
  // CDATA section state
  //------------------------------------------------------------------
  _stateCdataSection(cp) {
    switch (cp) {
      case CODE_POINTS.RIGHT_SQUARE_BRACKET: {
        this.state = State.CDATA_SECTION_BRACKET;
        break;
      }
      case CODE_POINTS.EOF: {
        this._err(ERR.eofInCdata);
        this._emitEOFToken();
        break;
      }
      default: {
        this._emitCodePoint(cp);
      }
    }
  }
  // CDATA section bracket state
  //------------------------------------------------------------------
  _stateCdataSectionBracket(cp) {
    if (cp === CODE_POINTS.RIGHT_SQUARE_BRACKET) {
      this.state = State.CDATA_SECTION_END;
    } else {
      this._emitChars("]");
      this.state = State.CDATA_SECTION;
      this._stateCdataSection(cp);
    }
  }
  // CDATA section end state
  //------------------------------------------------------------------
  _stateCdataSectionEnd(cp) {
    switch (cp) {
      case CODE_POINTS.GREATER_THAN_SIGN: {
        this.state = State.DATA;
        break;
      }
      case CODE_POINTS.RIGHT_SQUARE_BRACKET: {
        this._emitChars("]");
        break;
      }
      default: {
        this._emitChars("]]");
        this.state = State.CDATA_SECTION;
        this._stateCdataSection(cp);
      }
    }
  }
  // Character reference state
  //------------------------------------------------------------------
  _stateCharacterReference() {
    let length = this.entityDecoder.write(this.preprocessor.html, this.preprocessor.pos);
    if (length < 0) {
      if (this.preprocessor.lastChunkWritten) {
        length = this.entityDecoder.end();
      } else {
        this.active = false;
        this.preprocessor.pos = this.preprocessor.html.length - 1;
        this.consumedAfterSnapshot = 0;
        this.preprocessor.endOfChunkHit = true;
        return;
      }
    }
    if (length === 0) {
      this.preprocessor.pos = this.entityStartPos;
      this._flushCodePointConsumedAsCharacterReference(CODE_POINTS.AMPERSAND);
      this.state = !this._isCharacterReferenceInAttribute() && isAsciiAlphaNumeric2(this.preprocessor.peek(1)) ? State.AMBIGUOUS_AMPERSAND : this.returnState;
    } else {
      this.state = this.returnState;
    }
  }
  // Ambiguos ampersand state
  //------------------------------------------------------------------
  _stateAmbiguousAmpersand(cp) {
    if (isAsciiAlphaNumeric2(cp)) {
      this._flushCodePointConsumedAsCharacterReference(cp);
    } else {
      if (cp === CODE_POINTS.SEMICOLON) {
        this._err(ERR.unknownNamedCharacterReference);
      }
      this.state = this.returnState;
      this._callState(cp);
    }
  }
};

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/parser/open-element-stack.js
var IMPLICIT_END_TAG_REQUIRED = /* @__PURE__ */ new Set([TAG_ID.DD, TAG_ID.DT, TAG_ID.LI, TAG_ID.OPTGROUP, TAG_ID.OPTION, TAG_ID.P, TAG_ID.RB, TAG_ID.RP, TAG_ID.RT, TAG_ID.RTC]);
var IMPLICIT_END_TAG_REQUIRED_THOROUGHLY = /* @__PURE__ */ new Set([
  ...IMPLICIT_END_TAG_REQUIRED,
  TAG_ID.CAPTION,
  TAG_ID.COLGROUP,
  TAG_ID.TBODY,
  TAG_ID.TD,
  TAG_ID.TFOOT,
  TAG_ID.TH,
  TAG_ID.THEAD,
  TAG_ID.TR
]);
var SCOPING_ELEMENTS_HTML = /* @__PURE__ */ new Set([
  TAG_ID.APPLET,
  TAG_ID.CAPTION,
  TAG_ID.HTML,
  TAG_ID.MARQUEE,
  TAG_ID.OBJECT,
  TAG_ID.TABLE,
  TAG_ID.TD,
  TAG_ID.TEMPLATE,
  TAG_ID.TH
]);
var SCOPING_ELEMENTS_HTML_LIST = /* @__PURE__ */ new Set([...SCOPING_ELEMENTS_HTML, TAG_ID.OL, TAG_ID.UL]);
var SCOPING_ELEMENTS_HTML_BUTTON = /* @__PURE__ */ new Set([...SCOPING_ELEMENTS_HTML, TAG_ID.BUTTON]);
var SCOPING_ELEMENTS_MATHML = /* @__PURE__ */ new Set([TAG_ID.ANNOTATION_XML, TAG_ID.MI, TAG_ID.MN, TAG_ID.MO, TAG_ID.MS, TAG_ID.MTEXT]);
var SCOPING_ELEMENTS_SVG = /* @__PURE__ */ new Set([TAG_ID.DESC, TAG_ID.FOREIGN_OBJECT, TAG_ID.TITLE]);
var TABLE_ROW_CONTEXT = /* @__PURE__ */ new Set([TAG_ID.TR, TAG_ID.TEMPLATE, TAG_ID.HTML]);
var TABLE_BODY_CONTEXT = /* @__PURE__ */ new Set([TAG_ID.TBODY, TAG_ID.TFOOT, TAG_ID.THEAD, TAG_ID.TEMPLATE, TAG_ID.HTML]);
var TABLE_CONTEXT = /* @__PURE__ */ new Set([TAG_ID.TABLE, TAG_ID.TEMPLATE, TAG_ID.HTML]);
var TABLE_CELLS = /* @__PURE__ */ new Set([TAG_ID.TD, TAG_ID.TH]);
var OpenElementStack = class {
  get currentTmplContentOrNode() {
    return this._isInTemplate() ? this.treeAdapter.getTemplateContent(this.current) : this.current;
  }
  constructor(document2, treeAdapter, handler) {
    this.treeAdapter = treeAdapter;
    this.handler = handler;
    this.items = [];
    this.tagIDs = [];
    this.stackTop = -1;
    this.tmplCount = 0;
    this.currentTagId = TAG_ID.UNKNOWN;
    this.current = document2;
  }
  //Index of element
  _indexOf(element) {
    return this.items.lastIndexOf(element, this.stackTop);
  }
  //Update current element
  _isInTemplate() {
    return this.currentTagId === TAG_ID.TEMPLATE && this.treeAdapter.getNamespaceURI(this.current) === NS.HTML;
  }
  _updateCurrentElement() {
    this.current = this.items[this.stackTop];
    this.currentTagId = this.tagIDs[this.stackTop];
  }
  //Mutations
  push(element, tagID) {
    this.stackTop++;
    this.items[this.stackTop] = element;
    this.current = element;
    this.tagIDs[this.stackTop] = tagID;
    this.currentTagId = tagID;
    if (this._isInTemplate()) {
      this.tmplCount++;
    }
    this.handler.onItemPush(element, tagID, true);
  }
  pop() {
    const popped = this.current;
    if (this.tmplCount > 0 && this._isInTemplate()) {
      this.tmplCount--;
    }
    this.stackTop--;
    this._updateCurrentElement();
    this.handler.onItemPop(popped, true);
  }
  replace(oldElement, newElement) {
    const idx = this._indexOf(oldElement);
    this.items[idx] = newElement;
    if (idx === this.stackTop) {
      this.current = newElement;
    }
  }
  insertAfter(referenceElement, newElement, newElementID) {
    const insertionIdx = this._indexOf(referenceElement) + 1;
    this.items.splice(insertionIdx, 0, newElement);
    this.tagIDs.splice(insertionIdx, 0, newElementID);
    this.stackTop++;
    if (insertionIdx === this.stackTop) {
      this._updateCurrentElement();
    }
    this.handler.onItemPush(this.current, this.currentTagId, insertionIdx === this.stackTop);
  }
  popUntilTagNamePopped(tagName) {
    let targetIdx = this.stackTop + 1;
    do {
      targetIdx = this.tagIDs.lastIndexOf(tagName, targetIdx - 1);
    } while (targetIdx > 0 && this.treeAdapter.getNamespaceURI(this.items[targetIdx]) !== NS.HTML);
    this.shortenToLength(targetIdx < 0 ? 0 : targetIdx);
  }
  shortenToLength(idx) {
    while (this.stackTop >= idx) {
      const popped = this.current;
      if (this.tmplCount > 0 && this._isInTemplate()) {
        this.tmplCount -= 1;
      }
      this.stackTop--;
      this._updateCurrentElement();
      this.handler.onItemPop(popped, this.stackTop < idx);
    }
  }
  popUntilElementPopped(element) {
    const idx = this._indexOf(element);
    this.shortenToLength(idx < 0 ? 0 : idx);
  }
  popUntilPopped(tagNames, targetNS) {
    const idx = this._indexOfTagNames(tagNames, targetNS);
    this.shortenToLength(idx < 0 ? 0 : idx);
  }
  popUntilNumberedHeaderPopped() {
    this.popUntilPopped(NUMBERED_HEADERS, NS.HTML);
  }
  popUntilTableCellPopped() {
    this.popUntilPopped(TABLE_CELLS, NS.HTML);
  }
  popAllUpToHtmlElement() {
    this.tmplCount = 0;
    this.shortenToLength(1);
  }
  _indexOfTagNames(tagNames, namespace) {
    for (let i = this.stackTop; i >= 0; i--) {
      if (tagNames.has(this.tagIDs[i]) && this.treeAdapter.getNamespaceURI(this.items[i]) === namespace) {
        return i;
      }
    }
    return -1;
  }
  clearBackTo(tagNames, targetNS) {
    const idx = this._indexOfTagNames(tagNames, targetNS);
    this.shortenToLength(idx + 1);
  }
  clearBackToTableContext() {
    this.clearBackTo(TABLE_CONTEXT, NS.HTML);
  }
  clearBackToTableBodyContext() {
    this.clearBackTo(TABLE_BODY_CONTEXT, NS.HTML);
  }
  clearBackToTableRowContext() {
    this.clearBackTo(TABLE_ROW_CONTEXT, NS.HTML);
  }
  remove(element) {
    const idx = this._indexOf(element);
    if (idx >= 0) {
      if (idx === this.stackTop) {
        this.pop();
      } else {
        this.items.splice(idx, 1);
        this.tagIDs.splice(idx, 1);
        this.stackTop--;
        this._updateCurrentElement();
        this.handler.onItemPop(element, false);
      }
    }
  }
  //Search
  tryPeekProperlyNestedBodyElement() {
    return this.stackTop >= 1 && this.tagIDs[1] === TAG_ID.BODY ? this.items[1] : null;
  }
  contains(element) {
    return this._indexOf(element) > -1;
  }
  getCommonAncestor(element) {
    const elementIdx = this._indexOf(element) - 1;
    return elementIdx >= 0 ? this.items[elementIdx] : null;
  }
  isRootHtmlElementCurrent() {
    return this.stackTop === 0 && this.tagIDs[0] === TAG_ID.HTML;
  }
  //Element in scope
  hasInDynamicScope(tagName, htmlScope) {
    for (let i = this.stackTop; i >= 0; i--) {
      const tn = this.tagIDs[i];
      switch (this.treeAdapter.getNamespaceURI(this.items[i])) {
        case NS.HTML: {
          if (tn === tagName)
            return true;
          if (htmlScope.has(tn))
            return false;
          break;
        }
        case NS.SVG: {
          if (SCOPING_ELEMENTS_SVG.has(tn))
            return false;
          break;
        }
        case NS.MATHML: {
          if (SCOPING_ELEMENTS_MATHML.has(tn))
            return false;
          break;
        }
      }
    }
    return true;
  }
  hasInScope(tagName) {
    return this.hasInDynamicScope(tagName, SCOPING_ELEMENTS_HTML);
  }
  hasInListItemScope(tagName) {
    return this.hasInDynamicScope(tagName, SCOPING_ELEMENTS_HTML_LIST);
  }
  hasInButtonScope(tagName) {
    return this.hasInDynamicScope(tagName, SCOPING_ELEMENTS_HTML_BUTTON);
  }
  hasNumberedHeaderInScope() {
    for (let i = this.stackTop; i >= 0; i--) {
      const tn = this.tagIDs[i];
      switch (this.treeAdapter.getNamespaceURI(this.items[i])) {
        case NS.HTML: {
          if (NUMBERED_HEADERS.has(tn))
            return true;
          if (SCOPING_ELEMENTS_HTML.has(tn))
            return false;
          break;
        }
        case NS.SVG: {
          if (SCOPING_ELEMENTS_SVG.has(tn))
            return false;
          break;
        }
        case NS.MATHML: {
          if (SCOPING_ELEMENTS_MATHML.has(tn))
            return false;
          break;
        }
      }
    }
    return true;
  }
  hasInTableScope(tagName) {
    for (let i = this.stackTop; i >= 0; i--) {
      if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) {
        continue;
      }
      switch (this.tagIDs[i]) {
        case tagName: {
          return true;
        }
        case TAG_ID.TABLE:
        case TAG_ID.HTML: {
          return false;
        }
      }
    }
    return true;
  }
  hasTableBodyContextInTableScope() {
    for (let i = this.stackTop; i >= 0; i--) {
      if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) {
        continue;
      }
      switch (this.tagIDs[i]) {
        case TAG_ID.TBODY:
        case TAG_ID.THEAD:
        case TAG_ID.TFOOT: {
          return true;
        }
        case TAG_ID.TABLE:
        case TAG_ID.HTML: {
          return false;
        }
      }
    }
    return true;
  }
  hasInSelectScope(tagName) {
    for (let i = this.stackTop; i >= 0; i--) {
      if (this.treeAdapter.getNamespaceURI(this.items[i]) !== NS.HTML) {
        continue;
      }
      switch (this.tagIDs[i]) {
        case tagName: {
          return true;
        }
        case TAG_ID.OPTION:
        case TAG_ID.OPTGROUP: {
          break;
        }
        default: {
          return false;
        }
      }
    }
    return true;
  }
  //Implied end tags
  generateImpliedEndTags() {
    while (IMPLICIT_END_TAG_REQUIRED.has(this.currentTagId)) {
      this.pop();
    }
  }
  generateImpliedEndTagsThoroughly() {
    while (IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId)) {
      this.pop();
    }
  }
  generateImpliedEndTagsWithExclusion(exclusionId) {
    while (this.currentTagId !== exclusionId && IMPLICIT_END_TAG_REQUIRED_THOROUGHLY.has(this.currentTagId)) {
      this.pop();
    }
  }
};

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/parser/formatting-element-list.js
var NOAH_ARK_CAPACITY = 3;
var EntryType;
(function(EntryType2) {
  EntryType2[EntryType2["Marker"] = 0] = "Marker";
  EntryType2[EntryType2["Element"] = 1] = "Element";
})(EntryType || (EntryType = {}));
var MARKER = { type: EntryType.Marker };
var FormattingElementList = class {
  constructor(treeAdapter) {
    this.treeAdapter = treeAdapter;
    this.entries = [];
    this.bookmark = null;
  }
  //Noah Ark's condition
  //OPTIMIZATION: at first we try to find possible candidates for exclusion using
  //lightweight heuristics without thorough attributes check.
  _getNoahArkConditionCandidates(newElement, neAttrs) {
    const candidates = [];
    const neAttrsLength = neAttrs.length;
    const neTagName = this.treeAdapter.getTagName(newElement);
    const neNamespaceURI = this.treeAdapter.getNamespaceURI(newElement);
    for (let i = 0; i < this.entries.length; i++) {
      const entry = this.entries[i];
      if (entry.type === EntryType.Marker) {
        break;
      }
      const { element } = entry;
      if (this.treeAdapter.getTagName(element) === neTagName && this.treeAdapter.getNamespaceURI(element) === neNamespaceURI) {
        const elementAttrs = this.treeAdapter.getAttrList(element);
        if (elementAttrs.length === neAttrsLength) {
          candidates.push({ idx: i, attrs: elementAttrs });
        }
      }
    }
    return candidates;
  }
  _ensureNoahArkCondition(newElement) {
    if (this.entries.length < NOAH_ARK_CAPACITY)
      return;
    const neAttrs = this.treeAdapter.getAttrList(newElement);
    const candidates = this._getNoahArkConditionCandidates(newElement, neAttrs);
    if (candidates.length < NOAH_ARK_CAPACITY)
      return;
    const neAttrsMap = new Map(neAttrs.map((neAttr) => [neAttr.name, neAttr.value]));
    let validCandidates = 0;
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      if (candidate.attrs.every((cAttr) => neAttrsMap.get(cAttr.name) === cAttr.value)) {
        validCandidates += 1;
        if (validCandidates >= NOAH_ARK_CAPACITY) {
          this.entries.splice(candidate.idx, 1);
        }
      }
    }
  }
  //Mutations
  insertMarker() {
    this.entries.unshift(MARKER);
  }
  pushElement(element, token) {
    this._ensureNoahArkCondition(element);
    this.entries.unshift({
      type: EntryType.Element,
      element,
      token
    });
  }
  insertElementAfterBookmark(element, token) {
    const bookmarkIdx = this.entries.indexOf(this.bookmark);
    this.entries.splice(bookmarkIdx, 0, {
      type: EntryType.Element,
      element,
      token
    });
  }
  removeEntry(entry) {
    const entryIndex = this.entries.indexOf(entry);
    if (entryIndex >= 0) {
      this.entries.splice(entryIndex, 1);
    }
  }
  /**
   * Clears the list of formatting elements up to the last marker.
   *
   * @see https://html.spec.whatwg.org/multipage/parsing.html#clear-the-list-of-active-formatting-elements-up-to-the-last-marker
   */
  clearToLastMarker() {
    const markerIdx = this.entries.indexOf(MARKER);
    if (markerIdx >= 0) {
      this.entries.splice(0, markerIdx + 1);
    } else {
      this.entries.length = 0;
    }
  }
  //Search
  getElementEntryInScopeWithTagName(tagName) {
    const entry = this.entries.find((entry2) => entry2.type === EntryType.Marker || this.treeAdapter.getTagName(entry2.element) === tagName);
    return entry && entry.type === EntryType.Element ? entry : null;
  }
  getElementEntry(element) {
    return this.entries.find((entry) => entry.type === EntryType.Element && entry.element === element);
  }
};

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/tree-adapters/default.js
var defaultTreeAdapter = {
  //Node construction
  createDocument() {
    return {
      nodeName: "#document",
      mode: DOCUMENT_MODE.NO_QUIRKS,
      childNodes: []
    };
  },
  createDocumentFragment() {
    return {
      nodeName: "#document-fragment",
      childNodes: []
    };
  },
  createElement(tagName, namespaceURI, attrs) {
    return {
      nodeName: tagName,
      tagName,
      attrs,
      namespaceURI,
      childNodes: [],
      parentNode: null
    };
  },
  createCommentNode(data2) {
    return {
      nodeName: "#comment",
      data: data2,
      parentNode: null
    };
  },
  createTextNode(value) {
    return {
      nodeName: "#text",
      value,
      parentNode: null
    };
  },
  //Tree mutation
  appendChild(parentNode, newNode) {
    parentNode.childNodes.push(newNode);
    newNode.parentNode = parentNode;
  },
  insertBefore(parentNode, newNode, referenceNode) {
    const insertionIdx = parentNode.childNodes.indexOf(referenceNode);
    parentNode.childNodes.splice(insertionIdx, 0, newNode);
    newNode.parentNode = parentNode;
  },
  setTemplateContent(templateElement, contentElement) {
    templateElement.content = contentElement;
  },
  getTemplateContent(templateElement) {
    return templateElement.content;
  },
  setDocumentType(document2, name, publicId, systemId) {
    const doctypeNode = document2.childNodes.find((node) => node.nodeName === "#documentType");
    if (doctypeNode) {
      doctypeNode.name = name;
      doctypeNode.publicId = publicId;
      doctypeNode.systemId = systemId;
    } else {
      const node = {
        nodeName: "#documentType",
        name,
        publicId,
        systemId,
        parentNode: null
      };
      defaultTreeAdapter.appendChild(document2, node);
    }
  },
  setDocumentMode(document2, mode) {
    document2.mode = mode;
  },
  getDocumentMode(document2) {
    return document2.mode;
  },
  detachNode(node) {
    if (node.parentNode) {
      const idx = node.parentNode.childNodes.indexOf(node);
      node.parentNode.childNodes.splice(idx, 1);
      node.parentNode = null;
    }
  },
  insertText(parentNode, text4) {
    if (parentNode.childNodes.length > 0) {
      const prevNode = parentNode.childNodes[parentNode.childNodes.length - 1];
      if (defaultTreeAdapter.isTextNode(prevNode)) {
        prevNode.value += text4;
        return;
      }
    }
    defaultTreeAdapter.appendChild(parentNode, defaultTreeAdapter.createTextNode(text4));
  },
  insertTextBefore(parentNode, text4, referenceNode) {
    const prevNode = parentNode.childNodes[parentNode.childNodes.indexOf(referenceNode) - 1];
    if (prevNode && defaultTreeAdapter.isTextNode(prevNode)) {
      prevNode.value += text4;
    } else {
      defaultTreeAdapter.insertBefore(parentNode, defaultTreeAdapter.createTextNode(text4), referenceNode);
    }
  },
  adoptAttributes(recipient, attrs) {
    const recipientAttrsMap = new Set(recipient.attrs.map((attr2) => attr2.name));
    for (let j = 0; j < attrs.length; j++) {
      if (!recipientAttrsMap.has(attrs[j].name)) {
        recipient.attrs.push(attrs[j]);
      }
    }
  },
  //Tree traversing
  getFirstChild(node) {
    return node.childNodes[0];
  },
  getChildNodes(node) {
    return node.childNodes;
  },
  getParentNode(node) {
    return node.parentNode;
  },
  getAttrList(element) {
    return element.attrs;
  },
  //Node data
  getTagName(element) {
    return element.tagName;
  },
  getNamespaceURI(element) {
    return element.namespaceURI;
  },
  getTextNodeContent(textNode) {
    return textNode.value;
  },
  getCommentNodeContent(commentNode) {
    return commentNode.data;
  },
  getDocumentTypeNodeName(doctypeNode) {
    return doctypeNode.name;
  },
  getDocumentTypeNodePublicId(doctypeNode) {
    return doctypeNode.publicId;
  },
  getDocumentTypeNodeSystemId(doctypeNode) {
    return doctypeNode.systemId;
  },
  //Node types
  isTextNode(node) {
    return node.nodeName === "#text";
  },
  isCommentNode(node) {
    return node.nodeName === "#comment";
  },
  isDocumentTypeNode(node) {
    return node.nodeName === "#documentType";
  },
  isElementNode(node) {
    return Object.prototype.hasOwnProperty.call(node, "tagName");
  },
  // Source code location
  setNodeSourceCodeLocation(node, location) {
    node.sourceCodeLocation = location;
  },
  getNodeSourceCodeLocation(node) {
    return node.sourceCodeLocation;
  },
  updateNodeSourceCodeLocation(node, endLocation) {
    node.sourceCodeLocation = { ...node.sourceCodeLocation, ...endLocation };
  }
};

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/common/doctype.js
var VALID_DOCTYPE_NAME = "html";
var VALID_SYSTEM_ID = "about:legacy-compat";
var QUIRKS_MODE_SYSTEM_ID = "http://www.ibm.com/data/dtd/v11/ibmxhtml1-transitional.dtd";
var QUIRKS_MODE_PUBLIC_ID_PREFIXES = [
  "+//silmaril//dtd html pro v0r11 19970101//",
  "-//as//dtd html 3.0 aswedit + extensions//",
  "-//advasoft ltd//dtd html 3.0 aswedit + extensions//",
  "-//ietf//dtd html 2.0 level 1//",
  "-//ietf//dtd html 2.0 level 2//",
  "-//ietf//dtd html 2.0 strict level 1//",
  "-//ietf//dtd html 2.0 strict level 2//",
  "-//ietf//dtd html 2.0 strict//",
  "-//ietf//dtd html 2.0//",
  "-//ietf//dtd html 2.1e//",
  "-//ietf//dtd html 3.0//",
  "-//ietf//dtd html 3.2 final//",
  "-//ietf//dtd html 3.2//",
  "-//ietf//dtd html 3//",
  "-//ietf//dtd html level 0//",
  "-//ietf//dtd html level 1//",
  "-//ietf//dtd html level 2//",
  "-//ietf//dtd html level 3//",
  "-//ietf//dtd html strict level 0//",
  "-//ietf//dtd html strict level 1//",
  "-//ietf//dtd html strict level 2//",
  "-//ietf//dtd html strict level 3//",
  "-//ietf//dtd html strict//",
  "-//ietf//dtd html//",
  "-//metrius//dtd metrius presentational//",
  "-//microsoft//dtd internet explorer 2.0 html strict//",
  "-//microsoft//dtd internet explorer 2.0 html//",
  "-//microsoft//dtd internet explorer 2.0 tables//",
  "-//microsoft//dtd internet explorer 3.0 html strict//",
  "-//microsoft//dtd internet explorer 3.0 html//",
  "-//microsoft//dtd internet explorer 3.0 tables//",
  "-//netscape comm. corp.//dtd html//",
  "-//netscape comm. corp.//dtd strict html//",
  "-//o'reilly and associates//dtd html 2.0//",
  "-//o'reilly and associates//dtd html extended 1.0//",
  "-//o'reilly and associates//dtd html extended relaxed 1.0//",
  "-//sq//dtd html 2.0 hotmetal + extensions//",
  "-//softquad software//dtd hotmetal pro 6.0::19990601::extensions to html 4.0//",
  "-//softquad//dtd hotmetal pro 4.0::19971010::extensions to html 4.0//",
  "-//spyglass//dtd html 2.0 extended//",
  "-//sun microsystems corp.//dtd hotjava html//",
  "-//sun microsystems corp.//dtd hotjava strict html//",
  "-//w3c//dtd html 3 1995-03-24//",
  "-//w3c//dtd html 3.2 draft//",
  "-//w3c//dtd html 3.2 final//",
  "-//w3c//dtd html 3.2//",
  "-//w3c//dtd html 3.2s draft//",
  "-//w3c//dtd html 4.0 frameset//",
  "-//w3c//dtd html 4.0 transitional//",
  "-//w3c//dtd html experimental 19960712//",
  "-//w3c//dtd html experimental 970421//",
  "-//w3c//dtd w3 html//",
  "-//w3o//dtd w3 html 3.0//",
  "-//webtechs//dtd mozilla html 2.0//",
  "-//webtechs//dtd mozilla html//"
];
var QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
  ...QUIRKS_MODE_PUBLIC_ID_PREFIXES,
  "-//w3c//dtd html 4.01 frameset//",
  "-//w3c//dtd html 4.01 transitional//"
];
var QUIRKS_MODE_PUBLIC_IDS = /* @__PURE__ */ new Set([
  "-//w3o//dtd w3 html strict 3.0//en//",
  "-/w3c/dtd html 4.0 transitional/en",
  "html"
]);
var LIMITED_QUIRKS_PUBLIC_ID_PREFIXES = ["-//w3c//dtd xhtml 1.0 frameset//", "-//w3c//dtd xhtml 1.0 transitional//"];
var LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES = [
  ...LIMITED_QUIRKS_PUBLIC_ID_PREFIXES,
  "-//w3c//dtd html 4.01 frameset//",
  "-//w3c//dtd html 4.01 transitional//"
];
function hasPrefix(publicId, prefixes) {
  return prefixes.some((prefix) => publicId.startsWith(prefix));
}
function isConforming(token) {
  return token.name === VALID_DOCTYPE_NAME && token.publicId === null && (token.systemId === null || token.systemId === VALID_SYSTEM_ID);
}
function getDocumentMode(token) {
  if (token.name !== VALID_DOCTYPE_NAME) {
    return DOCUMENT_MODE.QUIRKS;
  }
  const { systemId } = token;
  if (systemId && systemId.toLowerCase() === QUIRKS_MODE_SYSTEM_ID) {
    return DOCUMENT_MODE.QUIRKS;
  }
  let { publicId } = token;
  if (publicId !== null) {
    publicId = publicId.toLowerCase();
    if (QUIRKS_MODE_PUBLIC_IDS.has(publicId)) {
      return DOCUMENT_MODE.QUIRKS;
    }
    let prefixes = systemId === null ? QUIRKS_MODE_NO_SYSTEM_ID_PUBLIC_ID_PREFIXES : QUIRKS_MODE_PUBLIC_ID_PREFIXES;
    if (hasPrefix(publicId, prefixes)) {
      return DOCUMENT_MODE.QUIRKS;
    }
    prefixes = systemId === null ? LIMITED_QUIRKS_PUBLIC_ID_PREFIXES : LIMITED_QUIRKS_WITH_SYSTEM_ID_PUBLIC_ID_PREFIXES;
    if (hasPrefix(publicId, prefixes)) {
      return DOCUMENT_MODE.LIMITED_QUIRKS;
    }
  }
  return DOCUMENT_MODE.NO_QUIRKS;
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/common/foreign-content.js
var MIME_TYPES = {
  TEXT_HTML: "text/html",
  APPLICATION_XML: "application/xhtml+xml"
};
var DEFINITION_URL_ATTR = "definitionurl";
var ADJUSTED_DEFINITION_URL_ATTR = "definitionURL";
var SVG_ATTRS_ADJUSTMENT_MAP = new Map([
  "attributeName",
  "attributeType",
  "baseFrequency",
  "baseProfile",
  "calcMode",
  "clipPathUnits",
  "diffuseConstant",
  "edgeMode",
  "filterUnits",
  "glyphRef",
  "gradientTransform",
  "gradientUnits",
  "kernelMatrix",
  "kernelUnitLength",
  "keyPoints",
  "keySplines",
  "keyTimes",
  "lengthAdjust",
  "limitingConeAngle",
  "markerHeight",
  "markerUnits",
  "markerWidth",
  "maskContentUnits",
  "maskUnits",
  "numOctaves",
  "pathLength",
  "patternContentUnits",
  "patternTransform",
  "patternUnits",
  "pointsAtX",
  "pointsAtY",
  "pointsAtZ",
  "preserveAlpha",
  "preserveAspectRatio",
  "primitiveUnits",
  "refX",
  "refY",
  "repeatCount",
  "repeatDur",
  "requiredExtensions",
  "requiredFeatures",
  "specularConstant",
  "specularExponent",
  "spreadMethod",
  "startOffset",
  "stdDeviation",
  "stitchTiles",
  "surfaceScale",
  "systemLanguage",
  "tableValues",
  "targetX",
  "targetY",
  "textLength",
  "viewBox",
  "viewTarget",
  "xChannelSelector",
  "yChannelSelector",
  "zoomAndPan"
].map((attr2) => [attr2.toLowerCase(), attr2]));
var XML_ATTRS_ADJUSTMENT_MAP = /* @__PURE__ */ new Map([
  ["xlink:actuate", { prefix: "xlink", name: "actuate", namespace: NS.XLINK }],
  ["xlink:arcrole", { prefix: "xlink", name: "arcrole", namespace: NS.XLINK }],
  ["xlink:href", { prefix: "xlink", name: "href", namespace: NS.XLINK }],
  ["xlink:role", { prefix: "xlink", name: "role", namespace: NS.XLINK }],
  ["xlink:show", { prefix: "xlink", name: "show", namespace: NS.XLINK }],
  ["xlink:title", { prefix: "xlink", name: "title", namespace: NS.XLINK }],
  ["xlink:type", { prefix: "xlink", name: "type", namespace: NS.XLINK }],
  ["xml:lang", { prefix: "xml", name: "lang", namespace: NS.XML }],
  ["xml:space", { prefix: "xml", name: "space", namespace: NS.XML }],
  ["xmlns", { prefix: "", name: "xmlns", namespace: NS.XMLNS }],
  ["xmlns:xlink", { prefix: "xmlns", name: "xlink", namespace: NS.XMLNS }]
]);
var SVG_TAG_NAMES_ADJUSTMENT_MAP = new Map([
  "altGlyph",
  "altGlyphDef",
  "altGlyphItem",
  "animateColor",
  "animateMotion",
  "animateTransform",
  "clipPath",
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence",
  "foreignObject",
  "glyphRef",
  "linearGradient",
  "radialGradient",
  "textPath"
].map((tn) => [tn.toLowerCase(), tn]));
var EXITS_FOREIGN_CONTENT = /* @__PURE__ */ new Set([
  TAG_ID.B,
  TAG_ID.BIG,
  TAG_ID.BLOCKQUOTE,
  TAG_ID.BODY,
  TAG_ID.BR,
  TAG_ID.CENTER,
  TAG_ID.CODE,
  TAG_ID.DD,
  TAG_ID.DIV,
  TAG_ID.DL,
  TAG_ID.DT,
  TAG_ID.EM,
  TAG_ID.EMBED,
  TAG_ID.H1,
  TAG_ID.H2,
  TAG_ID.H3,
  TAG_ID.H4,
  TAG_ID.H5,
  TAG_ID.H6,
  TAG_ID.HEAD,
  TAG_ID.HR,
  TAG_ID.I,
  TAG_ID.IMG,
  TAG_ID.LI,
  TAG_ID.LISTING,
  TAG_ID.MENU,
  TAG_ID.META,
  TAG_ID.NOBR,
  TAG_ID.OL,
  TAG_ID.P,
  TAG_ID.PRE,
  TAG_ID.RUBY,
  TAG_ID.S,
  TAG_ID.SMALL,
  TAG_ID.SPAN,
  TAG_ID.STRONG,
  TAG_ID.STRIKE,
  TAG_ID.SUB,
  TAG_ID.SUP,
  TAG_ID.TABLE,
  TAG_ID.TT,
  TAG_ID.U,
  TAG_ID.UL,
  TAG_ID.VAR
]);
function causesExit(startTagToken) {
  const tn = startTagToken.tagID;
  const isFontWithAttrs = tn === TAG_ID.FONT && startTagToken.attrs.some(({ name }) => name === ATTRS.COLOR || name === ATTRS.SIZE || name === ATTRS.FACE);
  return isFontWithAttrs || EXITS_FOREIGN_CONTENT.has(tn);
}
function adjustTokenMathMLAttrs(token) {
  for (let i = 0; i < token.attrs.length; i++) {
    if (token.attrs[i].name === DEFINITION_URL_ATTR) {
      token.attrs[i].name = ADJUSTED_DEFINITION_URL_ATTR;
      break;
    }
  }
}
function adjustTokenSVGAttrs(token) {
  for (let i = 0; i < token.attrs.length; i++) {
    const adjustedAttrName = SVG_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
    if (adjustedAttrName != null) {
      token.attrs[i].name = adjustedAttrName;
    }
  }
}
function adjustTokenXMLAttrs(token) {
  for (let i = 0; i < token.attrs.length; i++) {
    const adjustedAttrEntry = XML_ATTRS_ADJUSTMENT_MAP.get(token.attrs[i].name);
    if (adjustedAttrEntry) {
      token.attrs[i].prefix = adjustedAttrEntry.prefix;
      token.attrs[i].name = adjustedAttrEntry.name;
      token.attrs[i].namespace = adjustedAttrEntry.namespace;
    }
  }
}
function adjustTokenSVGTagName(token) {
  const adjustedTagName = SVG_TAG_NAMES_ADJUSTMENT_MAP.get(token.tagName);
  if (adjustedTagName != null) {
    token.tagName = adjustedTagName;
    token.tagID = getTagID(token.tagName);
  }
}
function isMathMLTextIntegrationPoint(tn, ns) {
  return ns === NS.MATHML && (tn === TAG_ID.MI || tn === TAG_ID.MO || tn === TAG_ID.MN || tn === TAG_ID.MS || tn === TAG_ID.MTEXT);
}
function isHtmlIntegrationPoint(tn, ns, attrs) {
  if (ns === NS.MATHML && tn === TAG_ID.ANNOTATION_XML) {
    for (let i = 0; i < attrs.length; i++) {
      if (attrs[i].name === ATTRS.ENCODING) {
        const value = attrs[i].value.toLowerCase();
        return value === MIME_TYPES.TEXT_HTML || value === MIME_TYPES.APPLICATION_XML;
      }
    }
  }
  return ns === NS.SVG && (tn === TAG_ID.FOREIGN_OBJECT || tn === TAG_ID.DESC || tn === TAG_ID.TITLE);
}
function isIntegrationPoint(tn, ns, attrs, foreignNS) {
  return (!foreignNS || foreignNS === NS.HTML) && isHtmlIntegrationPoint(tn, ns, attrs) || (!foreignNS || foreignNS === NS.MATHML) && isMathMLTextIntegrationPoint(tn, ns);
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/parser/index.js
var HIDDEN_INPUT_TYPE = "hidden";
var AA_OUTER_LOOP_ITER = 8;
var AA_INNER_LOOP_ITER = 3;
var InsertionMode;
(function(InsertionMode2) {
  InsertionMode2[InsertionMode2["INITIAL"] = 0] = "INITIAL";
  InsertionMode2[InsertionMode2["BEFORE_HTML"] = 1] = "BEFORE_HTML";
  InsertionMode2[InsertionMode2["BEFORE_HEAD"] = 2] = "BEFORE_HEAD";
  InsertionMode2[InsertionMode2["IN_HEAD"] = 3] = "IN_HEAD";
  InsertionMode2[InsertionMode2["IN_HEAD_NO_SCRIPT"] = 4] = "IN_HEAD_NO_SCRIPT";
  InsertionMode2[InsertionMode2["AFTER_HEAD"] = 5] = "AFTER_HEAD";
  InsertionMode2[InsertionMode2["IN_BODY"] = 6] = "IN_BODY";
  InsertionMode2[InsertionMode2["TEXT"] = 7] = "TEXT";
  InsertionMode2[InsertionMode2["IN_TABLE"] = 8] = "IN_TABLE";
  InsertionMode2[InsertionMode2["IN_TABLE_TEXT"] = 9] = "IN_TABLE_TEXT";
  InsertionMode2[InsertionMode2["IN_CAPTION"] = 10] = "IN_CAPTION";
  InsertionMode2[InsertionMode2["IN_COLUMN_GROUP"] = 11] = "IN_COLUMN_GROUP";
  InsertionMode2[InsertionMode2["IN_TABLE_BODY"] = 12] = "IN_TABLE_BODY";
  InsertionMode2[InsertionMode2["IN_ROW"] = 13] = "IN_ROW";
  InsertionMode2[InsertionMode2["IN_CELL"] = 14] = "IN_CELL";
  InsertionMode2[InsertionMode2["IN_SELECT"] = 15] = "IN_SELECT";
  InsertionMode2[InsertionMode2["IN_SELECT_IN_TABLE"] = 16] = "IN_SELECT_IN_TABLE";
  InsertionMode2[InsertionMode2["IN_TEMPLATE"] = 17] = "IN_TEMPLATE";
  InsertionMode2[InsertionMode2["AFTER_BODY"] = 18] = "AFTER_BODY";
  InsertionMode2[InsertionMode2["IN_FRAMESET"] = 19] = "IN_FRAMESET";
  InsertionMode2[InsertionMode2["AFTER_FRAMESET"] = 20] = "AFTER_FRAMESET";
  InsertionMode2[InsertionMode2["AFTER_AFTER_BODY"] = 21] = "AFTER_AFTER_BODY";
  InsertionMode2[InsertionMode2["AFTER_AFTER_FRAMESET"] = 22] = "AFTER_AFTER_FRAMESET";
})(InsertionMode || (InsertionMode = {}));
var BASE_LOC = {
  startLine: -1,
  startCol: -1,
  startOffset: -1,
  endLine: -1,
  endCol: -1,
  endOffset: -1
};
var TABLE_STRUCTURE_TAGS = /* @__PURE__ */ new Set([TAG_ID.TABLE, TAG_ID.TBODY, TAG_ID.TFOOT, TAG_ID.THEAD, TAG_ID.TR]);
var defaultParserOptions = {
  scriptingEnabled: true,
  sourceCodeLocationInfo: false,
  treeAdapter: defaultTreeAdapter,
  onParseError: null
};
var Parser = class {
  constructor(options, document2, fragmentContext = null, scriptHandler = null) {
    this.fragmentContext = fragmentContext;
    this.scriptHandler = scriptHandler;
    this.currentToken = null;
    this.stopped = false;
    this.insertionMode = InsertionMode.INITIAL;
    this.originalInsertionMode = InsertionMode.INITIAL;
    this.headElement = null;
    this.formElement = null;
    this.currentNotInHTML = false;
    this.tmplInsertionModeStack = [];
    this.pendingCharacterTokens = [];
    this.hasNonWhitespacePendingCharacterToken = false;
    this.framesetOk = true;
    this.skipNextNewLine = false;
    this.fosterParentingEnabled = false;
    this.options = {
      ...defaultParserOptions,
      ...options
    };
    this.treeAdapter = this.options.treeAdapter;
    this.onParseError = this.options.onParseError;
    if (this.onParseError) {
      this.options.sourceCodeLocationInfo = true;
    }
    this.document = document2 !== null && document2 !== void 0 ? document2 : this.treeAdapter.createDocument();
    this.tokenizer = new Tokenizer(this.options, this);
    this.activeFormattingElements = new FormattingElementList(this.treeAdapter);
    this.fragmentContextID = fragmentContext ? getTagID(this.treeAdapter.getTagName(fragmentContext)) : TAG_ID.UNKNOWN;
    this._setContextModes(fragmentContext !== null && fragmentContext !== void 0 ? fragmentContext : this.document, this.fragmentContextID);
    this.openElements = new OpenElementStack(this.document, this.treeAdapter, this);
  }
  // API
  static parse(html3, options) {
    const parser = new this(options);
    parser.tokenizer.write(html3, true);
    return parser.document;
  }
  static getFragmentParser(fragmentContext, options) {
    const opts = {
      ...defaultParserOptions,
      ...options
    };
    fragmentContext !== null && fragmentContext !== void 0 ? fragmentContext : fragmentContext = opts.treeAdapter.createElement(TAG_NAMES.TEMPLATE, NS.HTML, []);
    const documentMock = opts.treeAdapter.createElement("documentmock", NS.HTML, []);
    const parser = new this(opts, documentMock, fragmentContext);
    if (parser.fragmentContextID === TAG_ID.TEMPLATE) {
      parser.tmplInsertionModeStack.unshift(InsertionMode.IN_TEMPLATE);
    }
    parser._initTokenizerForFragmentParsing();
    parser._insertFakeRootElement();
    parser._resetInsertionMode();
    parser._findFormInFragmentContext();
    return parser;
  }
  getFragment() {
    const rootElement = this.treeAdapter.getFirstChild(this.document);
    const fragment = this.treeAdapter.createDocumentFragment();
    this._adoptNodes(rootElement, fragment);
    return fragment;
  }
  //Errors
  /** @internal */
  _err(token, code, beforeToken) {
    var _a2;
    if (!this.onParseError)
      return;
    const loc = (_a2 = token.location) !== null && _a2 !== void 0 ? _a2 : BASE_LOC;
    const err = {
      code,
      startLine: loc.startLine,
      startCol: loc.startCol,
      startOffset: loc.startOffset,
      endLine: beforeToken ? loc.startLine : loc.endLine,
      endCol: beforeToken ? loc.startCol : loc.endCol,
      endOffset: beforeToken ? loc.startOffset : loc.endOffset
    };
    this.onParseError(err);
  }
  //Stack events
  /** @internal */
  onItemPush(node, tid, isTop) {
    var _a2, _b;
    (_b = (_a2 = this.treeAdapter).onItemPush) === null || _b === void 0 ? void 0 : _b.call(_a2, node);
    if (isTop && this.openElements.stackTop > 0)
      this._setContextModes(node, tid);
  }
  /** @internal */
  onItemPop(node, isTop) {
    var _a2, _b;
    if (this.options.sourceCodeLocationInfo) {
      this._setEndLocation(node, this.currentToken);
    }
    (_b = (_a2 = this.treeAdapter).onItemPop) === null || _b === void 0 ? void 0 : _b.call(_a2, node, this.openElements.current);
    if (isTop) {
      let current;
      let currentTagId;
      if (this.openElements.stackTop === 0 && this.fragmentContext) {
        current = this.fragmentContext;
        currentTagId = this.fragmentContextID;
      } else {
        ({ current, currentTagId } = this.openElements);
      }
      this._setContextModes(current, currentTagId);
    }
  }
  _setContextModes(current, tid) {
    const isHTML = current === this.document || this.treeAdapter.getNamespaceURI(current) === NS.HTML;
    this.currentNotInHTML = !isHTML;
    this.tokenizer.inForeignNode = !isHTML && !this._isIntegrationPoint(tid, current);
  }
  /** @protected */
  _switchToTextParsing(currentToken, nextTokenizerState) {
    this._insertElement(currentToken, NS.HTML);
    this.tokenizer.state = nextTokenizerState;
    this.originalInsertionMode = this.insertionMode;
    this.insertionMode = InsertionMode.TEXT;
  }
  switchToPlaintextParsing() {
    this.insertionMode = InsertionMode.TEXT;
    this.originalInsertionMode = InsertionMode.IN_BODY;
    this.tokenizer.state = TokenizerMode.PLAINTEXT;
  }
  //Fragment parsing
  /** @protected */
  _getAdjustedCurrentElement() {
    return this.openElements.stackTop === 0 && this.fragmentContext ? this.fragmentContext : this.openElements.current;
  }
  /** @protected */
  _findFormInFragmentContext() {
    let node = this.fragmentContext;
    while (node) {
      if (this.treeAdapter.getTagName(node) === TAG_NAMES.FORM) {
        this.formElement = node;
        break;
      }
      node = this.treeAdapter.getParentNode(node);
    }
  }
  _initTokenizerForFragmentParsing() {
    if (!this.fragmentContext || this.treeAdapter.getNamespaceURI(this.fragmentContext) !== NS.HTML) {
      return;
    }
    switch (this.fragmentContextID) {
      case TAG_ID.TITLE:
      case TAG_ID.TEXTAREA: {
        this.tokenizer.state = TokenizerMode.RCDATA;
        break;
      }
      case TAG_ID.STYLE:
      case TAG_ID.XMP:
      case TAG_ID.IFRAME:
      case TAG_ID.NOEMBED:
      case TAG_ID.NOFRAMES:
      case TAG_ID.NOSCRIPT: {
        this.tokenizer.state = TokenizerMode.RAWTEXT;
        break;
      }
      case TAG_ID.SCRIPT: {
        this.tokenizer.state = TokenizerMode.SCRIPT_DATA;
        break;
      }
      case TAG_ID.PLAINTEXT: {
        this.tokenizer.state = TokenizerMode.PLAINTEXT;
        break;
      }
      default:
    }
  }
  //Tree mutation
  /** @protected */
  _setDocumentType(token) {
    const name = token.name || "";
    const publicId = token.publicId || "";
    const systemId = token.systemId || "";
    this.treeAdapter.setDocumentType(this.document, name, publicId, systemId);
    if (token.location) {
      const documentChildren = this.treeAdapter.getChildNodes(this.document);
      const docTypeNode = documentChildren.find((node) => this.treeAdapter.isDocumentTypeNode(node));
      if (docTypeNode) {
        this.treeAdapter.setNodeSourceCodeLocation(docTypeNode, token.location);
      }
    }
  }
  /** @protected */
  _attachElementToTree(element, location) {
    if (this.options.sourceCodeLocationInfo) {
      const loc = location && {
        ...location,
        startTag: location
      };
      this.treeAdapter.setNodeSourceCodeLocation(element, loc);
    }
    if (this._shouldFosterParentOnInsertion()) {
      this._fosterParentElement(element);
    } else {
      const parent2 = this.openElements.currentTmplContentOrNode;
      this.treeAdapter.appendChild(parent2, element);
    }
  }
  /**
   * For self-closing tags. Add an element to the tree, but skip adding it
   * to the stack.
   */
  /** @protected */
  _appendElement(token, namespaceURI) {
    const element = this.treeAdapter.createElement(token.tagName, namespaceURI, token.attrs);
    this._attachElementToTree(element, token.location);
  }
  /** @protected */
  _insertElement(token, namespaceURI) {
    const element = this.treeAdapter.createElement(token.tagName, namespaceURI, token.attrs);
    this._attachElementToTree(element, token.location);
    this.openElements.push(element, token.tagID);
  }
  /** @protected */
  _insertFakeElement(tagName, tagID) {
    const element = this.treeAdapter.createElement(tagName, NS.HTML, []);
    this._attachElementToTree(element, null);
    this.openElements.push(element, tagID);
  }
  /** @protected */
  _insertTemplate(token) {
    const tmpl = this.treeAdapter.createElement(token.tagName, NS.HTML, token.attrs);
    const content = this.treeAdapter.createDocumentFragment();
    this.treeAdapter.setTemplateContent(tmpl, content);
    this._attachElementToTree(tmpl, token.location);
    this.openElements.push(tmpl, token.tagID);
    if (this.options.sourceCodeLocationInfo)
      this.treeAdapter.setNodeSourceCodeLocation(content, null);
  }
  /** @protected */
  _insertFakeRootElement() {
    const element = this.treeAdapter.createElement(TAG_NAMES.HTML, NS.HTML, []);
    if (this.options.sourceCodeLocationInfo)
      this.treeAdapter.setNodeSourceCodeLocation(element, null);
    this.treeAdapter.appendChild(this.openElements.current, element);
    this.openElements.push(element, TAG_ID.HTML);
  }
  /** @protected */
  _appendCommentNode(token, parent2) {
    const commentNode = this.treeAdapter.createCommentNode(token.data);
    this.treeAdapter.appendChild(parent2, commentNode);
    if (this.options.sourceCodeLocationInfo) {
      this.treeAdapter.setNodeSourceCodeLocation(commentNode, token.location);
    }
  }
  /** @protected */
  _insertCharacters(token) {
    let parent2;
    let beforeElement;
    if (this._shouldFosterParentOnInsertion()) {
      ({ parent: parent2, beforeElement } = this._findFosterParentingLocation());
      if (beforeElement) {
        this.treeAdapter.insertTextBefore(parent2, token.chars, beforeElement);
      } else {
        this.treeAdapter.insertText(parent2, token.chars);
      }
    } else {
      parent2 = this.openElements.currentTmplContentOrNode;
      this.treeAdapter.insertText(parent2, token.chars);
    }
    if (!token.location)
      return;
    const siblings2 = this.treeAdapter.getChildNodes(parent2);
    const textNodeIdx = beforeElement ? siblings2.lastIndexOf(beforeElement) : siblings2.length;
    const textNode = siblings2[textNodeIdx - 1];
    const tnLoc = this.treeAdapter.getNodeSourceCodeLocation(textNode);
    if (tnLoc) {
      const { endLine, endCol, endOffset } = token.location;
      this.treeAdapter.updateNodeSourceCodeLocation(textNode, { endLine, endCol, endOffset });
    } else if (this.options.sourceCodeLocationInfo) {
      this.treeAdapter.setNodeSourceCodeLocation(textNode, token.location);
    }
  }
  /** @protected */
  _adoptNodes(donor, recipient) {
    for (let child = this.treeAdapter.getFirstChild(donor); child; child = this.treeAdapter.getFirstChild(donor)) {
      this.treeAdapter.detachNode(child);
      this.treeAdapter.appendChild(recipient, child);
    }
  }
  /** @protected */
  _setEndLocation(element, closingToken) {
    if (this.treeAdapter.getNodeSourceCodeLocation(element) && closingToken.location) {
      const ctLoc = closingToken.location;
      const tn = this.treeAdapter.getTagName(element);
      const endLoc = (
        // NOTE: For cases like <p> <p> </p> - First 'p' closes without a closing
        // tag and for cases like <td> <p> </td> - 'p' closes without a closing tag.
        closingToken.type === TokenType.END_TAG && tn === closingToken.tagName ? {
          endTag: { ...ctLoc },
          endLine: ctLoc.endLine,
          endCol: ctLoc.endCol,
          endOffset: ctLoc.endOffset
        } : {
          endLine: ctLoc.startLine,
          endCol: ctLoc.startCol,
          endOffset: ctLoc.startOffset
        }
      );
      this.treeAdapter.updateNodeSourceCodeLocation(element, endLoc);
    }
  }
  //Token processing
  shouldProcessStartTagTokenInForeignContent(token) {
    if (!this.currentNotInHTML)
      return false;
    let current;
    let currentTagId;
    if (this.openElements.stackTop === 0 && this.fragmentContext) {
      current = this.fragmentContext;
      currentTagId = this.fragmentContextID;
    } else {
      ({ current, currentTagId } = this.openElements);
    }
    if (token.tagID === TAG_ID.SVG && this.treeAdapter.getTagName(current) === TAG_NAMES.ANNOTATION_XML && this.treeAdapter.getNamespaceURI(current) === NS.MATHML) {
      return false;
    }
    return (
      // Check that `current` is not an integration point for HTML or MathML elements.
      this.tokenizer.inForeignNode || // If it _is_ an integration point, then we might have to check that it is not an HTML
      // integration point.
      (token.tagID === TAG_ID.MGLYPH || token.tagID === TAG_ID.MALIGNMARK) && !this._isIntegrationPoint(currentTagId, current, NS.HTML)
    );
  }
  /** @protected */
  _processToken(token) {
    switch (token.type) {
      case TokenType.CHARACTER: {
        this.onCharacter(token);
        break;
      }
      case TokenType.NULL_CHARACTER: {
        this.onNullCharacter(token);
        break;
      }
      case TokenType.COMMENT: {
        this.onComment(token);
        break;
      }
      case TokenType.DOCTYPE: {
        this.onDoctype(token);
        break;
      }
      case TokenType.START_TAG: {
        this._processStartTag(token);
        break;
      }
      case TokenType.END_TAG: {
        this.onEndTag(token);
        break;
      }
      case TokenType.EOF: {
        this.onEof(token);
        break;
      }
      case TokenType.WHITESPACE_CHARACTER: {
        this.onWhitespaceCharacter(token);
        break;
      }
    }
  }
  //Integration points
  /** @protected */
  _isIntegrationPoint(tid, element, foreignNS) {
    const ns = this.treeAdapter.getNamespaceURI(element);
    const attrs = this.treeAdapter.getAttrList(element);
    return isIntegrationPoint(tid, ns, attrs, foreignNS);
  }
  //Active formatting elements reconstruction
  /** @protected */
  _reconstructActiveFormattingElements() {
    const listLength = this.activeFormattingElements.entries.length;
    if (listLength) {
      const endIndex = this.activeFormattingElements.entries.findIndex((entry) => entry.type === EntryType.Marker || this.openElements.contains(entry.element));
      const unopenIdx = endIndex < 0 ? listLength - 1 : endIndex - 1;
      for (let i = unopenIdx; i >= 0; i--) {
        const entry = this.activeFormattingElements.entries[i];
        this._insertElement(entry.token, this.treeAdapter.getNamespaceURI(entry.element));
        entry.element = this.openElements.current;
      }
    }
  }
  //Close elements
  /** @protected */
  _closeTableCell() {
    this.openElements.generateImpliedEndTags();
    this.openElements.popUntilTableCellPopped();
    this.activeFormattingElements.clearToLastMarker();
    this.insertionMode = InsertionMode.IN_ROW;
  }
  /** @protected */
  _closePElement() {
    this.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.P);
    this.openElements.popUntilTagNamePopped(TAG_ID.P);
  }
  //Insertion modes
  /** @protected */
  _resetInsertionMode() {
    for (let i = this.openElements.stackTop; i >= 0; i--) {
      switch (i === 0 && this.fragmentContext ? this.fragmentContextID : this.openElements.tagIDs[i]) {
        case TAG_ID.TR: {
          this.insertionMode = InsertionMode.IN_ROW;
          return;
        }
        case TAG_ID.TBODY:
        case TAG_ID.THEAD:
        case TAG_ID.TFOOT: {
          this.insertionMode = InsertionMode.IN_TABLE_BODY;
          return;
        }
        case TAG_ID.CAPTION: {
          this.insertionMode = InsertionMode.IN_CAPTION;
          return;
        }
        case TAG_ID.COLGROUP: {
          this.insertionMode = InsertionMode.IN_COLUMN_GROUP;
          return;
        }
        case TAG_ID.TABLE: {
          this.insertionMode = InsertionMode.IN_TABLE;
          return;
        }
        case TAG_ID.BODY: {
          this.insertionMode = InsertionMode.IN_BODY;
          return;
        }
        case TAG_ID.FRAMESET: {
          this.insertionMode = InsertionMode.IN_FRAMESET;
          return;
        }
        case TAG_ID.SELECT: {
          this._resetInsertionModeForSelect(i);
          return;
        }
        case TAG_ID.TEMPLATE: {
          this.insertionMode = this.tmplInsertionModeStack[0];
          return;
        }
        case TAG_ID.HTML: {
          this.insertionMode = this.headElement ? InsertionMode.AFTER_HEAD : InsertionMode.BEFORE_HEAD;
          return;
        }
        case TAG_ID.TD:
        case TAG_ID.TH: {
          if (i > 0) {
            this.insertionMode = InsertionMode.IN_CELL;
            return;
          }
          break;
        }
        case TAG_ID.HEAD: {
          if (i > 0) {
            this.insertionMode = InsertionMode.IN_HEAD;
            return;
          }
          break;
        }
      }
    }
    this.insertionMode = InsertionMode.IN_BODY;
  }
  /** @protected */
  _resetInsertionModeForSelect(selectIdx) {
    if (selectIdx > 0) {
      for (let i = selectIdx - 1; i > 0; i--) {
        const tn = this.openElements.tagIDs[i];
        if (tn === TAG_ID.TEMPLATE) {
          break;
        } else if (tn === TAG_ID.TABLE) {
          this.insertionMode = InsertionMode.IN_SELECT_IN_TABLE;
          return;
        }
      }
    }
    this.insertionMode = InsertionMode.IN_SELECT;
  }
  //Foster parenting
  /** @protected */
  _isElementCausesFosterParenting(tn) {
    return TABLE_STRUCTURE_TAGS.has(tn);
  }
  /** @protected */
  _shouldFosterParentOnInsertion() {
    return this.fosterParentingEnabled && this._isElementCausesFosterParenting(this.openElements.currentTagId);
  }
  /** @protected */
  _findFosterParentingLocation() {
    for (let i = this.openElements.stackTop; i >= 0; i--) {
      const openElement = this.openElements.items[i];
      switch (this.openElements.tagIDs[i]) {
        case TAG_ID.TEMPLATE: {
          if (this.treeAdapter.getNamespaceURI(openElement) === NS.HTML) {
            return { parent: this.treeAdapter.getTemplateContent(openElement), beforeElement: null };
          }
          break;
        }
        case TAG_ID.TABLE: {
          const parent2 = this.treeAdapter.getParentNode(openElement);
          if (parent2) {
            return { parent: parent2, beforeElement: openElement };
          }
          return { parent: this.openElements.items[i - 1], beforeElement: null };
        }
        default:
      }
    }
    return { parent: this.openElements.items[0], beforeElement: null };
  }
  /** @protected */
  _fosterParentElement(element) {
    const location = this._findFosterParentingLocation();
    if (location.beforeElement) {
      this.treeAdapter.insertBefore(location.parent, element, location.beforeElement);
    } else {
      this.treeAdapter.appendChild(location.parent, element);
    }
  }
  //Special elements
  /** @protected */
  _isSpecialElement(element, id) {
    const ns = this.treeAdapter.getNamespaceURI(element);
    return SPECIAL_ELEMENTS[ns].has(id);
  }
  /** @internal */
  onCharacter(token) {
    this.skipNextNewLine = false;
    if (this.tokenizer.inForeignNode) {
      characterInForeignContent(this, token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        tokenBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        tokenBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        tokenInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        tokenInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        tokenAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_TEMPLATE: {
        characterInBody(this, token);
        break;
      }
      case InsertionMode.TEXT:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE: {
        this._insertCharacters(token);
        break;
      }
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW: {
        characterInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        characterInTableText(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        tokenInColumnGroup(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        tokenAfterBody(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        tokenAfterAfterBody(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onNullCharacter(token) {
    this.skipNextNewLine = false;
    if (this.tokenizer.inForeignNode) {
      nullCharacterInForeignContent(this, token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        tokenBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        tokenBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        tokenInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        tokenInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        tokenAfterHead(this, token);
        break;
      }
      case InsertionMode.TEXT: {
        this._insertCharacters(token);
        break;
      }
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW: {
        characterInTable(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        tokenInColumnGroup(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        tokenAfterBody(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        tokenAfterAfterBody(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onComment(token) {
    this.skipNextNewLine = false;
    if (this.currentNotInHTML) {
      appendComment(this, token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.INITIAL:
      case InsertionMode.BEFORE_HTML:
      case InsertionMode.BEFORE_HEAD:
      case InsertionMode.IN_HEAD:
      case InsertionMode.IN_HEAD_NO_SCRIPT:
      case InsertionMode.AFTER_HEAD:
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_COLUMN_GROUP:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE:
      case InsertionMode.IN_TEMPLATE:
      case InsertionMode.IN_FRAMESET:
      case InsertionMode.AFTER_FRAMESET: {
        appendComment(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        appendCommentToRootHtmlElement(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY:
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        appendCommentToDocument(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onDoctype(token) {
    this.skipNextNewLine = false;
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        doctypeInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD:
      case InsertionMode.IN_HEAD:
      case InsertionMode.IN_HEAD_NO_SCRIPT:
      case InsertionMode.AFTER_HEAD: {
        this._err(token, ERR.misplacedDoctype);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onStartTag(token) {
    this.skipNextNewLine = false;
    this.currentToken = token;
    this._processStartTag(token);
    if (token.selfClosing && !token.ackSelfClosing) {
      this._err(token, ERR.nonVoidHtmlElementStartTagWithTrailingSolidus);
    }
  }
  /**
   * Processes a given start tag.
   *
   * `onStartTag` checks if a self-closing tag was recognized. When a token
   * is moved inbetween multiple insertion modes, this check for self-closing
   * could lead to false positives. To avoid this, `_processStartTag` is used
   * for nested calls.
   *
   * @param token The token to process.
   * @protected
   */
  _processStartTag(token) {
    if (this.shouldProcessStartTagTokenInForeignContent(token)) {
      startTagInForeignContent(this, token);
    } else {
      this._startTagOutsideForeignContent(token);
    }
  }
  /** @protected */
  _startTagOutsideForeignContent(token) {
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        startTagBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        startTagBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        startTagInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        startTagInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        startTagAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY: {
        startTagInBody(this, token);
        break;
      }
      case InsertionMode.IN_TABLE: {
        startTagInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.IN_CAPTION: {
        startTagInCaption(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        startTagInColumnGroup(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_BODY: {
        startTagInTableBody(this, token);
        break;
      }
      case InsertionMode.IN_ROW: {
        startTagInRow(this, token);
        break;
      }
      case InsertionMode.IN_CELL: {
        startTagInCell(this, token);
        break;
      }
      case InsertionMode.IN_SELECT: {
        startTagInSelect(this, token);
        break;
      }
      case InsertionMode.IN_SELECT_IN_TABLE: {
        startTagInSelectInTable(this, token);
        break;
      }
      case InsertionMode.IN_TEMPLATE: {
        startTagInTemplate(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        startTagAfterBody(this, token);
        break;
      }
      case InsertionMode.IN_FRAMESET: {
        startTagInFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_FRAMESET: {
        startTagAfterFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        startTagAfterAfterBody(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        startTagAfterAfterFrameset(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onEndTag(token) {
    this.skipNextNewLine = false;
    this.currentToken = token;
    if (this.currentNotInHTML) {
      endTagInForeignContent(this, token);
    } else {
      this._endTagOutsideForeignContent(token);
    }
  }
  /** @protected */
  _endTagOutsideForeignContent(token) {
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        endTagBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        endTagBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        endTagInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        endTagInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        endTagAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY: {
        endTagInBody(this, token);
        break;
      }
      case InsertionMode.TEXT: {
        endTagInText(this, token);
        break;
      }
      case InsertionMode.IN_TABLE: {
        endTagInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.IN_CAPTION: {
        endTagInCaption(this, token);
        break;
      }
      case InsertionMode.IN_COLUMN_GROUP: {
        endTagInColumnGroup(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_BODY: {
        endTagInTableBody(this, token);
        break;
      }
      case InsertionMode.IN_ROW: {
        endTagInRow(this, token);
        break;
      }
      case InsertionMode.IN_CELL: {
        endTagInCell(this, token);
        break;
      }
      case InsertionMode.IN_SELECT: {
        endTagInSelect(this, token);
        break;
      }
      case InsertionMode.IN_SELECT_IN_TABLE: {
        endTagInSelectInTable(this, token);
        break;
      }
      case InsertionMode.IN_TEMPLATE: {
        endTagInTemplate(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY: {
        endTagAfterBody(this, token);
        break;
      }
      case InsertionMode.IN_FRAMESET: {
        endTagInFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_FRAMESET: {
        endTagAfterFrameset(this, token);
        break;
      }
      case InsertionMode.AFTER_AFTER_BODY: {
        tokenAfterAfterBody(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onEof(token) {
    switch (this.insertionMode) {
      case InsertionMode.INITIAL: {
        tokenInInitialMode(this, token);
        break;
      }
      case InsertionMode.BEFORE_HTML: {
        tokenBeforeHtml(this, token);
        break;
      }
      case InsertionMode.BEFORE_HEAD: {
        tokenBeforeHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD: {
        tokenInHead(this, token);
        break;
      }
      case InsertionMode.IN_HEAD_NO_SCRIPT: {
        tokenInHeadNoScript(this, token);
        break;
      }
      case InsertionMode.AFTER_HEAD: {
        tokenAfterHead(this, token);
        break;
      }
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_COLUMN_GROUP:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE: {
        eofInBody(this, token);
        break;
      }
      case InsertionMode.TEXT: {
        eofInText(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        tokenInTableText(this, token);
        break;
      }
      case InsertionMode.IN_TEMPLATE: {
        eofInTemplate(this, token);
        break;
      }
      case InsertionMode.AFTER_BODY:
      case InsertionMode.IN_FRAMESET:
      case InsertionMode.AFTER_FRAMESET:
      case InsertionMode.AFTER_AFTER_BODY:
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        stopParsing(this, token);
        break;
      }
      default:
    }
  }
  /** @internal */
  onWhitespaceCharacter(token) {
    if (this.skipNextNewLine) {
      this.skipNextNewLine = false;
      if (token.chars.charCodeAt(0) === CODE_POINTS.LINE_FEED) {
        if (token.chars.length === 1) {
          return;
        }
        token.chars = token.chars.substr(1);
      }
    }
    if (this.tokenizer.inForeignNode) {
      this._insertCharacters(token);
      return;
    }
    switch (this.insertionMode) {
      case InsertionMode.IN_HEAD:
      case InsertionMode.IN_HEAD_NO_SCRIPT:
      case InsertionMode.AFTER_HEAD:
      case InsertionMode.TEXT:
      case InsertionMode.IN_COLUMN_GROUP:
      case InsertionMode.IN_SELECT:
      case InsertionMode.IN_SELECT_IN_TABLE:
      case InsertionMode.IN_FRAMESET:
      case InsertionMode.AFTER_FRAMESET: {
        this._insertCharacters(token);
        break;
      }
      case InsertionMode.IN_BODY:
      case InsertionMode.IN_CAPTION:
      case InsertionMode.IN_CELL:
      case InsertionMode.IN_TEMPLATE:
      case InsertionMode.AFTER_BODY:
      case InsertionMode.AFTER_AFTER_BODY:
      case InsertionMode.AFTER_AFTER_FRAMESET: {
        whitespaceCharacterInBody(this, token);
        break;
      }
      case InsertionMode.IN_TABLE:
      case InsertionMode.IN_TABLE_BODY:
      case InsertionMode.IN_ROW: {
        characterInTable(this, token);
        break;
      }
      case InsertionMode.IN_TABLE_TEXT: {
        whitespaceCharacterInTableText(this, token);
        break;
      }
      default:
    }
  }
};
function aaObtainFormattingElementEntry(p, token) {
  let formattingElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(token.tagName);
  if (formattingElementEntry) {
    if (!p.openElements.contains(formattingElementEntry.element)) {
      p.activeFormattingElements.removeEntry(formattingElementEntry);
      formattingElementEntry = null;
    } else if (!p.openElements.hasInScope(token.tagID)) {
      formattingElementEntry = null;
    }
  } else {
    genericEndTagInBody(p, token);
  }
  return formattingElementEntry;
}
function aaObtainFurthestBlock(p, formattingElementEntry) {
  let furthestBlock = null;
  let idx = p.openElements.stackTop;
  for (; idx >= 0; idx--) {
    const element = p.openElements.items[idx];
    if (element === formattingElementEntry.element) {
      break;
    }
    if (p._isSpecialElement(element, p.openElements.tagIDs[idx])) {
      furthestBlock = element;
    }
  }
  if (!furthestBlock) {
    p.openElements.shortenToLength(idx < 0 ? 0 : idx);
    p.activeFormattingElements.removeEntry(formattingElementEntry);
  }
  return furthestBlock;
}
function aaInnerLoop(p, furthestBlock, formattingElement) {
  let lastElement = furthestBlock;
  let nextElement = p.openElements.getCommonAncestor(furthestBlock);
  for (let i = 0, element = nextElement; element !== formattingElement; i++, element = nextElement) {
    nextElement = p.openElements.getCommonAncestor(element);
    const elementEntry = p.activeFormattingElements.getElementEntry(element);
    const counterOverflow = elementEntry && i >= AA_INNER_LOOP_ITER;
    const shouldRemoveFromOpenElements = !elementEntry || counterOverflow;
    if (shouldRemoveFromOpenElements) {
      if (counterOverflow) {
        p.activeFormattingElements.removeEntry(elementEntry);
      }
      p.openElements.remove(element);
    } else {
      element = aaRecreateElementFromEntry(p, elementEntry);
      if (lastElement === furthestBlock) {
        p.activeFormattingElements.bookmark = elementEntry;
      }
      p.treeAdapter.detachNode(lastElement);
      p.treeAdapter.appendChild(element, lastElement);
      lastElement = element;
    }
  }
  return lastElement;
}
function aaRecreateElementFromEntry(p, elementEntry) {
  const ns = p.treeAdapter.getNamespaceURI(elementEntry.element);
  const newElement = p.treeAdapter.createElement(elementEntry.token.tagName, ns, elementEntry.token.attrs);
  p.openElements.replace(elementEntry.element, newElement);
  elementEntry.element = newElement;
  return newElement;
}
function aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement) {
  const tn = p.treeAdapter.getTagName(commonAncestor);
  const tid = getTagID(tn);
  if (p._isElementCausesFosterParenting(tid)) {
    p._fosterParentElement(lastElement);
  } else {
    const ns = p.treeAdapter.getNamespaceURI(commonAncestor);
    if (tid === TAG_ID.TEMPLATE && ns === NS.HTML) {
      commonAncestor = p.treeAdapter.getTemplateContent(commonAncestor);
    }
    p.treeAdapter.appendChild(commonAncestor, lastElement);
  }
}
function aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry) {
  const ns = p.treeAdapter.getNamespaceURI(formattingElementEntry.element);
  const { token } = formattingElementEntry;
  const newElement = p.treeAdapter.createElement(token.tagName, ns, token.attrs);
  p._adoptNodes(furthestBlock, newElement);
  p.treeAdapter.appendChild(furthestBlock, newElement);
  p.activeFormattingElements.insertElementAfterBookmark(newElement, token);
  p.activeFormattingElements.removeEntry(formattingElementEntry);
  p.openElements.remove(formattingElementEntry.element);
  p.openElements.insertAfter(furthestBlock, newElement, token.tagID);
}
function callAdoptionAgency(p, token) {
  for (let i = 0; i < AA_OUTER_LOOP_ITER; i++) {
    const formattingElementEntry = aaObtainFormattingElementEntry(p, token);
    if (!formattingElementEntry) {
      break;
    }
    const furthestBlock = aaObtainFurthestBlock(p, formattingElementEntry);
    if (!furthestBlock) {
      break;
    }
    p.activeFormattingElements.bookmark = formattingElementEntry;
    const lastElement = aaInnerLoop(p, furthestBlock, formattingElementEntry.element);
    const commonAncestor = p.openElements.getCommonAncestor(formattingElementEntry.element);
    p.treeAdapter.detachNode(lastElement);
    if (commonAncestor)
      aaInsertLastNodeInCommonAncestor(p, commonAncestor, lastElement);
    aaReplaceFormattingElement(p, furthestBlock, formattingElementEntry);
  }
}
function appendComment(p, token) {
  p._appendCommentNode(token, p.openElements.currentTmplContentOrNode);
}
function appendCommentToRootHtmlElement(p, token) {
  p._appendCommentNode(token, p.openElements.items[0]);
}
function appendCommentToDocument(p, token) {
  p._appendCommentNode(token, p.document);
}
function stopParsing(p, token) {
  p.stopped = true;
  if (token.location) {
    const target = p.fragmentContext ? 0 : 2;
    for (let i = p.openElements.stackTop; i >= target; i--) {
      p._setEndLocation(p.openElements.items[i], token);
    }
    if (!p.fragmentContext && p.openElements.stackTop >= 0) {
      const htmlElement = p.openElements.items[0];
      const htmlLocation = p.treeAdapter.getNodeSourceCodeLocation(htmlElement);
      if (htmlLocation && !htmlLocation.endTag) {
        p._setEndLocation(htmlElement, token);
        if (p.openElements.stackTop >= 1) {
          const bodyElement = p.openElements.items[1];
          const bodyLocation = p.treeAdapter.getNodeSourceCodeLocation(bodyElement);
          if (bodyLocation && !bodyLocation.endTag) {
            p._setEndLocation(bodyElement, token);
          }
        }
      }
    }
  }
}
function doctypeInInitialMode(p, token) {
  p._setDocumentType(token);
  const mode = token.forceQuirks ? DOCUMENT_MODE.QUIRKS : getDocumentMode(token);
  if (!isConforming(token)) {
    p._err(token, ERR.nonConformingDoctype);
  }
  p.treeAdapter.setDocumentMode(p.document, mode);
  p.insertionMode = InsertionMode.BEFORE_HTML;
}
function tokenInInitialMode(p, token) {
  p._err(token, ERR.missingDoctype, true);
  p.treeAdapter.setDocumentMode(p.document, DOCUMENT_MODE.QUIRKS);
  p.insertionMode = InsertionMode.BEFORE_HTML;
  p._processToken(token);
}
function startTagBeforeHtml(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    p._insertElement(token, NS.HTML);
    p.insertionMode = InsertionMode.BEFORE_HEAD;
  } else {
    tokenBeforeHtml(p, token);
  }
}
function endTagBeforeHtml(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.HTML || tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.BR) {
    tokenBeforeHtml(p, token);
  }
}
function tokenBeforeHtml(p, token) {
  p._insertFakeRootElement();
  p.insertionMode = InsertionMode.BEFORE_HEAD;
  p._processToken(token);
}
function startTagBeforeHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.HEAD: {
      p._insertElement(token, NS.HTML);
      p.headElement = p.openElements.current;
      p.insertionMode = InsertionMode.IN_HEAD;
      break;
    }
    default: {
      tokenBeforeHead(p, token);
    }
  }
}
function endTagBeforeHead(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.HEAD || tn === TAG_ID.BODY || tn === TAG_ID.HTML || tn === TAG_ID.BR) {
    tokenBeforeHead(p, token);
  } else {
    p._err(token, ERR.endTagWithoutMatchingOpenElement);
  }
}
function tokenBeforeHead(p, token) {
  p._insertFakeElement(TAG_NAMES.HEAD, TAG_ID.HEAD);
  p.headElement = p.openElements.current;
  p.insertionMode = InsertionMode.IN_HEAD;
  p._processToken(token);
}
function startTagInHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.BASE:
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.LINK:
    case TAG_ID.META: {
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.TITLE: {
      p._switchToTextParsing(token, TokenizerMode.RCDATA);
      break;
    }
    case TAG_ID.NOSCRIPT: {
      if (p.options.scriptingEnabled) {
        p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
      } else {
        p._insertElement(token, NS.HTML);
        p.insertionMode = InsertionMode.IN_HEAD_NO_SCRIPT;
      }
      break;
    }
    case TAG_ID.NOFRAMES:
    case TAG_ID.STYLE: {
      p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
      break;
    }
    case TAG_ID.SCRIPT: {
      p._switchToTextParsing(token, TokenizerMode.SCRIPT_DATA);
      break;
    }
    case TAG_ID.TEMPLATE: {
      p._insertTemplate(token);
      p.activeFormattingElements.insertMarker();
      p.framesetOk = false;
      p.insertionMode = InsertionMode.IN_TEMPLATE;
      p.tmplInsertionModeStack.unshift(InsertionMode.IN_TEMPLATE);
      break;
    }
    case TAG_ID.HEAD: {
      p._err(token, ERR.misplacedStartTagForHeadElement);
      break;
    }
    default: {
      tokenInHead(p, token);
    }
  }
}
function endTagInHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HEAD: {
      p.openElements.pop();
      p.insertionMode = InsertionMode.AFTER_HEAD;
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.BR:
    case TAG_ID.HTML: {
      tokenInHead(p, token);
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default: {
      p._err(token, ERR.endTagWithoutMatchingOpenElement);
    }
  }
}
function templateEndTagInHead(p, token) {
  if (p.openElements.tmplCount > 0) {
    p.openElements.generateImpliedEndTagsThoroughly();
    if (p.openElements.currentTagId !== TAG_ID.TEMPLATE) {
      p._err(token, ERR.closingOfElementWithOpenChildElements);
    }
    p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
    p.activeFormattingElements.clearToLastMarker();
    p.tmplInsertionModeStack.shift();
    p._resetInsertionMode();
  } else {
    p._err(token, ERR.endTagWithoutMatchingOpenElement);
  }
}
function tokenInHead(p, token) {
  p.openElements.pop();
  p.insertionMode = InsertionMode.AFTER_HEAD;
  p._processToken(token);
}
function startTagInHeadNoScript(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.HEAD:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.NOFRAMES:
    case TAG_ID.STYLE: {
      startTagInHead(p, token);
      break;
    }
    case TAG_ID.NOSCRIPT: {
      p._err(token, ERR.nestedNoscriptInHead);
      break;
    }
    default: {
      tokenInHeadNoScript(p, token);
    }
  }
}
function endTagInHeadNoScript(p, token) {
  switch (token.tagID) {
    case TAG_ID.NOSCRIPT: {
      p.openElements.pop();
      p.insertionMode = InsertionMode.IN_HEAD;
      break;
    }
    case TAG_ID.BR: {
      tokenInHeadNoScript(p, token);
      break;
    }
    default: {
      p._err(token, ERR.endTagWithoutMatchingOpenElement);
    }
  }
}
function tokenInHeadNoScript(p, token) {
  const errCode = token.type === TokenType.EOF ? ERR.openElementsLeftAfterEof : ERR.disallowedContentInNoscriptInHead;
  p._err(token, errCode);
  p.openElements.pop();
  p.insertionMode = InsertionMode.IN_HEAD;
  p._processToken(token);
}
function startTagAfterHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.BODY: {
      p._insertElement(token, NS.HTML);
      p.framesetOk = false;
      p.insertionMode = InsertionMode.IN_BODY;
      break;
    }
    case TAG_ID.FRAMESET: {
      p._insertElement(token, NS.HTML);
      p.insertionMode = InsertionMode.IN_FRAMESET;
      break;
    }
    case TAG_ID.BASE:
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.NOFRAMES:
    case TAG_ID.SCRIPT:
    case TAG_ID.STYLE:
    case TAG_ID.TEMPLATE:
    case TAG_ID.TITLE: {
      p._err(token, ERR.abandonedHeadElementChild);
      p.openElements.push(p.headElement, TAG_ID.HEAD);
      startTagInHead(p, token);
      p.openElements.remove(p.headElement);
      break;
    }
    case TAG_ID.HEAD: {
      p._err(token, ERR.misplacedStartTagForHeadElement);
      break;
    }
    default: {
      tokenAfterHead(p, token);
    }
  }
}
function endTagAfterHead(p, token) {
  switch (token.tagID) {
    case TAG_ID.BODY:
    case TAG_ID.HTML:
    case TAG_ID.BR: {
      tokenAfterHead(p, token);
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default: {
      p._err(token, ERR.endTagWithoutMatchingOpenElement);
    }
  }
}
function tokenAfterHead(p, token) {
  p._insertFakeElement(TAG_NAMES.BODY, TAG_ID.BODY);
  p.insertionMode = InsertionMode.IN_BODY;
  modeInBody(p, token);
}
function modeInBody(p, token) {
  switch (token.type) {
    case TokenType.CHARACTER: {
      characterInBody(p, token);
      break;
    }
    case TokenType.WHITESPACE_CHARACTER: {
      whitespaceCharacterInBody(p, token);
      break;
    }
    case TokenType.COMMENT: {
      appendComment(p, token);
      break;
    }
    case TokenType.START_TAG: {
      startTagInBody(p, token);
      break;
    }
    case TokenType.END_TAG: {
      endTagInBody(p, token);
      break;
    }
    case TokenType.EOF: {
      eofInBody(p, token);
      break;
    }
    default:
  }
}
function whitespaceCharacterInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertCharacters(token);
}
function characterInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertCharacters(token);
  p.framesetOk = false;
}
function htmlStartTagInBody(p, token) {
  if (p.openElements.tmplCount === 0) {
    p.treeAdapter.adoptAttributes(p.openElements.items[0], token.attrs);
  }
}
function bodyStartTagInBody(p, token) {
  const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
  if (bodyElement && p.openElements.tmplCount === 0) {
    p.framesetOk = false;
    p.treeAdapter.adoptAttributes(bodyElement, token.attrs);
  }
}
function framesetStartTagInBody(p, token) {
  const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
  if (p.framesetOk && bodyElement) {
    p.treeAdapter.detachNode(bodyElement);
    p.openElements.popAllUpToHtmlElement();
    p._insertElement(token, NS.HTML);
    p.insertionMode = InsertionMode.IN_FRAMESET;
  }
}
function addressStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
}
function numberedHeaderStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  if (NUMBERED_HEADERS.has(p.openElements.currentTagId)) {
    p.openElements.pop();
  }
  p._insertElement(token, NS.HTML);
}
function preStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
  p.skipNextNewLine = true;
  p.framesetOk = false;
}
function formStartTagInBody(p, token) {
  const inTemplate = p.openElements.tmplCount > 0;
  if (!p.formElement || inTemplate) {
    if (p.openElements.hasInButtonScope(TAG_ID.P)) {
      p._closePElement();
    }
    p._insertElement(token, NS.HTML);
    if (!inTemplate) {
      p.formElement = p.openElements.current;
    }
  }
}
function listItemStartTagInBody(p, token) {
  p.framesetOk = false;
  const tn = token.tagID;
  for (let i = p.openElements.stackTop; i >= 0; i--) {
    const elementId = p.openElements.tagIDs[i];
    if (tn === TAG_ID.LI && elementId === TAG_ID.LI || (tn === TAG_ID.DD || tn === TAG_ID.DT) && (elementId === TAG_ID.DD || elementId === TAG_ID.DT)) {
      p.openElements.generateImpliedEndTagsWithExclusion(elementId);
      p.openElements.popUntilTagNamePopped(elementId);
      break;
    }
    if (elementId !== TAG_ID.ADDRESS && elementId !== TAG_ID.DIV && elementId !== TAG_ID.P && p._isSpecialElement(p.openElements.items[i], elementId)) {
      break;
    }
  }
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
}
function plaintextStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
  p.tokenizer.state = TokenizerMode.PLAINTEXT;
}
function buttonStartTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.BUTTON)) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilTagNamePopped(TAG_ID.BUTTON);
  }
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.framesetOk = false;
}
function aStartTagInBody(p, token) {
  const activeElementEntry = p.activeFormattingElements.getElementEntryInScopeWithTagName(TAG_NAMES.A);
  if (activeElementEntry) {
    callAdoptionAgency(p, token);
    p.openElements.remove(activeElementEntry.element);
    p.activeFormattingElements.removeEntry(activeElementEntry);
  }
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function bStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function nobrStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  if (p.openElements.hasInScope(TAG_ID.NOBR)) {
    callAdoptionAgency(p, token);
    p._reconstructActiveFormattingElements();
  }
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.pushElement(p.openElements.current, token);
}
function appletStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.activeFormattingElements.insertMarker();
  p.framesetOk = false;
}
function tableStartTagInBody(p, token) {
  if (p.treeAdapter.getDocumentMode(p.document) !== DOCUMENT_MODE.QUIRKS && p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._insertElement(token, NS.HTML);
  p.framesetOk = false;
  p.insertionMode = InsertionMode.IN_TABLE;
}
function areaStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._appendElement(token, NS.HTML);
  p.framesetOk = false;
  token.ackSelfClosing = true;
}
function isHiddenInput(token) {
  const inputType = getTokenAttr(token, ATTRS.TYPE);
  return inputType != null && inputType.toLowerCase() === HIDDEN_INPUT_TYPE;
}
function inputStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._appendElement(token, NS.HTML);
  if (!isHiddenInput(token)) {
    p.framesetOk = false;
  }
  token.ackSelfClosing = true;
}
function paramStartTagInBody(p, token) {
  p._appendElement(token, NS.HTML);
  token.ackSelfClosing = true;
}
function hrStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._appendElement(token, NS.HTML);
  p.framesetOk = false;
  token.ackSelfClosing = true;
}
function imageStartTagInBody(p, token) {
  token.tagName = TAG_NAMES.IMG;
  token.tagID = TAG_ID.IMG;
  areaStartTagInBody(p, token);
}
function textareaStartTagInBody(p, token) {
  p._insertElement(token, NS.HTML);
  p.skipNextNewLine = true;
  p.tokenizer.state = TokenizerMode.RCDATA;
  p.originalInsertionMode = p.insertionMode;
  p.framesetOk = false;
  p.insertionMode = InsertionMode.TEXT;
}
function xmpStartTagInBody(p, token) {
  if (p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._closePElement();
  }
  p._reconstructActiveFormattingElements();
  p.framesetOk = false;
  p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function iframeStartTagInBody(p, token) {
  p.framesetOk = false;
  p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function rawTextStartTagInBody(p, token) {
  p._switchToTextParsing(token, TokenizerMode.RAWTEXT);
}
function selectStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
  p.framesetOk = false;
  p.insertionMode = p.insertionMode === InsertionMode.IN_TABLE || p.insertionMode === InsertionMode.IN_CAPTION || p.insertionMode === InsertionMode.IN_TABLE_BODY || p.insertionMode === InsertionMode.IN_ROW || p.insertionMode === InsertionMode.IN_CELL ? InsertionMode.IN_SELECT_IN_TABLE : InsertionMode.IN_SELECT;
}
function optgroupStartTagInBody(p, token) {
  if (p.openElements.currentTagId === TAG_ID.OPTION) {
    p.openElements.pop();
  }
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
}
function rbStartTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.RUBY)) {
    p.openElements.generateImpliedEndTags();
  }
  p._insertElement(token, NS.HTML);
}
function rtStartTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.RUBY)) {
    p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.RTC);
  }
  p._insertElement(token, NS.HTML);
}
function mathStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  adjustTokenMathMLAttrs(token);
  adjustTokenXMLAttrs(token);
  if (token.selfClosing) {
    p._appendElement(token, NS.MATHML);
  } else {
    p._insertElement(token, NS.MATHML);
  }
  token.ackSelfClosing = true;
}
function svgStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  adjustTokenSVGAttrs(token);
  adjustTokenXMLAttrs(token);
  if (token.selfClosing) {
    p._appendElement(token, NS.SVG);
  } else {
    p._insertElement(token, NS.SVG);
  }
  token.ackSelfClosing = true;
}
function genericStartTagInBody(p, token) {
  p._reconstructActiveFormattingElements();
  p._insertElement(token, NS.HTML);
}
function startTagInBody(p, token) {
  switch (token.tagID) {
    case TAG_ID.I:
    case TAG_ID.S:
    case TAG_ID.B:
    case TAG_ID.U:
    case TAG_ID.EM:
    case TAG_ID.TT:
    case TAG_ID.BIG:
    case TAG_ID.CODE:
    case TAG_ID.FONT:
    case TAG_ID.SMALL:
    case TAG_ID.STRIKE:
    case TAG_ID.STRONG: {
      bStartTagInBody(p, token);
      break;
    }
    case TAG_ID.A: {
      aStartTagInBody(p, token);
      break;
    }
    case TAG_ID.H1:
    case TAG_ID.H2:
    case TAG_ID.H3:
    case TAG_ID.H4:
    case TAG_ID.H5:
    case TAG_ID.H6: {
      numberedHeaderStartTagInBody(p, token);
      break;
    }
    case TAG_ID.P:
    case TAG_ID.DL:
    case TAG_ID.OL:
    case TAG_ID.UL:
    case TAG_ID.DIV:
    case TAG_ID.DIR:
    case TAG_ID.NAV:
    case TAG_ID.MAIN:
    case TAG_ID.MENU:
    case TAG_ID.ASIDE:
    case TAG_ID.CENTER:
    case TAG_ID.FIGURE:
    case TAG_ID.FOOTER:
    case TAG_ID.HEADER:
    case TAG_ID.HGROUP:
    case TAG_ID.DIALOG:
    case TAG_ID.DETAILS:
    case TAG_ID.ADDRESS:
    case TAG_ID.ARTICLE:
    case TAG_ID.SEARCH:
    case TAG_ID.SECTION:
    case TAG_ID.SUMMARY:
    case TAG_ID.FIELDSET:
    case TAG_ID.BLOCKQUOTE:
    case TAG_ID.FIGCAPTION: {
      addressStartTagInBody(p, token);
      break;
    }
    case TAG_ID.LI:
    case TAG_ID.DD:
    case TAG_ID.DT: {
      listItemStartTagInBody(p, token);
      break;
    }
    case TAG_ID.BR:
    case TAG_ID.IMG:
    case TAG_ID.WBR:
    case TAG_ID.AREA:
    case TAG_ID.EMBED:
    case TAG_ID.KEYGEN: {
      areaStartTagInBody(p, token);
      break;
    }
    case TAG_ID.HR: {
      hrStartTagInBody(p, token);
      break;
    }
    case TAG_ID.RB:
    case TAG_ID.RTC: {
      rbStartTagInBody(p, token);
      break;
    }
    case TAG_ID.RT:
    case TAG_ID.RP: {
      rtStartTagInBody(p, token);
      break;
    }
    case TAG_ID.PRE:
    case TAG_ID.LISTING: {
      preStartTagInBody(p, token);
      break;
    }
    case TAG_ID.XMP: {
      xmpStartTagInBody(p, token);
      break;
    }
    case TAG_ID.SVG: {
      svgStartTagInBody(p, token);
      break;
    }
    case TAG_ID.HTML: {
      htmlStartTagInBody(p, token);
      break;
    }
    case TAG_ID.BASE:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.STYLE:
    case TAG_ID.TITLE:
    case TAG_ID.SCRIPT:
    case TAG_ID.BGSOUND:
    case TAG_ID.BASEFONT:
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    case TAG_ID.BODY: {
      bodyStartTagInBody(p, token);
      break;
    }
    case TAG_ID.FORM: {
      formStartTagInBody(p, token);
      break;
    }
    case TAG_ID.NOBR: {
      nobrStartTagInBody(p, token);
      break;
    }
    case TAG_ID.MATH: {
      mathStartTagInBody(p, token);
      break;
    }
    case TAG_ID.TABLE: {
      tableStartTagInBody(p, token);
      break;
    }
    case TAG_ID.INPUT: {
      inputStartTagInBody(p, token);
      break;
    }
    case TAG_ID.PARAM:
    case TAG_ID.TRACK:
    case TAG_ID.SOURCE: {
      paramStartTagInBody(p, token);
      break;
    }
    case TAG_ID.IMAGE: {
      imageStartTagInBody(p, token);
      break;
    }
    case TAG_ID.BUTTON: {
      buttonStartTagInBody(p, token);
      break;
    }
    case TAG_ID.APPLET:
    case TAG_ID.OBJECT:
    case TAG_ID.MARQUEE: {
      appletStartTagInBody(p, token);
      break;
    }
    case TAG_ID.IFRAME: {
      iframeStartTagInBody(p, token);
      break;
    }
    case TAG_ID.SELECT: {
      selectStartTagInBody(p, token);
      break;
    }
    case TAG_ID.OPTION:
    case TAG_ID.OPTGROUP: {
      optgroupStartTagInBody(p, token);
      break;
    }
    case TAG_ID.NOEMBED:
    case TAG_ID.NOFRAMES: {
      rawTextStartTagInBody(p, token);
      break;
    }
    case TAG_ID.FRAMESET: {
      framesetStartTagInBody(p, token);
      break;
    }
    case TAG_ID.TEXTAREA: {
      textareaStartTagInBody(p, token);
      break;
    }
    case TAG_ID.NOSCRIPT: {
      if (p.options.scriptingEnabled) {
        rawTextStartTagInBody(p, token);
      } else {
        genericStartTagInBody(p, token);
      }
      break;
    }
    case TAG_ID.PLAINTEXT: {
      plaintextStartTagInBody(p, token);
      break;
    }
    case TAG_ID.COL:
    case TAG_ID.TH:
    case TAG_ID.TD:
    case TAG_ID.TR:
    case TAG_ID.HEAD:
    case TAG_ID.FRAME:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD:
    case TAG_ID.CAPTION:
    case TAG_ID.COLGROUP: {
      break;
    }
    default: {
      genericStartTagInBody(p, token);
    }
  }
}
function bodyEndTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.BODY)) {
    p.insertionMode = InsertionMode.AFTER_BODY;
    if (p.options.sourceCodeLocationInfo) {
      const bodyElement = p.openElements.tryPeekProperlyNestedBodyElement();
      if (bodyElement) {
        p._setEndLocation(bodyElement, token);
      }
    }
  }
}
function htmlEndTagInBody(p, token) {
  if (p.openElements.hasInScope(TAG_ID.BODY)) {
    p.insertionMode = InsertionMode.AFTER_BODY;
    endTagAfterBody(p, token);
  }
}
function addressEndTagInBody(p, token) {
  const tn = token.tagID;
  if (p.openElements.hasInScope(tn)) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilTagNamePopped(tn);
  }
}
function formEndTagInBody(p) {
  const inTemplate = p.openElements.tmplCount > 0;
  const { formElement } = p;
  if (!inTemplate) {
    p.formElement = null;
  }
  if ((formElement || inTemplate) && p.openElements.hasInScope(TAG_ID.FORM)) {
    p.openElements.generateImpliedEndTags();
    if (inTemplate) {
      p.openElements.popUntilTagNamePopped(TAG_ID.FORM);
    } else if (formElement) {
      p.openElements.remove(formElement);
    }
  }
}
function pEndTagInBody(p) {
  if (!p.openElements.hasInButtonScope(TAG_ID.P)) {
    p._insertFakeElement(TAG_NAMES.P, TAG_ID.P);
  }
  p._closePElement();
}
function liEndTagInBody(p) {
  if (p.openElements.hasInListItemScope(TAG_ID.LI)) {
    p.openElements.generateImpliedEndTagsWithExclusion(TAG_ID.LI);
    p.openElements.popUntilTagNamePopped(TAG_ID.LI);
  }
}
function ddEndTagInBody(p, token) {
  const tn = token.tagID;
  if (p.openElements.hasInScope(tn)) {
    p.openElements.generateImpliedEndTagsWithExclusion(tn);
    p.openElements.popUntilTagNamePopped(tn);
  }
}
function numberedHeaderEndTagInBody(p) {
  if (p.openElements.hasNumberedHeaderInScope()) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilNumberedHeaderPopped();
  }
}
function appletEndTagInBody(p, token) {
  const tn = token.tagID;
  if (p.openElements.hasInScope(tn)) {
    p.openElements.generateImpliedEndTags();
    p.openElements.popUntilTagNamePopped(tn);
    p.activeFormattingElements.clearToLastMarker();
  }
}
function brEndTagInBody(p) {
  p._reconstructActiveFormattingElements();
  p._insertFakeElement(TAG_NAMES.BR, TAG_ID.BR);
  p.openElements.pop();
  p.framesetOk = false;
}
function genericEndTagInBody(p, token) {
  const tn = token.tagName;
  const tid = token.tagID;
  for (let i = p.openElements.stackTop; i > 0; i--) {
    const element = p.openElements.items[i];
    const elementId = p.openElements.tagIDs[i];
    if (tid === elementId && (tid !== TAG_ID.UNKNOWN || p.treeAdapter.getTagName(element) === tn)) {
      p.openElements.generateImpliedEndTagsWithExclusion(tid);
      if (p.openElements.stackTop >= i)
        p.openElements.shortenToLength(i);
      break;
    }
    if (p._isSpecialElement(element, elementId)) {
      break;
    }
  }
}
function endTagInBody(p, token) {
  switch (token.tagID) {
    case TAG_ID.A:
    case TAG_ID.B:
    case TAG_ID.I:
    case TAG_ID.S:
    case TAG_ID.U:
    case TAG_ID.EM:
    case TAG_ID.TT:
    case TAG_ID.BIG:
    case TAG_ID.CODE:
    case TAG_ID.FONT:
    case TAG_ID.NOBR:
    case TAG_ID.SMALL:
    case TAG_ID.STRIKE:
    case TAG_ID.STRONG: {
      callAdoptionAgency(p, token);
      break;
    }
    case TAG_ID.P: {
      pEndTagInBody(p);
      break;
    }
    case TAG_ID.DL:
    case TAG_ID.UL:
    case TAG_ID.OL:
    case TAG_ID.DIR:
    case TAG_ID.DIV:
    case TAG_ID.NAV:
    case TAG_ID.PRE:
    case TAG_ID.MAIN:
    case TAG_ID.MENU:
    case TAG_ID.ASIDE:
    case TAG_ID.BUTTON:
    case TAG_ID.CENTER:
    case TAG_ID.FIGURE:
    case TAG_ID.FOOTER:
    case TAG_ID.HEADER:
    case TAG_ID.HGROUP:
    case TAG_ID.DIALOG:
    case TAG_ID.ADDRESS:
    case TAG_ID.ARTICLE:
    case TAG_ID.DETAILS:
    case TAG_ID.SEARCH:
    case TAG_ID.SECTION:
    case TAG_ID.SUMMARY:
    case TAG_ID.LISTING:
    case TAG_ID.FIELDSET:
    case TAG_ID.BLOCKQUOTE:
    case TAG_ID.FIGCAPTION: {
      addressEndTagInBody(p, token);
      break;
    }
    case TAG_ID.LI: {
      liEndTagInBody(p);
      break;
    }
    case TAG_ID.DD:
    case TAG_ID.DT: {
      ddEndTagInBody(p, token);
      break;
    }
    case TAG_ID.H1:
    case TAG_ID.H2:
    case TAG_ID.H3:
    case TAG_ID.H4:
    case TAG_ID.H5:
    case TAG_ID.H6: {
      numberedHeaderEndTagInBody(p);
      break;
    }
    case TAG_ID.BR: {
      brEndTagInBody(p);
      break;
    }
    case TAG_ID.BODY: {
      bodyEndTagInBody(p, token);
      break;
    }
    case TAG_ID.HTML: {
      htmlEndTagInBody(p, token);
      break;
    }
    case TAG_ID.FORM: {
      formEndTagInBody(p);
      break;
    }
    case TAG_ID.APPLET:
    case TAG_ID.OBJECT:
    case TAG_ID.MARQUEE: {
      appletEndTagInBody(p, token);
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default: {
      genericEndTagInBody(p, token);
    }
  }
}
function eofInBody(p, token) {
  if (p.tmplInsertionModeStack.length > 0) {
    eofInTemplate(p, token);
  } else {
    stopParsing(p, token);
  }
}
function endTagInText(p, token) {
  var _a2;
  if (token.tagID === TAG_ID.SCRIPT) {
    (_a2 = p.scriptHandler) === null || _a2 === void 0 ? void 0 : _a2.call(p, p.openElements.current);
  }
  p.openElements.pop();
  p.insertionMode = p.originalInsertionMode;
}
function eofInText(p, token) {
  p._err(token, ERR.eofInElementThatCanContainOnlyText);
  p.openElements.pop();
  p.insertionMode = p.originalInsertionMode;
  p.onEof(token);
}
function characterInTable(p, token) {
  if (TABLE_STRUCTURE_TAGS.has(p.openElements.currentTagId)) {
    p.pendingCharacterTokens.length = 0;
    p.hasNonWhitespacePendingCharacterToken = false;
    p.originalInsertionMode = p.insertionMode;
    p.insertionMode = InsertionMode.IN_TABLE_TEXT;
    switch (token.type) {
      case TokenType.CHARACTER: {
        characterInTableText(p, token);
        break;
      }
      case TokenType.WHITESPACE_CHARACTER: {
        whitespaceCharacterInTableText(p, token);
        break;
      }
    }
  } else {
    tokenInTable(p, token);
  }
}
function captionStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p.activeFormattingElements.insertMarker();
  p._insertElement(token, NS.HTML);
  p.insertionMode = InsertionMode.IN_CAPTION;
}
function colgroupStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertElement(token, NS.HTML);
  p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
}
function colStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertFakeElement(TAG_NAMES.COLGROUP, TAG_ID.COLGROUP);
  p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
  startTagInColumnGroup(p, token);
}
function tbodyStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertElement(token, NS.HTML);
  p.insertionMode = InsertionMode.IN_TABLE_BODY;
}
function tdStartTagInTable(p, token) {
  p.openElements.clearBackToTableContext();
  p._insertFakeElement(TAG_NAMES.TBODY, TAG_ID.TBODY);
  p.insertionMode = InsertionMode.IN_TABLE_BODY;
  startTagInTableBody(p, token);
}
function tableStartTagInTable(p, token) {
  if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
    p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
    p._resetInsertionMode();
    p._processStartTag(token);
  }
}
function inputStartTagInTable(p, token) {
  if (isHiddenInput(token)) {
    p._appendElement(token, NS.HTML);
  } else {
    tokenInTable(p, token);
  }
  token.ackSelfClosing = true;
}
function formStartTagInTable(p, token) {
  if (!p.formElement && p.openElements.tmplCount === 0) {
    p._insertElement(token, NS.HTML);
    p.formElement = p.openElements.current;
    p.openElements.pop();
  }
}
function startTagInTable(p, token) {
  switch (token.tagID) {
    case TAG_ID.TD:
    case TAG_ID.TH:
    case TAG_ID.TR: {
      tdStartTagInTable(p, token);
      break;
    }
    case TAG_ID.STYLE:
    case TAG_ID.SCRIPT:
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    case TAG_ID.COL: {
      colStartTagInTable(p, token);
      break;
    }
    case TAG_ID.FORM: {
      formStartTagInTable(p, token);
      break;
    }
    case TAG_ID.TABLE: {
      tableStartTagInTable(p, token);
      break;
    }
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      tbodyStartTagInTable(p, token);
      break;
    }
    case TAG_ID.INPUT: {
      inputStartTagInTable(p, token);
      break;
    }
    case TAG_ID.CAPTION: {
      captionStartTagInTable(p, token);
      break;
    }
    case TAG_ID.COLGROUP: {
      colgroupStartTagInTable(p, token);
      break;
    }
    default: {
      tokenInTable(p, token);
    }
  }
}
function endTagInTable(p, token) {
  switch (token.tagID) {
    case TAG_ID.TABLE: {
      if (p.openElements.hasInTableScope(TAG_ID.TABLE)) {
        p.openElements.popUntilTagNamePopped(TAG_ID.TABLE);
        p._resetInsertionMode();
      }
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TBODY:
    case TAG_ID.TD:
    case TAG_ID.TFOOT:
    case TAG_ID.TH:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      break;
    }
    default: {
      tokenInTable(p, token);
    }
  }
}
function tokenInTable(p, token) {
  const savedFosterParentingState = p.fosterParentingEnabled;
  p.fosterParentingEnabled = true;
  modeInBody(p, token);
  p.fosterParentingEnabled = savedFosterParentingState;
}
function whitespaceCharacterInTableText(p, token) {
  p.pendingCharacterTokens.push(token);
}
function characterInTableText(p, token) {
  p.pendingCharacterTokens.push(token);
  p.hasNonWhitespacePendingCharacterToken = true;
}
function tokenInTableText(p, token) {
  let i = 0;
  if (p.hasNonWhitespacePendingCharacterToken) {
    for (; i < p.pendingCharacterTokens.length; i++) {
      tokenInTable(p, p.pendingCharacterTokens[i]);
    }
  } else {
    for (; i < p.pendingCharacterTokens.length; i++) {
      p._insertCharacters(p.pendingCharacterTokens[i]);
    }
  }
  p.insertionMode = p.originalInsertionMode;
  p._processToken(token);
}
var TABLE_VOID_ELEMENTS = /* @__PURE__ */ new Set([TAG_ID.CAPTION, TAG_ID.COL, TAG_ID.COLGROUP, TAG_ID.TBODY, TAG_ID.TD, TAG_ID.TFOOT, TAG_ID.TH, TAG_ID.THEAD, TAG_ID.TR]);
function startTagInCaption(p, token) {
  const tn = token.tagID;
  if (TABLE_VOID_ELEMENTS.has(tn)) {
    if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
      p.openElements.generateImpliedEndTags();
      p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
      p.activeFormattingElements.clearToLastMarker();
      p.insertionMode = InsertionMode.IN_TABLE;
      startTagInTable(p, token);
    }
  } else {
    startTagInBody(p, token);
  }
}
function endTagInCaption(p, token) {
  const tn = token.tagID;
  switch (tn) {
    case TAG_ID.CAPTION:
    case TAG_ID.TABLE: {
      if (p.openElements.hasInTableScope(TAG_ID.CAPTION)) {
        p.openElements.generateImpliedEndTags();
        p.openElements.popUntilTagNamePopped(TAG_ID.CAPTION);
        p.activeFormattingElements.clearToLastMarker();
        p.insertionMode = InsertionMode.IN_TABLE;
        if (tn === TAG_ID.TABLE) {
          endTagInTable(p, token);
        }
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TBODY:
    case TAG_ID.TD:
    case TAG_ID.TFOOT:
    case TAG_ID.TH:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      break;
    }
    default: {
      endTagInBody(p, token);
    }
  }
}
function startTagInColumnGroup(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.COL: {
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    default: {
      tokenInColumnGroup(p, token);
    }
  }
}
function endTagInColumnGroup(p, token) {
  switch (token.tagID) {
    case TAG_ID.COLGROUP: {
      if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
      }
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    case TAG_ID.COL: {
      break;
    }
    default: {
      tokenInColumnGroup(p, token);
    }
  }
}
function tokenInColumnGroup(p, token) {
  if (p.openElements.currentTagId === TAG_ID.COLGROUP) {
    p.openElements.pop();
    p.insertionMode = InsertionMode.IN_TABLE;
    p._processToken(token);
  }
}
function startTagInTableBody(p, token) {
  switch (token.tagID) {
    case TAG_ID.TR: {
      p.openElements.clearBackToTableBodyContext();
      p._insertElement(token, NS.HTML);
      p.insertionMode = InsertionMode.IN_ROW;
      break;
    }
    case TAG_ID.TH:
    case TAG_ID.TD: {
      p.openElements.clearBackToTableBodyContext();
      p._insertFakeElement(TAG_NAMES.TR, TAG_ID.TR);
      p.insertionMode = InsertionMode.IN_ROW;
      startTagInRow(p, token);
      break;
    }
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      if (p.openElements.hasTableBodyContextInTableScope()) {
        p.openElements.clearBackToTableBodyContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
        startTagInTable(p, token);
      }
      break;
    }
    default: {
      startTagInTable(p, token);
    }
  }
}
function endTagInTableBody(p, token) {
  const tn = token.tagID;
  switch (token.tagID) {
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      if (p.openElements.hasInTableScope(tn)) {
        p.openElements.clearBackToTableBodyContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
      }
      break;
    }
    case TAG_ID.TABLE: {
      if (p.openElements.hasTableBodyContextInTableScope()) {
        p.openElements.clearBackToTableBodyContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE;
        endTagInTable(p, token);
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TD:
    case TAG_ID.TH:
    case TAG_ID.TR: {
      break;
    }
    default: {
      endTagInTable(p, token);
    }
  }
}
function startTagInRow(p, token) {
  switch (token.tagID) {
    case TAG_ID.TH:
    case TAG_ID.TD: {
      p.openElements.clearBackToTableRowContext();
      p._insertElement(token, NS.HTML);
      p.insertionMode = InsertionMode.IN_CELL;
      p.activeFormattingElements.insertMarker();
      break;
    }
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      if (p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
        startTagInTableBody(p, token);
      }
      break;
    }
    default: {
      startTagInTable(p, token);
    }
  }
}
function endTagInRow(p, token) {
  switch (token.tagID) {
    case TAG_ID.TR: {
      if (p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
      }
      break;
    }
    case TAG_ID.TABLE: {
      if (p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
        endTagInTableBody(p, token);
      }
      break;
    }
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      if (p.openElements.hasInTableScope(token.tagID) || p.openElements.hasInTableScope(TAG_ID.TR)) {
        p.openElements.clearBackToTableRowContext();
        p.openElements.pop();
        p.insertionMode = InsertionMode.IN_TABLE_BODY;
        endTagInTableBody(p, token);
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML:
    case TAG_ID.TD:
    case TAG_ID.TH: {
      break;
    }
    default: {
      endTagInTable(p, token);
    }
  }
}
function startTagInCell(p, token) {
  const tn = token.tagID;
  if (TABLE_VOID_ELEMENTS.has(tn)) {
    if (p.openElements.hasInTableScope(TAG_ID.TD) || p.openElements.hasInTableScope(TAG_ID.TH)) {
      p._closeTableCell();
      startTagInRow(p, token);
    }
  } else {
    startTagInBody(p, token);
  }
}
function endTagInCell(p, token) {
  const tn = token.tagID;
  switch (tn) {
    case TAG_ID.TD:
    case TAG_ID.TH: {
      if (p.openElements.hasInTableScope(tn)) {
        p.openElements.generateImpliedEndTags();
        p.openElements.popUntilTagNamePopped(tn);
        p.activeFormattingElements.clearToLastMarker();
        p.insertionMode = InsertionMode.IN_ROW;
      }
      break;
    }
    case TAG_ID.TABLE:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD:
    case TAG_ID.TR: {
      if (p.openElements.hasInTableScope(tn)) {
        p._closeTableCell();
        endTagInRow(p, token);
      }
      break;
    }
    case TAG_ID.BODY:
    case TAG_ID.CAPTION:
    case TAG_ID.COL:
    case TAG_ID.COLGROUP:
    case TAG_ID.HTML: {
      break;
    }
    default: {
      endTagInBody(p, token);
    }
  }
}
function startTagInSelect(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.OPTION: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      p._insertElement(token, NS.HTML);
      break;
    }
    case TAG_ID.OPTGROUP: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      if (p.openElements.currentTagId === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      p._insertElement(token, NS.HTML);
      break;
    }
    case TAG_ID.HR: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      if (p.openElements.currentTagId === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.INPUT:
    case TAG_ID.KEYGEN:
    case TAG_ID.TEXTAREA:
    case TAG_ID.SELECT: {
      if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
        p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
        p._resetInsertionMode();
        if (token.tagID !== TAG_ID.SELECT) {
          p._processStartTag(token);
        }
      }
      break;
    }
    case TAG_ID.SCRIPT:
    case TAG_ID.TEMPLATE: {
      startTagInHead(p, token);
      break;
    }
    default:
  }
}
function endTagInSelect(p, token) {
  switch (token.tagID) {
    case TAG_ID.OPTGROUP: {
      if (p.openElements.stackTop > 0 && p.openElements.currentTagId === TAG_ID.OPTION && p.openElements.tagIDs[p.openElements.stackTop - 1] === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      if (p.openElements.currentTagId === TAG_ID.OPTGROUP) {
        p.openElements.pop();
      }
      break;
    }
    case TAG_ID.OPTION: {
      if (p.openElements.currentTagId === TAG_ID.OPTION) {
        p.openElements.pop();
      }
      break;
    }
    case TAG_ID.SELECT: {
      if (p.openElements.hasInSelectScope(TAG_ID.SELECT)) {
        p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
        p._resetInsertionMode();
      }
      break;
    }
    case TAG_ID.TEMPLATE: {
      templateEndTagInHead(p, token);
      break;
    }
    default:
  }
}
function startTagInSelectInTable(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
    p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
    p._resetInsertionMode();
    p._processStartTag(token);
  } else {
    startTagInSelect(p, token);
  }
}
function endTagInSelectInTable(p, token) {
  const tn = token.tagID;
  if (tn === TAG_ID.CAPTION || tn === TAG_ID.TABLE || tn === TAG_ID.TBODY || tn === TAG_ID.TFOOT || tn === TAG_ID.THEAD || tn === TAG_ID.TR || tn === TAG_ID.TD || tn === TAG_ID.TH) {
    if (p.openElements.hasInTableScope(tn)) {
      p.openElements.popUntilTagNamePopped(TAG_ID.SELECT);
      p._resetInsertionMode();
      p.onEndTag(token);
    }
  } else {
    endTagInSelect(p, token);
  }
}
function startTagInTemplate(p, token) {
  switch (token.tagID) {
    // First, handle tags that can start without a mode change
    case TAG_ID.BASE:
    case TAG_ID.BASEFONT:
    case TAG_ID.BGSOUND:
    case TAG_ID.LINK:
    case TAG_ID.META:
    case TAG_ID.NOFRAMES:
    case TAG_ID.SCRIPT:
    case TAG_ID.STYLE:
    case TAG_ID.TEMPLATE:
    case TAG_ID.TITLE: {
      startTagInHead(p, token);
      break;
    }
    // Re-process the token in the appropriate mode
    case TAG_ID.CAPTION:
    case TAG_ID.COLGROUP:
    case TAG_ID.TBODY:
    case TAG_ID.TFOOT:
    case TAG_ID.THEAD: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_TABLE;
      p.insertionMode = InsertionMode.IN_TABLE;
      startTagInTable(p, token);
      break;
    }
    case TAG_ID.COL: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_COLUMN_GROUP;
      p.insertionMode = InsertionMode.IN_COLUMN_GROUP;
      startTagInColumnGroup(p, token);
      break;
    }
    case TAG_ID.TR: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_TABLE_BODY;
      p.insertionMode = InsertionMode.IN_TABLE_BODY;
      startTagInTableBody(p, token);
      break;
    }
    case TAG_ID.TD:
    case TAG_ID.TH: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_ROW;
      p.insertionMode = InsertionMode.IN_ROW;
      startTagInRow(p, token);
      break;
    }
    default: {
      p.tmplInsertionModeStack[0] = InsertionMode.IN_BODY;
      p.insertionMode = InsertionMode.IN_BODY;
      startTagInBody(p, token);
    }
  }
}
function endTagInTemplate(p, token) {
  if (token.tagID === TAG_ID.TEMPLATE) {
    templateEndTagInHead(p, token);
  }
}
function eofInTemplate(p, token) {
  if (p.openElements.tmplCount > 0) {
    p.openElements.popUntilTagNamePopped(TAG_ID.TEMPLATE);
    p.activeFormattingElements.clearToLastMarker();
    p.tmplInsertionModeStack.shift();
    p._resetInsertionMode();
    p.onEof(token);
  } else {
    stopParsing(p, token);
  }
}
function startTagAfterBody(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    startTagInBody(p, token);
  } else {
    tokenAfterBody(p, token);
  }
}
function endTagAfterBody(p, token) {
  var _a2;
  if (token.tagID === TAG_ID.HTML) {
    if (!p.fragmentContext) {
      p.insertionMode = InsertionMode.AFTER_AFTER_BODY;
    }
    if (p.options.sourceCodeLocationInfo && p.openElements.tagIDs[0] === TAG_ID.HTML) {
      p._setEndLocation(p.openElements.items[0], token);
      const bodyElement = p.openElements.items[1];
      if (bodyElement && !((_a2 = p.treeAdapter.getNodeSourceCodeLocation(bodyElement)) === null || _a2 === void 0 ? void 0 : _a2.endTag)) {
        p._setEndLocation(bodyElement, token);
      }
    }
  } else {
    tokenAfterBody(p, token);
  }
}
function tokenAfterBody(p, token) {
  p.insertionMode = InsertionMode.IN_BODY;
  modeInBody(p, token);
}
function startTagInFrameset(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.FRAMESET: {
      p._insertElement(token, NS.HTML);
      break;
    }
    case TAG_ID.FRAME: {
      p._appendElement(token, NS.HTML);
      token.ackSelfClosing = true;
      break;
    }
    case TAG_ID.NOFRAMES: {
      startTagInHead(p, token);
      break;
    }
    default:
  }
}
function endTagInFrameset(p, token) {
  if (token.tagID === TAG_ID.FRAMESET && !p.openElements.isRootHtmlElementCurrent()) {
    p.openElements.pop();
    if (!p.fragmentContext && p.openElements.currentTagId !== TAG_ID.FRAMESET) {
      p.insertionMode = InsertionMode.AFTER_FRAMESET;
    }
  }
}
function startTagAfterFrameset(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.NOFRAMES: {
      startTagInHead(p, token);
      break;
    }
    default:
  }
}
function endTagAfterFrameset(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    p.insertionMode = InsertionMode.AFTER_AFTER_FRAMESET;
  }
}
function startTagAfterAfterBody(p, token) {
  if (token.tagID === TAG_ID.HTML) {
    startTagInBody(p, token);
  } else {
    tokenAfterAfterBody(p, token);
  }
}
function tokenAfterAfterBody(p, token) {
  p.insertionMode = InsertionMode.IN_BODY;
  modeInBody(p, token);
}
function startTagAfterAfterFrameset(p, token) {
  switch (token.tagID) {
    case TAG_ID.HTML: {
      startTagInBody(p, token);
      break;
    }
    case TAG_ID.NOFRAMES: {
      startTagInHead(p, token);
      break;
    }
    default:
  }
}
function nullCharacterInForeignContent(p, token) {
  token.chars = REPLACEMENT_CHARACTER;
  p._insertCharacters(token);
}
function characterInForeignContent(p, token) {
  p._insertCharacters(token);
  p.framesetOk = false;
}
function popUntilHtmlOrIntegrationPoint(p) {
  while (p.treeAdapter.getNamespaceURI(p.openElements.current) !== NS.HTML && !p._isIntegrationPoint(p.openElements.currentTagId, p.openElements.current)) {
    p.openElements.pop();
  }
}
function startTagInForeignContent(p, token) {
  if (causesExit(token)) {
    popUntilHtmlOrIntegrationPoint(p);
    p._startTagOutsideForeignContent(token);
  } else {
    const current = p._getAdjustedCurrentElement();
    const currentNs = p.treeAdapter.getNamespaceURI(current);
    if (currentNs === NS.MATHML) {
      adjustTokenMathMLAttrs(token);
    } else if (currentNs === NS.SVG) {
      adjustTokenSVGTagName(token);
      adjustTokenSVGAttrs(token);
    }
    adjustTokenXMLAttrs(token);
    if (token.selfClosing) {
      p._appendElement(token, currentNs);
    } else {
      p._insertElement(token, currentNs);
    }
    token.ackSelfClosing = true;
  }
}
function endTagInForeignContent(p, token) {
  if (token.tagID === TAG_ID.P || token.tagID === TAG_ID.BR) {
    popUntilHtmlOrIntegrationPoint(p);
    p._endTagOutsideForeignContent(token);
    return;
  }
  for (let i = p.openElements.stackTop; i > 0; i--) {
    const element = p.openElements.items[i];
    if (p.treeAdapter.getNamespaceURI(element) === NS.HTML) {
      p._endTagOutsideForeignContent(token);
      break;
    }
    const tagName = p.treeAdapter.getTagName(element);
    if (tagName.toLowerCase() === token.tagName) {
      token.tagName = tagName;
      p.openElements.shortenToLength(i);
      break;
    }
  }
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/serializer/index.js
var VOID_ELEMENTS = /* @__PURE__ */ new Set([
  TAG_NAMES.AREA,
  TAG_NAMES.BASE,
  TAG_NAMES.BASEFONT,
  TAG_NAMES.BGSOUND,
  TAG_NAMES.BR,
  TAG_NAMES.COL,
  TAG_NAMES.EMBED,
  TAG_NAMES.FRAME,
  TAG_NAMES.HR,
  TAG_NAMES.IMG,
  TAG_NAMES.INPUT,
  TAG_NAMES.KEYGEN,
  TAG_NAMES.LINK,
  TAG_NAMES.META,
  TAG_NAMES.PARAM,
  TAG_NAMES.SOURCE,
  TAG_NAMES.TRACK,
  TAG_NAMES.WBR
]);
function isVoidElement(node, options) {
  return options.treeAdapter.isElementNode(node) && options.treeAdapter.getNamespaceURI(node) === NS.HTML && VOID_ELEMENTS.has(options.treeAdapter.getTagName(node));
}
var defaultOpts3 = { treeAdapter: defaultTreeAdapter, scriptingEnabled: true };
function serializeOuter(node, options) {
  const opts = { ...defaultOpts3, ...options };
  return serializeNode(node, opts);
}
function serializeChildNodes(parentNode, options) {
  let html3 = "";
  const container = options.treeAdapter.isElementNode(parentNode) && options.treeAdapter.getTagName(parentNode) === TAG_NAMES.TEMPLATE && options.treeAdapter.getNamespaceURI(parentNode) === NS.HTML ? options.treeAdapter.getTemplateContent(parentNode) : parentNode;
  const childNodes = options.treeAdapter.getChildNodes(container);
  if (childNodes) {
    for (const currentNode of childNodes) {
      html3 += serializeNode(currentNode, options);
    }
  }
  return html3;
}
function serializeNode(node, options) {
  if (options.treeAdapter.isElementNode(node)) {
    return serializeElement(node, options);
  }
  if (options.treeAdapter.isTextNode(node)) {
    return serializeTextNode(node, options);
  }
  if (options.treeAdapter.isCommentNode(node)) {
    return serializeCommentNode(node, options);
  }
  if (options.treeAdapter.isDocumentTypeNode(node)) {
    return serializeDocumentTypeNode(node, options);
  }
  return "";
}
function serializeElement(node, options) {
  const tn = options.treeAdapter.getTagName(node);
  return `<${tn}${serializeAttributes(node, options)}>${isVoidElement(node, options) ? "" : `${serializeChildNodes(node, options)}</${tn}>`}`;
}
function serializeAttributes(node, { treeAdapter }) {
  let html3 = "";
  for (const attr2 of treeAdapter.getAttrList(node)) {
    html3 += " ";
    if (attr2.namespace) {
      switch (attr2.namespace) {
        case NS.XML: {
          html3 += `xml:${attr2.name}`;
          break;
        }
        case NS.XMLNS: {
          if (attr2.name !== "xmlns") {
            html3 += "xmlns:";
          }
          html3 += attr2.name;
          break;
        }
        case NS.XLINK: {
          html3 += `xlink:${attr2.name}`;
          break;
        }
        default: {
          html3 += `${attr2.prefix}:${attr2.name}`;
        }
      }
    } else {
      html3 += attr2.name;
    }
    html3 += `="${escapeAttribute(attr2.value)}"`;
  }
  return html3;
}
function serializeTextNode(node, options) {
  const { treeAdapter } = options;
  const content = treeAdapter.getTextNodeContent(node);
  const parent2 = treeAdapter.getParentNode(node);
  const parentTn = parent2 && treeAdapter.isElementNode(parent2) && treeAdapter.getTagName(parent2);
  return parentTn && treeAdapter.getNamespaceURI(parent2) === NS.HTML && hasUnescapedText(parentTn, options.scriptingEnabled) ? content : escapeText(content);
}
function serializeCommentNode(node, { treeAdapter }) {
  return `<!--${treeAdapter.getCommentNodeContent(node)}-->`;
}
function serializeDocumentTypeNode(node, { treeAdapter }) {
  return `<!DOCTYPE ${treeAdapter.getDocumentTypeNodeName(node)}>`;
}

// node_modules/.pnpm/parse5@7.2.1/node_modules/parse5/dist/index.js
function parse6(html3, options) {
  return Parser.parse(html3, options);
}
function parseFragment(fragmentContext, html3, options) {
  if (typeof fragmentContext === "string") {
    options = html3;
    html3 = fragmentContext;
    fragmentContext = null;
  }
  const parser = Parser.getFragmentParser(fragmentContext, options);
  parser.tokenizer.write(html3, true);
  return parser.getFragment();
}

// node_modules/.pnpm/parse5-htmlparser2-tree-adapter@7.1.0/node_modules/parse5-htmlparser2-tree-adapter/dist/index.js
function enquoteDoctypeId(id) {
  const quote = id.includes('"') ? "'" : '"';
  return quote + id + quote;
}
function serializeDoctypeContent(name, publicId, systemId) {
  let str = "!DOCTYPE ";
  if (name) {
    str += name;
  }
  if (publicId) {
    str += ` PUBLIC ${enquoteDoctypeId(publicId)}`;
  } else if (systemId) {
    str += " SYSTEM";
  }
  if (systemId) {
    str += ` ${enquoteDoctypeId(systemId)}`;
  }
  return str;
}
var adapter = {
  // Re-exports from domhandler
  isCommentNode: isComment,
  isElementNode: isTag2,
  isTextNode: isText,
  //Node construction
  createDocument() {
    const node = new Document([]);
    node["x-mode"] = html_exports.DOCUMENT_MODE.NO_QUIRKS;
    return node;
  },
  createDocumentFragment() {
    return new Document([]);
  },
  createElement(tagName, namespaceURI, attrs) {
    const attribs = /* @__PURE__ */ Object.create(null);
    const attribsNamespace = /* @__PURE__ */ Object.create(null);
    const attribsPrefix = /* @__PURE__ */ Object.create(null);
    for (let i = 0; i < attrs.length; i++) {
      const attrName = attrs[i].name;
      attribs[attrName] = attrs[i].value;
      attribsNamespace[attrName] = attrs[i].namespace;
      attribsPrefix[attrName] = attrs[i].prefix;
    }
    const node = new Element(tagName, attribs, []);
    node.namespace = namespaceURI;
    node["x-attribsNamespace"] = attribsNamespace;
    node["x-attribsPrefix"] = attribsPrefix;
    return node;
  },
  createCommentNode(data2) {
    return new Comment2(data2);
  },
  createTextNode(value) {
    return new Text2(value);
  },
  //Tree mutation
  appendChild(parentNode, newNode) {
    const prev2 = parentNode.children[parentNode.children.length - 1];
    if (prev2) {
      prev2.next = newNode;
      newNode.prev = prev2;
    }
    parentNode.children.push(newNode);
    newNode.parent = parentNode;
  },
  insertBefore(parentNode, newNode, referenceNode) {
    const insertionIdx = parentNode.children.indexOf(referenceNode);
    const { prev: prev2 } = referenceNode;
    if (prev2) {
      prev2.next = newNode;
      newNode.prev = prev2;
    }
    referenceNode.prev = newNode;
    newNode.next = referenceNode;
    parentNode.children.splice(insertionIdx, 0, newNode);
    newNode.parent = parentNode;
  },
  setTemplateContent(templateElement, contentElement) {
    adapter.appendChild(templateElement, contentElement);
  },
  getTemplateContent(templateElement) {
    return templateElement.children[0];
  },
  setDocumentType(document2, name, publicId, systemId) {
    const data2 = serializeDoctypeContent(name, publicId, systemId);
    let doctypeNode = document2.children.find((node) => isDirective(node) && node.name === "!doctype");
    if (doctypeNode) {
      doctypeNode.data = data2 !== null && data2 !== void 0 ? data2 : null;
    } else {
      doctypeNode = new ProcessingInstruction("!doctype", data2);
      adapter.appendChild(document2, doctypeNode);
    }
    doctypeNode["x-name"] = name;
    doctypeNode["x-publicId"] = publicId;
    doctypeNode["x-systemId"] = systemId;
  },
  setDocumentMode(document2, mode) {
    document2["x-mode"] = mode;
  },
  getDocumentMode(document2) {
    return document2["x-mode"];
  },
  detachNode(node) {
    if (node.parent) {
      const idx = node.parent.children.indexOf(node);
      const { prev: prev2, next: next2 } = node;
      node.prev = null;
      node.next = null;
      if (prev2) {
        prev2.next = next2;
      }
      if (next2) {
        next2.prev = prev2;
      }
      node.parent.children.splice(idx, 1);
      node.parent = null;
    }
  },
  insertText(parentNode, text4) {
    const lastChild = parentNode.children[parentNode.children.length - 1];
    if (lastChild && isText(lastChild)) {
      lastChild.data += text4;
    } else {
      adapter.appendChild(parentNode, adapter.createTextNode(text4));
    }
  },
  insertTextBefore(parentNode, text4, referenceNode) {
    const prevNode = parentNode.children[parentNode.children.indexOf(referenceNode) - 1];
    if (prevNode && isText(prevNode)) {
      prevNode.data += text4;
    } else {
      adapter.insertBefore(parentNode, adapter.createTextNode(text4), referenceNode);
    }
  },
  adoptAttributes(recipient, attrs) {
    for (let i = 0; i < attrs.length; i++) {
      const attrName = attrs[i].name;
      if (recipient.attribs[attrName] === void 0) {
        recipient.attribs[attrName] = attrs[i].value;
        recipient["x-attribsNamespace"][attrName] = attrs[i].namespace;
        recipient["x-attribsPrefix"][attrName] = attrs[i].prefix;
      }
    }
  },
  //Tree traversing
  getFirstChild(node) {
    return node.children[0];
  },
  getChildNodes(node) {
    return node.children;
  },
  getParentNode(node) {
    return node.parent;
  },
  getAttrList(element) {
    return element.attributes;
  },
  //Node data
  getTagName(element) {
    return element.name;
  },
  getNamespaceURI(element) {
    return element.namespace;
  },
  getTextNodeContent(textNode) {
    return textNode.data;
  },
  getCommentNodeContent(commentNode) {
    return commentNode.data;
  },
  getDocumentTypeNodeName(doctypeNode) {
    var _a2;
    return (_a2 = doctypeNode["x-name"]) !== null && _a2 !== void 0 ? _a2 : "";
  },
  getDocumentTypeNodePublicId(doctypeNode) {
    var _a2;
    return (_a2 = doctypeNode["x-publicId"]) !== null && _a2 !== void 0 ? _a2 : "";
  },
  getDocumentTypeNodeSystemId(doctypeNode) {
    var _a2;
    return (_a2 = doctypeNode["x-systemId"]) !== null && _a2 !== void 0 ? _a2 : "";
  },
  //Node types
  isDocumentTypeNode(node) {
    return isDirective(node) && node.name === "!doctype";
  },
  // Source code location
  setNodeSourceCodeLocation(node, location) {
    if (location) {
      node.startIndex = location.startOffset;
      node.endIndex = location.endOffset;
    }
    node.sourceCodeLocation = location;
  },
  getNodeSourceCodeLocation(node) {
    return node.sourceCodeLocation;
  },
  updateNodeSourceCodeLocation(node, endLocation) {
    if (endLocation.endOffset != null)
      node.endIndex = endLocation.endOffset;
    node.sourceCodeLocation = {
      ...node.sourceCodeLocation,
      ...endLocation
    };
  }
};

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/parsers/parse5-adapter.js
function parseWithParse5(content, options, isDocument2, context) {
  const opts = {
    scriptingEnabled: typeof options.scriptingEnabled === "boolean" ? options.scriptingEnabled : true,
    treeAdapter: adapter,
    sourceCodeLocationInfo: options.sourceCodeLocationInfo
  };
  return isDocument2 ? parse6(content, opts) : parseFragment(context, content, opts);
}
var renderOpts = { treeAdapter: adapter };
function renderWithParse5(dom) {
  const nodes = "length" in dom ? dom : [dom];
  for (let index2 = 0; index2 < nodes.length; index2 += 1) {
    const node = nodes[index2];
    if (isDocument(node)) {
      Array.prototype.splice.call(nodes, index2, 1, ...node.children);
    }
  }
  let result = "";
  for (let index2 = 0; index2 < nodes.length; index2 += 1) {
    const node = nodes[index2];
    result += serializeOuter(node, renderOpts);
  }
  return result;
}

// node_modules/.pnpm/htmlparser2@8.0.2/node_modules/htmlparser2/lib/esm/Tokenizer.js
var CharCodes2;
(function(CharCodes3) {
  CharCodes3[CharCodes3["Tab"] = 9] = "Tab";
  CharCodes3[CharCodes3["NewLine"] = 10] = "NewLine";
  CharCodes3[CharCodes3["FormFeed"] = 12] = "FormFeed";
  CharCodes3[CharCodes3["CarriageReturn"] = 13] = "CarriageReturn";
  CharCodes3[CharCodes3["Space"] = 32] = "Space";
  CharCodes3[CharCodes3["ExclamationMark"] = 33] = "ExclamationMark";
  CharCodes3[CharCodes3["Number"] = 35] = "Number";
  CharCodes3[CharCodes3["Amp"] = 38] = "Amp";
  CharCodes3[CharCodes3["SingleQuote"] = 39] = "SingleQuote";
  CharCodes3[CharCodes3["DoubleQuote"] = 34] = "DoubleQuote";
  CharCodes3[CharCodes3["Dash"] = 45] = "Dash";
  CharCodes3[CharCodes3["Slash"] = 47] = "Slash";
  CharCodes3[CharCodes3["Zero"] = 48] = "Zero";
  CharCodes3[CharCodes3["Nine"] = 57] = "Nine";
  CharCodes3[CharCodes3["Semi"] = 59] = "Semi";
  CharCodes3[CharCodes3["Lt"] = 60] = "Lt";
  CharCodes3[CharCodes3["Eq"] = 61] = "Eq";
  CharCodes3[CharCodes3["Gt"] = 62] = "Gt";
  CharCodes3[CharCodes3["Questionmark"] = 63] = "Questionmark";
  CharCodes3[CharCodes3["UpperA"] = 65] = "UpperA";
  CharCodes3[CharCodes3["LowerA"] = 97] = "LowerA";
  CharCodes3[CharCodes3["UpperF"] = 70] = "UpperF";
  CharCodes3[CharCodes3["LowerF"] = 102] = "LowerF";
  CharCodes3[CharCodes3["UpperZ"] = 90] = "UpperZ";
  CharCodes3[CharCodes3["LowerZ"] = 122] = "LowerZ";
  CharCodes3[CharCodes3["LowerX"] = 120] = "LowerX";
  CharCodes3[CharCodes3["OpeningSquareBracket"] = 91] = "OpeningSquareBracket";
})(CharCodes2 || (CharCodes2 = {}));
var State2;
(function(State3) {
  State3[State3["Text"] = 1] = "Text";
  State3[State3["BeforeTagName"] = 2] = "BeforeTagName";
  State3[State3["InTagName"] = 3] = "InTagName";
  State3[State3["InSelfClosingTag"] = 4] = "InSelfClosingTag";
  State3[State3["BeforeClosingTagName"] = 5] = "BeforeClosingTagName";
  State3[State3["InClosingTagName"] = 6] = "InClosingTagName";
  State3[State3["AfterClosingTagName"] = 7] = "AfterClosingTagName";
  State3[State3["BeforeAttributeName"] = 8] = "BeforeAttributeName";
  State3[State3["InAttributeName"] = 9] = "InAttributeName";
  State3[State3["AfterAttributeName"] = 10] = "AfterAttributeName";
  State3[State3["BeforeAttributeValue"] = 11] = "BeforeAttributeValue";
  State3[State3["InAttributeValueDq"] = 12] = "InAttributeValueDq";
  State3[State3["InAttributeValueSq"] = 13] = "InAttributeValueSq";
  State3[State3["InAttributeValueNq"] = 14] = "InAttributeValueNq";
  State3[State3["BeforeDeclaration"] = 15] = "BeforeDeclaration";
  State3[State3["InDeclaration"] = 16] = "InDeclaration";
  State3[State3["InProcessingInstruction"] = 17] = "InProcessingInstruction";
  State3[State3["BeforeComment"] = 18] = "BeforeComment";
  State3[State3["CDATASequence"] = 19] = "CDATASequence";
  State3[State3["InSpecialComment"] = 20] = "InSpecialComment";
  State3[State3["InCommentLike"] = 21] = "InCommentLike";
  State3[State3["BeforeSpecialS"] = 22] = "BeforeSpecialS";
  State3[State3["SpecialStartSequence"] = 23] = "SpecialStartSequence";
  State3[State3["InSpecialTag"] = 24] = "InSpecialTag";
  State3[State3["BeforeEntity"] = 25] = "BeforeEntity";
  State3[State3["BeforeNumericEntity"] = 26] = "BeforeNumericEntity";
  State3[State3["InNamedEntity"] = 27] = "InNamedEntity";
  State3[State3["InNumericEntity"] = 28] = "InNumericEntity";
  State3[State3["InHexEntity"] = 29] = "InHexEntity";
})(State2 || (State2 = {}));
function isWhitespace2(c) {
  return c === CharCodes2.Space || c === CharCodes2.NewLine || c === CharCodes2.Tab || c === CharCodes2.FormFeed || c === CharCodes2.CarriageReturn;
}
function isEndOfTagSection(c) {
  return c === CharCodes2.Slash || c === CharCodes2.Gt || isWhitespace2(c);
}
function isNumber2(c) {
  return c >= CharCodes2.Zero && c <= CharCodes2.Nine;
}
function isASCIIAlpha(c) {
  return c >= CharCodes2.LowerA && c <= CharCodes2.LowerZ || c >= CharCodes2.UpperA && c <= CharCodes2.UpperZ;
}
function isHexDigit(c) {
  return c >= CharCodes2.UpperA && c <= CharCodes2.UpperF || c >= CharCodes2.LowerA && c <= CharCodes2.LowerF;
}
var QuoteType;
(function(QuoteType2) {
  QuoteType2[QuoteType2["NoValue"] = 0] = "NoValue";
  QuoteType2[QuoteType2["Unquoted"] = 1] = "Unquoted";
  QuoteType2[QuoteType2["Single"] = 2] = "Single";
  QuoteType2[QuoteType2["Double"] = 3] = "Double";
})(QuoteType || (QuoteType = {}));
var Sequences = {
  Cdata: new Uint8Array([67, 68, 65, 84, 65, 91]),
  CdataEnd: new Uint8Array([93, 93, 62]),
  CommentEnd: new Uint8Array([45, 45, 62]),
  ScriptEnd: new Uint8Array([60, 47, 115, 99, 114, 105, 112, 116]),
  StyleEnd: new Uint8Array([60, 47, 115, 116, 121, 108, 101]),
  TitleEnd: new Uint8Array([60, 47, 116, 105, 116, 108, 101])
  // `</title`
};
var Tokenizer2 = class {
  constructor({ xmlMode = false, decodeEntities = true }, cbs) {
    this.cbs = cbs;
    this.state = State2.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.baseState = State2.Text;
    this.isSpecial = false;
    this.running = true;
    this.offset = 0;
    this.currentSequence = void 0;
    this.sequenceIndex = 0;
    this.trieIndex = 0;
    this.trieCurrent = 0;
    this.entityResult = 0;
    this.entityExcess = 0;
    this.xmlMode = xmlMode;
    this.decodeEntities = decodeEntities;
    this.entityTrie = xmlMode ? decode_data_xml_default : decode_data_html_default;
  }
  reset() {
    this.state = State2.Text;
    this.buffer = "";
    this.sectionStart = 0;
    this.index = 0;
    this.baseState = State2.Text;
    this.currentSequence = void 0;
    this.running = true;
    this.offset = 0;
  }
  write(chunk) {
    this.offset += this.buffer.length;
    this.buffer = chunk;
    this.parse();
  }
  end() {
    if (this.running)
      this.finish();
  }
  pause() {
    this.running = false;
  }
  resume() {
    this.running = true;
    if (this.index < this.buffer.length + this.offset) {
      this.parse();
    }
  }
  /**
   * The current index within all of the written data.
   */
  getIndex() {
    return this.index;
  }
  /**
   * The start of the current section.
   */
  getSectionStart() {
    return this.sectionStart;
  }
  stateText(c) {
    if (c === CharCodes2.Lt || !this.decodeEntities && this.fastForwardTo(CharCodes2.Lt)) {
      if (this.index > this.sectionStart) {
        this.cbs.ontext(this.sectionStart, this.index);
      }
      this.state = State2.BeforeTagName;
      this.sectionStart = this.index;
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.state = State2.BeforeEntity;
    }
  }
  stateSpecialStartSequence(c) {
    const isEnd = this.sequenceIndex === this.currentSequence.length;
    const isMatch = isEnd ? (
      // If we are at the end of the sequence, make sure the tag name has ended
      isEndOfTagSection(c)
    ) : (
      // Otherwise, do a case-insensitive comparison
      (c | 32) === this.currentSequence[this.sequenceIndex]
    );
    if (!isMatch) {
      this.isSpecial = false;
    } else if (!isEnd) {
      this.sequenceIndex++;
      return;
    }
    this.sequenceIndex = 0;
    this.state = State2.InTagName;
    this.stateInTagName(c);
  }
  /** Look for an end tag. For <title> tags, also decode entities. */
  stateInSpecialTag(c) {
    if (this.sequenceIndex === this.currentSequence.length) {
      if (c === CharCodes2.Gt || isWhitespace2(c)) {
        const endOfText = this.index - this.currentSequence.length;
        if (this.sectionStart < endOfText) {
          const actualIndex = this.index;
          this.index = endOfText;
          this.cbs.ontext(this.sectionStart, endOfText);
          this.index = actualIndex;
        }
        this.isSpecial = false;
        this.sectionStart = endOfText + 2;
        this.stateInClosingTagName(c);
        return;
      }
      this.sequenceIndex = 0;
    }
    if ((c | 32) === this.currentSequence[this.sequenceIndex]) {
      this.sequenceIndex += 1;
    } else if (this.sequenceIndex === 0) {
      if (this.currentSequence === Sequences.TitleEnd) {
        if (this.decodeEntities && c === CharCodes2.Amp) {
          this.state = State2.BeforeEntity;
        }
      } else if (this.fastForwardTo(CharCodes2.Lt)) {
        this.sequenceIndex = 1;
      }
    } else {
      this.sequenceIndex = Number(c === CharCodes2.Lt);
    }
  }
  stateCDATASequence(c) {
    if (c === Sequences.Cdata[this.sequenceIndex]) {
      if (++this.sequenceIndex === Sequences.Cdata.length) {
        this.state = State2.InCommentLike;
        this.currentSequence = Sequences.CdataEnd;
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
      }
    } else {
      this.sequenceIndex = 0;
      this.state = State2.InDeclaration;
      this.stateInDeclaration(c);
    }
  }
  /**
   * When we wait for one specific character, we can speed things up
   * by skipping through the buffer until we find it.
   *
   * @returns Whether the character was found.
   */
  fastForwardTo(c) {
    while (++this.index < this.buffer.length + this.offset) {
      if (this.buffer.charCodeAt(this.index - this.offset) === c) {
        return true;
      }
    }
    this.index = this.buffer.length + this.offset - 1;
    return false;
  }
  /**
   * Comments and CDATA end with `-->` and `]]>`.
   *
   * Their common qualities are:
   * - Their end sequences have a distinct character they start with.
   * - That character is then repeated, so we have to check multiple repeats.
   * - All characters but the start character of the sequence can be skipped.
   */
  stateInCommentLike(c) {
    if (c === this.currentSequence[this.sequenceIndex]) {
      if (++this.sequenceIndex === this.currentSequence.length) {
        if (this.currentSequence === Sequences.CdataEnd) {
          this.cbs.oncdata(this.sectionStart, this.index, 2);
        } else {
          this.cbs.oncomment(this.sectionStart, this.index, 2);
        }
        this.sequenceIndex = 0;
        this.sectionStart = this.index + 1;
        this.state = State2.Text;
      }
    } else if (this.sequenceIndex === 0) {
      if (this.fastForwardTo(this.currentSequence[0])) {
        this.sequenceIndex = 1;
      }
    } else if (c !== this.currentSequence[this.sequenceIndex - 1]) {
      this.sequenceIndex = 0;
    }
  }
  /**
   * HTML only allows ASCII alpha characters (a-z and A-Z) at the beginning of a tag name.
   *
   * XML allows a lot more characters here (@see https://www.w3.org/TR/REC-xml/#NT-NameStartChar).
   * We allow anything that wouldn't end the tag.
   */
  isTagStartChar(c) {
    return this.xmlMode ? !isEndOfTagSection(c) : isASCIIAlpha(c);
  }
  startSpecial(sequence, offset) {
    this.isSpecial = true;
    this.currentSequence = sequence;
    this.sequenceIndex = offset;
    this.state = State2.SpecialStartSequence;
  }
  stateBeforeTagName(c) {
    if (c === CharCodes2.ExclamationMark) {
      this.state = State2.BeforeDeclaration;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Questionmark) {
      this.state = State2.InProcessingInstruction;
      this.sectionStart = this.index + 1;
    } else if (this.isTagStartChar(c)) {
      const lower = c | 32;
      this.sectionStart = this.index;
      if (!this.xmlMode && lower === Sequences.TitleEnd[2]) {
        this.startSpecial(Sequences.TitleEnd, 3);
      } else {
        this.state = !this.xmlMode && lower === Sequences.ScriptEnd[2] ? State2.BeforeSpecialS : State2.InTagName;
      }
    } else if (c === CharCodes2.Slash) {
      this.state = State2.BeforeClosingTagName;
    } else {
      this.state = State2.Text;
      this.stateText(c);
    }
  }
  stateInTagName(c) {
    if (isEndOfTagSection(c)) {
      this.cbs.onopentagname(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State2.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateBeforeClosingTagName(c) {
    if (isWhitespace2(c)) {
    } else if (c === CharCodes2.Gt) {
      this.state = State2.Text;
    } else {
      this.state = this.isTagStartChar(c) ? State2.InClosingTagName : State2.InSpecialComment;
      this.sectionStart = this.index;
    }
  }
  stateInClosingTagName(c) {
    if (c === CharCodes2.Gt || isWhitespace2(c)) {
      this.cbs.onclosetag(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State2.AfterClosingTagName;
      this.stateAfterClosingTagName(c);
    }
  }
  stateAfterClosingTagName(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.state = State2.Text;
      this.baseState = State2.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeAttributeName(c) {
    if (c === CharCodes2.Gt) {
      this.cbs.onopentagend(this.index);
      if (this.isSpecial) {
        this.state = State2.InSpecialTag;
        this.sequenceIndex = 0;
      } else {
        this.state = State2.Text;
      }
      this.baseState = this.state;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.Slash) {
      this.state = State2.InSelfClosingTag;
    } else if (!isWhitespace2(c)) {
      this.state = State2.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateInSelfClosingTag(c) {
    if (c === CharCodes2.Gt) {
      this.cbs.onselfclosingtag(this.index);
      this.state = State2.Text;
      this.baseState = State2.Text;
      this.sectionStart = this.index + 1;
      this.isSpecial = false;
    } else if (!isWhitespace2(c)) {
      this.state = State2.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    }
  }
  stateInAttributeName(c) {
    if (c === CharCodes2.Eq || isEndOfTagSection(c)) {
      this.cbs.onattribname(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.state = State2.AfterAttributeName;
      this.stateAfterAttributeName(c);
    }
  }
  stateAfterAttributeName(c) {
    if (c === CharCodes2.Eq) {
      this.state = State2.BeforeAttributeValue;
    } else if (c === CharCodes2.Slash || c === CharCodes2.Gt) {
      this.cbs.onattribend(QuoteType.NoValue, this.index);
      this.state = State2.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (!isWhitespace2(c)) {
      this.cbs.onattribend(QuoteType.NoValue, this.index);
      this.state = State2.InAttributeName;
      this.sectionStart = this.index;
    }
  }
  stateBeforeAttributeValue(c) {
    if (c === CharCodes2.DoubleQuote) {
      this.state = State2.InAttributeValueDq;
      this.sectionStart = this.index + 1;
    } else if (c === CharCodes2.SingleQuote) {
      this.state = State2.InAttributeValueSq;
      this.sectionStart = this.index + 1;
    } else if (!isWhitespace2(c)) {
      this.sectionStart = this.index;
      this.state = State2.InAttributeValueNq;
      this.stateInAttributeValueNoQuotes(c);
    }
  }
  handleInAttributeValue(c, quote) {
    if (c === quote || !this.decodeEntities && this.fastForwardTo(quote)) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(quote === CharCodes2.DoubleQuote ? QuoteType.Double : QuoteType.Single, this.index);
      this.state = State2.BeforeAttributeName;
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.baseState = this.state;
      this.state = State2.BeforeEntity;
    }
  }
  stateInAttributeValueDoubleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes2.DoubleQuote);
  }
  stateInAttributeValueSingleQuotes(c) {
    this.handleInAttributeValue(c, CharCodes2.SingleQuote);
  }
  stateInAttributeValueNoQuotes(c) {
    if (isWhitespace2(c) || c === CharCodes2.Gt) {
      this.cbs.onattribdata(this.sectionStart, this.index);
      this.sectionStart = -1;
      this.cbs.onattribend(QuoteType.Unquoted, this.index);
      this.state = State2.BeforeAttributeName;
      this.stateBeforeAttributeName(c);
    } else if (this.decodeEntities && c === CharCodes2.Amp) {
      this.baseState = this.state;
      this.state = State2.BeforeEntity;
    }
  }
  stateBeforeDeclaration(c) {
    if (c === CharCodes2.OpeningSquareBracket) {
      this.state = State2.CDATASequence;
      this.sequenceIndex = 0;
    } else {
      this.state = c === CharCodes2.Dash ? State2.BeforeComment : State2.InDeclaration;
    }
  }
  stateInDeclaration(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.ondeclaration(this.sectionStart, this.index);
      this.state = State2.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateInProcessingInstruction(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.onprocessinginstruction(this.sectionStart, this.index);
      this.state = State2.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeComment(c) {
    if (c === CharCodes2.Dash) {
      this.state = State2.InCommentLike;
      this.currentSequence = Sequences.CommentEnd;
      this.sequenceIndex = 2;
      this.sectionStart = this.index + 1;
    } else {
      this.state = State2.InDeclaration;
    }
  }
  stateInSpecialComment(c) {
    if (c === CharCodes2.Gt || this.fastForwardTo(CharCodes2.Gt)) {
      this.cbs.oncomment(this.sectionStart, this.index, 0);
      this.state = State2.Text;
      this.sectionStart = this.index + 1;
    }
  }
  stateBeforeSpecialS(c) {
    const lower = c | 32;
    if (lower === Sequences.ScriptEnd[3]) {
      this.startSpecial(Sequences.ScriptEnd, 4);
    } else if (lower === Sequences.StyleEnd[3]) {
      this.startSpecial(Sequences.StyleEnd, 4);
    } else {
      this.state = State2.InTagName;
      this.stateInTagName(c);
    }
  }
  stateBeforeEntity(c) {
    this.entityExcess = 1;
    this.entityResult = 0;
    if (c === CharCodes2.Number) {
      this.state = State2.BeforeNumericEntity;
    } else if (c === CharCodes2.Amp) {
    } else {
      this.trieIndex = 0;
      this.trieCurrent = this.entityTrie[0];
      this.state = State2.InNamedEntity;
      this.stateInNamedEntity(c);
    }
  }
  stateInNamedEntity(c) {
    this.entityExcess += 1;
    this.trieIndex = determineBranch(this.entityTrie, this.trieCurrent, this.trieIndex + 1, c);
    if (this.trieIndex < 0) {
      this.emitNamedEntity();
      this.index--;
      return;
    }
    this.trieCurrent = this.entityTrie[this.trieIndex];
    const masked = this.trieCurrent & BinTrieFlags.VALUE_LENGTH;
    if (masked) {
      const valueLength = (masked >> 14) - 1;
      if (!this.allowLegacyEntity() && c !== CharCodes2.Semi) {
        this.trieIndex += valueLength;
      } else {
        const entityStart = this.index - this.entityExcess + 1;
        if (entityStart > this.sectionStart) {
          this.emitPartial(this.sectionStart, entityStart);
        }
        this.entityResult = this.trieIndex;
        this.trieIndex += valueLength;
        this.entityExcess = 0;
        this.sectionStart = this.index + 1;
        if (valueLength === 0) {
          this.emitNamedEntity();
        }
      }
    }
  }
  emitNamedEntity() {
    this.state = this.baseState;
    if (this.entityResult === 0) {
      return;
    }
    const valueLength = (this.entityTrie[this.entityResult] & BinTrieFlags.VALUE_LENGTH) >> 14;
    switch (valueLength) {
      case 1: {
        this.emitCodePoint(this.entityTrie[this.entityResult] & ~BinTrieFlags.VALUE_LENGTH);
        break;
      }
      case 2: {
        this.emitCodePoint(this.entityTrie[this.entityResult + 1]);
        break;
      }
      case 3: {
        this.emitCodePoint(this.entityTrie[this.entityResult + 1]);
        this.emitCodePoint(this.entityTrie[this.entityResult + 2]);
      }
    }
  }
  stateBeforeNumericEntity(c) {
    if ((c | 32) === CharCodes2.LowerX) {
      this.entityExcess++;
      this.state = State2.InHexEntity;
    } else {
      this.state = State2.InNumericEntity;
      this.stateInNumericEntity(c);
    }
  }
  emitNumericEntity(strict) {
    const entityStart = this.index - this.entityExcess - 1;
    const numberStart = entityStart + 2 + Number(this.state === State2.InHexEntity);
    if (numberStart !== this.index) {
      if (entityStart > this.sectionStart) {
        this.emitPartial(this.sectionStart, entityStart);
      }
      this.sectionStart = this.index + Number(strict);
      this.emitCodePoint(replaceCodePoint(this.entityResult));
    }
    this.state = this.baseState;
  }
  stateInNumericEntity(c) {
    if (c === CharCodes2.Semi) {
      this.emitNumericEntity(true);
    } else if (isNumber2(c)) {
      this.entityResult = this.entityResult * 10 + (c - CharCodes2.Zero);
      this.entityExcess++;
    } else {
      if (this.allowLegacyEntity()) {
        this.emitNumericEntity(false);
      } else {
        this.state = this.baseState;
      }
      this.index--;
    }
  }
  stateInHexEntity(c) {
    if (c === CharCodes2.Semi) {
      this.emitNumericEntity(true);
    } else if (isNumber2(c)) {
      this.entityResult = this.entityResult * 16 + (c - CharCodes2.Zero);
      this.entityExcess++;
    } else if (isHexDigit(c)) {
      this.entityResult = this.entityResult * 16 + ((c | 32) - CharCodes2.LowerA + 10);
      this.entityExcess++;
    } else {
      if (this.allowLegacyEntity()) {
        this.emitNumericEntity(false);
      } else {
        this.state = this.baseState;
      }
      this.index--;
    }
  }
  allowLegacyEntity() {
    return !this.xmlMode && (this.baseState === State2.Text || this.baseState === State2.InSpecialTag);
  }
  /**
   * Remove data that has already been consumed from the buffer.
   */
  cleanup() {
    if (this.running && this.sectionStart !== this.index) {
      if (this.state === State2.Text || this.state === State2.InSpecialTag && this.sequenceIndex === 0) {
        this.cbs.ontext(this.sectionStart, this.index);
        this.sectionStart = this.index;
      } else if (this.state === State2.InAttributeValueDq || this.state === State2.InAttributeValueSq || this.state === State2.InAttributeValueNq) {
        this.cbs.onattribdata(this.sectionStart, this.index);
        this.sectionStart = this.index;
      }
    }
  }
  shouldContinue() {
    return this.index < this.buffer.length + this.offset && this.running;
  }
  /**
   * Iterates through the buffer, calling the function corresponding to the current state.
   *
   * States that are more likely to be hit are higher up, as a performance improvement.
   */
  parse() {
    while (this.shouldContinue()) {
      const c = this.buffer.charCodeAt(this.index - this.offset);
      switch (this.state) {
        case State2.Text: {
          this.stateText(c);
          break;
        }
        case State2.SpecialStartSequence: {
          this.stateSpecialStartSequence(c);
          break;
        }
        case State2.InSpecialTag: {
          this.stateInSpecialTag(c);
          break;
        }
        case State2.CDATASequence: {
          this.stateCDATASequence(c);
          break;
        }
        case State2.InAttributeValueDq: {
          this.stateInAttributeValueDoubleQuotes(c);
          break;
        }
        case State2.InAttributeName: {
          this.stateInAttributeName(c);
          break;
        }
        case State2.InCommentLike: {
          this.stateInCommentLike(c);
          break;
        }
        case State2.InSpecialComment: {
          this.stateInSpecialComment(c);
          break;
        }
        case State2.BeforeAttributeName: {
          this.stateBeforeAttributeName(c);
          break;
        }
        case State2.InTagName: {
          this.stateInTagName(c);
          break;
        }
        case State2.InClosingTagName: {
          this.stateInClosingTagName(c);
          break;
        }
        case State2.BeforeTagName: {
          this.stateBeforeTagName(c);
          break;
        }
        case State2.AfterAttributeName: {
          this.stateAfterAttributeName(c);
          break;
        }
        case State2.InAttributeValueSq: {
          this.stateInAttributeValueSingleQuotes(c);
          break;
        }
        case State2.BeforeAttributeValue: {
          this.stateBeforeAttributeValue(c);
          break;
        }
        case State2.BeforeClosingTagName: {
          this.stateBeforeClosingTagName(c);
          break;
        }
        case State2.AfterClosingTagName: {
          this.stateAfterClosingTagName(c);
          break;
        }
        case State2.BeforeSpecialS: {
          this.stateBeforeSpecialS(c);
          break;
        }
        case State2.InAttributeValueNq: {
          this.stateInAttributeValueNoQuotes(c);
          break;
        }
        case State2.InSelfClosingTag: {
          this.stateInSelfClosingTag(c);
          break;
        }
        case State2.InDeclaration: {
          this.stateInDeclaration(c);
          break;
        }
        case State2.BeforeDeclaration: {
          this.stateBeforeDeclaration(c);
          break;
        }
        case State2.BeforeComment: {
          this.stateBeforeComment(c);
          break;
        }
        case State2.InProcessingInstruction: {
          this.stateInProcessingInstruction(c);
          break;
        }
        case State2.InNamedEntity: {
          this.stateInNamedEntity(c);
          break;
        }
        case State2.BeforeEntity: {
          this.stateBeforeEntity(c);
          break;
        }
        case State2.InHexEntity: {
          this.stateInHexEntity(c);
          break;
        }
        case State2.InNumericEntity: {
          this.stateInNumericEntity(c);
          break;
        }
        default: {
          this.stateBeforeNumericEntity(c);
        }
      }
      this.index++;
    }
    this.cleanup();
  }
  finish() {
    if (this.state === State2.InNamedEntity) {
      this.emitNamedEntity();
    }
    if (this.sectionStart < this.index) {
      this.handleTrailingData();
    }
    this.cbs.onend();
  }
  /** Handle any trailing data. */
  handleTrailingData() {
    const endIndex = this.buffer.length + this.offset;
    if (this.state === State2.InCommentLike) {
      if (this.currentSequence === Sequences.CdataEnd) {
        this.cbs.oncdata(this.sectionStart, endIndex, 0);
      } else {
        this.cbs.oncomment(this.sectionStart, endIndex, 0);
      }
    } else if (this.state === State2.InNumericEntity && this.allowLegacyEntity()) {
      this.emitNumericEntity(false);
    } else if (this.state === State2.InHexEntity && this.allowLegacyEntity()) {
      this.emitNumericEntity(false);
    } else if (this.state === State2.InTagName || this.state === State2.BeforeAttributeName || this.state === State2.BeforeAttributeValue || this.state === State2.AfterAttributeName || this.state === State2.InAttributeName || this.state === State2.InAttributeValueSq || this.state === State2.InAttributeValueDq || this.state === State2.InAttributeValueNq || this.state === State2.InClosingTagName) {
    } else {
      this.cbs.ontext(this.sectionStart, endIndex);
    }
  }
  emitPartial(start, endIndex) {
    if (this.baseState !== State2.Text && this.baseState !== State2.InSpecialTag) {
      this.cbs.onattribdata(start, endIndex);
    } else {
      this.cbs.ontext(start, endIndex);
    }
  }
  emitCodePoint(cp) {
    if (this.baseState !== State2.Text && this.baseState !== State2.InSpecialTag) {
      this.cbs.onattribentity(cp);
    } else {
      this.cbs.ontextentity(cp);
    }
  }
};

// node_modules/.pnpm/htmlparser2@8.0.2/node_modules/htmlparser2/lib/esm/Parser.js
var formTags = /* @__PURE__ */ new Set([
  "input",
  "option",
  "optgroup",
  "select",
  "button",
  "datalist",
  "textarea"
]);
var pTag = /* @__PURE__ */ new Set(["p"]);
var tableSectionTags = /* @__PURE__ */ new Set(["thead", "tbody"]);
var ddtTags = /* @__PURE__ */ new Set(["dd", "dt"]);
var rtpTags = /* @__PURE__ */ new Set(["rt", "rp"]);
var openImpliesClose = /* @__PURE__ */ new Map([
  ["tr", /* @__PURE__ */ new Set(["tr", "th", "td"])],
  ["th", /* @__PURE__ */ new Set(["th"])],
  ["td", /* @__PURE__ */ new Set(["thead", "th", "td"])],
  ["body", /* @__PURE__ */ new Set(["head", "link", "script"])],
  ["li", /* @__PURE__ */ new Set(["li"])],
  ["p", pTag],
  ["h1", pTag],
  ["h2", pTag],
  ["h3", pTag],
  ["h4", pTag],
  ["h5", pTag],
  ["h6", pTag],
  ["select", formTags],
  ["input", formTags],
  ["output", formTags],
  ["button", formTags],
  ["datalist", formTags],
  ["textarea", formTags],
  ["option", /* @__PURE__ */ new Set(["option"])],
  ["optgroup", /* @__PURE__ */ new Set(["optgroup", "option"])],
  ["dd", ddtTags],
  ["dt", ddtTags],
  ["address", pTag],
  ["article", pTag],
  ["aside", pTag],
  ["blockquote", pTag],
  ["details", pTag],
  ["div", pTag],
  ["dl", pTag],
  ["fieldset", pTag],
  ["figcaption", pTag],
  ["figure", pTag],
  ["footer", pTag],
  ["form", pTag],
  ["header", pTag],
  ["hr", pTag],
  ["main", pTag],
  ["nav", pTag],
  ["ol", pTag],
  ["pre", pTag],
  ["section", pTag],
  ["table", pTag],
  ["ul", pTag],
  ["rt", rtpTags],
  ["rp", rtpTags],
  ["tbody", tableSectionTags],
  ["tfoot", tableSectionTags]
]);
var voidElements = /* @__PURE__ */ new Set([
  "area",
  "base",
  "basefont",
  "br",
  "col",
  "command",
  "embed",
  "frame",
  "hr",
  "img",
  "input",
  "isindex",
  "keygen",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);
var foreignContextElements = /* @__PURE__ */ new Set(["math", "svg"]);
var htmlIntegrationElements = /* @__PURE__ */ new Set([
  "mi",
  "mo",
  "mn",
  "ms",
  "mtext",
  "annotation-xml",
  "foreignobject",
  "desc",
  "title"
]);
var reNameEnd = /\s|\//;
var Parser2 = class {
  constructor(cbs, options = {}) {
    var _a2, _b, _c, _d, _e;
    this.options = options;
    this.startIndex = 0;
    this.endIndex = 0;
    this.openTagStart = 0;
    this.tagname = "";
    this.attribname = "";
    this.attribvalue = "";
    this.attribs = null;
    this.stack = [];
    this.foreignContext = [];
    this.buffers = [];
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
    this.cbs = cbs !== null && cbs !== void 0 ? cbs : {};
    this.lowerCaseTagNames = (_a2 = options.lowerCaseTags) !== null && _a2 !== void 0 ? _a2 : !options.xmlMode;
    this.lowerCaseAttributeNames = (_b = options.lowerCaseAttributeNames) !== null && _b !== void 0 ? _b : !options.xmlMode;
    this.tokenizer = new ((_c = options.Tokenizer) !== null && _c !== void 0 ? _c : Tokenizer2)(this.options, this);
    (_e = (_d = this.cbs).onparserinit) === null || _e === void 0 ? void 0 : _e.call(_d, this);
  }
  // Tokenizer event handlers
  /** @internal */
  ontext(start, endIndex) {
    var _a2, _b;
    const data2 = this.getSlice(start, endIndex);
    this.endIndex = endIndex - 1;
    (_b = (_a2 = this.cbs).ontext) === null || _b === void 0 ? void 0 : _b.call(_a2, data2);
    this.startIndex = endIndex;
  }
  /** @internal */
  ontextentity(cp) {
    var _a2, _b;
    const index2 = this.tokenizer.getSectionStart();
    this.endIndex = index2 - 1;
    (_b = (_a2 = this.cbs).ontext) === null || _b === void 0 ? void 0 : _b.call(_a2, fromCodePoint(cp));
    this.startIndex = index2;
  }
  isVoidElement(name) {
    return !this.options.xmlMode && voidElements.has(name);
  }
  /** @internal */
  onopentagname(start, endIndex) {
    this.endIndex = endIndex;
    let name = this.getSlice(start, endIndex);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    this.emitOpenTag(name);
  }
  emitOpenTag(name) {
    var _a2, _b, _c, _d;
    this.openTagStart = this.startIndex;
    this.tagname = name;
    const impliesClose = !this.options.xmlMode && openImpliesClose.get(name);
    if (impliesClose) {
      while (this.stack.length > 0 && impliesClose.has(this.stack[this.stack.length - 1])) {
        const element = this.stack.pop();
        (_b = (_a2 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a2, element, true);
      }
    }
    if (!this.isVoidElement(name)) {
      this.stack.push(name);
      if (foreignContextElements.has(name)) {
        this.foreignContext.push(true);
      } else if (htmlIntegrationElements.has(name)) {
        this.foreignContext.push(false);
      }
    }
    (_d = (_c = this.cbs).onopentagname) === null || _d === void 0 ? void 0 : _d.call(_c, name);
    if (this.cbs.onopentag)
      this.attribs = {};
  }
  endOpenTag(isImplied) {
    var _a2, _b;
    this.startIndex = this.openTagStart;
    if (this.attribs) {
      (_b = (_a2 = this.cbs).onopentag) === null || _b === void 0 ? void 0 : _b.call(_a2, this.tagname, this.attribs, isImplied);
      this.attribs = null;
    }
    if (this.cbs.onclosetag && this.isVoidElement(this.tagname)) {
      this.cbs.onclosetag(this.tagname, true);
    }
    this.tagname = "";
  }
  /** @internal */
  onopentagend(endIndex) {
    this.endIndex = endIndex;
    this.endOpenTag(false);
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onclosetag(start, endIndex) {
    var _a2, _b, _c, _d, _e, _f;
    this.endIndex = endIndex;
    let name = this.getSlice(start, endIndex);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    if (foreignContextElements.has(name) || htmlIntegrationElements.has(name)) {
      this.foreignContext.pop();
    }
    if (!this.isVoidElement(name)) {
      const pos = this.stack.lastIndexOf(name);
      if (pos !== -1) {
        if (this.cbs.onclosetag) {
          let count = this.stack.length - pos;
          while (count--) {
            this.cbs.onclosetag(this.stack.pop(), count !== 0);
          }
        } else
          this.stack.length = pos;
      } else if (!this.options.xmlMode && name === "p") {
        this.emitOpenTag("p");
        this.closeCurrentTag(true);
      }
    } else if (!this.options.xmlMode && name === "br") {
      (_b = (_a2 = this.cbs).onopentagname) === null || _b === void 0 ? void 0 : _b.call(_a2, "br");
      (_d = (_c = this.cbs).onopentag) === null || _d === void 0 ? void 0 : _d.call(_c, "br", {}, true);
      (_f = (_e = this.cbs).onclosetag) === null || _f === void 0 ? void 0 : _f.call(_e, "br", false);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onselfclosingtag(endIndex) {
    this.endIndex = endIndex;
    if (this.options.xmlMode || this.options.recognizeSelfClosing || this.foreignContext[this.foreignContext.length - 1]) {
      this.closeCurrentTag(false);
      this.startIndex = endIndex + 1;
    } else {
      this.onopentagend(endIndex);
    }
  }
  closeCurrentTag(isOpenImplied) {
    var _a2, _b;
    const name = this.tagname;
    this.endOpenTag(isOpenImplied);
    if (this.stack[this.stack.length - 1] === name) {
      (_b = (_a2 = this.cbs).onclosetag) === null || _b === void 0 ? void 0 : _b.call(_a2, name, !isOpenImplied);
      this.stack.pop();
    }
  }
  /** @internal */
  onattribname(start, endIndex) {
    this.startIndex = start;
    const name = this.getSlice(start, endIndex);
    this.attribname = this.lowerCaseAttributeNames ? name.toLowerCase() : name;
  }
  /** @internal */
  onattribdata(start, endIndex) {
    this.attribvalue += this.getSlice(start, endIndex);
  }
  /** @internal */
  onattribentity(cp) {
    this.attribvalue += fromCodePoint(cp);
  }
  /** @internal */
  onattribend(quote, endIndex) {
    var _a2, _b;
    this.endIndex = endIndex;
    (_b = (_a2 = this.cbs).onattribute) === null || _b === void 0 ? void 0 : _b.call(_a2, this.attribname, this.attribvalue, quote === QuoteType.Double ? '"' : quote === QuoteType.Single ? "'" : quote === QuoteType.NoValue ? void 0 : null);
    if (this.attribs && !Object.prototype.hasOwnProperty.call(this.attribs, this.attribname)) {
      this.attribs[this.attribname] = this.attribvalue;
    }
    this.attribvalue = "";
  }
  getInstructionName(value) {
    const index2 = value.search(reNameEnd);
    let name = index2 < 0 ? value : value.substr(0, index2);
    if (this.lowerCaseTagNames) {
      name = name.toLowerCase();
    }
    return name;
  }
  /** @internal */
  ondeclaration(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`!${name}`, `!${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onprocessinginstruction(start, endIndex) {
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex);
    if (this.cbs.onprocessinginstruction) {
      const name = this.getInstructionName(value);
      this.cbs.onprocessinginstruction(`?${name}`, `?${value}`);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  oncomment(start, endIndex, offset) {
    var _a2, _b, _c, _d;
    this.endIndex = endIndex;
    (_b = (_a2 = this.cbs).oncomment) === null || _b === void 0 ? void 0 : _b.call(_a2, this.getSlice(start, endIndex - offset));
    (_d = (_c = this.cbs).oncommentend) === null || _d === void 0 ? void 0 : _d.call(_c);
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  oncdata(start, endIndex, offset) {
    var _a2, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    this.endIndex = endIndex;
    const value = this.getSlice(start, endIndex - offset);
    if (this.options.xmlMode || this.options.recognizeCDATA) {
      (_b = (_a2 = this.cbs).oncdatastart) === null || _b === void 0 ? void 0 : _b.call(_a2);
      (_d = (_c = this.cbs).ontext) === null || _d === void 0 ? void 0 : _d.call(_c, value);
      (_f = (_e = this.cbs).oncdataend) === null || _f === void 0 ? void 0 : _f.call(_e);
    } else {
      (_h = (_g = this.cbs).oncomment) === null || _h === void 0 ? void 0 : _h.call(_g, `[CDATA[${value}]]`);
      (_k = (_j = this.cbs).oncommentend) === null || _k === void 0 ? void 0 : _k.call(_j);
    }
    this.startIndex = endIndex + 1;
  }
  /** @internal */
  onend() {
    var _a2, _b;
    if (this.cbs.onclosetag) {
      this.endIndex = this.startIndex;
      for (let index2 = this.stack.length; index2 > 0; this.cbs.onclosetag(this.stack[--index2], true))
        ;
    }
    (_b = (_a2 = this.cbs).onend) === null || _b === void 0 ? void 0 : _b.call(_a2);
  }
  /**
   * Resets the parser to a blank state, ready to parse a new HTML document
   */
  reset() {
    var _a2, _b, _c, _d;
    (_b = (_a2 = this.cbs).onreset) === null || _b === void 0 ? void 0 : _b.call(_a2);
    this.tokenizer.reset();
    this.tagname = "";
    this.attribname = "";
    this.attribs = null;
    this.stack.length = 0;
    this.startIndex = 0;
    this.endIndex = 0;
    (_d = (_c = this.cbs).onparserinit) === null || _d === void 0 ? void 0 : _d.call(_c, this);
    this.buffers.length = 0;
    this.bufferOffset = 0;
    this.writeIndex = 0;
    this.ended = false;
  }
  /**
   * Resets the parser, then parses a complete document and
   * pushes it to the handler.
   *
   * @param data Document to parse.
   */
  parseComplete(data2) {
    this.reset();
    this.end(data2);
  }
  getSlice(start, end2) {
    while (start - this.bufferOffset >= this.buffers[0].length) {
      this.shiftBuffer();
    }
    let slice2 = this.buffers[0].slice(start - this.bufferOffset, end2 - this.bufferOffset);
    while (end2 - this.bufferOffset > this.buffers[0].length) {
      this.shiftBuffer();
      slice2 += this.buffers[0].slice(0, end2 - this.bufferOffset);
    }
    return slice2;
  }
  shiftBuffer() {
    this.bufferOffset += this.buffers[0].length;
    this.writeIndex--;
    this.buffers.shift();
  }
  /**
   * Parses a chunk of data and calls the corresponding callbacks.
   *
   * @param chunk Chunk to parse.
   */
  write(chunk) {
    var _a2, _b;
    if (this.ended) {
      (_b = (_a2 = this.cbs).onerror) === null || _b === void 0 ? void 0 : _b.call(_a2, new Error(".write() after done!"));
      return;
    }
    this.buffers.push(chunk);
    if (this.tokenizer.running) {
      this.tokenizer.write(chunk);
      this.writeIndex++;
    }
  }
  /**
   * Parses the end of the buffer and clears the stack, calls onend.
   *
   * @param chunk Optional final chunk to parse.
   */
  end(chunk) {
    var _a2, _b;
    if (this.ended) {
      (_b = (_a2 = this.cbs).onerror) === null || _b === void 0 ? void 0 : _b.call(_a2, new Error(".end() after done!"));
      return;
    }
    if (chunk)
      this.write(chunk);
    this.ended = true;
    this.tokenizer.end();
  }
  /**
   * Pauses parsing. The parser won't emit events until `resume` is called.
   */
  pause() {
    this.tokenizer.pause();
  }
  /**
   * Resumes parsing after `pause` was called.
   */
  resume() {
    this.tokenizer.resume();
    while (this.tokenizer.running && this.writeIndex < this.buffers.length) {
      this.tokenizer.write(this.buffers[this.writeIndex++]);
    }
    if (this.ended)
      this.tokenizer.end();
  }
  /**
   * Alias of `write`, for backwards compatibility.
   *
   * @param chunk Chunk to parse.
   * @deprecated
   */
  parseChunk(chunk) {
    this.write(chunk);
  }
  /**
   * Alias of `end`, for backwards compatibility.
   *
   * @param chunk Optional final chunk to parse.
   * @deprecated
   */
  done(chunk) {
    this.end(chunk);
  }
};

// node_modules/.pnpm/htmlparser2@8.0.2/node_modules/htmlparser2/lib/esm/index.js
function parseDocument(data2, options) {
  const handler = new DomHandler(void 0, options);
  new Parser2(handler, options).end(data2);
  return handler.root;
}

// node_modules/.pnpm/cheerio@1.0.0-rc.12/node_modules/cheerio/lib/esm/index.js
var parse7 = getParse((content, options, isDocument2, context) => options.xmlMode || options._useHtmlParser2 ? parseDocument(content, options) : parseWithParse5(content, options, isDocument2, context));
var load = getLoad(parse7, (dom, options) => options.xmlMode || options._useHtmlParser2 ? esm_default(dom, options) : renderWithParse5(dom));
var esm_default2 = load([]);
var { contains: contains2 } = static_exports;
var { merge: merge2 } = static_exports;
var { parseHTML: parseHTML2 } = static_exports;
var { root: root2 } = static_exports;

// src/platforms/domFallback.ts
var LOGIN_URL_PATTERNS = {
  zhipin: /login\.zhipin\.com|\/web\/user\/|\/user\/login/i,
  liepin: /passport\.liepin\.com|\/account\/login/i,
  zhaopin: /passport\.zhaopin\.com\/login|\/login\?/i,
  "51job": /login\.51job\.com/i
};
var VERIFY_TEXT_PATTERN = /Security Verification|安全验证|访问验证|人机验证|行为验证|请完成验证|滑块验证|异常访问/i;
var BLOCKED_TEXT_PATTERN = /网络请求异常|请稍后重试|系统繁忙|访问过于频繁|请求过于频繁/i;
function zhaopinJobId(card) {
  const attrs = card.attr?.() ?? {};
  for (const [key, value] of Object.entries(attrs)) {
    if (!value || !/jobid|job-id|job_id|positionid|position-id|itemid|data-job|data-id/i.test(key)) continue;
    const hit = /([A-Za-z0-9]{10,24})/.exec(String(value));
    if (hit) return hit[1];
  }
  const html3 = card.html?.() ?? "";
  const inline = /"(?:jobId|positionId|jobid)"\s*:\s*"([A-Za-z0-9]{10,24})"/.exec(html3);
  return inline?.[1];
}
function zhaopinDetailUrl(id) {
  return id ? `https://www.zhaopin.com/jobdetail/${id}.htm` : void 0;
}
function parseSensors(raw) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
function cleanText(value) {
  return (value ?? "").replace(/\s+/g, " ").trim();
}
function toOfficialUrl(href, baseUrl, platform) {
  if (!href) return null;
  const link = officialJobLink(href, baseUrl);
  if (!link) return null;
  if (link.hostname === "m.liepin.com") link.hostname = "www.liepin.com";
  link.hash = "";
  link.search = "";
  const pos = officialPositionLink(link.href, platform);
  return pos ? pos.url.href : link.href;
}
function inspectRenderedDom(html3, platform, finalUrl) {
  const $2 = load(html3);
  const pageTitle = cleanText($2("title").first().text());
  const bodyText = cleanText($2("body").text()).slice(0, 4e3);
  const baseUrl = finalUrl || (platform === "zhipin" ? "https://www.zhipin.com" : platform === "liepin" ? "https://www.liepin.com" : platform === "zhaopin" ? "https://www.zhaopin.com" : "https://we.51job.com");
  const seen = /* @__PURE__ */ new Map();
  const addJob = (raw) => {
    const title = cleanText(raw.title);
    const jobDetail = toOfficialUrl(raw.href, baseUrl, platform);
    if (!title || !jobDetail || seen.has(jobDetail)) return;
    seen.set(jobDetail, {
      title,
      jobDetail,
      ...raw.company ? { company: cleanText(raw.company) } : {},
      ...raw.salary ? { salary: cleanText(raw.salary) } : {},
      ...raw.address ? { address: cleanText(raw.address) } : {}
    });
  };
  if (platform === "zhipin") {
    $2('.job-card-wrapper, .job-card-box, li.job-card-wrapper, [class*="job-card"]').each((_, el) => {
      const card = $2(el);
      const link = card.find('a[href*="/job_detail/"]').first();
      const href = link.attr("href");
      const title = card.find(".job-name, .job-title").first().text() || link.text();
      const salary = card.find(".salary, .job-salary").first().text();
      const company = card.find(".company-name, .boss-name").first().text();
      const address = card.find(".job-area, .company-location").first().text();
      addJob({ title, href, salary, company, address });
    });
    if (!seen.size) {
      $2('a[href*="/job_detail/"]').each((_, el) => {
        const a = $2(el);
        addJob({ title: a.text(), href: a.attr("href") });
      });
    }
  } else if (platform === "liepin") {
    $2('.job-card-pc-container, .job-detail-box, [data-selector="job-card"], [class*="job-card"]').each((_, el) => {
      const card = $2(el);
      const link = card.find('a[href*="/job/"], a[href*="/lptjob/"], a[href*="/a/"]').first();
      const href = link.attr("href");
      const title = card.find('.job-title-box, [class*="job-title"], .ellipsis-1').first().text() || link.text();
      const salary = card.find('.job-salary, [class*="salary"]').first().text();
      const company = card.find('.company-name, [class*="company-name"]').first().text();
      const address = card.find('.job-dq-box, [class*="job-dq"], [class*="address"]').first().text();
      addJob({ title, href, salary, company, address });
    });
    if (!seen.size) {
      $2('a[href*="/job/"], a[href*="/lptjob/"], a[href*="/a/"]').each((_, el) => {
        const a = $2(el);
        addJob({ title: a.text(), href: a.attr("href") });
      });
    }
  } else if (platform === "zhaopin") {
    const cardSelector = '.joblist-box__item, .positionlist__item, .job-card, [class*="joblist-box__item"], [class*="positionlist__item"], [class*="job-card"]';
    const cards = $2(cardSelector);
    cards.each((_, el) => {
      const card = $2(el);
      if (card.parents(cardSelector).length > 0) return;
      const link = card.find('a[href*="jobdetail"], a[href*="jobs.zhaopin.com/"]').first();
      const title = cleanText(
        card.find('.job-card__title-clamp, .iteminfo__line1__jobname__name, .jobinfo__name, [class*="jobname"], [class*="job-name"]').first().text() || link.text()
      );
      if (!title) return;
      const href = link.attr("href") || zhaopinDetailUrl(zhaopinJobId(card));
      const salary = card.find('.job-card__salary, .iteminfo__line2__jobdesc__salary, .jobinfo__salary, [class*="salary"]').first().text();
      const company = card.find('.job-card__company-name, .iteminfo__line1__compname__name, .companyinfo__name, [class*="compname"], [class*="company"]').first().text();
      const address = card.find('.job-card__location, .iteminfo__line2__jobdesc__demand__item, .jobinfo__other-info-item, [class*="city"], [class*="location"]').first().text();
      addJob({ title, href, salary, company, address });
    });
    if (!seen.size) {
      $2('a[href*="jobdetail"], a[href*="jobs.zhaopin.com/"]').each((_, el) => {
        const a = $2(el);
        addJob({ title: a.text(), href: a.attr("href") });
      });
    }
  } else if (platform === "51job") {
    $2('.joblist-item, [class*="joblist-item"]').each((_, el) => {
      const card = $2(el);
      const meta = parseSensors(card.find("[sensorsdata]").first().attr("sensorsdata") ?? card.attr("sensorsdata"));
      const title = cleanText(meta?.jobTitle) || card.find('.jname, [class*="jname"]').first().text();
      if (!title) return;
      const jobId = meta?.jobId ? String(meta.jobId) : void 0;
      const href = jobId ? `https://jobs.51job.com/all/${jobId}.html` : card.find('a[href*="jobs.51job.com/"]').map((_i, a) => $2(a).attr("href")).get().find((u) => /\/(\d+)\.html$/.test(u ?? ""));
      const salary = cleanText(meta?.jobSalary) || card.find('.sal, [class*="salary"]').first().text();
      const company = cleanText(card.find('.cname, [class*="cname"]').first().text());
      const address = cleanText(meta?.jobArea) || cleanText(card.find('.at, [class*="job-area"]').first().text());
      addJob({ title, href, salary, company, address });
    });
    if (!seen.size) {
      $2('a[href*="jobs.51job.com/"]').each((_, el) => {
        const a = $2(el);
        const href = a.attr("href");
        if (!/\/(\d+)\.html$/.test(href ?? "")) return;
        addJob({ title: a.text(), href });
      });
    }
  }
  const jobs = [...seen.values()];
  const pageText = `${pageTitle} ${bodyText}`;
  const blockedBanner = VERIFY_TEXT_PATTERN.test(pageText) || BLOCKED_TEXT_PATTERN.test(pageText);
  const accessRestricted = jobs.length === 0 && blockedBanner;
  const loginWall = jobs.length === 0 && !accessRestricted && (LOGIN_URL_PATTERNS[platform].test(finalUrl) || /登录|扫码登录|立即登录/i.test(pageTitle) && !/职位|招聘|搜索/i.test(pageTitle));
  return {
    jobs,
    loginWall,
    accessRestricted,
    blockedBanner,
    pageTitle,
    bodyLength: html3.length
  };
}

// src/platforms/zhipin.ts
init_browser();
init_cdp();
var BOSS_LOGIN_COOKIE = "wt2";
var ZHIPIN_JOBLIST_PATTERN = /wapi\/zpgeek\/search\/joblist\.json|joblist\.json/i;
var ZHIPIN_CITY_CODES = {
  "\u5317\u4EAC": "101010100",
  "\u4E0A\u6D77": "101020100",
  "\u5929\u6D25": "101030100",
  "\u91CD\u5E86": "101040100",
  "\u5E7F\u5DDE": "101280100",
  "\u6DF1\u5733": "101280600",
  "\u4F5B\u5C71": "101280800",
  "\u4E1C\u839E": "101281600",
  "\u73E0\u6D77": "101280700",
  "\u676D\u5DDE": "101210100",
  "\u5B81\u6CE2": "101210400",
  "\u82CF\u5DDE": "101190400",
  "\u5357\u4EAC": "101190100",
  "\u65E0\u9521": "101190200",
  "\u6210\u90FD": "101270100",
  "\u6B66\u6C49": "101200100",
  "\u897F\u5B89": "101110100",
  "\u957F\u6C99": "101250100",
  "\u90D1\u5DDE": "101180100",
  "\u5408\u80A5": "101220100",
  "\u6D4E\u5357": "101120100",
  "\u9752\u5C9B": "101120200",
  "\u798F\u5DDE": "101230100",
  "\u53A6\u95E8": "101230200",
  "\u6C88\u9633": "101070100",
  "\u5927\u8FDE": "101070200",
  "\u6606\u660E": "101290100"
};
function resolveZhipinCityCode(city) {
  if (!city) return void 0;
  const clean = city.trim().replace(/市$/, "");
  if (!clean) return void 0;
  if (ZHIPIN_CITY_CODES[clean]) return ZHIPIN_CITY_CODES[clean];
  if (/^\d{6,10}$/.test(clean)) return clean;
  return void 0;
}
function buildZhipinSearchUrl(keyword, city, filters2) {
  const query = new URLSearchParams({ query: keyword });
  const cityCode = resolveZhipinCityCode(city);
  if (cityCode) query.set("city", cityCode);
  const nativeFilters = zhipinNativeFilters(filters2 ?? {});
  for (const [key, value] of Object.entries(nativeFilters)) query.set(key, value);
  return {
    url: `https://www.zhipin.com/web/geek/jobs?${query.toString()}`,
    nativeFilters
  };
}
function bossCdpUrls() {
  const managed = managedCdpUrl();
  const explicit = process.env.BOSS_CDP_URL;
  return explicit && explicit !== managed ? [explicit, managed] : [managed];
}
async function rawBossLoggedIn(cdpUrl) {
  const session = await rawBrowserSession(cdpUrl);
  if (!session) return false;
  try {
    const result = await rawSend(session, "Storage.getCookies");
    const nowMs = Date.now();
    return (result.cookies ?? []).some(
      (cookie) => cookie.name === BOSS_LOGIN_COOKIE && typeof cookie.value === "string" && cookie.value.trim().length > 0 && (cookie.domain === void 0 || cookie.domain === "zhipin.com" || cookie.domain.endsWith(".zhipin.com")) && (cookie.expires === void 0 || cookie.expires <= 0 || cookie.expires * 1e3 > nowMs)
    );
  } catch {
    return false;
  }
}
function envMs(name, fallback, min, max) {
  const value = Number(process.env[name]);
  if (Number.isFinite(value) && value >= min && value <= max) return value;
  return fallback;
}
function zhipinJobKey(job) {
  const enc = typeof job.encryptJobId === "string" ? job.encryptJobId.trim() : "";
  return enc || job.jobDetail;
}
async function waitWhile(maxWaitMs, signal, shouldStop, pollMs = 200) {
  const end2 = Date.now() + Math.max(0, maxWaitMs);
  while (Date.now() < end2 && !signal?.aborted) {
    if (shouldStop()) return;
    await pause(Math.min(pollMs, Math.max(20, end2 - Date.now())));
  }
}
async function searchZhipinScroll(keyword, city, options = {}, signal, timeoutMs = 6e4, filters2) {
  const { url: targetUrl, nativeFilters } = buildZhipinSearchUrl(keyword, city, filters2);
  const appliedFilters = describeZhipinFilters(nativeFilters);
  const maxScrolls = Math.max(0, Math.min(options.maxScrolls ?? 3, 40));
  const targetCount = options.targetCount && options.targetCount > 0 ? options.targetCount : void 0;
  const initialSettleMs = options.initialSettleMs ?? envMs("MCP_JOBS_ZHIPIN_INITIAL_SETTLE_MS", 8500, 100, 3e4);
  const scrollSettleMs = options.scrollSettleMs ?? envMs("MCP_JOBS_ZHIPIN_SCROLL_SETTLE_MS", 5e3, 100, 15e3);
  const idleLimit = options.idleLimit ?? envMs("MCP_JOBS_ZHIPIN_IDLE_LIMIT", 3, 1, 10);
  let loginWall = false;
  let restricted = false;
  let sawPort = false;
  let lastDiagnostics;
  let lastCaptureStatus = null;
  const activeCdp = await resolveCdpUrl();
  const cdpCandidates = [.../* @__PURE__ */ new Set([...bossCdpUrls(), ...activeCdp ? [activeCdp] : []])];
  for (const cdpUrl of cdpCandidates) {
    if (signal?.aborted) return null;
    if (!await portOpen(cdpUrl)) continue;
    sawPort = true;
    const cookieLoggedIn = await rawBossLoggedIn(cdpUrl);
    const entry = await rawEnsurePage(cdpUrl, "zhipin-search", targetUrl);
    if (!entry || signal?.aborted) {
      lastCaptureStatus = lastCaptureStatus ?? "capture_failed";
      continue;
    }
    const { session } = entry;
    const startedAt = Date.now();
    const deadline = startedAt + Math.max(timeoutMs, initialSettleMs + 4e3);
    let finalUrl = targetUrl;
    let matchedRequestCount = 0;
    let lastBodyLength = 0;
    let inflightReads = 0;
    let lastResponseAt = 0;
    const matchedIds = /* @__PURE__ */ new Map();
    const readStarted = /* @__PURE__ */ new Set();
    const captured = [];
    const readBody = (requestId) => {
      if (readStarted.has(requestId)) return;
      readStarted.add(requestId);
      inflightReads++;
      getResponseBodyWithRetry(session, requestId, 3).then((body) => {
        if (!body) return;
        const text4 = body.base64Encoded ? Buffer.from(body.body, "base64").toString("utf8") : body.body;
        lastBodyLength = Math.max(lastBodyLength, text4.length);
        const parsed = safeJsonParse(text4);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          lastResponseAt = Date.now();
          captured.push({
            requestId,
            url: matchedIds.get(requestId) ?? "",
            envelope: parsed,
            bodyLength: text4.length,
            receivedAt: lastResponseAt
          });
        }
      }).catch(() => {
      }).finally(() => {
        inflightReads = Math.max(0, inflightReads - 1);
      });
    };
    const handler = (msg) => {
      if (msg.method === "Page.frameNavigated" && !msg.params?.frame?.parentId && msg.params?.frame?.url) {
        finalUrl = String(msg.params.frame.url);
      }
      if (msg.method === "Network.responseReceived") {
        const url = String(msg.params?.response?.url ?? "");
        if (ZHIPIN_JOBLIST_PATTERN.test(url)) {
          matchedRequestCount++;
          const reqId = String(msg.params.requestId);
          matchedIds.set(reqId, url);
        }
      }
      if (msg.method === "Network.loadingFinished") {
        const reqId = String(msg.params?.requestId ?? "");
        if (matchedIds.has(reqId)) readBody(reqId);
      }
      if (msg.method === "Network.loadingFailed") {
        matchedIds.delete(String(msg.params?.requestId ?? ""));
      }
    };
    session.listeners.add(handler);
    try {
      await jitterPause(150, 450);
      if (signal?.aborted) return null;
      await rawSend(session, "Page.navigate", { url: targetUrl }).catch(() => {
      });
      const navAt = Date.now();
      const maxInitialWaitMs = options.initialSettleMs !== void 0 ? Math.max(initialSettleMs, 200) + Math.min(2e3, initialSettleMs) : Math.max(initialSettleMs + 3500, 12e3);
      const firstResponseDeadline = Math.min(deadline, navAt + maxInitialWaitMs);
      const quietAfterLastMs = Math.min(1500, Math.max(150, Math.floor(initialSettleMs / 4)));
      await waitWhile(firstResponseDeadline - Date.now(), signal, () => {
        const elapsed = Date.now() - navAt;
        if (!cookieLoggedIn && captured.length > 0 && inflightReads === 0 && elapsed >= Math.min(1200, initialSettleMs)) {
          const lastCode = Number(captured[captured.length - 1].envelope.code);
          if (lastCode === 5 || lastCode === 1001 || lastCode === 302) return true;
        }
        if (elapsed >= initialSettleMs && captured.length > 0 && inflightReads === 0) {
          if (Date.now() - lastResponseAt >= quietAfterLastMs) return true;
        }
        return false;
      });
      if (signal?.aborted) return null;
      const validInitial = captured.filter((item) => Number(item.envelope.code) === 0);
      let drainedIndex = captured.length;
      const rawMap = /* @__PURE__ */ new Map();
      let hasMore;
      let fallbackSkippedCount = 0;
      let initialCodeZero = false;
      let localRestricted = false;
      let localLoginWall = false;
      let domFallbackUsed = false;
      let apiJobsAdded = 0;
      let initialDomChecked = false;
      let initialDomPageTitle;
      let initialDomFinalUrl;
      let initialDomBodyLength = 0;
      if (validInitial.length > 0) {
        initialCodeZero = true;
        fallbackSkippedCount = validInitial.length - 1;
        const chosen = validInitial[validInitial.length - 1];
        const zpData = chosen.envelope.zpData && typeof chosen.envelope.zpData === "object" ? chosen.envelope.zpData : chosen.envelope;
        if (typeof zpData.hasMore === "boolean") hasMore = zpData.hasMore;
        const initialJobs = harvestJobs(zpData, "zhipin", "https://www.zhipin.com");
        for (const job of initialJobs) {
          const key = zhipinJobKey(job);
          if (!rawMap.has(key)) {
            rawMap.set(key, job);
            apiJobsAdded++;
          }
        }
      } else if (captured.length > 0) {
        const lastEnvelope = captured[captured.length - 1].envelope;
        const code = Number(lastEnvelope.code);
        if (code === 37 || code === 31 || code === 9) localRestricted = true;
        else if (code === 5 || code === 1001 || code === 302) localLoginWall = true;
        else {
          const fallbackJobs = harvestJobs(lastEnvelope.zpData ?? lastEnvelope, "zhipin", "https://www.zhipin.com");
          for (const job of fallbackJobs) {
            const key = zhipinJobKey(job);
            if (!rawMap.has(key)) {
              rawMap.set(key, job);
              apiJobsAdded++;
            }
          }
        }
      }
      if (rawMap.size === 0 && !localRestricted && !localLoginWall && !initialCodeZero) {
        initialDomChecked = true;
        const initSnap = await rawCaptureDomSnapshot(cdpUrl, "zhipin-search", targetUrl);
        if (initSnap) {
          const inspected = inspectRenderedDom(initSnap.html, "zhipin", initSnap.url);
          initialDomFinalUrl = initSnap.url;
          initialDomPageTitle = inspected.pageTitle || initSnap.title;
          initialDomBodyLength = inspected.bodyLength;
          if (inspected.jobs.length > 0) {
            domFallbackUsed = true;
            for (const job of inspected.jobs) {
              const key = zhipinJobKey(job);
              if (!rawMap.has(key)) rawMap.set(key, job);
            }
          } else if (inspected.accessRestricted) {
            localRestricted = true;
          } else if (inspected.loginWall || !cookieLoggedIn && /login|user/i.test(initSnap.url)) {
            localLoginWall = true;
          }
        } else if (!cookieLoggedIn) {
          localLoginWall = true;
        }
      }
      let scrolls = 0;
      let idle = 0;
      let converged = hasMore === false;
      let stopReason = hasMore === false ? "has_more_false" : "initial_only";
      const canScroll = rawMap.size > 0 && maxScrolls > 0 && hasMore !== false && !(hasMore === void 0 && !domFallbackUsed && rawMap.size < 15);
      if (canScroll) {
        const scrollQuietMs = Math.min(1200, Math.max(120, Math.floor(scrollSettleMs / 4)));
        while (scrolls < maxScrolls && idle < idleLimit && !signal?.aborted) {
          if (targetCount && rawMap.size >= targetCount) {
            stopReason = "target_reached";
            break;
          }
          const remaining = deadline - Date.now();
          if (remaining < Math.min(scrollSettleMs, 2500) + 1e3) {
            stopReason = "timeout_budget";
            break;
          }
          const beforeCount = captured.length;
          const ok = await rawScrollPage(session);
          if (!ok) {
            stopReason = "scroll_failed";
            break;
          }
          scrolls++;
          const scrollAt = Date.now();
          await waitWhile(Math.min(scrollSettleMs, Math.max(200, deadline - Date.now() - 500)), signal, () => {
            if (captured.length > beforeCount && inflightReads === 0 && Date.now() - lastResponseAt >= scrollQuietMs) {
              return true;
            }
            return false;
          });
          if (signal?.aborted) {
            stopReason = "aborted";
            break;
          }
          let fresh = 0;
          let hitStopError = false;
          for (let idx = drainedIndex; idx < captured.length; idx++) {
            const item = captured[idx];
            const code = Number(item.envelope.code);
            if (code === 37 || code === 31 || code === 9) {
              localRestricted = true;
              stopReason = "restricted";
              hitStopError = true;
              break;
            }
            if (code === 5 || code === 1001 || code === 302) {
              localLoginWall = true;
              stopReason = "login_required";
              hitStopError = true;
              break;
            }
            const zpData = item.envelope.zpData && typeof item.envelope.zpData === "object" ? item.envelope.zpData : item.envelope;
            if (typeof zpData.hasMore === "boolean") hasMore = zpData.hasMore;
            const batch = harvestJobs(zpData, "zhipin", "https://www.zhipin.com");
            for (const job of batch) {
              const key = zhipinJobKey(job);
              if (!rawMap.has(key)) {
                rawMap.set(key, job);
                fresh++;
                apiJobsAdded++;
              }
            }
            if (hasMore === false) {
              converged = true;
              stopReason = "has_more_false";
              break;
            }
          }
          drainedIndex = captured.length;
          if (fresh === 0 && domFallbackUsed && !hitStopError && !signal?.aborted) {
            const scrollSnap = await rawCaptureDomSnapshot(cdpUrl, "zhipin-search", targetUrl);
            if (scrollSnap) {
              const inspected = inspectRenderedDom(scrollSnap.html, "zhipin", scrollSnap.url);
              initialDomBodyLength = Math.max(initialDomBodyLength, inspected.bodyLength);
              for (const job of inspected.jobs) {
                const key = zhipinJobKey(job);
                if (!rawMap.has(key)) {
                  rawMap.set(key, job);
                  fresh++;
                }
              }
            }
          }
          if (hitStopError || hasMore === false) break;
          if (fresh === 0) idle++;
          else idle = 0;
          if (idle >= idleLimit) {
            converged = true;
            stopReason = "idle_limit";
            break;
          }
          if (scrolls >= maxScrolls) {
            stopReason = "max_scrolls";
            break;
          }
          const elapsedThisScroll = Date.now() - scrollAt;
          const minCadence = Math.min(2500, scrollSettleMs);
          const pad = Math.max(0, minCadence - elapsedThisScroll);
          if (pad > 0 && deadline - Date.now() > pad + 1e3) {
            await jitterPause(Math.max(150, Math.floor(pad * 0.7)), Math.max(250, pad));
          }
        }
      }
      lastDiagnostics = {
        waitMs: Date.now() - startedAt,
        matchedRequestCount,
        bodyLength: Math.max(lastBodyLength, initialDomBodyLength),
        finalUrl: initialDomFinalUrl ?? finalUrl,
        ...initialDomPageTitle ? { pageTitle: initialDomPageTitle } : {},
        scrollCount: scrolls,
        converged,
        stopReason,
        ...domFallbackUsed ? { fallbackUsed: true, reason: apiJobsAdded > 0 ? "ssr_dom_then_api_scroll" : "rendered_dom_scroll" } : {},
        ...typeof hasMore === "boolean" ? { hasMore } : {},
        ...fallbackSkippedCount > 0 ? { fallbackSkippedCount } : {},
        ...Object.keys(appliedFilters).length ? { appliedFilters } : {}
      };
      if (rawMap.size > 0) {
        return {
          status: "ok",
          coverage: apiJobsAdded > 0 || !domFallbackUsed ? "search_api" : "rendered_dom",
          jobs: [...rawMap.values()],
          diagnostics: lastDiagnostics
        };
      }
      if (localRestricted) {
        restricted = true;
        continue;
      }
      if (localLoginWall) {
        loginWall = true;
        continue;
      }
      if (initialCodeZero) {
        return { status: "empty", coverage: "search_api", jobs: [], diagnostics: lastDiagnostics };
      }
      if (matchedRequestCount > 0) lastCaptureStatus = "parse_empty";
      if (initialDomChecked) {
        lastCaptureStatus = lastCaptureStatus ?? (matchedRequestCount > 0 ? "parse_empty" : "capture_timeout");
        continue;
      }
    } finally {
      session.listeners.delete(handler);
    }
    const snapshot = await rawCaptureDomSnapshot(cdpUrl, "zhipin-search", targetUrl);
    if (snapshot) {
      const inspected = inspectRenderedDom(snapshot.html, "zhipin", snapshot.url);
      lastDiagnostics = {
        ...lastDiagnostics,
        finalUrl: snapshot.url,
        pageTitle: inspected.pageTitle || snapshot.title,
        bodyLength: Math.max(lastDiagnostics?.bodyLength ?? 0, inspected.bodyLength),
        fallbackUsed: true
      };
      if (inspected.jobs.length) {
        return {
          status: "ok",
          coverage: "rendered_dom",
          jobs: inspected.jobs,
          diagnostics: { ...lastDiagnostics, reason: "rendered_dom_fallback" }
        };
      }
      if (inspected.accessRestricted) {
        restricted = true;
        continue;
      }
      if (inspected.loginWall) {
        loginWall = true;
        continue;
      }
      if (!cookieLoggedIn && /login|user/i.test(snapshot.url)) {
        loginWall = true;
        continue;
      }
      lastCaptureStatus = lastCaptureStatus ?? (lastDiagnostics.matchedRequestCount && lastDiagnostics.matchedRequestCount > 0 ? "parse_empty" : "capture_timeout");
    } else if (!cookieLoggedIn) {
      loginWall = true;
    } else {
      lastCaptureStatus = lastCaptureStatus ?? "capture_timeout";
    }
  }
  if (restricted) return { status: "access_restricted", jobs: [], diagnostics: lastDiagnostics };
  if (!sawPort) {
    return { status: "login_required", jobs: [], note: "\u672A\u53D1\u73B0\u7528\u6237\u6D4F\u89C8\u5668\u8C03\u8BD5\u7AEF\u53E3\u3002\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u81EA\u52A8\u62C9\u8D77\u771F\u5B9E\u6D4F\u89C8\u5668\u5E76\u76D1\u542C BOSS \u767B\u5F55\u72B6\u6001" };
  }
  if (loginWall) {
    return { status: "login_required", jobs: [], diagnostics: lastDiagnostics, note: "\u9875\u9762\u786E\u8BA4\u9700\u8981\u767B\u5F55 BOSS \u76F4\u8058\uFF08\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u6253\u5F00\u767B\u5F55\u9875\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF09\uFF0C\u626B\u7801\u540E\u5373\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u83B7\u53D6\u5168\u91CF\u6570\u636E" };
  }
  return {
    status: lastCaptureStatus ?? "capture_timeout",
    jobs: [],
    diagnostics: lastDiagnostics,
    note: `BOSS \u76F4\u8058\u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668\u4F46\u672A\u6355\u83B7\u5230\u804C\u4F4D\u6570\u636E\uFF08${lastCaptureStatus ?? "capture_timeout"}\uFF0CwaitMs=${lastDiagnostics?.waitMs ?? 0}\uFF0Cmatched=${lastDiagnostics?.matchedRequestCount ?? 0}\uFF09\uFF0C\u5E76\u975E\u767B\u5F55\u5931\u6548\uFF0C\u8BF7\u52FF\u8BEF\u5224\u4E3A\u65E0\u65B0\u589E\u5C97\u4F4D`
  };
}
async function searchZhipin(keyword, city, page, signal, timeoutMs = 3e4, filters2) {
  const maxScrolls = Math.max(0, Math.min(page - 1, 20));
  return searchZhipinScroll(keyword, city, { maxScrolls }, signal, timeoutMs, filters2);
}

// src/core/profileState.ts
var STATE_FILE = () => path7.join(profileDir(), "..", "profile-state.json");
function readState() {
  try {
    return JSON.parse(fs7.readFileSync(STATE_FILE(), "utf8"));
  } catch {
    return {};
  }
}
function writeState(patch) {
  try {
    const merged = { ...readState(), ...patch };
    const file = STATE_FILE();
    fs7.mkdirSync(path7.dirname(file), { recursive: true, mode: 448 });
    fs7.writeFileSync(file, JSON.stringify(merged, null, 2), { mode: 384 });
  } catch {
  }
}
function recordLogin(platform) {
  const state = readState();
  state.lastLoginAt = { ...state.lastLoginAt ?? {}, [platform]: (/* @__PURE__ */ new Date()).toISOString() };
  writeState(state);
}
async function readBrowserCookies(url) {
  const session = await rawBrowserSession(url);
  if (!session) return void 0;
  try {
    const result = await rawSend(session, "Storage.getCookies");
    return Array.isArray(result.cookies) ? result.cookies : void 0;
  } catch {
    return void 0;
  }
}
function sessionCookie(cookies, domain, name, nowMs) {
  return cookies?.find((cookie) => cookie.name === name && typeof cookie.value === "string" && Boolean(cookie.value.trim()) && typeof cookie.domain === "string" && (cookie.domain === domain || cookie.domain.endsWith("." + domain)) && (cookie.expires === void 0 || cookie.expires <= 0 || cookie.expires * 1e3 > nowMs));
}
function loopback(url) {
  try {
    const endpoint = new URL(url);
    return ["http:", "https:"].includes(endpoint.protocol) && ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
  } catch {
    return false;
  }
}
async function snapshotProfile() {
  const activeCdp = await resolveCdpUrl();
  const managed = activeCdp ?? managedCdpUrl();
  const alternate = bossCdpUrls().find((url) => url !== managed && url !== managedCdpUrl() && loopback(url));
  const chromeRunning = Boolean(activeCdp);
  const [managedCookies, alternateCookies] = await Promise.all([
    chromeRunning ? readBrowserCookies(managed) : void 0,
    alternate && await portOpen(alternate) ? readBrowserCookies(alternate) : void 0
  ]);
  const now = /* @__PURE__ */ new Date();
  const updatedAt = now.toISOString();
  const nowMs = now.getTime();
  const state = readState();
  const lastCredentialSeenAt = { ...state.lastCredentialSeenAt };
  const bossCookies = alternateCookies ?? managedCookies;
  const observed = [
    { platform: "zhipin", cookies: bossCookies, cookie: sessionCookie(bossCookies, "zhipin.com", BOSS_LOGIN_COOKIE, nowMs) },
    { platform: "liepin", cookies: managedCookies, cookie: sessionCookie(managedCookies, "liepin.com", "liepin_login_valid", nowMs) }
  ];
  const platforms2 = observed.map(({ platform, cookies, cookie }) => {
    if (cookie) lastCredentialSeenAt[platform] = updatedAt;
    return {
      platform,
      loginRequired: true,
      loggedIn: "unknown",
      lastLoginAt: state.lastLoginAt?.[platform],
      lastVerifiedAt: lastCredentialSeenAt[platform],
      cookieExpiresAt: cookie?.expires && cookie.expires > 0 ? new Date(cookie.expires * 1e3).toISOString() : void 0,
      method: cookies ? "cookie" : state.lastLoginAt?.[platform] ? "recorded" : "none",
      sessionEvidence: cookie ? "credential_present" : cookies ? "credential_missing" : "unavailable",
      note: cookie ? "\u5DF2\u89C2\u5BDF\u5230\u672C\u5730\u4F1A\u8BDD\u51ED\u8BC1\uFF0C\u5E73\u53F0\u767B\u5F55\u72B6\u6001\u5C1A\u672A\u786E\u8BA4\u3002" : "\u5F53\u524D\u4F1A\u8BDD\u8BF7\u5728\u5B98\u65B9\u9875\u9762\u6838\u5BF9\u3002"
    };
  });
  const zhaopinCookie = sessionCookie(managedCookies, "zhaopin.com", "at", nowMs) ?? sessionCookie(managedCookies, "zhaopin.com", "rt", nowMs) ?? sessionCookie(managedCookies, "zhaopin.com", "zp_passport_bc", nowMs);
  if (zhaopinCookie) lastCredentialSeenAt.zhaopin = updatedAt;
  const job51Cookie = sessionCookie(managedCookies, "51job.com", "51job", nowMs) ?? sessionCookie(managedCookies, "51job.com", "uid", nowMs) ?? sessionCookie(managedCookies, "51job.com", "JSESSIONID", nowMs);
  if (job51Cookie) lastCredentialSeenAt["51job"] = updatedAt;
  for (const platform of ["zhaopin", "51job"]) {
    const lastLoginAt = state.lastLoginAt?.[platform];
    const cookie = platform === "zhaopin" ? zhaopinCookie : job51Cookie;
    platforms2.push({
      platform,
      loginRequired: true,
      loggedIn: "unknown",
      lastLoginAt,
      ...cookie ? {
        lastVerifiedAt: lastCredentialSeenAt[platform],
        cookieExpiresAt: cookie.expires && cookie.expires > 0 ? new Date(cookie.expires * 1e3).toISOString() : void 0,
        method: "cookie",
        sessionEvidence: "credential_present",
        note: "\u5DF2\u89C2\u5BDF\u5230\u672C\u5730\u4F1A\u8BDD\u51ED\u8BC1\uFF0C\u5E73\u53F0\u767B\u5F55\u72B6\u6001\u5C1A\u672A\u786E\u8BA4\u3002"
      } : {
        method: lastLoginAt ? "recorded" : "none",
        sessionEvidence: managedCookies ? "credential_missing" : "unavailable",
        note: lastLoginAt ? "\u4EC5\u8BB0\u5F55\u7528\u6237\u786E\u8BA4\u65F6\u95F4\uFF0C\u5F53\u524D\u4F1A\u8BDD\u672A\u9A8C\u8BC1\u3002" : "\u8BF7\u5728\u5B98\u65B9\u9875\u9762\u6838\u5BF9\u5F53\u524D\u4F1A\u8BDD\u3002"
      }
    });
  }
  const savedProfile = hasSavedProfile();
  const snapshot = {
    updatedAt,
    profileDir: profileDir(),
    managedChromeRunning: chromeRunning,
    hasSavedProfile: savedProfile,
    browserClosedWithSavedProfile: !chromeRunning && savedProfile,
    ...activeCdp ? { cdpUrl: activeCdp } : {},
    platforms: platforms2
  };
  writeState({ lastSnapshot: snapshot, lastCredentialSeenAt });
  return snapshot;
}

// src/platforms/zhaopin.ts
init_browser();
init_cdp();

// src/core/loginStatus.ts
var import_node_crypto2 = require("node:crypto");
init_browser();
init_cdp();
var CREDENTIAL_RULES = {
  zhipin: { domain: "zhipin.com", names: [BOSS_LOGIN_COOKIE] },
  liepin: { domain: "liepin.com", names: ["liepin_login_valid"] },
  zhaopin: { domain: "zhaopin.com", names: ["at", "rt", "zp_passport_bc", "zp_user_id"] },
  "51job": { domain: "51job.com", names: [] }
  // 学习式，names 运行时从 learnedCredentials 填充
};
var NOISE_COOKIE = /^(Hm_|sensors|sajssdk|_uab|LastCity|HMACCOUNT|x-zp-(client|device)|_ga|_gid|Hm_lpvt|Hm_lvt|acw_tc|acw_sc)/i;
function matchesDomain(cookieDomain, rootDomain) {
  return typeof cookieDomain === "string" && (cookieDomain === rootDomain || cookieDomain.endsWith("." + rootDomain));
}
function isCookieValid(cookie) {
  return Boolean(cookie.value && cookie.value.trim().length > 0) && (cookie.expires === void 0 || cookie.expires <= 0 || cookie.expires * 1e3 > Date.now());
}
function isNoise(cookie) {
  return NOISE_COOKIE.test(cookie.name);
}
function valueHash(value) {
  return (0, import_node_crypto2.createHash)("sha256").update(value).digest("hex").slice(0, 12);
}
function loopback2(url) {
  try {
    const endpoint = new URL(url);
    return ["http:", "https:"].includes(endpoint.protocol) && ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
  } catch {
    return false;
  }
}
async function readCookies(cdpUrl) {
  const session = await rawBrowserSession(cdpUrl);
  if (!session) return void 0;
  try {
    const result = await rawSend(session, "Storage.getCookies");
    return Array.isArray(result.cookies) ? result.cookies : void 0;
  } catch {
    return void 0;
  }
}
async function platformCookies(platform, knownCdp) {
  const activeCdp = knownCdp !== void 0 ? knownCdp : await resolveCdpUrl();
  const managed = activeCdp ?? managedCdpUrl();
  const alternate = bossCdpUrls().find((url) => url !== managed && url !== managedCdpUrl() && loopback2(url));
  const root3 = CREDENTIAL_RULES[platform]?.domain;
  const candidates = [];
  if (activeCdp) candidates.push({ url: managed, kind: "managed" });
  if (alternate && await portOpen(alternate)) candidates.push({ url: alternate, kind: "alternate" });
  for (const c of candidates) {
    if (!await portOpen(c.url)) continue;
    const all = await readCookies(c.url);
    if (!all) continue;
    const filtered = all.filter((ck) => matchesDomain(ck.domain, root3));
    if (filtered.length) return { cookies: filtered, source: c.kind };
  }
  if (!activeCdp) {
    if (await portOpen(managed)) {
      const all = await readCookies(managed);
      if (all) {
        const filtered = all.filter((ck) => matchesDomain(ck.domain, root3));
        if (filtered.length) return { cookies: filtered, source: "managed" };
      }
    }
  }
  return void 0;
}
function credentialNamesFor(platform, learned) {
  if (platform === "51job") return learned?.["51job"] ?? [];
  return CREDENTIAL_RULES[platform]?.names ?? [];
}
async function platformSessionState(platform, opts) {
  if (opts?.skip) return { state: "unknown", evidence: "skipped", credentials: [] };
  const names = credentialNamesFor(platform, readState().learnedCredentials);
  if (!names.length) return { state: "unknown", evidence: "no_credential_rule", credentials: [] };
  const activeCdp = opts?.cdpUrl !== void 0 ? opts.cdpUrl : await resolveCdpUrl();
  const read = await platformCookies(platform, activeCdp);
  if (!read) {
    return activeCdp ? { state: "logged_out", evidence: "no_domain_cookie", credentials: [] } : { state: "unknown", evidence: "cdp_unavailable", credentials: [] };
  }
  const valid = read.cookies.filter((ck) => names.includes(ck.name) && isCookieValid(ck));
  if (valid.length) {
    return {
      state: "logged_in",
      evidence: platform === "51job" ? "learned" : "credential",
      credentials: valid.map((ck) => ck.name)
    };
  }
  return {
    state: "logged_out",
    evidence: platform === "51job" ? "learned_missing" : "credential_missing",
    credentials: []
  };
}
async function loginStatus(opts) {
  const now = /* @__PURE__ */ new Date();
  const updatedAt = now.toISOString();
  const state = readState();
  const baseline = state.cookieBaseline;
  const baselineFresh = opts?.baseline === "reset" || !baseline;
  const activeCdp = await resolveCdpUrl();
  const connected = Boolean(activeCdp);
  const platforms2 = [];
  const currentMap = {};
  for (const platform of Object.keys(CREDENTIAL_RULES)) {
    const root3 = CREDENTIAL_RULES[platform].domain;
    const read = await platformCookies(platform, activeCdp);
    const cookies = read?.cookies ?? [];
    const names = credentialNamesFor(platform, state.learnedCredentials);
    const credential = cookies.filter((ck) => names.includes(ck.name) && isCookieValid(ck));
    const sessionCookies = cookies.filter((ck) => !isNoise(ck));
    let loggedIn;
    let evidence;
    if (!connected && !read) {
      loggedIn = false;
      evidence = "unavailable";
    } else if (credential.length > 0) {
      loggedIn = true;
      evidence = platform === "51job" ? "learned" : "credential";
    } else if (platform === "51job" && names.length === 0) {
      loggedIn = "unknown";
      evidence = "none";
    } else {
      loggedIn = false;
      evidence = names.length ? platform === "51job" ? "learned" : "credential" : "none";
    }
    const credentialCookies = credential.map((ck) => ({
      name: ck.name,
      domain: ck.domain ?? root3,
      ...ck.expires && ck.expires > 0 ? { expiresAt: new Date(ck.expires * 1e3).toISOString() } : {},
      ...ck.httpOnly !== void 0 ? { httpOnly: ck.httpOnly } : {},
      size: ck.value.length
    }));
    const key = (ck) => `${ck.domain ?? root3}|${ck.name}`;
    currentMap[platform] = sessionCookies.map((ck) => ({ name: ck.name, domain: ck.domain ?? root3, valueHash: valueHash(ck.value), ...ck.expires ? { expires: ck.expires } : {} }));
    let delta = null;
    if (baseline && !baselineFresh) {
      const base = baseline.platforms[platform] ?? [];
      const baseByKey = new Map(base.map((item) => [`${item.domain}|${item.name}`, item]));
      const curByKey = new Map(sessionCookies.map((ck) => [key(ck), ck]));
      const added = [];
      const changed = [];
      const removed = [];
      for (const ck of sessionCookies) {
        const k = key(ck);
        const baseItem = baseByKey.get(k);
        if (!baseItem) added.push({ name: ck.name, domain: ck.domain ?? root3, credential: names.includes(ck.name) });
        else if (baseItem.valueHash !== valueHash(ck.value) || ck.expires && baseItem.expires !== ck.expires) {
          changed.push({ name: ck.name, domain: ck.domain ?? root3, credential: names.includes(ck.name) });
        }
      }
      for (const item of base) {
        if (!curByKey.has(`${item.domain}|${item.name}`)) {
          removed.push({ name: item.name, domain: item.domain, credential: names.includes(item.name) });
        }
      }
      delta = { baselineAt: baseline.at, added, changed, removed };
    }
    platforms2.push({
      platform,
      domain: root3,
      loggedIn,
      evidence,
      credentialCookies,
      sessionCookiesCount: sessionCookies.length,
      delta
    });
  }
  if (baselineFresh) {
    writeState({ cookieBaseline: { at: updatedAt, platforms: currentMap } });
  }
  const hint = baselineFresh ? "\u5DF2\u5EFA\u7ACB cookie \u57FA\u7EBF\uFF08\u5F53\u524D\u4E3A\u672A\u767B\u5F55/\u767B\u5F55\u524D\u72B6\u6001\uFF09\u3002\u5B8C\u6210\u5E73\u53F0\u767B\u5F55\u540E\u518D\u8C03\u7528\u4E00\u6B21\uFF0C\u5373\u53EF\u770B\u5230\u767B\u5F55\u5E26\u6765\u7684 cookie \u53D8\u5316\u3002" : connected ? "\u4E0E\u4E0A\u6B21\u57FA\u7EBF\u5BF9\u6BD4\u5B8C\u6210\uFF1Aadded=\u767B\u5F55\u540E\u65B0\u589E\u7684 cookie\uFF0Ccredential=true \u8868\u793A\u547D\u4E2D\u51ED\u8BC1\u89C4\u5219\u3002" : void 0;
  return {
    updatedAt,
    baselineAt: baselineFresh ? updatedAt : baseline?.at ?? null,
    baselineFresh,
    browser: { connected, ...activeCdp ? { cdpUrl: activeCdp } : {}, profileDir: profileDir() },
    platforms: platforms2,
    ...hint ? { hint } : {}
  };
}

// src/platforms/zhaopin.ts
var INITIAL_STATE_MARKER = "__INITIAL_STATE__=";
var ZHAOPIN_API_PATTERN = /(?:cgate[^/]*\/[^?#]*getKeyWordCompanySearch|fe-api[^/]*\/[^?#]*\/search\/(?:base\/data|positions|position)|sou\.zhaopin\.com\/api\/)/i;
var ZHAOPIN_CITY_CODES = {
  "\u5168\u56FD": "489",
  "\u5317\u4EAC": "530",
  "\u5929\u6D25": "531",
  "\u4E0A\u6D77": "538",
  "\u91CD\u5E86": "551",
  "\u77F3\u5BB6\u5E84": "565",
  "\u592A\u539F": "576",
  "\u6C88\u9633": "599",
  "\u5927\u8FDE": "600",
  "\u957F\u6625": "613",
  "\u54C8\u5C14\u6EE8": "622",
  "\u5357\u4EAC": "635",
  "\u65E0\u9521": "636",
  "\u82CF\u5DDE": "639",
  "\u676D\u5DDE": "653",
  "\u5B81\u6CE2": "654",
  "\u5408\u80A5": "664",
  "\u798F\u5DDE": "681",
  "\u53A6\u95E8": "682",
  "\u5357\u660C": "691",
  "\u6D4E\u5357": "702",
  "\u9752\u5C9B": "703",
  "\u90D1\u5DDE": "719",
  "\u6B66\u6C49": "736",
  "\u957F\u6C99": "749",
  "\u5E7F\u5DDE": "763",
  "\u6DF1\u5733": "765",
  "\u73E0\u6D77": "766",
  "\u4F5B\u5C71": "768",
  "\u4E1C\u839E": "779",
  "\u5357\u5B81": "785",
  "\u6D77\u53E3": "799",
  "\u6210\u90FD": "801",
  "\u8D35\u9633": "822",
  "\u6606\u660E": "831",
  "\u897F\u5B89": "854",
  "\u5170\u5DDE": "864"
};
function resolveZhaopinCityCode(city) {
  if (!city) return void 0;
  const clean = city.trim().replace(/市$/, "");
  return ZHAOPIN_CITY_CODES[clean];
}
function extractZhaopinState(html3) {
  const start = html3.indexOf(INITIAL_STATE_MARKER);
  if (start < 0) return null;
  const from = start + INITIAL_STATE_MARKER.length;
  const end2 = html3.indexOf("</script>", from);
  if (end2 < 0) return null;
  const raw = html3.slice(from, end2).replace(/;\s*$/, "");
  const parsed = safeJsonParse(raw);
  return parsed && typeof parsed === "object" ? parsed : null;
}
async function searchZhaopin(keyword, city, page, signal, timeoutMs = 22e3, filters2) {
  void filters2;
  const cdpUrl = await resolveCdpUrl();
  if (!cdpUrl) {
    return { status: "login_required", jobs: [], note: "\u672A\u53D1\u73B0\u7528\u6237\u6D4F\u89C8\u5668\u8C03\u8BD5\u7AEF\u53E3\u3002\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u81EA\u52A8\u62C9\u8D77\u771F\u5B9E\u6D4F\u89C8\u5668\u5E76\u76D1\u542C\u667A\u8054\u767B\u5F55\u72B6\u6001" };
  }
  const query = new URLSearchParams({ kw: keyword });
  const cityCode = resolveZhaopinCityCode(city);
  if (cityCode) query.set("jl", cityCode);
  else if (city) query.set("jl", city.replace(/市$/, ""));
  if (page > 1) query.set("p", String(page));
  const targetUrl = `https://www.zhaopin.com/jobs?${query.toString()}`;
  const session = await platformSessionState("zhaopin", {
    cdpUrl,
    skip: process.env.MCP_JOBS_SKIP_SESSION_GATE === "1"
  });
  if (session.state === "logged_out") {
    return {
      status: "login_required",
      jobs: [],
      diagnostics: { finalUrl: targetUrl, reason: `session_gate:${session.evidence}` },
      note: "\u667A\u8054\u4F1A\u8BDD\u51ED\u8BC1\u7F3A\u5931\uFF08\u672A\u767B\u5F55\u6216\u5DF2\u8FC7\u671F\uFF09\u3002\u672A\u767B\u5F55\u8FD4\u56DE\u7684\u662F\u7F29\u91CF\u63A8\u8350\u6D41\uFF0C\u4E0D\u80FD\u5F53\u5168\u91CF\u4F7F\u7528\uFF1B\u8BF7\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u6253\u5F00\u5B98\u65B9\u767B\u5F55\u9875\uFF0C\u767B\u5F55\u540E\u4EC5\u5BF9\u667A\u8054\u91CD\u8DD1\u641C\u7D22"
    };
  }
  const outcome = await rawCaptureJsonDetailed(
    cdpUrl,
    "zhaopin-search",
    targetUrl,
    new RegExp(`${ZHAOPIN_API_PATTERN.source}|www\\.zhaopin\\.com\\/jobs`, "i"),
    Math.max(timeoutMs, 18e3),
    signal,
    (json, url) => {
      if (ZHAOPIN_API_PATTERN.test(url)) {
        const jobs = harvestJobs(json, "zhaopin", "https://www.zhaopin.com");
        if (jobs.length > 0) return true;
        const code = Number(json.code);
        return code === 401 || code === 403 || code === 429;
      }
      return false;
    },
    (text4) => {
      const state = extractZhaopinState(text4);
      if (state && harvestJobs(state, "zhaopin", "https://www.zhaopin.com").length > 0) return state;
      if (/Security Verification|安全验证|访问验证/i.test(text4)) return { code: 403, __htmlChallenge: true };
      if (/passport\.zhaopin\.com\/login/i.test(text4)) return { code: 401, __htmlLogin: true };
      return void 0;
    }
  );
  if (signal?.aborted) return null;
  let diagnostics = {
    waitMs: outcome.waitMs,
    matchedRequestCount: outcome.matchedRequestCount,
    bodyLength: outcome.bodyLength,
    finalUrl: outcome.finalUrl,
    reason: outcome.reason
  };
  if (outcome.data) {
    const envelope = outcome.data;
    const code = Number(envelope.code);
    if (code === 401) return { status: "login_required", jobs: [], diagnostics };
    if (code === 403) return { status: "access_restricted", jobs: [], diagnostics };
    if (code === 429) return { status: "rate_limited", jobs: [], diagnostics };
    const jobs = harvestJobs(envelope, "zhaopin", "https://www.zhaopin.com");
    if (jobs.length) return { status: "ok", coverage: "search_api", jobs, diagnostics };
  }
  const snapshot = await rawCaptureDomSnapshot(cdpUrl, "zhaopin-search", targetUrl);
  if (snapshot) {
    const state = extractZhaopinState(snapshot.html);
    if (state) {
      const ssrJobs = harvestJobs(state, "zhaopin", "https://www.zhaopin.com");
      if (ssrJobs.length) {
        return {
          status: "ok",
          coverage: "search_api",
          jobs: ssrJobs,
          diagnostics: { ...diagnostics, finalUrl: snapshot.url, bodyLength: snapshot.html.length, fallbackUsed: true, reason: "ssr_state_fallback" }
        };
      }
    }
    const inspected = inspectRenderedDom(snapshot.html, "zhaopin", snapshot.url);
    diagnostics = {
      ...diagnostics,
      finalUrl: snapshot.url,
      pageTitle: inspected.pageTitle || snapshot.title,
      bodyLength: Math.max(diagnostics.bodyLength ?? 0, inspected.bodyLength),
      fallbackUsed: true
    };
    if (inspected.jobs.length) {
      return {
        status: "ok",
        coverage: "rendered_dom",
        jobs: inspected.jobs,
        diagnostics: { ...diagnostics, reason: "rendered_dom_fallback" }
      };
    }
    if (inspected.accessRestricted || /Security Verification|安全验证|访问验证/i.test(snapshot.html)) {
      return { status: "access_restricted", jobs: [], diagnostics };
    }
    if (inspected.loginWall || /passport\.zhaopin\.com\/login/i.test(snapshot.url)) {
      return { status: "login_required", jobs: [], diagnostics };
    }
  }
  const status = outcome.matchedRequestCount > 0 ? "parse_empty" : "capture_timeout";
  return {
    status,
    jobs: [],
    diagnostics,
    note: `\u667A\u8054\u62DB\u8058\u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668\u4F46\u672A\u6355\u83B7\u5230\u804C\u4F4D\u6570\u636E\uFF08${status}\uFF0CwaitMs=${diagnostics.waitMs ?? 0}\uFF0Cmatched=${diagnostics.matchedRequestCount ?? 0}\uFF09\uFF0C\u5E76\u975E\u767B\u5F55\u5931\u6548`
  };
}

// src/config/urlConfig.ts
var jobSearchUrls = [
  {
    url: "https://m.zhipin.com/c100010000",
    name: "zhipin",
    browserUrl: "https://www.zhipin.com/"
  },
  {
    url: "https://www.liepin.com/zhaopin/",
    name: "liepin",
    browserUrl: "https://www.liepin.com/"
  },
  {
    url: "https://m.51job.com/",
    name: "51job",
    browserUrl: "https://www.51job.com/",
    publicSample: true
  },
  {
    url: "https://sou.zhaopin.com/",
    name: "zhaopin",
    browserUrl: "https://www.zhaopin.com/"
  }
];
var jobLoginUrls = {
  zhipin: "https://www.zhipin.com/web/user/?ka=header-login",
  zhaopin: "https://passport.zhaopin.com/login",
  liepin: "https://account.liepin.com/account/v4/#/login",
  "51job": "https://www.51job.com/"
};

// src/core/login.ts
var LOGIN_COOKIE_MARKERS = {
  zhipin: { domain: "zhipin.com", name: "wt2" },
  liepin: { domain: "liepin.com", name: "liepin_login_valid" }
};
var ZHAOPIN_AUTH_COOKIES = ["at", "rt", "zp_passport_bc", "zp_user_id"];
var JOB51_AUTH_COOKIES = ["51job", "uid"];
var NOISE_COOKIE2 = /^(Hm_|sensors|sajssdk|_uab|LastCity|HMACCOUNT|x-zp-(client|device)|_ga|_gid|Hm_lpvt|Hm_lvt|acw_tc|acw_sc)/i;
function returnUrlOf(platform) {
  return jobSearchUrls.find((entry) => entry.name === platform)?.browserUrl ?? jobLoginUrls[platform];
}
async function startPlatformLogin(platform, signal, waitMs = 24e4, opts) {
  const loginUrl = jobLoginUrls[platform];
  const returnUrl = returnUrlOf(platform);
  const existingCdp = await resolveCdpUrl();
  if (existingCdp && await detectExistingLogin(platform, existingCdp)) {
    recordLogin(platform);
    return {
      platform,
      status: "already_logged_in",
      cdpUrl: existingCdp,
      browserUrl: loginUrl,
      returnUrl,
      detail: `${platform} \u5F53\u524D\u7528\u6237\u6D4F\u89C8\u5668\u5DF2\u68C0\u6D4B\u5230\u6709\u6548\u767B\u5F55\u51ED\u8BC1\uFF0C\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u83B7\u53D6\u5B9E\u65F6\u804C\u4F4D\u6570\u636E`
    };
  }
  if (opts?.checkOnly) {
    return {
      platform,
      status: existingCdp ? "waiting" : "manual_required",
      ...existingCdp ? { cdpUrl: existingCdp } : {},
      browserUrl: loginUrl,
      returnUrl,
      detail: existingCdp ? `${platform} \u5C1A\u672A\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u68C0\u6D4B\u5230\u767B\u5F55\u51ED\u8BC1\uFF0C\u8BF7\u8C03\u7528 login \u6253\u5F00\u767B\u5F55\u9875\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001` : "\u5C1A\u672A\u8FDE\u63A5\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\uFF0C\u8BF7\u8C03\u7528 login \u62C9\u8D77\u672C\u673A Chrome/Edge \u5E76\u767B\u5F55"
    };
  }
  const launch = await ensureManagedChromeDetailed(loginUrl);
  if (!launch.ok) {
    const launchCommand = launch.launchCommand ?? recommendedLaunchCommand(loginUrl);
    const detail = launch.detail ?? (launch.reason === "no_gui_session" ? "\u5F53\u524D\u5BBF\u4E3B\u547D\u4EE4\u884C\u4E0D\u5728 macOS \u56FE\u5F62\u767B\u5F55\u4F1A\u8BDD\u5185\uFF08\u7F3A\u5C11 SECURITYSESSIONID\uFF09\u4E14\u5E38\u9A7B helper \u672A\u8FD0\u884C\u3002\u8BF7\u5728\u684C\u9762\u4F1A\u8BDD\u6253\u5F00\u4E13\u7528\u6D4F\u89C8\u5668\u6216\u6267\u884C\u4E00\u6B21 install-helper / launchCommand \u540E\u518D\u7EE7\u7EED\u3002" : launch.reason === "sandbox_or_gpu_crash" ? `\u53D7\u5F53\u524D\u6C99\u7BB1\u73AF\u5883\u9650\u5236\uFF0C\u65E0\u6CD5\u76F4\u63A5\u62C9\u8D77\u6709\u754C\u9762\u6D4F\u89C8\u5668\uFF08GPU \u8FDB\u7A0B\u521D\u59CB\u5316\u88AB\u62E6\u622A${launch.exitCode !== void 0 && launch.exitCode !== null ? `\uFF0C\u9000\u51FA\u7801 ${launch.exitCode}` : ""}\uFF09\u3002\u5C1D\u8BD5\u5C42\u7EA7\uFF1A${(launch.attempts ?? []).map((a) => a.method).join("\u2192") || "\u65E0"}\u3002\u4E00\u6B21\u6027\u6C38\u4E45\u89E3\u9501\uFF1A${launch.helperHint ?? "\u8FD0\u884C install-helper \u5B89\u88C5\u5E38\u9A7B helper"}\uFF1B\u6216\u5728\u672C\u673A\u7EC8\u7AEF\u6267\u884C launchCommand \u542F\u52A8\u5E38\u9A7B\u6D4F\u89C8\u5668\u540E\u518D\u91CD\u8BD5\uFF08\u65E0\u9700\u964D\u7EA7 Chrome \u6C99\u7BB1\uFF09\u3002` : launch.reason === "profile_locked_by_other" ? "\u6301\u4E45\u5316 profile \u6B63\u88AB\u5176\u4ED6\u672A\u5F00\u653E\u8C03\u8BD5\u7AEF\u53E3\u7684\u8FDB\u7A0B\u5360\u7528\uFF0C\u8BF7\u5148\u5173\u95ED\u8BE5\u8FDB\u7A0B\u6216\u6267\u884C launchCommand \u91CD\u65B0\u6253\u5F00\u540E\u518D\u8BD5\u3002" : (0, import_fs.existsSync)(chromeBinary()) ? "\u7528\u6237\u6D4F\u89C8\u5668\u542F\u52A8\u5931\u8D25\uFF0C\u8BF7\u5728\u672C\u673A\u7EC8\u7AEF\u6267\u884C launchCommand \u7528\u539F profile \u542F\u52A8\u6D4F\u89C8\u5668\u540E\u518D\u91CD\u8BD5\u3002" : `\u672A\u627E\u5230 ${chromeBinary()}\u3002\u8BF7\u624B\u52A8\u542F\u52A8\u5E26\u8C03\u8BD5\u7AEF\u53E3\u7684 Chrome/Edge \u5E76\u767B\u5F55\uFF08\u6216\u7528 MCP_JOBS_CHROME_PATH \u6307\u5B9A\u8DEF\u5F84\uFF09`);
    return {
      platform,
      status: "manual_required",
      browserUrl: loginUrl,
      returnUrl,
      ...launch.reason ? { reason: launch.reason } : {},
      launchCommand,
      detail
    };
  }
  const cdpUrl = launch.cdpUrl ?? await resolveCdpUrl() ?? managedCdpUrl();
  if (await detectExistingLogin(platform, cdpUrl)) {
    recordLogin(platform);
    return {
      platform,
      status: "already_logged_in",
      cdpUrl,
      browserUrl: loginUrl,
      returnUrl,
      detail: `${platform} \u6301\u4E45\u5316\u6D4F\u89C8\u5668 profile \u5DF2\u4FDD\u7559\u6709\u6548\u767B\u5F55\u6001\uFF0C\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u83B7\u53D6\u5B9E\u65F6\u804C\u4F4D\u6570\u636E`
    };
  }
  const opened = await openLoginPageTab(cdpUrl, loginUrl);
  if (!opened) {
    return {
      platform,
      status: "manual_required",
      cdpUrl,
      browserUrl: loginUrl,
      returnUrl,
      detail: "Chrome \u5DF2\u542F\u52A8\u4F46\u767B\u5F55\u9875\u672A\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
    };
  }
  const tabId = await currentTabId(cdpUrl, platform);
  if (tabId) await activateTab(cdpUrl, tabId);
  if (waitMs <= 0) {
    return {
      platform,
      status: "waiting",
      cdpUrl,
      browserUrl: loginUrl,
      returnUrl,
      detail: "\u5DF2\u5728\u7528\u6237\u6D4F\u89C8\u5668\u6253\u5F00\u5B98\u65B9\u767B\u5F55\u9875\u3002\u8BF7\u5B8C\u6210\u767B\u5F55\u540E\u7EE7\u7EED\u76D1\u542C\u6216\u91CD\u8BD5\u641C\u7D22"
    };
  }
  const deadline = Date.now() + waitMs;
  let baseline51 = null;
  let baselineZhaopin = null;
  let zhaopinProbed = false;
  while (Date.now() < deadline && !signal?.aborted) {
    if (!await portOpen(cdpUrl)) {
      await pause(600);
      if (!await portOpen(cdpUrl)) {
        return {
          platform,
          status: "manual_required",
          reason: "browser_exited_during_login",
          cdpUrl,
          browserUrl: loginUrl,
          returnUrl,
          launchCommand: recommendedLaunchCommand(loginUrl),
          detail: "\u4E13\u7528\u6D4F\u89C8\u5668\u5728\u7B49\u5F85\u767B\u5F55\u671F\u95F4\u5DF2\u9000\u51FA\uFF08\u53EF\u80FD\u662F\u5BBF\u4E3B\u6C99\u7BB1\u56DE\u6536\u4E86\u540E\u53F0\u6D4F\u89C8\u5668\u8FDB\u7A0B\u6216\u7A97\u53E3\u88AB\u5173\u95ED\uFF09\u3002\u8BF7\u76F4\u63A5\u5728\u72EC\u7ACB\u7EC8\u7AEF\u6267\u884C launchCommand \u542F\u52A8\u5E38\u9A7B\u6D4F\u89C8\u5668\u5E76\u5B8C\u6210\u626B\u7801\u767B\u5F55\uFF0C\u5B8C\u6210\u540E\u518D\u7EE7\u7EED\u3002"
        };
      }
    }
    if (platform === "51job") {
      const keys = await domainCookieKeys(cdpUrl, "51job.com");
      if (!baseline51) baseline51 = keys;
      else {
        const added = [...keys].filter((k) => !baseline51.has(k) && !NOISE_COOKIE2.test(k.split("|")[1]));
        if (added.length) {
          const names = added.map((k) => k.split("|")[1]);
          const state = readState();
          state.learnedCredentials = { ...state.learnedCredentials ?? {}, "51job": names };
          writeState(state);
          recordLogin(platform);
          return {
            platform,
            status: "logged_in",
            cdpUrl,
            browserUrl: loginUrl,
            returnUrl,
            detail: `51job \u767B\u5F55\u6210\u529F\uFF08\u5DF2\u76D1\u542C\u5230\u65B0\u589E\u4F1A\u8BDD cookie\uFF1A${names.join("\u3001")}\uFF0C\u5E76\u5DF2\u5B66\u4E60\u4E3A\u767B\u5F55\u51ED\u8BC1\uFF09\uFF0C\u73B0\u5728\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u641C\u7D22\u5168\u91CF\u6570\u636E`
          };
        }
      }
    } else if (platform === "zhaopin") {
      const cookies = await readDomainCookies(cdpUrl, "zhaopin.com");
      const keys = new Set(cookies.map((c) => `${c.domain}|${c.name}`));
      if (!baselineZhaopin) baselineZhaopin = keys;
      const hasAuthCookie = cookies.some((c) => ZHAOPIN_AUTH_COOKIES.includes(c.name) && isCookieValid2(c));
      const newSessionCookie = [...keys].some((k) => !baselineZhaopin.has(k) && !NOISE_COOKIE2.test(k.split("|")[1]));
      const leftLoginPage = await hasLeftLoginPage(cdpUrl, "zhaopin.com", /passport\.zhaopin\.com\/login/i);
      if (hasAuthCookie && leftLoginPage) {
        recordLogin(platform);
        return {
          platform,
          status: "logged_in",
          cdpUrl,
          browserUrl: loginUrl,
          returnUrl,
          detail: "zhaopin \u767B\u5F55\u6210\u529F\uFF08\u5DF2\u76D1\u542C\u5230\u767B\u5F55\u6001\u5E76\u8DF3\u51FA\u767B\u5F55\u9875\uFF09\uFF0C\u73B0\u5728\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u641C\u7D22\u5168\u91CF\u6570\u636E"
        };
      }
      if ((newSessionCookie || leftLoginPage) && !zhaopinProbed) {
        zhaopinProbed = true;
        const probe = await searchZhaopin("\u5DE5\u7A0B\u5E08", void 0, 1, signal, 2e4).catch(() => null);
        if (probe?.jobs.length) {
          recordLogin(platform);
          return {
            platform,
            status: "logged_in",
            cdpUrl,
            browserUrl: loginUrl,
            returnUrl,
            detail: "zhaopin \u767B\u5F55\u6210\u529F\uFF08\u5DF2\u81EA\u52A8\u9A8C\u8BC1\u539F\u7AD9\u53EF\u8FD4\u56DE\u6570\u636E\uFF09\uFF0C\u73B0\u5728\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u641C\u7D22\u5168\u91CF\u6570\u636E"
          };
        }
      }
    } else if (await detectCookieLogin(platform, cdpUrl)) {
      recordLogin(platform);
      return {
        platform,
        status: "logged_in",
        cdpUrl,
        browserUrl: loginUrl,
        returnUrl,
        detail: `${platform} \u767B\u5F55\u6210\u529F\uFF08\u5DF2\u81EA\u52A8\u76D1\u542C\u5230\u6709\u6548\u767B\u5F55\u51ED\u8BC1\uFF09\uFF0C\u73B0\u5728\u53EF\u76F4\u63A5\u4ECE\u539F\u7AD9\u641C\u7D22\u5168\u91CF\u6570\u636E`
      };
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    await jitterPause(Math.min(2500, remaining), Math.min(4e3, remaining));
  }
  return {
    platform,
    status: "waiting",
    cdpUrl,
    browserUrl: loginUrl,
    returnUrl,
    detail: "\u5DF2\u5728\u7528\u6237\u6D4F\u89C8\u5668\u5B9A\u4F4D\u5230\u767B\u5F55\u9875\uFF0C\u672C\u6B21\u7B49\u5F85\u8D85\u65F6\u4ECD\u672A\u68C0\u6D4B\u5230\u5B8C\u6210\u767B\u5F55\u3002\u8BF7\u5B8C\u6210\u626B\u7801/\u767B\u5F55\u540E\u518D\u6B21\u8C03\u7528\u767B\u5F55\u76D1\u542C\u6216\u91CD\u8BD5\u641C\u7D22"
  };
}
function isCookieValid2(cookie) {
  return Boolean(cookie.value && cookie.value.trim().length > 0) && (cookie.expires === void 0 || cookie.expires <= 0 || cookie.expires * 1e3 > Date.now());
}
function matchesDomain2(cookieDomain, rootDomain) {
  return cookieDomain === rootDomain || cookieDomain.endsWith("." + rootDomain);
}
async function detectExistingLogin(platform, cdpUrl) {
  if (platform === "zhipin" || platform === "liepin") return detectCookieLogin(platform, cdpUrl);
  if (platform === "zhaopin") {
    const cookies = await readDomainCookies(cdpUrl, "zhaopin.com");
    return cookies.some((c) => ZHAOPIN_AUTH_COOKIES.includes(c.name) && isCookieValid2(c));
  }
  if (platform === "51job") {
    const cookies = await readDomainCookies(cdpUrl, "51job.com");
    return cookies.some((c) => JOB51_AUTH_COOKIES.includes(c.name) && isCookieValid2(c));
  }
  return false;
}
async function detectCookieLogin(platform, cdpUrl) {
  if (platform === "zhipin") {
    const urls = [.../* @__PURE__ */ new Set([cdpUrl, ...bossCdpUrls()])];
    for (const url of urls) {
      if (await portOpen(url) && await rawBossLoggedIn(url)) return true;
    }
    return false;
  }
  const marker = LOGIN_COOKIE_MARKERS.liepin;
  const cookies = await readDomainCookies(cdpUrl, marker.domain);
  return cookies.some((c) => c.name === marker.name && isCookieValid2(c));
}
async function readDomainCookies(cdpUrl, rootDomain) {
  const session = await rawBrowserSession(cdpUrl);
  if (!session) return [];
  try {
    const result = await rawSend(session, "Storage.getCookies");
    return (result.cookies ?? []).filter((c) => typeof c.domain === "string" && matchesDomain2(c.domain, rootDomain));
  } catch {
    return [];
  }
}
async function domainCookieKeys(cdpUrl, rootDomain) {
  const cookies = await readDomainCookies(cdpUrl, rootDomain);
  return new Set(cookies.map((c) => `${c.domain}|${c.name}`));
}
async function hasLeftLoginPage(cdpUrl, rootDomain, loginPattern) {
  const tabs = await httpJson(`${cdpUrl}/json/list`);
  if (!tabs) return false;
  const siteTabs = tabs.filter((t) => t.type === "page" && typeof t.url === "string" && t.url.includes(rootDomain));
  return siteTabs.length > 0 && siteTabs.some((t) => !loginPattern.test(t.url));
}
async function currentTabId(cdpUrl, platform) {
  const tabs = await httpJson(`${cdpUrl}/json/list`);
  const tab = (tabs ?? []).find((t) => t.type === "page" && (t.url ?? "").includes(platformDomain(platform)));
  return tab?.id ?? null;
}
async function openLoginPageTab(cdpUrl, loginUrl) {
  const deadline = Date.now() + 2e4;
  while (Date.now() < deadline) {
    if (!await portOpen(cdpUrl)) {
      await pause(1e3);
      continue;
    }
    const tabs = await httpJson(`${cdpUrl}/json/list`);
    const existingLoginTab = (tabs ?? []).find((t) => t.type === "page" && typeof t.url === "string" && t.url.startsWith(loginUrl.split("?")[0]));
    if (existingLoginTab?.id) {
      await activateTab(cdpUrl, existingLoginTab.id);
      return true;
    }
    const opened = await openPage(cdpUrl, loginUrl, { activate: true });
    if (opened) return true;
    await pause(1e3);
  }
  return false;
}
function platformDomain(platform) {
  switch (platform) {
    case "zhipin":
      return "zhipin.com";
    case "zhaopin":
      return "zhaopin.com";
    case "liepin":
      return "liepin.com";
    case "51job":
      return "51job.com";
  }
}

// src/platforms/detail.ts
init_browser();

// src/core/jobCache.ts
var fs8 = __toESM(require("node:fs"));
var path8 = __toESM(require("node:path"));
var import_node_crypto3 = require("node:crypto");
init_browser();
var VERSION = "v1";
var DEFAULT_TTL_MS = 10 * 60 * 1e3;
var DEFAULT_MAX_STALE_MS = 24 * 60 * 60 * 1e3;
var MAX_FILES = 400;
function cacheDir() {
  return process.env.MCP_JOBS_CACHE_DIR || path8.join(path8.resolve(profileDir()), "..", "job-cache");
}
function ensureDir(dir = cacheDir()) {
  fs8.mkdirSync(dir, { recursive: true, mode: 448 });
}
function serializeKeyPart(part) {
  if (part === null || part === void 0) return "";
  if (typeof part === "object") {
    if (Array.isArray(part)) return JSON.stringify(part);
    const obj = part;
    const sorted = Object.keys(obj).sort().reduce((acc, key) => {
      if (obj[key] !== void 0) acc[key] = obj[key];
      return acc;
    }, {});
    return JSON.stringify(sorted);
  }
  return String(part);
}
function hash(namespace, parts) {
  return (0, import_node_crypto3.createHash)("sha256").update([VERSION, namespace, ...parts.map(serializeKeyPart)].join("|")).digest("hex").slice(0, 40);
}
function entryPath(namespace, parts) {
  return path8.join(cacheDir(), hash(namespace, parts) + ".json");
}
function readEntry(namespace, parts) {
  try {
    const parsed = JSON.parse(fs8.readFileSync(entryPath(namespace, parts), "utf8"));
    return parsed && Number.isFinite(parsed.savedAt) && parsed.value !== void 0 ? parsed : null;
  } catch {
    return null;
  }
}
function atomicWrite(file, data2) {
  ensureDir(path8.dirname(file));
  const temp = file + "." + process.pid + "." + Math.random().toString(36).slice(2);
  fs8.writeFileSync(temp, data2, { mode: 384 });
  fs8.renameSync(temp, file);
}
function prune() {
  try {
    const files = fs8.readdirSync(cacheDir()).filter((name) => name.endsWith(".json"));
    if (files.length <= MAX_FILES) return;
    const stats = files.map((name) => ({ name, at: fs8.statSync(path8.join(cacheDir(), name)).mtimeMs })).sort((a, b) => a.at - b.at);
    for (const file of stats.slice(0, files.length - MAX_FILES)) {
      fs8.rmSync(path8.join(cacheDir(), file.name), { force: true });
    }
  } catch {
  }
}
function writeEntry(namespace, parts, value) {
  const savedAt = Date.now();
  atomicWrite(entryPath(namespace, parts), JSON.stringify({ savedAt, value }));
  prune();
  return savedAt;
}
function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
function withThrottleLock(fn) {
  ensureDir();
  const lock = path8.join(cacheDir(), ".throttle.lock");
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const fd = fs8.openSync(lock, "wx", 384);
      try {
        return fn();
      } finally {
        fs8.closeSync(fd);
        fs8.rmSync(lock, { force: true });
      }
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      sleepSync(20);
    }
  }
  throw new Error("cache_lock_timeout");
}
function throttleFile() {
  return path8.join(cacheDir(), "throttle.json");
}
function claim(platform, intervalMs) {
  if (intervalMs <= 0) return { allowed: true, waitMs: 0 };
  try {
    return withThrottleLock(() => {
      let state = {};
      try {
        state = JSON.parse(fs8.readFileSync(throttleFile(), "utf8"));
      } catch {
      }
      const now = Date.now();
      const last2 = Number(state[platform]) || 0;
      const waitMs = Math.max(0, intervalMs - (now - last2));
      if (waitMs > 0) return { allowed: false, waitMs };
      state[platform] = now;
      for (const key of Object.keys(state)) {
        if (now - state[key] > 7 * 24 * 60 * 60 * 1e3) delete state[key];
      }
      atomicWrite(throttleFile(), JSON.stringify(state));
      return { allowed: true, waitMs: 0 };
    });
  } catch {
    return { allowed: false, waitMs: intervalMs };
  }
}
function releaseSlot(namespace) {
  try {
    withThrottleLock(() => {
      let state = {};
      try {
        state = JSON.parse(fs8.readFileSync(throttleFile(), "utf8"));
      } catch {
      }
      if (!(namespace in state)) return;
      delete state[namespace];
      atomicWrite(throttleFile(), JSON.stringify(state));
    });
  } catch {
  }
}
async function withJobCache(namespace, keyParts, fetchValue, options) {
  const maxStale = options.maxStaleMs ?? (Number(process.env.MCP_JOBS_CACHE_MAX_STALE_MS) || DEFAULT_MAX_STALE_MS);
  const defaultTtl = Number(process.env.MCP_JOBS_CACHE_TTL_MS) || DEFAULT_TTL_MS;
  const ttl = (value) => typeof options.ttlMs === "function" ? options.ttlMs(value) : options.ttlMs ?? defaultTtl;
  const cached = readEntry(namespace, keyParts);
  const age = cached ? Date.now() - cached.savedAt : Infinity;
  if (cached && age <= ttl(cached.value)) {
    return { value: cached.value, hit: true, stale: false, throttled: false, savedAt: cached.savedAt, ageMs: age };
  }
  const first2 = claim(namespace, options.minIntervalMs);
  if (!first2.allowed) {
    if (cached && age <= maxStale) {
      return { value: cached.value, hit: true, stale: true, throttled: true, savedAt: cached.savedAt, ageMs: age, retryAfterMs: first2.waitMs };
    }
    const wait = Math.min(first2.waitMs, options.maxWaitMs ?? 3e3);
    if (wait > 0) await new Promise((resolve11) => setTimeout(resolve11, wait + Math.floor(Math.random() * 250)));
    const retry = claim(namespace, options.minIntervalMs);
    if (!retry.allowed) {
      return { value: null, hit: false, stale: false, throttled: true, retryAfterMs: retry.waitMs };
    }
  }
  let fetched = null;
  try {
    fetched = await fetchValue();
  } catch {
    fetched = null;
  }
  if (fetched && (options.cacheable?.(fetched) ?? true)) {
    const savedAt = writeEntry(namespace, keyParts, fetched);
    return { value: fetched, hit: false, stale: false, throttled: false, savedAt, ageMs: 0 };
  }
  if (cached && (options.fallbackOn?.(fetched) ?? true) && age <= maxStale) {
    return { value: cached.value, hit: true, stale: true, throttled: false, savedAt: cached.savedAt, ageMs: age };
  }
  return { value: fetched, hit: false, stale: false, throttled: false };
}
function platformIntervalMs(platform) {
  const configured = Number(process.env.MCP_JOBS_PLATFORM_INTERVAL_MS);
  if (Number.isFinite(configured) && configured > 0) return Math.min(configured, 6e4);
  switch (platform) {
    case "zhipin":
      return 4e3;
    case "liepin":
      return 4e3;
    case "zhaopin":
      return 5e3;
    case "51job":
      return 3e3;
    default:
      return 4e3;
  }
}

// src/platforms/detail.ts
init_cdp();
var DETAIL_SELECTORS = {
  zhipin: {
    desc: ".job-sec-text, .job-sec > .text, .job-detail .text",
    company: ".job-sec > .detail-text, .company-info-box .fold-text",
    title: "h1, .name h1"
  },
  liepin: {
    desc: ".job-intro-container dd, .job-intro-container, .paragraph-box",
    company: ".company-intro-container .ellipsis-3, .company-intro-container .inner-box",
    title: "h1, .name-box .name"
  },
  "51job": {
    desc: ".bmsg.job_msg, .job-described, .job_description, .job-desc",
    company: ".tmsg.inbox, .company-info",
    title: "h1"
  },
  zhaopin: {
    desc: '.describtion__detail-content, .job-desc, .job-detail__content, [itemprop="description"]',
    company: ".company__description, .company-desc",
    title: "h1, .summary-plane__title"
  }
};
function cleanText2(raw) {
  return raw.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
function parseJobDetailHtml(platform, html3) {
  if (/<title[^>]*>\s*(?:Security Verification|安全验证|访问验证)\s*<\/title>/i.test(html3) || /Security Verification|滑动验证|访问验证/i.test(html3.slice(0, 4096))) {
    return { status: "access_restricted" };
  }
  if (/passport\.zhaopin\.com\/login|account\.liepin\.com\/account|zhipin\.com\/web\/user\//i.test(html3.slice(0, 4096))) {
    return { status: "login_required" };
  }
  const $2 = load(html3);
  const spec = DETAIL_SELECTORS[platform];
  let jobDescription = cleanText2($2(spec.desc).first().text());
  let title = cleanText2($2(spec.title ?? "h1").first().text()) || void 0;
  const companyDescription = spec.company ? cleanText2($2(spec.company).first().text()) || void 0 : void 0;
  if (!jobDescription && platform === "zhaopin") {
    const state = extractZhaopinState(html3);
    const detail = state && typeof state === "object" ? state.jobInfo?.jobDetail ?? state.detail : void 0;
    if (detail && typeof detail === "object") {
      const desc = typeof detail.jobDesc === "string" ? detail.jobDesc : typeof detail.description === "string" ? detail.description : "";
      if (desc) jobDescription = cleanText2(load(desc)("body").text());
      if (!title && typeof detail.name === "string") title = cleanText2(detail.name);
    }
  }
  if (!jobDescription) return { status: "unrecognized_page" };
  return {
    status: "ok",
    detail: {
      jobDescription: jobDescription.slice(0, 12e3),
      ...title ? { title: title.slice(0, 200) } : {},
      ...companyDescription ? { companyDescription: companyDescription.slice(0, 4e3) } : {},
      observedAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  };
}
async function readJobDetailViaCdp(platform, url, signal, timeoutMs = 15e3, autoOpenBrowser = false) {
  const outcome = await withJobCache(
    `detail:${platform}`,
    [url],
    async () => {
      if (process.env.MCP_JOBS_DISABLE_PLATFORM_APIS === "1") return { status: "browser_required" };
      let cdpUrl = await resolveCdpUrl();
      if (!cdpUrl && platform === "zhipin") {
        for (const candidate of bossCdpUrls()) {
          if (await portOpen(candidate)) {
            cdpUrl = candidate;
            break;
          }
        }
      }
      if (!cdpUrl && autoOpenBrowser && process.env.MCP_JOBS_CDP_PORT !== "0") {
        if (await ensureManagedChrome("about:blank")) {
          cdpUrl = await resolveCdpUrl();
        }
      }
      if (!cdpUrl) return { status: "browser_required" };
      const html3 = await rawCaptureDocument(cdpUrl, `${platform}-detail`, url, timeoutMs, signal);
      if (signal?.aborted || !html3) return { status: "browser_required" };
      return parseJobDetailHtml(platform, html3);
    },
    {
      minIntervalMs: 5e3,
      ttlMs: 30 * 60 * 1e3,
      maxWaitMs: 2e3,
      cacheable: (result) => result.status === "ok"
    }
  );
  if (outcome.value && ["browser_required", "login_required"].includes(outcome.value.status)) {
    releaseSlot(`detail:${platform}`);
  }
  return outcome.value ?? { status: "browser_required" };
}

// src/services/application.ts
function prepareApplication(args) {
  if (!args || typeof args !== "object") throw new Error("\u8BF7\u63D0\u4F9B\u5B98\u65B9\u804C\u4F4D\u94FE\u63A5\u548C\u804C\u4F4D\u540D\u79F0");
  const fields = args;
  const url = typeof fields.url === "string" && fields.url.length <= 2048 && officialJobLink(fields.url);
  const title = readText(fields.title, "\u804C\u4F4D\u540D\u79F0", 200);
  const company = readText(fields.company, "\u516C\u53F8\u540D\u79F0", 200);
  const jobDescription = readText(fields.jobDescription, "\u804C\u4F4D\u8BF4\u660E", 12e3);
  const candidateSummary = readText(fields.candidateSummary, "\u76F8\u5173\u7ECF\u5386", 1200);
  if (!url || !title) throw new Error("\u8BF7\u63D0\u4F9B\u53D7\u652F\u6301\u62DB\u8058\u5E73\u53F0\u7684 HTTPS \u804C\u4F4D\u94FE\u63A5\u548C\u804C\u4F4D\u540D\u79F0");
  return {
    status: "draft_ready",
    job: { url: url.href, title, company, jobDescription },
    communicationDraft: [
      `\u60A8\u597D\uFF0C\u6211\u5BF9${company ? `\u300C${company}\u300D\u7684` : "\u8D35\u53F8\u7684"}\u300C${title}\u300D\u804C\u4F4D\u611F\u5174\u8DA3\u3002`,
      candidateSummary,
      "\u5982\u679C\u65B9\u4FBF\uFF0C\u6211\u60F3\u8FDB\u4E00\u6B65\u4E86\u89E3\u5C97\u4F4D\u8981\u6C42\u548C\u56E2\u961F\u60C5\u51B5\u3002\u8C22\u8C22\uFF01"
    ].filter(Boolean).join("\n"),
    nextAction: { type: "open_official_page", url: url.href, instruction: "\u8BF7\u6838\u5BF9\u8349\u7A3F\uFF0C\u5728\u5B98\u65B9\u9875\u9762\u767B\u5F55\u540E\u63D0\u4EA4\u7533\u8BF7\u6216\u53D1\u9001\u6D88\u606F\u3002" }
  };
}
function readText(value, field, maxLength) {
  if (value === void 0) return "";
  if (typeof value !== "string" || value.length > maxLength) throw new Error(`${field}\u5E94\u4E3A\u4E0D\u8D85\u8FC7 ${maxLength} \u5B57\u7684\u6587\u672C`);
  return value.trim();
}

// src/services/workbuddySearch.ts
var import_node_fs2 = require("node:fs");
var import_node_path2 = require("node:path");
var import_promises2 = require("node:timers/promises");

// src/config/domesticPages.ts
function publicCards(selector, fields) {
  return {
    rules: {
      jobInfo: { selector, type: "attribute", attribute: "href" }
    },
    parsePublicHtml: (html3) => {
      const $2 = load(html3);
      return {
        jobInfo: $2(selector).toArray().map((element) => {
          const item = $2(element);
          const link = item.is("a[href]") ? item : item.find("a[href]").first();
          const card = item.closest(".e");
          const fieldsRoot = card.length ? card : item;
          const job = { jobDetail: link.attr("href") ?? "" };
          for (const [name, css2] of Object.entries(fields)) job[name] = fieldsRoot.find(css2).first().text().trim();
          if (job.address) job.address = job.address.split("|")[0].trim();
          job.title ||= link.attr("title")?.trim() || link.text().trim();
          const date = fieldsRoot.find('time[datetime], [itemprop="datePosted"]').first();
          const publishedAt = date.attr("datetime") ?? date.attr("content");
          if (publishedAt) job.publishedAt = publishedAt;
          return job;
        })
      };
    }
  };
}
function details(selector) {
  return {
    job: {
      selector,
      type: "text",
      handler: async (_data, _value, section) => section.evaluate((element) => ({
        jobDescription: element.textContent?.trim() ?? "",
        title: document.querySelector("h1")?.textContent?.trim() ?? ""
      }))
    }
  };
}
var keepUrl = (url) => url;
var publicPageConfigs = [
  {
    name: "liepin-public",
    url: "",
    urlPattern: "^https://(?:www|m)\\.liepin\\.com/city-[a-z0-9]+/(?:zp[a-z0-9]+/)?(?:\\?.*)?$",
    urlBuilder: keepUrl,
    ...publicCards(".seo-jobcard2-common, a.job-card, .job-detail-box", {
      title: ".jobcard2-title, .job-card-title, .job-title, .job-title-box .ellipsis-1",
      company: ".jobcard2-company-title, .job-card-company, .job-company-info-box .company-name",
      salary: ".jobcard2-salary, .job-card-salary, .job-salary",
      address: ".jobcard2-location, .job-card-labels > :first-child, .job-dq-box .ellipsis-1"
    })
  },
  {
    name: "51job-public",
    url: "https://m.51job.com/",
    urlPattern: "^https://(?:m|kaifa|mkaifa)\\.51job\\.com/(?:[a-z0-9-]+/){0,2}(?:\\?.*)?$",
    urlBuilder: keepUrl,
    ...publicCards('a.el[href], a.e[href*="/jobs/"], a.item[href*="/jobs/"]', {
      title: ".jname, .jobname, .name, .top .title",
      company: ".cname, .c, .company",
      salary: ".sal, .salary, .money",
      address: ".area, .location, .info .d, .tabs span:first-child"
    })
  },
  {
    name: "zhaopin-public",
    url: "https://sou.zhaopin.com/",
    urlPattern: "^https://www\\.zhaopin\\.com/zhaopin/[0-9a-f]+/(?:\\?.*)?$",
    urlBuilder: (url, params) => {
      if (new URL(url).hostname !== "sou.zhaopin.com") return url;
      const target = new URL(url);
      target.searchParams.set("kw", String(params.keyword ?? ""));
      target.searchParams.set("p", String(params.page ?? 1));
      return target.href;
    },
    ...publicCards('a[href*="/jobdetail/"], a[href*="/jobs/CC"]', {
      title: ".jobname, .job-name, .jobinfo__name",
      company: ".company-name, .companyinfo__name",
      salary: ".salary, .jobinfo__salary",
      address: ".location, .jobinfo__location"
    })
  },
  {
    name: "zhipin-public",
    url: "",
    urlPattern: "^https://(?:www|m)\\.zhipin\\.com/zhaopin/[A-Za-z0-9_~-]+/(?:\\?.*)?$",
    urlBuilder: keepUrl,
    ...publicCards('li.item, .job-card-wrapper, a[href*="/job_detail/"]', {
      title: ".title-text, .job-name, .job-title",
      company: ".company, .company-name",
      salary: ".salary",
      address: ".workplace, .job-area"
    })
  }
];
var additionalDetailConfigs = [
  {
    name: "51job-detail",
    url: "",
    urlPattern: "^https://(?:jobs|msearch)\\.51job\\.com/(?:jobs/)?[a-z0-9-]+/\\d+\\.html(?:\\?.*)?$",
    urlBuilder: keepUrl,
    rules: details(".bmsg.job_msg, .job-described, .job_description, .job-desc")
  },
  {
    name: "zhaopin-detail",
    url: "",
    urlPattern: "^https://(?:www\\.zhaopin\\.com/jobdetail|m\\.zhaopin\\.com/jobs)/[A-Z0-9]+\\.htm(?:\\?.*)?$",
    urlBuilder: keepUrl,
    rules: details('.describtion__detail-content, .job-desc, .job-detail__content, [itemprop="description"]')
  }
];

// src/services/workbuddySearch.ts
init_browser();
init_cdp();

// src/platforms/job51.ts
var nodeCrypto = __toESM(require("crypto"));
init_browser();
init_cdp();
var JOB51_SIGN_KEY = "abfc8f9dcf8c3f3d8aa294ac5f2cf2cc7767e5592590f39c3f503271dd68562b";
var CHROME_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
function solveAcwScV3(arg1) {
  const ACW_KEY = "3000176000856006061501533003690027800375";
  const ACW_POSITIONS = [15, 35, 29, 24, 33, 16, 1, 38, 10, 9, 19, 31, 40, 27, 22, 23, 25, 13, 6, 11, 39, 18, 20, 21, 12, 8, 7, 2, 17, 41, 37, 26, 4, 3, 42, 32, 28, 5, 30, 36, 34, 14];
  if (arg1.length < ACW_POSITIONS.length) return "";
  let shuffled = "";
  for (const position2 of ACW_POSITIONS) shuffled += arg1[position2 - 1];
  let output = "";
  for (let i = 0; i + 2 <= shuffled.length; i += 2) {
    const byte = parseInt(shuffled.slice(i, i + 2), 16) ^ parseInt(ACW_KEY.slice(i, i + 2), 16);
    output += byte.toString(16).padStart(2, "0");
  }
  return output;
}
var JOB51_CITY_CODES = {
  "\u5168\u56FD": "000000",
  "\u5317\u4EAC": "010000",
  "\u4E0A\u6D77": "020000",
  "\u5E7F\u5DDE": "030200",
  "\u6DF1\u5733": "040000",
  "\u5929\u6D25": "050000",
  "\u91CD\u5E86": "060000",
  "\u5357\u4EAC": "070200",
  "\u82CF\u5DDE": "070300",
  "\u65E0\u9521": "070400",
  "\u676D\u5DDE": "080200",
  "\u5B81\u6CE2": "080300",
  "\u6210\u90FD": "090200",
  "\u798F\u5DDE": "110200",
  "\u53A6\u95E8": "110300",
  "\u6D4E\u5357": "120200",
  "\u9752\u5C9B": "120300",
  "\u5408\u80A5": "150200",
  "\u90D1\u5DDE": "170200",
  "\u6B66\u6C49": "180200",
  "\u957F\u6C99": "190200",
  "\u897F\u5B89": "200200",
  "\u6C88\u9633": "230200",
  "\u5927\u8FDE": "230300",
  "\u4E1C\u839E": "030800",
  "\u4F5B\u5C71": "030600"
};
function resolve51jobCityCode(city) {
  if (!city) return "000000";
  const clean = city.trim().replace(/市$/, "");
  return JOB51_CITY_CODES[clean] ?? "000000";
}
var warmJob51Page = /* @__PURE__ */ new Map();
var DISABLED_CHECK_JS = 'const dis=el=>!el||el.disabled||el.classList.contains("disabled")||el.classList.contains("is-disabled")||el.classList.contains("ant-pagination-disabled")||el.getAttribute("aria-disabled")==="true";';
function clickPageAction(page) {
  return `(()=>{${DISABLED_CHECK_JS}const t=${JSON.stringify(String(page))};const act=document.querySelector('.el-pager li.active, .ant-pagination-item-active');if(act&&act.textContent.trim()===t)return;const lis=[...document.querySelectorAll('.el-pager li, .ant-pagination-item')];const hit=lis.find(x=>x.textContent.trim()===t&&!dis(x));if(hit){(hit.querySelector('a')||hit).click();return;}const n=document.querySelector('.btn-next, .ant-pagination-next');if(!dis(n)){(n.querySelector('a')||n).click();}})()`;
}
var CLICK_NEXT_ACTION = `(()=>{${DISABLED_CHECK_JS}const n=document.querySelector('.btn-next, .ant-pagination-next');if(!dis(n)){(n.querySelector('a')||n).click();}})()`;
function is51jobPaginationExhausted(html3, targetPage) {
  const $2 = load(html3);
  const nextBtn = $2(".btn-next, .ant-pagination-next").first();
  if (!nextBtn.length) return false;
  const disabled = Boolean(
    nextBtn.attr("disabled") !== void 0 || nextBtn.hasClass("disabled") || nextBtn.hasClass("is-disabled") || nextBtn.hasClass("ant-pagination-disabled") || nextBtn.attr("aria-disabled") === "true"
  );
  if (!disabled) return false;
  const maxShown = $2(".el-pager li, .ant-pagination-item").map((_, el) => Number($2(el).text().trim())).get().filter((n) => Number.isFinite(n) && n > 0).reduce((a, b) => Math.max(a, b), 0);
  return maxShown === 0 || targetPage > maxShown;
}
function isSame51jobQuery(liveUrl, expectedUrl) {
  if (!liveUrl) return false;
  try {
    const live = new URL(liveUrl);
    const exp = new URL(expectedUrl);
    return live.hostname === "we.51job.com" && live.pathname === exp.pathname && live.searchParams.get("keyword") === exp.searchParams.get("keyword") && (live.searchParams.get("jobArea") ?? "000000") === (exp.searchParams.get("jobArea") ?? "000000");
  } catch {
    return false;
  }
}
function signedQuery(keyword, page, jobArea = "000000") {
  const timestamp2 = Math.floor(Date.now() / 1e3);
  const requestId = nodeCrypto.randomBytes(16).toString("hex");
  const query = new URLSearchParams({
    api_key: "51job",
    timestamp: String(timestamp2),
    keyword,
    searchType: "2",
    jobArea,
    pageNum: String(page),
    pageSize: "20",
    requestId,
    source: "1",
    accountId: "",
    pageCode: "sou"
  });
  const pathWithQuery = `/api/job/search-pc?${query.toString()}`;
  const sign = nodeCrypto.createHmac("sha256", JOB51_SIGN_KEY).update(pathWithQuery).digest("hex");
  return { pathWithQuery, sign };
}
async function search51job(keyword, city, page, signal, timeoutMs = 2e4, filters2) {
  void filters2;
  const jobArea = resolve51jobCityCode(city);
  const { pathWithQuery, sign } = signedQuery(keyword, page, jobArea);
  const apiPath = `https://we.51job.com${pathWithQuery}`;
  const headers = {
    sign,
    "user-agent": CHROME_UA,
    referer: `https://we.51job.com/pc/search?jobArea=${jobArea}&keyword=${encodeURIComponent(keyword)}&searchType=2`,
    accept: "application/json, text/plain, */*"
  };
  if (page === 1) {
    const first2 = await first51jobHop(apiPath, headers, signal);
    if (first2.kind === "json") return finish51job(first2.json);
    if (first2.kind === "challenge") {
      const cookie = `${first2.cookieName}=${first2.cookieValue}`;
      const retry = await fetch(apiPath, { headers: { ...headers, cookie }, signal: signal ?? void 0 }).catch(() => null);
      if (retry) {
        const json = await retry.json().catch(() => null);
        if (json && typeof json === "object") return finish51job(json);
      }
    }
  }
  const pageUrl = `https://we.51job.com/pc/search?jobArea=${jobArea}&keyword=${encodeURIComponent(keyword)}&searchType=2`;
  const cdpUrl = await resolveCdpUrl();
  const session = await platformSessionState("51job", {
    cdpUrl,
    skip: process.env.MCP_JOBS_SKIP_SESSION_GATE === "1"
  });
  if (session.state === "logged_out") {
    return {
      status: "login_required",
      jobs: [],
      diagnostics: { finalUrl: pageUrl, reason: `session_gate:${session.evidence}` },
      note: "51job \u4F1A\u8BDD\u51ED\u8BC1\u7F3A\u5931\uFF08\u672A\u767B\u5F55\u6216\u5DF2\u8FC7\u671F\uFF09\uFF0C\u514D\u767B\u5F55\u7B7E\u540D\u901A\u9053\u4E5F\u672A\u53D6\u5230\u6570\u636E\u3002\u8BF7\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u6253\u5F00\u5B98\u65B9\u767B\u5F55\u9875\uFF0C\u767B\u5F55\u540E\u4EC5\u5BF9 51job \u91CD\u8DD1\u641C\u7D22"
    };
  }
  if (!cdpUrl) {
    return null;
  }
  const validate51job = (json) => Array.isArray(json?.data) || JSON.stringify(json).includes('"jobName"');
  const fallbackDom = async (baseDiagnostics, matchedRequestCount, checkPageEnd = false) => {
    const snapshot = await rawCaptureDomSnapshot(cdpUrl, "51job-search", pageUrl);
    if (snapshot && !/^https:\/\/we\.51job\.com\//.test(snapshot.url)) {
      warmJob51Page.delete(cdpUrl);
      return {
        status: "access_restricted",
        jobs: [],
        diagnostics: { ...baseDiagnostics, finalUrl: snapshot.url, fallbackUsed: true, reason: "redirected_off_search" }
      };
    }
    if (snapshot) {
      if (checkPageEnd && is51jobPaginationExhausted(snapshot.html, page)) {
        return {
          status: "empty",
          coverage: "search_api",
          jobs: [],
          diagnostics: { ...baseDiagnostics, finalUrl: snapshot.url, hasMore: false, reason: "pagination_end" }
        };
      }
      const inspected = inspectRenderedDom(snapshot.html, "51job", snapshot.url);
      const diagnostics2 = {
        ...baseDiagnostics,
        finalUrl: snapshot.url,
        pageTitle: inspected.pageTitle || snapshot.title,
        bodyLength: Math.max(baseDiagnostics.bodyLength ?? 0, inspected.bodyLength),
        fallbackUsed: true
      };
      if (inspected.jobs.length) {
        warmJob51Page.set(cdpUrl, pageUrl);
        return { status: "ok", coverage: "rendered_dom", jobs: inspected.jobs, diagnostics: { ...diagnostics2, reason: "rendered_dom_fallback" } };
      }
      if (inspected.accessRestricted) return { status: "access_restricted", jobs: [], diagnostics: diagnostics2 };
      if (inspected.loginWall) return { status: "login_required", jobs: [], diagnostics: diagnostics2 };
      return {
        status: matchedRequestCount > 0 ? "parse_empty" : "capture_timeout",
        jobs: [],
        diagnostics: diagnostics2,
        note: `51job \u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668\u4F46\u672A\u6355\u83B7\u5230\u804C\u4F4D\u6570\u636E\uFF08waitMs=${diagnostics2.waitMs ?? 0}\uFF0Cmatched=${diagnostics2.matchedRequestCount ?? 0}\uFF09\uFF0C\u5E76\u975E\u767B\u5F55\u5931\u6548`
      };
    }
    return {
      status: matchedRequestCount > 0 ? "parse_empty" : "capture_timeout",
      jobs: [],
      diagnostics: baseDiagnostics,
      note: `51job \u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668\u4F46\u672A\u6355\u83B7\u5230\u804C\u4F4D\u6570\u636E\uFF08waitMs=${baseDiagnostics.waitMs ?? 0}\uFF0Cmatched=${baseDiagnostics.matchedRequestCount ?? 0}\uFF09\uFF0C\u5E76\u975E\u767B\u5F55\u5931\u6548`
    };
  };
  if (page > 1) {
    const liveUrl = await rawBoundPageUrl(cdpUrl, "51job-search");
    const alreadyWarm = warmJob51Page.get(cdpUrl) === pageUrl && isSame51jobQuery(liveUrl, pageUrl);
    if (!alreadyWarm) {
      const warmup = await rawCaptureJsonDetailed(
        cdpUrl,
        "51job-search",
        pageUrl,
        /\/api\/job\/search-pc\?/,
        Math.max(Math.min(timeoutMs, 18e3), 1e4),
        signal,
        validate51job
      );
      if (signal?.aborted) return null;
      if (warmup.finalUrl && !/^https:\/\/we\.51job\.com\//.test(warmup.finalUrl)) {
        warmJob51Page.delete(cdpUrl);
        return {
          status: "access_restricted",
          jobs: [],
          diagnostics: { waitMs: warmup.waitMs, matchedRequestCount: warmup.matchedRequestCount, bodyLength: warmup.bodyLength, finalUrl: warmup.finalUrl, reason: "redirected_off_search" }
        };
      }
      warmJob51Page.set(cdpUrl, pageUrl);
      await pause(500);
    }
    await rawScrollBoundPage(cdpUrl, "51job-search", pageUrl, 1400).catch(() => false);
    const captureAction = (action, budget) => rawCaptureJsonByAction(
      cdpUrl,
      "51job-search",
      pageUrl,
      /\/api\/job\/search-pc\?/,
      budget,
      action,
      signal,
      validate51job
    );
    const clickBudget = Math.max(Math.min(timeoutMs, 15e3), 1e4);
    let clicked = await captureAction(clickPageAction(page), clickBudget);
    if (!clicked.data && page > 6 && !signal?.aborted) {
      clicked = await captureAction(CLICK_NEXT_ACTION, Math.max(Math.min(timeoutMs, 12e3), 8e3));
    }
    if (signal?.aborted) return null;
    const clickDiagnostics = {
      waitMs: clicked.waitMs,
      matchedRequestCount: clicked.matchedRequestCount,
      bodyLength: clicked.bodyLength,
      finalUrl: clicked.finalUrl ?? pageUrl,
      reason: clicked.data ? "ui_click_pagination" : clicked.reason
    };
    if (!clicked.data) {
      return fallbackDom(clickDiagnostics, clicked.matchedRequestCount, true);
    }
    const res = finish51job(clicked.data, page);
    return {
      ...res,
      coverage: "search_api",
      diagnostics: { ...res.diagnostics, ...clickDiagnostics }
    };
  }
  const outcome = await rawCaptureJsonDetailed(
    cdpUrl,
    "51job-search",
    pageUrl,
    /\/api\/job\/search-pc\?/,
    Math.max(timeoutMs, 18e3),
    signal,
    validate51job
  );
  if (signal?.aborted) return null;
  const diagnostics = {
    waitMs: outcome.waitMs,
    matchedRequestCount: outcome.matchedRequestCount,
    bodyLength: outcome.bodyLength,
    finalUrl: outcome.finalUrl,
    reason: outcome.reason
  };
  if (outcome.data) {
    warmJob51Page.set(cdpUrl, pageUrl);
    const res = finish51job(outcome.data, page);
    return { ...res, coverage: "search_api", diagnostics: { ...res.diagnostics, ...diagnostics } };
  }
  return fallbackDom(diagnostics, outcome.matchedRequestCount, false);
}
function finish51job(json, page = 1) {
  const envelope = json;
  if (envelope.status === "110011") return { status: "access_restricted", jobs: [] };
  const body = envelope.resultbody ?? envelope.data ?? envelope;
  const jobs = harvestJobs(body, "51job", "https://we.51job.com");
  const jobObj = body && typeof body === "object" && body.job && typeof body.job === "object" ? body.job : void 0;
  const totalCount = Number(body?.totalCount ?? jobObj?.totalCount ?? body?.total ?? NaN);
  const hasMore = Number.isFinite(totalCount) && totalCount >= 0 ? page * 20 < totalCount : void 0;
  return {
    status: jobs.length ? "ok" : "empty",
    jobs,
    ...typeof hasMore === "boolean" ? { diagnostics: { hasMore } } : {}
  };
}
async function first51jobHop(url, headers, signal) {
  const first2 = await fetch(url, { headers, signal: signal ?? void 0 }).catch(() => null);
  if (!first2) return { kind: "blocked" };
  const contentType = first2.headers.get("content-type") ?? "";
  if (contentType.includes("json")) {
    const json = await first2.json().catch(() => null);
    return json && typeof json === "object" ? { kind: "json", json } : { kind: "blocked" };
  }
  const html3 = (await first2.text().catch(() => "")).slice(0, 262144);
  const arg1 = /arg1\s*=\s*['"]([0-9A-Fa-f]{40,})['"]/.exec(html3)?.[1];
  const value = arg1 ? solveAcwScV3(arg1) : "";
  if (!value) return { kind: "blocked" };
  const cookieName = /acw_sc__v2/.test(html3) ? "acw_sc__v2" : "acw_sc__v3";
  return { kind: "challenge", cookieName, cookieValue: value };
}

// src/platforms/liepin.ts
init_browser();
init_cdp();
var LIEPIN_SEARCH_API_PATTERN = /(?:api-c\.liepin\.com\/api\/com\.liepin\.searchfront4c\.pc-search-job|pc-search-job)(?!-cond-init)(?:\?|$|\/)/i;
var warmLiepinPage = /* @__PURE__ */ new Map();
var LIEPIN_DISABLED_JS = 'const dis=el=>!el||el.disabled||el.classList.contains("ant-pagination-disabled")||el.classList.contains("disabled")||el.getAttribute("aria-disabled")==="true";';
function clickLiepinPageAction(page) {
  return `(()=>{${LIEPIN_DISABLED_JS}const t=${JSON.stringify(String(page))};const act=document.querySelector('.ant-pagination-item-active');if(act&&act.textContent.trim()===t)return;const lis=[...document.querySelectorAll('.ant-pagination-item')];const hit=lis.find(x=>x.textContent.trim()===t&&!dis(x));if(hit){(hit.querySelector('a')||hit).click();return;}const n=document.querySelector('.ant-pagination-next');if(!dis(n)){(n.querySelector('button,a')||n).click();}})()`;
}
var CLICK_LIEPIN_NEXT_ACTION = `(()=>{${LIEPIN_DISABLED_JS}const n=document.querySelector('.ant-pagination-next');if(!dis(n)){(n.querySelector('button,a')||n).click();}})()`;
function isLiepinPaginationExhausted(html3, targetPage) {
  const $2 = load(html3);
  const nextBtn = $2(".ant-pagination-next").first();
  if (!nextBtn.length) return false;
  const disabled = Boolean(
    nextBtn.attr("disabled") !== void 0 || nextBtn.hasClass("ant-pagination-disabled") || nextBtn.hasClass("disabled") || nextBtn.attr("aria-disabled") === "true"
  );
  if (!disabled) return false;
  const maxShown = $2(".ant-pagination-item").map((_, el) => Number($2(el).text().trim())).get().filter((n) => Number.isFinite(n) && n > 0).reduce((a, b) => Math.max(a, b), 0);
  return maxShown === 0 || targetPage > maxShown;
}
function isSameLiepinQuery(liveUrl, expectedUrl) {
  if (!liveUrl) return false;
  try {
    const live = new URL(liveUrl);
    const exp = new URL(expectedUrl);
    return live.hostname.endsWith("liepin.com") && live.pathname.startsWith("/zhaopin") && live.searchParams.get("key") === exp.searchParams.get("key") && (live.searchParams.get("city") ?? "") === (exp.searchParams.get("city") ?? "");
  } catch {
    return false;
  }
}
function extractLiepinHasMore(envelope, page) {
  const data2 = envelope.data;
  const inner = data2?.data;
  const pagination = inner?.pagination ?? data2?.pagination;
  if (!pagination || typeof pagination !== "object") return void 0;
  if (typeof pagination.hasNext === "boolean") return pagination.hasNext;
  const totalPage = Number(pagination.totalPage ?? pagination.totalPages ?? NaN);
  if (Number.isFinite(totalPage) && totalPage > 0) return page < totalPage;
  const totalCounts = Number(pagination.totalCounts ?? pagination.totalCount ?? NaN);
  const pageSize = Number(pagination.pageSize ?? 40);
  if (Number.isFinite(totalCounts) && totalCounts >= 0 && pageSize > 0) return page * pageSize < totalCounts;
  return void 0;
}
var LIEPIN_CITY_CODES = {
  "\u5317\u4EAC": "010",
  "\u4E0A\u6D77": "020",
  "\u5929\u6D25": "030",
  "\u91CD\u5E86": "040",
  "\u5E7F\u5DDE": "050020",
  "\u6DF1\u5733": "050090",
  "\u4E1C\u839E": "050040",
  "\u4F5B\u5C71": "050050",
  "\u5357\u4EAC": "060020",
  "\u82CF\u5DDE": "060080",
  "\u65E0\u9521": "060100",
  "\u676D\u5DDE": "070020",
  "\u5B81\u6CE2": "070030",
  "\u5408\u80A5": "080020",
  "\u798F\u5DDE": "090020",
  "\u53A6\u95E8": "090040",
  "\u6D4E\u5357": "250020",
  "\u9752\u5C9B": "250070",
  "\u90D1\u5DDE": "150020",
  "\u6B66\u6C49": "170020",
  "\u957F\u6C99": "180020",
  "\u6210\u90FD": "280020",
  "\u897F\u5B89": "270020",
  "\u6C88\u9633": "210020",
  "\u5927\u8FDE": "210040"
};
async function searchLiepin(keyword, page, signal, timeoutMs = 22e3, filters2, city) {
  const cdpUrl = await resolveCdpUrl();
  if (!cdpUrl) {
    return { status: "login_required", jobs: [], note: "\u672A\u53D1\u73B0\u7528\u6237\u6D4F\u89C8\u5668\u8C03\u8BD5\u7AEF\u53E3\u3002\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u81EA\u52A8\u62C9\u8D77\u771F\u5B9E\u6D4F\u89C8\u5668\u5E76\u76D1\u542C\u730E\u8058\u767B\u5F55\u72B6\u6001" };
  }
  const native = liepinNativeFilters(filters2 ?? {});
  const buildUrl = (p) => {
    const query = new URLSearchParams({ key: keyword, currentPage: String(Math.max(0, p - 1)) });
    const cityCode = city ? LIEPIN_CITY_CODES[city.trim().replace(/市$/, "")] : void 0;
    if (cityCode) {
      query.set("city", cityCode);
      query.set("dq", cityCode);
    }
    for (const [key, value] of Object.entries(native)) query.set(key, value);
    return `https://www.liepin.com/zhaopin/?${query.toString()}`;
  };
  const page1Url = buildUrl(1);
  const target = buildUrl(page);
  const session = await platformSessionState("liepin", {
    cdpUrl,
    skip: process.env.MCP_JOBS_SKIP_SESSION_GATE === "1"
  });
  if (session.state === "logged_out") {
    return {
      status: "login_required",
      jobs: [],
      diagnostics: { finalUrl: target, reason: `session_gate:${session.evidence}` },
      note: "\u730E\u8058\u4F1A\u8BDD\u51ED\u8BC1\u7F3A\u5931\uFF08\u672A\u767B\u5F55\u6216\u5DF2\u8FC7\u671F\uFF09\u3002\u672A\u767B\u5F55\u53EA\u4F1A\u8FD4\u56DE\u964D\u7EA7\u914D\u989D\uFF0C\u4E0D\u80FD\u5F53\u5168\u91CF\u4F7F\u7528\uFF1B\u8BF7\u8C03\u7528\u767B\u5F55\u6D41\u7A0B\u6253\u5F00\u5B98\u65B9\u767B\u5F55\u9875\uFF0C\u626B\u7801\u540E\u4EC5\u5BF9\u730E\u8058\u91CD\u8DD1\u641C\u7D22"
    };
  }
  const validateLiepin = (json) => Boolean(json && typeof json === "object" && ("flag" in json || "data" in json));
  const finishLiepinEnvelope = (data2, diagnostics2) => {
    const envelope = data2;
    if (Number(envelope.flag) === 0) {
      return { status: classifyLiepinError(String(envelope.errorCode ?? envelope.code ?? "")), jobs: [], diagnostics: diagnostics2 };
    }
    const jobs = harvestJobs(envelope.data ?? envelope, "liepin", "https://www.liepin.com");
    const hasMore = extractLiepinHasMore(envelope, page);
    const mergedDiag = {
      ...diagnostics2,
      ...typeof hasMore === "boolean" ? { hasMore } : {}
    };
    if (jobs.length) return { status: "ok", coverage: "search_api", jobs, diagnostics: mergedDiag };
    return { status: "empty", coverage: "search_api", jobs: [], diagnostics: mergedDiag };
  };
  const fallbackLiepinDom = async (baseDiagnostics, matchedRequestCount, checkPageEnd = false) => {
    const snapshot = await rawCaptureDomSnapshot(cdpUrl, "liepin-search", page1Url);
    if (snapshot) {
      if (checkPageEnd && isLiepinPaginationExhausted(snapshot.html, page)) {
        return {
          status: "empty",
          coverage: "search_api",
          jobs: [],
          diagnostics: { ...baseDiagnostics, finalUrl: snapshot.url, hasMore: false, reason: "pagination_end" }
        };
      }
      const inspected = inspectRenderedDom(snapshot.html, "liepin", snapshot.url);
      const diagnostics2 = {
        ...baseDiagnostics,
        finalUrl: snapshot.url,
        pageTitle: inspected.pageTitle || snapshot.title,
        bodyLength: Math.max(baseDiagnostics.bodyLength ?? 0, inspected.bodyLength),
        fallbackUsed: true
      };
      if (inspected.jobs.length) {
        warmLiepinPage.set(cdpUrl, page1Url);
        return {
          status: "ok",
          coverage: "rendered_dom",
          jobs: inspected.jobs,
          diagnostics: { ...diagnostics2, reason: "rendered_dom_fallback" }
        };
      }
      if (inspected.accessRestricted) return { status: "access_restricted", jobs: [], diagnostics: diagnostics2 };
      if (inspected.loginWall) return { status: "login_required", jobs: [], diagnostics: diagnostics2 };
      const status2 = matchedRequestCount > 0 ? "parse_empty" : "capture_timeout";
      return {
        status: status2,
        jobs: [],
        diagnostics: diagnostics2,
        note: `\u730E\u8058\u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668\u4F46\u672A\u6355\u83B7\u5230\u53EF\u7528\u54CD\u5E94\u4F53\uFF08${status2}\uFF0CwaitMs=${diagnostics2.waitMs ?? 0}\uFF0Cmatched=${diagnostics2.matchedRequestCount ?? 0}\uFF09\uFF0C\u5E76\u975E\u767B\u5F55\u5931\u6548`
      };
    }
    const status = matchedRequestCount > 0 ? "parse_empty" : "capture_timeout";
    return {
      status,
      jobs: [],
      diagnostics: baseDiagnostics,
      note: `\u730E\u8058\u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668\u4F46\u672A\u6355\u83B7\u5230\u53EF\u7528\u54CD\u5E94\u4F53\uFF08${status}\uFF0CwaitMs=${baseDiagnostics.waitMs ?? 0}\uFF0Cmatched=${baseDiagnostics.matchedRequestCount ?? 0}\uFF09\uFF0C\u5E76\u975E\u767B\u5F55\u5931\u6548`
    };
  };
  if (page > 1) {
    const liveUrl = await rawBoundPageUrl(cdpUrl, "liepin-search");
    const alreadyWarm = warmLiepinPage.get(cdpUrl) === page1Url && isSameLiepinQuery(liveUrl, page1Url);
    if (!alreadyWarm) {
      await rawCaptureJsonDetailed(
        cdpUrl,
        "liepin-search",
        page1Url,
        LIEPIN_SEARCH_API_PATTERN,
        Math.max(Math.min(timeoutMs, 18e3), 1e4),
        signal,
        validateLiepin
      );
      if (signal?.aborted) return null;
      warmLiepinPage.set(cdpUrl, page1Url);
      await pause(500);
    }
    await rawScrollBoundPage(cdpUrl, "liepin-search", page1Url, 1e3).catch(() => false);
    const captureAction = (action, budget) => rawCaptureJsonByAction(
      cdpUrl,
      "liepin-search",
      page1Url,
      LIEPIN_SEARCH_API_PATTERN,
      budget,
      action,
      signal,
      validateLiepin
    );
    const clickBudget = Math.max(Math.min(timeoutMs, 15e3), 1e4);
    let clicked = await captureAction(clickLiepinPageAction(page), clickBudget);
    if (!clicked.data && page > 6 && !signal?.aborted) {
      clicked = await captureAction(CLICK_LIEPIN_NEXT_ACTION, Math.max(Math.min(timeoutMs, 12e3), 8e3));
    }
    if (signal?.aborted) return null;
    const clickDiag = {
      waitMs: clicked.waitMs,
      matchedRequestCount: clicked.matchedRequestCount,
      bodyLength: clicked.bodyLength,
      finalUrl: clicked.finalUrl ?? page1Url,
      reason: clicked.data ? "ui_click_pagination" : clicked.reason
    };
    if (clicked.data) {
      return finishLiepinEnvelope(clicked.data, clickDiag);
    }
    return fallbackLiepinDom(clickDiag, clicked.matchedRequestCount, true);
  }
  const outcome = await rawCaptureJsonDetailed(
    cdpUrl,
    "liepin-search",
    page1Url,
    LIEPIN_SEARCH_API_PATTERN,
    Math.max(timeoutMs, 18e3),
    signal,
    validateLiepin
  );
  if (signal?.aborted) return null;
  const diagnostics = {
    waitMs: outcome.waitMs,
    matchedRequestCount: outcome.matchedRequestCount,
    bodyLength: outcome.bodyLength,
    finalUrl: outcome.finalUrl,
    reason: outcome.reason
  };
  if (outcome.data) {
    warmLiepinPage.set(cdpUrl, page1Url);
    return finishLiepinEnvelope(outcome.data, diagnostics);
  }
  return fallbackLiepinDom(diagnostics, outcome.matchedRequestCount, false);
}
function classifyLiepinError(code) {
  if (code === "60001") return "rate_limited";
  if (code === "20000" || code === "40001") return "login_required";
  if (code === "-1400") return "access_restricted";
  return "unavailable";
}

// src/platforms/registry.ts
init_cdp();
var PLATFORM_SEARCH = {
  zhipin: searchZhipin,
  liepin: (keyword, city, page, signal, timeoutMs, filters2) => searchLiepin(keyword, page, signal, timeoutMs, filters2, city),
  zhaopin: searchZhaopin,
  // 51job 默认启用（免登录签名直连 + CDP 旁听 + DOM 降级）；仅当显式设置 MCP_JOBS_DISABLE_51JOB_API=1 时关闭
  ...process.env.MCP_JOBS_DISABLE_51JOB_API === "1" ? {} : { "51job": (keyword, city, page, signal, timeoutMs, filters2) => search51job(keyword, city, page, signal, timeoutMs, filters2) }
};
var inflight = /* @__PURE__ */ new Map();
async function platformApiSearch(platform, params, signal, timeoutMs = 15e3) {
  if (signal?.aborted) return Promise.resolve(null);
  if (process.env.MCP_JOBS_DISABLE_PLATFORM_APIS === "1") return Promise.resolve(null);
  const keyword = (params.keyword ?? "").trim();
  if (!keyword) return Promise.resolve(null);
  const page = params.page && params.page >= 1 ? params.page : 1;
  if (page > 25) return null;
  const fn = PLATFORM_SEARCH[platform];
  if (!fn) return Promise.resolve(null);
  const useZhipinScroll = platform === "zhipin" && (params.maxScrolls !== void 0 || params.targetCount !== void 0);
  const scrollTag = useZhipinScroll ? `scroll:${params.maxScrolls ?? ""}:${params.targetCount ?? ""}` : String(page);
  const key = [platform, keyword.toLowerCase(), params.city ?? "", scrollTag, JSON.stringify(params.filters ?? {})].join("|");
  const running = inflight.get(key);
  if (running) return running;
  const fetcher = useZhipinScroll ? () => searchZhipinScroll(
    keyword,
    params.city,
    { maxScrolls: params.maxScrolls, targetCount: params.targetCount },
    signal,
    timeoutMs,
    params.filters
  ) : () => fn(keyword, params.city, page, signal, timeoutMs, params.filters);
  const request = (async () => {
    try {
      const outcome = await withJobCache(
        `search:${platform}`,
        [keyword, params.city ?? "", scrollTag, params.filters ?? {}],
        fetcher,
        {
          minIntervalMs: platformIntervalMs(platform),
          maxWaitMs: 6e3,
          cacheable: (result) => result.status === "ok" || result.status === "empty",
          fallbackOn: (result) => result === null || ["unavailable", "timeout", "rate_limited", "capture_timeout", "capture_failed", "parse_empty"].includes(result.status),
          ttlMs: (result) => result.status === "empty" ? 2 * 60 * 1e3 : Number(process.env.MCP_JOBS_CACHE_TTL_MS) || 10 * 60 * 1e3
        }
      );
      if (!outcome.value) {
        return outcome.throttled ? {
          status: "rate_limited",
          jobs: [],
          note: `\u5E73\u53F0\u8BF7\u6C42\u51B7\u5374\u4E2D\uFF0C\u7EA6 ${Math.max(1, Math.ceil((outcome.retryAfterMs ?? 0) / 1e3))} \u79D2\u540E\u518D\u8BD5`
        } : null;
      }
      if (outcome.value.status === "login_required") releaseSlot(`search:${platform}`);
      return {
        ...outcome.value,
        ...outcome.hit ? {
          cached: true,
          cachedAt: outcome.savedAt,
          ...outcome.stale ? { stale: true } : {}
        } : {}
      };
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();
  inflight.set(key, request);
  return request;
}

// src/services/publicHtml.ts
var maxBytes = 2 * 1024 * 1024;
function restrictedPage(location) {
  const path10 = new URL(location).pathname;
  if (/(?:^|\/)(?:security|captcha|verify)(?:[./-]|$)/i.test(path10)) return "access_restricted";
  if (/(?:^|\/)(?:login|signin|passport)(?:[./-]|$)/i.test(path10)) return "login_required";
}
async function readPublicHtml(url, parse8, signal) {
  const fail = (failure) => [{ url, data: {}, timestamp: Date.now(), succeeded: false, failure }];
  try {
    const response = await fetch(url, { redirect: "manual", signal });
    if (!response.ok) {
      await response.body?.cancel();
      const location = response.headers.get("location");
      if (location && response.status >= 300 && response.status < 400) {
        return fail(restrictedPage(new URL(location, url).href) ?? "unrecognized_page");
      }
      switch (response.status) {
        case 401:
          return fail("login_required");
        case 403:
          return fail("access_restricted");
        case 404:
        case 410:
          return fail("not_found");
        case 429:
          return fail("rate_limited");
        default:
          return fail("unavailable");
      }
    }
    const reader = response.body?.getReader();
    if (!reader || !response.headers.get("content-type")?.includes("text/html")) {
      await reader?.cancel();
      return fail("unrecognized_page");
    }
    const chunks = [];
    let bytes = 0;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        if (bytes > maxBytes) {
          await reader.cancel();
          return fail("unrecognized_page");
        }
        chunks.push(chunk.value);
      }
    } finally {
      reader.releaseLock();
    }
    const body = Buffer.concat(chunks);
    const charsets = response.headers.get("content-type") + " " + body.subarray(0, 4096).toString("ascii");
    const html3 = new TextDecoder(/charset\s*=\s*["']?gb(?:k|18030|2312)/i.test(charsets) ? "gb18030" : "utf-8").decode(body);
    if (/<title[^>]*>\s*(?:Security Verification|安全验证|访问验证)\s*<\/title>/i.test(html3)) return fail("access_restricted");
    return [{ url, data: parse8(html3), timestamp: Date.now(), succeeded: true }];
  } catch {
    return fail(signal?.aborted ? "timeout" : "unavailable");
  }
}

// src/services/workbuddyApi.ts
var import_promises = require("node:fs/promises");
async function loadAuthorizedSearchConfig() {
  const file = process.env.FIND_JOBS_API_CONFIG;
  if (!file) return {};
  const value = JSON.parse(await (0, import_promises.readFile)(file, "utf8"));
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("\u63A5\u53E3\u914D\u7F6E\u5FC5\u987B\u4E3A\u6309\u5E73\u53F0\u7D22\u5F15\u7684 JSON \u5BF9\u8C61");
  return value;
}
async function authorizedSearch(platform, config, query, signal) {
  const url = typeof config?.url === "string" && officialJobLink(config.url);
  if (!url || jobPlatform(url) !== platform) throw new Error("\u6388\u6743\u63A5\u53E3\u5FC5\u987B\u4E3A\u5BF9\u5E94\u62DB\u8058\u5E73\u53F0\u7684 HTTPS \u5730\u5740");
  const params = config.params ?? { keyword: "keyword", city: "city", page: "page" };
  if (typeof params !== "object" || Array.isArray(params)) throw new Error("params \u9700\u8981\u67E5\u8BE2\u5B57\u6BB5\u6620\u5C04");
  for (const [key, value] of Object.entries(query)) {
    const name = params[key];
    if (value === void 0 || value === "" || key === "page" && value === 1 && !name) continue;
    if (typeof name !== "string" || !name || ["__proto__", "prototype", "constructor"].includes(name)) {
      return { jobs: [], status: "unsupported_filters" };
    }
    url.searchParams.set(name, String(value));
  }
  const headers = { accept: "application/json" };
  if (config.tokenEnv !== void 0) {
    if (typeof config.tokenEnv !== "string" || !/^FIND_JOBS_API_TOKEN_[A-Z0-9_]+$/.test(config.tokenEnv)) throw new Error("tokenEnv \u5FC5\u987B\u662F FIND_JOBS_API_TOKEN_ \u5F00\u5934\u7684\u53D8\u91CF\u540D");
    const token = process.env[config.tokenEnv];
    if (!token) return { jobs: [], status: "login_required" };
    headers.authorization = "Bearer " + token;
  }
  try {
    const response = await fetch(url, { headers, redirect: "manual", signal });
    const code = response.status;
    if (!response.ok || !response.headers.get("content-type")?.includes("json")) {
      await response.body?.cancel();
      const status = code === 401 ? "login_required" : code === 403 ? "access_restricted" : code === 429 ? "rate_limited" : "unrecognized_page";
      return { jobs: [], status };
    }
    let rows = await response.json();
    const path10 = typeof config.rows === "string" ? config.rows : "jobs";
    for (const key of path10.split(".").filter(Boolean)) {
      rows = rows && typeof rows === "object" && Object.prototype.hasOwnProperty.call(rows, key) ? rows[key] : void 0;
    }
    if (!Array.isArray(rows)) return { jobs: [], status: "unrecognized_page" };
    const jobs = /* @__PURE__ */ new Map();
    const normalized = rows.map((row) => row && typeof row === "object" && typeof row.jobDetail === "string" ? { ...row, link: row.jobDetail } : row);
    for (const raw of harvestJobs(normalized, platform, url.origin)) {
      const position2 = typeof raw.jobDetail === "string" && officialPositionLink(raw.jobDetail, platform);
      if (!position2 || jobs.has(position2.jobId) || typeof raw.title !== "string") continue;
      jobs.set(position2.jobId, {
        title: raw.title,
        jobDetail: position2.url.href,
        source: platform,
        company: raw.company,
        salary: raw.salary,
        address: raw.address,
        publishedAt: raw.publishedAt,
        observedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    return { jobs: [...jobs.values()], status: jobs.size ? "ok" : rows.length ? "unrecognized_page" : "empty" };
  } catch {
    return { jobs: [], status: signal.aborted ? "timeout" : "unavailable" };
  }
}

// src/services/workbuddySearch.ts
var cityPaths = {
  \u5317\u4EAC: "bj",
  \u4E0A\u6D77: "sh",
  \u5E7F\u5DDE: "gz",
  \u6DF1\u5733: "sz",
  \u676D\u5DDE: "hz",
  \u6210\u90FD: "cd",
  \u5357\u4EAC: "nj",
  \u6B66\u6C49: "wuhan",
  \u82CF\u5DDE: "suzhou",
  \u5929\u6D25: "tj",
  \u897F\u5B89: "xian",
  \u957F\u6C99: "changsha"
};
function buildBrowserSearchUrl(platform, term, cityName = "", filters2) {
  switch (platform) {
    case "zhipin": {
      return buildZhipinSearchUrl(term, cityName, filters2).url;
    }
    case "liepin": {
      const params = new URLSearchParams({ key: term });
      const code = cityName ? LIEPIN_CITY_CODES[cityName] : void 0;
      if (code) {
        params.set("city", code);
        params.set("dq", code);
      }
      return "https://www.liepin.com/zhaopin/?" + params.toString();
    }
    case "51job": {
      const params = new URLSearchParams({ keyword: term, searchType: "2" });
      const area = resolve51jobCityCode(cityName);
      if (area !== "000000") params.set("jobArea", area);
      return "https://we.51job.com/pc/search?" + params.toString();
    }
    case "zhaopin": {
      const params = new URLSearchParams({ kw: term });
      const code = resolveZhaopinCityCode(cityName);
      if (code) params.set("jl", code);
      else if (cityName) params.set("jl", cityName);
      return "https://www.zhaopin.com/jobs?" + params.toString();
    }
  }
}
function match(value, term) {
  const compact = (input) => input.toLowerCase().replace(/\s+/g, "");
  return !term || typeof value === "string" && compact(value).includes(compact(term));
}
function publicConfig(url) {
  return publicPageConfigs.find((config) => config.url === url.href || config.urlPattern && new RegExp(config.urlPattern).test(url.href));
}
async function hasCdpForPlatform(platform, activeCdp) {
  if (activeCdp) return true;
  if (platform === "zhipin") {
    for (const url of bossCdpUrls()) {
      if (await portOpen(url)) return true;
    }
  }
  return false;
}
async function searchViaUserBrowserCdp(source, params, signal, timeoutMs = 25e3) {
  return platformApiSearch(source, {
    keyword: params.keyword,
    city: params.city,
    page: params.page,
    filters: params.filters,
    ...params.maxScrolls !== void 0 ? { maxScrolls: params.maxScrolls } : {},
    ...params.targetCount !== void 0 ? { targetCount: params.targetCount } : {}
  }, signal, timeoutMs);
}
async function searchWorkBuddy(args = {}, parent2, take = 25) {
  const {
    keyword = "",
    city = "",
    publicPages = [],
    allowPublicSamples = false,
    autoOpenBrowser,
    page: pageNumber = 1,
    minPerPlatform,
    salary,
    workYear,
    experience,
    education,
    degree,
    jobType,
    industry,
    scale,
    stage,
    area,
    multiBusinessDistrict
  } = args;
  const maxPages = args.maxPages ?? (minPerPlatform ? Math.min(10, Math.max(3, Math.ceil(minPerPlatform / 15) + 1)) : 2);
  const zhipinMaxScrolls = args.maxScrolls !== void 0 ? args.maxScrolls : minPerPlatform ? Math.min(40, Math.max(3, Math.ceil(minPerPlatform / 12))) : args.maxPages !== void 0 ? Math.min(40, args.maxPages) : 3;
  const perPlatformTake = Math.max(take, minPerPlatform ?? 0, maxPages * 25, (zhipinMaxScrolls + 1) * 20);
  const filterValues = [salary, workYear, experience, education, degree, jobType, industry, scale, stage, area, multiBusinessDistrict];
  if (typeof keyword !== "string" || !keyword.trim() || keyword.length > 100 || typeof city !== "string" || city.length > 50 || !Number.isSafeInteger(pageNumber) || pageNumber < 1 || pageNumber > 25 || !Number.isSafeInteger(maxPages) || maxPages < 1 || pageNumber + maxPages > 26 || typeof allowPublicSamples !== "boolean" || args.maxScrolls !== void 0 && (!Number.isSafeInteger(args.maxScrolls) || args.maxScrolls < 0 || args.maxScrolls > 40) || minPerPlatform !== void 0 && (!Number.isSafeInteger(minPerPlatform) || minPerPlatform < 1 || minPerPlatform > 300) || autoOpenBrowser !== void 0 && typeof autoOpenBrowser !== "boolean" || filterValues.some((value) => value !== void 0 && (typeof value !== "string" || value.length > 200))) {
    throw new Error("keyword \u5FC5\u586B\uFF0C\u8BF7\u68C0\u67E5 city\u3001page\u3001maxScrolls \u548C\u7B5B\u9009\u6761\u4EF6");
  }
  const platforms2 = args.platforms ?? jobSearchUrls.map((source) => source.name);
  if (!Array.isArray(platforms2) || !platforms2.length || platforms2.some((platform) => !jobSearchUrls.some((source) => source.name === platform)) || !Array.isArray(publicPages) || publicPages.length > jobSearchUrls.length) {
    throw new Error("\u5E73\u53F0\u6216\u516C\u5F00\u804C\u4F4D\u5217\u8868\u65E0\u6548");
  }
  const overrides = /* @__PURE__ */ new Map();
  for (const value of publicPages) {
    const link = typeof value === "string" && value.length <= 2048 ? officialJobLink(value) : void 0;
    const platform = link && jobPlatform(link);
    if (!link || !platform || !publicConfig(link) || overrides.has(platform) || platform === "51job" && !/^\/[^/]+\/[^/]+\/$/.test(link.pathname) || !platforms2.some((item) => item === platform)) {
      throw new Error("\u6BCF\u4E2A\u6240\u9009\u5E73\u53F0\u6700\u591A\u63D0\u4F9B\u4E00\u4E2A\u5DF2\u652F\u6301\u7684\u5B98\u65B9\u516C\u5F00\u5217\u8868\u94FE\u63A5");
    }
    overrides.set(platform, link);
  }
  const cityName = city.trim().replace(/市$/, "");
  const paths = Object.prototype.hasOwnProperty.call(cityPaths, cityName) ? cityPaths[cityName] : void 0;
  const term = keyword.trim();
  const liepinCategory = /^(?:web\s*)?前端(?:开发)?(?:工程师|职位)?$/i.test(term) ? "zpqianduankaifa/" : /^产品经理(?:职位)?$/.test(term) ? "zpchanpinjingli/" : "";
  const rawFilters = {
    salary,
    workYear: workYear ?? experience,
    education: education ?? degree,
    jobType,
    industry,
    scale,
    stage,
    area: area ?? multiBusinessDistrict
  };
  const normalizedFilters = normalizeFilters(rawFilters);
  const apis = await loadAuthorizedSearchConfig();
  const cdpEnabled = process.env.MCP_JOBS_DISABLE_PLATFORM_APIS !== "1";
  const savedProfile = hasSavedProfile();
  const canLaunchUserBrowser = cdpEnabled && process.env.MCP_JOBS_CDP_PORT !== "0" && (0, import_node_fs2.existsSync)(chromeBinary());
  let activeCdp = cdpEnabled ? await resolveCdpUrl() : null;
  let browserReopened = false;
  const needsCdpForAnyPlatform = platforms2.some((platform) => !apis[platform] && !overrides.has(platform));
  if (cdpEnabled && !activeCdp && canLaunchUserBrowser && needsCdpForAnyPlatform && autoOpenBrowser === true) {
    if (await ensureManagedChrome("about:blank")) {
      activeCdp = await resolveCdpUrl();
      browserReopened = Boolean(activeCdp);
    }
  }
  const totalBudgetEnv = Number(process.env.MCP_JOBS_TOTAL_TIMEOUT_MS);
  const totalDeadline = Number.isFinite(totalBudgetEnv) && totalBudgetEnv >= 15e3 ? Date.now() + totalBudgetEnv : void 0;
  const selectedSources = jobSearchUrls.filter((source) => platforms2.includes(source.name));
  const results = [];
  for (const entry of selectedSources) results.push(await (async (entry2) => {
    const { name: source, browserUrl } = entry2;
    const openUrl = buildBrowserSearchUrl(source, term, cityName, rawFilters);
    const loginUrl = jobLoginUrls[source];
    const initial = { source, coverage: "public_page", count: 0, browserUrl };
    const remainingTotal = totalDeadline !== void 0 ? totalDeadline - Date.now() : void 0;
    if (parent2?.aborted || remainingTotal !== void 0 && remainingTotal < 6e3) {
      return {
        jobs: [],
        source: {
          ...initial,
          coverage: "browser",
          status: "timeout",
          openUrl,
          action: "\u591A\u5E73\u53F0\u4E32\u884C\u641C\u7D22\u8FBE\u5230\u603B\u65F6\u957F\u9884\u7B97\u4E0A\u9650\uFF0C\u672A\u8F6E\u5230\u8BE5\u5E73\u53F0\uFF1B\u5DF2\u5B8C\u6210\u7684\u5E73\u53F0\u6570\u636E\u5DF2\u5B8C\u6574\u8FD4\u56DE\uFF0C\u8BF7\u4EC5\u5BF9\u8BE5\u5E73\u53F0\u4F20 platforms \u5355\u72EC\u8865\u6293"
        }
      };
    }
    const basePlatformTimeoutMs = source === "zhipin" ? Math.max(45e3, 12e3 + zhipinMaxScrolls * 8e3 + 15e3) : Math.max(6e4, maxPages * 35e3);
    const platformTimeoutMs = remainingTotal !== void 0 ? Math.min(basePlatformTimeoutMs, Math.max(1e4, remainingTotal - 2e3)) : basePlatformTimeoutMs;
    const signal = parent2 ? AbortSignal.any([parent2, AbortSignal.timeout(platformTimeoutMs)]) : AbortSignal.timeout(platformTimeoutMs);
    const api = apis[source];
    if (api && !overrides.has(source)) {
      try {
        let status2 = "empty";
        const seen = /* @__PURE__ */ new Map();
        for (let page2 = pageNumber; page2 < pageNumber + maxPages; page2++) {
          const result = await authorizedSearch(source, api, { keyword: term, city: cityName, page: page2, salary, workYear, education, jobType }, signal);
          status2 = result.status;
          if (status2 !== "ok") break;
          for (const job of result.jobs) seen.set(String(job.jobDetail), job);
        }
        const jobs3 = [...seen.values()].slice(0, perPlatformTake);
        const partial = jobs3.length > 0 && status2 !== "ok" && status2 !== "empty";
        return { jobs: jobs3, source: {
          ...initial,
          coverage: "search_api",
          status: jobs3.length ? "ok" : status2,
          count: jobs3.length,
          ...partial ? { partial, interruption: status2 } : {}
        } };
      } catch {
        return { jobs: [], source: { ...initial, coverage: "search_api", status: "unavailable", action: "\u68C0\u67E5\u672C\u5730\u6388\u6743\u63A5\u53E3\u914D\u7F6E" } };
      }
    }
    const cdpConnected = cdpEnabled && !overrides.has(source) && await hasCdpForPlatform(source, activeCdp);
    const canTryHttpNoBrowser = cdpEnabled && !overrides.has(source) && source === "51job";
    if (cdpConnected || canTryHttpNoBrowser) {
      const seen = /* @__PURE__ */ new Map();
      let lastStatus = null;
      let pagesCompleted = 0;
      let firstPageRawCount = 0;
      let lastPageRawCount = 0;
      let converged = false;
      let convergedBy = null;
      let resolvedCoverage = "search_api";
      if (source === "zhipin") {
        const targetCount = args.maxScrolls === void 0 && minPerPlatform ? Math.max(minPerPlatform, 30) : void 0;
        const res = await searchViaUserBrowserCdp(
          source,
          { keyword: term, city: cityName || void 0, page: 1, filters: rawFilters, maxScrolls: zhipinMaxScrolls, targetCount },
          signal,
          Math.max(3e4, platformTimeoutMs - 2e3)
        ).catch(() => null);
        lastStatus = res;
        if (res && res.status === "ok") {
          if (res.coverage === "rendered_dom") resolvedCoverage = "rendered_dom";
          pagesCompleted = (res.diagnostics?.scrollCount ?? 0) + 1;
          converged = Boolean(res.diagnostics?.converged);
          for (const item of res.jobs) {
            const link = officialJobLink(item.jobDetail);
            if (!link || jobPlatform(link) !== source) continue;
            link.hash = "";
            link.search = "";
            const pos = officialPositionLink(link.href, source);
            const encId = typeof item.encryptJobId === "string" && item.encryptJobId.trim() ? item.encryptJobId.trim() : "";
            const key = encId || (pos ? pos.jobId : link.href);
            if (!seen.has(key)) {
              seen.set(key, { ...item, jobDetail: pos ? pos.url.href : link.href, source, observedAt: (/* @__PURE__ */ new Date()).toISOString() });
            }
          }
        }
      } else {
        const platformDeadline = Date.now() + platformTimeoutMs;
        for (let page2 = pageNumber; page2 < pageNumber + maxPages && !signal.aborted; page2++) {
          const remainingPageBudget = Math.max(8e3, Math.min(35e3, platformDeadline - Date.now() - 1e3));
          const res = await searchViaUserBrowserCdp(source, { keyword: term, city: cityName || void 0, page: page2, filters: rawFilters }, signal, remainingPageBudget).catch(() => null);
          lastStatus = res;
          if (!res || res.status !== "ok") {
            if (res?.status === "empty") {
              converged = true;
              convergedBy = res.diagnostics?.hasMore === false ? "has_more_false" : "empty";
            }
            break;
          }
          if (res.coverage === "rendered_dom") resolvedCoverage = "rendered_dom";
          pagesCompleted++;
          if (pagesCompleted === 1) firstPageRawCount = res.jobs.length;
          lastPageRawCount = res.jobs.length;
          const beforeSize = seen.size;
          for (const item of res.jobs) {
            const link = officialJobLink(item.jobDetail);
            if (!link || jobPlatform(link) !== source) continue;
            if (link.hostname === "m.liepin.com") link.hostname = "www.liepin.com";
            link.hash = "";
            link.search = "";
            const pos = officialPositionLink(link.href, source);
            const key = pos ? pos.jobId : link.href;
            if (!seen.has(key)) {
              seen.set(key, { ...item, jobDetail: pos ? pos.url.href : link.href, source, observedAt: (/* @__PURE__ */ new Date()).toISOString() });
            }
          }
          const fresh = seen.size - beforeSize;
          if (res.diagnostics?.hasMore === false) {
            converged = true;
            convergedBy = "has_more_false";
            break;
          }
          if (fresh === 0) {
            converged = true;
            convergedBy = "no_new";
            break;
          }
          if (minPerPlatform && seen.size >= minPerPlatform) {
            converged = true;
            convergedBy = "target";
            break;
          }
          if (page2 + 1 < pageNumber + maxPages) {
            await (0, import_promises2.setTimeout)(1400, void 0, { signal }).catch(() => {
            });
          }
        }
      }
      if (pagesCompleted > 0) {
        const rawJobs = [...seen.values()];
        const locationMatched = (source === "liepin" || source === "51job") && cityName ? rawJobs.filter((job) => match(job.address, cityName)) : rawJobs;
        const jobs3 = clientFilter(locationMatched, normalizedFilters).slice(0, perPlatformTake);
        const stopReason = lastStatus?.diagnostics?.stopReason;
        const zhipinInterrupted = source === "zhipin" && Boolean(stopReason && ["restricted", "login_required", "timeout_budget", "aborted", "scroll_failed"].includes(stopReason));
        const paginationStalled = convergedBy === "no_new" && pagesCompleted < 3 && firstPageRawCount >= 15 && lastPageRawCount > 0;
        const partial = source === "zhipin" ? zhipinInterrupted : pagesCompleted < maxPages && (!converged || paginationStalled) && lastStatus?.status !== "empty";
        const interruption = zhipinInterrupted ? stopReason === "restricted" ? "access_restricted" : stopReason === "login_required" ? "login_required" : "timeout" : paginationStalled ? "pagination_stalled" : lastStatus?.status;
        return {
          jobs: jobs3,
          source: {
            ...initial,
            coverage: resolvedCoverage,
            status: jobs3.length ? "ok" : "empty",
            count: jobs3.length,
            ...partial ? { partial, ...interruption ? { interruption } : {} } : {},
            ...lastStatus?.cached ? { cached: true, cachedAt: lastStatus.cachedAt } : {},
            ...lastStatus?.stale ? { stale: true } : {},
            diagnostics: {
              ...lastStatus?.diagnostics ?? {},
              pagesCompleted,
              converged
            }
          }
        };
      }
      if (lastStatus && lastStatus.status === "login_required") {
        return {
          jobs: [],
          source: {
            ...initial,
            coverage: "browser",
            status: "login_required",
            loginUrl,
            openUrl,
            ...lastStatus.diagnostics ? { diagnostics: lastStatus.diagnostics } : {},
            action: lastStatus.note ?? "\u8BF7\u5F15\u5BFC\u7528\u6237\u5728\u771F\u5B9E\u6D4F\u89C8\u5668\u767B\u5F55\u8BE5\u539F\u7AD9\uFF1A\u8C03\u7528 login \u6253\u5F00\u5B98\u65B9\u767B\u5F55\u9875\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0C\u5B8C\u6210\u540E\u4EC5\u5BF9\u8BE5\u5E73\u53F0\u91CD\u8DD1 search"
          }
        };
      }
      if (lastStatus && ["empty", "access_restricted", "rate_limited"].includes(lastStatus.status)) {
        return {
          jobs: [],
          source: {
            ...initial,
            coverage: lastStatus.coverage ?? "search_api",
            status: lastStatus.status,
            openUrl,
            ...lastStatus.cached ? { cached: true, cachedAt: lastStatus.cachedAt } : {},
            ...lastStatus.stale ? { stale: true } : {},
            ...lastStatus.diagnostics ? { diagnostics: lastStatus.diagnostics } : {},
            ...lastStatus.status === "rate_limited" ? { action: "\u539F\u7AD9\u89E6\u53D1\u9891\u63A7\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" } : lastStatus.status === "access_restricted" ? { action: "\u539F\u7AD9\u89E6\u53D1\u8BBF\u95EE\u9A8C\u8BC1\uFF08\u5982 Security Verification\uFF09\u3002\u8BF7\u8C03\u7528 open-browser \u4F20\u8BE5 platform \u548C openUrl \u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u7F6E\u524D\u6253\u5F00\u9875\u9762\uFF0C\u7531\u7528\u6237\u4EB2\u81EA\u5B8C\u6210\u9A8C\u8BC1\u540E\u4EC5\u5BF9\u8BE5\u5E73\u53F0\u91CD\u8DD1 search" } : {}
          }
        };
      }
      if (cdpConnected && lastStatus && ["capture_timeout", "parse_empty", "capture_failed", "timeout", "unavailable"].includes(lastStatus.status)) {
        return {
          jobs: [],
          source: {
            ...initial,
            coverage: "browser",
            status: lastStatus.status,
            openUrl,
            ...lastStatus.diagnostics ? { diagnostics: lastStatus.diagnostics } : {},
            action: lastStatus.note ?? "\u5DF2\u8FDE\u63A5\u771F\u5B9E\u6D4F\u89C8\u5668\u4F46\u672C\u6B21\u6293\u5305\u672A\u6355\u83B7\u5230\u804C\u4F4D\u6570\u636E\uFF08\u975E\u767B\u5F55\u95EE\u9898\uFF09\u3002\u8BF7\u91CD\u8BD5\u6216\u76F4\u63A5\u8BFB\u53D6\u5DF2\u6E32\u67D3\u9875\u9762\uFF0C\u65E5\u62A5\u4E2D\u8BB0\u4E3A\u300C\u672C\u8F6E\u672A\u8986\u76D6\u300D\uFF0C\u5207\u52FF\u5199\u300C\u65E0\u65B0\u589E\u5C97\u4F4D\u300D"
          }
        };
      }
      if (cdpConnected && !lastStatus) {
        return {
          jobs: [],
          source: {
            ...initial,
            coverage: "browser",
            status: "capture_failed",
            openUrl,
            action: "\u5DF2\u8FDE\u63A5\u771F\u5B9E\u6D4F\u89C8\u5668\u4F46\u6293\u5305\u94FE\u8DEF\u672A\u8FD4\u56DE\u7ED3\u679C\uFF08\u975E\u767B\u5F55\u95EE\u9898\uFF09\u3002\u8BF7\u68C0\u67E5\u539F\u7AD9\u9875\u9762\u6E32\u67D3\u72B6\u6001\u540E\u91CD\u8BD5\uFF0C\u65E5\u62A5\u4E2D\u8BB0\u4E3A\u300C\u672C\u8F6E\u672A\u8986\u76D6\u300D\uFF0C\u5207\u52FF\u5199\u300C\u65E0\u65B0\u589E\u5C97\u4F4D\u300D"
          }
        };
      }
    }
    const autoPublicFallback = allowPublicSamples || !cdpConnected && !canLaunchUserBrowser;
    const defaultUrl = autoPublicFallback && source === "liepin" && paths && pageNumber === 1 && !salary && !workYear && !education && !jobType ? `https://www.liepin.com/city-${paths}/${liepinCategory}` : void 0;
    const url = overrides.get(source) ?? (defaultUrl && new URL(defaultUrl));
    const parse8 = url && publicConfig(url)?.parsePublicHtml;
    if (!url || !parse8) {
      if (canLaunchUserBrowser) {
        return { jobs: [], source: {
          ...initial,
          coverage: "browser",
          status: "login_required",
          loginUrl,
          openUrl,
          action: savedProfile ? "\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u5DF2\u5173\u95ED\u4E14\u91CD\u5F00\u672A\u8FDE\u63A5\uFF0C\u8BF7\u5F15\u5BFC\u7528\u6237\u8C03\u7528 open-browser \u6216 login \u6CBF\u7528\u539F\u6301\u4E45\u5316 profile \u91CD\u65B0\u6253\u5F00\u6D4F\u89C8\u5668\u5E76\u68C0\u67E5/\u5B8C\u6210\u767B\u5F55\uFF0C\u7136\u540E\u91CD\u8DD1 search" : "\u5C1A\u672A\u8FDE\u63A5\u5DF2\u767B\u5F55\u7684\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u3002\u8BF7\u5148\u8C03\u7528 login \u7528\u6301\u4E45\u5316 profile \u62C9\u8D77\u672C\u673A Chrome/Edge\uFF08\u96F6 Playwright\uFF09\u5F15\u5BFC\u7528\u6237\u767B\u5F55\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0C\u5B8C\u6210\u540E\u91CD\u8DD1 search \u4ECE\u539F\u7AD9\u83B7\u53D6\u5B9E\u65F6\u6570\u636E"
        } };
      }
      return { jobs: [], source: {
        ...initial,
        coverage: "browser",
        status: "browser_required",
        loginUrl,
        openUrl,
        action: "\u5F53\u524D\u73AF\u5883\u672A\u68C0\u6D4B\u5230\u53EF\u76F4\u8FDE\u7684\u672C\u673A Chrome/Edge\u3002\u53EF\u4F18\u5148\u901A\u8FC7\u6D4F\u89C8\u5668\u64CD\u63A7\u6253\u5F00 openUrl\uFF0C\u6216\u6309\u6280\u80FD\u964D\u7EA7\u8DEF\u5F84\u68C0\u7D22\u8BE5\u5E73\u53F0\u5B98\u65B9\u57DF\u540D\uFF08\u5982 zhipin.com/liepin.com/51job.com/zhaopin.com\uFF09\u7684\u516C\u5F00\u5728\u62DB\u804C\u4F4D\u9875\u5E76\u6807\u6CE8\u6765\u6E90"
      } };
    }
    const [page] = await readPublicHtml(url.href, parse8, signal);
    const metadata = { ...initial, publicPageUrl: url.href };
    if (!page.succeeded) {
      return { jobs: [], source: { ...metadata, status: page.failure ?? "unavailable" } };
    }
    const cards = Array.isArray(page.data.jobInfo) ? page.data.jobInfo : [];
    const parsed = /* @__PURE__ */ new Map();
    for (const card of cards) {
      if (!card || typeof card !== "object") continue;
      const item = card;
      if (typeof item.title !== "string" || !item.title.trim() || typeof item.jobDetail !== "string") continue;
      const link = officialJobLink(item.jobDetail, url.href);
      const position2 = link && officialPositionLink(link.href, source);
      if (position2 && !parsed.has(position2.jobId)) {
        parsed.set(position2.jobId, { ...item, jobDetail: position2.url.href, source, observedAt: new Date(page.timestamp).toISOString() });
      }
    }
    const cityScoped = Boolean(paths) && !overrides.has(source);
    const jobs2 = [...parsed.values()].filter((job) => match(job.title, term) && (cityScoped || match(job.address, cityName))).slice(0, take);
    const status = !parsed.size ? "unrecognized_page" : jobs2.length ? "ok" : "sample_no_match";
    return { jobs: jobs2, source: { ...metadata, status, count: jobs2.length, scanned: parsed.size } };
  })(entry));
  const jobs = results.flatMap((item) => item.jobs);
  const sources = results.map((item) => item.source);
  const needsLogin = sources.filter((source) => source.status === "login_required");
  const needsVerification = sources.filter((source) => source.status === "access_restricted");
  const needsBrowser = sources.filter((source) => source.status === "browser_required");
  const browserClosedWithSavedProfile = !activeCdp && savedProfile && canLaunchUserBrowser;
  const nextAction = browserClosedWithSavedProfile && needsLogin.length ? {
    type: "reopen_browser",
    command: "open-browser",
    platforms: needsLogin.map((source) => source.source),
    query: { keyword: term, ...cityName ? { city: cityName } : {} },
    instruction: "\u68C0\u6D4B\u5230\u4F60\u4E4B\u524D\u4F7F\u7528\u7684\u6301\u4E45\u5316\u6D4F\u89C8\u5668\u5DF2\u5173\u95ED\uFF08\u539F profile \u548C\u767B\u5F55\u6570\u636E\u4ECD\u4FDD\u5B58\u5728\u672C\u5730\uFF09\u3002\u8BF7\u544A\u77E5\u7528\u6237\u5E76\u8C03\u7528 open-browser\uFF08\u6216\u5E26 autoOpenBrowser: true \u91CD\u8DD1 search\uFF09\u6CBF\u7528\u539F profile \u91CD\u65B0\u6253\u5F00\u771F\u5B9E\u6D4F\u89C8\u5668\uFF1B\u4E25\u7981\u5728 Bash \u4E2D\u624B\u5199 Chrome \u542F\u52A8\u547D\u4EE4\u6216\u4F7F\u7528 Playwright\u3002"
  } : needsLogin.length ? {
    type: "login_required",
    command: "login",
    platforms: needsLogin.map((source) => source.source),
    loginUrls: Object.fromEntries(needsLogin.map((source) => [source.source, jobLoginUrls[source.source]])),
    ...needsVerification.length ? {
      verificationPlatforms: needsVerification.map((source) => source.source),
      verificationUrls: Object.fromEntries(needsVerification.map((source) => [source.source, source.openUrl ?? source.browserUrl ?? jobLoginUrls[source.source]]))
    } : {},
    partialResults: jobs.length > 0,
    query: { keyword: term, ...cityName ? { city: cityName } : {} },
    instruction: jobs.length > 0 ? "\u5DF2\u62FF\u5230\u90E8\u5206\u5E73\u53F0\u7ED3\u679C\uFF0C\u4F46\u4ECD\u6709\u76EE\u6807\u5E73\u53F0\u672A\u767B\u5F55\u3002\u8BF7\u5148\u7B80\u660E\u5448\u73B0\u5DF2\u62FF\u5230\u7684\u7ED3\u679C\uFF0C\u5E76\u7ACB\u5373\u660E\u786E\u5F15\u5BFC\u7528\u6237\u5B8C\u6210\u5269\u4F59\u5E73\u53F0\u767B\u5F55\uFF1A\u4E3B\u52A8\u8C03\u7528 login\uFF08\u6CBF\u7528\u539F\u6301\u4E45\u5316 profile \u6253\u5F00\u771F\u5B9E\u6D4F\u89C8\u5668\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0CwaitSeconds \u5EFA\u8BAE 120\uFF09\uFF0C\u4E0D\u8981\u628A\u626B\u7801\u767B\u5F55\u5F31\u5316\u6210\u6587\u672B\u201C\u4E0B\u4E00\u6B65\u53EF\u9009 \u2460\u2461\u2462\u201D\uFF1B\u5982\u6709\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\u7684\u5E73\u53F0\u5219\u8C03\u7528 open-browser \u7F6E\u524D\u65B9\u4FBF\u7528\u6237\u4EB2\u81EA\u9A8C\u8BC1\uFF1B\u767B\u5F55\u5B8C\u6210\u540E\u4EC5\u5BF9\u7F3A\u5931\u5E73\u53F0\u4F20 platforms \u91CD\u8DD1 search \u8865\u9F50\u56DB\u7AD9\u3002" : "\u68C0\u6D4B\u5230\u76EE\u6807\u5E73\u53F0\u5C1A\u672A\u767B\u5F55\uFF1A\u8BF7\u660E\u786E\u544A\u77E5\u7528\u6237\u9700\u8981\u767B\u5F55\u54EA\u4E9B\u62DB\u8058\u5E73\u53F0\uFF0C\u5E76\u7ACB\u5373\u4E3B\u52A8\u8C03\u7528 login\uFF08\u6CBF\u7528\u6301\u4E45\u5316 profile \u6253\u5F00\u672C\u673A\u771F\u5B9E\u6D4F\u89C8\u5668\u5B98\u65B9\u767B\u5F55\u9875\u5E76\u6301\u7EED\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0CwaitSeconds \u5EFA\u8BAE 120\uFF09\uFF0C\u4E0D\u8981\u628A\u767B\u5F55\u585E\u8FDB\u6587\u672B\u201C\u4E0B\u4E00\u6B65\u53EF\u9009\u201D\u83DC\u5355\uFF1B\u767B\u5F55\u5B8C\u6210\u540E\u7ACB\u523B\u91CD\u8DD1 search\u3002\u4EC5\u5F53 login \u8FD4\u56DE manual_required\uFF08\u65E0\u56FE\u5F62\u6C99\u7BB1\uFF09\u65F6\u624D\u6539\u8D70\u516C\u5F00\u901A\u9053\u964D\u7EA7\u3002"
  } : needsVerification.length ? {
    type: "verification_required",
    command: "open-browser",
    platforms: needsVerification.map((source) => source.source),
    urls: Object.fromEntries(needsVerification.map((source) => [source.source, source.openUrl ?? source.browserUrl ?? jobLoginUrls[source.source]])),
    partialResults: jobs.length > 0,
    query: { keyword: term, ...cityName ? { city: cityName } : {} },
    instruction: "\u4E0A\u8FF0\u539F\u7AD9\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF08\u5982 Security Verification\uFF09\uFF0C\u7981\u6B62\u81EA\u52A8\u7ED5\u8FC7\u3002\u8BF7\u8C03\u7528 open-browser\uFF08\u4F20 platform \u548C\u5BF9\u5E94 url\uFF09\u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u6CBF\u7528\u539F profile \u7F6E\u524D\u6253\u5F00\u8BE5\u539F\u7AD9\u9875\u9762\uFF0C\u8BF7\u7528\u6237\u4EB2\u81EA\u5B8C\u6210\u9A8C\u8BC1\u540E\u56DE\u590D\uFF0C\u518D\u4EC5\u5BF9\u7F3A\u5931\u5E73\u53F0\u4F20 platforms \u91CD\u8DD1 search \u8865\u9F50\u3002"
  } : needsBrowser.length ? {
    type: "open_browser",
    platforms: needsBrowser.map((source) => source.source),
    query: { keyword: term, ...cityName ? { city: cityName } : {} },
    instruction: "\u5F53\u524D\u73AF\u5883\u672A\u68C0\u6D4B\u5230\u53EF\u76F4\u8FDE\u7684\u672C\u673A\u6D4F\u89C8\u5668\u8C03\u8BD5\u7AEF\u53E3\u3002\u82E5\u5177\u5907\u6D4F\u89C8\u5668\u64CD\u63A7\u80FD\u529B\u8BF7\u6253\u5F00 openUrl \u68C0\u7D22\uFF1B\u82E5\u5904\u4E8E\u65E0\u56FE\u5F62\u754C\u9762\u6C99\u7BB1\uFF0C\u8BF7\u76F4\u63A5\u5207\u6362\u5230 L2 \u964D\u7EA7\u8DEF\u5F84\uFF08\u516C\u5F00\u9875 / \u7F51\u9875\u68C0\u7D22\u5404\u62DB\u8058\u5E73\u53F0\u5B98\u65B9\u57DF\u540D\u516C\u5F00\u5728\u62DB\u804C\u4F4D\u9875\uFF09\u8865\u9F50\u771F\u5B9E\u5C97\u4F4D\u5217\u8868\u5E76\u5982\u5B9E\u6807\u6CE8\u6765\u6E90\uFF0C\u4E0D\u8981\u7A7A\u624B\u8FD4\u56DE\u3002"
  } : void 0;
  const captureFailed = sources.filter((source) => ["capture_timeout", "parse_empty", "capture_failed"].includes(source.status));
  const coveredSources = sources.filter((source) => (source.status === "ok" || source.status === "empty") && !source.partial);
  const coveredPlatforms = coveredSources.map((source) => source.source);
  const uncoveredPlatforms = sources.filter((source) => !coveredPlatforms.includes(source.source)).map((source) => source.source);
  const countsByPlatform = Object.fromEntries(sources.map((source) => [source.source, source.count]));
  const sufficientPlatforms = minPerPlatform ? sources.filter((source) => source.count >= minPerPlatform).map((source) => source.source) : void 0;
  const insufficientPlatforms = minPerPlatform ? sources.filter((source) => source.count < minPerPlatform).map((source) => ({ platform: source.source, count: source.count, target: minPerPlatform })) : void 0;
  const coverageSummary = {
    status: coveredPlatforms.length === sources.length ? "full" : coveredPlatforms.length > 0 ? "partial" : "none",
    coveredPlatforms,
    uncoveredPlatforms,
    countsByPlatform,
    ...minPerPlatform ? {
      minPerPlatform,
      sufficientPlatforms,
      insufficientPlatforms,
      researchSufficiency: insufficientPlatforms.length === 0 ? "sufficient" : "insufficient"
    } : {}
  };
  return {
    jobs,
    sources,
    failed: sources.filter((source) => source.partial || !["ok", "empty", "sample_no_match", "browser_required", "login_required", "access_restricted"].includes(source.status)),
    captureFailed,
    sampleCoverage: sources.filter((source) => source.coverage === "public_page"),
    needsLogin,
    needsVerification,
    needsBrowser,
    coverageSummary,
    browserConnected: Boolean(activeCdp),
    browserReopened,
    browserClosedWithSavedProfile,
    hasSavedProfile: savedProfile,
    profileDir: (0, import_node_path2.resolve)(profileDir()),
    ...activeCdp ? { cdpUrl: activeCdp } : {},
    ...nextAction ? { nextAction } : {}
  };
}

// src/core/watchState.ts
var fs9 = __toESM(require("node:fs"));
var path9 = __toESM(require("node:path"));
var import_node_crypto4 = require("node:crypto");
init_browser();
var MAX_SEEN = 2e3;
var PAGE_SIZE = 100;
var PENDING_TTL_MS = 14 * 24 * 60 * 60 * 1e3;
var emptyWatch = () => ({ generation: 0, sources: {}, notices: [], lastId: 0 });
var watchDir = (id, mode) => path9.join(path9.resolve(profileDir()) + (mode === "mcp" ? ".watches" : ".workbuddy-watches"), id);
var revisionFile = (revision) => String(revision).padStart(12, "0") + ".json";
function revisions(dir) {
  try {
    return fs9.readdirSync(dir).filter((name) => /^\d{12}\.json$/.test(name)).sort();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}
function readWatch(dir) {
  const latest = revisions(dir).at(-1);
  if (!latest) return { revision: 0, state: emptyWatch() };
  return {
    revision: Number(latest.slice(0, 12)),
    state: JSON.parse(fs9.readFileSync(path9.join(dir, latest), "utf8"))
  };
}
function updateWatch(dir, update2) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const { revision, state } = readWatch(dir);
    const { result, changed } = update2(state);
    if (!changed) return result;
    fs9.mkdirSync(dir, { recursive: true, mode: 448 });
    const temp = path9.join(dir, "." + (0, import_node_crypto4.randomUUID)());
    try {
      fs9.writeFileSync(temp, JSON.stringify(state), { flag: "wx", mode: 384, flush: true });
      fs9.linkSync(temp, path9.join(dir, revisionFile(revision + 1)));
    } catch (error) {
      if (error.code === "EEXIST") continue;
      throw error;
    } finally {
      fs9.rmSync(temp, { force: true });
    }
    return result;
  }
  throw new Error("\u76D1\u63A7\u72B6\u6001\u6B63\u5728\u66F4\u65B0\uFF0C\u8BF7\u91CD\u8BD5");
}
function watchKey(args) {
  const platforms2 = args.platforms?.length ? [...new Set(args.platforms)].sort() : jobSearchUrls.map((source) => source.name).sort();
  const watchId = (0, import_node_crypto4.createHash)("sha1").update([args.keyword.trim().toLowerCase(), args.city?.trim() ?? "", platforms2.join(",")].join("|")).digest("hex").slice(0, 12);
  return { watchId, platforms: platforms2 };
}
async function watchCheckWithSearch(search, args, signal, mode = "mcp") {
  const { watchId, platforms: platforms2 } = watchKey(args);
  const dir = watchDir(watchId, mode);
  const { state: initial } = readWatch(dir);
  const startedAt = Date.now();
  const observed = args.observed;
  const searched = observed ? null : await search({ ...args, platforms: platforms2 }, signal);
  const jobs = observed?.jobs ?? searched.jobs;
  const sources = observed ? observed.sources.map((platform) => ({
    source: platform,
    coverage: "browser",
    status: "ok",
    count: jobs.filter((job) => job.source === platform && typeof job.jobDetail === "string").length
  })) : searched.sources;
  const checkedAt = /* @__PURE__ */ new Date();
  const now = checkedAt.getTime();
  const healthy = sources.filter((source) => !source.partial && (source.status === "ok" || source.status === "empty" || source.status === "sample_no_match"));
  return updateWatch(dir, (state) => {
    let baseline = false;
    let changed = false;
    if (!signal?.aborted && state.generation === initial.generation) {
      for (const source of healthy) {
        const key = source.source + ":" + source.coverage;
        const previous = state.sources[key];
        if (previous && previous.checkedAt > startedAt) continue;
        const current = /* @__PURE__ */ new Map();
        for (const job of jobs) {
          if (job.source !== source.source || typeof job.jobDetail !== "string") continue;
          const url = officialJobLink(job.jobDetail);
          if (url) current.set(url.origin + url.pathname, job);
        }
        if (!previous) {
          changed = true;
          state.sources[key] = { seen: [...current.keys()].slice(-MAX_SEEN), pending: {}, checkedAt: now };
          baseline = true;
          continue;
        }
        const seen = new Set(previous.seen);
        const pending = {};
        for (const [id, job] of current) {
          if (seen.has(id)) continue;
          const firstSeenAt = previous.pending[id];
          if (mode === "workbuddy" || firstSeenAt !== void 0 && now - firstSeenAt < PENDING_TTL_MS) {
            state.notices.push({ id: ++state.lastId, job });
            seen.add(id);
          } else {
            pending[id] = now;
          }
        }
        const nextSeen = [...seen].slice(-MAX_SEEN);
        const nextPending = Object.fromEntries(Object.entries(pending).slice(-MAX_SEEN));
        if (JSON.stringify(nextSeen) !== JSON.stringify(previous.seen) || JSON.stringify(nextPending) !== JSON.stringify(previous.pending)) {
          changed = true;
          state.sources[key] = { seen: nextSeen, pending: nextPending, checkedAt: now };
        }
      }
    }
    const notices = signal?.aborted ? [] : state.notices.slice(0, PAGE_SIZE);
    const coveredPlatforms = healthy.map((source) => source.source);
    const uncoveredPlatforms = sources.filter((source) => !coveredPlatforms.includes(source.source)).map((source) => source.source);
    const countsByPlatform = Object.fromEntries(sources.map((source) => [source.source, source.count]));
    const coverageSummary = {
      status: coveredPlatforms.length === sources.length ? "full" : coveredPlatforms.length > 0 ? "partial" : "none",
      coveredPlatforms,
      uncoveredPlatforms,
      countsByPlatform
    };
    return {
      changed,
      result: {
        watchId,
        keyword: args.keyword,
        city: args.city,
        newJobs: notices.map(({ id, job }) => ({ ...job, notificationId: id })),
        totalJobs: jobs.length,
        newCount: notices.length,
        baseline,
        sources,
        coverageSummary,
        ...mode === "workbuddy" ? {
          failed: sources.filter((source) => !healthy.includes(source) && source.status !== "browser_required" && source.status !== "login_required" && source.status !== "access_restricted"),
          needsLogin: sources.filter((source) => source.status === "login_required"),
          needsVerification: sources.filter((source) => source.status === "access_restricted"),
          needsBrowser: sources.filter((source) => source.status === "browser_required"),
          sampleCoverage: sources.filter((source) => source.coverage === "public_page"),
          ...sources.some((source) => source.status === "login_required") ? { nextAction: {
            type: "login_required",
            command: "login",
            platforms: sources.filter((source) => source.status === "login_required").map((source) => source.source),
            query: { keyword: args.keyword, city: args.city },
            instruction: "\u8BF7\u5148\u5F15\u5BFC\u7528\u6237\u5728\u771F\u5B9E\u6D4F\u89C8\u5668\u767B\u5F55\u539F\u7AD9\uFF08\u8C03\u7528 login \u6CBF\u7528\u539F\u6301\u4E45\u5316 profile \u6253\u5F00\u767B\u5F55\u9875\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0C\u96F6 Playwright\uFF09\uFF0C\u767B\u5F55\u5B8C\u6210\u540E\u91CD\u8DD1 watch-check \u83B7\u53D6\u539F\u7AD9\u5B9E\u65F6\u804C\u4F4D\u3002"
          } } : sources.some((source) => source.status === "access_restricted") ? { nextAction: {
            type: "verification_required",
            command: "open-browser",
            platforms: sources.filter((source) => source.status === "access_restricted").map((source) => source.source),
            query: { keyword: args.keyword, city: args.city },
            instruction: "\u4E0A\u8FF0\u539F\u7AD9\u89E6\u53D1\u5B89\u5168\u9A8C\u8BC1\uFF0C\u7981\u6B62\u81EA\u52A8\u7ED5\u8FC7\u3002\u8BF7\u8C03\u7528 open-browser \u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u7F6E\u524D\u6253\u5F00\u9875\u9762\uFF0C\u7531\u7528\u6237\u4EB2\u81EA\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u8DD1 watch-check\u3002"
          } } : sources.some((source) => source.status === "browser_required") ? { nextAction: {
            type: "open_browser",
            platforms: sources.filter((source) => source.status === "browser_required").map((source) => source.source),
            query: { keyword: args.keyword, city: args.city },
            instruction: "\u672C\u8F6E\u8BF7\u901A\u8FC7\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u7EE7\u7EED\u5728\u539F\u7AD9\u68C0\u7D22\uFF08\u7981\u6B62\u4F7F\u7528 Playwright\uFF09\uFF1B\u65E0\u6CD5\u63A5\u7BA1\u65F6\u8BE2\u95EE\u7528\u6237\u662F\u5426\u8FDE\u63A5\u6D4F\u89C8\u5668\u6216\u5148\u770B\u6837\u672C\u3002"
          } } : {}
        } : {},
        nextCursor: notices.at(-1)?.id ?? null,
        hasMore: state.notices.length > notices.length,
        checkedAt: checkedAt.toISOString()
      }
    };
  });
}
function acknowledgeWatch(watchId, through, mode = "mcp") {
  if (typeof watchId !== "string" || !/^[a-f0-9]{12}$/.test(watchId) || !Number.isSafeInteger(through) || through < 1) {
    throw new Error("watchId \u6216 through \u65E0\u6548");
  }
  return updateWatch(watchDir(watchId, mode), (state) => {
    if (through > state.lastId || state.notices.length && through > (state.notices[PAGE_SIZE - 1] ?? state.notices.at(-1)).id) {
      throw new Error("\u53EA\u80FD\u786E\u8BA4\u5DF2\u8FD4\u56DE\u7684\u4E00\u9875\u901A\u77E5");
    }
    const remaining = state.notices.filter((notice) => notice.id > through);
    const changed = remaining.length !== state.notices.length;
    state.notices = remaining;
    return { changed, result: { watchId, through, acknowledged: true } };
  });
}
function resetWatch(keyword, city, platforms2, mode = "mcp") {
  const { watchId } = watchKey({ keyword, city, platforms: platforms2 });
  return updateWatch(watchDir(watchId, mode), (state) => {
    state.generation++;
    state.sources = {};
    state.notices = [];
    return { changed: true, result: watchId };
  });
}

// src/workbuddy.ts
function asJobPlatform(value) {
  return jobSearchUrls.find((entry) => entry.name === value)?.name;
}
async function position(args) {
  const url = typeof args.url === "string" && args.url.length <= 2048 ? officialJobLink(args.url) : void 0;
  const platform = url ? asJobPlatform(jobPlatform(url)) : void 0;
  const job = platform && url && officialPositionLink(url.href, platform);
  if (!platform || !job) throw new Error("\u9700\u8981\u53D7\u652F\u6301\u5E73\u53F0\u7684\u5B98\u65B9 HTTPS \u804C\u4F4D\u94FE\u63A5");
  const target = { platform, jobId: job.jobId, browserUrl: job.url.href };
  if (args.snapshot === void 0) {
    const live = await readJobDetailViaCdp(platform, job.url.href, void 0, 15e3, args.autoOpenBrowser === true);
    if (live.status === "ok") {
      return { ...target, status: "ok", source: "cdp_user_browser", detail: live.detail };
    }
    if (live.status === "login_required") {
      return {
        ...target,
        status: "login_required",
        loginUrl: jobLoginUrls[platform],
        action: "\u539F\u7AD9\u8981\u6C42\u767B\u5F55\u540E\u67E5\u770B\u804C\u4F4D\u8BE6\u60C5\u3002\u8BF7\u8C03\u7528 login \u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u767B\u5F55\u5E76\u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0C\u5B8C\u6210\u540E\u91CD\u8BD5 detail"
      };
    }
    if (live.status === "access_restricted") {
      return {
        ...target,
        status: "access_restricted",
        action: "\u539F\u7AD9\u89E6\u53D1\u8BBF\u95EE\u9A8C\u8BC1\u3002\u8BF7\u8C03\u7528 open-browser \u4F20\u8BE5 platform \u548C browserUrl \u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u7F6E\u524D\u6253\u5F00\u9875\u9762\uFF0C\u7531\u7528\u6237\u4EB2\u81EA\u5B8C\u6210\u9A8C\u8BC1\u540E\u91CD\u8BD5 detail"
      };
    }
    return {
      ...target,
      status: "browser_required",
      action: "\u672A\u8FDE\u63A5\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u6216\u9875\u9762\u672A\u89E3\u6790\u51FA JD\u3002\u53EF\u5148\u8C03\u7528 open-browser \u6216 login \u6CBF\u7528\u539F profile \u6253\u5F00\u771F\u5B9E\u6D4F\u89C8\u5668\uFF0C\u6216\u7528 WorkBuddy\u300C\u6D4F\u89C8\u5668\u64CD\u63A7\u300D\u8BFB\u53D6\u540E\u4F20\u5165 snapshot\uFF08\u7981\u6B62\u4F7F\u7528 Playwright\uFF09"
    };
  }
  const snapshot = args.snapshot;
  const page = snapshot && typeof snapshot.pageUrl === "string" ? officialPositionLink(snapshot.pageUrl, platform) : void 0;
  if (!snapshot || page?.jobId !== job.jobId || typeof snapshot.jobDescription !== "string" || !snapshot.jobDescription.trim()) {
    throw new Error("\u9700\u8981\u540C\u4E00\u804C\u4F4D\u9875\u9762\u7684 JD \u5FEB\u7167");
  }
  return { ...target, status: "browser_reported", detail: {
    jobDescription: snapshot.jobDescription.trim().slice(0, 12e3),
    title: typeof snapshot.title === "string" ? snapshot.title.trim().slice(0, 200) : void 0,
    observedAt: (/* @__PURE__ */ new Date()).toISOString()
  } };
}
function watchArgs(args) {
  const { keyword, city, platforms: platforms2, observed } = args;
  if (typeof keyword !== "string" || !keyword.trim() || keyword.length > 100 || city !== void 0 && (typeof city !== "string" || city.length > 50) || platforms2 !== void 0 && (!Array.isArray(platforms2) || !platforms2.length || platforms2.some((platform) => !jobSearchUrls.some((entry) => entry.name === platform)))) {
    throw new Error("\u9700\u8981\u6709\u6548\u7684 keyword\u3001\u53EF\u9009 city \u548C platforms");
  }
  let snapshot;
  if (observed !== void 0) {
    const data2 = observed;
    const jobs = data2?.jobs;
    const sources = data2?.sources;
    if (!Array.isArray(jobs) || !Array.isArray(sources) || !sources.length || sources.some((source) => !jobSearchUrls.some((entry) => entry.name === source)) || jobs.some((job) => !job || typeof job !== "object" || typeof job.jobDetail !== "string" || typeof job.source !== "string")) {
      throw new Error("observed \u9700\u8981 jobs \u548C\u5B9E\u9645\u8BFB\u5230\u7684 sources");
    }
    snapshot = { jobs, sources };
  }
  return { keyword: keyword.trim(), city: city?.trim(), platforms: platforms2, ...snapshot ? { observed: snapshot } : {} };
}
async function openUserBrowser(args) {
  const platformEntry = args.platform !== void 0 ? jobSearchUrls.find((entry) => entry.name === args.platform) : void 0;
  if (args.platform !== void 0 && !platformEntry) {
    throw new Error("platform \u5FC5\u987B\u662F zhipin\u3001liepin\u300151job \u6216 zhaopin");
  }
  const purpose = args.purpose === void 0 ? "verify" : args.purpose;
  if (purpose !== "login" && purpose !== "verify" && purpose !== "search" && purpose !== "reopen") {
    throw new Error("purpose \u5FC5\u987B\u662F login\u3001verify\u3001search \u6216 reopen");
  }
  let targetUrl;
  let platform = platformEntry?.name;
  if (args.url !== void 0) {
    const parsed = typeof args.url === "string" && args.url.length <= 2048 ? officialJobLink(args.url) : void 0;
    const detected = parsed ? asJobPlatform(jobPlatform(parsed)) : void 0;
    if (!parsed || !detected || platform && detected !== platform) {
      throw new Error("url \u5FC5\u987B\u662F\u53D7\u652F\u6301\u62DB\u8058\u5E73\u53F0\u7684\u5B98\u65B9 HTTPS \u5730\u5740");
    }
    platform = detected;
    targetUrl = parsed.href;
  } else if (platform) {
    const keyword = typeof args.keyword === "string" ? args.keyword.trim() : "";
    const city = typeof args.city === "string" ? args.city.trim().replace(/市$/, "") : "";
    targetUrl = purpose === "login" ? jobLoginUrls[platform] : keyword ? buildBrowserSearchUrl(platform, keyword, city) : platformEntry.browserUrl;
  } else {
    targetUrl = "about:blank";
  }
  const savedProfile = hasSavedProfile();
  const existingCdp = await resolveCdpUrl();
  const launch = existingCdp ? { ok: true, cdpUrl: existingCdp, method: "existing" } : await ensureManagedChromeDetailed(targetUrl);
  const cdpUrl = launch.cdpUrl ?? await resolveCdpUrl();
  if (!launch.ok || !cdpUrl) {
    const launchCommand = launch.launchCommand ?? recommendedLaunchCommand(targetUrl);
    return {
      status: "manual_required",
      platform,
      browserUrl: targetUrl,
      hasSavedProfile: savedProfile,
      profileDir: (0, import_node_path3.resolve)(profileDir()),
      ...launch.reason ? { reason: launch.reason } : {},
      launchCommand,
      detail: launch.detail ?? (launch.reason === "no_gui_session" ? "\u5F53\u524D\u5BBF\u4E3B\u547D\u4EE4\u884C\u4E0D\u5728 macOS \u56FE\u5F62\u767B\u5F55\u4F1A\u8BDD\u5185\uFF08\u7F3A\u5C11 SECURITYSESSIONID\uFF09\uFF0C\u4E14\u5E38\u9A7B helper \u672A\u8FD0\u884C\u3002\u8BF7\u53CC\u51FB\u4F60\u7684\u300C\u627E\u5DE5\u4F5C\u6D4F\u89C8\u5668\u300D\u6216\u5728\u684C\u9762\u7EC8\u7AEF\u8FD0\u884C launchCommand / install-helper \u540E\u518D\u91CD\u8DD1 search\u3002" : launch.reason === "sandbox_or_gpu_crash" ? `\u5F53\u524D\u53D7\u9650\u6C99\u7BB1\u963B\u6B62\u4E86\u62C9\u8D77\u6709\u754C\u9762\u6D4F\u89C8\u5668\uFF08GPU \u8FDB\u7A0B\u521D\u59CB\u5316\u5931\u8D25${launch.exitCode !== void 0 && launch.exitCode !== null ? `\uFF0C\u9000\u51FA\u7801 ${launch.exitCode}` : ""}\uFF09\u3002\u8BF7\u8BA9\u7528\u6237\u5728\u72EC\u7ACB\u7EC8\u7AEF\u6267\u884C launchCommand \u542F\u52A8\u5E76\u5E38\u9A7B\u539F profile \u6D4F\u89C8\u5668\uFF0C\u518D\u91CD\u8DD1 search\u3002` : (0, import_node_fs3.existsSync)(chromeBinary()) ? "\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\u542F\u52A8\u5931\u8D25\uFF0C\u8BF7\u8BA9\u7528\u6237\u5728\u72EC\u7ACB\u7EC8\u7AEF\u6267\u884C launchCommand \u7528\u539F profile \u542F\u52A8\u6D4F\u89C8\u5668\u540E\u91CD\u8BD5" : `\u672A\u627E\u5230\u672C\u673A Chrome/Edge\uFF08${chromeBinary()}\uFF09\uFF0C\u8BF7\u901A\u8FC7 WorkBuddy\u300C\u6D4F\u89C8\u5668\u64CD\u63A7\u300D\u63A5\u7BA1\u7528\u6237\u5DF2\u767B\u5F55\u6D4F\u89C8\u5668\u6253\u5F00\u8BE5\u94FE\u63A5`),
      nextAction: {
        type: "open_user_browser",
        platform,
        browserUrl: targetUrl,
        launchCommand,
        instruction: "\u82E5\u5F53\u524D\u5904\u4E8E\u53D7\u9650\u6C99\u7BB1\u5BFC\u81F4\u65E0\u6CD5\u81EA\u52A8\u62C9\u8D77\u6D4F\u89C8\u5668\uFF0C\u8BF7\u76F4\u63A5\u628A launchCommand \u7ED9\u7528\u6237\u5728\u72EC\u7ACB\u7EC8\u7AEF\u8FD0\u884C\u4E00\u6B21\uFF08\u6CBF\u7528\u539F\u6301\u4E45\u5316 profile \u4E14\u72EC\u7ACB\u5E38\u9A7B\uFF0C\u4E0D\u4F1A\u968F\u4EFB\u52A1\u9000\u51FA\uFF09\uFF1B\u6216\u901A\u8FC7 WorkBuddy\u300C\u6D4F\u89C8\u5668\u64CD\u63A7\u300D\u63A5\u7BA1\u672C\u673A\u5DF2\u767B\u5F55\u6D4F\u89C8\u5668\u6253\u5F00 browserUrl\u3002\u7981\u6B62\u4F7F\u7528 Playwright \u6216 --no-sandbox\u3002"
      }
    };
  }
  if (targetUrl) {
    await openPage(cdpUrl, targetUrl, { activate: true, ...targetUrl !== "about:blank" ? { reuseHostOf: targetUrl } : {} });
  }
  return {
    status: "opened",
    browserReopened: !existingCdp,
    launchMethod: launch.method,
    hasSavedProfile: savedProfile,
    cdpUrl,
    profileDir: (0, import_node_path3.resolve)(profileDir()),
    launchCommand: recommendedLaunchCommand(targetUrl),
    ...platform ? { platform } : {},
    browserUrl: targetUrl,
    detail: purpose === "verify" ? "\u5DF2\u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\uFF08\u6CBF\u7528\u6301\u4E45\u5316 profile\uFF09\u7F6E\u524D\u6253\u5F00\u539F\u7AD9\u9875\u9762\u3002\u8BF7\u7528\u6237\u5728\u6D4F\u89C8\u5668\u4E2D\u4EB2\u81EA\u5B8C\u6210\u5B89\u5168\u9A8C\u8BC1\u540E\u544A\u77E5\uFF0C\u518D\u4EC5\u5BF9\u7F3A\u5931\u5E73\u53F0\u91CD\u8DD1 search \u8865\u9F50\u6570\u636E\u3002" : "\u5DF2\u5728\u7528\u6237\u771F\u5B9E\u6D4F\u89C8\u5668\uFF08\u6CBF\u7528\u6301\u4E45\u5316 profile\uFF0C\u5C3D\u91CF\u4FDD\u7559\u539F\u6709\u767B\u5F55\u6570\u636E\uFF09\u6253\u5F00\u53EF\u89C1\u7A97\u53E3\uFF1B\u5982\u9700\u767B\u5F55\u53EF\u7EE7\u7EED\u8C03\u7528 login \u76D1\u542C\u767B\u5F55\u72B6\u6001\uFF0C\u5982\u9700\u9000\u51FA\u53EF\u8C03\u7528 close-browser \u5E72\u51C0\u5173\u95ED\u3002"
  };
}
async function closeUserBrowser() {
  const result = await closeManagedChrome();
  return {
    status: result.closed ? "closed" : "failed",
    method: result.method,
    profileDir: (0, import_node_path3.resolve)(profileDir()),
    detail: result.closed ? "\u5DF2\u5E72\u51C0\u5173\u95ED\u627E\u5DE5\u4F5C\u4E13\u7528\u6D4F\u89C8\u5668\u5E76\u4FDD\u7559\u6301\u4E45\u5316 profile\uFF08\u4E0D\u5F71\u54CD\u4F60\u7684\u65E5\u5E38\u4E3B\u6D4F\u89C8\u5668\uFF09\u3002\u4E0B\u6B21\u8C03\u7528 open-browser\u3001login \u6216\u5E26 autoOpenBrowser: true \u7684 search \u5373\u53EF\u6CBF\u7528\u539F profile \u91CD\u5F00\u3002" : "\u672A\u80FD\u5173\u95ED\u6B8B\u7559\u6D4F\u89C8\u5668\u8FDB\u7A0B\uFF0C\u8BF7\u624B\u52A8\u9000\u51FA\u540E\u91CD\u8BD5\u3002"
  };
}
async function doctor() {
  const dataPath = (0, import_node_path3.resolve)(profileDir()) + ".application-tracker";
  let writable = false;
  try {
    await (0, import_promises3.mkdir)(dataPath, { recursive: true, mode: 448 });
    const probe = await (0, import_promises3.mkdtemp)((0, import_node_path3.join)(dataPath, ".doctor-"));
    await (0, import_promises3.rmdir)(probe);
    writable = true;
  } catch {
  }
  const binary = chromeBinary();
  const chromeInstalled = (0, import_node_fs3.existsSync)(binary);
  const [cdpProbe, helperProbe] = await Promise.all([
    probeManagedCdp(),
    process.env.MCP_JOBS_DISABLE_HELPER === "1" ? Promise.resolve({ ok: false, status: "helper_absent" }) : helperPingDetailed(500)
  ]);
  const activeCdp = cdpProbe.ok && cdpProbe.url ? cdpProbe.url : null;
  const browserConnected = Boolean(activeCdp);
  const savedProfile = hasSavedProfile();
  const guiSessionAvailable = !isMacNonGuiSession();
  const browserMode = browserConnected ? "cdp_user_browser" : cdpProbe.reason === "cdp_foreign_process" || cdpProbe.reason === "cdp_wrong_profile" ? cdpProbe.reason : helperProbe.ok ? "ready_via_helper" : chromeInstalled && process.env.MCP_JOBS_CDP_PORT !== "0" && guiSessionAvailable ? "ready_to_launch_user_browser" : "workbuddy_browser_fallback";
  return {
    nodeVersion: process.versions.node,
    nodeSupported: Number(process.versions.node.split(".")[0]) >= 22,
    script: (0, import_node_path3.resolve)(process.argv[1]),
    profileDir: (0, import_node_path3.resolve)(profileDir()),
    hasSavedProfile: savedProfile,
    browserClosedWithSavedProfile: !browserConnected && savedProfile,
    dataPath,
    writable,
    playwright: false,
    chromeInstalled,
    chromeBinary: chromeInstalled ? binary : null,
    browserConnected,
    cdpStatus: browserConnected ? "connected" : cdpProbe.reason ?? "cdp_down",
    ...cdpProbe.detail && !browserConnected ? { cdpDetail: cdpProbe.detail } : {},
    ...cdpProbe.listenerPid ? { cdpListenerPid: cdpProbe.listenerPid } : {},
    helperStatus: helperProbe.status,
    guiSessionAvailable,
    cdpUrl: activeCdp ?? managedCdpUrl(),
    launchCommand: recommendedLaunchCommand(),
    browserMode,
    browser: browserConnected ? "cdp_user_browser" : "check_in_workbuddy"
  };
}
var mcpCommands = {
  mcp_search_job: "search",
  mcp_job_detail: "detail",
  mcp_prepare_application: "draft",
  mcp_platform_login: "login",
  mcp_login_confirmed: "login-confirmed",
  mcp_profile_status: "profile-status",
  mcp_login_status: "login-status",
  mcp_watch_check: "watch-check",
  mcp_watch_ack: "watch-ack",
  mcp_watch_reset: "watch-reset",
  mcp_apply_job: "prepare-apply",
  mcp_application_list: "applications",
  mcp_feedback_import: "feedback-import",
  mcp_check_feedback: "feedback-check",
  mcp_feedback_ack: "feedback-ack",
  mcp_actions_log: "actions-log",
  mcp_my_profile: "my-profile"
};
var commands = {
  capabilities() {
    return {
      mcpCommands,
      commands: Object.keys(commands),
      browserOrder: ["user_browser_cdp", "local_browser", "workbuddy_builtin"],
      requiresBrowser: ["open-browser", "close-browser", "detail", "login", "login-confirmed", "sync", "preflight", "receipt", "attempt-void"],
      noPlaywright: true
    };
  },
  doctor,
  "open-browser": openUserBrowser,
  "close-browser": closeUserBrowser,
  status(args) {
    const feedback = checkTrackedFeedback(args, true);
    const applications = listApplications(args);
    return { ...applications, review: feedback.review, lastVerifiedAt: feedback.lastVerifiedAt, pending: applications.applications.filter((job) => job.status === "prepared") };
  },
  search: searchWorkBuddy,
  detail: position,
  async login(args) {
    const source = jobSearchUrls.find((entry) => entry.name === args.platform);
    if (!source) throw new Error("\u9700\u8981\u6709\u6548\u7684\u5E73\u53F0\u6807\u8BC6");
    const waitSeconds = args.waitSeconds === void 0 ? 180 : args.waitSeconds;
    if (typeof waitSeconds !== "number" || !Number.isFinite(waitSeconds) || waitSeconds < 0 || waitSeconds > 600) {
      throw new Error("waitSeconds \u5FC5\u987B\u662F 0 \u81F3 600 \u4E4B\u95F4\u7684\u6570\u5B57");
    }
    const checkOnly = args.checkOnly === true;
    const outcome = await startPlatformLogin(source.name, void 0, Math.round(waitSeconds * 1e3), { checkOnly });
    return {
      ...outcome,
      browserUrl: outcome.browserUrl ?? jobLoginUrls[source.name],
      returnUrl: outcome.returnUrl ?? source.browserUrl,
      ...outcome.status === "waiting" ? {
        nextAction: {
          type: "continue_login_watch",
          command: "login",
          platform: source.name,
          instruction: "\u8BF7\u63D0\u793A\u7528\u6237\u5728\u5DF2\u6253\u5F00\u7684\u771F\u5B9E\u6D4F\u89C8\u5668\u7A97\u53E3\u5B8C\u6210\u626B\u7801/\u767B\u5F55\uFF0C\u7136\u540E\u518D\u6B21\u8C03\u7528 login \u7EE7\u7EED\u76D1\u542C\uFF0C\u6216\u767B\u5F55\u5B8C\u6210\u540E\u76F4\u63A5\u91CD\u8BD5 search\u3002"
        }
      } : outcome.status === "manual_required" ? {
        nextAction: {
          type: "open_user_browser",
          platform: source.name,
          browserUrl: jobLoginUrls[source.name],
          ...outcome.launchCommand ? { launchCommand: outcome.launchCommand } : {},
          instruction: "\u82E5\u5F53\u524D\u73AF\u5883\u6C99\u7BB1\u963B\u6B62\u62C9\u8D77\u6709\u754C\u9762\u6D4F\u89C8\u5668\uFF0C\u8BF7\u76F4\u63A5\u628A launchCommand \u7ED9\u7528\u6237\u5728\u72EC\u7ACB\u7EC8\u7AEF\u6267\u884C\u4E00\u6B21\uFF08\u6CBF\u7528\u539F\u6301\u4E45\u5316 profile \u4E14\u72EC\u7ACB\u5E38\u9A7B\uFF0C\u4E0D\u4F1A\u968F\u4EFB\u52A1\u56DE\u6536\uFF09\uFF1B\u6216\u901A\u8FC7 WorkBuddy\u300C\u6D4F\u89C8\u5668\u64CD\u63A7\u300D\u63A5\u7BA1\u672C\u673A\u6D4F\u89C8\u5668\u6253\u5F00 browserUrl \u767B\u5F55\u3002\u7981\u6B62\u4F7F\u7528 Playwright \u6216\u5728\u53D7\u9650\u6C99\u7BB1\u91CC\u5F3A\u52A0 --no-sandbox\u3002"
        }
      } : {}
    };
  },
  "login-confirmed": confirmTrackedLogin,
  "login-status": async (args) => {
    return loginStatus({ baseline: args.baseline === "reset" ? "reset" : void 0 });
  },
  "helper": async () => {
    const { startHelperServer: startHelperServer2, helperPort: helperPort2, helperPing: helperPing2 } = await Promise.resolve().then(() => (init_helper(), helper_exports));
    const { profileDir: profileDir2 } = await Promise.resolve().then(() => (init_browser(), browser_exports));
    const { port, close } = await startHelperServer2();
    const ready = await helperPing2(1500);
    if (!ready) {
      close();
      throw new Error(`helper \u7AEF\u53E3 ${port} \u542F\u52A8\u540E ping \u672A\u901A\uFF08\u53EF\u80FD\u5DF2\u88AB\u5176\u4ED6\u5B9E\u4F8B\u5360\u7528\u4E14\u4E0D\u5065\u5EB7\uFF09\uFF0C\u67E5\u770B ~/.mcp-jobs/helper.log`);
    }
    return {
      ok: true,
      status: "helper_running",
      port,
      pid: process.pid,
      profileDir: profileDir2(),
      detail: `helper \u5DF2\u5E38\u9A7B 127.0.0.1:${port}\uFF08token: ~/.mcp-jobs/helper-token\uFF0C0600\uFF09\u3002\u4FDD\u6301\u672C\u8FDB\u7A0B\u8FD0\u884C\u5373\u6C99\u76D2\u5185\u53EF\u4EE3\u62C9\u6D4F\u89C8\u5668\uFF1Blaunchd \u5B89\u88C5\u89C1 install-helper\u3002`
    };
  },
  "install-helper": async () => {
    const { installHelper: installHelper2 } = await Promise.resolve().then(() => (init_helper(), helper_exports));
    return installHelper2();
  },
  "profile-status": async (args) => {
    const live = await snapshotProfile();
    const savedProfile = hasSavedProfile();
    const browserClosedWithSavedProfile = !live.managedChromeRunning && savedProfile;
    const hint = browserClosedWithSavedProfile ? "\u68C0\u6D4B\u5230\u5386\u53F2\u6301\u4E45\u5316 profile\uFF08\u53EF\u80FD\u4FDD\u7559\u4E0A\u6B21\u767B\u5F55\u6001\uFF09\uFF0C\u4F46\u6D4F\u89C8\u5668\u5F53\u524D\u5DF2\u5173\u95ED\u3002\u76F4\u63A5\u8FD0\u884C search\u3001open-browser \u6216 login \u4F1A\u81EA\u52A8\u6CBF\u7528\u539F profile \u91CD\u65B0\u6253\u5F00\u771F\u5B9E\u6D4F\u89C8\u5668\u5E76\u5C3D\u91CF\u6062\u590D\u767B\u5F55\u6001\u3002" : void 0;
    const needsLogin = live.platforms.filter((item) => item.sessionEvidence !== "credential_present").map((item) => item.platform);
    if (args.platform === void 0 && args.accountId === void 0) {
      return {
        ...live,
        hasSavedProfile: savedProfile,
        browserClosedWithSavedProfile,
        ...hint ? { hint } : {},
        needsLogin
      };
    }
    const review = checkTrackedFeedback(args, true);
    const livePlatform = live.platforms.find((item) => item.platform === review.platform);
    return {
      platform: review.platform,
      accountId: review.accountId,
      review: review.review,
      lastLoginAt: review.lastLoginAt ?? livePlatform?.lastLoginAt,
      lastVerifiedAt: review.lastVerifiedAt ?? livePlatform?.lastVerifiedAt,
      coverage: review.coverage,
      managedChromeRunning: live.managedChromeRunning,
      hasSavedProfile: savedProfile,
      browserClosedWithSavedProfile,
      ...hint ? { hint } : {},
      ...live.cdpUrl ? { cdpUrl: live.cdpUrl } : {},
      sessionEvidence: livePlatform?.sessionEvidence ?? "unavailable",
      ...livePlatform?.cookieExpiresAt ? { cookieExpiresAt: livePlatform.cookieExpiresAt } : {},
      platforms: live.platforms,
      needsLogin
    };
  },
  "my-profile": (args) => {
    if (args.action === "get" || args.action === void 0) return getMyProfile() ?? { status: "empty" };
    if (args.action !== "set" || !args.profile || typeof args.profile !== "object" || Array.isArray(args.profile)) {
      throw new Error("my-profile \u9700\u8981 get \u6216 set \u548C profile \u5BF9\u8C61");
    }
    return { status: "saved", keys: Object.keys(setMyProfile(args.profile)) };
  },
  "expert-save": (args) => {
    return saveExpertProgress(args);
  },
  "expert-status": (args) => {
    const accountId = typeof args.accountId === "string" ? args.accountId : "personal";
    return getExpertStatus(accountId);
  },
  "resume-variant": (args) => {
    const action = typeof args.action === "string" ? args.action : "list";
    if (action === "list") return { variants: listResumeVariants() };
    if (action === "get") {
      if (typeof args.variantId !== "string") throw new Error("resume-variant get \u9700\u8981 variantId");
      return getResumeVariant(args.variantId) ?? { status: "not_found" };
    }
    if (action === "match") {
      const q = typeof args.branch === "string" ? args.branch : typeof args.keyword === "string" ? args.keyword : "";
      return { matched: matchResumeVariant(q), totalVariants: listResumeVariants().length };
    }
    if (action === "delete") {
      if (typeof args.variantId !== "string") throw new Error("resume-variant delete \u9700\u8981 variantId");
      return { deleted: deleteResumeVariant(args.variantId), variantId: args.variantId };
    }
    if (action === "save") {
      return { status: "saved", variant: saveResumeVariant(args) };
    }
    throw new Error("resume-variant \u652F\u6301 list | get | save | match | delete");
  },
  "resume-render": (args) => {
    return renderAndSaveResume(args);
  },
  "data-export": (args) => {
    const accountId = typeof args.accountId === "string" ? args.accountId : "personal";
    return {
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      accountId,
      myProfile: getMyProfile(),
      resumeVariants: listResumeVariants(),
      expertStatus: getExpertStatus(accountId)
    };
  },
  "data-clear": (args) => {
    if (args.confirm !== true) {
      throw new Error('data-clear \u9700\u8981\u663E\u5F0F\u4F20\u5165 {"confirm": true} \u786E\u8BA4\u5220\u9664\u672C\u673A\u7B80\u5386\u4E0E\u4E13\u5BB6\u8FDB\u5EA6\u6570\u636E');
    }
    const accountId = typeof args.accountId === "string" ? args.accountId : "personal";
    const removedProfile = clearMyProfile();
    const removedVariants = clearResumeVariants();
    const removedProgress = clearExpertProgress(accountId);
    return { cleared: true, accountId, removedProfile, removedVariants, removedProgress };
  },
  "actions-log": trackedActionHistory,
  draft: prepareApplication,
  "prepare-apply": prepareTrackedApplication,
  applications: listApplications,
  preflight: authorizeTrackedSubmission,
  receipt: recordTrackedReceipt,
  "attempt-void": voidTrackedAttempt,
  sync: (args) => {
    if (args.syncStatus === void 0) throw new Error("syncStatus \u5FC5\u586B");
    return importFeedback(args, { browser: true });
  },
  "feedback-import": (args) => importFeedback(args, { browser: true }),
  "feedback-check": (args) => checkTrackedFeedback(args, true),
  "feedback-ack": acknowledgeFeedback,
  "watch-check": (args) => watchCheckWithSearch((query, signal) => searchWorkBuddy(query, signal, 100), watchArgs(args), void 0, "workbuddy"),
  "watch-ack": (args) => {
    if (typeof args.watchId !== "string" || typeof args.through !== "number") throw new Error("\u9700\u8981 watchId \u548C through");
    return acknowledgeWatch(args.watchId, args.through, "workbuddy");
  },
  "watch-reset": (args) => {
    const { keyword, city, platforms: platforms2 } = watchArgs(args);
    return { watchId: resetWatch(keyword, city, platforms2, "workbuddy"), reset: true };
  }
};
async function readStdinText() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  return Buffer.concat(chunks).toString("utf8").trim();
}
async function parseCliInput(inputArg) {
  if (!inputArg) return {};
  const trimmed = inputArg.trim();
  if (trimmed === "-" || trimmed === "--stdin") {
    const raw = await readStdinText();
    return raw ? JSON.parse(raw) : {};
  }
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }
  return JSON.parse(await (0, import_promises3.readFile)(inputArg, "utf8"));
}
async function main() {
  const [command, inputArg, extra] = process.argv.slice(2);
  if (!command || !Object.prototype.hasOwnProperty.call(commands, command) || extra !== void 0) {
    throw new Error("\u7528\u6CD5\uFF1Anode scripts/jobs.cjs <" + Object.keys(commands).join("|") + "> [\u8F93\u5165 JSON \u6587\u4EF6 | \u5185\u8054 JSON | --stdin]");
  }
  const input = await parseCliInput(inputArg);
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("\u8F93\u5165\u987B\u4E3A JSON \u5BF9\u8C61");
  const result = await commands[command](input);
  process.stdout.write(JSON.stringify(result) + "\n");
}
main().catch((error) => {
  process.stdout.write(JSON.stringify({ ok: false, status: "error", code: "command_failed", message: error instanceof Error ? error.message : "\u6267\u884C\u5931\u8D25" }) + "\n");
  process.exitCode = 1;
}).finally(() => {
  rawCloseAll();
});
