const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export const inputClass = `w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs aria-[invalid=true]:border-destructive disabled:opacity-60 ${focusRing}`

export const primaryButtonClass = `inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60 ${focusRing}`

export const secondaryButtonClass = `inline-flex items-center justify-center rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-60 ${focusRing}`

export const dangerButtonClass = `inline-flex items-center justify-center rounded-md border border-destructive bg-card px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive hover:text-destructive-foreground disabled:opacity-60 ${focusRing}`

export const tableWrapperClass =
  'overflow-x-auto rounded-lg border border-border bg-card shadow-sm'

export const tableClass = 'w-full min-w-[40rem] border-collapse text-sm'

export const tableHeadCellClass =
  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground'

export const tableRowClass = 'border-t border-border'

export const tableCellClass = 'px-4 py-3 align-top text-foreground'
