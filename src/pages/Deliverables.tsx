import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import { CheckCheck, Code2, ListChecks, PackageCheck, Pencil, Plus, Trash2 } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import type { Deliverable, DeliverableCategory } from '../types'
import { uid } from '../services/id'
import { Badge, Button, ConfirmModal, EmptyState, Field, FilterTabs, IconButton, Modal, PageHeader, ProgressBar, Select, TextInput } from '../components/ui'

const groups: { id: DeliverableCategory; icon: typeof Pencil; description: string }[] = [
  { id: 'Design', icon: Pencil, description: 'Clarity before pixels.' },
  { id: 'Development', icon: Code2, description: 'The agreed build.' },
  { id: 'Handover', icon: PackageCheck, description: 'A confident finish.' },
]
const categories = groups.map(g => g.id)

function DeliverableModal({ open, onClose, item, onSave, onDelete }: { open: boolean; onClose: () => void; item: Deliverable | null; onSave: (item: Deliverable) => void; onDelete: (id: string) => void }) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<DeliverableCategory>('Design')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  useEffect(() => {
    if (open) { setTitle(item?.title ?? ''); setCategory(item?.category ?? 'Design'); setError('') }
  }, [open, item?.id])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (title.trim().length < 3) { setError('Give the deliverable a clear name (at least 3 characters).'); return }
    onSave({ id: item?.id ?? uid('del'), title: title.trim(), category, completed: item?.completed ?? false })
    onClose()
  }
  return <><Modal open={open} onClose={onClose} title={item ? 'Edit deliverable' : 'Add a deliverable'} description="Keep the checklist aligned with the agreed scope."><form onSubmit={submit} className="space-y-5"><Field label="Deliverable" htmlFor="del-title" error={error}><TextInput id="del-title" value={title} onChange={e => { setTitle(e.target.value); setError('') }} placeholder="e.g. Responsive component library" maxLength={140} autoFocus /></Field><Field label="Category" htmlFor="del-category"><Select id="del-category" value={category} onChange={e => setCategory(e.target.value as DeliverableCategory)}>{categories.map(c => <option key={c}>{c}</option>)}</Select></Field><div className="modal-actions">{item && <Button type="button" variant="ghost" className="mr-auto text-red-500" onClick={() => setConfirmDelete(true)}><Trash2 size={14} />Delete</Button>}<Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">Save deliverable</Button></div></form></Modal><ConfirmModal open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={() => { if (item) { onDelete(item.id); onClose() } }} title="Delete this deliverable?" description={`“${item?.title}” will be removed from the checklist.`} confirmLabel="Delete" danger /></>
}

export function Deliverables() {
  const { project, updateProject, toast } = useProjects()
  const { openNewBrief } = useAppShell()
  const [filter, setFilter] = useState<'all' | DeliverableCategory>('all')
  const [hideDone, setHideDone] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Deliverable | null>(null)
  if (!project) return <><PageHeader title="Deliverables" /><div className="card"><EmptyState icon={ListChecks} title="No active brief" description="Create a brief to track its deliverables." action={<Button variant="primary" onClick={() => openNewBrief()}>New project brief</Button>} /></div></>
  const items = project.deliverables
  const done = items.filter(d => d.completed).length
  const progress = items.length ? Math.round(done / items.length * 100) : 0
  const visible = items.filter(d => (filter === 'all' || d.category === filter) && (!hideDone || !d.completed))
  const save = (item: Deliverable) => {
    const exists = items.some(d => d.id === item.id)
    updateProject(project.id, { deliverables: exists ? items.map(d => d.id === item.id ? item : d) : [...items, item] })
    toast(exists ? 'Deliverable updated.' : 'Deliverable added.')
  }
  const remove = (id: string) => { updateProject(project.id, { deliverables: items.filter(d => d.id !== id) }); toast('Deliverable removed.') }
  const toggle = (id: string) => updateProject(project.id, { deliverables: items.map(d => d.id === id ? { ...d, completed: !d.completed } : d) })
  return <>
    <PageHeader eyebrow={project.client} title="Deliverables checklist" description="A shared definition of done. Check off the work, edit the details, and keep handover in sight." actions={<Button variant="primary" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={16} />Add deliverable</Button>} />
    <section className="card deliverable-hero mb-6"><div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="section-title">Progress, at a glance</h2><Badge tone={progress === 100 && items.length ? 'green' : 'violet'}>{done} of {items.length} complete</Badge></div><p className="mt-2 max-w-lg text-[12.5px] leading-6 text-muted">This is a suggested checklist, not a promise of scope. Edit it to match what you and the client actually agree.</p><ProgressBar value={progress} label="Overall deliverable completion" className="mt-5 max-w-xl" /><div className="mt-3 flex flex-wrap gap-4 text-[11px] text-muted">{groups.map(group => <span key={group.id}>{group.id}: {items.filter(d => d.category === group.id && d.completed).length}/{items.filter(d => d.category === group.id).length}</span>)}</div></div><div className="progress-ring" style={{ '--progress': progress } as CSSProperties} role="img" aria-label={`${progress}% complete`}><span className="progress-ring-inner">{progress}%</span></div></section>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><FilterTabs label="Filter deliverable categories" value={filter} onChange={setFilter} options={[{ id: 'all', label: 'All', count: items.length }, ...categories.map(c => ({ id: c, label: c, count: items.filter(d => d.category === c).length }))]} /><button type="button" className="flex items-center gap-2.5 text-xs font-medium text-muted" role="switch" aria-checked={hideDone} onClick={() => setHideDone(!hideDone)}><span className={`toggle ${hideDone ? 'on' : ''}`} aria-hidden />Hide completed</button></div>
    {!items.length ? <div className="card"><EmptyState icon={ListChecks} title="No deliverables yet" description="Add the first deliverable, or analyse the request to generate a suggested checklist." action={<Button variant="primary" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={16} />Add deliverable</Button>} /></div> : !visible.length ? <div className="card"><EmptyState icon={CheckCheck} title="All clear in this view" description={hideDone ? 'Everything here is complete. Turn off “Hide completed” to see it.' : 'No deliverables in this category yet.'} action={<Button onClick={() => { setFilter('all'); setHideDone(false) }}>Show all deliverables</Button>} /></div> : <div className="space-y-5">{groups.map(({ id, icon: Icon, description }) => {
      const groupItems = visible.filter(d => d.category === id)
      if (!groupItems.length) return null
      return <section key={id} className="card deliverable-group"><header className="deliverable-group-head"><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f0ecfb] text-accent"><Icon size={15} aria-hidden /></span><div><h2 className="text-[13px] font-bold text-navy">{id}</h2><p className="text-[11px] text-muted">{description}</p></div></div><Badge>{groupItems.filter(d => d.completed).length}/{groupItems.length} done</Badge></header><div>{groupItems.map(item => <div key={item.id} className="deliverable-row"><input type="checkbox" className="check-input" id={`del-${item.id}`} checked={item.completed} onChange={() => toggle(item.id)} aria-label={`Mark ${item.title} ${item.completed ? 'incomplete' : 'complete'}`} /><label htmlFor={`del-${item.id}`} className={`deliverable-title ${item.completed ? 'done' : ''}`}>{item.title}</label><IconButton label={`Edit ${item.title}`} onClick={() => { setEditing(item); setModalOpen(true) }}><Pencil size={14} /></IconButton></div>)}</div></section>
    })}</div>}
    <DeliverableModal open={modalOpen} onClose={() => setModalOpen(false)} item={editing} onSave={save} onDelete={remove} />
  </>
}
