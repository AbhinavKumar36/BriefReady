import type { BriefSections, ClarificationQuestion, Deliverable, Project, Requirement, SampleTemplate } from '../types'
import type { Api } from './api'

const STORAGE_KEY = 'briefready.static-demo.v1'
const portalRequest = 'We need a client portal for our small design studio. Clients should be able to log in, view their projects, and download approved files. The portal should include a project dashboard, file sharing, and a simple messaging feature. We want to launch in 8 weeks. The budget is around $15,000, but we are flexible depending on what is included. Please include a responsive design. Our team will provide the brand assets and copy.'

interface DemoState {
  projects: Project[]
  templates: SampleTemplate[]
}

function emptySections(): BriefSections {
  return Object.fromEntries(['overview', 'objectives', 'audience', 'scope', 'features', 'deliverables', 'constraints', 'timeline', 'responsibilities', 'acceptance'].map(key => [key, ['To be confirmed']])) as BriefSections
}

function createSeeds(): DemoState {
  const timestamp = new Date().toISOString()
  const requirements: Requirement[] = [
    { id: 'demo-r1', description: 'Clients can log in, view projects, and download approved files.', classification: 'confirmed', category: 'Functionality', quote: 'Clients should be able to log in, view their projects, and download approved files.' },
    { id: 'demo-r2', description: 'The portal includes a dashboard, file sharing, and messaging.', classification: 'confirmed', category: 'Scope', quote: 'The portal should include a project dashboard, file sharing, and a simple messaging feature.' },
    { id: 'demo-r3', description: 'The experience should be responsive.', classification: 'confirmed', category: 'Design', quote: 'Please include a responsive design.' },
    { id: 'demo-r4', description: 'The target is launch in eight weeks; start date and milestones are open.', classification: 'unclear', category: 'Timeline', quote: 'We want to launch in 8 weeks.' },
    { id: 'demo-r5', description: 'The budget is around $15,000, with flexibility not yet defined.', classification: 'unclear', category: 'Budget', quote: 'The budget is around $15,000, but we are flexible depending on what is included.' },
  ]
  const questions: ClarificationQuestion[] = [
    { id: 'demo-q1', category: 'Scope', priority: 'High', question: 'Which file types and approval steps should file sharing support?', why: 'File permissions and approval rules shape the core workflow.', resolved: false },
    { id: 'demo-q2', category: 'Timeline', priority: 'High', question: 'What start date and review milestones should we plan around?', why: 'A launch target needs milestones and dependencies.', resolved: false },
    { id: 'demo-q3', category: 'Responsibilities', priority: 'Medium', question: 'Who will manage client access and respond to messages?', why: 'Named owners make day-to-day operations clear.', resolved: false },
  ]
  const deliverables: Deliverable[] = [
    { id: 'demo-d1', title: 'Portal user flows and responsive wireframes', category: 'Design', completed: false },
    { id: 'demo-d2', title: 'Visual design system and interface screens', category: 'Design', completed: false },
    { id: 'demo-d3', title: 'Client portal and project dashboard', category: 'Development', completed: false },
    { id: 'demo-d4', title: 'File sharing and messaging workflows', category: 'Development', completed: false },
    { id: 'demo-d5', title: 'Admin access management and handover', category: 'Handover', completed: false },
  ]
  const sections = emptySections()
  sections.overview = ['A client portal for a small design studio, giving clients a place to view projects and approved files.']
  sections.scope = ['A responsive client portal with a project dashboard, file sharing, and messaging.']
  sections.features = ['Client login and project viewing.', 'Approved-file downloads.', 'Project dashboard, file sharing, and messaging.']
  sections.timeline = ['Target launch in 8 weeks. Start date and review milestones to be confirmed.']
  sections.responsibilities = ['The studio team provides brand assets and copy.']
  const portal: Project = {
    id: 'demo-portal',
    title: 'Client portal',
    client: 'Orbit Studio',
    request: portalRequest,
    status: 'In review',
    createdAt: timestamp,
    updatedAt: timestamp,
    accent: 'violet',
    requirements,
    sections,
    deliverables,
    questions,
    analysisProvider: 'seeded',
  }
  const templates: SampleTemplate[] = [
    { id: 'portal', title: 'Client portal', client: 'Orbit Studio', description: 'A client experience with fewer loose ends.', label: 'Web application', accent: 'violet', request: portalRequest },
    { id: 'website', title: 'Marketing website', client: 'Forma', description: 'Turn a rough website idea into a clear scope.', label: 'Website', accent: 'blue', request: 'We need a new marketing website for our productivity app. It should include a homepage, pricing page, about page, and a blog. The design should feel clean and work well on mobile. Visitors should be able to start a free trial and join our newsletter. We want to launch before our next campaign, but the date is flexible. Our budget is around $12,000. Our designer will supply the brand guidelines.' },
    { id: 'booking', title: 'Booking experience', client: 'Sunday Club', description: 'Find the gaps in a booking-flow request.', label: 'Product design', accent: 'orange', request: 'We want a booking experience for our weekend workshops. Customers should be able to browse available sessions, select a time, and pay online. The experience needs to work on mobile and send a confirmation email after booking. We would like to launch in about six weeks. The budget is flexible, and our team will provide session descriptions and photos.' },
    { id: 'brand', title: 'Brand refresh', client: 'Fieldnotes', description: 'Align on the story before designing the identity.', label: 'Brand identity', accent: 'green', request: 'We need a brand refresh for our independent coffee roastery. The new identity should feel warm, thoughtful, and modern. Please include a logo, color palette, typography, and packaging for our two main coffee bags. We would like to launch before a trade show, but the exact date is not set. Our budget is around $8,000.' },
  ]
  const website: Project = { ...portal, id: 'demo-website', title: 'Marketing website', client: 'Forma', request: templates[1].request, status: 'Draft', accent: 'blue', requirements: [], sections: emptySections(), deliverables: [], questions: [], analysisProvider: null }
  const brand: Project = { ...portal, id: 'demo-brand', title: 'Brand refresh', client: 'Fieldnotes', request: templates[3].request, status: 'Draft', accent: 'green', requirements: [], sections: emptySections(), deliverables: [], questions: [], analysisProvider: null }
  return { projects: [portal, website, brand], templates }
}

function readState(): DemoState {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) {
    const initial = createSeeds()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
    return initial
  }
  try {
    const value: unknown = JSON.parse(saved)
    if (typeof value !== 'object' || value === null || !('projects' in value) || !Array.isArray(value.projects) || !('templates' in value) || !Array.isArray(value.templates)) {
      throw new Error('Saved demo workspace has an invalid format.')
    }
    return value as DemoState
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Saved demo workspace could not be read. Clear this site’s local storage to restart the demo.')
    throw error
  }
}

function saveState(state: DemoState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

function buildAnalysis(project: Project): Project {
  const text = project.request.trim()
  if (text.length < 40 || text.length > 10_000) throw new Error('Request must contain 40 to 10,000 characters')
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(sentence => sentence.trim()).filter(Boolean).slice(0, 20)
  const vague = /\b(around|about|flexible|modern|simple|easy|soon|clean|thoughtful|warm|roughly|maybe|ideally)\b/i
  const categoryFor = (sentence: string): Requirement['category'] => {
    if (/budget|\$|cost|price/i.test(sentence)) return 'Budget'
    if (/week|month|launch|deadline|timeline|date/i.test(sentence)) return 'Timeline'
    if (/team|provide|owner|approve/i.test(sentence)) return 'Responsibilities'
    if (/mobile|responsive|design|brand|look|feel|style/i.test(sentence)) return 'Design'
    if (/client|customer|user|audience|admin/i.test(sentence)) return 'Audience'
    if (/scope|include|deliverable|page|portal|feature/i.test(sentence)) return 'Scope'
    return 'Functionality'
  }
  const requirements: Requirement[] = sentences.map(sentence => ({
    id: newId('req'),
    description: sentence,
    classification: vague.test(sentence) ? 'unclear' : 'confirmed',
    category: categoryFor(sentence),
    quote: sentence,
  }))
  if (!requirements.some(item => item.category === 'Quality')) {
    requirements.push({ id: newId('req'), description: 'Agree measurable success criteria and an acceptance process.', classification: 'missing', category: 'Quality' })
  }
  const questions: ClarificationQuestion[] = [
    { id: newId('question'), category: 'Scope', priority: 'High', question: 'What is included in the first release, and what is out of scope?', why: 'An agreed boundary keeps expectations aligned.', resolved: false },
    { id: newId('question'), category: 'Timeline', priority: 'High', question: 'What start date, launch date, and review milestones should we plan around?', why: 'Dates and dependencies make the plan achievable.', resolved: false },
    { id: newId('question'), category: 'Responsibilities', priority: 'Medium', question: 'Who provides inputs, approves decisions, and owns support after launch?', why: 'Named owners keep work moving.', resolved: false },
  ]
  const sections = emptySections()
  const confirmed = requirements.filter(item => item.classification === 'confirmed')
  for (const [section, categories] of Object.entries({ overview: ['Scope'], scope: ['Scope'], features: ['Functionality'], audience: ['Audience'], constraints: ['Budget', 'Design'], timeline: ['Timeline'], responsibilities: ['Responsibilities'], acceptance: ['Quality'] })) {
    const matched = confirmed.filter(item => categories.includes(item.category)).map(item => item.description)
    if (matched.length) sections[section as keyof BriefSections] = matched
  }
  const deliverables: Deliverable[] = confirmed.slice(0, 8).map(item => ({ id: newId('del'), title: item.description, category: 'Development', completed: false }))
  return { ...project, requirements, questions, sections, deliverables, status: 'In review', analysisProvider: 'rules', updatedAt: new Date().toISOString() }
}

export function createDemoApi(): Api {
  return {
    async health() {
      readState()
      return { status: 'ok', database: 'browser-local-storage' }
    },
    async config() {
      readState()
      return { analysisProvider: 'rules', geminiConfigured: false, geminiModel: null, judgeAccess: 'mock' }
    },
    async templates() {
      return readState().templates
    },
    async projects() {
      return readState().projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },
    async createProject(input) {
      const state = readState()
      if (input.title.trim().length < 2) throw new Error('Project name must contain at least 2 characters')
      const now = new Date().toISOString()
      const project: Project = { ...input, id: newId('project'), client: input.client.trim() || 'To be confirmed', status: 'Draft', createdAt: now, updatedAt: now, requirements: [], sections: emptySections(), deliverables: [], questions: [], analysisProvider: null }
      saveState({ ...state, projects: [project, ...state.projects] })
      return project
    },
    async updateProject(id, patch) {
      const state = readState()
      const current = state.projects.find(project => project.id === id)
      if (!current) throw new Error('Project not found')
      const updated = { ...current, ...patch, id: current.id, updatedAt: new Date().toISOString() }
      if (updated.title.trim().length < 2) throw new Error('Project name must contain at least 2 characters')
      saveState({ ...state, projects: state.projects.map(project => project.id === id ? updated : project) })
      return updated
    },
    async deleteProject(id) {
      const state = readState()
      if (!state.projects.some(project => project.id === id)) throw new Error('Project not found')
      saveState({ ...state, projects: state.projects.filter(project => project.id !== id) })
    },
    async duplicateProject(id) {
      const state = readState()
      const source = state.projects.find(project => project.id === id)
      if (!source) throw new Error('Project not found')
      const now = new Date().toISOString()
      const copy: Project = { ...source, id: newId('project'), title: `${source.title} (copy)`, createdAt: now, updatedAt: now }
      saveState({ ...state, projects: [copy, ...state.projects] })
      return copy
    },
    async analyse(id) {
      const state = readState()
      const project = state.projects.find(item => item.id === id)
      if (!project) throw new Error('Project not found')
      const result = buildAnalysis(project)
      saveState({ ...state, projects: state.projects.map(item => item.id === id ? result : item) })
      return result
    },
    async reset() {
      const initial = createSeeds()
      saveState(initial)
      return initial.projects
    },
  }
}
