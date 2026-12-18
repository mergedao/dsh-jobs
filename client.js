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
var React3 = __toESM(require("react"), 1);

// src/client/styles.css
var styles_default = "/**\n * dsh-jobs \u2014 native DSH Web UI styles.\n *\n * Strictly uses DSH host `--dsw-alias-*` design tokens so light/dark themes\n * match the shell seamlessly. Stays in normal flex flow (flex: 1; min-height: 0).\n */\n\n.dj-entrymark {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  line-height: 0;\n}\n\n.dsh-jobs-root {\n  position: relative;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  height: 100%;\n  display: flex;\n  flex-direction: column;\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--dsw-font-family, inherit);\n  font-size: 13px;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* \u2500\u2500 Topbar (44px, mirrors DSH shell chrome) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-topbar {\n  flex: none;\n  height: 44px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 0 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 13.5px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n  color: var(--dsw-alias-label-primary);\n  flex: none;\n}\n\n.dj-brand-icon {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex: none;\n  overflow: hidden;\n  border-radius: 6px;\n}\n\n.dj-seg {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 2px;\n  border-radius: 7px;\n  background: var(--dsw-alias-bg-layer-2);\n  border: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-seg-btn {\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  height: 28px;\n  padding: 0 12px;\n  border-radius: 6px;\n  font: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n\n.dj-seg-btn:hover {\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-seg-btn.is-active {\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);\n}\n\n.dj-spacer {\n  flex: 1;\n}\n\n/* \u2500\u2500 Status pill & buttons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-status-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 28px;\n  padding: 0 10px;\n  border-radius: 999px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  transition: border-color 120ms ease, color 120ms ease;\n}\n\n.dj-status-btn:hover {\n  border-color: var(--dsw-alias-brand-primary);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  flex: none;\n  background: var(--dsw-alias-label-tertiary, #9ca3af);\n}\n\n.dj-dot.is-ok { background: var(--dsw-alias-state-success-primary, #16a34a); }\n.dj-dot.is-warn { background: var(--dsw-alias-state-warn-primary, #d97706); }\n.dj-dot.is-err { background: var(--dsw-alias-state-error-primary, #dc2626); }\n\n.dj-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  height: 30px;\n  padding: 0 12px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  text-decoration: none;\n  white-space: nowrap;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n\n.dj-btn:hover:not(:disabled) {\n  background: var(--dsw-alias-bg-layer-2);\n  border-color: var(--dsw-alias-border-l2);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-btn:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n\n.dj-btn.is-primary {\n  background: var(--dsw-alias-brand-primary);\n  color: var(--dsw-alias-label-primary-foreground);\n  border-color: transparent;\n}\n\n.dj-btn.is-primary:hover:not(:disabled) {\n  background: var(--dsw-alias-brand-primary);\n  border-color: transparent;\n  color: var(--dsw-alias-label-primary-foreground);\n  filter: brightness(1.06);\n  opacity: 1;\n}\n\n.dj-btn.is-sm {\n  height: 24px;\n  padding: 0 8px;\n  font-size: 11.5px;\n  border-radius: 5px;\n}\n\n.dj-btn.is-ghost {\n  background: transparent;\n  border-color: transparent;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-btn.is-ghost:hover:not(:disabled) {\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n}\n\n/* \u2500\u2500 Compact search bar \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-searchbar {\n  flex: none;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 10px 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-search-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dj-input-group {\n  display: inline-flex;\n  align-items: center;\n  flex: 1 1 240px;\n  max-width: 440px;\n  height: 30px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  overflow: hidden;\n}\n\n.dj-input-group:focus-within {\n  border-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-input {\n  height: 100%;\n  border: 0;\n  outline: none;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  padding: 0 10px;\n  min-width: 0;\n}\n\n.dj-input.is-kw {\n  flex: 1;\n}\n\n.dj-input.is-city {\n  width: 84px;\n  border-left: 1px solid var(--dsw-alias-border-l1);\n  text-align: center;\n}\n\n.dj-input-standalone {\n  height: 30px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12.5px;\n  width: 120px;\n  outline: none;\n}\n\n.dj-input-standalone:focus {\n  border-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-platforms {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.dj-chip {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  height: 30px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  transition: all 120ms ease;\n  white-space: nowrap;\n}\n\n.dj-chip:hover {\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-border-l2);\n}\n\n.dj-chip.is-on {\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-border-l2);\n  font-weight: 500;\n}\n\n/* \u2500\u2500 Coverage strip \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-coverage {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  padding: 6px 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  font-size: 12px;\n}\n\n.dj-cov-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 8px;\n  border-radius: 999px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11.5px;\n}\n\n.dj-cov-action {\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-brand-primary);\n  font: inherit;\n  font-size: 11px;\n  font-weight: 500;\n  cursor: pointer;\n  padding: 0 2px;\n  text-decoration: underline;\n}\n\n/* \u2500\u2500 Banner / Toast \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-banner {\n  flex: none;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 7px 16px;\n  font-size: 12px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-banner.is-err {\n  color: var(--dsw-alias-state-error-primary, #dc2626);\n}\n\n/* \u2500\u2500 Master-Detail split workspace \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-split {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n}\n\n.dj-list-pane {\n  width: 360px;\n  min-width: 260px;\n  max-width: 44%;\n  flex: 0 0 auto;\n  border-right: 1px solid var(--dsw-alias-border-l1);\n  overflow-y: auto;\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-job-row {\n  padding: 11px 14px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  border-left: 2px solid transparent;\n  cursor: pointer;\n  transition: background 100ms ease;\n}\n\n.dj-job-row:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.dj-job-row.is-selected {\n  background: var(--dsw-alias-bg-layer-1);\n  border-left-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-job-head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 4px;\n}\n\n.dj-job-title {\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-job-salary {\n  flex: none;\n  font-size: 12.5px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-state-warn-primary, #d97706);\n}\n\n.dj-job-sub {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-source-badge {\n  flex: none;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 10.5px;\n  line-height: 18px;\n}\n\n/* \u2500\u2500 Detail pane \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-detail-pane {\n  flex: 1;\n  min-width: 0;\n  overflow-y: auto;\n  padding: 20px 24px 32px;\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-detail-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n  padding-bottom: 14px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-detail-title {\n  margin: 0 0 6px;\n  font-size: 17px;\n  font-weight: 650;\n  letter-spacing: -0.01em;\n}\n\n.dj-detail-meta {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 10px;\n  font-size: 12.5px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-detail-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: none;\n}\n\n.dj-jd-body {\n  margin-top: 16px;\n  white-space: pre-wrap;\n  line-height: 1.65;\n  font-size: 13px;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-jd-sec {\n  margin: 22px 0 0;\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-jd-foot {\n  margin-top: 18px;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-tertiary, #9ca3af);\n}\n\n/* \u2500\u2500 \u7B80\u5386\u7F16\u8F91\u5668 / \u9884\u89C8 \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-editor {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.dj-textarea {\n  width: 100%;\n  min-height: 380px;\n  padding: 12px 14px;\n  border-radius: 8px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;\n  font-size: 12px;\n  line-height: 1.6;\n  resize: vertical;\n  outline: none;\n}\n\n.dj-textarea:focus {\n  border-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-editor-hint {\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-modal.is-wide {\n  width: min(920px, 96vw);\n}\n\n.dj-modal-body.is-fill {\n  padding: 0;\n  display: block;\n}\n\n.dj-resume-frame {\n  display: block;\n  width: 100%;\n  height: min(74vh, 760px);\n  border: 0;\n  background: #ffffff;\n}\n\n/* \u2500\u2500 Single-column views (Watch / Applications) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-scroll-pane {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 16px 20px 28px;\n}\n\n.dj-section-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  margin-bottom: 12px;\n}\n\n.dj-section-meta {\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-actions-cell {\n  text-align: right;\n  white-space: nowrap;\n}\n\n.dj-row-actions {\n  display: inline-flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 6px;\n  white-space: nowrap;\n}\n\n.dj-btn.has-icon {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n/* \u2500\u2500 Cache toolbar / row actions / pagination \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-cache-tools {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex: 1 1 420px;\n  flex-wrap: wrap;\n  min-width: 0;\n}\n\n.dj-check-cell {\n  width: 32px;\n  padding-right: 0 !important;\n}\n\n.dj-check-cell input {\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--dsw-alias-brand-primary);\n  cursor: pointer;\n}\n\n.dj-icon-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border: 1px solid transparent;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  line-height: 1;\n  text-decoration: none;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;\n}\n\n.dj-icon-btn:hover,\n.dj-icon-btn.is-active {\n  background: var(--dsw-alias-bg-layer-2);\n  border-color: var(--dsw-alias-border-l1);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-icon-btn:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.dj-table tr.is-selected td {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.dj-cache-table {\n  table-layout: fixed;\n}\n\n.dj-cache-table th,\n.dj-cache-table td {\n  padding-left: 8px;\n  padding-right: 8px;\n}\n\n.dj-cache-job-title {\n  font-weight: 600;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-cache-job-company {\n  margin-top: 2px;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-cache-table .dj-job-salary {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  font-size: 12px;\n}\n\n/* \u6211\u7684\u804C\u4F4D\uFF1A\u5DE6\u4FA7\u5217\u8868 + \u53F3\u4FA7\u8BE6\u60C5 */\n.dj-cache-tab {\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.dj-cache-tab .dj-split {\n  flex: 1;\n  min-height: 0;\n}\n\n.dj-cache-tab .dj-detail-head {\n  flex-wrap: wrap;\n}\n\n.dj-cache-tab .dj-detail-actions {\n  flex-wrap: wrap;\n  justify-content: flex-end;\n}\n\n.dj-cache-list {\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.dj-cache-list-scroll {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n}\n\n.dj-cache-row {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n}\n\n.dj-cache-check {\n  flex: none;\n  margin: 5px 0 0;\n  cursor: pointer;\n}\n\n.dj-cache-row-main {\n  flex: 1;\n  min-width: 0;\n}\n\n.dj-cache-row-meta {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin-top: 4px;\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-tertiary, #9ca3af);\n}\n\n.dj-cache-jd-tag {\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  line-height: 16px;\n}\n\n.dj-cache-pager {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 8px 10px;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-cache-page-all {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  cursor: pointer;\n}\n\n.dj-cache-page-count {\n  white-space: nowrap;\n  font-variant-numeric: tabular-nums;\n}\n\n.dj-cache-pager .dj-icon-btn {\n  width: 24px;\n  height: 24px;\n}\n\n.dj-resume-row {\n  cursor: pointer;\n}\n\n.dj-resume-row:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.dj-cache-time {\n  font-size: 11.5px;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-secondary);\n  white-space: nowrap;\n}\n\n.dj-cache-table .dj-row-actions {\n  gap: 4px;\n}\n\n.dj-cache-table .dj-icon-btn {\n  width: 24px;\n  height: 24px;\n}\n\n.dj-batch-bar {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  margin-bottom: 10px;\n  padding: 8px 10px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-layer-2);\n  font-size: 12px;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-batch-hint {\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-pagination {\n  display: flex;\n  align-items: center;\n  justify-content: flex-start;\n  gap: 16px;\n  flex-wrap: wrap;\n  margin-top: 14px;\n  padding-top: 10px;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-pager {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dj-pager .dj-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.dj-page-num {\n  min-width: 64px;\n  text-align: center;\n  color: var(--dsw-alias-label-primary);\n  font-variant-numeric: tabular-nums;\n}\n\n.dj-pager-summary {\n  font-variant-numeric: tabular-nums;\n}\n\n.dj-menu.is-floating {\n  position: fixed;\n  z-index: 60;\n  min-width: 168px;\n  padding: 4px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-layer-2);\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);\n}\n\n.dj-menu-item {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 8px 10px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12.5px;\n  text-align: left;\n  white-space: nowrap;\n  cursor: pointer;\n}\n\n.dj-menu-item:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.dj-menu-item.is-danger {\n  color: #d14343;\n}\n\n\n/* \u2500\u2500 Resume create / edit bars \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-resume-create {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  flex-wrap: wrap;\n  margin-bottom: 12px;\n  padding: 12px 14px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-resume-create-copy,\n.dj-resume-edit-head {\n  min-width: 0;\n  flex: 1 1 260px;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n}\n\n.dj-resume-create-title {\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-resume-create-desc {\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-resume-create .dj-btn {\n  flex: none;\n}\n\n.dj-resume-search {\n  flex: 1 1 300px;\n  max-width: none;\n}\n\n.dj-resume-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  margin-bottom: 12px;\n}\n\n.dj-resume-actions .dj-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 30px;\n  cursor: pointer;\n}\n\n.dj-resume-actions label.dj-btn {\n  font-weight: 400;\n}\n\n.dj-resume-table {\n  table-layout: fixed;\n}\n\n.dj-resume-name {\n  font-weight: 600;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-resume-scenario {\n  margin-top: 1px;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-resume-num {\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-type-badge {\n  display: inline-flex;\n  align-items: center;\n  height: 20px;\n  padding: 0 7px;\n  border-radius: 999px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  white-space: nowrap;\n}\n\n.dj-ats-badge {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 34px;\n  height: 20px;\n  padding: 0 6px;\n  border-radius: 5px;\n  font-size: 11.5px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  border: 1px solid transparent;\n}\n\n.dj-ats-badge.is-good {\n  color: var(--dsw-alias-state-success-primary, #16a34a);\n  background: rgba(22, 163, 74, 0.12);\n  border-color: rgba(22, 163, 74, 0.28);\n}\n\n.dj-ats-badge.is-warn {\n  color: var(--dsw-alias-state-warn-primary, #d97706);\n  background: rgba(217, 119, 6, 0.12);\n  border-color: rgba(217, 119, 6, 0.3);\n}\n\n.dj-ats-badge.is-bad {\n  color: var(--dsw-alias-state-error-primary, #dc2626);\n  background: rgba(220, 38, 38, 0.12);\n  border-color: rgba(220, 38, 38, 0.28);\n}\n\n.dj-resume-quality {\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  flex-wrap: wrap;\n  margin: -2px 0 10px;\n  padding: 7px 10px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 6px;\n  background: var(--dsw-alias-bg-layer-1);\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-resume-quality strong {\n  color: var(--dsw-alias-label-primary);\n  font-variant-numeric: tabular-nums;\n}\n\n.dj-resume-quality.is-warn {\n  border-color: rgba(217, 119, 6, 0.35);\n}\n\n.dj-resume-quality.is-warn strong {\n  color: var(--dsw-alias-state-warn-primary, #d97706);\n}\n\n.dj-resume-note {\n  margin-top: 10px;\n  font-size: 11.5px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));\n}\n\n.dj-resume-fields {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n  margin-bottom: 12px;\n}\n\n.dj-resume-fields .dj-input-group {\n  flex: 1 1 170px;\n  max-width: 240px;\n}\n\n\n.dj-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 12.5px;\n}\n\n.dj-table th {\n  text-align: left;\n  padding: 8px 10px;\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-secondary);\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-table td {\n  padding: 10px 10px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  vertical-align: middle;\n}\n\n.dj-table tr:hover td {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n/* \u2500\u2500 Empty state \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-empty {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  padding: 40px 24px;\n  text-align: center;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-empty-title {\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-empty-sub {\n  font-size: 12.5px;\n  max-width: 380px;\n  line-height: 1.55;\n}\n\n.dj-quick-chips {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 6px;\n  margin-top: 4px;\n}\n\n/* \u2500\u2500 Browser / Login Modal \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-modal-mask {\n  position: fixed;\n  inset: 0;\n  z-index: 9999;\n  background: rgba(0, 0, 0, 0.42);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 20px;\n}\n\n.dj-modal {\n  width: min(480px, 100%);\n  border-radius: 12px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);\n  overflow: hidden;\n}\n\n.dj-modal-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 12px 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  font-weight: 600;\n  font-size: 13.5px;\n}\n\n.dj-modal-body {\n  padding: 14px 16px 16px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.dj-platform-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 8px 10px;\n  border-radius: 8px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n/* \u2500\u2500 Search \u2192 watch condition bridge / \u5DE1\u5C97 \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-search-derive {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 8px 0 0;\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-search-derive > div {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  min-width: 0;\n}\n\n.dj-search-derive strong {\n  flex: none;\n  color: var(--dsw-alias-label-primary);\n  font-size: 12px;\n  font-weight: 600;\n}\n\n.dj-search-derive span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-watch-save {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 14px;\n  flex-wrap: wrap;\n  margin-top: 10px;\n  padding: 10px 12px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-watch-save-info {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-watch-save-info strong {\n  font-size: 13px;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-watch-save-info span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-watch-save-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  white-space: nowrap;\n}\n\n.dj-watch-save-actions label {\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-select {\n  height: 30px;\n  padding: 0 26px 0 9px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 6px;\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n}\n\n.dj-watch-heading {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  font-size: 14px;\n  font-weight: 600;\n}\n\n.dj-watch-sub {\n  margin-top: 3px;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-watch-result {\n  margin-bottom: 14px;\n  padding: 12px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-watch-result-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  margin-bottom: 8px;\n}\n\n.dj-watch-result-head > div {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n\n.dj-watch-result-head strong {\n  font-size: 13px;\n}\n\n.dj-watch-result .dj-coverage {\n  margin: 0 0 10px;\n}\n\n.dj-watch-list {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.dj-watch-card {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 14px;\n  flex-wrap: wrap;\n  padding: 12px 14px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-watch-card.is-off {\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-watch-main {\n  flex: 1 1 380px;\n  min-width: 0;\n}\n\n.dj-watch-title {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dj-watch-kw {\n  font-size: 14px;\n  font-weight: 600;\n}\n\n.dj-watch-city {\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-watch-freq {\n  display: inline-flex;\n  align-items: center;\n  height: 20px;\n  padding: 0 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 999px;\n  background: var(--dsw-alias-bg-layer-2);\n  font-size: 11px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-watch-badge {\n  display: inline-flex;\n  align-items: center;\n  height: 20px;\n  padding: 0 7px;\n  border-radius: 999px;\n  background: #fef3c7;\n  color: #92400e;\n  font-size: 11px;\n  font-weight: 500;\n}\n\n.dj-watch-meta {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 4px 14px;\n  margin-top: 6px;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-watch-error {\n  margin-top: 5px;\n  font-size: 11.5px;\n  color: #b42318;\n}\n\n.dj-watch-detail-toggle {\n  margin-top: 5px;\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-brand-primary);\n  font: inherit;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n\n.dj-watch-actions {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  white-space: nowrap;\n}\n\n.dj-icon-btn.is-danger:hover {\n  border-color: #fecaca;\n  background: #fef2f2;\n  color: #b42318;\n}\n\n.dj-watch-detail {\n  flex-basis: 100%;\n  padding-top: 10px;\n  border-top: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-watch-job {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 8px 0;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-watch-job:last-child {\n  border-bottom: 0;\n}\n\n.dj-watch-job > div {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n}\n\n.dj-watch-job strong {\n  font-size: 12.5px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-watch-job span,\n.dj-watch-more {\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-watch-more {\n  padding-top: 6px;\n}\n\n.dj-btn.is-danger {\n  border-color: #fecaca;\n  background: #fef2f2;\n  color: #b42318;\n}\n\n.dj-btn.is-danger:hover:not(:disabled) {\n  border-color: #fca5a5;\n  background: #fee2e2;\n}\n\n\n/* \u2500\u2500 DSH Schedule patrol controls \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-btn.is-schedule {\n  border-color: var(--dsw-alias-border-l2);\n  color: var(--dsw-alias-label-primary);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-btn.is-schedule:hover:not(:disabled),\n.dj-btn.is-schedule.is-active {\n  border-color: var(--dsw-alias-brand-primary);\n  color: var(--dsw-alias-label-primary);\n  background: var(--dsw-alias-bg-layer-2);\n}\n\n.dj-seg.is-compact {\n  height: 30px;\n}\n\n.dj-watch-field {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n}\n\n.dj-watch-field label {\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n  white-space: nowrap;\n}\n\n.dj-watch-field.is-weekdays {\n  flex: 1 1 100%;\n}\n\n.dj-watch-save-actions {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  flex-wrap: wrap;\n  white-space: normal;\n}\n\n.dj-watch-save-info small,\n.dj-watch-save-foot {\n  font-size: 11px;\n  line-height: 1.45;\n  color: var(--dsw-alias-label-tertiary, #9ca3af);\n}\n\n.dj-watch-save-foot {\n  flex: 1 1 100%;\n  margin-top: -2px;\n}\n\n.dj-watch-save-buttons {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  margin-left: auto;\n}\n\n.dj-input.is-time {\n  height: 30px;\n  padding: 0 9px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: 6px;\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12px;\n  outline: none;\n}\n\n.dj-input.is-time:focus {\n  border-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-weekdays {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  flex-wrap: wrap;\n}\n\n.dj-chip.is-weekday {\n  width: 26px;\n  height: 26px;\n  padding: 0;\n  border-radius: 999px;\n  font-size: 11px;\n}\n\n.dj-watch-badge.is-dsh {\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);\n  color: var(--dsw-alias-brand-primary);\n}\n\n.dj-watch-badge.is-warn {\n  background: #fef3c7;\n  color: #92400e;\n}\n\n.dj-watch-schedule-id {\n  margin-top: 5px;\n  font-size: 10.5px;\n  color: var(--dsw-alias-label-tertiary, #9ca3af);\n  font-variant-numeric: tabular-nums;\n}\n\n.dj-watch-detail-toggle:hover {\n  color: var(--dsw-alias-label-primary);\n  text-decoration: underline;\n}\n";

// src/client/app.tsx
var React2 = __toESM(require("react"), 1);

// src/client/brand-mark.tsx
var React = __toESM(require("react"), 1);

// src/client/logo.ts
var FIND_JOBS_LOGO = "data:image/png;base64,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";

// src/client/brand-mark.tsx
function JobsMark({ size = 18 }) {
  return /* @__PURE__ */ React.createElement(
    "img",
    {
      src: FIND_JOBS_LOGO,
      width: size,
      height: size,
      alt: "",
      draggable: false,
      style: { display: "block", width: size, height: size, borderRadius: size >= 24 ? Math.round(size * 0.22) : Math.round(size * 0.18) }
    }
  );
}
function PanelEntry(props) {
  return /* @__PURE__ */ React.createElement("span", { className: "dj-entrymark" }, /* @__PURE__ */ React.createElement(JobsMark, { size: props?.size ?? 18 }));
}

// src/client/app.tsx
var PLATFORMS = [
  { id: "zhipin", short: "BOSS", label: "BOSS \u76F4\u8058" },
  { id: "liepin", short: "\u730E\u8058", label: "\u730E\u8058" },
  { id: "51job", short: "51job", label: "\u524D\u7A0B\u65E0\u5FE7" },
  { id: "zhaopin", short: "\u667A\u8054", label: "\u667A\u8054\u62DB\u8058" }
];
var QUICK_SEARCHES = [
  { keyword: "FDE", city: "\u5317\u4EAC" },
  { keyword: "AI Agent \u5DE5\u7A0B\u5E08", city: "\u4E0A\u6D77" },
  { keyword: "\u524D\u7AEF\u67B6\u6784\u5E08", city: "\u676D\u5DDE" },
  { keyword: "\u4EA7\u54C1\u7ECF\u7406 AI", city: "\u6DF1\u5733" }
];
var TABS = [
  { id: "search", label: "\u627E\u5DE5\u4F5C" },
  { id: "watch", label: "\u5DE1\u5C97" },
  { id: "applications", label: "\u6295\u9012\u8FFD\u8E2A" },
  { id: "cache", label: "\u6211\u7684\u804C\u4F4D" },
  { id: "resumes", label: "\u6211\u7684\u7B80\u5386" }
];
var WATCH_CYCLES = [
  { id: "daily", label: "\u6BCF\u5929" },
  { id: "weekly", label: "\u6BCF\u5468" }
];
var WEEKDAYS = [
  { id: 1, label: "\u4E00" },
  { id: 2, label: "\u4E8C" },
  { id: 3, label: "\u4E09" },
  { id: 4, label: "\u56DB" },
  { id: 5, label: "\u4E94" },
  { id: 6, label: "\u516D" },
  { id: 7, label: "\u65E5" }
];
var RESUME_TYPES = ["\u6280\u672F\u5C97", "\u4EA7\u54C1\u5C97", "\u8BBE\u8BA1\u5C97", "\u8FD0\u8425\u5C97", "\u7BA1\u7406\u5C97", "\u901A\u7528"];
var CACHE_PAGE_SIZE = 20;
var MAX_COMPARE_JOBS = 20;
function IconChat({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" }));
}
function IconFile({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }), /* @__PURE__ */ React2.createElement("path", { d: "M14 2v6h6M16 13H8M16 17H8M10 9H8" }));
}
function IconMore({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("circle", { cx: "5", cy: "12", r: "1.2" }), /* @__PURE__ */ React2.createElement("circle", { cx: "12", cy: "12", r: "1.2" }), /* @__PURE__ */ React2.createElement("circle", { cx: "19", cy: "12", r: "1.2" }));
}
function IconTrash({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" }), /* @__PURE__ */ React2.createElement("path", { d: "M10 11v6M14 11v6" }));
}
function IconChevronLeft({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M15 18l-6-6 6-6" }));
}
function IconChevronRight({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M9 18l6-6-6-6" }));
}
function IconRefresh({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" }));
}
function IconPlus({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M12 5v14M5 12h14" }));
}
function IconEdit({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M12 20h9" }), /* @__PURE__ */ React2.createElement("path", { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" }));
}
function IconPause({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M8 5v14M16 5v14" }));
}
function IconPlay({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("path", { d: "M7 4l13 8-13 8z" }));
}
function IconClock({ size = 15 }) {
  return /* @__PURE__ */ React2.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" }, /* @__PURE__ */ React2.createElement("circle", { cx: "12", cy: "12", r: "9" }), /* @__PURE__ */ React2.createElement("path", { d: "M12 7v5l3 2" }));
}
function platformShort(id) {
  return PLATFORMS.find((p) => p.id === id)?.short ?? id;
}
function fmtDateTime(iso) {
  return iso ? String(iso).slice(0, 16).replace("T", " ") : "\u2014";
}
function fmtWhen(iso) {
  if (!iso) return "\u2014";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "\u2014";
  return d.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
}
function weekdaysLabel(value) {
  const list = Array.isArray(value) ? value : [];
  if (list.length === 1) return `\u5468${WEEKDAYS.find((d) => d.id === list[0])?.label ?? list[0]}`;
  if (list.length === 5 && [1, 2, 3, 4, 5].every((d) => list.includes(d))) return "\u5DE5\u4F5C\u65E5";
  return `\u5468${list.map((d) => WEEKDAYS.find((x) => x.id === d)?.label ?? d).join("\u3001")}`;
}
function watchFrequencyLabel(c) {
  const time = c?.time || "09:00";
  if (c?.frequency === "weekly") return `\u6BCF\u5468 \xB7 ${weekdaysLabel(c?.weekdays)} ${time}`;
  return `\u6BCF\u5929 ${time}`;
}
function watchStatusText(c) {
  if (c?.scheduleStatus === "missing") return "\u5B9A\u65F6\u4EFB\u52A1\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u4FDD\u5B58";
  if (c?.scheduleStatus === "error") return c.scheduleError || "\u4EFB\u52A1\u72B6\u6001\u8BFB\u53D6\u5931\u8D25";
  if (c?.scheduleStatus === "ended") return "\u4EFB\u52A1\u5DF2\u7ED3\u675F";
  if (!c?.enabled) return "\u5DF2\u6682\u505C";
  if (c?.lastRunAt) return `\u4E0A\u6B21\u89E6\u53D1 ${fmtWhen(c.lastRunAt)}`;
  return "\u7B49\u5F85\u9996\u6B21\u6267\u884C";
}
function fmtCacheTime(iso) {
  return iso ? String(iso).slice(5, 16).replace("T", " ") : "\u2014";
}
function sourceStatusInfo(src) {
  const st = String(src?.status ?? "unknown");
  if (st === "ok") return { text: `${src.count ?? 0}`, tone: "ok" };
  if (st === "empty") return { text: "0", tone: "ok" };
  if (st === "login_required") return { text: "\u9700\u767B\u5F55", tone: "err", actionKind: "login" };
  if (st === "access_restricted") return { text: "\u9700\u9A8C\u8BC1", tone: "warn", actionKind: "verify" };
  if (st === "capture_timeout") return { text: "\u8D85\u65F6", tone: "warn", actionKind: "retry" };
  if (st === "rate_limited") return { text: "\u9891\u63A7", tone: "warn", actionKind: "retry" };
  if (st === "capture_failed" || st === "parse_empty") return { text: "\u672A\u53D6\u5230", tone: "warn", actionKind: "retry" };
  return { text: "\u672A\u53D6\u5230", tone: "warn", actionKind: "retry" };
}
function buildSessionPrompt(job, jd) {
  const url = job?.jobDetail ?? job?.url ?? "";
  const lines = [
    "\u6211\u60F3\u56F4\u7ED5\u8FD9\u4E2A\u804C\u4F4D\u548C\u4F60\u804A\u804A\uFF1A",
    `- \u804C\u4F4D\uFF1A${job?.title ?? "\u672A\u77E5\u804C\u4F4D"}`,
    job?.company ? `- \u516C\u53F8\uFF1A${job.company}` : null,
    job?.salary ? `- \u85AA\u8D44\uFF1A${job.salary}` : null,
    job?.address ? `- \u5730\u5740\uFF1A${job.address}` : null,
    job?.source ? `- \u5E73\u53F0\uFF1A${platformShort(job.source)}` : null,
    url ? `- \u94FE\u63A5\uFF1A${url}` : null
  ].filter(Boolean);
  const jdText = typeof jd === "string" ? jd.trim() : "";
  if (jdText) {
    lines.push(`- \u5DF2\u6709 JD\uFF1A
${jdText.length > 4e3 ? `${jdText.slice(0, 4e3)}\u2026` : jdText}`);
  } else {
    lines.push("- \u5F53\u524D\u53EA\u6709\u57FA\u7840\u4FE1\u606F\uFF0C\u6CA1\u6709 JD \u6B63\u6587\u3002");
  }
  lines.push("");
  lines.push("\u8BFB\u53D6\u804C\u4F4D\u8BE6\u60C5\u7684\u8981\u6C42\uFF1A");
  if (jdText) {
    lines.push(`1. \u4E0A\u9762\u5DF2\u9644 JD\uFF1B\u5982\u679C\u9700\u8981\u6838\u5BF9\u539F\u7AD9\u6700\u65B0\u5185\u5BB9\u6216\u8865\u5145\u4FE1\u606F\uFF0C\u8C03\u7528 jobs_detail${url ? `\uFF08url \u7528 ${url}\uFF09` : ""}\u3002`);
  } else {
    lines.push(`1. \u5F53\u524D\u6CA1\u6709 JD\uFF0C\u5FC5\u987B\u5148\u8C03\u7528 jobs_detail \u8BFB\u53D6\u5B8C\u6574 JD${url ? `\uFF08url \u7528 ${url}\uFF09` : ""}\uFF0C\u62FF\u5230\u540E\u518D\u5206\u6790\u3002`);
  }
  lines.push("2. \u5982\u679C jobs_detail \u8FD4\u56DE login_required\u3001access_restricted \u6216 browser_required\uFF0C\u5FC5\u987B\u8C03\u7528 jobs_open_browser \u6253\u5F00\u6211\u7684\u771F\u5B9E\u6D4F\u89C8\u5668\uFF1B\u9700\u8981\u767B\u5F55\u65F6\u8C03\u7528 jobs_login\uFF0C\u7B49\u6211\u767B\u5F55\u5B8C\u6210\u540E\u518D\u91CD\u8BD5 jobs_detail\u3002");
  lines.push("3. \u4E0D\u8981\u53EA\u51ED\u6807\u9898\u3001\u85AA\u8D44\u548C\u94FE\u63A5\u731C\u804C\u4F4D\u8981\u6C42\uFF1B\u6CA1\u62FF\u5230 JD \u5C31\u8BF4\u6E05\u695A\u7F3A\u4EC0\u4E48\uFF0C\u4E0D\u8981\u7F16\u9020\u3002");
  lines.push("");
  lines.push("\u8BF7\u5E2E\u6211\u5206\u6790\uFF1A\u8FD9\u4E2A\u804C\u4F4D\u7684\u5339\u914D\u5EA6\u3001\u503C\u5F97\u6CE8\u610F\u7684\u70B9\uFF0C\u4EE5\u53CA\u9762\u8BD5\u8981\u51C6\u5907\u4EC0\u4E48\u3002");
  return lines.join("\n");
}
function sanitizeResumeHtml(html) {
  return String(html ?? "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "").replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, "$1=$2#$2");
}
function assertRpcOk(res, fallback) {
  if (res && typeof res === "object" && res.ok === false) {
    throw new Error(String(res.error || res.message || fallback));
  }
}
function computeCoverageSummary(sources) {
  const list = Array.isArray(sources) ? sources : [];
  const coveredPlatforms = list.filter((s) => !s?.partial && (s?.status === "ok" || s?.status === "empty")).map((s) => s.source);
  const uncoveredPlatforms = list.filter((s) => !coveredPlatforms.includes(s.source)).map((s) => s.source);
  const countsByPlatform = Object.fromEntries(list.map((s) => [s.source, Number(s?.count) || 0]));
  return {
    status: coveredPlatforms.length === list.length && list.length > 0 ? "full" : coveredPlatforms.length > 0 ? "partial" : "none",
    coveredPlatforms,
    uncoveredPlatforms,
    countsByPlatform
  };
}
var PanelBoundary = class extends React2.Component {
  state = { err: null };
  static getDerivedStateFromError(err) {
    return { err };
  }
  componentDidCatch(err) {
    try {
      console.error("[dsh-jobs] panel render error:", err);
    } catch {
    }
  }
  render() {
    if (this.state.err) {
      return /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u9762\u677F\u51FA\u9519\u4E86"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, String(this.state.err?.message ?? this.state.err)), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", onClick: () => this.setState({ err: null }) }, "\u91CD\u8BD5"));
    }
    return this.props.children;
  }
};
function JobsApp({ callRpc, openSession }) {
  const [tab, setTab] = React2.useState(() => {
    try {
      const saved = sessionStorage.getItem("dsh-jobs.tab.v2");
      if (saved && TABS.some((t) => t.id === saved)) return saved;
    } catch {
    }
    return "search";
  });
  React2.useEffect(() => {
    try {
      sessionStorage.setItem("dsh-jobs.tab.v2", tab);
    } catch {
    }
  }, [tab]);
  const [keyword, setKeyword] = React2.useState("");
  const [city, setCity] = React2.useState("\u5317\u4EAC");
  const [salary, setSalary] = React2.useState("");
  const [workYear, setWorkYear] = React2.useState("");
  const [education, setEducation] = React2.useState("");
  const [industry, setIndustry] = React2.useState("");
  const [area, setArea] = React2.useState("");
  const [maxScrolls, setMaxScrolls] = React2.useState("");
  const [showFilters, setShowFilters] = React2.useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = React2.useState(["zhipin", "liepin", "51job", "zhaopin"]);
  const [loading, setLoading] = React2.useState(false);
  const [detailLoading, setDetailLoading] = React2.useState(false);
  const [error, setError] = React2.useState(null);
  const [notice, setNotice] = React2.useState(null);
  const [searchRes, setSearchRes] = React2.useState(null);
  const [selectedUrl, setSelectedUrl] = React2.useState(null);
  const [detailCache, setDetailCache] = React2.useState({});
  const [watchConditionsRes, setWatchConditionsRes] = React2.useState(null);
  const [watchSaveOpen, setWatchSaveOpen] = React2.useState(false);
  const [watchEditingId, setWatchEditingId] = React2.useState(null);
  const [watchFrequency, setWatchFrequency] = React2.useState("daily");
  const [watchTime, setWatchTime] = React2.useState("09:00");
  const [watchWeekdays, setWatchWeekdays] = React2.useState([1]);
  const [watchTimeZone] = React2.useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Shanghai";
    } catch {
      return "Asia/Shanghai";
    }
  });
  const [watchDeleteId, setWatchDeleteId] = React2.useState(null);
  const [appPlatform, setAppPlatform] = React2.useState("all");
  const [appsRes, setAppsRes] = React2.useState(null);
  const [profileRes, setProfileRes] = React2.useState(null);
  const [showBrowserModal, setShowBrowserModal] = React2.useState(false);
  const [cacheRes, setCacheRes] = React2.useState(null);
  const [cacheQuery, setCacheQuery] = React2.useState("");
  const [cachePlatform, setCachePlatform] = React2.useState("all");
  const [cachePage, setCachePage] = React2.useState(1);
  const [selectedCacheUrls, setSelectedCacheUrls] = React2.useState([]);
  const [selectedCacheUrl, setSelectedCacheUrl] = React2.useState(null);
  const [cacheJdByUrl, setCacheJdByUrl] = React2.useState({});
  const cachePageSelectRef = React2.useRef(null);
  const [resumesRes, setResumesRes] = React2.useState(null);
  const [resumeQuery, setResumeQuery] = React2.useState("");
  const [resumeMenu, setResumeMenu] = React2.useState(null);
  const [editing, setEditing] = React2.useState(null);
  const [resumePreview, setResumePreview] = React2.useState(null);
  const refreshProfile = React2.useCallback(async () => {
    try {
      const res = await callRpc("profileStatus", {});
      setProfileRes(res);
    } catch {
    }
  }, [callRpc]);
  React2.useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);
  const refreshWatchConditions = React2.useCallback(async () => {
    try {
      const res = await callRpc("watchConditionList", {});
      setWatchConditionsRes(res);
    } catch {
    }
  }, [callRpc]);
  React2.useEffect(() => {
    if (tab !== "watch") return;
    void refreshWatchConditions();
    const timer = setInterval(() => {
      void refreshWatchConditions();
    }, 6e4);
    return () => clearInterval(timer);
  }, [tab, refreshWatchConditions]);
  const AUTO_CHECKED_KEY = "dsh-jobs.auto-checked.v1";
  const checkedAutoRef = React2.useRef(null);
  if (checkedAutoRef.current === null) {
    let initial = /* @__PURE__ */ new Set();
    try {
      const saved = sessionStorage.getItem(AUTO_CHECKED_KEY);
      if (saved) initial = new Set(JSON.parse(saved));
    } catch {
    }
    checkedAutoRef.current = initial;
  }
  const rememberChecked = (key) => {
    checkedAutoRef.current.add(key);
    try {
      sessionStorage.setItem(AUTO_CHECKED_KEY, JSON.stringify([...checkedAutoRef.current]));
    } catch {
    }
  };
  const appsReqSeqRef = React2.useRef(0);
  const previewReqSeqRef = React2.useRef(0);
  const cacheJdInFlightRef = React2.useRef(/* @__PURE__ */ new Set());
  const silentLoginCheck = async (platform) => {
    try {
      await callRpc("login", { platform, waitSeconds: 0, checkOnly: true });
    } catch {
    }
    try {
      await refreshProfile();
    } catch {
    }
  };
  const silentOpenBrowser = async () => {
    try {
      await callRpc("openBrowser", { purpose: "reopen" });
      await refreshProfile();
    } catch {
    }
  };
  React2.useEffect(() => {
    if (!profileRes) return;
    if (!profileRes.managedChromeRunning && profileRes.hasSavedProfile) {
      if (!checkedAutoRef.current.has("__open__")) {
        rememberChecked("__open__");
        void silentOpenBrowser();
      }
      return;
    }
    if (!profileRes.managedChromeRunning) return;
    const pending = (profileRes.platforms ?? []).find((p) => p.loginRequired && p.loggedIn !== true && p.sessionEvidence === "credential_present" && !checkedAutoRef.current.has(p.platform));
    if (pending) {
      rememberChecked(pending.platform);
      void silentLoginCheck(pending.platform);
    }
  }, [profileRes]);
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
  const executeSearch = (override) => runAction(async () => {
    const kw = (override?.keyword ?? keyword).trim();
    const c = (override?.city ?? city).trim();
    const plats = override?.platforms ?? selectedPlatforms;
    if (!kw) return;
    if (override?.keyword !== void 0) setKeyword(override.keyword);
    if (override?.city !== void 0) setCity(override.city);
    const parsedScrolls = maxScrolls.trim() ? Number(maxScrolls.trim()) : void 0;
    const res = await callRpc("search", {
      keyword: kw,
      city: c,
      platforms: plats,
      ...salary.trim() ? { salary: salary.trim() } : {},
      ...workYear.trim() ? { workYear: workYear.trim() } : {},
      ...education.trim() ? { education: education.trim() } : {},
      ...industry.trim() ? { industry: industry.trim() } : {},
      ...area.trim() ? { area: area.trim() } : {},
      ...parsedScrolls !== void 0 && Number.isInteger(parsedScrolls) && parsedScrolls >= 0 && parsedScrolls <= 40 ? { maxScrolls: parsedScrolls } : {}
    });
    assertRpcOk(res, "\u641C\u7D22\u804C\u4F4D\u5931\u8D25");
    setSearchRes((prev) => {
      if (override?.platforms && prev?.jobs) {
        const replaced = new Set(override.platforms);
        const keptJobs = (prev.jobs ?? []).filter((j) => !replaced.has(j.source));
        const keptSources = (prev.sources ?? []).filter((s) => !replaced.has(s.source));
        const mergedSources = [...keptSources, ...res.sources ?? []];
        return {
          ...res,
          jobs: [...res.jobs ?? [], ...keptJobs],
          sources: mergedSources,
          coverageSummary: computeCoverageSummary(mergedSources)
        };
      }
      return res;
    });
    if (res?.jobs?.length) setSelectedUrl(res.jobs[0].jobDetail);
    void refreshProfile();
  });
  const handleReadDetail = async (url) => {
    setDetailLoading(true);
    setError(null);
    try {
      const res = await callRpc("detail", { url });
      setDetailCache((prev) => ({ ...prev, [url]: res }));
    } catch (err) {
      setError(String(err?.message ?? err));
    } finally {
      setDetailLoading(false);
    }
  };
  const handlePrepareApply = (job) => runAction(async () => {
    const res = await callRpc("prepareApply", {
      platform: job.source,
      url: job.jobDetail ?? job.url,
      title: job.title,
      company: job.company
    });
    assertRpcOk(res, "\u52A0\u5165\u5F85\u6295\u5931\u8D25");
    setNotice(res?.status === "already_tracked" ? "\u8BE5\u804C\u4F4D\u5DF2\u5728\u6295\u9012\u5217\u8868\u4E2D" : `\u5DF2\u52A0\u5165\u5F85\u6295\uFF1A${job.title}`);
  });
  const handleSaveWatch = () => runAction(async () => {
    const kw = keyword.trim();
    if (!kw) throw new Error("\u5148\u5728\u300C\u627E\u5DE5\u4F5C\u300D\u8F93\u5165\u5173\u952E\u8BCD\uFF0C\u518D\u5B58\u4E3A\u5DE1\u5C97\u6761\u4EF6");
    const payload = {
      keyword: kw,
      city: city.trim(),
      platforms: selectedPlatforms,
      frequency: watchFrequency,
      time: watchTime,
      timeZone: watchTimeZone,
      ...watchFrequency === "weekly" ? { weekdays: watchWeekdays } : {}
    };
    if (watchEditingId) payload.id = watchEditingId;
    const res = await callRpc("watchConditionSave", payload);
    if (res?.ok === false) throw new Error(res?.error ?? "\u4FDD\u5B58\u5DE1\u5C97\u6761\u4EF6\u5931\u8D25");
    await refreshWatchConditions();
    const edited = Boolean(watchEditingId);
    setWatchEditingId(null);
    setWatchSaveOpen(false);
    setTab("watch");
    setNotice(edited ? "\u5DE1\u5C97\u4EFB\u52A1\u5DF2\u66F4\u65B0\uFF0C\u4E4B\u540E\u4F1A\u6309\u65B0\u7684\u65F6\u95F4\u81EA\u52A8\u641C\u7D22" : "\u5DE1\u5C97\u4EFB\u52A1\u5DF2\u521B\u5EFA\uFF1A\u4E4B\u540E\u4F1A\u6309\u8BBE\u5B9A\u65F6\u95F4\u81EA\u52A8\u641C\u7D22\u5E76\u6C47\u603B\u65B0\u589E\u804C\u4F4D");
  });
  const handleRunWatch = (id) => runAction(async () => {
    await callRpc("watchConditionRun", { id });
    await refreshWatchConditions();
    setNotice("\u5DF2\u5F00\u59CB\u672C\u8F6E\u5DE1\u5C97\uFF0C\u7ED3\u679C\u7A0D\u540E\u4F1A\u6C47\u603B\u5230\u4F1A\u8BDD\u91CC");
  });
  const handleToggleWatch = (id, enabled) => runAction(async () => {
    await callRpc("watchConditionSave", { id, enabled });
    await refreshWatchConditions();
    setNotice(enabled ? "\u5DE1\u5C97\u5DF2\u542F\u7528" : "\u5DE1\u5C97\u5DF2\u6682\u505C");
  });
  const handleDeleteWatch = (id) => {
    if (watchDeleteId !== id) {
      setWatchDeleteId(id);
      window.setTimeout(() => setWatchDeleteId((cur) => cur === id ? null : cur), 3e3);
      return;
    }
    setWatchDeleteId(null);
    void runAction(async () => {
      await callRpc("watchConditionDelete", { id });
      await refreshWatchConditions();
      setNotice("\u5DE1\u5C97\u4EFB\u52A1\u4E0E\u6761\u4EF6\u5DF2\u5220\u9664");
    });
  };
  const handleEditWatch = (condition) => {
    setKeyword(condition.keyword ?? "");
    setCity(condition.city ?? "");
    setSelectedPlatforms(condition.platforms?.length ? condition.platforms : [...PLATFORMS.map((p) => p.id)]);
    setWatchFrequency(condition.frequency ?? "daily");
    setWatchTime(condition.time ?? "09:00");
    setWatchWeekdays(Array.isArray(condition.weekdays) && condition.weekdays.length ? condition.weekdays : [1]);
    setWatchEditingId(condition.id ?? null);
    setWatchSaveOpen(true);
    setTab("search");
  };
  const handleNewWatch = () => {
    setTab("search");
    setWatchEditingId(null);
    setWatchFrequency("daily");
    setWatchTime("09:00");
    setWatchWeekdays([1]);
    setWatchSaveOpen(true);
    if (!keyword.trim()) setNotice("\u5728\u300C\u627E\u5DE5\u4F5C\u300D\u586B\u597D\u5173\u952E\u8BCD\u3001\u57CE\u5E02\u548C\u5E73\u53F0\uFF0C\u518D\u70B9\u300C\u521B\u5EFA\u5DE1\u5C97\u4EFB\u52A1\u300D\u3002");
  };
  const handleLoadApps = (platform = appPlatform) => runAction(async () => {
    const seq = ++appsReqSeqRef.current;
    setAppPlatform(platform);
    setAppsRes(null);
    const loadPlatform = async (p) => {
      const rows = [];
      let offset = 0;
      while (true) {
        const res = await callRpc("applications", { platform: p, limit: 100, offset });
        assertRpcOk(res, `${platformShort(p)} \u8BFB\u53D6\u6295\u9012\u8BB0\u5F55\u5931\u8D25`);
        for (const row of res?.applications ?? []) rows.push({ ...row, platform: p });
        const next = res?.nextOffset;
        if (typeof next !== "number" || next <= offset) break;
        offset = next;
      }
      return rows;
    };
    if (platform !== "all") {
      const rows = await loadPlatform(platform);
      if (seq !== appsReqSeqRef.current) return;
      setAppsRes({ applications: rows, total: rows.length, platform });
      return;
    }
    const results = await Promise.allSettled(PLATFORMS.map((p) => loadPlatform(p.id)));
    if (seq !== appsReqSeqRef.current) return;
    const failed = results.filter((r) => r.status === "rejected").length;
    const applications = results.flatMap((r) => r.status === "fulfilled" ? r.value : []).sort((a, b) => String(b.observedAt ?? b.submittedAt ?? "").localeCompare(String(a.observedAt ?? a.submittedAt ?? "")));
    if (results.every((r) => r.status === "rejected")) {
      const reason = results.find((r) => r.status === "rejected");
      throw reason.reason instanceof Error ? reason.reason : new Error("\u8BFB\u53D6\u6295\u9012\u8BB0\u5F55\u5931\u8D25");
    }
    setAppsRes({ applications, total: applications.length, platform: "all" });
    if (failed > 0) setNotice(`\u6709 ${failed} \u4E2A\u5E73\u53F0\u6682\u65F6\u8BFB\u53D6\u5931\u8D25\uFF0C\u5DF2\u5148\u663E\u793A\u5176\u4ED6\u5E73\u53F0\u7684\u8BB0\u5F55`);
  });
  const handleLoginPlatform = (platform) => runAction(async () => {
    const res = await callRpc("login", { platform, waitSeconds: 60 });
    assertRpcOk(res, `${platformShort(platform)} \u767B\u5F55\u76D1\u542C\u5931\u8D25`);
    setNotice(`${platformShort(platform)}\uFF1A${res?.detail || res?.status || "\u5DF2\u5B8C\u6210"}`);
    await refreshProfile();
  });
  const handleOpenBrowser = (platform, url) => runAction(async () => {
    const res = await callRpc("openBrowser", { ...platform ? { platform } : {}, ...url ? { url } : {} });
    assertRpcOk(res, "\u6253\u5F00\u6D4F\u89C8\u5668\u5931\u8D25");
    setNotice(res?.detail || res?.status || "\u5DF2\u6253\u5F00\u6D4F\u89C8\u5668");
    await refreshProfile();
  });
  const loadCache = () => runAction(async () => {
    const res = await callRpc("cacheList", {});
    setCacheRes(res);
    setCacheJdByUrl({});
  });
  const clearCache = () => runAction(async () => {
    if (!window.confirm(`\u786E\u5B9A\u6E05\u7A7A\u672C\u5730\u7F13\u5B58\u7684 ${cacheRes?.total ?? 0} \u6761\u804C\u4F4D\u8BB0\u5F55\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002`)) return;
    const res = await callRpc("cacheClear", {});
    setCacheRes(res);
    setSelectedCacheUrl(null);
    setSelectedCacheUrls([]);
    setCacheJdByUrl({});
    setNotice("\u804C\u4F4D\u7F13\u5B58\u5DF2\u6E05\u7A7A");
  });
  const removeCachedJob = (url) => runAction(async () => {
    if (!window.confirm("\u5220\u9664\u8FD9\u6761\u7F13\u5B58\u8BB0\u5F55\uFF1F")) return;
    const res = await callRpc("cacheRemove", { url });
    setCacheRes(res);
    setSelectedCacheUrl((prev) => prev === url ? null : prev);
    setSelectedCacheUrls((prev) => prev.filter((u) => u !== url));
    setNotice("\u5DF2\u5220\u9664\u8FD9\u6761\u804C\u4F4D\u8BB0\u5F55");
  });
  const readCachedJd = (url) => {
    if (cacheJdInFlightRef.current.has(url)) return;
    cacheJdInFlightRef.current.add(url);
    void (async () => {
      try {
        const res = await callRpc("cacheGet", { url });
        const jd = typeof res?.jd === "string" && res.jd.trim() ? res.jd : null;
        setCacheJdByUrl((prev) => ({ ...prev, [url]: jd }));
      } catch {
        setCacheJdByUrl((prev) => ({ ...prev, [url]: null }));
      } finally {
        cacheJdInFlightRef.current.delete(url);
      }
    })();
  };
  const fetchCachedJd = (job) => runAction(async () => {
    const res = await callRpc("detail", { url: job.url });
    assertRpcOk(res, "\u8BFB\u53D6 JD \u5931\u8D25");
    const jd = typeof res?.detail?.jobDescription === "string" && res.detail.jobDescription.trim() ? res.detail.jobDescription : null;
    if (!jd) {
      const status = String(res?.status ?? "");
      if (status === "login_required") setNotice("\u8FD9\u4E2A\u5E73\u53F0\u9700\u8981\u5148\u767B\u5F55\uFF0C\u767B\u5F55\u540E\u518D\u8BFB\u53D6 JD");
      else if (status === "access_restricted") setNotice("\u539F\u7AD9\u8981\u6C42\u5B89\u5168\u9A8C\u8BC1\uFF0C\u8BF7\u6253\u5F00\u539F\u7AD9\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u8BD5");
      else if (status === "browser_required") setNotice("\u6D4F\u89C8\u5668\u8FD8\u6CA1\u6709\u8FDE\u4E0A\uFF0C\u8BF7\u5148\u6253\u5F00\u6D4F\u89C8\u5668");
      else setNotice("\u6682\u65F6\u6CA1\u8BFB\u5230 JD\uFF0C\u53EF\u4EE5\u6253\u5F00\u539F\u7AD9\u67E5\u770B\uFF0C\u6216\u7A0D\u540E\u518D\u8BD5");
      return;
    }
    setCacheJdByUrl((prev) => ({ ...prev, [job.url]: jd }));
    const next = await callRpc("cacheList", {});
    setCacheRes(next);
    setNotice("JD \u5DF2\u8BFB\u53D6\u5E76\u4FDD\u5B58");
  });
  const selectCachedJob = (job) => {
    setSelectedCacheUrl(job.url);
  };
  const toggleCacheSelect = (url) => {
    if (selectedCacheUrls.includes(url)) {
      setSelectedCacheUrls((prev) => prev.filter((u) => u !== url));
      return;
    }
    if (selectedCacheUrls.length >= MAX_COMPARE_JOBS) {
      setNotice(`\u6700\u591A\u9009\u62E9 ${MAX_COMPARE_JOBS} \u4E2A\u804C\u4F4D\u8FDB\u884C\u5BF9\u6BD4`);
      return;
    }
    setSelectedCacheUrls((prev) => [...prev, url]);
  };
  const toggleCachePageSelect = () => {
    if (allPageSelected) {
      setSelectedCacheUrls((prev) => prev.filter((u) => !pageUrls.includes(u)));
      return;
    }
    const merged = [...selectedCacheUrls];
    for (const u of pageUrls) if (!merged.includes(u)) merged.push(u);
    if (merged.length > MAX_COMPARE_JOBS) setNotice(`\u6700\u591A\u9009\u62E9 ${MAX_COMPARE_JOBS} \u4E2A\u804C\u4F4D\u8FDB\u884C\u5BF9\u6BD4`);
    setSelectedCacheUrls(merged.slice(0, MAX_COMPARE_JOBS));
  };
  const openResumeMenu = (e, id) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 172;
    const menuHeight = 44;
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    const top = rect.bottom + 6 + menuHeight > window.innerHeight ? Math.max(8, rect.top - menuHeight - 6) : rect.bottom + 6;
    setResumeMenu((prev) => prev?.id === id ? null : { id, x: left, y: top });
  };
  const sendSelectedCacheJobsToSession = () => {
    const opener = openSession;
    if (!opener) {
      setError("\u4F1A\u8BDD\u670D\u52A1\u4E0D\u53EF\u7528");
      return;
    }
    if (selectedCacheJobs.length < 2) {
      setNotice("\u81F3\u5C11\u9009\u62E9 2 \u4E2A\u804C\u4F4D\u8FDB\u884C\u5BF9\u6BD4");
      return;
    }
    void runAction(async () => {
      const details = await Promise.all(selectedCacheJobs.map(async (job) => {
        let jd = "";
        try {
          const res = await callRpc("cacheGet", { url: job.url });
          if (typeof res?.jd === "string") jd = res.jd.trim();
        } catch {
        }
        return { job, jd };
      }));
      const blocks = details.map(({ job, jd }, i) => [
        `${i + 1}. \u804C\u4F4D\uFF1A${job.title || "\u672A\u547D\u540D\u804C\u4F4D"}`,
        `   \u516C\u53F8\uFF1A${job.company || "\u2014"}`,
        `   \u85AA\u8D44\uFF1A${job.salary || "\u2014"}`,
        `   \u5E73\u53F0\uFF1A${platformShort(job.source ?? "")}`,
        job.address ? `   \u5730\u5740\uFF1A${job.address}` : null,
        `   \u94FE\u63A5\uFF1A${job.url}`,
        jd ? `   JD \u6458\u8981\uFF1A${jd.slice(0, 500)}${jd.length > 500 ? "\u2026" : ""}` : null
      ].filter(Boolean).join("\n")).join("\n\n");
      opener(`\u8BF7\u5E2E\u6211\u5BF9\u6BD4\u4EE5\u4E0B ${details.length} \u4E2A\u804C\u4F4D\u3002

${blocks}

\u8BFB\u53D6\u8981\u6C42\uFF1A\u5982\u679C\u67D0\u4E2A\u804C\u4F4D\u6CA1\u6709 JD \u6216 JD \u660E\u663E\u4E0D\u5B8C\u6574\uFF0C\u5148\u8C03\u7528 jobs_detail \u8BFB\u53D6\uFF1B\u9047\u5230 login_required\u3001access_restricted \u6216 browser_required \u65F6\uFF0C\u5FC5\u987B\u8C03\u7528 jobs_open_browser \u6253\u5F00\u6211\u7684\u771F\u5B9E\u6D4F\u89C8\u5668\uFF0C\u9700\u8981\u767B\u5F55\u5C31\u8C03\u7528 jobs_login\uFF0C\u7B49\u6211\u767B\u5F55\u5B8C\u6210\u540E\u518D\u91CD\u8BD5\u3002\u4E0D\u8981\u53EA\u51ED\u6807\u9898\u548C\u85AA\u8D44\u731C\u804C\u4F4D\u8981\u6C42\u3002

\u8BF7\u4ECE\u5339\u914D\u5EA6\u3001\u85AA\u8D44\u4E0E\u6210\u957F\u7A7A\u95F4\u3001\u4E1A\u52A1/\u56E2\u961F\u3001\u901A\u52E4\u4E0E\u5730\u70B9\u3001\u98CE\u9669\u70B9\u4E94\u4E2A\u7EF4\u5EA6\u505A\u4E00\u5F20\u5BF9\u6BD4\u8868\uFF0C\u6700\u540E\u7ED9\u51FA\u63A8\u8350\u6392\u5E8F\u548C\u7406\u7531\u3002\u82E5\u4FE1\u606F\u4E0D\u8DB3\uFF0C\u8BF7\u5148\u6307\u51FA\u8FD8\u7F3A\u4EC0\u4E48\u3002`);
    });
  };
  const openJobSession = (job, jd) => {
    if (!openSession) {
      setError("\u4F1A\u8BDD\u670D\u52A1\u4E0D\u53EF\u7528");
      return;
    }
    openSession(buildSessionPrompt(job, jd));
  };
  const openResumeInSession = (r) => {
    if (!openSession) {
      setError("\u4F1A\u8BDD\u670D\u52A1\u4E0D\u53EF\u7528");
      return;
    }
    void (async () => {
      try {
        const res = await callRpc("resumeGet", { id: r.id });
        if (typeof res?.html === "string") {
          openSession(`\u6211\u60F3\u5728\u4F1A\u8BDD\u91CC\u4F18\u5316\u8FD9\u4EFD\u7B80\u5386\uFF1A
- \u7B80\u5386 ID\uFF1A${r.id}
- \u7B80\u5386\u540D\u79F0\uFF1A${r.name}
- \u7C7B\u578B\uFF1A${r.type ?? "\u901A\u7528"}
- \u9002\u7528\u573A\u666F\uFF1A${r.scenario}

\u5F53\u524D\u7B80\u5386 HTML\uFF1A
${res.html}

\u8BF7\u6309 ATS \u53CB\u597D + \u4EBA\u5DE5\u53EF\u8BFB\u7684\u6807\u51C6\u91CD\u505A\uFF1A\u5355\u680F\u3001\u65E0\u8868\u683C/\u5206\u680F/\u56FE\u6807\u3001\u6807\u51C6\u677F\u5757\u6807\u9898\u3001\u8054\u7CFB\u65B9\u5F0F\u7EAF\u6587\u672C\uFF1B\u6B63\u6587\u6269\u5230 900\u20131600 \u4E2A\u4E2D\u6587\u5B57\u7B26\uFF0C\u6BCF\u6BB5\u7ECF\u5386 3\u20135 \u6761\u300C\u52A8\u4F5C + \u6280\u672F/\u65B9\u6CD5 + \u91CF\u5316\u7ED3\u679C\u300D\u7684 bullet\uFF0C\u81F3\u5C11 5 \u6761\u542B\u6570\u5B57\u3002\u4FDD\u7559\u771F\u5B9E\u7ECF\u5386\uFF0C\u4E0D\u8981\u7F16\u9020\uFF1B\u7F3A\u4EC0\u4E48\u5148\u95EE\u6211\u3002\u6539\u5B8C\u628A\u5B8C\u6574 HTML \u7528 jobs_resume_save \u5B58\u56DE\u539F\u7B80\u5386\uFF08\u52A1\u5FC5\u4F20 id="${r.id}"\uFF0Ctype \u6CBF\u7528\u300C${r.type ?? "\u901A\u7528"}\u300D\uFF09\u3002`);
        } else {
          setError("\u8BFB\u53D6\u7B80\u5386\u5931\u8D25");
        }
      } catch (err) {
        setError(String(err?.message ?? err));
      }
    })();
  };
  const createResumeInSession = () => {
    if (!openSession) {
      setError("\u4F1A\u8BDD\u670D\u52A1\u4E0D\u53EF\u7528");
      return;
    }
    openSession(`\u6211\u60F3\u65B0\u5EFA\u4E00\u4EFD\u65E2\u80FD\u8FC7 ATS\u3001\u53C8\u65B9\u4FBF HR \u5FEB\u901F\u9605\u8BFB\u7684\u6280\u672F\u5C97\u7B80\u5386\u3002\u8BF7\u5148\u5411\u6211\u786E\u8BA4\u8FD9\u4E9B\u4E8B\u5B9E\uFF1A\u59D3\u540D\u3001\u624B\u673A\u3001\u90AE\u7BB1\u3001\u57CE\u5E02\u3001\u76EE\u6807\u5C97\u4F4D\u3001\u5DE5\u4F5C\u5E74\u9650\u3001\u6BCF\u6BB5\u516C\u53F8/\u804C\u4F4D/\u65F6\u95F4\u30012\u20133 \u4E2A\u9879\u76EE\u3001\u6559\u80B2\u80CC\u666F\u3001\u6838\u5FC3\u6280\u80FD\u3002\u7F3A\u5C11\u7684\u4FE1\u606F\u76F4\u63A5\u95EE\u6211\uFF0C\u4E0D\u8981\u7F16\u9020\uFF0C\u4E5F\u4E0D\u8981\u7528\u3010\u59D3\u540D\u3011\u3010\u624B\u673A\u3011\u8FD9\u7C7B\u5360\u4F4D\u7B26\u4EA4\u4ED8\u3002

\u786E\u8BA4\u540E\u751F\u6210\u5B8C\u6574 HTML\uFF0C\u8981\u6C42\uFF1A
1. \u5355\u680F\u6392\u7248\uFF0C\u4E0D\u7528\u8868\u683C\u3001\u5206\u680F\u3001\u56FE\u6807\u3001\u8FDB\u5EA6\u6761\u3001\u9875\u7709\u9875\u811A\uFF1B\u53EA\u7528 h1/h2/h3/p/ul/li \u7B49\u8BED\u4E49\u6807\u7B7E\u3002
2. \u6807\u51C6\u677F\u5757\uFF1A\u4E2A\u4EBA\u7B80\u4ECB / \u6838\u5FC3\u6280\u80FD / \u5DE5\u4F5C\u7ECF\u5386 / \u9879\u76EE\u7ECF\u5386 / \u6559\u80B2\u80CC\u666F / \u8BC1\u4E66\u4E0E\u8BED\u8A00\uFF1B\u6807\u9898\u53EF\u4E2D\u82F1\u53CC\u8BED\u3002
3. \u6B63\u6587 900\u20131600 \u4E2A\u4E2D\u6587\u5B57\u7B26\uFF0C\u6700\u591A 2 \u9875 A4\uFF1B\u6BCF\u6BB5\u7ECF\u5386 3\u20135 \u6761 bullet\uFF0C\u6309\u300C\u52A8\u4F5C + \u6280\u672F/\u65B9\u6CD5 + \u91CF\u5316\u7ED3\u679C\u300D\u5199\uFF0C\u81F3\u5C11 5 \u6761\u542B\u6570\u5B57\u3002
4. \u6280\u80FD\u6309\u300C\u8BED\u8A00/\u6846\u67B6\u3001\u540E\u7AEF/\u6570\u636E\u3001\u5DE5\u7A0B/\u4EA4\u4ED8\u3001AI/Agent\u300D\u5206\u7EC4\uFF0C\u5173\u952E\u8BCD\u8D34\u8FD1\u76EE\u6807 JD\uFF0C\u4F46\u4E0D\u8981\u5806\u780C\u3002
5. \u8054\u7CFB\u65B9\u5F0F\u7528\u7EAF\u6587\u672C\uFF0C\u4E0D\u5199\u300C\u7CBE\u901A\u300D\u7B49\u7A7A\u8BDD\uFF0C\u4E0D\u5199\u4E0E\u5C97\u4F4D\u65E0\u5173\u7684\u5174\u8DA3\u7231\u597D\u3002
6. \u751F\u6210\u540E\u8C03\u7528 jobs_resume_save \u4FDD\u5B58\uFF1Atype \u8BBE\u4E3A\u300C\u6280\u672F\u5C97\u300D\uFF0Cname \u7528\u300C\u76EE\u6807\u5C97\u4F4D-\u7248\u672C\u300D\uFF0Cscenario \u5199\u76EE\u6807\u5C97\u4F4D\u4E0E\u85AA\u8D44\u8303\u56F4\u3002

\u8BF7\u5148\u5217\u51FA\u4F60\u9700\u8981\u6211\u8865\u5145\u7684\u4FE1\u606F\uFF0C\u7B49\u6211\u56DE\u590D\u540E\u518D\u5199\u3002`);
  };
  const loadResumes = () => runAction(async () => {
    const res = await callRpc("resumeList", {});
    setResumesRes(res);
  });
  const saveResume = () => runAction(async () => {
    if (!editing) return;
    const name = editing.name.trim() || "\u672A\u547D\u540D\u7B80\u5386";
    if (!editing.html.trim()) {
      setError("\u7B80\u5386\u5185\u5BB9\u4E0D\u80FD\u4E3A\u7A7A");
      return;
    }
    const res = await callRpc("resumeSave", {
      id: editing.id,
      name,
      type: editing.type.trim() || "\u901A\u7528",
      scenario: editing.scenario.trim() || "\u901A\u7528",
      html: editing.html
    });
    setNotice(`\u5DF2\u4FDD\u5B58\uFF1A${name}`);
    setEditing(null);
    const list = await callRpc("resumeList", {});
    setResumesRes(list);
    void res;
  });
  const deleteResume = (r) => runAction(async () => {
    if (!window.confirm(`\u5220\u9664\u7B80\u5386\u300C${r.name}\u300D\uFF1F`)) return;
    await callRpc("resumeDelete", { id: r.id });
    setNotice(`\u5DF2\u5220\u9664\uFF1A${r.name}`);
    const list = await callRpc("resumeList", {});
    setResumesRes(list);
  });
  const editResume = (r) => runAction(async () => {
    const res = await callRpc("resumeGet", { id: r.id });
    if (typeof res?.html !== "string") {
      setError("\u8BFB\u53D6\u7B80\u5386\u5931\u8D25");
      return;
    }
    setEditing({ id: r.id, name: r.name ?? "", type: r.type ?? "\u901A\u7528", scenario: r.scenario ?? "\u901A\u7528", html: res.html });
  });
  const openResumePreview = (r) => {
    const seq = ++previewReqSeqRef.current;
    setResumePreview({ name: r.name, html: "" });
    void (async () => {
      try {
        const res = await callRpc("resumeGet", { id: r.id });
        if (seq !== previewReqSeqRef.current) return;
        if (typeof res?.html === "string") setResumePreview({ name: r.name, html: res.html });
        else {
          setResumePreview(null);
          setError("\u8BFB\u53D6\u7B80\u5386\u5931\u8D25");
        }
      } catch (err) {
        if (seq !== previewReqSeqRef.current) return;
        setResumePreview(null);
        setError(String(err?.message ?? err));
      }
    })();
  };
  const importResumeFile = (file) => runAction(async () => {
    const html = await file.text();
    if (!html.trim()) {
      setError("\u6587\u4EF6\u5185\u5BB9\u4E3A\u7A7A");
      return;
    }
    const guessed = file.name.replace(/\.(html?|txt)$/i, "") || "\u5BFC\u5165\u7684\u7B80\u5386";
    const res = await callRpc("resumeSave", { name: guessed, scenario: "\u5BFC\u5165", html });
    setNotice(`\u5DF2\u5BFC\u5165\uFF1A${guessed}`);
    const list = await callRpc("resumeList", {});
    setResumesRes(list);
    void res;
  });
  const exportResumePdf = (html) => {
    const safeHtml = sanitizeResumeHtml(html);
    if (!safeHtml.trim()) return;
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.setAttribute("sandbox", "allow-same-origin allow-modals");
    Object.assign(frame.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0" });
    document.body.appendChild(frame);
    const doc = frame.contentDocument;
    if (!doc) {
      frame.remove();
      return;
    }
    let printed = false;
    const cleanup = () => {
      try {
        frame.remove();
      } catch {
      }
    };
    const printFrame = () => {
      if (printed) return;
      printed = true;
      try {
        frame.contentWindow?.addEventListener("afterprint", cleanup, { once: true });
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
      }
      setTimeout(cleanup, 12e4);
    };
    frame.onload = () => setTimeout(printFrame, 200);
    doc.open();
    doc.write(safeHtml);
    doc.close();
    setTimeout(printFrame, 900);
  };
  const openResumeInTab = (html) => {
    const safeHtml = sanitizeResumeHtml(html);
    if (!safeHtml.trim()) return;
    try {
      const blob = new Blob([safeHtml], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 6e4);
    } catch {
      setError("\u65E0\u6CD5\u6253\u5F00\u65B0\u6807\u7B7E\u9875\uFF0C\u53EF\u5728\u9884\u89C8\u4E2D\u5BFC\u51FA PDF");
    }
  };
  React2.useEffect(() => {
    if (tab === "applications" && !appsRes) void handleLoadApps(appPlatform);
    if (tab === "cache" && !cacheRes) void loadCache();
    if (tab === "resumes" && !resumesRes) void loadResumes();
  }, [tab]);
  const jobs = React2.useMemo(() => {
    const seen = /* @__PURE__ */ new Set();
    return (searchRes?.jobs ?? []).filter((j) => {
      if (!j?.jobDetail || seen.has(j.jobDetail)) return false;
      seen.add(j.jobDetail);
      return true;
    });
  }, [searchRes]);
  const selectedJob = jobs.find((j) => j.jobDetail === selectedUrl) ?? jobs[0] ?? null;
  const activeDetail = selectedJob ? detailCache[selectedJob.jobDetail] : null;
  const browserConnected = Boolean(profileRes?.managedChromeRunning ?? searchRes?.browserConnected);
  const togglePlatform = (p) => {
    setSelectedPlatforms(
      (prev) => prev.includes(p) ? prev.length > 1 ? prev.filter((x) => x !== p) : prev : [...prev, p]
    );
  };
  const allCacheJobs = cacheRes?.jobs ?? [];
  const filteredCacheJobs = React2.useMemo(() => {
    const tokens = cacheQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return allCacheJobs.filter((j) => {
      if (cachePlatform !== "all" && j.source !== cachePlatform) return false;
      if (tokens.length === 0) return true;
      const haystack = `${j.title ?? ""} ${j.company ?? ""} ${j.salary ?? ""} ${j.address ?? ""} ${j.source ?? ""}`.toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [cacheRes, cacheQuery, cachePlatform]);
  const cacheTotalPages = Math.max(1, Math.ceil(filteredCacheJobs.length / CACHE_PAGE_SIZE));
  const cachePageSafe = Math.min(cachePage, cacheTotalPages);
  const pagedCacheJobs = filteredCacheJobs.slice((cachePageSafe - 1) * CACHE_PAGE_SIZE, cachePageSafe * CACHE_PAGE_SIZE);
  const pageUrls = pagedCacheJobs.map((j) => j.url);
  const allPageSelected = pageUrls.length > 0 && pageUrls.every((u) => selectedCacheUrls.includes(u));
  const somePageSelected = pageUrls.some((u) => selectedCacheUrls.includes(u));
  const selectedCacheJobs = selectedCacheUrls.map((u) => allCacheJobs.find((j) => j.url === u)).filter(Boolean);
  const selectedCacheJob = (selectedCacheUrl ? filteredCacheJobs.find((j) => j.url === selectedCacheUrl) : null) ?? pagedCacheJobs[0] ?? null;
  const selectedCacheJd = selectedCacheJob ? cacheJdByUrl[selectedCacheJob.url] : null;
  const hasCacheFilters = Boolean(cacheQuery.trim()) || cachePlatform !== "all";
  const allResumes = resumesRes?.resumes ?? [];
  const filteredResumes = React2.useMemo(() => {
    const tokens = resumeQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return allResumes;
    return allResumes.filter((r) => {
      const haystack = `${r.name ?? ""} ${r.type ?? ""} ${r.scenario ?? ""}`.toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [resumesRes, resumeQuery]);
  const hasResumeSearch = Boolean(resumeQuery.trim());
  const editingStats = editing ? quickResumeStats(editing.html) : null;
  React2.useEffect(() => {
    setCachePage(1);
    setSelectedCacheUrls([]);
  }, [cacheQuery, cachePlatform]);
  React2.useEffect(() => {
    if (cachePage > cacheTotalPages) setCachePage(cacheTotalPages);
  }, [cachePage, cacheTotalPages]);
  React2.useEffect(() => {
    const urls = new Set(allCacheJobs.map((j) => j.url));
    setSelectedCacheUrls((prev) => prev.filter((u) => urls.has(u)));
  }, [cacheRes]);
  React2.useEffect(() => {
    if (tab !== "cache") return;
    const job = selectedCacheJob;
    if (job?.hasJd && cacheJdByUrl[job.url] === void 0) readCachedJd(job.url);
  }, [tab, selectedCacheJob?.url, selectedCacheJob?.hasJd, cacheJdByUrl]);
  React2.useEffect(() => {
    if (cachePageSelectRef.current) {
      cachePageSelectRef.current.indeterminate = somePageSelected && !allPageSelected;
    }
  }, [somePageSelected, allPageSelected]);
  React2.useEffect(() => {
    if (!resumeMenu) return;
    const close = () => setResumeMenu(null);
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [resumeMenu]);
  React2.useEffect(() => {
    setResumeMenu(null);
  }, [tab, resumeQuery]);
  return /* @__PURE__ */ React2.createElement("div", { className: "dsh-jobs-root" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-topbar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-brand" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-brand-icon" }, /* @__PURE__ */ React2.createElement(JobsMark, { size: 20 })), /* @__PURE__ */ React2.createElement("span", null, "\u627E\u5DE5\u4F5C")), /* @__PURE__ */ React2.createElement("div", { className: "dj-spacer" }), /* @__PURE__ */ React2.createElement("button", { className: "dj-status-btn", onClick: () => {
    setShowBrowserModal(true);
    void refreshProfile();
  }, title: "\u67E5\u770B\u6D4F\u89C8\u5668\u8FDE\u63A5\u4E0E\u5404\u7AD9\u767B\u5F55\u72B6\u6001" }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot ${browserConnected ? "is-ok" : "is-warn"}` }), /* @__PURE__ */ React2.createElement("span", null, browserConnected ? "\u6D4F\u89C8\u5668\u5DF2\u8FDE\u63A5" : "\u672A\u8FDE\u6D4F\u89C8\u5668")), /* @__PURE__ */ React2.createElement("div", { className: "dj-seg", role: "tablist" }, TABS.map((t) => /* @__PURE__ */ React2.createElement(
    "button",
    {
      key: t.id,
      className: `dj-seg-btn ${tab === t.id ? "is-active" : ""}`,
      onClick: () => setTab(t.id)
    },
    t.label
  )))), error && /* @__PURE__ */ React2.createElement("div", { className: "dj-banner is-err" }, /* @__PURE__ */ React2.createElement("span", null, error), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setError(null) }, "\u5173\u95ED")), notice && /* @__PURE__ */ React2.createElement("div", { className: "dj-banner" }, /* @__PURE__ */ React2.createElement("span", null, notice), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setNotice(null) }, "\u5173\u95ED")), tab === "search" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-searchbar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-search-row" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group" }, /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input is-kw",
      value: keyword,
      onChange: (e) => setKeyword(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u8F93\u5165\u804C\u4F4D\u5173\u952E\u8BCD\uFF0C\u56DE\u8F66\u641C\u7D22\u2026"
    }
  ), /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input is-city",
      value: city,
      onChange: (e) => setCity(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u57CE\u5E02"
    }
  )), /* @__PURE__ */ React2.createElement("div", { className: "dj-platforms" }, PLATFORMS.map((p) => /* @__PURE__ */ React2.createElement(
    "button",
    {
      key: p.id,
      type: "button",
      className: `dj-chip ${selectedPlatforms.includes(p.id) ? "is-on" : ""}`,
      onClick: () => togglePlatform(p.id)
    },
    p.short
  ))), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-ghost", onClick: () => setShowFilters((v) => !v) }, showFilters ? "\u6536\u8D77\u7B5B\u9009" : "\u7B5B\u9009"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", disabled: loading || !keyword.trim(), onClick: () => void executeSearch() }, loading ? "\u641C\u7D22\u4E2D\u2026" : "\u641C\u7D22"), /* @__PURE__ */ React2.createElement(
    "button",
    {
      className: `dj-btn is-schedule has-icon ${watchSaveOpen ? "is-active" : ""}`,
      disabled: !keyword.trim(),
      title: "\u7528\u5F53\u524D\u5173\u952E\u8BCD\u3001\u57CE\u5E02\u548C\u5E73\u53F0\u521B\u5EFA\u5B9A\u65F6\u5DE1\u5C97",
      onClick: () => {
        if (watchSaveOpen) {
          setWatchSaveOpen(false);
          setWatchEditingId(null);
          return;
        }
        setWatchEditingId(null);
        setWatchSaveOpen(true);
      }
    },
    /* @__PURE__ */ React2.createElement(IconClock, null),
    " \u5DE1\u5C97"
  )), showFilters && /* @__PURE__ */ React2.createElement("div", { className: "dj-search-row" }, /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input-standalone",
      value: salary,
      onChange: (e) => setSalary(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u85AA\u8D44 \u5982 20-50K"
    }
  ), /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input-standalone",
      value: workYear,
      onChange: (e) => setWorkYear(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u7ECF\u9A8C \u5982 3-5\u5E74"
    }
  ), /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input-standalone",
      value: education,
      onChange: (e) => setEducation(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u5B66\u5386 \u5982 \u672C\u79D1"
    }
  ), /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input-standalone",
      value: industry,
      onChange: (e) => setIndustry(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u884C\u4E1A \u5982 \u4E92\u8054\u7F51/AI"
    }
  ), /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input-standalone",
      value: area,
      onChange: (e) => setArea(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "\u533A\u53BF \u5982 \u6D77\u6DC0,\u671D\u9633"
    }
  ), /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input-standalone",
      style: { maxWidth: 110 },
      value: maxScrolls,
      onChange: (e) => setMaxScrolls(e.target.value),
      onKeyDown: (e) => {
        if (e.key === "Enter" && keyword.trim() && !loading) void executeSearch();
      },
      placeholder: "BOSS\u6EDA\u52A8(3)"
    }
  ))), watchSaveOpen && /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-save" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-save-info" }, /* @__PURE__ */ React2.createElement("strong", null, watchEditingId ? "\u7F16\u8F91\u5DE1\u5C97\u4EFB\u52A1" : "\u521B\u5EFA\u5DE1\u5C97\u4EFB\u52A1"), /* @__PURE__ */ React2.createElement("span", null, keyword.trim() || "\u672A\u586B\u5173\u952E\u8BCD", " \xB7 ", city.trim() || "\u4E0D\u9650\u57CE\u5E02", " \xB7 ", selectedPlatforms.map(platformShort).join(" / ") || "\u672A\u9009\u5E73\u53F0"), /* @__PURE__ */ React2.createElement("small", null, "\u5230\u70B9\u81EA\u52A8\u641C\u7D22\uFF0C\u53EA\u6C47\u603B\u65B0\u589E\u804C\u4F4D\u3002\u652F\u6301\u6BCF\u5929\u6216\u6BCF\u5468\u3002")), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-save-actions" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-field" }, /* @__PURE__ */ React2.createElement("label", null, "\u5468\u671F"), /* @__PURE__ */ React2.createElement("div", { className: "dj-seg is-compact", role: "tablist" }, WATCH_CYCLES.map((f) => /* @__PURE__ */ React2.createElement(
    "button",
    {
      key: f.id,
      type: "button",
      className: `dj-seg-btn ${watchFrequency === f.id ? "is-active" : ""}`,
      onClick: () => setWatchFrequency(f.id)
    },
    f.label
  )))), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-field" }, /* @__PURE__ */ React2.createElement("label", { htmlFor: "dj-watch-time" }, "\u6267\u884C\u65F6\u95F4"), /* @__PURE__ */ React2.createElement(
    "input",
    {
      id: "dj-watch-time",
      className: "dj-input is-time",
      type: "time",
      value: watchTime,
      onChange: (e) => setWatchTime(e.target.value)
    }
  )), watchFrequency === "weekly" && /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-field is-weekdays" }, /* @__PURE__ */ React2.createElement("label", null, "\u661F\u671F"), /* @__PURE__ */ React2.createElement("div", { className: "dj-weekdays" }, WEEKDAYS.map((d) => /* @__PURE__ */ React2.createElement(
    "button",
    {
      key: d.id,
      type: "button",
      className: `dj-chip is-weekday ${watchWeekdays.includes(d.id) ? "is-on" : ""}`,
      onClick: () => setWatchWeekdays((cur) => {
        if (cur.includes(d.id)) return cur.length > 1 ? cur.filter((x) => x !== d.id) : cur;
        return [...cur, d.id].sort((a, b) => a - b);
      })
    },
    d.label
  )))), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-save-buttons" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary is-sm", disabled: loading || !keyword.trim(), onClick: () => void handleSaveWatch() }, watchEditingId ? "\u4FDD\u5B58\u4FEE\u6539" : "\u521B\u5EFA\u5DE1\u5C97\u4EFB\u52A1"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => {
    setWatchSaveOpen(false);
    setWatchEditingId(null);
  } }, "\u53D6\u6D88"))), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-save-foot" }, "\u6BCF\u5929\u6216\u6BCF\u5468\u6267\u884C\u4E00\u6B21")), searchRes && /* @__PURE__ */ React2.createElement("div", { className: "dj-coverage" }, /* @__PURE__ */ React2.createElement("span", { style: { fontWeight: 600 } }, searchRes.coverageSummary?.status === "full" ? "\u5B8C\u6574\u8986\u76D6" : searchRes.coverageSummary?.status === "partial" ? "\u90E8\u5206\u8986\u76D6" : "\u672A\u8986\u76D6", " \xB7 ", jobs.length, " \u6761"), (searchRes.sources ?? []).map((src) => {
    const info = sourceStatusInfo(src);
    return /* @__PURE__ */ React2.createElement("span", { key: src.source, className: "dj-cov-tag" }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot is-${info.tone}` }), /* @__PURE__ */ React2.createElement("span", null, platformShort(src.source), " ", info.text), info.actionKind === "login" && /* @__PURE__ */ React2.createElement("button", { className: "dj-cov-action", onClick: () => void handleLoginPlatform(src.source) }, "\u53BB\u767B\u5F55"), info.actionKind === "verify" && /* @__PURE__ */ React2.createElement("button", { className: "dj-cov-action", onClick: () => void handleOpenBrowser(src.source, src.openUrl) }, "\u53BB\u9A8C\u8BC1"), info.actionKind === "retry" && /* @__PURE__ */ React2.createElement("button", { className: "dj-cov-action", onClick: () => void executeSearch({ platforms: [src.source] }) }, "\u91CD\u8BD5"));
  })), jobs.length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement(JobsMark, { size: 44 }), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, searchRes ? "\u672C\u6B21\u672A\u627E\u5230\u5339\u914D\u804C\u4F4D" : "\u5168\u7F51\u5B9E\u65F6\u641C\u5C97"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, searchRes ? "\u6362\u4E2A\u5173\u952E\u8BCD\u91CD\u8BD5\uFF0C\u6216\u70B9\u4E0A\u65B9\u5E73\u53F0\u6807\u7B7E\u7684\u300C\u91CD\u8BD5 / \u53BB\u767B\u5F55\u300D\u8865\u9F50\u6765\u6E90\u3002" : "\u4E00\u6B21\u641C\u7D22 BOSS \u76F4\u8058\u3001\u730E\u8058\u300151job\u3001\u667A\u8054\u56DB\u7AD9\u7684\u5B9E\u65F6\u804C\u4F4D\u3002"), !searchRes && /* @__PURE__ */ React2.createElement("div", { className: "dj-quick-chips" }, QUICK_SEARCHES.map((q) => /* @__PURE__ */ React2.createElement("button", { key: q.keyword, className: "dj-chip", onClick: () => void executeSearch(q) }, q.city, " \xB7 ", q.keyword)))) : /* @__PURE__ */ React2.createElement("div", { className: "dj-split" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-list-pane" }, jobs.map((job) => {
    const isSel = selectedJob?.jobDetail === job.jobDetail;
    return /* @__PURE__ */ React2.createElement(
      "div",
      {
        key: job.jobDetail,
        className: `dj-job-row ${isSel ? "is-selected" : ""}`,
        onClick: () => setSelectedUrl(job.jobDetail)
      },
      /* @__PURE__ */ React2.createElement("div", { className: "dj-job-head" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-job-title" }, job.title), job.salary && /* @__PURE__ */ React2.createElement("span", { className: "dj-job-salary" }, job.salary)),
      /* @__PURE__ */ React2.createElement("div", { className: "dj-job-sub" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(job.source)), job.company && /* @__PURE__ */ React2.createElement("span", null, job.company), job.address && /* @__PURE__ */ React2.createElement("span", null, "\xB7 ", job.address))
    );
  })), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-pane" }, selectedJob && /* @__PURE__ */ React2.createElement(PanelBoundary, { key: selectedJob.jobDetail }, /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-head" }, /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("h2", { className: "dj-detail-title" }, selectedJob.title), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-meta" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(selectedJob.source)), selectedJob.salary && /* @__PURE__ */ React2.createElement("span", { className: "dj-job-salary" }, selectedJob.salary), selectedJob.company && /* @__PURE__ */ React2.createElement("span", null, selectedJob.company), selectedJob.address && /* @__PURE__ */ React2.createElement("span", null, selectedJob.address))), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", disabled: detailLoading, onClick: () => void handleReadDetail(selectedJob.jobDetail) }, detailLoading ? "\u8BFB\u53D6\u4E2D\u2026" : activeDetail ? "\u5237\u65B0 JD" : "\u8BFB\u53D6\u5B8C\u6574 JD"), openSession && /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", onClick: () => openJobSession(selectedJob, activeDetail?.detail?.jobDescription) }, "\u52A0\u5165\u4F1A\u8BDD"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", disabled: loading, onClick: () => void handlePrepareApply(selectedJob) }, "\u52A0\u5165\u5F85\u6295"), /* @__PURE__ */ React2.createElement("a", { className: "dj-btn", href: selectedJob.jobDetail, target: "_blank", rel: "noreferrer" }, "\u539F\u7AD9\u6253\u5F00 \u2197"))), (() => {
    if (!activeDetail) {
      return /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 64 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u70B9\u51FB\u300C\u8BFB\u53D6\u5B8C\u6574 JD\u300D\u67E5\u770B\u804C\u4F4D\u8981\u6C42\u3002"));
    }
    const d = activeDetail.detail ?? {};
    const jd = typeof d.jobDescription === "string" && d.jobDescription.trim() ? d.jobDescription : typeof activeDetail.jobDescription === "string" ? activeDetail.jobDescription : null;
    if (jd) {
      return /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-body" }, jd), typeof d.companyDescription === "string" && d.companyDescription.trim() && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-sec" }, "\u516C\u53F8\u4ECB\u7ECD"), /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-body" }, d.companyDescription)), d.observedAt && /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-foot" }, "JD \u8BFB\u53D6\u65F6\u95F4\uFF1A", fmtDateTime(d.observedAt)));
    }
    const st = String(activeDetail.status ?? "");
    if (st === "login_required") {
      return /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 48 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u8BE5\u7AD9\u9700\u8981\u767B\u5F55"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u767B\u5F55\u540E\u5373\u53EF\u8BFB\u53D6\u5B8C\u6574 JD\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", onClick: () => void handleLoginPlatform(selectedJob.source) }, "\u53BB\u767B\u5F55"));
    }
    if (st === "access_restricted") {
      return /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 48 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u539F\u7AD9\u8981\u6C42\u5B89\u5168\u9A8C\u8BC1"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u6253\u5F00\u539F\u7AD9\u9875\u9762\u5B8C\u6210\u9A8C\u8BC1\u540E\u518D\u56DE\u6765\u91CD\u8BD5\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", onClick: () => void handleOpenBrowser(selectedJob.source, selectedJob.jobDetail) }, "\u53BB\u9A8C\u8BC1"));
    }
    if (st === "browser_required") {
      return /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 48 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u672A\u8FDE\u63A5\u6D4F\u89C8\u5668"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u8FDE\u63A5\u6D4F\u89C8\u5668\u540E\u5373\u53EF\u8BFB\u53D6\u5B8C\u6574 JD\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", onClick: () => void handleOpenBrowser() }, "\u6253\u5F00\u6D4F\u89C8\u5668"));
    }
    return /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 48 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u8BFB\u53D6\u5931\u8D25"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, typeof activeDetail.error === "string" ? activeDetail.error : typeof activeDetail.message === "string" ? activeDetail.message : "\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", onClick: () => void handleReadDetail(selectedJob.jobDetail) }, "\u91CD\u8BD5"));
  })())))), tab === "watch" && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-heading" }, "\u5DE1\u5C97\u4EFB\u52A1 ", /* @__PURE__ */ React2.createElement("span", { className: "dj-section-meta" }, "\u5171 ", watchConditionsRes?.total ?? 0, " \u6761")), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-sub" }, "\u5230\u70B9\u81EA\u52A8\u641C\u7D22\uFF0C\u53EA\u628A\u65B0\u589E\u804C\u4F4D\u6C47\u603B\u5230\u4F1A\u8BDD\u91CC\u3002\u652F\u6301\u6BCF\u5929\u6216\u6BCF\u5468\u3002")), /* @__PURE__ */ React2.createElement("div", { className: "dj-row-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm has-icon", disabled: loading, onClick: () => void refreshWatchConditions() }, /* @__PURE__ */ React2.createElement(IconRefresh, null), " \u5237\u65B0"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-primary has-icon", disabled: loading, onClick: handleNewWatch }, /* @__PURE__ */ React2.createElement(IconPlus, null), " \u65B0\u5EFA\u5DE1\u5C97"))), watchConditionsRes?.scheduleReady === false && /* @__PURE__ */ React2.createElement("div", { className: "dj-banner is-err" }, /* @__PURE__ */ React2.createElement("span", null, "\u5B9A\u65F6\u4EFB\u52A1\u670D\u52A1\u6682\u65F6\u4E0D\u53EF\u7528\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5\u3002")), (watchConditionsRes?.conditions ?? []).length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u8FD8\u6CA1\u6709\u5DE1\u5C97\u4EFB\u52A1"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u5148\u70B9\u300C\u65B0\u5EFA\u5DE1\u5C97\u300D\uFF0C\u586B\u597D\u5173\u952E\u8BCD\u3001\u57CE\u5E02\u548C\u5E73\u53F0\u3002\u4E4B\u540E\u5230\u70B9\u81EA\u52A8\u641C\u7D22\uFF0C\u53EA\u6C47\u603B\u65B0\u589E\u804C\u4F4D\u3002"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", style: { marginTop: 14 }, onClick: handleNewWatch }, "\u53BB\u521B\u5EFA\u5DE1\u5C97\u4EFB\u52A1")) : /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-list" }, (watchConditionsRes.conditions ?? []).map((c) => /* @__PURE__ */ React2.createElement("div", { key: c.id, className: `dj-watch-card ${c.enabled ? "" : "is-off"}` }, /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-main" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-title" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-watch-kw" }, c.keyword), /* @__PURE__ */ React2.createElement("span", { className: "dj-watch-city" }, c.city || "\u4E0D\u9650\u57CE\u5E02"), /* @__PURE__ */ React2.createElement("span", { className: "dj-watch-freq" }, watchFrequencyLabel(c)), c.scheduleStatus === "missing" && /* @__PURE__ */ React2.createElement("span", { className: "dj-watch-badge is-warn" }, "\u4EFB\u52A1\u5931\u6548"), c.enabled && /* @__PURE__ */ React2.createElement("span", { className: "dj-watch-badge is-dsh" }, "\u81EA\u52A8"), !c.enabled && c.scheduleStatus !== "missing" && /* @__PURE__ */ React2.createElement("span", { className: "dj-watch-badge" }, "\u5DF2\u6682\u505C")), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-meta" }, /* @__PURE__ */ React2.createElement("span", null, c.platforms?.map(platformShort).join(" / ") || "\u5168\u5E73\u53F0"), /* @__PURE__ */ React2.createElement("span", null, watchStatusText(c)), /* @__PURE__ */ React2.createElement("span", null, "\u4E0B\u6B21 ", c.enabled && c.nextRunAt ? fmtWhen(c.nextRunAt) : "\u2014"), c.timeZone && /* @__PURE__ */ React2.createElement("span", null, c.timeZone)), c.lastError && /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-error" }, "\u4E0A\u6B21\u5931\u8D25\uFF1A", c.lastError)), /* @__PURE__ */ React2.createElement("div", { className: "dj-watch-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-primary", disabled: loading, title: "\u73B0\u5728\u641C\u7D22\u4E00\u6B21", onClick: () => void handleRunWatch(c.id) }, loading ? "\u89E6\u53D1\u4E2D\u2026" : "\u7ACB\u5373\u5DE1\u5C97"), /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u7F16\u8F91\u6761\u4EF6\u548C\u65F6\u95F4", "aria-label": "\u7F16\u8F91\u6761\u4EF6\u548C\u65F6\u95F4", onClick: () => handleEditWatch(c) }, /* @__PURE__ */ React2.createElement(IconEdit, null)), /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: c.enabled ? "\u6682\u505C\u81EA\u52A8\u5DE1\u5C97" : "\u5F00\u542F\u81EA\u52A8\u5DE1\u5C97", "aria-label": c.enabled ? "\u6682\u505C\u81EA\u52A8\u5DE1\u5C97" : "\u5F00\u542F\u81EA\u52A8\u5DE1\u5C97", onClick: () => void handleToggleWatch(c.id, !c.enabled) }, c.enabled ? /* @__PURE__ */ React2.createElement(IconPause, null) : /* @__PURE__ */ React2.createElement(IconPlay, null)), watchDeleteId === c.id ? /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-danger", onClick: () => handleDeleteWatch(c.id) }, "\u786E\u8BA4\u5220\u9664") : /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn is-danger", title: "\u5220\u9664\u5DE1\u5C97\u4EFB\u52A1", "aria-label": "\u5220\u9664\u5DE1\u5C97\u4EFB\u52A1", onClick: () => handleDeleteWatch(c.id) }, /* @__PURE__ */ React2.createElement(IconTrash, null))))))), tab === "applications" && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-platforms" }, /* @__PURE__ */ React2.createElement("button", { className: `dj-chip ${appPlatform === "all" ? "is-on" : ""}`, onClick: () => void handleLoadApps("all") }, "\u5168\u90E8"), PLATFORMS.map((p) => /* @__PURE__ */ React2.createElement("button", { key: p.id, className: `dj-chip ${appPlatform === p.id ? "is-on" : ""}`, onClick: () => void handleLoadApps(p.id) }, p.label))), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => void handleLoadApps(appPlatform) }, "\u5237\u65B0")), appsRes === null ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, loading ? "\u6B63\u5728\u8BFB\u53D6\u6295\u9012\u8BB0\u5F55\u2026" : "\u52A0\u8F7D\u6295\u9012\u8BB0\u5F55\u2026")) : (appsRes?.applications ?? []).length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u6682\u65E0\u6295\u9012\u8BB0\u5F55"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u5728\u300C\u627E\u5DE5\u4F5C\u300D\u9009\u4E2D\u804C\u4F4D\u540E\u70B9\u300C\u52A0\u5165\u5F85\u6295\u300D\uFF0C\u5373\u53EF\u5728\u6B64\u7EDF\u4E00\u8FFD\u8E2A\u3002")) : /* @__PURE__ */ React2.createElement("table", { className: "dj-table" }, /* @__PURE__ */ React2.createElement("thead", null, /* @__PURE__ */ React2.createElement("tr", null, /* @__PURE__ */ React2.createElement("th", null, "\u804C\u4F4D"), /* @__PURE__ */ React2.createElement("th", null, "\u516C\u53F8"), /* @__PURE__ */ React2.createElement("th", null, "\u5E73\u53F0"), /* @__PURE__ */ React2.createElement("th", null, "\u72B6\u6001"), /* @__PURE__ */ React2.createElement("th", null, "\u66F4\u65B0\u65F6\u95F4"), /* @__PURE__ */ React2.createElement("th", { style: { textAlign: "right" } }, "\u539F\u7AD9"))), /* @__PURE__ */ React2.createElement("tbody", null, (appsRes.applications ?? []).map((app) => /* @__PURE__ */ React2.createElement("tr", { key: `${app.platform ?? appPlatform}:${app.url}` }, /* @__PURE__ */ React2.createElement("td", { style: { fontWeight: 600 } }, app.title || app.url), /* @__PURE__ */ React2.createElement("td", null, app.company || "\u2014"), /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(app.platform ?? app.source ?? ""))), /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, app.status)), /* @__PURE__ */ React2.createElement("td", { style: { color: "var(--dsw-alias-label-secondary)" } }, fmtDateTime(app.observedAt ?? app.updatedAt)), /* @__PURE__ */ React2.createElement("td", { style: { textAlign: "right" } }, /* @__PURE__ */ React2.createElement("a", { className: "dj-btn is-sm", href: app.url, target: "_blank", rel: "noreferrer" }, "\u6253\u5F00 \u2197"))))))), tab === "cache" && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane dj-cache-tab" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-cache-tools" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group", style: { flex: "1 1 220px", maxWidth: 320 } }, /* @__PURE__ */ React2.createElement("input", { className: "dj-input is-kw", value: cacheQuery, onChange: (e) => setCacheQuery(e.target.value), placeholder: "\u641C\u7D22\u804C\u4F4D / \u516C\u53F8 / \u5730\u5740 / \u6765\u6E90\u2026" })), /* @__PURE__ */ React2.createElement("div", { className: "dj-platforms" }, /* @__PURE__ */ React2.createElement("button", { className: `dj-chip ${cachePlatform === "all" ? "is-on" : ""}`, onClick: () => setCachePlatform("all") }, "\u5168\u90E8"), PLATFORMS.map((p) => /* @__PURE__ */ React2.createElement("button", { key: p.id, className: `dj-chip ${cachePlatform === p.id ? "is-on" : ""}`, onClick: () => setCachePlatform(p.id) }, p.short)))), /* @__PURE__ */ React2.createElement("div", { className: "dj-row-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u5237\u65B0\u5217\u8868", "aria-label": "\u5237\u65B0\u5217\u8868", disabled: loading, onClick: () => void loadCache() }, /* @__PURE__ */ React2.createElement(IconRefresh, null)), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", disabled: loading || !cacheRes?.total, onClick: () => void clearCache() }, "\u6E05\u7A7A"))), selectedCacheUrls.length > 0 && /* @__PURE__ */ React2.createElement("div", { className: "dj-batch-bar" }, /* @__PURE__ */ React2.createElement("span", null, "\u5DF2\u9009 ", /* @__PURE__ */ React2.createElement("strong", null, selectedCacheUrls.length), " \u6761"), /* @__PURE__ */ React2.createElement("span", { className: "dj-batch-hint" }, "\u6700\u591A ", MAX_COMPARE_JOBS, " \u6761"), /* @__PURE__ */ React2.createElement("div", { className: "dj-spacer" }), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setSelectedCacheUrls([]) }, "\u6E05\u7A7A\u9009\u62E9"), /* @__PURE__ */ React2.createElement(
    "button",
    {
      className: "dj-btn is-sm is-primary has-icon",
      disabled: selectedCacheUrls.length < 2 || loading,
      onClick: sendSelectedCacheJobsToSession
    },
    /* @__PURE__ */ React2.createElement(IconChat, null),
    " \u53D1\u7ED9\u4F1A\u8BDD\u5BF9\u6BD4"
  )), filteredCacheJobs.length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, hasCacheFilters ? "\u6CA1\u6709\u5339\u914D\u7684\u804C\u4F4D" : "\u8FD8\u6CA1\u6709\u4FDD\u5B58\u7684\u804C\u4F4D"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, hasCacheFilters ? "\u6362\u4E2A\u5173\u952E\u8BCD\u6216\u5E73\u53F0\u8BD5\u8BD5\u3002" : "\u641C\u7D22\u6216\u5DE1\u5C97\u65F6\u770B\u5230\u7684\u804C\u4F4D\u4F1A\u4FDD\u5B58\u5728\u8FD9\u91CC\uFF0C\u65B9\u4FBF\u968F\u65F6\u56DE\u770B\u3002")) : /* @__PURE__ */ React2.createElement("div", { className: "dj-split dj-cache-split" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-list-pane dj-cache-list" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-cache-list-scroll" }, pagedCacheJobs.map((job) => {
    const isSel = selectedCacheJob?.url === job.url;
    return /* @__PURE__ */ React2.createElement(
      "div",
      {
        key: job.url,
        className: `dj-job-row dj-cache-row ${isSel ? "is-selected" : ""}`,
        onClick: () => selectCachedJob(job)
      },
      /* @__PURE__ */ React2.createElement(
        "input",
        {
          className: "dj-cache-check",
          type: "checkbox",
          checked: selectedCacheUrls.includes(job.url),
          onClick: (e) => e.stopPropagation(),
          onChange: () => toggleCacheSelect(job.url),
          "aria-label": `\u9009\u62E9 ${job.title || "\u804C\u4F4D"}`
        }
      ),
      /* @__PURE__ */ React2.createElement("div", { className: "dj-cache-row-main" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-job-head" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-job-title", title: job.title || "\u672A\u547D\u540D\u804C\u4F4D" }, job.title || "\u672A\u547D\u540D\u804C\u4F4D"), job.salary && /* @__PURE__ */ React2.createElement("span", { className: "dj-job-salary" }, job.salary)), /* @__PURE__ */ React2.createElement("div", { className: "dj-job-sub" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(job.source ?? "")), job.company && /* @__PURE__ */ React2.createElement("span", null, job.company), job.address && /* @__PURE__ */ React2.createElement("span", null, "\xB7 ", job.address)), /* @__PURE__ */ React2.createElement("div", { className: "dj-cache-row-meta" }, /* @__PURE__ */ React2.createElement("span", null, fmtCacheTime(job.updatedAt)), job.hasJd && /* @__PURE__ */ React2.createElement("span", { className: "dj-cache-jd-tag" }, "\u5DF2\u5B58 JD")))
    );
  })), /* @__PURE__ */ React2.createElement("div", { className: "dj-cache-pager" }, /* @__PURE__ */ React2.createElement("label", { className: "dj-cache-page-all" }, /* @__PURE__ */ React2.createElement(
    "input",
    {
      ref: cachePageSelectRef,
      type: "checkbox",
      checked: allPageSelected,
      onChange: toggleCachePageSelect,
      "aria-label": "\u9009\u62E9\u672C\u9875\u804C\u4F4D"
    }
  ), /* @__PURE__ */ React2.createElement("span", null, "\u672C\u9875")), /* @__PURE__ */ React2.createElement("span", { className: "dj-cache-page-count" }, "\u5171 ", /* @__PURE__ */ React2.createElement("strong", null, filteredCacheJobs.length), " \u6761 \xB7 \u7B2C ", cachePageSafe, " / ", cacheTotalPages, " \u9875"), /* @__PURE__ */ React2.createElement("div", { className: "dj-spacer" }), /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u4E0A\u4E00\u9875", "aria-label": "\u4E0A\u4E00\u9875", disabled: cachePageSafe <= 1, onClick: () => setCachePage(cachePageSafe - 1) }, /* @__PURE__ */ React2.createElement(IconChevronLeft, null)), /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u4E0B\u4E00\u9875", "aria-label": "\u4E0B\u4E00\u9875", disabled: cachePageSafe >= cacheTotalPages, onClick: () => setCachePage(cachePageSafe + 1) }, /* @__PURE__ */ React2.createElement(IconChevronRight, null)))), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-pane" }, selectedCacheJob && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-head" }, /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("h2", { className: "dj-detail-title" }, selectedCacheJob.title || "\u672A\u547D\u540D\u804C\u4F4D"), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-meta" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(selectedCacheJob.source ?? "")), selectedCacheJob.salary && /* @__PURE__ */ React2.createElement("span", { className: "dj-job-salary" }, selectedCacheJob.salary), selectedCacheJob.company && /* @__PURE__ */ React2.createElement("span", null, selectedCacheJob.company), selectedCacheJob.address && /* @__PURE__ */ React2.createElement("span", null, selectedCacheJob.address))), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-actions" }, /* @__PURE__ */ React2.createElement(
    "button",
    {
      className: `dj-btn ${selectedCacheJd ? "" : "is-primary"}`,
      disabled: loading,
      onClick: () => void fetchCachedJd(selectedCacheJob)
    },
    loading ? "\u8BFB\u53D6\u4E2D\u2026" : selectedCacheJd ? "\u5237\u65B0 JD" : "\u8BFB\u53D6 JD"
  ), openSession && /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", onClick: () => openJobSession(selectedCacheJob, selectedCacheJd) }, "\u52A0\u5165\u4F1A\u8BDD"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", disabled: loading, onClick: () => void handlePrepareApply({ ...selectedCacheJob, jobDetail: selectedCacheJob.url }) }, "\u52A0\u5165\u5F85\u6295"), /* @__PURE__ */ React2.createElement("a", { className: "dj-btn", href: selectedCacheJob.url, target: "_blank", rel: "noreferrer" }, "\u539F\u7AD9\u6253\u5F00 \u2197"), /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn is-danger", title: "\u5220\u9664\u8FD9\u6761\u8BB0\u5F55", "aria-label": "\u5220\u9664\u8FD9\u6761\u8BB0\u5F55", onClick: () => void removeCachedJob(selectedCacheJob.url) }, /* @__PURE__ */ React2.createElement(IconTrash, null)))), typeof selectedCacheJd === "string" ? /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-body" }, selectedCacheJd), /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-foot" }, "\u4FDD\u5B58\u65F6\u95F4\uFF1A", fmtDateTime(selectedCacheJob.jdUpdatedAt ?? selectedCacheJob.updatedAt))) : selectedCacheJob.hasJd && cacheJdByUrl[selectedCacheJob.url] === void 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 56 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u6B63\u5728\u8BFB\u53D6 JD\u2026")) : /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 56 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u8FD8\u6CA1\u6709\u4FDD\u5B58 JD"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u70B9\u53F3\u4E0A\u89D2\u300C\u8BFB\u53D6 JD\u300D\uFF0C\u5230\u539F\u7AD9\u8BFB\u4E00\u6B21\u5C31\u4F1A\u4FDD\u5B58\u5728\u8FD9\u91CC\u3002")))))), resumeMenu && /* @__PURE__ */ React2.createElement(
    "div",
    {
      className: "dj-menu is-floating",
      style: { left: resumeMenu.x, top: resumeMenu.y },
      role: "menu",
      onClick: (e) => e.stopPropagation()
    },
    /* @__PURE__ */ React2.createElement(
      "button",
      {
        className: "dj-menu-item is-danger",
        role: "menuitem",
        onClick: () => {
          const row = allResumes.find((r) => r.id === resumeMenu.id);
          setResumeMenu(null);
          if (row) void deleteResume(row);
        }
      },
      /* @__PURE__ */ React2.createElement(IconTrash, null),
      " \u5220\u9664\u7B80\u5386"
    )
  ), tab === "resumes" && !editing && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group dj-resume-search" }, /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input is-kw",
      value: resumeQuery,
      onChange: (e) => setResumeQuery(e.target.value),
      placeholder: "\u641C\u7D22\u7B80\u5386\u540D\u79F0 / \u7C7B\u578B / \u573A\u666F\u2026",
      "aria-label": "\u641C\u7D22\u7B80\u5386"
    }
  )), /* @__PURE__ */ React2.createElement("div", { className: "dj-section-meta" }, /* @__PURE__ */ React2.createElement("span", null, hasResumeSearch ? `\u7B5B\u9009 ${filteredResumes.length} / ${allResumes.length} \u4EFD` : `\u5171 ${allResumes.length} \u4EFD`), /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u5237\u65B0\u5217\u8868", "aria-label": "\u5237\u65B0\u5217\u8868", disabled: loading, onClick: () => void loadResumes() }, /* @__PURE__ */ React2.createElement(IconRefresh, null)))), /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-actions" }, /* @__PURE__ */ React2.createElement(
    "button",
    {
      className: "dj-btn is-primary",
      onClick: () => setEditing({ name: "\u6280\u672F\u5C97\u7B80\u5386", type: "\u6280\u672F\u5C97", scenario: "\u793E\u62DB / \u6280\u672F\u5C97", html: RESUME_TEMPLATE })
    },
    /* @__PURE__ */ React2.createElement(IconPlus, null),
    " \u6A21\u677F\u65B0\u5EFA"
  ), openSession && /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", onClick: () => createResumeInSession() }, /* @__PURE__ */ React2.createElement(IconChat, null), " \u4F1A\u8BDD\u751F\u6210"), /* @__PURE__ */ React2.createElement("label", { className: "dj-btn" }, /* @__PURE__ */ React2.createElement(IconFile, null), " \u5BFC\u5165 HTML", /* @__PURE__ */ React2.createElement(
    "input",
    {
      type: "file",
      accept: ".html,.htm,text/html",
      style: { display: "none" },
      onChange: (e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) void importResumeFile(f);
      }
    }
  ))), resumesRes === null ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u52A0\u8F7D\u7B80\u5386\u5217\u8868\u2026")) : allResumes.length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u8FD8\u6CA1\u6709\u7B80\u5386"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u70B9\u4E0A\u65B9\u300C\u6A21\u677F\u65B0\u5EFA\u300D\u300C\u4F1A\u8BDD\u751F\u6210\u300D\u6216\u300C\u5BFC\u5165 HTML\u300D\uFF0C\u5148\u5EFA\u4E00\u4EFD ATS \u53CB\u597D\u7684\u5E95\u7A3F\u3002")) : filteredResumes.length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u6CA1\u6709\u5339\u914D\u7684\u7B80\u5386"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u6362\u4E2A\u540D\u79F0\u3001\u7C7B\u578B\u6216\u573A\u666F\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002")) : /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("table", { className: "dj-table dj-resume-table" }, /* @__PURE__ */ React2.createElement("colgroup", null, /* @__PURE__ */ React2.createElement("col", null), /* @__PURE__ */ React2.createElement("col", { style: { width: 74 } }), /* @__PURE__ */ React2.createElement("col", { style: { width: 58 } }), /* @__PURE__ */ React2.createElement("col", { style: { width: 62 } }), /* @__PURE__ */ React2.createElement("col", { style: { width: 78 } }), /* @__PURE__ */ React2.createElement("col", { style: { width: 108 } })), /* @__PURE__ */ React2.createElement("thead", null, /* @__PURE__ */ React2.createElement("tr", null, /* @__PURE__ */ React2.createElement("th", null, "\u540D\u79F0 / \u573A\u666F"), /* @__PURE__ */ React2.createElement("th", null, "\u7C7B\u578B"), /* @__PURE__ */ React2.createElement("th", null, "\u5B57\u6570"), /* @__PURE__ */ React2.createElement("th", null, "ATS"), /* @__PURE__ */ React2.createElement("th", null, "\u66F4\u65B0\u65F6\u95F4"), /* @__PURE__ */ React2.createElement("th", { style: { textAlign: "right" } }, "\u64CD\u4F5C"))), /* @__PURE__ */ React2.createElement("tbody", null, filteredResumes.map((r) => /* @__PURE__ */ React2.createElement("tr", { key: r.id, className: "dj-resume-row", onClick: () => openResumePreview(r) }, /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-name", title: r.name }, r.name), /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-scenario", title: r.scenario }, r.scenario)), /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement("span", { className: "dj-type-badge" }, r.type ?? "\u901A\u7528")), /* @__PURE__ */ React2.createElement("td", { className: "dj-resume-num" }, Number(r.textChars ?? 0).toLocaleString()), /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement(
    "span",
    {
      className: `dj-ats-badge ${atsTone(r.atsScore)}`,
      title: (r.atsIssues ?? []).join("\n") || "\u7ED3\u6784\u5B8C\u6574\uFF0C\u672A\u53D1\u73B0\u660E\u663E ATS \u98CE\u9669"
    },
    Number.isFinite(r.atsScore) ? r.atsScore : "\u2014"
  )), /* @__PURE__ */ React2.createElement("td", { className: "dj-cache-time" }, fmtCacheTime(r.updatedAt)), /* @__PURE__ */ React2.createElement("td", { className: "dj-actions-cell", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React2.createElement("div", { className: "dj-row-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u7F16\u8F91", "aria-label": "\u7F16\u8F91", onClick: () => void editResume(r) }, /* @__PURE__ */ React2.createElement(IconEdit, null)), openSession && /* @__PURE__ */ React2.createElement("button", { className: "dj-icon-btn", title: "\u5728\u4F1A\u8BDD\u4E2D\u4F18\u5316", "aria-label": "\u5728\u4F1A\u8BDD\u4E2D\u4F18\u5316", onClick: () => openResumeInSession(r) }, /* @__PURE__ */ React2.createElement(IconChat, null)), /* @__PURE__ */ React2.createElement(
    "button",
    {
      className: `dj-icon-btn ${resumeMenu?.id === r.id ? "is-active" : ""}`,
      title: "\u66F4\u591A\u64CD\u4F5C",
      "aria-label": "\u66F4\u591A\u64CD\u4F5C",
      onClick: (e) => openResumeMenu(e, r.id)
    },
    /* @__PURE__ */ React2.createElement(IconMore, null)
  ))))))))), tab === "resumes" && editing && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-edit-head" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-create-title" }, editing.id ? "\u7F16\u8F91\u7B80\u5386" : "\u65B0\u5EFA\u7B80\u5386"), /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-create-desc" }, "\u540D\u79F0\u3001\u7C7B\u578B\u3001\u573A\u666F\u548C HTML \u90FD\u4F1A\u4FDD\u5B58\uFF1B\u6A21\u677F\u5DF2\u6309 ATS \u5355\u680F\u7ED3\u6784\u91CD\u505A\u3002")), /* @__PURE__ */ React2.createElement("div", { className: "dj-row-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", onClick: () => setEditing(null) }, "\u53D6\u6D88"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", disabled: loading, onClick: () => void saveResume() }, "\u4FDD\u5B58"))), /* @__PURE__ */ React2.createElement("div", { className: "dj-resume-fields" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group" }, /* @__PURE__ */ React2.createElement("input", { className: "dj-input is-kw", value: editing.name, onChange: (e) => setEditing({ ...editing, name: e.target.value }), placeholder: "\u7B80\u5386\u540D\u79F0\uFF0C\u5982\u300C\u6280\u672F\u5C97\u4E3B\u529B\u7248\u300D" })), /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group" }, /* @__PURE__ */ React2.createElement(
    "input",
    {
      className: "dj-input is-kw",
      list: "dj-resume-type-options",
      value: editing.type,
      onChange: (e) => setEditing({ ...editing, type: e.target.value }),
      placeholder: "\u7C7B\u578B\uFF0C\u5982\u300C\u6280\u672F\u5C97\u300D"
    }
  ), /* @__PURE__ */ React2.createElement("datalist", { id: "dj-resume-type-options" }, RESUME_TYPES.map((t) => /* @__PURE__ */ React2.createElement("option", { key: t, value: t })))), /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group" }, /* @__PURE__ */ React2.createElement("input", { className: "dj-input is-kw", value: editing.scenario, onChange: (e) => setEditing({ ...editing, scenario: e.target.value }), placeholder: "\u9002\u7528\u573A\u666F\uFF0C\u5982\u300C\u5916\u4F01 / \u7BA1\u7406\u5C97\u300D" }))), editingStats && /* @__PURE__ */ React2.createElement("div", { className: `dj-resume-quality ${editingStats.chars < 900 || editingStats.placeholders > 0 ? "is-warn" : ""}` }, /* @__PURE__ */ React2.createElement("span", null, "\u6B63\u6587 ", /* @__PURE__ */ React2.createElement("strong", null, editingStats.chars.toLocaleString()), " \u5B57"), /* @__PURE__ */ React2.createElement("span", null, "\u5360\u4F4D\u7B26 ", /* @__PURE__ */ React2.createElement("strong", null, editingStats.placeholders), " \u5904"), /* @__PURE__ */ React2.createElement("span", null, editingStats.chars < 900 ? "\u504F\u77ED\uFF0C\u5EFA\u8BAE 900\u20131600 \u5B57" : editingStats.chars > 3e3 ? "\u504F\u957F\uFF0C\u5EFA\u8BAE\u538B\u5230 2 \u9875\u5185" : "\u957F\u5EA6\u5408\u9002")), /* @__PURE__ */ React2.createElement("div", { className: "dj-editor" }, /* @__PURE__ */ React2.createElement(
    "textarea",
    {
      className: "dj-textarea",
      value: editing.html,
      onChange: (e) => setEditing({ ...editing, html: e.target.value }),
      spellCheck: false,
      placeholder: "\u7B80\u5386 HTML \u6E90\u7801\u3002\u53EF\u4ECE\u6A21\u677F\u6539\uFF0C\u4E5F\u652F\u6301\u7C98\u8D34\u4EFB\u610F HTML \u7B80\u5386\u3002"
    }
  ), /* @__PURE__ */ React2.createElement("div", { className: "dj-editor-hint" }, "\u6A21\u677F\u6309 ATS \u53CB\u597D\u7ED3\u6784\u7F16\u5199\uFF1A\u5355\u680F\u3001\u6807\u51C6\u6807\u9898\u3001\u7EAF\u6587\u672C\u8054\u7CFB\u65B9\u5F0F\u3001\u65E0\u8868\u683C/\u56FE\u6807\u3002\u6A21\u677F\u4E2D\u7684\u516C\u53F8\u540D\u4E0E\u6570\u5B57\u4E3A\u5199\u6CD5\u793A\u4F8B\uFF0C\u6295\u9012\u524D\u8BF7\u66FF\u6362\u4E3A\u771F\u5B9E\u7ECF\u5386\uFF1B\u3010\u3011\u5B57\u6BB5\u4E5F\u8981\u5168\u90E8\u66FF\u6362\u3002\u6B63\u6587\u63A7\u5236\u5728 900\u20131600 \u5B57\u3002\u300C\u5BFC\u51FA PDF\u300D\u4F1A\u8C03\u7528\u7CFB\u7EDF\u6253\u5370\u9762\u677F\uFF0C\u9009\u62E9\u300C\u5B58\u50A8\u4E3A PDF\u300D\u5373\u53EF\u3002"))), resumePreview && /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-mask", onClick: () => setResumePreview(null) }, /* @__PURE__ */ React2.createElement("div", { className: "dj-modal is-wide", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-head" }, /* @__PURE__ */ React2.createElement("span", null, resumePreview.name), /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-primary", disabled: !resumePreview.html, onClick: () => exportResumePdf(resumePreview.html) }, "\u5BFC\u51FA PDF"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: !resumePreview.html, onClick: () => openResumeInTab(resumePreview.html) }, "\u65B0\u6807\u7B7E\u6253\u5F00"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setResumePreview(null) }, "\u2715"))), /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-body is-fill" }, resumePreview.html ? /* @__PURE__ */ React2.createElement("iframe", { className: "dj-resume-frame", title: resumePreview.name, srcDoc: sanitizeResumeHtml(resumePreview.html), sandbox: "" }) : /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { padding: 60 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u52A0\u8F7D\u4E2D\u2026"))))), showBrowserModal && /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-mask", onClick: () => setShowBrowserModal(false) }, /* @__PURE__ */ React2.createElement("div", { className: "dj-modal", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-head" }, /* @__PURE__ */ React2.createElement("span", null, "\u6D4F\u89C8\u5668\u4E0E\u5404\u7AD9\u767B\u5F55"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setShowBrowserModal(false) }, "\u2715")), /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-body" }, /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } }, /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot ${browserConnected ? "is-ok" : "is-warn"}` }), /* @__PURE__ */ React2.createElement("strong", null, browserConnected ? "\u5DF2\u8FDE\u63A5\u6D4F\u89C8\u5668" : "\u5C1A\u672A\u8FDE\u63A5\u6D4F\u89C8\u5668")), /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", gap: 6 } }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-primary", disabled: loading, onClick: () => void handleOpenBrowser() }, "\u6253\u5F00 / \u91CD\u5F00"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => runAction(async () => {
    const r = await callRpc("closeBrowser", {});
    assertRpcOk(r, "\u5173\u95ED\u6D4F\u89C8\u5668\u5931\u8D25");
    if (r?.status === "failed") throw new Error(r.detail || "\u5173\u95ED\u6D4F\u89C8\u5668\u5931\u8D25");
    setNotice(r?.detail || "\u5DF2\u5173\u95ED\u6D4F\u89C8\u5668");
    await refreshProfile();
  }) }, "\u5173\u95ED"))), /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, PLATFORMS.map((p) => {
    const info = (profileRes?.platforms ?? []).find((x) => x.platform === p.id);
    const hasCookie = info?.sessionEvidence === "credential_present" || info?.sessionEvidence === "valid";
    return /* @__PURE__ */ React2.createElement("div", { key: p.id, className: "dj-platform-row" }, /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot ${hasCookie ? "is-ok" : "is-warn"}` }), /* @__PURE__ */ React2.createElement("span", { style: { fontWeight: 500 } }, p.label), /* @__PURE__ */ React2.createElement("span", { style: { fontSize: 11.5, color: "var(--dsw-alias-label-secondary)" } }, hasCookie ? "\u6709\u767B\u5F55\u7EBF\u7D22" : "\u672A\u68C0\u6D4B")), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => void handleLoginPlatform(p.id) }, "\u767B\u5F55 / \u76D1\u542C"));
  }))))));
}
function resumePlainText(html = "") {
  return String(html).replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim();
}
function quickResumeStats(html = "") {
  const text = resumePlainText(html);
  const placeholders = text.match(/【[^】]{1,40}】|20XX(?:\.XX)?|待补充|待补/g) ?? [];
  return { chars: text.length, placeholders: placeholders.length };
}
function atsTone(score) {
  if (!Number.isFinite(score)) return "";
  if (score >= 85) return "is-good";
  if (score >= 70) return "is-warn";
  return "is-bad";
}
var RESUME_TEMPLATE = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>\u3010\u59D3\u540D\u3011-\u3010\u76EE\u6807\u5C97\u4F4D\u3011-\u7B80\u5386</title>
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
<!-- \u793A\u4F8B\u516C\u53F8\u4E0E\u6570\u5B57\u7528\u4E8E\u5C55\u793A\u5199\u6CD5\uFF0C\u6295\u9012\u524D\u8BF7\u66FF\u6362\u4E3A\u771F\u5B9E\u7ECF\u5386\uFF1B\u3010\u3011\u4E3A\u5F85\u586B\u5B57\u6BB5\u3002 -->
<main class="page">
  <header>
    <h1>\u3010\u59D3\u540D\u3011</h1>
    <p class="headline">\u3010\u76EE\u6807\u5C97\u4F4D\u3011\uFF5C\u3010X\u3011\u5E74\u7ECF\u9A8C\uFF5C\u3010\u57CE\u5E02\u3011\uFF5C\u672C\u79D1</p>
    <p class="contact">\u3010\u624B\u673A\u3011\uFF5C\u3010\u90AE\u7BB1\u3011\uFF5C\u3010GitHub / \u4F5C\u54C1\u96C6\u3011</p>
  </header>

  <section aria-label="\u4E2A\u4EBA\u7B80\u4ECB">
    <h2>\u4E2A\u4EBA\u7B80\u4ECB / SUMMARY</h2>
    <p>\u3010X\u3011\u5E74\u5168\u6808\u5F00\u53D1\u7ECF\u9A8C\uFF0C\u4E3B\u5BFC\u8FC7\u5185\u5BB9\u751F\u4EA7\u4E2D\u53F0\u3001\u91D1\u878D\u4EA4\u6613\u4E0E AI Agent \u5E73\u53F0\u4ECE 0 \u5230 1 \u7684\u67B6\u6784\u8BBE\u8BA1\u548C\u4EA4\u4ED8\uFF0C\u670D\u52A1\u8FC7\u5934\u90E8\u4E92\u8054\u7F51\u3001\u91D1\u878D\u79D1\u6280\u4E0E\u653F\u4F01\u5BA2\u6237\u3002\u719F\u6089 TypeScript / React / Node.js / Go \u4E0E K8s \u79C1\u6709\u5316\u90E8\u7F72\uFF0C\u64C5\u957F\u628A\u590D\u6742\u4E1A\u52A1\u62C6\u6210\u53EF\u4EA4\u4ED8\u7684\u7CFB\u7EDF\uFF0C\u5E76\u7528\u6570\u636E\u9A8C\u8BC1\u6548\u679C\u3002\u6709 20 \u4EBA\u56E2\u961F\u7BA1\u7406\u548C\u8DE8\u90E8\u95E8\u534F\u4F5C\u7ECF\u9A8C\uFF0C\u76EE\u6807\u3010\u76EE\u6807\u5C97\u4F4D\u3011\u3002</p>
  </section>

  <section aria-label="\u6838\u5FC3\u6280\u80FD">
    <h2>\u6838\u5FC3\u6280\u80FD / CORE SKILLS</h2>
    <ul class="skills">
      <li><strong>\u8BED\u8A00\u4E0E\u6846\u67B6\uFF1A</strong>TypeScript / React / Vue / Node.js / Go / Python</li>
      <li><strong>\u540E\u7AEF\u4E0E\u6570\u636E\uFF1A</strong>PostgreSQL / Redis / Kafka / ClickHouse / gRPC</li>
      <li><strong>\u5DE5\u7A0B\u4E0E\u4EA4\u4ED8\uFF1A</strong>Docker / Kubernetes / CI/CD / \u76D1\u63A7\u544A\u8B66 / \u79C1\u6709\u5316\u90E8\u7F72</li>
      <li><strong>AI \u4E0E Agent\uFF1A</strong>Function Calling / RAG / LangGraph / \u8BC4\u6D4B / \u63D0\u793A\u8BCD\u5DE5\u7A0B</li>
    </ul>
  </section>

  <section aria-label="\u5DE5\u4F5C\u7ECF\u5386">
    <h2>\u5DE5\u4F5C\u7ECF\u5386 / EXPERIENCE</h2>

    <article class="entry">
      <div class="entry-head"><h3>\u67D0\u5934\u90E8\u4E92\u8054\u7F51\u516C\u53F8 \xB7 \u9AD8\u7EA7\u5168\u6808\u5DE5\u7A0B\u5E08</h3><span class="period">2021.03 \u2013 \u81F3\u4ECA</span></div>
      <ul>
        <li>\u4E3B\u5BFC\u667A\u80FD\u5185\u5BB9\u751F\u4EA7\u4E2D\u53F0\uFF1A\u591A Agent \u6D41\u6C34\u7EBF\uFF08\u9009\u9898 \u2192 \u8D77\u8349 \u2192 \u5BA1\u6838 \u2192 \u5206\u53D1\uFF09\uFF0C\u65E5\u4EA7\u51FA\u5185\u5BB9 10 \u4E07+\uFF0C\u4EBA\u6548\u63D0\u5347 3 \u500D\uFF0C\u8FD0\u8425\u4EBA\u529B\u6210\u672C\u4E0B\u964D 60%\u3002</li>
        <li>\u91CD\u6784\u76F4\u64AD\u9AD8\u5E76\u53D1\u6D88\u606F\u94FE\u8DEF\uFF0C\u767E\u4E07\u7EA7\u540C\u65F6\u5728\u7EBF\uFF0C\u7AEF\u5230\u7AEF\u5EF6\u8FDF\u4ECE 3s \u964D\u5230 800ms\uFF0C\u5168\u5E74\u53EF\u7528\u6027 99.99%\u3002</li>
        <li>\u63A8\u52A8\u524D\u7AEF\u5DE5\u7A0B\u5316\u4E0E\u8D28\u91CF\u95E8\u7981\uFF0C\u8986\u76D6 12 \u4E2A\u56E2\u961F\u300130+ \u9879\u76EE\uFF0C\u6784\u5EFA\u65F6\u95F4\u7F29\u77ED 45%\uFF0C\u7EBF\u4E0A\u7F3A\u9677\u7387\u4E0B\u964D 35%\u3002</li>
        <li>\u5E26\u9886 12 \u4EBA\u524D\u7AEF\u56E2\u961F\uFF0C\u5EFA\u7ACB\u7EC4\u4EF6\u5E93\u4E0E\u7070\u5EA6\u53D1\u5E03\u673A\u5236\uFF0C\u5927\u578B\u9879\u76EE\u6309\u65F6\u4EA4\u4ED8\u7387 95%\u3002</li>
      </ul>
    </article>

    <article class="entry">
      <div class="entry-head"><h3>\u67D0\u91D1\u878D\u79D1\u6280\u516C\u53F8 \xB7 \u8D44\u6DF1\u5168\u6808\u5DE5\u7A0B\u5E08</h3><span class="period">2018.07 \u2013 2021.02</span></div>
      <ul>
        <li>\u8D1F\u8D23\u6D77\u5916\u652F\u4ED8 BFF \u4E0E\u5546\u6237\u7AEF\uFF0C\u65E5\u4EA4\u6613\u5CF0\u503C 200 \u4E07\u7B14\uFF0C\u652F\u6491 5 \u56FD\u5DEE\u5F02\u5316\u5408\u89C4\u3002</li>
        <li>\u8BBE\u8BA1\u591A\u79DF\u6237 KYC / AML \u914D\u7F6E\u5F15\u64CE\uFF0C\u6EE1\u8DB3\u6570\u636E\u9A7B\u7559\u8981\u6C42\uFF0C\u4EFB\u804C\u671F\u96F6\u5408\u89C4\u4E8B\u6545\u3002</li>
        <li>\u843D\u5730\u8DE8\u5730\u57DF\u53CC\u6D3B\u4E0E\u5BB9\u707E\u6F14\u7EC3\uFF0CRTO &lt; 15 \u5206\u949F\uFF0C\u6838\u5FC3\u94FE\u8DEF\u53EF\u7528\u6027 99.99%\u3002</li>
      </ul>
    </article>

    <article class="entry">
      <div class="entry-head"><h3>\u67D0 SaaS \u5E73\u53F0 \xB7 \u5168\u6808\u5F00\u53D1\u5DE5\u7A0B\u5E08</h3><span class="period">2016.07 \u2013 2018.06</span></div>
      <ul>
        <li>\u4ECE 0 \u5230 1 \u642D\u5EFA\u591A\u79DF\u6237\u5DE5\u4F5C\u6D41\u5E73\u53F0\uFF0C\u652F\u6491 300+ \u4F01\u4E1A\u5BA2\u6237\uFF0C\u6838\u5FC3\u63A5\u53E3 P95 &lt; 120ms\u3002</li>
        <li>\u4E3B\u5BFC\u6743\u9650\u4E0E\u8BA1\u8D39\u6A21\u5757\uFF0C\u63A5\u5165 6 \u79CD\u652F\u4ED8\u6E20\u9053\uFF0C\u4ED8\u8D39\u8F6C\u5316\u63D0\u5347 18%\u3002</li>
        <li>\u6C89\u6DC0\u7EC4\u4EF6\u5E93\u4E0E\u6587\u6863\uFF0C\u91CD\u590D\u5F00\u53D1\u51CF\u5C11 40%\uFF0C\u65B0\u4E1A\u52A1\u63A5\u5165\u5468\u671F\u7F29\u77ED 30%\u3002</li>
      </ul>
    </article>
  </section>

  <section aria-label="\u9879\u76EE\u7ECF\u5386">
    <h2>\u9879\u76EE\u7ECF\u5386 / PROJECTS</h2>

    <article class="entry">
      <div class="entry-head"><h3>\u591A Agent \u5185\u5BB9\u751F\u4EA7\u5E73\u53F0 \xB7 \u6280\u672F\u8D1F\u8D23\u4EBA</h3><span class="period">2023.03 \u2013 2024.06</span></div>
      <ul>
        <li>\u80CC\u666F\uFF1A\u5185\u5BB9\u56E2\u961F\u65E5\u4EA7 1 \u4E07\u7BC7\uFF0C\u5BA1\u6838\u4E0E\u5206\u53D1\u94FE\u8DEF\u5272\u88C2\uFF1B\u76EE\u6807\uFF1A\u4EBA\u6548\u63D0\u5347 2 \u500D\u3002</li>
        <li>\u52A8\u4F5C\uFF1A\u8BBE\u8BA1 Planner / Executor / Memory / Tool Registry \u56DB\u5C42\u67B6\u6784\uFF0C\u63A5\u5165 12 \u4E2A\u5DE5\u5177\u4E0E\u8BC4\u6D4B\u96C6\u3002</li>
        <li>\u7ED3\u679C\uFF1A\u65E5\u4EA7\u51FA 10 \u4E07+\uFF0C\u4EBA\u6548\u63D0\u5347 3 \u500D\uFF0C\u4EBA\u5DE5\u5BA1\u6838\u91CF\u4E0B\u964D 70%\u3002</li>
      </ul>
    </article>

    <article class="entry">
      <div class="entry-head"><h3>\u79C1\u6709\u5316 AI \u4EA4\u4ED8\u5DE5\u5177\u94FE \xB7 \u53D1\u8D77\u4EBA</h3><span class="period">2022.01 \u2013 2023.02</span></div>
      <ul>
        <li>\u80CC\u666F\uFF1A\u653F\u4F01\u5BA2\u6237\u79BB\u7EBF\u90E8\u7F72\uFF0C\u5355\u9879\u76EE\u4EA4\u4ED8 6 \u5468\uFF1B\u76EE\u6807\uFF1A\u538B\u5230 3 \u5468\u5185\u3002</li>
        <li>\u52A8\u4F5C\uFF1A\u73AF\u5883\u6A21\u677F\u3001\u6570\u636E\u8131\u654F\u3001\u4E00\u952E\u90E8\u7F72\u3001\u9A8C\u6536\u57FA\u7EBF\u56DB\u4EF6\u5957\uFF0C\u652F\u6301 K8s \u79BB\u7EBF\u96C6\u7FA4\u3002</li>
        <li>\u7ED3\u679C\uFF1A\u4EA4\u4ED8 10+ \u5BA2\u6237\uFF0C\u5355\u9879\u76EE\u5468\u671F\u7F29\u77ED 40%\uFF0C\u90E8\u7F72\u6545\u969C\u7387\u4E0B\u964D 60%\u3002</li>
      </ul>
    </article>
  </section>

  <section aria-label="\u6559\u80B2\u80CC\u666F">
    <h2>\u6559\u80B2\u80CC\u666F / EDUCATION</h2>
    <div class="entry-head"><h3>\u3010\u5B66\u6821\u3011 \xB7 \u3010\u4E13\u4E1A\u3011 \xB7 \u672C\u79D1</h3><span class="period">\u3010YYYY.MM \u2013 YYYY.MM\u3011</span></div>
    <p class="plain">\u4E3B\u4FEE\u8BFE\u7A0B\uFF1A\u8BA1\u7B97\u673A\u7EC4\u6210\u3001\u64CD\u4F5C\u7CFB\u7EDF\u3001\u6570\u636E\u7ED3\u6784\u3001\u8BA1\u7B97\u673A\u7F51\u7EDC\uFF1B\u3010\u8363\u8A89 / \u6392\u540D\uFF0C\u53EF\u9009\u3011</p>
  </section>

  <section aria-label="\u8BC1\u4E66\u4E0E\u8BED\u8A00">
    <h2>\u8BC1\u4E66\u4E0E\u8BED\u8A00 / CERTIFICATIONS</h2>
    <p class="plain">\u3010\u8BC1\u4E66\uFF0C\u5982\uFF1A\u8F6F\u8003\u9AD8\u7EA7 / AWS / CKA\u3011\uFF5C\u82F1\u8BED CET-6\uFF5C\u6280\u672F\u535A\u5BA2\u4E0E\u5F00\u6E90\u9879\u76EE</p>
  </section>
</main>
</body>
</html>`;

// src/client/index.tsx
var NS = "dsh-jobs";
var inject = ["connection", "slots", "locale", "theme", "layout", "uiWorkspace"];
function createRpcCaller(ctx) {
  return async (method, payload) => {
    const conn = ctx.get("connection");
    if (!conn?.rpc || typeof conn.rpc.call !== "function") {
      throw new Error("\u8FDE\u63A5\u670D\u52A1\u5C1A\u672A\u5C31\u7EEA");
    }
    const envelope = await conn.rpc.call("/api", `jobsearch/${method}`, {
      args: { request: payload ?? null }
    });
    if (envelope && envelope.ok === false) throw new Error(envelope.error?.message || "\u8C03\u7528\u5931\u8D25");
    if (envelope && envelope.ok === true) return envelope.value;
    throw new Error("\u610F\u5916\u7684 RPC \u54CD\u5E94");
  };
}
function createSessionOpener(ctx) {
  const uiWorkspace = ctx.get("uiWorkspace");
  if (!uiWorkspace || typeof uiWorkspace.startSession !== "function") {
    throw new Error("\u4F1A\u8BDD\u670D\u52A1\u4E0D\u53EF\u7528");
  }
  return (prompt) => {
    uiWorkspace.startSession(void 0, { prompt, whenDraftExists: "replace" });
  };
}
function apply(ctx) {
  const callRpc = createRpcCaller(ctx);
  let openSession;
  try {
    openSession = createSessionOpener(ctx);
  } catch {
  }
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
      () => React3.createElement(
        PanelBoundary,
        null,
        React3.createElement(JobsApp, { callRpc, openSession })
      )
    )), `${NS}: main panel`);
    ctx.effect(() => slots.inject("sidebar.panellist", () => slots.register(
      { name: "sidebar.panellist", id: NS, order: 25, label: () => "\u627E\u5DE5\u4F5C", registrant: NS },
      (props) => React3.createElement(PanelEntry, props)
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
