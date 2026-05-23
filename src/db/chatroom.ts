import { db } from './index'
import type { Character } from '../types'
import type { CharacterConfig, ChatSession } from '../types/chatroom'
import { DEFAULT_CHARACTER_CONFIG, normalizeCharacterConfig } from '../types/chatroom'
import { createId } from '../utils/id'

export async function getCharacterConfig(
  characterId: string,
  fallback?: Character,
): Promise<CharacterConfig> {
  const existing = await db.characterConfigs.get(characterId)
  if (existing) {
    const normalized = normalizeCharacterConfig(existing)
    if (
      normalized.firstMessage !== existing.firstMessage ||
      normalized.dialogueWidth !== existing.dialogueWidth ||
      normalized.dialogueHeight !== existing.dialogueHeight ||
      normalized.dialogueX !== existing.dialogueX ||
      normalized.dialogueY !== existing.dialogueY ||
      normalized.chatModel !== (existing.chatModel ?? '')
    ) {
      await db.characterConfigs.put(normalized)
    }
    return normalized
  }

  const config = DEFAULT_CHARACTER_CONFIG(
    characterId,
    fallback?.name ?? '',
    fallback?.description ?? '',
  )
  await db.characterConfigs.put(config)
  return config
}

export async function saveCharacterConfig(
  config: CharacterConfig,
): Promise<void> {
  await db.characterConfigs.put(normalizeCharacterConfig(config))
}

export async function ensureDefaultSession(characterId: string): Promise<ChatSession> {
  const sessions = await db.chatSessions
    .where('characterId')
    .equals(characterId)
    .sortBy('updatedAt')

  if (sessions.length > 0) {
    return sessions[sessions.length - 1]
  }

  const now = Date.now()
  const session: ChatSession = {
    id: createId(),
    characterId,
    title: '새 채팅',
    createdAt: now,
    updatedAt: now,
    enabledModuleIds: [],
  }
  await db.chatSessions.add(session)
  return session
}

export async function createChatSession(characterId: string): Promise<ChatSession> {
  const now = Date.now()
  const session: ChatSession = {
    id: createId(),
    characterId,
    title: `채팅 ${new Date(now).toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`,
    createdAt: now,
    updatedAt: now,
    enabledModuleIds: [],
  }
  await db.chatSessions.add(session)
  return session
}

export async function migrateOrphanMessages(
  characterId: string,
  sessionId: string,
): Promise<void> {
  const all = await db.messages.where('characterId').equals(characterId).toArray()
  for (const msg of all) {
    if (!msg.sessionId || msg.sessionId.startsWith('legacy-')) {
      await db.messages.update(msg.id, { sessionId })
    }
  }
}
