/**
 * dsh-jobs — sidebar entry glyph & inline brand mark.
 *
 * Uses the find-jobs skill logo (see src/client/logo.ts). Follows DSH's
 * sidebar.panellist contract: the sidebar owns the row <button>, so
 * PanelEntry renders ONLY the 18x18 glyph.
 */
import * as React from 'react'
import { FIND_JOBS_LOGO } from './logo'

export function JobsMark({ size = 18 }: { size?: number }) {
  return (
    <img
      src={FIND_JOBS_LOGO}
      width={size}
      height={size}
      alt=""
      draggable={false}
      style={{ display: 'block', width: size, height: size, borderRadius: size >= 24 ? Math.round(size * 0.22) : Math.round(size * 0.18) }}
    />
  )
}

export function PanelEntry(props: { size?: number }) {
  return (
    <span className="dj-entrymark">
      <JobsMark size={props?.size ?? 18} />
    </span>
  )
}
