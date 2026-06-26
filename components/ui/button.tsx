import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#00FF66] text-[#041024] shadow-[0_0_28px_rgba(0,255,102,0.2)] hover:bg-[#25ff7b]',
        secondary: 'border border-white/10 bg-white/[0.055] text-slate-100 hover:border-[#00E5FF]/30 hover:bg-[#00E5FF]/10',
        danger: 'border border-rose-400/20 bg-rose-500/10 text-rose-100 hover:bg-rose-500/15',
        ghost: 'text-slate-300 hover:bg-white/[0.055] hover:text-white'
      },
      size: {
        default: 'h-11',
        sm: 'h-9 rounded-lg px-3 text-xs',
        lg: 'h-12 rounded-2xl px-5'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
