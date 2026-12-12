/** The result a form's server action sends back to the browser. */
export type FormState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string>
  /** Submitted values, so the form keeps what the user typed after an error. Never includes passwords. */
  values?: Record<string, string>
}

export const initialFormState: FormState = { status: 'idle' }
