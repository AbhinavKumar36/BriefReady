export type Classification = 'confirmed' | 'unclear' | 'missing'
export type ProjectStatus = 'Draft' | 'In review' | 'Ready for review'
export type QuestionCategory = 'Scope' | 'Functionality' | 'Timeline' | 'Responsibilities'
export type DeliverableCategory = 'Design' | 'Development' | 'Handover'
export type BriefKey = 'overview' | 'objectives' | 'audience' | 'scope' | 'features' | 'deliverables' | 'constraints' | 'timeline' | 'responsibilities' | 'acceptance'
export type RequirementCategory = QuestionCategory | 'Audience' | 'Design' | 'Budget' | 'Quality'

export interface Requirement {
  id: string
  description: string
  classification: Classification
  quote?: string
  category: RequirementCategory
}

export interface Deliverable {
  id: string
  title: string
  category: DeliverableCategory
  completed: boolean
}

export interface ClarificationQuestion {
  id: string
  category: QuestionCategory
  priority: 'High' | 'Medium' | 'Low'
  question: string
  why: string
  answer?: string
  resolved: boolean
}

export type BriefSections = Record<BriefKey, string[]>

export interface Project {
  id: string
  title: string
  client: string
  request: string
  status: ProjectStatus
  createdAt: string
  updatedAt: string
  accent: 'violet' | 'blue' | 'orange' | 'green'
  requirements: Requirement[]
  sections: BriefSections
  deliverables: Deliverable[]
  questions: ClarificationQuestion[]
  analysisProvider?: 'gemini' | 'rules' | 'seeded' | null
}

export interface SampleTemplate {
  id: string
  title: string
  client: string
  description: string
  label: string
  accent: Project['accent']
  request: string
}

export interface ToastMessage {
  id: number
  message: string
  tone: 'success' | 'info' | 'error'
}
