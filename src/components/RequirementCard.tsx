import { Pencil, Quote } from 'lucide-react'
import type { Requirement } from '../types'
import { Badge, ClassificationBadge, IconButton } from './ui'

export function RequirementCard({ requirement, selected, onSelect, onEdit }: { requirement: Requirement; selected: boolean; onSelect: () => void; onEdit: () => void }) {
  return <article className={`requirement-card ${selected ? 'selected' : ''}`} data-testid="requirement-card">
    <div className="flex items-start justify-between gap-3"><div className="flex flex-wrap items-center gap-2"><ClassificationBadge value={requirement.classification} /><Badge>{requirement.category}</Badge></div><IconButton label={`Edit requirement: ${requirement.description}`} onClick={onEdit}><Pencil size={14} /></IconButton></div>
    <button type="button" className="requirement-select" onClick={onSelect} aria-pressed={selected}><h3 className="mt-3 text-[14px] font-semibold leading-6 text-navy">{requirement.description}</h3></button>
    {requirement.quote ? <div className="source-quote"><Quote size={13} aria-hidden /><p>“{requirement.quote}”</p></div> : <p className="mt-3 text-xs italic text-muted">Not mentioned in the request · added during review</p>}
  </article>
}
