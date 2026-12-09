import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCircle2, Copy, FileText, FolderOpen, Globe, Layers, MessageCircleQuestion, Monitor, MoreHorizontal, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import type { Project } from '../types'
import { relativeTime } from '../services/format'
import { Badge, Button, ConfirmModal, EmptyState, Field, FilterTabs, IconButton, Modal, ProgressBar, StatusBadge, TextInput } from '../components/ui'

function ManageProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { updateProject, duplicateProject, deleteProject, toast } = useProjects()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (project) { setTitle(project.title); setError('') } }, [project?.id])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!project) return
    if (title.trim().length < 2) { setError('Use at least 2 characters.'); return }
    updateProject(project.id, { title: title.trim() })
    toast('Brief renamed.')
    onClose()
  }
  return <>
    <Modal open={!!project} onClose={onClose} title="Manage brief" description={project ? `${project.client} · ${project.status}` : undefined}>
      {project && <form onSubmit={submit} className="space-y-5">
        <Field label="Project name" htmlFor="manage-title" error={error}><TextInput id="manage-title" value={title} onChange={e => { setTitle(e.target.value); setError('') }} placeholder={project.title} maxLength={80} /></Field>
        <div className="flex flex-wrap gap-2"><Button type="button" onClick={async () => { try { const copy = await duplicateProject(project.id); if (copy) { toast('Brief duplicated.'); onClose(); navigate(copy.requirements.length ? '/analysis' : '/request') } } catch { toast('Could not duplicate the brief.', 'error') } }}><Copy size={15} />Duplicate</Button><Button type="button" variant="ghost" className="text-red-500" onClick={() => setConfirmDelete(true)}><Trash2 size={15} />Delete brief</Button></div>
        <div className="modal-actions"><Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">Save name</Button></div>
      </form>}
    </Modal>
    <ConfirmModal open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={async () => { if (project) { try { await deleteProject(project.id); toast('Brief deleted.'); onClose() } catch { toast('Could not delete the brief.', 'error') } } }} title="Delete this brief?" description={`“${project?.title}” and its analysis, checklist, and questions will be removed from the database. This cannot be undone.`} confirmLabel="Delete brief" danger />
  </>
}

export function Dashboard() {
  const { projects, project, templates, setActiveId } = useProjects()
  const { openNewBrief } = useAppShell()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<'all' | 'In review' | 'Draft'>('all')
  const [managed, setManaged] = useState<Project | null>(null)
  const visible = projects.filter(p => filter === 'all' || p.status === filter)
  const openQuestions = projects.reduce((sum, p) => sum + p.questions.filter(q => !q.resolved).length, 0)
  const done = project?.deliverables.filter(d => d.completed).length ?? 0
  const total = project?.deliverables.length ?? 0
  const progress = total ? Math.round(done / total * 100) : 0
  const openProject = (p: Project) => { setActiveId(p.id); navigate(p.requirements.length ? '/analysis' : '/request') }
  const templateIcons = [Monitor, Globe, CalendarDays]
  const steps = project ? [
    { label: 'Capture the request', done: !!project.request.trim(), to: '/request' },
    { label: 'Review the analysis', done: project.requirements.length > 0, to: project.requirements.length ? '/analysis' : '/request' },
    { label: 'Shape the project brief', done: Object.values(project.sections).some(items => items.some(item => item !== 'To be confirmed')), to: '/brief' },
    { label: 'Prepare client questions', done: project.questions.length > 0 && project.questions.every(q => q.resolved), to: '/questions' },
  ] : []
  return <div className="space-y-7">
    <section className="welcome-hero">
      <div className="relative z-10">
        <p className="eyebrow mb-4 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent" />Your project workspace</p>
        <h1 className="hero-title">Good projects start<br className="hidden sm:block" /> with a clear brief.</h1>
        <p className="hero-copy">Turn scattered requests into shared understanding. Capture the ask, spot the gaps, and build a brief your client can say yes to.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button variant="primary" onClick={() => openNewBrief()}><Plus size={17} />New project brief</Button><Button onClick={() => openNewBrief('portal')}><Sparkles size={16} />Explore a sample</Button></div>
        <ol aria-label="BriefReady workflow" className="mt-6 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-muted"><li className="rounded-full border border-line bg-white/75 px-3 py-1.5">01 · Request</li><ArrowRight size={13} aria-hidden /><li className="rounded-full border border-line bg-white/75 px-3 py-1.5">02 · Analysis</li><ArrowRight size={13} aria-hidden /><li className="rounded-full border border-line bg-white/75 px-3 py-1.5">03 · Brief</li><ArrowRight size={13} aria-hidden /><li className="rounded-full border border-line bg-white/75 px-3 py-1.5">04 · Questions</li></ol>
      </div>
      <div className="hero-art" aria-hidden>
        <div className="art-doc">
          <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f0ecfb] text-accent"><FileText size={16} /></span><div><p className="text-[12px] font-bold text-navy">{project?.title ?? 'No active brief'}</p><p className="text-[9px] text-faint">{project?.client ?? 'Create a project brief'}</p></div></div>
          <div className="mt-5 flex items-center justify-between"><span className="text-[9px] font-bold uppercase tracking-wider text-faint">Requirements</span><Badge tone="violet">{project?.requirements.length ?? 0} findings</Badge></div>
          <div className="art-line w-full" /><div className="art-line w-[86%]" /><div className="art-line w-[64%]" />
          <div className="mt-5 space-y-2.5"><div className="flex items-center gap-2 text-[10px] text-muted"><CheckCircle2 size={13} className="text-[#3e8a5c]" />{project?.requirements.filter(item => item.classification === 'confirmed').length ?? 0} confirmed requirements</div><div className="flex items-center gap-2 text-[10px] text-muted"><Layers size={13} className="text-[#a57a28]" />{project?.requirements.filter(item => item.classification === 'unclear').length ?? 0} need a little clarity</div><div className="flex items-center gap-2 text-[10px] text-muted"><MessageCircleQuestion size={13} className="text-accent" />{project?.requirements.filter(item => item.classification === 'missing').length ?? 0} decisions to make</div></div>
          <div className="mt-5 border-t border-line pt-3"><div className="flex justify-between text-[9px] text-faint"><span>Confirmed findings</span><span>{project?.requirements.length ? `${Math.round(project.requirements.filter(item => item.classification === 'confirmed').length / project.requirements.length * 100)}%` : 'Not analysed'}</span></div><ProgressBar value={project?.requirements.length ? Math.round(project.requirements.filter(item => item.classification === 'confirmed').length / project.requirements.length * 100) : 0} label="Confirmed findings" className="mt-2 h-1" /></div>
        </div>
        <span className="art-chip art-chip-one"><CheckCircle2 size={14} />Confirmed, not assumed</span>
        <span className="art-chip art-chip-two"><MessageCircleQuestion size={14} />The right questions, earlier</span>
      </div>
    </section>

    <section className="stats-strip" aria-label="Workspace statistics">
      <div className="stat"><span className="stat-icon"><FolderOpen size={19} aria-hidden /></span><div><p className="stat-value">{projects.length}</p><p className="stat-label">Project briefs</p></div></div>
      <div className="stat"><span className="stat-icon" style={{ background: '#fdf6e7', color: '#a57a28' }}><MessageCircleQuestion size={19} aria-hidden /></span><div><p className="stat-value">{openQuestions}</p><p className="stat-label">Questions to resolve</p></div></div>
      <div className="stat"><span className="stat-icon" style={{ background: '#edf7f0', color: '#3e8a5c' }}><CheckCircle2 size={19} aria-hidden /></span><div><p className="stat-value">{progress}%</p><p className="stat-label">Active deliverables ready</p></div></div>
    </section>

    <div className="dashboard-grid">
        <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><h2 className="section-title">Recent project briefs</h2><p className="mt-1 text-xs text-muted">Pick up where you left off.</p></div><FilterTabs label="Filter recent briefs" value={filter} onChange={setFilter} options={[{ id: 'all', label: 'All', count: projects.length }, { id: 'In review', label: 'In review' }, { id: 'Draft', label: 'Drafts' }]} /></div>
        {visible.length ? <div className="overflow-x-auto"><table className="project-table"><thead><tr><th>Brief</th><th>Status</th><th className="hide-mobile">Clarity</th><th className="hide-mobile">Updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{visible.map(p => {
          const confirmed = p.requirements.filter(r => r.classification === 'confirmed').length
          const clarity = p.requirements.length ? Math.round(confirmed / p.requirements.length * 100) : 0
          return <tr key={p.id}><td><button type="button" className="flex items-center gap-3 text-left" onClick={() => openProject(p)}><span className={`project-avatar avatar-${p.accent}`}>{p.title.slice(0, 1)}</span><span><span className="block max-w-[190px] truncate text-[13px] font-semibold text-navy">{p.title}</span><span className="mt-0.5 block max-w-[190px] truncate text-[11px] text-muted">{p.client}</span></span></button></td><td><StatusBadge status={p.status} /></td><td className="hide-mobile">{p.requirements.length ? <div className="w-[76px]"><p className="mb-1.5 text-[10px] text-muted">{confirmed}/{p.requirements.length} confirmed</p><ProgressBar value={clarity} label={`${p.title} confirmed requirements`} className="h-1" /></div> : <span className="text-[11px] text-faint">Not analysed</span>}</td><td className="hide-mobile whitespace-nowrap text-[11px] text-muted">{relativeTime(p.updatedAt)}</td><td><IconButton label={`Manage ${p.title}`} onClick={() => { setManaged(p); }}><MoreHorizontal size={17} /></IconButton></td></tr>
        })}</tbody></table></div> : <EmptyState icon={FolderOpen} title={projects.length ? 'No briefs in this view' : 'Your clearest project starts here'} description={projects.length ? 'Try another filter, or start a new brief.' : 'Create a brief from a client request, or explore a sample to see the full flow.'} action={<Button variant="primary" onClick={() => openNewBrief()}><Plus size={16} />New project brief</Button>} />}
      </section>

      <aside className="card card-pad">
        <div className="flex items-center justify-between gap-2"><h2 className="section-title">Your next step</h2><Badge tone="violet">Active brief</Badge></div>
        {project ? <><button type="button" className="mt-4 flex w-full items-center gap-3 rounded-xl border border-line bg-canvas p-3 text-left transition hover:border-[#cfc7ee]" onClick={() => openProject(project)}><span className={`project-avatar avatar-${project.accent}`}>{project.title.slice(0, 1)}</span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-navy">{project.title}</span><span className="block truncate text-[11px] text-muted">{project.client}</span></span><ArrowUpRight size={15} className="text-muted" aria-hidden /></button>
          <div className="mt-4">{steps.map((step, index) => <Link key={step.label} to={step.to} className="next-step group" onClick={() => setActiveId(project.id)}><span className="next-step-icon" style={step.done ? { background: '#edf7f0', borderColor: '#d9ecdf', color: '#3e8a5c' } : undefined}>{step.done ? <Check size={13} /> : index + 1}</span><span className="flex-1 pt-1 text-[12.5px] font-medium text-muted transition group-hover:text-accent">{step.label}</span>{!step.done && <ArrowRight size={14} className="mt-1.5 text-faint" aria-hidden />}</Link>)}</div>
          <Button variant="primary" className="mt-4 w-full" onClick={() => openProject(project)}>{project.requirements.length ? 'Continue in analysis' : 'Continue your request'}<ArrowRight size={15} /></Button></> : <EmptyState icon={Layers} title="No active brief" description="Create a brief to see your next steps." action={<Button variant="primary" onClick={() => openNewBrief()}>Create a brief</Button>} />}
      </aside>
    </div>

    <section>
      <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="section-title">Start with a little inspiration</h2><p className="mt-1 text-xs text-muted">Realistic sample requests. Load one and make it your own.</p></div><Badge className="hidden sm:inline-flex"><Sparkles size={11} />Sample templates</Badge></div>
      <div className="template-grid">{templates.slice(0, 3).map((sample, index) => { const Icon = templateIcons[index % templateIcons.length]; return <button key={sample.id} type="button" className="template-card" onClick={() => openNewBrief(sample.id)}><span className={`template-icon avatar-${sample.accent}`}><Icon size={18} aria-hidden /></span><span className="mt-4 text-[13.5px] font-bold text-navy">{sample.title}</span><span className="mt-1.5 text-xs leading-5 text-muted">{sample.description}</span><span className="mt-5 flex w-full items-center justify-between"><Badge>{sample.label}</Badge><span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-accent">Use template<ArrowRight size={13} aria-hidden /></span></span></button> })}</div>
    </section>
    <ManageProjectModal project={managed} onClose={() => setManaged(null)} />
  </div>
}
