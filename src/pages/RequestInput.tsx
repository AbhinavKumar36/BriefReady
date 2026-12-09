import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, FileText, Lightbulb, Plus, ShieldCheck, Sparkles, Trash2, WandSparkles } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { useAppShell } from '../context/UIContext'
import { emptyBrief } from '../data/brief'
import { Badge, Button, ConfirmModal, EmptyState, PageHeader, TextArea } from '../components/ui'

const MAX = 10000
const MIN = 40

export function RequestInput() {
  const { project, updateProject, analyse, clearRequest, createProject, toast, templates, geminiConfigured, geminiModel } = useProjects()
  const { openNewBrief } = useAppShell()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [analysing, setAnalysing] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [confirmSample, setConfirmSample] = useState(false)
  if (!project) return <><PageHeader title="Request input" description="Every clear brief starts with the original ask." /><div className="card"><EmptyState icon={FileText} title="No active brief" description="Create a brief first, then paste the client’s request." action={<Button variant="primary" onClick={() => openNewBrief()}><Plus size={16} />New project brief</Button>} /></div></>
  const request = project.request
  const portalRequest = templates.find(sample => sample.id === 'portal')?.request ?? ''
  const validate = () => {
    if (request.trim().length < MIN) { setError(`Add a little more detail — at least ${MIN} characters helps find useful structure.`); return false }
    if (request.length > MAX) { setError(`Keep the request under ${MAX.toLocaleString()} characters. Split larger requests into separate briefs.`); return false }
    setError('')
    return true
  }
  const runAnalysis = async () => {
    if (!validate() || analysing) return
    setAnalysing(true)
    try {
      const result = await analyse(project.id)
      const source = result.analysisProvider === 'gemini' ? 'Gemini' : result.analysisProvider === 'seeded' ? 'Seeded sample' : 'Rules fallback'
      toast(`${source} analysis is ready. Review the findings before sharing.`)
      navigate('/analysis')
    } catch (analysisError) {
      setError(analysisError instanceof Error ? analysisError.message : 'The request could not be analysed. Please try again.')
      toast('Analysis could not be prepared.', 'error')
    } finally { setAnalysing(false) }
  }
  const loadSample = () => {
    if (!portalRequest) { setError('Sample template is unavailable. Refresh the workspace and try again.'); return }
    updateProject(project.id, { request: portalRequest, requirements: [], sections: emptyBrief(), questions: [], status: 'Draft', analysisProvider: null })
    setError('')
    toast('Sample request loaded. Analyse it when you’re ready.')
  }
  return <>
    <PageHeader eyebrow={project.client} title="Start with the original ask" description="Paste the request in your client’s words. We’ll keep the source intact while you find the structure." actions={<Badge tone="violet"><Sparkles size={12} />{geminiConfigured ? `Gemini enabled · ${geminiModel}` : 'Rules fallback enabled'}</Badge>} />
    <div className="request-layout">
      <section className="card card-pad">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="section-title">Project request</h2><p className="mt-1 text-xs text-muted">{project.title}</p></div><Button size="sm" variant="ghost" onClick={() => request.trim() && request !== portalRequest ? setConfirmSample(true) : loadSample()} disabled={analysing}><WandSparkles size={14} />Load sample</Button></div>
        <label htmlFor="project-request" className="sr-only">Project request text</label>
        <div className={`request-editor-wrap ${error ? 'invalid' : ''}`}><TextArea id="project-request" className="request-editor" placeholder="Paste the client’s request here… What are they asking for? What have they already decided? What still feels open?" value={request} onChange={e => { updateProject(project.id, { request: e.target.value, analysisProvider: null }); if (error) setError('') }} maxLength={MAX + 1} aria-describedby="request-count request-help" aria-invalid={!!error} disabled={analysing} /><div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3"><span id="request-help" className="text-[11px] text-faint">Plain text · Original wording preserved</span><span id="request-count" className={`text-[11px] tabular-nums ${request.length > MAX ? 'text-red-500' : 'text-muted'}`}>{request.length.toLocaleString()} / {MAX.toLocaleString()}</span></div></div>
        {error && <p className="field-error mt-3" role="alert">{error}</p>}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><Button variant="ghost" onClick={() => setConfirmClear(true)} disabled={!request || analysing}><Trash2 size={15} />Clear request</Button><Button variant="primary" onClick={runAnalysis} loading={analysing} disabled={analysing}>{!analysing && <Sparkles size={16} />}{analysing ? 'Analysing request…' : 'Analyse request'}{!analysing && <ArrowRight size={15} />}</Button></div>
        <div className="note-box mt-5"><ShieldCheck size={16} aria-hidden /><p>{geminiConfigured ? <><strong>Gemini is enabled on the server.</strong> This request is sent to Google Gemini for analysis; the API key stays on the server and is never sent to this browser. Review editable findings before sharing.</> : <><strong>Seeded sample and rule-based fallback.</strong> The portal example uses curated database findings; other requests use server rules until a Gemini key is configured.</>}</p></div>
      </section>
      <aside className="space-y-5">
        <section className="card card-pad"><div className="flex items-center gap-2"><Lightbulb size={17} className="text-accent" aria-hidden /><h2 className="section-title">A few good things to include</h2></div><ul className="mt-4 space-y-3 text-[12.5px] leading-6 text-muted"><li className="flex gap-2.5"><span className="text-accent">01</span>The outcome they want, not just a feature list.</li><li className="flex gap-2.5"><span className="text-accent">02</span>Any budget, timing, or platform constraints.</li><li className="flex gap-2.5"><span className="text-accent">03</span>Who provides inputs and who signs off.</li><li className="flex gap-2.5"><span className="text-accent">04</span>The words they use — assumptions can wait.</li></ul></section>
        <section><div className="mb-3 flex items-center justify-between"><h2 className="section-title">Try an example</h2><Badge>Creates a new brief</Badge></div><div className="space-y-3">{templates.slice(0, 3).map(sample => <button key={sample.id} type="button" className="example-card" onClick={async () => { try { await createProject(sample.title, sample.client, sample.request, sample.accent); toast('Example loaded into a new brief.'); navigate('/request') } catch { toast('Could not create the sample brief.', 'error') } }}><span className="flex items-center justify-between gap-2"><span className="text-[13px] font-semibold text-navy">{sample.title}</span><ArrowRight size={14} className="text-accent" aria-hidden /></span><span className="mt-1.5 block text-xs leading-5 text-muted">{sample.description}</span><span className="mt-3 block text-[10.5px] font-medium text-faint">{sample.client} · {sample.label}</span></button>)}</div></section>
      </aside>
    </div>
    <ConfirmModal open={confirmClear} onClose={() => setConfirmClear(false)} onConfirm={() => { clearRequest(project.id); setError(''); toast('Request and generated analysis cleared. Your checklist is kept.') }} title="Clear this request?" description="This removes the request text, generated findings, brief sections, and client questions for this brief. Your deliverables checklist is kept." confirmLabel="Clear request" danger />
    <ConfirmModal open={confirmSample} onClose={() => setConfirmSample(false)} onConfirm={loadSample} title="Replace with the sample request?" description="The current request and its generated analysis will be replaced by the Orbit Studio sample. Your checklist is kept." confirmLabel="Load sample" />
  </>
}
