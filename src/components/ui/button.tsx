import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const variants = {
  primary: 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active',
  secondary: 'border-border bg-card text-foreground hover:border-primary/30 hover:bg-primary-soft hover:text-primary active:bg-primary-soft',
}

type Variant = keyof typeof variants

export function buttonVariants(variant: Variant = 'primary', className?: string) {
  return cn(
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold motion-safe:transition-colors disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    className,
  )
}

export function Button({
  variant,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
  return <button type={type} className={buttonVariants(variant, className)} {...props} />
}
