import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2, FileText, Info, Layers, Pencil, Plus, ScanText } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import type { Classification, Requirement, RequirementCategory } from '../types'
import { uid } from '../services/id'
import { Badge, Button, EmptyState, Field, FilterTabs, Modal, PageHeader, Select, TextArea } from '../components/ui'
import { HighlightedText } from '../components/HighlightedText'
import { RequirementCard } from '../components/RequirementCard'
import { analysisSource } from '../services/format'

type Filter = 'all' | Classification
const categories: RequirementCategory[] = ['Scope', 'Functionality', 'Timeline', 'Responsibilities', 'Audience', 'Design', 'Budget', 'Quality']

function RequirementModal({ open, onClose, requirement, onSave }: { open: boolean; onClose: () => void; requirement: Requirement | null; onSave: (requirement: Requirement) => void }) {
  const [description, setDescription] = useState('')
  const [classification, setClassification] = useState<Classification>('confirmed')
  const [category, setCategory] = useState<RequirementCategory>('Scope')
  const [error, setError] = useState('')
  useEffect(() => {
    if (open) {
      setDescription(requirement?.description ?? '')
      setClassification(requirement?.classification ?? 'unclear')
      setCategory(requirement?.category ?? 'Scope')
      setError('')
    }
  }, [open, requirement?.id])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (description.trim().length < 5) { setError('Describe the requirement in at least 5 characters.'); return }
    onSave({ id: requirement?.id ?? uid('req'), description: description.trim(), classification, category, quote: classification === 'missing' ? undefined : requirement?.quote })
    onClose()
  }
  return <Modal open={open} onClose={onClose} title={requirement ? 'Edit requirement' : 'Add a requirement'} description="Keep confirmed items tied to the source. Unclear and missing items are prompts for discussion, not agreed facts.">
    <form onSubmit={submit} className="space-y-5">
      <Field label="Description" htmlFor="req-description" error={error}><TextArea id="req-description" value={description} onChange={e => { setDescription(e.target.value); setError('') }} rows={3} maxLength={500} /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Classification" htmlFor="req-class"><Select id="req-class" value={classification} onChange={e => setClassification(e.target.value as Classification)}><option value="confirmed">Confirmed</option><option value="unclear">Unclear</option><option value="missing">Missing</option></Select></Field><Field label="Category" htmlFor="req-category"><Select id="req-category" value={category} onChange={e => setCategory(e.target.value as RequirementCategory)}>{categories.map(c => <option key={c}>{c}</option>)}</Select></Field></div>
      {requirement?.quote && classification !== 'missing' && <div className="source-quote"><p>Source: “{requirement.quote}”</p></div>}
      {classification === 'missing' && <p className="field-hint">Missing items do not carry a source quotation.</p>}
      <div className="modal-actions"><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">Save requirement</Button></div>
    </form>
  </Modal>
}

export function Analysis() {
  const { project, updateProject, toast, geminiModel } = useProjects()
  const { openNewBrief } = useAppShell()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState<string | undefined>()
  const [editing, setEditing] = useState<Requirement | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const requirements = project?.requirements ?? []
  const counts = useMemo(() => ({ confirmed: requirements.filter(r => r.classification === 'confirmed').length, unclear: requirements.filter(r => r.classification === 'unclear').length, missing: requirements.filter(r => r.classification === 'missing').length }), [requirements])
  const visible = requirements.filter(r => filter === 'all' || r.classification === filter)
  if (!project) return <><PageHeader title="Analysis workspace" /><div className="card"><EmptyState icon={Layers} title="No active brief" description="Create a brief and analyse a request to see source-linked findings." action={<Button variant="primary" onClick={() => openNewBrief()}>New project brief</Button>} /></div></>
  const selectRequirement = (id: string) => {
    setSelected(id)
    window.setTimeout(() => document.getElementById(`source-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30)
  }
  const saveRequirement = (requirement: Requirement) => {
    const exists = requirements.some(r => r.id === requirement.id)
    updateProject(project.id, { requirements: exists ? requirements.map(r => r.id === requirement.id ? requirement : r) : [...requirements, requirement] })
    toast(exists ? 'Requirement updated.' : 'Requirement added.')
  }
  const summary = [
    { id: 'confirmed' as const, label: 'Confirmed', text: 'Explicit in the request', Icon: CheckCircle2, bg: '#edf7f0', color: '#3e8a5c' },
    { id: 'unclear' as const, label: 'Unclear', text: 'Needs a little more detail', Icon: AlertCircle, bg: '#fdf6e7', color: '#a57a28' },
    { id: 'missing' as const, label: 'Missing', text: 'Decisions still to make', Icon: Info, bg: '#f0ecfb', color: '#6d5bd0' },
  ]
  const source = analysisSource(project.analysisProvider, geminiModel)
  return <>
    <PageHeader eyebrow={project.client} title="Analysis workspace" description={`Find the signal in “${project.title}”. Select a finding to see its source in the original request.`} actions={<><Badge tone={source.tone}>{source.label}</Badge><Button onClick={() => navigate('/request')}><Pencil size={15} />Edit request</Button><Button variant="primary" onClick={() => navigate('/brief')} disabled={!requirements.length}>Open project brief<ArrowRight size={15} /></Button></>} />
    {!requirements.length ? <div className="card"><EmptyState icon={ScanText} title="The request is waiting to be reviewed" description="Analyse the request to separate confirmed requirements, unclear details, and missing decisions." action={<Button variant="primary" onClick={() => navigate('/request')}>Go to request input<ArrowRight size={15} /></Button>} /></div> : <>
      <div className="analysis-summary">{summary.map(({ id, label, text, Icon, bg, color }) => <button key={id} type="button" className={`summary-card ${filter === id ? 'active' : ''}`} onClick={() => setFilter(filter === id ? 'all' : id)} aria-pressed={filter === id}><span className="summary-icon" style={{ background: bg, color }}><Icon size={18} aria-hidden /></span><span><span className="block font-display text-xl font-extrabold text-navy">{counts[id]} <span className="text-[13px] font-semibold text-muted">{label}</span></span><span className="mt-0.5 block text-[11px] text-muted">{text}</span></span></button>)}</div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><FilterTabs label="Filter findings" value={filter} onChange={setFilter} options={[{ id: 'all', label: 'All findings', count: requirements.length }, { id: 'confirmed', label: 'Confirmed', count: counts.confirmed }, { id: 'unclear', label: 'Unclear', count: counts.unclear }, { id: 'missing', label: 'Missing', count: counts.missing }]} /><Button size="sm" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={14} />Add requirement</Button></div>
      <div className="analysis-layout">
        <section className="card original-panel"><div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4"><div className="flex items-center gap-2"><FileText size={16} className="text-accent" aria-hidden /><h2 className="section-title">Original request</h2></div><Badge>{project.request.length.toLocaleString()} chars</Badge></div><div className="max-h-[62vh] overflow-y-auto p-5"><HighlightedText text={project.request} requirements={requirements} selectedId={selected} /></div><div className="flex flex-wrap gap-3 border-t border-line px-5 py-3 text-[10.5px] text-muted"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#b9dcc5]" />Confirmed</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-[#ecd49e]" />Unclear</span><span className="ml-auto">Missing items have no source text</span></div></section>
        <section className="space-y-3" aria-label="Analysis findings"><div className="flex items-center justify-between px-1"><h2 className="section-title">{filter === 'all' ? 'All findings' : summary.find(s => s.id === filter)?.label} <span className="font-sans text-xs font-normal text-muted">({visible.length})</span></h2><span className="text-[11px] text-faint">Click a finding to highlight its source</span></div>{visible.length ? visible.map(requirement => <RequirementCard key={requirement.id} requirement={requirement} selected={selected === requirement.id} onSelect={() => selectRequirement(requirement.id)} onEdit={() => { setEditing(requirement); setModalOpen(true) }} />) : <div className="card"><EmptyState icon={CheckCircle2} title="Nothing in this view" description="Try another filter or add a requirement manually." /></div>}<div className="note-box"><Info size={15} aria-hidden /><p>Demo findings are a starting point. Only confirmed items flow into the brief; unclear and missing items become questions.</p></div></section>
      </div>
    </>}
    <RequirementModal open={modalOpen} onClose={() => setModalOpen(false)} requirement={editing} onSave={saveRequirement} />
  </>
}
