export type Language = 'ko' | 'en' | 'ja' | 'zh'
export type Theme = 'dark' | 'light'
export type ModuleType = 'lorebook' | 'regex' | 'asset'
export type SettingsSection =
  | 'ai'
  | 'persona'
  | 'language'
  | 'interface'
  | 'modules'
  | 'prompts'
  | 'shortcuts'

export interface AIParameters {
  maxInputLength: number
  maxOutputLength: number
  temperature: number
  topK: number
  topP: number
}

export interface AISettings {
  apiKey: string
  baseUrl: string
  model: string
  registeredModels: string[]
  parameters: AIParameters
}

export interface Persona {
  name: string
  description: string
}

export interface Module {
  id: string
  name: string
  type: ModuleType
  content: string
  enabled: boolean
  createdAt: number
  updatedAt: number
}

export interface PromptTemplate {
  id: string
  name: string
  content: string
  createdAt: number
  updatedAt: number
}

export interface Shortcut {
  id: string
  action: string
  keys: string
}

export interface Character {
  id: string
  name: string
  avatar?: string
  description?: string
  lastMessageAt: number
  lastMessagePreview?: string
}

export interface ChatMessage {
  id: string
  characterId: string
  sessionId: string
  role: 'user' | 'assistant' | 'system'
  content: string
  displayContent?: string
  createdAt: number
}

export interface AppSettingsRecord {
  id: 'app'
  language: Language
  theme: Theme
  ai: AISettings
  persona: Persona
  activePromptId?: string
}

export const DEFAULT_AI_PARAMETERS: AIParameters = {
  maxInputLength: 8192,
  maxOutputLength: 2048,
  temperature: 0.7,
  topK: 40,
  topP: 0.9,
}

export const DEFAULT_AI_SETTINGS: AISettings = {
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: '',
  registeredModels: [],
  parameters: { ...DEFAULT_AI_PARAMETERS },
}

export const DEFAULT_PERSONA: Persona = {
  name: '',
  description: '',
}
