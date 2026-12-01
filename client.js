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
var styles_default = "/**\n * dsh-jobs \u2014 native DSH Web UI styles.\n *\n * Strictly uses DSH host `--dsw-alias-*` design tokens so light/dark themes\n * match the shell seamlessly. Stays in normal flex flow (flex: 1; min-height: 0).\n */\n\n.dj-entrymark {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  line-height: 0;\n}\n\n.dsh-jobs-root {\n  position: relative;\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  height: 100%;\n  display: flex;\n  flex-direction: column;\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  font-family: var(--dsw-font-family, inherit);\n  font-size: 13px;\n  -webkit-font-smoothing: antialiased;\n}\n\n/* \u2500\u2500 Topbar (44px, mirrors DSH shell chrome) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-topbar {\n  flex: none;\n  height: 44px;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 0 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dj-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 13.5px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n  color: var(--dsw-alias-label-primary);\n  flex: none;\n}\n\n.dj-brand-icon {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  border-radius: 6px;\n  background: linear-gradient(135deg, #0f2034 0%, #0a1522 100%);\n  color: #38bdf8;\n}\n\n.dj-seg {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 2px;\n  border-radius: 7px;\n  background: var(--dsw-alias-bg-layer-2);\n  border: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-seg-btn {\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  height: 28px;\n  padding: 0 12px;\n  border-radius: 6px;\n  font: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 120ms ease, color 120ms ease;\n}\n\n.dj-seg-btn:hover {\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-seg-btn.is-active {\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);\n}\n\n.dj-spacer {\n  flex: 1;\n}\n\n/* \u2500\u2500 Status pill & buttons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-status-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 28px;\n  padding: 0 10px;\n  border-radius: 999px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  transition: border-color 120ms ease, color 120ms ease;\n}\n\n.dj-status-btn:hover {\n  border-color: var(--dsw-alias-brand-primary);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  flex: none;\n  background: var(--dsw-alias-label-tertiary, #9ca3af);\n}\n\n.dj-dot.is-ok { background: var(--dsw-alias-state-success-primary, #16a34a); }\n.dj-dot.is-warn { background: var(--dsw-alias-state-warn-primary, #d97706); }\n.dj-dot.is-err { background: var(--dsw-alias-state-error-primary, #dc2626); }\n\n.dj-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  height: 30px;\n  padding: 0 12px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  text-decoration: none;\n  white-space: nowrap;\n  transition: background 120ms ease, border-color 120ms ease;\n}\n\n.dj-btn:hover:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-hover);\n  border-color: var(--dsw-alias-border-l2);\n}\n\n.dj-btn:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n\n.dj-btn.is-primary {\n  background: var(--dsw-alias-brand-primary);\n  color: var(--dsw-alias-label-primary-foreground);\n  border-color: transparent;\n}\n\n.dj-btn.is-primary:hover:not(:disabled) {\n  opacity: 0.9;\n}\n\n.dj-btn.is-sm {\n  height: 24px;\n  padding: 0 8px;\n  font-size: 11.5px;\n  border-radius: 5px;\n}\n\n.dj-btn.is-ghost {\n  background: transparent;\n  border-color: transparent;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-btn.is-ghost:hover:not(:disabled) {\n  background: var(--dsw-alias-interactive-bg-hover);\n  color: var(--dsw-alias-label-primary);\n}\n\n/* \u2500\u2500 Compact search bar \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-searchbar {\n  flex: none;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 10px 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-search-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dj-input-group {\n  display: inline-flex;\n  align-items: center;\n  flex: 1 1 240px;\n  max-width: 440px;\n  height: 30px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  overflow: hidden;\n}\n\n.dj-input-group:focus-within {\n  border-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-input {\n  height: 100%;\n  border: 0;\n  outline: none;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  padding: 0 10px;\n  min-width: 0;\n}\n\n.dj-input.is-kw {\n  flex: 1;\n}\n\n.dj-input.is-city {\n  width: 84px;\n  border-left: 1px solid var(--dsw-alias-border-l1);\n  text-align: center;\n}\n\n.dj-input-standalone {\n  height: 30px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 12.5px;\n  width: 120px;\n  outline: none;\n}\n\n.dj-input-standalone:focus {\n  border-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-platforms {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.dj-chip {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  height: 30px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12px;\n  cursor: pointer;\n  transition: all 120ms ease;\n  white-space: nowrap;\n}\n\n.dj-chip:hover {\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-border-l2);\n}\n\n.dj-chip.is-on {\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  border-color: var(--dsw-alias-border-l2);\n  font-weight: 500;\n}\n\n/* \u2500\u2500 Coverage strip \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-coverage {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  padding: 6px 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  font-size: 12px;\n}\n\n.dj-cov-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 8px;\n  border-radius: 999px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11.5px;\n}\n\n.dj-cov-action {\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-brand-primary);\n  font: inherit;\n  font-size: 11px;\n  font-weight: 500;\n  cursor: pointer;\n  padding: 0 2px;\n  text-decoration: underline;\n}\n\n/* \u2500\u2500 Banner / Toast \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-banner {\n  flex: none;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 7px 16px;\n  font-size: 12px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-banner.is-err {\n  color: var(--dsw-alias-state-error-primary, #dc2626);\n}\n\n/* \u2500\u2500 Master-Detail split workspace \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-split {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n}\n\n.dj-list-pane {\n  width: 360px;\n  min-width: 260px;\n  max-width: 44%;\n  flex: 0 0 auto;\n  border-right: 1px solid var(--dsw-alias-border-l1);\n  overflow-y: auto;\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-job-row {\n  padding: 11px 14px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  border-left: 2px solid transparent;\n  cursor: pointer;\n  transition: background 100ms ease;\n}\n\n.dj-job-row:hover {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n.dj-job-row.is-selected {\n  background: var(--dsw-alias-bg-layer-1);\n  border-left-color: var(--dsw-alias-brand-primary);\n}\n\n.dj-job-head {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 4px;\n}\n\n.dj-job-title {\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-job-salary {\n  flex: none;\n  font-size: 12.5px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  color: var(--dsw-alias-state-warn-primary, #d97706);\n}\n\n.dj-job-sub {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-secondary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dj-source-badge {\n  flex: none;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 10.5px;\n  line-height: 18px;\n}\n\n/* \u2500\u2500 Detail pane \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-detail-pane {\n  flex: 1;\n  min-width: 0;\n  overflow-y: auto;\n  padding: 20px 24px 32px;\n  background: var(--dsw-alias-bg-base);\n}\n\n.dj-detail-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 16px;\n  padding-bottom: 14px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-detail-title {\n  margin: 0 0 6px;\n  font-size: 17px;\n  font-weight: 650;\n  letter-spacing: -0.01em;\n}\n\n.dj-detail-meta {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 10px;\n  font-size: 12.5px;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-detail-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: none;\n}\n\n.dj-jd-body {\n  margin-top: 16px;\n  white-space: pre-wrap;\n  line-height: 1.65;\n  font-size: 13px;\n  color: var(--dsw-alias-label-primary);\n}\n\n/* \u2500\u2500 Single-column views (Watch / Applications) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-scroll-pane {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 16px 20px 28px;\n}\n\n.dj-section-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  margin-bottom: 12px;\n}\n\n.dj-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 12.5px;\n}\n\n.dj-table th {\n  text-align: left;\n  padding: 8px 10px;\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-secondary);\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.dj-table td {\n  padding: 10px 10px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  vertical-align: middle;\n}\n\n.dj-table tr:hover td {\n  background: var(--dsw-alias-interactive-bg-hover);\n}\n\n/* \u2500\u2500 Empty state \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-empty {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  padding: 40px 24px;\n  text-align: center;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dj-empty-title {\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dj-empty-sub {\n  font-size: 12.5px;\n  max-width: 380px;\n  line-height: 1.55;\n}\n\n.dj-quick-chips {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 6px;\n  margin-top: 4px;\n}\n\n/* \u2500\u2500 Browser / Login Modal \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n.dj-modal-mask {\n  position: fixed;\n  inset: 0;\n  z-index: 9999;\n  background: rgba(0, 0, 0, 0.42);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 20px;\n}\n\n.dj-modal {\n  width: min(480px, 100%);\n  border-radius: 12px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-base);\n  color: var(--dsw-alias-label-primary);\n  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);\n  overflow: hidden;\n}\n\n.dj-modal-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 12px 16px;\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n  font-weight: 600;\n  font-size: 13.5px;\n}\n\n.dj-modal-body {\n  padding: 14px 16px 16px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.dj-platform-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 8px 10px;\n  border-radius: 8px;\n  border: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n}\n";

// src/client/app.tsx
var React2 = __toESM(require("react"), 1);

// src/client/brand-mark.tsx
var React = __toESM(require("react"), 1);
function JobsMark({ size = 18 }) {
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.75",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "8.5" }),
    /* @__PURE__ */ React.createElement("polygon", { points: "15.8 8.2 13.4 13.4 8.2 15.8 10.6 10.6 15.8 8.2", fill: "currentColor", stroke: "none" }),
    /* @__PURE__ */ React.createElement("circle", { cx: "12", cy: "12", r: "1.1", fill: "var(--dsw-alias-bg-base, #ffffff)", stroke: "none" })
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
function platformShort(id) {
  return PLATFORMS.find((p) => p.id === id)?.short ?? id;
}
function sourceStatusInfo(src) {
  const st = String(src?.status ?? "unknown");
  if (st === "ok") {
    const tag = src?.coverage === "rendered_dom" ? "DOM " : "";
    return { text: `${tag}${src.count ?? 0}`, tone: "ok" };
  }
  if (st === "empty") return { text: "0", tone: "ok" };
  if (st === "login_required") return { text: "\u9700\u767B\u5F55", tone: "err", actionKind: "login" };
  if (st === "access_restricted") return { text: "\u9700\u9A8C\u8BC1", tone: "warn", actionKind: "verify" };
  if (st === "capture_timeout" || st === "capture_failed" || st === "parse_empty") {
    return { text: st === "capture_timeout" ? "\u6293\u5305\u8D85\u65F6" : "\u672A\u6355\u83B7", tone: "warn", actionKind: "retry" };
  }
  if (st === "rate_limited") return { text: "\u9891\u63A7", tone: "warn", actionKind: "retry" };
  return { text: st, tone: "warn", actionKind: "retry" };
}
function JobsApp({ callRpc }) {
  const [tab, setTab] = React2.useState(() => {
    try {
      const saved = sessionStorage.getItem("dsh-jobs.tab.v1");
      if (saved === "search" || saved === "watch" || saved === "applications" || saved === "browser") return saved;
    } catch {
    }
    return "search";
  });
  React2.useEffect(() => {
    try {
      sessionStorage.setItem("dsh-jobs.tab.v1", tab);
    } catch {
    }
  }, [tab]);
  const [keyword, setKeyword] = React2.useState("");
  const [city, setCity] = React2.useState("\u5317\u4EAC");
  const [salary, setSalary] = React2.useState("");
  const [workYear, setWorkYear] = React2.useState("");
  const [showFilters, setShowFilters] = React2.useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = React2.useState(["zhipin", "liepin", "51job", "zhaopin"]);
  const [loading, setLoading] = React2.useState(false);
  const [detailLoading, setDetailLoading] = React2.useState(false);
  const [error, setError] = React2.useState(null);
  const [notice, setNotice] = React2.useState(null);
  const [searchRes, setSearchRes] = React2.useState(null);
  const [selectedUrl, setSelectedUrl] = React2.useState(null);
  const [detailCache, setDetailCache] = React2.useState({});
  const [watchRes, setWatchRes] = React2.useState(null);
  const [appPlatform, setAppPlatform] = React2.useState("zhipin");
  const [appsRes, setAppsRes] = React2.useState(null);
  const [profileRes, setProfileRes] = React2.useState(null);
  const [showBrowserModal, setShowBrowserModal] = React2.useState(false);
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
  const silentLoginCheck = async (platform) => {
    try {
      await callRpc("login", { platform, waitSeconds: 10 });
    } catch {
    }
    try {
      await refreshProfile();
    } catch {
    }
  };
  React2.useEffect(() => {
    if (!profileRes) return;
    if (!profileRes.managedChromeRunning && profileRes.hasSavedProfile) {
      if (!checkedAutoRef.current.has("__open__")) {
        rememberChecked("__open__");
        void handleOpenBrowser();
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
    const res = await callRpc("search", {
      keyword: kw,
      city: c || void 0,
      platforms: plats,
      ...salary.trim() ? { salary: salary.trim() } : {},
      ...workYear.trim() ? { workYear: workYear.trim() } : {}
    });
    setSearchRes((prev) => {
      if (override?.platforms && prev?.jobs) {
        const replaced = new Set(override.platforms);
        const keptJobs = (prev.jobs ?? []).filter((j) => !replaced.has(j.source));
        const keptSources = (prev.sources ?? []).filter((s) => !replaced.has(s.source));
        return {
          ...res,
          jobs: [...res.jobs ?? [], ...keptJobs],
          sources: [...keptSources, ...res.sources ?? []]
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
      url: job.jobDetail,
      title: job.title,
      company: job.company
    });
    setNotice(res?.application?.status === "already_tracked" ? "\u8BE5\u5C97\u4F4D\u5DF2\u5728\u6295\u9012\u5217\u8868\u4E2D" : `\u5DF2\u52A0\u5165\u5F85\u6295\uFF1A${job.title}`);
  });
  const handleWatchCheck = () => runAction(async () => {
    const kw = keyword.trim() || "FDE";
    if (!keyword.trim()) setKeyword(kw);
    const res = await callRpc("watchCheck", {
      keyword: kw,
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
  const handleLoginPlatform = (platform) => runAction(async () => {
    const res = await callRpc("login", { platform, waitSeconds: 60 });
    setNotice(`${platformShort(platform)}\uFF1A${res?.detail || res?.status || "\u5DF2\u5B8C\u6210"}`);
    await refreshProfile();
  });
  const handleOpenBrowser = (platform, url) => runAction(async () => {
    const res = await callRpc("openBrowser", { ...platform ? { platform } : {}, ...url ? { url } : {} });
    setNotice(res?.detail || res?.status || "\u5DF2\u6253\u5F00\u6301\u4E45\u5316\u6D4F\u89C8\u5668");
    await refreshProfile();
  });
  React2.useEffect(() => {
    if (tab === "applications" && !appsRes) void handleLoadApps(appPlatform);
  }, [tab]);
  const jobs = searchRes?.jobs ?? [];
  const selectedJob = jobs.find((j) => j.jobDetail === selectedUrl) ?? jobs[0] ?? null;
  const activeDetail = selectedJob ? detailCache[selectedJob.jobDetail] : null;
  const browserConnected = Boolean(profileRes?.managedChromeRunning ?? searchRes?.browserConnected);
  const togglePlatform = (p) => {
    setSelectedPlatforms(
      (prev) => prev.includes(p) ? prev.length > 1 ? prev.filter((x) => x !== p) : prev : [...prev, p]
    );
  };
  return /* @__PURE__ */ React2.createElement("div", { className: "dsh-jobs-root" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-topbar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-brand" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-brand-icon" }, /* @__PURE__ */ React2.createElement(JobsMark, { size: 15 })), /* @__PURE__ */ React2.createElement("span", null, "\u627E\u5DE5\u4F5C")), /* @__PURE__ */ React2.createElement("div", { className: "dj-seg", role: "tablist" }, /* @__PURE__ */ React2.createElement("button", { className: `dj-seg-btn ${tab === "search" ? "is-active" : ""}`, onClick: () => setTab("search") }, "\u641C\u804C\u4F4D"), /* @__PURE__ */ React2.createElement("button", { className: `dj-seg-btn ${tab === "watch" ? "is-active" : ""}`, onClick: () => setTab("watch") }, "\u65B0\u5C97\u5DE1\u68C0"), /* @__PURE__ */ React2.createElement("button", { className: `dj-seg-btn ${tab === "applications" ? "is-active" : ""}`, onClick: () => setTab("applications") }, "\u6295\u9012\u8FFD\u8E2A")), /* @__PURE__ */ React2.createElement("div", { className: "dj-spacer" }), /* @__PURE__ */ React2.createElement("button", { className: "dj-status-btn", onClick: () => {
    setShowBrowserModal(true);
    void refreshProfile();
  }, title: "\u67E5\u770B\u672C\u673A\u6D4F\u89C8\u5668\u8FDE\u63A5\u4E0E\u56DB\u7AD9\u767B\u5F55\u72B6\u6001" }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot ${browserConnected ? "is-ok" : "is-warn"}` }), /* @__PURE__ */ React2.createElement("span", null, browserConnected ? "\u6D4F\u89C8\u5668\u5DF2\u8FDE\u63A5" : "\u672A\u8FDE\u6D4F\u89C8\u5668"))), error && /* @__PURE__ */ React2.createElement("div", { className: "dj-banner is-err" }, /* @__PURE__ */ React2.createElement("span", null, error), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setError(null) }, "\u5173\u95ED")), notice && /* @__PURE__ */ React2.createElement("div", { className: "dj-banner" }, /* @__PURE__ */ React2.createElement("span", null, notice), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setNotice(null) }, "\u5173\u95ED")), tab === "search" && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-searchbar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-search-row" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group" }, /* @__PURE__ */ React2.createElement(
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
  ))), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-ghost", onClick: () => setShowFilters((v) => !v) }, showFilters ? "\u6536\u8D77\u7B5B\u9009" : "\u7B5B\u9009"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", disabled: loading || !keyword.trim(), onClick: () => void executeSearch() }, loading ? "\u68C0\u7D22\u4E2D\u2026" : "\u641C\u7D22")), showFilters && /* @__PURE__ */ React2.createElement("div", { className: "dj-search-row" }, /* @__PURE__ */ React2.createElement("input", { className: "dj-input-standalone", value: salary, onChange: (e) => setSalary(e.target.value), placeholder: "\u85AA\u8D44 \u5982 30-50K" }), /* @__PURE__ */ React2.createElement("input", { className: "dj-input-standalone", value: workYear, onChange: (e) => setWorkYear(e.target.value), placeholder: "\u7ECF\u9A8C \u5982 5-10\u5E74" }))), searchRes && /* @__PURE__ */ React2.createElement("div", { className: "dj-coverage" }, /* @__PURE__ */ React2.createElement("span", { style: { fontWeight: 600 } }, searchRes.coverageSummary?.status === "full" ? "\u5B8C\u6574\u8986\u76D6" : searchRes.coverageSummary?.status === "partial" ? "\u90E8\u5206\u8986\u76D6" : "\u672A\u8986\u76D6", " \xB7 ", jobs.length, " \u6761"), (searchRes.sources ?? []).map((src) => {
    const info = sourceStatusInfo(src);
    const diagTip = src.diagnostics ? `\u8017\u65F6 ${src.diagnostics.waitMs ?? 0}ms \xB7 \u5339\u914D ${src.diagnostics.matchedRequestCount ?? 0} \xB7 ${src.diagnostics.reason ?? ""}` : src.action;
    return /* @__PURE__ */ React2.createElement("span", { key: src.source, className: "dj-cov-tag", title: diagTip }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot is-${info.tone}` }), /* @__PURE__ */ React2.createElement("span", null, platformShort(src.source), " ", info.text), info.actionKind === "login" && /* @__PURE__ */ React2.createElement("button", { className: "dj-cov-action", onClick: () => void handleLoginPlatform(src.source) }, "\u53BB\u767B\u5F55"), info.actionKind === "verify" && /* @__PURE__ */ React2.createElement("button", { className: "dj-cov-action", onClick: () => void handleOpenBrowser(src.source, src.openUrl) }, "\u53BB\u9A8C\u8BC1"), info.actionKind === "retry" && /* @__PURE__ */ React2.createElement("button", { className: "dj-cov-action", onClick: () => void executeSearch({ platforms: [src.source] }) }, "\u91CD\u8BD5"));
  })), jobs.length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-brand-icon", style: { width: 38, height: 38, borderRadius: 10 } }, /* @__PURE__ */ React2.createElement(JobsMark, { size: 22 })), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, searchRes ? "\u672C\u6B21\u672A\u627E\u5230\u5339\u914D\u804C\u4F4D" : "\u5168\u7F51\u5B9E\u65F6\u641C\u5C97"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, searchRes ? "\u53EF\u68C0\u67E5\u4E0A\u65B9\u5404\u5E73\u53F0\u8986\u76D6\u72B6\u6001\uFF0C\u70B9\u51FB\u300C\u91CD\u8BD5\u300D\u6216\u300C\u53BB\u767B\u5F55\u300D\u8865\u9F50\u7F3A\u5931\u6765\u6E90\u3002" : "\u590D\u7528\u672C\u673A\u771F\u5B9E\u6D4F\u89C8\u5668\u88F8 CDP \u76F4\u8FDE BOSS\u3001\u730E\u8058\u300151job\u3001\u667A\u8054\uFF0C\u652F\u6301\u5DF2\u6E32\u67D3 DOM \u964D\u7EA7\u4E0E\u6295\u9012\u8FFD\u8E2A\u3002"), !searchRes && /* @__PURE__ */ React2.createElement("div", { className: "dj-quick-chips" }, QUICK_SEARCHES.map((q) => /* @__PURE__ */ React2.createElement("button", { key: q.keyword, className: "dj-chip", onClick: () => void executeSearch(q) }, q.city, " \xB7 ", q.keyword)))) : /* @__PURE__ */ React2.createElement("div", { className: "dj-split" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-list-pane" }, jobs.map((job) => {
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
  })), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-pane" }, selectedJob && /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-head" }, /* @__PURE__ */ React2.createElement("div", null, /* @__PURE__ */ React2.createElement("h2", { className: "dj-detail-title" }, selectedJob.title), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-meta" }, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(selectedJob.source)), selectedJob.salary && /* @__PURE__ */ React2.createElement("span", { className: "dj-job-salary" }, selectedJob.salary), selectedJob.company && /* @__PURE__ */ React2.createElement("span", null, selectedJob.company), selectedJob.address && /* @__PURE__ */ React2.createElement("span", null, selectedJob.address))), /* @__PURE__ */ React2.createElement("div", { className: "dj-detail-actions" }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", disabled: detailLoading, onClick: () => void handleReadDetail(selectedJob.jobDetail) }, detailLoading ? "\u8BFB\u53D6\u4E2D\u2026" : activeDetail ? "\u5237\u65B0 JD" : "\u8BFB\u53D6\u5B8C\u6574 JD"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn", disabled: loading, onClick: () => void handlePrepareApply(selectedJob) }, "\u52A0\u5165\u5F85\u6295"), /* @__PURE__ */ React2.createElement("a", { className: "dj-btn", href: selectedJob.jobDetail, target: "_blank", rel: "noreferrer" }, "\u539F\u7AD9\u6253\u5F00 \u2197"))), activeDetail ? /* @__PURE__ */ React2.createElement("div", { className: "dj-jd-body" }, activeDetail.jobDescription || activeDetail.detail || JSON.stringify(activeDetail, null, 2)) : /* @__PURE__ */ React2.createElement("div", { className: "dj-empty", style: { paddingTop: 64 } }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u70B9\u51FB\u53F3\u4E0A\u89D2\u300C\u8BFB\u53D6\u5B8C\u6574 JD\u300D\u901A\u8FC7\u771F\u5B9E\u6D4F\u89C8\u5668\u62C9\u53D6\u539F\u7AD9\u5C97\u4F4D\u8981\u6C42\uFF0C\u6216\u76F4\u63A5\u70B9\u51FB\u300C\u539F\u7AD9\u6253\u5F00\u300D\u67E5\u770B\u3002")))))), tab === "watch" && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-input-group", style: { maxWidth: 360 } }, /* @__PURE__ */ React2.createElement("input", { className: "dj-input is-kw", value: keyword, onChange: (e) => setKeyword(e.target.value), placeholder: "\u5DE1\u68C0\u5173\u952E\u8BCD\uFF0C\u5982 FDE" }), /* @__PURE__ */ React2.createElement("input", { className: "dj-input is-city", value: city, onChange: (e) => setCity(e.target.value), placeholder: "\u57CE\u5E02" })), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-primary", disabled: loading, onClick: () => void handleWatchCheck() }, loading ? "\u5DE1\u68C0\u4E2D\u2026" : "\u7ACB\u5373\u5DE1\u68C0\u65B0\u5C97\u4F4D")), watchRes ? /* @__PURE__ */ React2.createElement(React2.Fragment, null, /* @__PURE__ */ React2.createElement("div", { className: "dj-coverage", style: { borderRadius: 8, border: "1px solid var(--dsw-alias-border-l1)", marginBottom: 14 } }, /* @__PURE__ */ React2.createElement("span", { style: { fontWeight: 600 } }, watchRes.baseline ? "\u9996\u6B21\u57FA\u7EBF\u5DF2\u5EFA\u7ACB" : `\u65B0\u589E ${watchRes.newCount ?? 0} \u6761`, " \xB7 ", watchRes.coverageSummary?.status === "full" ? "\u5B8C\u6574\u8986\u76D6" : watchRes.coverageSummary?.status === "partial" ? "\u90E8\u5206\u8986\u76D6" : "\u672A\u8986\u76D6"), (watchRes.sources ?? []).map((src) => {
    const info = sourceStatusInfo(src);
    return /* @__PURE__ */ React2.createElement("span", { key: src.source, className: "dj-cov-tag" }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot is-${info.tone}` }), /* @__PURE__ */ React2.createElement("span", null, platformShort(src.source), " ", info.text));
  })), (watchRes.newJobs ?? []).length > 0 ? /* @__PURE__ */ React2.createElement("table", { className: "dj-table" }, /* @__PURE__ */ React2.createElement("thead", null, /* @__PURE__ */ React2.createElement("tr", null, /* @__PURE__ */ React2.createElement("th", null, "\u804C\u4F4D"), /* @__PURE__ */ React2.createElement("th", null, "\u516C\u53F8"), /* @__PURE__ */ React2.createElement("th", null, "\u85AA\u8D44"), /* @__PURE__ */ React2.createElement("th", null, "\u6765\u6E90"), /* @__PURE__ */ React2.createElement("th", { style: { textAlign: "right" } }, "\u64CD\u4F5C"))), /* @__PURE__ */ React2.createElement("tbody", null, (watchRes.newJobs ?? []).map((job) => /* @__PURE__ */ React2.createElement("tr", { key: job.jobDetail }, /* @__PURE__ */ React2.createElement("td", { style: { fontWeight: 600 } }, job.title), /* @__PURE__ */ React2.createElement("td", null, job.company || "\u2014"), /* @__PURE__ */ React2.createElement("td", { className: "dj-job-salary" }, job.salary || "\u2014"), /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, platformShort(job.source))), /* @__PURE__ */ React2.createElement("td", { style: { textAlign: "right" } }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", style: { marginRight: 6 }, onClick: () => void handlePrepareApply(job) }, "\u5F85\u6295"), /* @__PURE__ */ React2.createElement("a", { className: "dj-btn is-sm", href: job.jobDetail, target: "_blank", rel: "noreferrer" }, "\u539F\u7AD9 \u2197")))))) : /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, watchRes.coverageSummary?.status === "partial" ? `\u672C\u8F6E\u4EC5\u90E8\u5206\u8986\u76D6\uFF08\u672A\u8986\u76D6\uFF1A${(watchRes.coverageSummary?.uncoveredPlatforms ?? []).join(", ")}\uFF09\uFF0C\u5DF2\u8986\u76D6\u5E73\u53F0\u6682\u65E0\u65B0\u589E\u3002` : "\u5DF2\u8986\u76D6\u5E73\u53F0\u672C\u8F6E\u6682\u65E0\u65B0\u589E\u5C97\u4F4D\u3002"))) : /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u65B0\u5C97\u589E\u91CF\u5DE1\u68C0"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u9996\u6B21\u8FD0\u884C\u5EFA\u7ACB\u57FA\u7EBF\uFF0C\u4E4B\u540E\u4EC5\u63D0\u9192\u65B0\u589E\u5C97\u4F4D\uFF0C\u5E76\u4E25\u683C\u6807\u6CE8\u300C\u5B8C\u6574\u8986\u76D6 / \u90E8\u5206\u8986\u76D6\u300D\uFF0C\u7EDD\u4E0D\u5C06\u6293\u5305\u5931\u8D25\u8BEF\u62A5\u4E3A\u65E0\u65B0\u589E\u3002"))), tab === "applications" && /* @__PURE__ */ React2.createElement("div", { className: "dj-scroll-pane" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-section-bar" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-platforms" }, PLATFORMS.map((p) => /* @__PURE__ */ React2.createElement("button", { key: p.id, className: `dj-chip ${appPlatform === p.id ? "is-on" : ""}`, onClick: () => void handleLoadApps(p.id) }, p.label))), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => void handleLoadApps(appPlatform) }, "\u5237\u65B0")), (appsRes?.applications ?? []).length === 0 ? /* @__PURE__ */ React2.createElement("div", { className: "dj-empty" }, /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-title" }, "\u6682\u65E0\u672C\u5730\u6295\u9012\u8BB0\u5F55"), /* @__PURE__ */ React2.createElement("div", { className: "dj-empty-sub" }, "\u5728\u300C\u641C\u804C\u4F4D\u300D\u9009\u4E2D\u610F\u5411\u5C97\u4F4D\u540E\u70B9\u51FB\u300C\u52A0\u5165\u5F85\u6295\u300D\uFF0C\u5373\u53EF\u5728\u6B64\u7EDF\u4E00\u8FFD\u8E2A\u3002")) : /* @__PURE__ */ React2.createElement("table", { className: "dj-table" }, /* @__PURE__ */ React2.createElement("thead", null, /* @__PURE__ */ React2.createElement("tr", null, /* @__PURE__ */ React2.createElement("th", null, "\u804C\u4F4D"), /* @__PURE__ */ React2.createElement("th", null, "\u516C\u53F8"), /* @__PURE__ */ React2.createElement("th", null, "\u72B6\u6001"), /* @__PURE__ */ React2.createElement("th", null, "\u66F4\u65B0\u65F6\u95F4"), /* @__PURE__ */ React2.createElement("th", { style: { textAlign: "right" } }, "\u539F\u7AD9"))), /* @__PURE__ */ React2.createElement("tbody", null, (appsRes.applications ?? []).map((app) => /* @__PURE__ */ React2.createElement("tr", { key: app.url }, /* @__PURE__ */ React2.createElement("td", { style: { fontWeight: 600 } }, app.title || app.url), /* @__PURE__ */ React2.createElement("td", null, app.company || "\u2014"), /* @__PURE__ */ React2.createElement("td", null, /* @__PURE__ */ React2.createElement("span", { className: "dj-source-badge" }, app.status)), /* @__PURE__ */ React2.createElement("td", { style: { color: "var(--dsw-alias-label-secondary)" } }, app.updatedAt ? String(app.updatedAt).slice(0, 16).replace("T", " ") : "\u2014"), /* @__PURE__ */ React2.createElement("td", { style: { textAlign: "right" } }, /* @__PURE__ */ React2.createElement("a", { className: "dj-btn is-sm", href: app.url, target: "_blank", rel: "noreferrer" }, "\u6253\u5F00 \u2197"))))))), showBrowserModal && /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-mask", onClick: () => setShowBrowserModal(false) }, /* @__PURE__ */ React2.createElement("div", { className: "dj-modal", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-head" }, /* @__PURE__ */ React2.createElement("span", null, "\u6D4F\u89C8\u5668\u4E0E\u56DB\u7AD9\u767B\u5F55"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-ghost", onClick: () => setShowBrowserModal(false) }, "\u2715")), /* @__PURE__ */ React2.createElement("div", { className: "dj-modal-body" }, /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } }, /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot ${browserConnected ? "is-ok" : "is-warn"}` }), /* @__PURE__ */ React2.createElement("strong", null, browserConnected ? "\u5DF2\u8FDE\u63A5\u6301\u4E45\u5316\u6D4F\u89C8\u5668" : "\u5C1A\u672A\u8FDE\u63A5\u6D4F\u89C8\u5668")), /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", gap: 6 } }, /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm is-primary", disabled: loading, onClick: () => void handleOpenBrowser() }, "\u6253\u5F00 / \u91CD\u5F00"), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => runAction(async () => {
    await callRpc("closeBrowser", {});
    setNotice("\u5DF2\u4F18\u96C5\u5173\u95ED\u4E13\u7528\u6D4F\u89C8\u5668");
    await refreshProfile();
  }) }, "\u5173\u95ED"))), profileRes?.profileDir && /* @__PURE__ */ React2.createElement("div", { style: { fontSize: 11.5, color: "var(--dsw-alias-label-secondary)", wordBreak: "break-all" } }, "Profile\uFF1A", profileRes.profileDir, "\uFF08Cookie \u4EC5\u4E3A\u672C\u5730\u7EBF\u7D22\uFF0C\u7AD9\u70B9\u767B\u5F55\u6001\u4EE5\u9875\u9762\u6E32\u67D3\u4E3A\u51C6\uFF09"), /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, PLATFORMS.map((p) => {
    const info = (profileRes?.platforms ?? []).find((x) => x.platform === p.id);
    const hasCookie = info?.sessionEvidence === "credential_present" || info?.sessionEvidence === "valid";
    return /* @__PURE__ */ React2.createElement("div", { key: p.id, className: "dj-platform-row" }, /* @__PURE__ */ React2.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ React2.createElement("span", { className: `dj-dot ${hasCookie ? "is-ok" : "is-warn"}` }), /* @__PURE__ */ React2.createElement("span", { style: { fontWeight: 500 } }, p.label), /* @__PURE__ */ React2.createElement("span", { style: { fontSize: 11.5, color: "var(--dsw-alias-label-secondary)" } }, info?.sessionEvidence ?? "\u672A\u68C0\u6D4B")), /* @__PURE__ */ React2.createElement("button", { className: "dj-btn is-sm", disabled: loading, onClick: () => void handleLoginPlatform(p.id) }, "\u767B\u5F55 / \u76D1\u542C"));
  }))))));
}

// src/client/index.tsx
var NS = "dsh-jobs";
var inject = ["connection", "slots", "locale", "theme", "layout"];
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
      () => React3.createElement(JobsApp, { callRpc })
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
