import type { BriefSections, Requirement, RequirementCategory } from '../types'
import { emptyBrief } from '../data/brief'

export function buildBriefFromConfirmed(requirements: Requirement[]): BriefSections {
  const sections = emptyBrief()
  const pick = (categories: RequirementCategory[]) => requirements
    .filter(item => item.classification === 'confirmed' && categories.includes(item.category))
    .map(item => item.description)
  const assign = (key: keyof BriefSections, categories: RequirementCategory[]) => {
    const items = pick(categories)
    if (items.length) sections[key] = items
  }
  assign('overview', ['Scope'])
  assign('scope', ['Scope'])
  assign('features', ['Functionality'])
  const deliverables = requirements.filter(item => item.classification === 'confirmed' && /\b(deliver|provide|include|produce|hand over|handover|publish|launch|build|create)\b/i.test(item.description)).map(item => item.description)
  if (deliverables.length) sections.deliverables = deliverables
  assign('audience', ['Audience'])
  assign('constraints', ['Budget', 'Design'])
  assign('timeline', ['Timeline'])
  assign('responsibilities', ['Responsibilities'])
  assign('acceptance', ['Quality'])
  return sections
}

export function syncBriefWithConfirmed(requirements: Requirement[]): BriefSections {
  return buildBriefFromConfirmed(requirements)
}
