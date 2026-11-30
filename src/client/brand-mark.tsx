/**
 * dsh-jobs — sidebar entry glyph & inline brand mark.
 *
 * Follows DSH's sidebar.panellist contract: the sidebar owns the row <button>,
 * so PanelEntry renders ONLY the crisp 18x18 icon glyph using currentColor.
 */
import * as React from 'react'

export function JobsMark({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <polygon points="15.8 8.2 13.4 13.4 8.2 15.8 10.6 10.6 15.8 8.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.1" fill="var(--dsw-alias-bg-base, #ffffff)" stroke="none" />
    </svg>
  )
}

export function PanelEntry(props: { size?: number }) {
  return (
    <span className="dj-entrymark">
      <JobsMark size={props?.size ?? 18} />
    </span>
  )
}
