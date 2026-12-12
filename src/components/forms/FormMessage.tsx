import type { FormState } from '@/actions/types'
import { cn } from '@/lib/cn'

/** Announces a form's overall success or error message to screen readers. */
export function FormMessage({ state }: { state: FormState }) {
  if (!state.message) return null

  const isSuccess = state.status === 'success'
  return (
    <p
      role={isSuccess ? 'status' : 'alert'}
      className={cn(
        'rounded-xl px-4 py-3 text-sm font-medium',
        isSuccess ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200' : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200',
      )}
    >
      {state.message}
    </p>
  )
}
