import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, Check, CheckCircle2, ChevronDown, ChevronsUpDown, CircleHelp, CloudCheck, FileText, FolderOpen, Layers, LayoutDashboard, Menu, MessageCircleQuestion, Search, X } from 'lucide-react'
import { useProjects } from '../context/ProjectContext'
import { UIProvider, useAppShell } from '../context/UIContext'
import { isStaticDemo } from '../services/api'
import { Logo } from './Logo'
import { IconButton, ToastViewport } from './ui'
import { CommandPalette, GuideModal, NewBriefModal, WorkspaceModal } from './AppModals'

const pageNames: Record<string, string> = { '/': 'Overview', '/request': 'Request input', '/analysis': 'Analysis workspace', '/brief': 'Project brief', '/deliverables': 'Deliverables', '/questions': 'Clarification questions' }

function Shell() {
  const { project, projects, storageAvailable, geminiConfigured } = useProjects()
  const { openModal } = useAppShell()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  useEffect(() => { setSidebarOpen(false) }, [location.pathname])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openModal('command') }
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openModal])
  useEffect(() => { document.title = `${pageNames[location.pathname] ?? 'BriefReady'} — BriefReady` }, [location.pathname])
  const nav = [
    { to: '/request', label: 'Request input', icon: FileText },
    { to: '/analysis', label: 'Analysis workspace', icon: Layers, count: project?.requirements.length },
    { to: '/brief', label: 'Project brief', icon: CheckCircle2 },
    { to: '/deliverables', label: 'Deliverables', icon: Check, count: project?.deliverables.filter(d => !d.completed).length },
    { to: '/questions', label: 'Clarification questions', icon: MessageCircleQuestion, count: project?.questions.filter(q => !q.resolved).length },
  ]
  return <div className="app-shell">
    <a href="#main-content" className="skip-link">Skip to content</a>
    {sidebarOpen && <button className="sidebar-overlay" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
    <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} aria-label="Main navigation">
      <div className="sidebar-brand"><NavLink to="/" aria-label="BriefReady overview"><Logo /></NavLink><IconButton label="Close navigation" className="lg:hidden" onClick={() => setSidebarOpen(false)}><X size={18} /></IconButton></div>
      <button type="button" className="workspace-switcher" onClick={() => openModal('workspace')}><span className="workspace-avatar">O</span><span className="min-w-0 flex-1 text-left"><span className="block truncate text-[13px] font-semibold text-navy">{project?.client ?? 'Your workspace'}</span><span className="block text-[11px] text-muted">{projects.length} project brief{projects.length === 1 ? '' : 's'}</span></span><ChevronsUpDown size={15} className="text-muted" aria-hidden /></button>
      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><LayoutDashboard size={18} aria-hidden /><span>Overview</span></NavLink>
        <p className="nav-label">Project workspace</p>
        {nav.map(({ to, label, icon: Icon, count }) => <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={18} aria-hidden /><span className="flex-1">{label}</span>{count !== undefined && count > 0 && <span className="nav-count">{count}</span>}</NavLink>)}
      </nav>
      <div className="mt-auto space-y-3 p-4">
        <div className="sidebar-tip"><span className="tip-icon"><CircleHelp size={17} aria-hidden /></span><h3 className="mt-3 text-[13px] font-semibold text-navy">A clearer start.</h3><p className="mt-1.5 text-xs leading-5 text-muted">From scattered thoughts to a brief everyone understands.</p><button type="button" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline" onClick={() => openModal('guide')}>How BriefReady works<ArrowUpRight size={13} aria-hidden /></button></div>
      <button type="button" className="user-row" onClick={() => openModal('workspace')}><span className="user-avatar">J</span><span className="flex-1 text-left"><span className="block text-[13px] font-semibold text-navy">Judge session</span><span className="block text-[11px] text-muted">Mock access · no account</span></span><ChevronDown size={15} className="text-muted" aria-hidden /></button>
      </div>
    </aside>
    <div className="main-area">
      <header className="topbar">
        <div className="flex min-w-0 items-center gap-3"><IconButton label="Open navigation" className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu size={20} /></IconButton><div className="breadcrumb"><FolderOpen size={15} aria-hidden /><span className="truncate font-medium text-navy">{pageNames[location.pathname] ?? 'BriefReady'}</span></div></div>
        <div className="flex items-center gap-2 sm:gap-4"><span className="saved-indicator" title={isStaticDemo ? 'Changes are saved in this browser only' : storageAvailable ? 'Changes are saved in the SQLite database' : 'Database connection unavailable'}><CloudCheck size={15} aria-hidden /><span className="hidden xl:inline">{isStaticDemo ? 'Browser storage' : storageAvailable ? 'Database connected' : 'Not connected'}</span></span><span className="topbar-divider hidden sm:block" /><button type="button" className="search-trigger" onClick={() => openModal('command')} aria-label="Search pages and briefs"><Search size={16} aria-hidden /><span className="hidden md:inline">Search anything…</span><kbd className="hidden md:inline">⌘ K</kbd></button><button type="button" className="topbar-avatar" aria-label="Open workspace settings" onClick={() => openModal('workspace')}>BR</button></div>
      </header>
      {isStaticDemo && <div className="border-b border-[#e7e2d5] bg-[#fbf6e8] px-5 py-2 text-center text-xs text-[#705823]" role="status">Public demo mode · changes are saved in this browser only and are not shared.</div>}
      <main id="main-content" className="page-content" tabIndex={-1}><Outlet /></main>
      <footer className="app-footer"><span>BriefReady · A clearer start to every project.</span><span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{isStaticDemo ? 'Sample workspace · data stays in this browser' : geminiConfigured ? 'SQLite workspace · Requests sent to Gemini for analysis' : 'SQLite-backed workspace · Analysis stays on this server'}</span></footer>
    </div>
    <NewBriefModal /><GuideModal /><WorkspaceModal /><CommandPalette /><ToastViewport />
  </div>
}
export function Layout() { return <UIProvider><Shell /></UIProvider> }
