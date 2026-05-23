import type { AIParameters, AISettings, Persona, PromptTemplate } from '../types'
import type { CharacterConfig, LorebookEntry } from '../types/chatroom'
import { db } from '../db'
import { buildLorebookPrompt } from './lorebook'
import { buildImageAssetPrompt } from './imageAsset'
import type { ImageAsset } from '../types/chatroom'

export interface ChatCompletionMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ChatCompletionOptions {
  messages: ChatCompletionMessage[]
  ai?: AISettings
  persona?: Persona
  prompt?: PromptTemplate | null
  characterProfile?: CharacterConfig
  lorebookEntries?: LorebookEntry[]
  imageAssets?: ImageAsset[]
  enabledModules?: { name: string; type: string; content: string }[]
}

function buildSystemPrompt(options: ChatCompletionOptions): string {
  const parts: string[] = []

  if (options.prompt?.content.trim()) {
    parts.push(options.prompt.content.trim())
  }

  const profile = options.characterProfile
  if (
    profile?.profileName.trim() ||
    profile?.profileDescription.trim() ||
    profile?.firstMessage?.trim()
  ) {
    const lines = [
      `Name: ${profile.profileName}`,
      `Description: ${profile.profileDescription}`,
    ]
    if (profile.firstMessage?.trim()) {
      lines.push(`Opening line (use as first reply when chat starts): ${profile.firstMessage.trim()}`)
    }
    parts.push(`[Character]\n${lines.join('\n')}`.trim())
  }

  const persona = options.persona
  if (persona?.name.trim() || persona?.description.trim()) {
    parts.push(
      `[User Persona]\nName: ${persona.name}\nDescription: ${persona.description}`.trim(),
    )
  }

  const lorePrompt = buildLorebookPrompt(options.lorebookEntries ?? [])
  if (lorePrompt) parts.push(lorePrompt)

  const imgPrompt = buildImageAssetPrompt(options.imageAssets ?? [])
  if (imgPrompt) parts.push(imgPrompt)

  if (options.enabledModules?.length) {
    for (const mod of options.enabledModules) {
      if (mod.type === 'lorebook' && mod.content.trim()) {
        parts.push(`[Module: ${mod.name}]\n${mod.content.trim()}`)
      }
    }
  }

  return parts.join('\n\n')
}

function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4)
}

function truncateMessages(
  messages: ChatCompletionMessage[],
  maxInputLength: number,
): ChatCompletionMessage[] {
  const maxTokens = Math.max(512, maxInputLength)
  let total = 0
  const result: ChatCompletionMessage[] = []

  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i]
    const tokens = estimateTokens(msg.content)
    if (total + tokens > maxTokens && result.length > 0) break
    total += tokens
    result.unshift(msg)
  }

  return result.length > 0 ? result : messages.slice(-1)
}

export async function chatCompletion(
  options: ChatCompletionOptions,
): Promise<string> {
  const settings = await db.settings.get('app')
  const ai = options.ai ?? settings?.ai
  if (!ai?.apiKey?.trim()) {
    throw new Error('API_KEY_REQUIRED')
  }
  if (!ai.model?.trim()) {
    throw new Error('MODEL_REQUIRED')
  }

  const systemContent = buildSystemPrompt({
    ...options,
    persona: options.persona ?? settings?.persona ?? { name: '', description: '' },
  })

  const apiMessages: ChatCompletionMessage[] = []
  if (systemContent) {
    apiMessages.push({ role: 'system', content: systemContent })
  }
  apiMessages.push(
    ...truncateMessages(options.messages, ai.parameters.maxInputLength),
  )

  const url = `${ai.baseUrl.replace(/\/$/, '')}/chat/completions`
  const body: Record<string, unknown> = {
    model: ai.model,
    messages: apiMessages,
    max_tokens: ai.parameters.maxOutputLength,
    temperature: ai.parameters.temperature,
    top_p: ai.parameters.topP,
  }

  if (ai.parameters.topK > 0) {
    body.top_k = ai.parameters.topK
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ai.apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errText = await response.text().catch(() => '')
    throw new Error(`API_ERROR:${response.status}:${errText.slice(0, 200)}`)
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('EMPTY_RESPONSE')
  return content
}

export function getAIParametersForDisplay(params: AIParameters): AIParameters {
  return { ...params }
}
