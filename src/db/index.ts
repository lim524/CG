import Dexie, { type Table } from 'dexie'
import type {
  AppSettingsRecord,
  Character,
  ChatMessage,
  Module,
  PromptTemplate,
  Shortcut,
} from '../types'
import type {
  CharacterConfig,
  ChatSession,
  ImageAsset,
  LorebookEntry,
  RegexScript,
} from '../types/chatroom'
import {
  DEFAULT_AI_SETTINGS,
  DEFAULT_PERSONA,
} from '../types'

export class ChatGameDB extends Dexie {
  characters!: Table<Character, string>
  messages!: Table<ChatMessage, string>
  modules!: Table<Module, string>
  prompts!: Table<PromptTemplate, string>
  shortcuts!: Table<Shortcut, string>
  settings!: Table<AppSettingsRecord, string>
  characterConfigs!: Table<CharacterConfig, string>
  chatSessions!: Table<ChatSession, string>
  lorebookEntries!: Table<LorebookEntry, string>
  imageAssets!: Table<ImageAsset, string>
  regexScripts!: Table<RegexScript, string>

  constructor() {
    super('ChatGameDB')
    this.version(1).stores({
      characters: 'id, lastMessageAt',
      messages: 'id, characterId, createdAt',
      modules: 'id, type, updatedAt',
      prompts: 'id, updatedAt',
      shortcuts: 'id',
      settings: 'id',
    })
    this.version(2)
      .stores({
        characters: 'id, lastMessageAt',
        messages: 'id, characterId, sessionId, createdAt, [characterId+sessionId]',
        modules: 'id, type, updatedAt',
        prompts: 'id, updatedAt',
        shortcuts: 'id',
        settings: 'id',
        characterConfigs: 'characterId',
        chatSessions: 'id, characterId, updatedAt',
        lorebookEntries: 'id, characterId, order',
        imageAssets: 'id, characterId',
        regexScripts: 'id, characterId',
      })
      .upgrade(async (tx) => {
        const messages = await tx.table('messages').toArray()
        for (const msg of messages) {
          if (!msg.sessionId) {
            await tx.table('messages').update(msg.id, {
              sessionId: `legacy-${msg.characterId}`,
            })
          }
        }
      })
  }
}

export const db = new ChatGameDB()

export async function getAppSettings(): Promise<AppSettingsRecord> {
  const existing = await db.settings.get('app')
  if (existing) return existing

  const defaults: AppSettingsRecord = {
    id: 'app',
    language: 'ko',
    theme: 'dark',
    ai: { ...DEFAULT_AI_SETTINGS, parameters: { ...DEFAULT_AI_SETTINGS.parameters } },
    persona: { ...DEFAULT_PERSONA },
  }
  await db.settings.put(defaults)
  return defaults
}

export async function saveAppSettings(
  patch: Partial<Omit<AppSettingsRecord, 'id'>>,
): Promise<AppSettingsRecord> {
  const current = await getAppSettings()
  const next: AppSettingsRecord = { ...current, ...patch, id: 'app' }
  await db.settings.put(next)
  return next
}

const DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: 'send', action: 'sendMessage', keys: 'Enter' },
  { id: 'newline', action: 'newLine', keys: 'Shift+Enter' },
  { id: 'regenerate', action: 'regenerate', keys: 'Ctrl+R' },
  { id: 'stop', action: 'stopGeneration', keys: 'Escape' },
  { id: 'home', action: 'goHome', keys: 'Ctrl+H' },
  { id: 'settings', action: 'openSettings', keys: 'Ctrl+,' },
]

export async function ensureDefaultShortcuts(): Promise<void> {
  await db.shortcuts.bulkPut(DEFAULT_SHORTCUTS)
}
