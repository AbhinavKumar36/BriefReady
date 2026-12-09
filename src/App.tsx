import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes, useLocation, Link } from 'react-router-dom'
import { Compass, ShieldCheck } from 'lucide-react'
import { ProjectProvider } from './context/ProjectContext'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { RequestInput } from './pages/RequestInput'
import { Analysis } from './pages/Analysis'
import { BriefEditor } from './pages/BriefEditor'
import { Deliverables } from './pages/Deliverables'
import { Questions } from './pages/Questions'
import { EmptyState } from './components/ui'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [pathname])
  return null
}
function NotFound() {
  return <div className="card"><EmptyState icon={Compass} title="This page took a different path" description="Let’s get you back to a clearer starting point." action={<Link to="/" className="btn btn-primary btn-md">Back to overview</Link>} /></div>
}

function JudgeAccess({ children }: { children: ReactNode }) {
  const [entered, setEntered] = useState(() => sessionStorage.getItem('briefready.judge-session') === 'active')
  if (!entered) return <main className="grid min-h-screen place-items-center bg-canvas p-5"><section className="card card-pad w-full max-w-lg"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f0ecfb] text-accent"><ShieldCheck size={23} aria-hidden /></div><p className="eyebrow mt-6">Judge access</p><h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-navy">Explore BriefReady</h1><p className="mt-3 text-sm leading-6 text-muted">Enter the shared seeded workspace to try the full project brief workflow. No account, email, or password is required.</p><button type="button" className="btn btn-primary btn-md mt-6 w-full" onClick={() => { sessionStorage.setItem('briefready.judge-session', 'active'); setEntered(true) }}>Explore as judge</button><p className="mt-4 text-center text-[11px] leading-5 text-faint">Mock authentication for the hackathon demo. This is not a security boundary. Use only the sample workspace.</p></section></main>
  return <>{children}</>
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><JudgeAccess><ProjectProvider><ScrollToTop /><Routes><Route element={<Layout />}><Route index element={<Dashboard />} /><Route path="request" element={<RequestInput />} /><Route path="analysis" element={<Analysis />} /><Route path="brief" element={<BriefEditor />} /><Route path="deliverables" element={<Deliverables />} /><Route path="questions" element={<Questions />} /><Route path="*" element={<NotFound />} /></Route></Routes></ProjectProvider></JudgeAccess></BrowserRouter>
}
