import * as React from 'react'
import { cn } from '../../lib/utils'

type BadgeProps = React.HTMLAttributes<HTMLSpanElement> & {
  tone?: 'blue' | 'green' | 'orange' | 'red' | 'muted'
}

const tones = {
  blue: 'border-[#00E5FF]/20 bg-[#00E5FF]/10 text-[#BAE6FD]',
  green: 'border-[#00FF66]/20 bg-[#00FF66]/10 text-[#BBF7D0]',
  orange: 'border-amber-400/20 bg-amber-500/10 text-amber-100',
  red: 'border-rose-400/20 bg-rose-500/10 text-rose-100',
  muted: 'border-white/10 bg-white/[0.055] text-slate-300'
}

export function Badge({ className, tone = 'muted', ...props }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold', tones[tone], className)}
      {...props}
    />
  )
}
