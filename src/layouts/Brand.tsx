import { Swords } from 'lucide-react'
import { Link } from 'react-router'

export function Brand({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Swords size={19} aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight">BladeX</span>
    </Link>
  )
}
