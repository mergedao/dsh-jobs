/**
 * dsh-jobs — client plugin entry (native DSH Web UI).
 *
 * Mounts:
 *  - `main` (key: 'dsh-jobs'): native master-detail job workbench
 *  - `sidebar.panellist` (id: 'dsh-jobs'): sidebar glyph using the find-jobs logo
 *
 * @module src/client/index
 */

import * as React from 'react'
import cssText from './styles.css'
import { JobsApp, PanelBoundary, type RpcCaller, type SessionOpener } from './app'
import { PanelEntry } from './brand-mark'

const NS = 'dsh-jobs'

export const inject = ['connection', 'slots', 'locale', 'theme', 'layout', 'uiWorkspace']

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

/** 打开一个新的 DSH 会话，并把岗位上下文预填到输入框，用户可直接发消息开始聊。 */
function createSessionOpener(ctx: any): SessionOpener {
  const uiWorkspace = ctx.get('uiWorkspace')
  if (!uiWorkspace || typeof uiWorkspace.startSession !== 'function') {
    throw new Error('会话服务不可用')
  }
  return (prompt: string) => {
    uiWorkspace.startSession(undefined, { prompt, whenDraftExists: 'replace' })
  }
}

export function apply(ctx: any): void {
  const callRpc = createRpcCaller(ctx)
  let openSession: SessionOpener | undefined
  try {
    openSession = createSessionOpener(ctx)
  } catch { /* 会话服务缺席时，面板照常使用，只是不显示「打开会话」 */ }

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
      () => React.createElement(
        PanelBoundary,
        null,
        React.createElement(JobsApp, { callRpc, openSession }),
      ),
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
