import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, CheckCircle2, Database, FileText, FolderOpen, Keyboard, Layers, MessageCircleQuestion, Plus, RotateCcw, Search, ShieldCheck, Sparkles } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import { relativeTime } from '../services/format'
import { Button, ConfirmModal, EmptyState, Field, Modal, Select, StatusBadge, TextInput } from './ui'

export function NewBriefModal() {
  const { modal, sampleId, closeModal } = useAppShell()
  const { createProject, toast, templates } = useProjects()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [client, setClient] = useState('')
  const [template, setTemplate] = useState('blank')
  const [error, setError] = useState('')
  useEffect(() => {
    if (modal === 'new') {
      const sample = templates.find(s => s.id === sampleId)
      setTemplate(sampleId)
      setTitle(sample?.title ?? '')
      setClient(sample?.client ?? '')
      setError('')
    }
  }, [modal, sampleId, templates])
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (title.trim().length < 2) { setError('Give the brief a name with at least 2 characters.'); return }
    const sample = templates.find(s => s.id === template)
    try { await createProject(title.trim(), client.trim(), sample?.request ?? '', sample?.accent) }
    catch (error) { setError(error instanceof Error ? error.message : 'Could not create the brief.'); return }
    closeModal()
    navigate('/request')
    toast(sample ? 'Sample brief created. Review the request, then run analysis.' : 'New brief created. Start with the project request.')
  }
  return <Modal open={modal === 'new'} onClose={closeModal} title="Start a new brief" description="A little structure now saves a lot of back-and-forth later.">
    <form onSubmit={submit} className="space-y-5">
      <Field label="Project name" htmlFor="new-title" error={error}><TextInput id="new-title" autoFocus placeholder="e.g. Client portal" value={title} onChange={e => { setTitle(e.target.value); setError('') }} maxLength={80} required /></Field>
      <Field label="Client or team" htmlFor="new-client" hint="Optional — you can confirm this later."><TextInput id="new-client" placeholder="e.g. Orbit Studio" value={client} onChange={e => setClient(e.target.value)} maxLength={80} /></Field>
      <Field label="Start with" htmlFor="new-template"><Select id="new-template" value={template} onChange={e => { const next = e.target.value; setTemplate(next); const sample = templates.find(s => s.id === next); if (sample) { setTitle(sample.title); setClient(sample.client) } }}><option value="blank">A blank request</option>{templates.map(sample => <option key={sample.id} value={sample.id}>{sample.title} — sample request</option>)}</Select></Field>
      <div className="note-box"><ShieldCheck size={16} aria-hidden /><p>Saved to the BriefReady SQLite database on this server.</p></div>
      <div className="modal-actions"><Button type="button" onClick={closeModal}>Cancel</Button><Button type="submit" variant="primary"><Plus size={16} />Create brief</Button></div>
    </form>
  </Modal>
}

export function GuideModal() {
  const { modal, closeModal, openNewBrief } = useAppShell()
  const steps = [
    { icon: FileText, title: 'Start with the request', text: 'Paste the client’s words, or load a sample. Keep the original intact.' },
    { icon: Layers, title: 'Separate facts from questions', text: 'Review confirmed, unclear, and missing requirements. Edit anything that needs nuance.' },
    { icon: CheckCircle2, title: 'Shape the brief', text: 'Only confirmed requirements feed the document. Unresolved fields stay “To be confirmed”.' },
    { icon: MessageCircleQuestion, title: 'Close the loop', text: 'Track deliverables and copy prioritised clarification questions for the client.' },
  ]
  return <Modal open={modal === 'guide'} onClose={closeModal} title="A clearer start, in four steps" description="BriefReady helps you turn a rough request into a conversation-ready brief." wide>
    <div className="grid gap-4 sm:grid-cols-2">{steps.map(({ icon: Icon, title, text }, index) => <div key={title} className="guide-step"><span className="step-number">0{index + 1}</span><Icon size={20} className="text-accent" aria-hidden /><h3 className="mt-3 font-display text-sm font-bold text-navy">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{text}</p></div>)}</div>
    <div className="note-box mt-5"><Sparkles size={16} aria-hidden /><p><strong>Rule-based analysis, not live AI.</strong> The sample portal uses seeded findings. Other requests use server-side keyword and sentence rules. Review every finding before treating it as agreed.</p></div>
    <div className="modal-actions"><Button onClick={closeModal}>Got it</Button><Button variant="primary" onClick={() => { closeModal(); openNewBrief('portal') }}>Try the sample<ArrowRight size={16} /></Button></div>
  </Modal>
}

export function WorkspaceModal() {
  const { modal, closeModal } = useAppShell()
  const { projects, activeId, setActiveId, resetDemo, toast, connectionError } = useProjects()
  const [confirmReset, setConfirmReset] = useState(false)
  const navigate = useNavigate()
  return <>
    <Modal open={modal === 'workspace'} onClose={closeModal} title="Your workspace" description="Switch between project briefs or restore the starter records.">
      <div className="space-y-2">{projects.map(project => <button key={project.id} type="button" className={`workspace-project ${project.id === activeId ? 'active' : ''}`} onClick={() => { setActiveId(project.id); closeModal(); navigate(project.requirements.length ? '/analysis' : '/request') }}><span className={`project-avatar avatar-${project.accent}`}>{project.title.slice(0, 1)}</span><span className="min-w-0 flex-1 text-left"><span className="block truncate text-sm font-semibold text-navy">{project.title}</span><span className="block text-xs text-muted">{project.client} · {relativeTime(project.updatedAt)}</span></span>{project.id === activeId ? <Check size={17} className="text-accent" /> : <StatusBadge status={project.status} />}</button>)}</div>
      {!projects.length && <EmptyState icon={FolderOpen} title="No briefs yet" description="Create a brief to start a clearer project conversation." />}
      <div className="note-box mt-5"><Database size={16} aria-hidden /><p>{connectionError ? `Database connection issue: ${connectionError}` : 'Saved in the BriefReady SQLite database on this server.'}</p></div>
      <div className="modal-actions"><Button onClick={() => setConfirmReset(true)}><RotateCcw size={15} />Restore starter data</Button><Button variant="primary" onClick={closeModal}>Done</Button></div>
    </Modal>
      <ConfirmModal open={confirmReset} onClose={() => setConfirmReset(false)} onConfirm={async () => { await resetDemo(); closeModal(); navigate('/'); toast('Seeded workspace restored.') }} title="Reset the workspace?" description="This replaces all current briefs in the database with the original seed projects. Export anything you want to keep first." confirmLabel="Reset workspace" danger />
  </>
}

const pages = [
  { title: 'Overview', path: '/', icon: FolderOpen },
  { title: 'Request input', path: '/request', icon: FileText },
  { title: 'Analysis workspace', path: '/analysis', icon: Layers },
  { title: 'Project brief', path: '/brief', icon: CheckCircle2 },
  { title: 'Deliverables', path: '/deliverables', icon: Check },
  { title: 'Clarification questions', path: '/questions', icon: MessageCircleQuestion },
]

export function CommandPalette() {
  const { modal, closeModal } = useAppShell()
  const { projects, setActiveId } = useProjects()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (modal === 'command') setQuery('') }, [modal])
  const results = useMemo(() => {
    const q = query.toLowerCase().trim()
    return [
      ...pages.filter(page => page.title.toLowerCase().includes(q)).map(page => ({ id: page.path, title: page.title, subtitle: 'Page', icon: page.icon, action: () => navigate(page.path) })),
      ...projects.filter(project => `${project.title} ${project.client}`.toLowerCase().includes(q)).map(project => ({ id: project.id, title: project.title, subtitle: project.client, icon: FolderOpen, action: () => { setActiveId(project.id); navigate(project.requirements.length ? '/analysis' : '/request') } })),
    ]
  }, [query, projects, navigate, setActiveId])
  const select = (action: () => void) => { action(); closeModal() }
  return <Modal open={modal === 'command'} onClose={closeModal} title="Find your next step" description="Search pages and project briefs.">
    <div className="relative"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden /><TextInput autoFocus aria-label="Search pages and briefs" placeholder="Search pages and briefs…" value={query} onChange={e => setQuery(e.target.value)} className="pl-10" onKeyDown={event => { const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('button'); if (!buttons?.length) return; if (event.key === 'ArrowDown') { event.preventDefault(); buttons[0].focus() } if (event.key === 'Enter') { event.preventDefault(); select(results[0].action) } }} /></div>
    <div ref={listRef} className="mt-4 max-h-80 space-y-1 overflow-y-auto" onKeyDown={event => { const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []); const index = buttons.indexOf(document.activeElement as HTMLButtonElement); if (event.key === 'ArrowDown') { event.preventDefault(); buttons[(index + 1) % buttons.length]?.focus() } if (event.key === 'ArrowUp') { event.preventDefault(); if (index <= 0) listRef.current?.parentElement?.querySelector<HTMLInputElement>('input')?.focus(); else buttons[index - 1]?.focus() } }}>
      {results.map(result => <button key={result.id} type="button" className="command-result" onClick={() => select(result.action)}><result.icon size={17} className="text-muted" aria-hidden /><span className="flex-1 text-left"><span className="block text-sm font-medium text-navy">{result.title}</span><span className="block text-xs text-muted">{result.subtitle}</span></span><ArrowRight size={15} className="text-muted" aria-hidden /></button>)}
      {!results.length && <p className="py-8 text-center text-sm text-muted">No matches. Try a project name or a page.</p>}
    </div>
    <p className="mt-4 flex items-center gap-2 text-xs text-muted"><Keyboard size={14} aria-hidden />Arrow keys to move · Enter to open · Esc to close</p>
  </Modal>
}
