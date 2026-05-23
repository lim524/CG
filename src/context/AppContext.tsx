import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { db, ensureDefaultShortcuts, getAppSettings, saveAppSettings } from '../db'
import { getTranslations, type TranslationKeys } from '../i18n'
import type {
  AISettings,
  AppSettingsRecord,
  Language,
  Persona,
  Theme,
} from '../types'

interface AppContextValue {
  ready: boolean
  settings: AppSettingsRecord
  t: TranslationKeys
  updateSettings: (patch: Partial<Omit<AppSettingsRecord, 'id'>>) => Promise<void>
  updateAI: (patch: Partial<AISettings>) => Promise<void>
  updatePersona: (patch: Partial<Persona>) => Promise<void>
  setLanguage: (lang: Language) => Promise<void>
  setTheme: (theme: Theme) => Promise<void>
}

const AppContext = createContext<AppContextValue | null>(null)

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState<AppSettingsRecord | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await db.open()
        await ensureDefaultShortcuts()
        const s = await getAppSettings()
        if (cancelled) return
        applyTheme(s.theme)
        setSettings(s)
        setReady(true)
      } catch (err) {
        console.error('Failed to initialize app storage:', err)
        if (cancelled) return
        const fallback = await getAppSettings().catch(() => null)
        if (fallback) {
          applyTheme(fallback.theme)
          setSettings(fallback)
          setReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const updateSettings = useCallback(
    async (patch: Partial<Omit<AppSettingsRecord, 'id'>>) => {
      const next = await saveAppSettings(patch)
      if (patch.theme) applyTheme(next.theme)
      setSettings(next)
    },
    [],
  )

  const updateAI = useCallback(async (patch: Partial<AISettings>) => {
    const current = await getAppSettings()
    const nextAI = { ...current.ai, ...patch }
    if (patch.parameters) {
      nextAI.parameters = { ...current.ai.parameters, ...patch.parameters }
    }
    const next = await saveAppSettings({ ai: nextAI })
    setSettings(next)
  }, [])

  const updatePersona = useCallback(async (patch: Partial<Persona>) => {
    const current = await getAppSettings()
    const next = await saveAppSettings({
      persona: { ...current.persona, ...patch },
    })
    setSettings(next)
  }, [])

  const setLanguage = useCallback(
    async (lang: Language) => updateSettings({ language: lang }),
    [updateSettings],
  )

  const setTheme = useCallback(
    async (theme: Theme) => updateSettings({ theme }),
    [updateSettings],
  )

  const value = useMemo<AppContextValue | null>(() => {
    if (!settings) return null
    return {
      ready,
      settings,
      t: getTranslations(settings.language),
      updateSettings,
      updateAI,
      updatePersona,
      setLanguage,
      setTheme,
    }
  }, [ready, settings, updateSettings, updateAI, updatePersona, setLanguage, setTheme])

  if (!value) {
    return (
      <div className="app-loading">
        <span>Loading...</span>
      </div>
    )
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export async function registerModel(modelName: string): Promise<string[]> {
  const trimmed = modelName.trim()
  if (!trimmed) return []
  const current = await getAppSettings()
  if (current.ai.registeredModels.includes(trimmed)) {
    return current.ai.registeredModels
  }
  const registeredModels = [...current.ai.registeredModels, trimmed]
  await saveAppSettings({
    ai: { ...current.ai, registeredModels, model: current.ai.model || trimmed },
  })
  return registeredModels
}

export { db }
