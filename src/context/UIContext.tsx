import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
export type AppModal = 'new' | 'guide' | 'workspace' | 'command' | null
interface UIContextValue { modal: AppModal; sampleId: string; openNewBrief: (sampleId?: string) => void; openModal: (modal: Exclude<AppModal, null>) => void; closeModal: () => void }
const UIContext = createContext<UIContextValue | null>(null)
export function UIProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<AppModal>(null)
  const [sampleId, setSampleId] = useState('blank')
  const value = useMemo(() => ({
    modal, sampleId,
    openNewBrief: (id = 'blank') => { setSampleId(id); setModal('new') },
    openModal: (next: Exclude<AppModal, null>) => setModal(next),
    closeModal: () => setModal(null),
  }), [modal, sampleId])
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}
export function useAppShell() { const value = useContext(UIContext); if (!value) throw new Error('useAppShell must be used within UIProvider'); return value }
