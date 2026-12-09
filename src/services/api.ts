import type { Project, SampleTemplate } from '../types'

const API = '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new Error('Could not reach the BriefReady API. Start the app with npm run dev and check that the API is running.')
  }
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try { message = (await response.json()).detail || message } catch { /* Use status message. */ }
    throw new Error(message)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  health: () => request<{ status: string; database: string }>('/health'),
  config: () => request<{ analysisProvider: 'gemini' | 'rules'; geminiConfigured: boolean; geminiModel: string | null; judgeAccess: 'mock' }>('/config'),
  templates: () => request<SampleTemplate[]>('/templates'),
  projects: () => request<Project[]>('/projects'),
  createProject: (project: Pick<Project, 'title' | 'client' | 'request' | 'accent'>) => request<Project>('/projects', { method: 'POST', body: JSON.stringify(project) }),
  updateProject: (id: string, project: Partial<Project>) => request<Project>(`/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(project) }),
  deleteProject: (id: string) => request<void>(`/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  duplicateProject: (id: string) => request<Project>(`/projects/${encodeURIComponent(id)}/duplicate`, { method: 'POST' }),
  analyse: (id: string) => request<Project>(`/projects/${encodeURIComponent(id)}/analyse`, { method: 'POST' }),
  reset: () => request<Project[]>('/reset', { method: 'POST' }),
}
