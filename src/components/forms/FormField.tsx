import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

type BaseProps = {
  label: string
  name: string
  error?: string
  hint?: string
}

type InputProps = BaseProps & { multiline?: false } & Omit<InputHTMLAttributes<HTMLInputElement>, 'name'>
type TextareaProps = BaseProps & { multiline: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'>

const controlClasses = (hasError: boolean) =>
  cn(
    'block w-full rounded-xl border bg-white px-4 py-2.5 text-slate-900 shadow-sm transition placeholder:text-slate-400',
    'focus:ring-4 focus:outline-none',
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
      : 'border-slate-300 focus:border-brand-500 focus:ring-brand-100',
  )

/** A labelled input or textarea with accessible hint and error messages. */
export function FormField(props: InputProps | TextareaProps) {
  const id = `field-${props.name}`
  const errorId = props.error ? `${id}-error` : undefined
  const hintId = props.hint && !props.error ? `${id}-hint` : undefined

  const a11y = {
    id,
    'aria-invalid': props.error ? true : undefined,
    'aria-describedby': [errorId, hintId].filter(Boolean).join(' ') || undefined,
    className: controlClasses(Boolean(props.error)),
  }

  let control: ReactNode
  if (props.multiline) {
    const { label: _label, error: _error, hint: _hint, multiline: _multiline, ...rest } = props
    control = <textarea {...rest} {...a11y} />
  } else {
    const { label: _label, error: _error, hint: _hint, multiline: _multiline, ...rest } = props
    control = <input {...rest} {...a11y} />
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {props.label}
        {props.required && <span className="text-rose-500"> *</span>}
      </label>
      {control}
      {hintId && (
        <p id={hintId} className="mt-1.5 text-sm text-slate-500">
          {props.hint}
        </p>
      )}
      {errorId && (
        <p id={errorId} className="mt-1.5 text-sm text-rose-600">
          {props.error}
        </p>
      )}
    </div>
  )
}
