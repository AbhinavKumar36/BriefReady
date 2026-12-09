import type { ClarificationQuestion, Project } from '../types'
import { briefMeta, TBC } from '../data/brief'

export function briefToMarkdown(project: Project): string {
  const source = project.analysisProvider === 'gemini' ? 'Gemini' : project.analysisProvider === 'rules' ? 'Rules fallback (server)' : project.analysisProvider === 'seeded' ? 'Seeded sample analysis' : 'Not analysed for this request'
  const lines = [`# ${project.title}`, '', `Client: ${project.client || TBC}`, `Analysis source: ${source}`, '', '> Draft brief. “To be confirmed” fields are unresolved, not agreed requirements.', '']
  briefMeta.forEach(({ key, title }) => {
    lines.push(`## ${title}`, '')
    const items = project.sections[key].length ? project.sections[key] : [TBC]
    items.forEach(item => lines.push(`- ${item || TBC}`))
    lines.push('')
  })
  return lines.join('\n')
}

export function questionsToText(questions: ClarificationQuestion[]): string {
  const groups = ['Scope', 'Functionality', 'Timeline', 'Responsibilities'] as const
  return groups.map(group => {
    const items = questions.filter(q => q.category === group)
    if (!items.length) return ''
    return `## ${group}\n\n${items.map((q, i) => `${i + 1}. [${q.priority}] ${q.question}\n   Why this matters: ${q.why}${q.answer ? `\n   Client response: ${q.answer}` : ''}`).join('\n\n')}`
  }).filter(Boolean).join('\n\n')
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* fall through to local fallback */ }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  area.remove()
  return ok
}

export function downloadText(filename: string, text: string, type = 'text/markdown') {
  const blob = new Blob([text], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brief'
