import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, CheckCircle2, ChevronDown, Copy, MessageCircleQuestion, Pencil, Plus, Trash2 } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import type { ClarificationQuestion, QuestionCategory } from '../types'
import { copyText, questionsToText } from '../services/exportService'
import { uid } from '../services/id'
import { Badge, Button, ConfirmModal, EmptyState, Field, FilterTabs, IconButton, Modal, PageHeader, Select, TextArea } from '../components/ui'

const groups: { id: QuestionCategory; description: string }[] = [
  { id: 'Scope', description: 'Draw the boundaries before the work begins.' },
  { id: 'Functionality', description: 'Make the expected behaviour concrete.' },
  { id: 'Timeline', description: 'Align on dates, dependencies, and momentum.' },
  { id: 'Responsibilities', description: 'Put a name next to every decision.' },
]
const priorities = ['High', 'Medium', 'Low'] as const

function QuestionModal({ open, onClose, item, onSave, onDelete }: { open: boolean; onClose: () => void; item: ClarificationQuestion | null; onSave: (item: ClarificationQuestion) => void; onDelete: (id: string) => void }) {
  const [question, setQuestion] = useState('')
  const [why, setWhy] = useState('')
  const [category, setCategory] = useState<QuestionCategory>('Scope')
  const [priority, setPriority] = useState<ClarificationQuestion['priority']>('Medium')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  useEffect(() => {
    if (open) { setQuestion(item?.question ?? ''); setWhy(item?.why ?? ''); setCategory(item?.category ?? 'Scope'); setPriority(item?.priority ?? 'Medium'); setError('') }
  }, [open, item?.id])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (question.trim().length < 10) { setError('Write a clear question with at least 10 characters.'); return }
    if (why.trim().length < 10) { setError('Explain why this question matters in at least 10 characters.'); return }
    onSave({ id: item?.id ?? uid('question'), question: question.trim(), why: why.trim(), category, priority, answer: item?.answer, resolved: item?.resolved ?? false })
    onClose()
  }
  return <><Modal open={open} onClose={onClose} title={item ? 'Edit question' : 'Add a client question'} description="Ask something specific, and explain the decision it unlocks."><form onSubmit={submit} className="space-y-5"><Field label="Question" htmlFor="question-text" error={error}><TextArea id="question-text" value={question} onChange={e => { setQuestion(e.target.value); setError('') }} rows={3} maxLength={500} autoFocus /></Field><Field label="Why this matters" htmlFor="question-why"><TextArea id="question-why" value={why} onChange={e => { setWhy(e.target.value); setError('') }} rows={3} maxLength={600} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Group" htmlFor="question-category"><Select id="question-category" value={category} onChange={e => setCategory(e.target.value as QuestionCategory)}>{groups.map(g => <option key={g.id}>{g.id}</option>)}</Select></Field><Field label="Priority" htmlFor="question-priority"><Select id="question-priority" value={priority} onChange={e => setPriority(e.target.value as ClarificationQuestion['priority'])}>{priorities.map(p => <option key={p}>{p}</option>)}</Select></Field></div><div className="modal-actions">{item && <Button type="button" variant="ghost" className="mr-auto text-red-500" onClick={() => setConfirmDelete(true)}><Trash2 size={14} />Delete</Button>}<Button type="button" onClick={onClose}>Cancel</Button><Button type="submit" variant="primary">Save question</Button></div></form></Modal><ConfirmModal open={confirmDelete} onClose={() => setConfirmDelete(false)} onConfirm={() => { if (item) { onDelete(item.id); onClose() } }} title="Delete this question?" description="The question and any saved client response will be removed." confirmLabel="Delete" danger /></>
}

export function Questions() {
  const { project, updateProject, toast } = useProjects()
  const { openNewBrief } = useAppShell()
  const navigate = useNavigate()
  const [category, setCategory] = useState<'all' | QuestionCategory>('all')
  const [priority, setPriority] = useState<'all' | ClarificationQuestion['priority']>('all')
  const [openAnswer, setOpenAnswer] = useState<string | null>(null)
  const [answerDraft, setAnswerDraft] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ClarificationQuestion | null>(null)
  if (!project) return <><PageHeader title="Client clarification questions" /><div className="card"><EmptyState icon={MessageCircleQuestion} title="No active brief" description="Create a brief to prepare the right client questions." action={<Button variant="primary" onClick={() => openNewBrief()}>New project brief</Button>} /></div></>
  const questions = project.questions
  const visible = questions.filter(q => (category === 'all' || q.category === category) && (priority === 'all' || q.priority === priority))
  const resolved = questions.filter(q => q.resolved).length
  const copy = async (text: string, label: string) => { const ok = await copyText(text); toast(ok ? label : 'Clipboard unavailable in this browser.', ok ? 'success' : 'error') }
  const toggleResolved = (id: string) => updateProject(project.id, { questions: questions.map(q => q.id === id ? { ...q, resolved: !q.resolved } : q) })
  const saveAnswer = (id: string) => { updateProject(project.id, { questions: questions.map(q => q.id === id ? { ...q, answer: answerDraft.trim() || undefined } : q) }); setOpenAnswer(null); toast('Client response saved.') }
  const saveQuestion = (item: ClarificationQuestion) => {
    const exists = questions.some(q => q.id === item.id)
    updateProject(project.id, { questions: exists ? questions.map(q => q.id === item.id ? item : q) : [...questions, item] })
    toast(exists ? 'Question updated.' : 'Question added.')
  }
  const deleteQuestion = (id: string) => { updateProject(project.id, { questions: questions.filter(q => q.id !== id) }); toast('Question removed.') }
  return <>
    <PageHeader eyebrow={project.client} title="Client clarification questions" description="The right questions, grouped for a clearer conversation. Copy them into an email, call agenda, or client portal." actions={<><Button onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={15} />Add question</Button><Button variant="primary" disabled={!visible.length} onClick={() => copy(questionsToText(visible), category === 'all' && priority === 'all' ? 'All questions copied.' : 'Visible questions copied.')}><Copy size={15} />{category === 'all' && priority === 'all' ? 'Copy all questions' : 'Copy visible questions'}</Button></>} />
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><FilterTabs label="Filter question groups" value={category} onChange={setCategory} options={[{ id: 'all', label: 'All groups', count: questions.length }, ...groups.map(g => ({ id: g.id, label: g.id, count: questions.filter(q => q.category === g.id).length }))]} /><div className="flex items-center gap-3"><span className="text-[11.5px] text-muted">{resolved}/{questions.length} resolved</span><Select aria-label="Filter by priority" value={priority} onChange={e => setPriority(e.target.value as typeof priority)} className="w-auto text-xs"><option value="all">All priorities</option>{priorities.map(p => <option key={p}>{p}</option>)}</Select></div></div>
    {!questions.length ? <div className="card"><EmptyState icon={MessageCircleQuestion} title="No questions yet" description="Analyse the request to surface open decisions, or add a question for the client." action={<div className="flex flex-wrap justify-center gap-2"><Button variant="primary" onClick={() => navigate('/request')}>Go to request</Button><Button onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={15} />Add question</Button></div>} /></div> : !visible.length ? <div className="card"><EmptyState icon={CheckCircle2} title="No questions in this view" description="Try another group or priority." action={<Button onClick={() => { setCategory('all'); setPriority('all') }}>Show all questions</Button>} /></div> : <div className="space-y-7">{groups.map(group => {
      const items = visible.filter(q => q.category === group.id)
      if (!items.length) return null
      return <section key={group.id} className="question-group"><div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1"><h2 className="section-title">{group.id}</h2><p className="text-xs text-muted">{group.description}</p><Badge className="ml-auto">{items.length} question{items.length === 1 ? '' : 's'}</Badge></div><div className="space-y-3">{items.map((question, index) => <article key={question.id} className={`question-card ${question.resolved ? 'resolved' : ''}`}><div className="flex items-start gap-3"><span className="question-number">{question.resolved ? <Check size={14} /> : String(index + 1).padStart(2, '0')}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Badge tone={question.priority === 'High' ? 'red' : question.priority === 'Medium' ? 'amber' : 'neutral'}>{question.priority} priority</Badge>{question.resolved && <Badge tone="green"><CheckCircle2 size={11} />Resolved</Badge>}</div><h3 className="mt-2.5 text-[14px] font-semibold leading-6 text-navy">{question.question}</h3></div><div className="flex shrink-0 gap-1"><IconButton label={`Edit question: ${question.question}`} onClick={() => { setEditing(question); setModalOpen(true) }}><Pencil size={14} /></IconButton><Button size="sm" variant="ghost" onClick={() => copy(`${question.question}\n\nWhy this matters: ${question.why}`, 'Question copied.')} aria-label={`Copy question: ${question.question}`}><Copy size={14} /><span className="hidden sm:inline">Copy</span></Button></div></div><div className="question-why"><strong className="font-semibold text-muted">Why this matters: </strong>{question.why}</div>{question.answer && openAnswer !== question.id && <p className="mt-3 rounded-lg bg-[#edf7f0] px-3 py-2.5 text-xs leading-6 text-[#3e8a5c]"><strong>Client response: </strong>{question.answer}</p>}<div className="mt-4 flex flex-wrap items-center justify-between gap-3"><button type="button" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-accent hover:underline" onClick={() => { if (openAnswer === question.id) setOpenAnswer(null); else { setOpenAnswer(question.id); setAnswerDraft(question.answer ?? '') } }}><ChevronDown size={14} className={`transition-transform ${openAnswer === question.id ? 'rotate-180' : ''}`} aria-hidden />{question.answer ? 'Edit client response' : 'Add client response'}</button><button type="button" className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted hover:text-accent" role="switch" aria-checked={question.resolved} onClick={() => toggleResolved(question.id)}><span className={`toggle ${question.resolved ? 'on' : ''}`} aria-hidden />{question.resolved ? 'Resolved' : 'Mark resolved'}</button></div>{openAnswer === question.id && <div className="question-answer"><TextArea aria-label={`Client response for: ${question.question}`} value={answerDraft} onChange={e => setAnswerDraft(e.target.value)} rows={3} placeholder="Capture the client’s answer here…" /><div className="mt-3 flex justify-end gap-2"><Button size="sm" onClick={() => setOpenAnswer(null)}>Cancel</Button><Button size="sm" variant="primary" onClick={() => saveAnswer(question.id)}>Save response</Button></div></div>}</article>)}</div></section>
    })}</div>}
    <QuestionModal open={modalOpen} onClose={() => setModalOpen(false)} item={editing} onSave={saveQuestion} onDelete={deleteQuestion} />
  </>
}
