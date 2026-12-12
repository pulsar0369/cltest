export function Logo({ siteName }: { siteName: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold text-white shadow-sm"
      >
        {siteName.charAt(0).toUpperCase()}
      </span>
      <span className="text-lg font-semibold tracking-tight text-slate-900">{siteName}</span>
    </span>
  )
}
