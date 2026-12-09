import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { BriefSections, Project, SampleTemplate, ToastMessage } from '../types'
import { emptyBrief } from '../data/brief'
import { api } from '../services/api'

interface ProjectContextValue {
  projects: Project[]
  project: Project | undefined
  activeId: string
  templates: SampleTemplate[]
  geminiConfigured: boolean
  geminiModel: string | null
  ready: boolean
  connectionError: string
  setActiveId: (id: string) => void
  createProject: (title: string, client: string, request?: string, accent?: Project['accent']) => Promise<Project>
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => Promise<void>
  duplicateProject: (id: string) => Promise<Project | undefined>
  analyse: (id: string) => Promise<Project>
  clearRequest: (id: string) => void
  replaceSections: (id: string, sections: BriefSections) => void
  resetDemo: () => Promise<void>
  toast: (message: string, tone?: ToastMessage['tone']) => void
  toasts: ToastMessage[]
  dismissToast: (id: number) => void
  storageAvailable: boolean
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [templates, setTemplates] = useState<SampleTemplate[]>([])
  const [geminiConfigured, setGeminiConfigured] = useState(false)
  const [geminiModel, setGeminiModel] = useState<string | null>(null)
  const [activeId, setActiveIdState] = useState('')
  const [ready, setReady] = useState(false)
  const [connectionError, setConnectionError] = useState('')
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const projectRef = useRef(projects)
  const writes = useRef(new Map<string, Promise<void>>())
  const writeTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  projectRef.current = projects

  const refresh = useCallback(async () => {
    const [nextProjects, nextTemplates, config] = await Promise.all([api.projects(), api.templates(), api.config()])
    setProjects(nextProjects)
    projectRef.current = nextProjects
    setTemplates(nextTemplates)
    setGeminiConfigured(config.geminiConfigured)
    setGeminiModel(config.geminiModel)
    setActiveIdState(current => nextProjects.some(project => project.id === current) ? current : nextProjects[0]?.id ?? '')
    setConnectionError('')
  }, [])

  useEffect(() => {
    let mounted = true
    Promise.all([api.projects(), api.templates(), api.config()]).then(([nextProjects, nextTemplates, config]) => {
      if (!mounted) return
      projectRef.current = nextProjects
      setProjects(nextProjects)
      setTemplates(nextTemplates)
      setGeminiConfigured(config.geminiConfigured)
      setGeminiModel(config.geminiModel)
      setActiveIdState(nextProjects[0]?.id ?? '')
      setReady(true)
    }).catch(error => {
      if (!mounted) return
      setConnectionError(error instanceof Error ? error.message : 'Could not load the workspace.')
      setReady(true)
    })
    return () => { mounted = false }
  }, [])

  const toast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now() + Math.random()
    setToasts(current => [...current.slice(-2), { id, message, tone }])
    window.setTimeout(() => setToasts(current => current.filter(item => item.id !== id)), 3600)
  }, [])
  const dismissToast = useCallback((id: number) => setToasts(current => current.filter(item => item.id !== id)), [])
  const setActiveId = useCallback((id: string) => setActiveIdState(id), [])

  const persist = useCallback((id: string) => {
    const timer = writeTimers.current.get(id)
    if (timer) { clearTimeout(timer); writeTimers.current.delete(id) }
    const prior = writes.current.get(id) ?? Promise.resolve()
    const write = prior.catch(() => undefined).then(async () => {
      const latest = projectRef.current.find(item => item.id === id)
      if (latest) await api.updateProject(id, latest)
      setConnectionError('')
    }).catch(error => setConnectionError(error instanceof Error ? error.message : 'Could not save the brief.'))
    writes.current.set(id, write)
    return write
  }, [])

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    const current = projectRef.current.find(item => item.id === id)
    if (!current) return
    const next = { ...current, ...patch, id: current.id, updatedAt: new Date().toISOString() }
    const nextProjects = projectRef.current.map(item => item.id === id ? next : item)
    projectRef.current = nextProjects
    setProjects(nextProjects)
    const timer = writeTimers.current.get(id)
    if (timer) clearTimeout(timer)
    writeTimers.current.set(id, setTimeout(() => { void persist(id) }, 300))
  }, [persist])

  const createProject = useCallback(async (title: string, client: string, request = '', accent: Project['accent'] = 'violet') => {
    const created = await api.createProject({ title, client, request, accent })
    const next = [created, ...projectRef.current]
    projectRef.current = next
    setProjects(next)
    setActiveIdState(created.id)
    setConnectionError('')
    return created
  }, [])
  const deleteProject = useCallback(async (id: string) => {
    await persist(id)
    await api.deleteProject(id)
    const next = projectRef.current.filter(item => item.id !== id)
    projectRef.current = next
    setProjects(next)
    setActiveIdState(current => current === id ? next[0]?.id ?? '' : current)
  }, [persist])
  const duplicateProject = useCallback(async (id: string) => {
    await persist(id)
    const copy = await api.duplicateProject(id)
    const next = [copy, ...projectRef.current]
    projectRef.current = next
    setProjects(next)
    setActiveIdState(copy.id)
    return copy
  }, [persist])
  const analyse = useCallback(async (id: string) => {
    await persist(id)
    const result = await api.analyse(id)
    const next = projectRef.current.map(item => item.id === id ? result : item)
    projectRef.current = next
    setProjects(next)
    return result
  }, [persist])
  const clearRequest = useCallback((id: string) => updateProject(id, { request: '', requirements: [], sections: emptyBrief(), questions: [], status: 'Draft', analysisProvider: null }), [updateProject])
  const replaceSections = useCallback((id: string, sections: BriefSections) => updateProject(id, { sections }), [updateProject])
  const resetDemo = useCallback(async () => {
    await Promise.all(projectRef.current.map(item => persist(item.id)))
    await Promise.all(writes.current.values())
    const next = await api.reset()
    projectRef.current = next
    setProjects(next)
    setActiveIdState(next[0]?.id ?? '')
    setConnectionError('')
  }, [persist])

  const value = useMemo<ProjectContextValue>(() => ({
    projects, project: projects.find(item => item.id === activeId), activeId, templates, geminiConfigured, geminiModel, ready, connectionError,
    setActiveId, createProject, updateProject, deleteProject, duplicateProject, analyse, clearRequest, replaceSections, resetDemo,
    toast, toasts, dismissToast, storageAvailable: !connectionError,
  }), [projects, activeId, templates, geminiConfigured, geminiModel, ready, connectionError, setActiveId, createProject, updateProject, deleteProject, duplicateProject, analyse, clearRequest, replaceSections, resetDemo, toast, toasts, dismissToast])

  if (!ready) return <div className="grid min-h-screen place-items-center bg-canvas text-sm text-muted">Connecting to your BriefReady workspace…</div>
  if (connectionError && !projects.length) return <div className="grid min-h-screen place-items-center bg-canvas p-6"><section className="card card-pad max-w-xl"><h1 className="font-display text-xl font-bold text-navy">BriefReady API unavailable</h1><p className="mt-3 text-sm leading-6 text-muted">{connectionError}</p><button className="btn btn-primary btn-md mt-5" onClick={() => { setReady(false); void refresh().then(() => setReady(true)).catch(error => { setConnectionError(error instanceof Error ? error.message : 'Could not load the workspace.'); setReady(true) }) }}>Retry connection</button></section></div>

  return <ProjectContext.Provider value={value}>{connectionError && <div className="fixed bottom-4 right-4 z-[100] max-w-md rounded-xl bg-red-50 px-4 py-3 text-xs text-red-700 shadow-lg" role="alert">Save failed: {connectionError}</div>}{children}</ProjectContext.Provider>
}

export function useProjects() {
  const context = useContext(ProjectContext)
  if (!context) throw new Error('useProjects must be used within ProjectProvider')
  return context
}
