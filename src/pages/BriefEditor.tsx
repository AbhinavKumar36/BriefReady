import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, CheckCircle2, Copy, Download, FileText, Pencil, RefreshCw, X, ArrowRight } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import { briefMeta, isUnresolved, TBC } from '../data/brief'
import type { BriefKey } from '../types'
import { syncBriefWithConfirmed } from '../services/briefService'
import { briefToMarkdown, copyText, downloadText, slugify } from '../services/exportService'
import { analysisSource } from '../services/format'
import { Badge, Button, ConfirmModal, EmptyState, Field, IconButton, Modal, PageHeader, TextArea, TextInput } from '../components/ui'

export function BriefEditor() {
  const { project, updateProject, replaceSections, toast, geminiModel } = useProjects()
  const { openNewBrief } = useAppShell()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'edit' | 'preview'>('edit')
  const [editingKey, setEditingKey] = useState<BriefKey | null>(null)
  const [draft, setDraft] = useState('')
  const [confirmSync, setConfirmSync] = useState(false)
  const [renameOpen, setRenameOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [client, setClient] = useState('')
  if (!project) return <><PageHeader title="Project brief" /><div className="card"><EmptyState icon={FileText} title="No active brief" description="Create a brief to start shaping a shared understanding." action={<Button variant="primary" onClick={() => openNewBrief()}>New project brief</Button>} /></div></>
  const unresolved = briefMeta.filter(({ key }) => isUnresolved(project.sections[key])).length
  const source = analysisSource(project.analysisProvider, geminiModel)
  const startEdit = (key: BriefKey) => { setEditingKey(key); setDraft(project.sections[key].join('\n')); setMode('edit') }
  const saveSection = (key: BriefKey) => {
    const items = draft.split('\n').map(line => line.trim()).filter(Boolean)
    updateProject(project.id, { sections: { ...project.sections, [key]: items.length ? items : [TBC] } })
    setEditingKey(null)
    toast('Brief section saved.')
  }
  const copyBrief = async () => { const ok = await copyText(briefToMarkdown(project)); toast(ok ? 'Brief copied as Markdown.' : 'Clipboard unavailable. Use Download instead.', ok ? 'success' : 'error') }
  const openRename = () => { setTitle(project.title); setClient(project.client); setRenameOpen(true) }
  const saveRename = (event: FormEvent) => { event.preventDefault(); if (title.trim().length < 2) return; updateProject(project.id, { title: title.trim(), client: client.trim() || TBC }); setRenameOpen(false); toast('Brief details updated.') }
  return <>
    <PageHeader eyebrow={project.client} title="Project brief" description="A structured, editable document. Confirmed facts stay grounded; open decisions stay visible." actions={<><Button onClick={copyBrief}><Copy size={15} />Copy brief</Button><Button variant="primary" onClick={() => { downloadText(`${slugify(project.title)}-brief.md`, briefToMarkdown(project)); toast('Brief downloaded as Markdown.') }}><Download size={15} />Download .md</Button></>} />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="filter-tabs" role="group" aria-label="Document mode"><button type="button" className={`filter-tab ${mode === 'edit' ? 'active' : ''}`} aria-pressed={mode === 'edit'} onClick={() => setMode('edit')}><Pencil size={13} />Edit document</button><button type="button" className={`filter-tab ${mode === 'preview' ? 'active' : ''}`} aria-pressed={mode === 'preview'} onClick={() => { setMode('preview'); setEditingKey(null) }}><FileText size={13} />Preview</button></div><div className="flex items-center gap-2"><Badge tone={unresolved ? 'amber' : 'green'}>{unresolved ? `${unresolved} section${unresolved === 1 ? '' : 's'} to be confirmed` : 'All sections drafted'}</Badge><Button size="sm" variant="ghost" onClick={() => setConfirmSync(true)} disabled={!project.requirements.length}><RefreshCw size={13} />Sync confirmed</Button></div></div>
    <div className="brief-layout">
      <article className="card brief-document">
        <header className="brief-doc-head"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex flex-wrap gap-2"><Badge tone="violet"><FileText size={11} />Project brief · Draft</Badge><Badge tone={source.tone}>Analysis source: {source.label}</Badge></div>{mode === 'edit' && <IconButton label="Edit brief title and client" onClick={openRename}><Pencil size={15} /></IconButton>}</div><h2 className="mt-4 font-display text-[27px] font-extrabold tracking-[-.8px] text-navy">{project.title}</h2><p className="mt-1.5 text-sm text-muted">Prepared for {project.client || TBC}</p><p className="mt-4 text-[11.5px] leading-6 text-faint">“To be confirmed” means the decision is still open. It is not an assumption, a default, or an agreed requirement.</p></header>
        {briefMeta.map(({ key, title: sectionTitle, description }, index) => {
          const items = project.sections[key].length ? project.sections[key] : [TBC]
          const open = isUnresolved(items)
          const isEditing = editingKey === key && mode === 'edit'
          return <section key={key} id={`section-${key}`} className="brief-section"><div className="brief-section-head"><div><div className="flex flex-wrap items-center gap-2.5"><span className="font-display text-[11px] font-bold text-faint">{String(index + 1).padStart(2, '0')}</span><h3 className="font-display text-[15px] font-bold text-navy">{sectionTitle}</h3>{open && <Badge tone="amber">To be confirmed</Badge>}</div><p className="mt-1.5 text-[11.5px] text-faint">{description}</p></div>{mode === 'edit' && !isEditing && <IconButton label={`Edit ${sectionTitle}`} onClick={() => startEdit(key)}><Pencil size={14} /></IconButton>}</div>
            {isEditing ? <div className="mt-4"><Field label={`Edit ${sectionTitle}`} htmlFor={`edit-${key}`} hint="One item per line. Leave empty to mark the section “To be confirmed”."><TextArea id={`edit-${key}`} value={draft} onChange={e => setDraft(e.target.value)} rows={4} autoFocus /></Field><div className="mt-3 flex justify-end gap-2"><Button size="sm" onClick={() => setEditingKey(null)}><X size={13} />Cancel</Button><Button size="sm" variant="primary" onClick={() => saveSection(key)}><Check size={13} />Save section</Button></div></div> : <ul className="brief-list">{items.map((item, itemIndex) => <li key={itemIndex} className={!item.trim() || item.trim() === TBC ? 'unresolved' : ''}>{item || TBC}</li>)}</ul>}
          </section>
        })}
      </article>
      <aside className="card brief-outline"><h2 className="section-title mb-3">In this brief</h2><nav aria-label="Brief sections">{briefMeta.map(({ key, title: sectionTitle }, index) => <a key={key} href={`#section-${key}`} className="outline-link" onClick={event => { event.preventDefault(); document.getElementById(`section-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><span className="outline-number">{String(index + 1).padStart(2, '0')}</span><span className="flex-1">{sectionTitle}</span>{isUnresolved(project.sections[key]) && <span className="h-1.5 w-1.5 rounded-full bg-[#e4c681]" title="To be confirmed" />}</a>)}</nav><div className="note-box mt-4"><CheckCircle2 size={15} aria-hidden /><p>Only confirmed requirements are synced. Your manual edits are kept until you choose to sync again.</p></div><Button size="sm" className="mt-4 w-full" onClick={() => navigate('/questions')}>Client questions<ArrowRight size={14} /></Button></aside>
    </div>
    <ConfirmModal open={confirmSync} onClose={() => setConfirmSync(false)} onConfirm={() => { replaceSections(project.id, syncBriefWithConfirmed(project.requirements)); setEditingKey(null); toast('Brief synced from confirmed requirements only.') }} title="Sync from confirmed requirements?" description="This rebuilds the brief from confirmed findings only and replaces manual section edits. Unclear and missing items are never promoted to confirmed facts." confirmLabel="Sync brief" />
    <Modal open={renameOpen} onClose={() => setRenameOpen(false)} title="Brief details" description="Update the document name and client."><form onSubmit={saveRename} className="space-y-5"><Field label="Project name" htmlFor="brief-title"><TextInput id="brief-title" value={title} onChange={e => setTitle(e.target.value)} minLength={2} maxLength={80} required /></Field><Field label="Client or team" htmlFor="brief-client"><TextInput id="brief-client" value={client} onChange={e => setClient(e.target.value)} maxLength={80} /></Field><div className="modal-actions"><Button type="button" onClick={() => setRenameOpen(false)}>Cancel</Button><Button type="submit" variant="primary">Save details</Button></div></form></Modal>
  </>
}
