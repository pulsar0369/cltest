import type { Project } from '@/payload-types'
import { cn } from '@/lib/cn'

const statusStyles: Record<Project['status'], { label: string; className: string }> = {
  planning: { label: 'Planning', className: 'bg-slate-100 text-slate-700 ring-slate-200' },
  'in-progress': { label: 'In progress', className: 'bg-brand-50 text-brand-700 ring-brand-200' },
  review: { label: 'In review', className: 'bg-amber-50 text-amber-800 ring-amber-200' },
  completed: { label: 'Completed', className: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
}

const formatDate = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
    : null

export function StatusBadge({ status }: { status: Project['status'] }) {
  const style = statusStyles[status] ?? statusStyles.planning
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', style.className)}>
      {style.label}
    </span>
  )
}

export function ProgressBar({ value }: { value: number }) {
  const percent = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-slate-500">Progress</span>
        <span className="font-semibold text-slate-900">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Project progress"
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-fuchsia-500" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const latestUpdates = [...(project.updates ?? [])]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
  const due = formatDate(project.dueDate)

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold text-slate-900">{project.title}</h3>
        <StatusBadge status={project.status} />
      </div>
      {project.summary && <p className="mt-2 leading-relaxed text-slate-600">{project.summary}</p>}

      <div className="mt-6">
        <ProgressBar value={project.progress} />
      </div>

      {due && (
        <p className="mt-4 text-sm text-slate-500">
          Due <time dateTime={project.dueDate ?? undefined}>{due}</time>
        </p>
      )}

      {latestUpdates.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <h4 className="text-sm font-semibold text-slate-900">Latest updates</h4>
          <ol className="mt-3 space-y-3">
            {latestUpdates.map((update, index) => (
              <li key={update.id ?? index} className="text-sm">
                <time dateTime={update.date} className="font-medium text-slate-500">
                  {formatDate(update.date)}
                </time>
                <p className="mt-0.5 text-slate-700">{update.note}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </article>
  )
}
