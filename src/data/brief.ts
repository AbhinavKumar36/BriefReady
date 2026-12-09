import type { BriefKey, BriefSections } from '../types'

export const TBC = 'To be confirmed'

export const briefMeta: { key: BriefKey; title: string; description: string }[] = [
  { key: 'overview', title: 'Project overview', description: 'A shared understanding of what we’re making.' },
  { key: 'objectives', title: 'Objectives', description: 'The outcomes this project should create.' },
  { key: 'audience', title: 'Target audience', description: 'Who the experience is designed for.' },
  { key: 'scope', title: 'Scope', description: 'The boundaries of the work.' },
  { key: 'features', title: 'Features', description: 'The capabilities explicitly requested.' },
  { key: 'deliverables', title: 'Deliverables', description: 'What will be handed over.' },
  { key: 'constraints', title: 'Constraints', description: 'Budget, technical, and practical boundaries.' },
  { key: 'timeline', title: 'Timeline', description: 'Dates, milestones, and dependencies.' },
  { key: 'responsibilities', title: 'Responsibilities', description: 'Who owns which part of the work.' },
  { key: 'acceptance', title: 'Acceptance criteria', description: 'How we’ll know the work is complete.' },
]

export const emptyBrief = (): BriefSections => Object.fromEntries(briefMeta.map(({ key }) => [key, [TBC]])) as BriefSections
export const isUnresolved = (items: string[]) => !items.length || items.every(item => !item.trim() || item.trim() === TBC)
