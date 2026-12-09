export function relativeTime(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime())
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
export const initials = (name: string) => name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase()

export function analysisSource(provider: 'gemini' | 'rules' | 'seeded' | null | undefined, model?: string | null) {
  if (provider === 'gemini') return { label: `Gemini${model ? ` · ${model}` : ''}`, tone: 'violet' as const }
  if (provider === 'rules') return { label: 'Rules fallback · server', tone: 'amber' as const }
  if (provider === 'seeded') return { label: 'Seeded sample', tone: 'blue' as const }
  return { label: 'Not analysed for this request', tone: 'neutral' as const }
}
