import { useMemo } from 'react'
import type { Requirement } from '../types'

export function HighlightedText({ text, requirements, selectedId }: { text: string; requirements: Requirement[]; selectedId?: string }) {
  const segments = useMemo(() => {
    const ranges = requirements.flatMap(requirement => {
      if (!requirement.quote) return []
      const start = text.indexOf(requirement.quote)
      return start < 0 ? [] : [{ start, end: start + requirement.quote.length, requirement }]
    }).sort((a, b) => a.start - b.start || b.end - a.end)
    const merged: typeof ranges = []
    ranges.forEach(range => {
      const last = merged[merged.length - 1]
      if (last && range.start < last.end) return
      merged.push(range)
    })
    const output: { text: string; requirement?: Requirement }[] = []
    let cursor = 0
    merged.forEach(range => {
      if (range.start > cursor) output.push({ text: text.slice(cursor, range.start) })
      output.push({ text: text.slice(range.start, range.end), requirement: range.requirement })
      cursor = range.end
    })
    if (cursor < text.length) output.push({ text: text.slice(cursor) })
    return output
  }, [text, requirements])
  return <p className="request-prose">{segments.map((segment, index) => segment.requirement ? <mark key={index} id={`source-${segment.requirement.id}`} className={`source-mark mark-${segment.requirement.classification} ${selectedId === segment.requirement.id ? 'mark-selected' : ''}`}>{segment.text}</mark> : <span key={index}>{segment.text}</span>)}</p>
}
