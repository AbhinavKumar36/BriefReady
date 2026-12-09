import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { AlertCircle, Check, CheckCircle2, Info, LoaderCircle, X, type LucideIcon } from 'lucide-react'
import type { Classification, ProjectStatus } from '../types'
import { useProjects } from '../context/ProjectContext'

export function Button({ variant = 'secondary', size = 'md', loading, className = '', children, disabled, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'sm' | 'md'; loading?: boolean }) {
  return <button className={`btn btn-${variant} btn-${size} ${className}`} disabled={disabled || loading} {...props}>{loading && <LoaderCircle size={16} className="animate-spin" aria-hidden />}{children}</button>
}
export function IconButton({ label, className = '', children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button type="button" aria-label={label} title={label} className={`icon-btn ${className}`} {...props}>{children}</button>
}
export function Badge({ tone = 'neutral', children, className = '' }: { tone?: 'neutral' | 'violet' | 'green' | 'amber' | 'red' | 'blue'; children: ReactNode; className?: string }) {
  return <span className={`badge badge-${tone} ${className}`}>{children}</span>
}
export function ClassificationBadge({ value }: { value: Classification }) {
  const map = { confirmed: { tone: 'green' as const, label: 'Confirmed', Icon: CheckCircle2 }, unclear: { tone: 'amber' as const, label: 'Unclear', Icon: AlertCircle }, missing: { tone: 'violet' as const, label: 'Missing', Icon: Info } }
  const { tone, label, Icon } = map[value]
  return <Badge tone={tone}><Icon size={12} aria-hidden />{label}</Badge>
}
export function StatusBadge({ status }: { status: ProjectStatus }) {
  return <Badge tone={status === 'Draft' ? 'neutral' : status === 'In review' ? 'amber' : 'green'}><span className="status-dot" />{status}</Badge>
}
export function ProgressBar({ value, label, className = '' }: { value: number; label: string; className?: string }) {
  const safe = Math.max(0, Math.min(100, value))
  return <div className={`progress-track ${className}`} role="progressbar" aria-valuenow={Math.round(safe)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><div className="progress-fill" style={{ width: `${safe}%` }} /></div>
}
export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return <header className="page-header"><div className="min-w-0">{eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}<h1 className="page-title">{title}</h1>{description && <p className="page-description">{description}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</header>
}
export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={26} strokeWidth={1.6} aria-hidden /></div><h3 className="mt-4 font-display text-lg font-bold text-navy">{title}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>{action && <div className="mt-6">{action}</div>}</div>
}
export function FilterTabs<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string; count?: number }[]; value: T; onChange: (id: T) => void; label: string }) {
  return <div className="filter-tabs" role="group" aria-label={label}>{options.map(option => <button key={option.id} type="button" aria-pressed={value === option.id} className={`filter-tab ${value === option.id ? 'active' : ''}`} onClick={() => onChange(option.id)}>{option.label}{option.count !== undefined && <span className="filter-count">{option.count}</span>}</button>)}</div>
}
export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return <div className="field"><label className="field-label" htmlFor={htmlFor}>{label}</label>{children}{hint && !error && <p className="field-hint">{hint}</p>}{error && <p className="field-error" role="alert"><AlertCircle size={13} aria-hidden />{error}</p>}</div>
}
export function TextInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) { return <input className={`input ${className}`} {...props} /> }
export function TextArea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className={`input textarea ${className}`} {...props} /> }
export function Select({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) { return <select className={`input select ${className}`} {...props}>{children}</select> }

export function Modal({ open, onClose, title, description, children, wide = false }: { open: boolean; onClose: () => void; title: string; description?: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return <dialog ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === ref.current) { const rect = ref.current.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose() } }}>
    <div className="modal-head"><div><h2 id={titleId} className="font-display text-lg font-bold text-navy">{title}</h2>{description && <p id={descriptionId} className="mt-1.5 text-sm leading-6 text-muted">{description}</p>}</div><IconButton label="Close dialog" onClick={onClose}><X size={18} /></IconButton></div>
    <div className="modal-body">{children}</div>
  </dialog>
}
export function ConfirmModal({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', danger = false }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description: string; confirmLabel?: string; danger?: boolean }) {
  return <Modal open={open} onClose={onClose} title={title} description={description}><div className="modal-actions"><Button onClick={onClose}>Cancel</Button><Button variant={danger ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Button></div></Modal>
}
export function ToastViewport() {
  const { toasts, dismissToast } = useProjects()
  return <div className="toast-viewport" aria-live="polite" aria-atomic="false">{toasts.map(toast => <div key={toast.id} className={`toast toast-${toast.tone}`} role="status">{toast.tone === 'error' ? <AlertCircle size={17} /> : toast.tone === 'info' ? <Info size={17} /> : <Check size={17} />}<span>{toast.message}</span><IconButton label="Dismiss notification" onClick={() => dismissToast(toast.id)}><X size={14} /></IconButton></div>)}</div>
}
