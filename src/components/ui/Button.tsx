import { ButtonHTMLAttributes, forwardRef, type ComponentProps } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'whatsapp' | 'danger' | 'inverse'
type Size = 'sm' | 'md' | 'lg' | 'icon'

const base =
  'relative inline-flex select-none items-center justify-center whitespace-nowrap rounded-xl font-medium [&_svg]:shrink-0 ' +
  'transition-[background-color,color,border-color,box-shadow,transform] duration-200 ease-out ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-paper ' +
  'disabled:pointer-events-none disabled:opacity-45 active:translate-y-px'

const variants: Record<Variant, string> = {
  // Le vert est réservé à l'action principale d'un écran.
  primary: 'bg-brand-500 text-brand-fg shadow-[inset_0_-1px_0_rgb(0_0_0/0.12)] hover:bg-brand-600 hover:text-white',
  secondary: 'bg-ink-900 text-white hover:bg-ink-700',
  outline: 'border border-ink-900/12 bg-white text-ink-900 shadow-xs hover:border-ink-900/25 hover:bg-surface-paper',
  ghost: 'text-ink-900/75 hover:bg-ink-900/[0.05] hover:text-ink-900',
  whatsapp: 'bg-whatsapp text-white hover:bg-whatsapp-dark',
  danger: 'bg-danger-500 text-white hover:bg-danger-700',
  inverse: 'bg-white text-ink-900 hover:bg-white/90',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 gap-1.5 px-3.5 text-[13px]',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-[52px] gap-2.5 px-6 text-[15px]',
  icon: 'h-10 w-10',
}

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className)
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, disabled, children, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonVariants({ variant, size, className })}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
)
Button.displayName = 'Button'

/** Lien stylé comme un bouton (évite d'imbriquer <button> dans <a>) */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonVariants({ variant, size, className })} {...props} />
}

/** Lien externe stylé comme un bouton */
export function ButtonAnchor({
  variant,
  size,
  className,
  ...props
}: ComponentProps<'a'> & { variant?: Variant; size?: Size }) {
  return <a className={buttonVariants({ variant, size, className })} {...props} />
}
