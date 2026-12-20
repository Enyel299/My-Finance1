import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'quiet'
  loading?: boolean
}

export function Button({ variant = 'primary', loading, className = '', children, disabled, ...rest }: ButtonProps) {
  const base =
    'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-field px-5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60'
  const styles =
    variant === 'primary'
      ? 'bg-brand text-brand-ink hover:opacity-90'
      : 'bg-raised text-ink hover:bg-line/60'
  return (
    <button className={`${base} ${styles} ${className}`} disabled={disabled || loading} {...rest}>
      {loading ? 'Un momento…' : children}
    </button>
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field({ label, hint, className = '', ...rest }, ref) {
  const id = useId()
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        className={`min-h-[48px] w-full rounded-field border border-line bg-surface px-4 text-base placeholder:text-muted/70 ${className}`}
        {...rest}
      />
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
})

export function Notice({ tone, children }: { tone: 'error' | 'success'; children: ReactNode }) {
  const color = tone === 'error' ? 'border-loss/40 bg-loss/10 text-loss' : 'border-gain/40 bg-gain/10 text-gain'
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-field border px-4 py-3 text-sm font-medium ${color}`}>
      {children}
    </p>
  )
}
