/**
 * dsh-jobs — client plugin entry (native DSH Web UI).
 *
 * Mounts:
 *  - `main` (key: 'dsh-jobs'): full native job-search & tracking workbench
 *  - `sidebar.panellist` (id: 'dsh-jobs'): sidebar entry icon
 *
 * @module src/client/index
 */

import * as React from 'react'
import cssText from './styles.css'
import { JobsApp, type RpcCaller } from './app'

const NS = 'dsh-jobs'

export const inject = ['connection', 'slots', 'locale', 'theme', 'layout']

function createRpcCaller(ctx: any): RpcCaller {
  return async (method: string, payload?: Record<string, unknown>) => {
    const conn = ctx.get('connection')
    if (!conn) throw new Error('连接服务尚未就绪')
    const fullMethod = `jobs.${method}`
    if (typeof conn.call === 'function') return conn.call(fullMethod, payload ?? {})
    if (typeof conn.request === 'function') return conn.request(fullMethod, payload ?? {})
    if (typeof conn.rpc === 'function') return conn.rpc(fullMethod, payload ?? {})
    const remote = conn.remote?.jobs
    if (remote && typeof remote[method] === 'function') return remote[method](payload ?? {})
    throw new Error(`无法调用远端方法 ${fullMethod}`)
  }
}

function PanelEntry(props: any) {
  return React.createElement(
    'button',
    {
      type: 'button',
      className: 'dsh-jobs-entry-btn',
      title: '找工作工作台 (dsh-jobs)',
      onClick: props?.onClick,
    },
    React.createElement(
      'svg',
      {
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
      React.createElement('rect', { x: 3, y: 7, width: 18, height: 13, rx: 2 }),
      React.createElement('path', { d: 'M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' }),
      React.createElement('path', { d: 'M3 12h18' }),
    ),
  )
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
