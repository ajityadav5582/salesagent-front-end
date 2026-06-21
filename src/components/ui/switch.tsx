'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

function Switch({
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  ...props
}: Omit<React.ComponentProps<'input'>, 'type'> & {
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
}) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false)
  const isChecked = checked ?? internalChecked

  return (
    <input
      data-slot="switch"
      type="checkbox"
      role="switch"
      checked={isChecked}
      disabled={disabled}
      className={cn(
        'peer relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-input transition-colors before:absolute before:inset-y-1 before:left-1 before:size-3 before:rounded-full before:bg-background before:transition-transform focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 peer-checked:bg-primary peer-checked:before:translate-x-4',
        isChecked && 'bg-primary',
        className
      )}
      onChange={(event) => {
        const nextChecked = event.target.checked
        setInternalChecked(nextChecked)
        onCheckedChange?.(nextChecked)
      }}
      {...props}
    />
  )
}

export { Switch }
