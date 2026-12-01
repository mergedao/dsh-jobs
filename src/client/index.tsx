/**
 * dsh-jobs — client plugin entry (native DSH Web UI).
 *
 * Mounts:
 *  - `main` (key: 'dsh-jobs'): native master-detail job workbench
 *  - `sidebar.panellist` (id: 'dsh-jobs'): crisp 18px sidebar glyph (no nested button)
 *
 * @module src/client/index
 */

import * as React from 'react'
import cssText from './styles.css'
import { JobsApp, type RpcCaller } from './app'
import { PanelEntry } from './brand-mark'

const NS = 'dsh-jobs'

export const inject = ['connection', 'slots', 'locale', 'theme', 'layout']

function createRpcCaller(ctx: any): RpcCaller {
  return async (method: string, payload?: Record<string, unknown>) => {
    const conn = ctx.get('connection')
    if (!conn?.rpc || typeof conn.rpc.call !== 'function') {
      throw new Error('连接服务尚未就绪')
    }
    // Gateway 的 strict claim 参数 wire 是 `request`：必须包成 { args: { request } }，
    // 否则 args.request 为 undefined，remote 方法收到空请求 → 面板显示「未找到匹配职位」。
    const envelope = await conn.rpc.call('/api', `jobsearch/${method}`, {
      args: { request: payload ?? null },
    })
    if (envelope && envelope.ok === false) throw new Error(envelope.error?.message || '调用失败')
    if (envelope && envelope.ok === true) return envelope.value
    throw new Error('意外的 RPC 响应')
  }
}

export function apply(ctx: any): void {
  const callRpc = createRpcCaller(ctx)

  ctx.effect(() => {
    const styleEl = document.createElement('style')
    styleEl.setAttribute('data-dsh-plugin', NS)
    styleEl.textContent = cssText
    document.head.appendChild(styleEl)
    return () => { styleEl.remove() }
  }, `${NS}: styles`)

  const slots = ctx.get('slots')
  if (slots) {
    ctx.effect(() => slots.inject('main', () => slots.register(
      { name: 'main', key: NS, registrant: NS },
      () => React.createElement(JobsApp, { callRpc }),
    )), `${NS}: main panel`)

    ctx.effect(() => slots.inject('sidebar.panellist', () => slots.register(
      { name: 'sidebar.panellist', id: NS, order: 25, label: () => '找工作', registrant: NS },
      (props: any) => React.createElement(PanelEntry, props),
    )), `${NS}: panel entry`)
  }

  const layout = ctx.get('layout')
  if (layout?.panelInfo?.subscribe && slots) {
    ctx.effect(() => {
      const storageKey = `${NS}.panel-selected.v1`
      let restore = false
      try { restore = sessionStorage.getItem(storageKey) === '1' } catch { /* ignore */ }
      let ready = false
      const remember = () => {
        if (!ready) return
        try {
          sessionStorage.setItem(storageKey, layout.panelInfo.getSnapshot()?.activePanelId === NS ? '1' : '0')
        } catch { /* ignore */ }
      }
      const unsubscribe = layout.panelInfo.subscribe(remember)
      const frame = requestAnimationFrame(() => {
        ready = true
        if (restore && layout.panelInfo.getSnapshot()?.activePanelId == null) {
          try { layout.selectPanel(NS) } catch { /* ignore */ }
        }
        remember()
      })
      return () => { cancelAnimationFrame(frame); unsubscribe() }
    }, `${NS}: panel restore`)
  }
}
