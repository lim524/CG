export type RegexScriptMode = 'input' | 'output' | 'request' | 'display'

export type SidebarTab = 'chat' | 'settings'
export type SettingsPanel = 'profile' | 'assets' | 'lorebook' | 'scripts'

export interface CharacterConfig {
  characterId: string
  profileName: string
  profileDescription: string
  /** Shown in the dialogue box when the session has no assistant reply yet */
  firstMessage: string
  /** Dialogue box width (% of viewport, 20–90) */
  dialogueWidth: number
  /** Dialogue box max height (vh, 10–60) */
  dialogueHeight: number
  /** Dialogue box center X (% of stage, 5–95) */
  dialogueX: number
  /** Dialogue box center Y (% of stage, 10–90) */
  dialogueY: number
  /** Model used in this chat room (falls back to global AI settings) */
  chatModel: string
  backgroundEmbedding: string
  activeAssetId?: string
  lockedEmotion?: string
}

export const DEFAULT_DIALOGUE_WIDTH = 42
export const DEFAULT_DIALOGUE_HEIGHT = 18
export const DEFAULT_DIALOGUE_X = 50
export const DEFAULT_DIALOGUE_Y = 68

export interface ChatSession {
  id: string
  characterId: string
  title: string
  createdAt: number
  updatedAt: number
  enabledModuleIds: string[]
}

export interface LorebookEntry {
  id: string
  characterId: string
  name: string
  activationKey: string
  order: number
  prompt: string
  alwaysActive: boolean
  multipleKeys: boolean
  useRegex: boolean
  enabled: boolean
}

export interface ImageAsset {
  id: string
  characterId: string
  name: string
  tags: string
  dataUrl: string
  enabled: boolean
}

export interface RegexScript {
  id: string
  characterId: string
  name: string
  mode: RegexScriptMode
  patternIn: string
  patternOut: string
  enabled: boolean
}

export const DEFAULT_CHARACTER_CONFIG = (
  characterId: string,
  name = '',
  description = '',
): CharacterConfig => ({
  characterId,
  profileName: name,
  profileDescription: description,
  firstMessage: '',
  dialogueWidth: DEFAULT_DIALOGUE_WIDTH,
  dialogueHeight: DEFAULT_DIALOGUE_HEIGHT,
  dialogueX: DEFAULT_DIALOGUE_X,
  dialogueY: DEFAULT_DIALOGUE_Y,
  chatModel: '',
  backgroundEmbedding: '',
})

export function normalizeCharacterConfig(
  config: Partial<CharacterConfig> & { characterId: string },
): CharacterConfig {
  return {
    ...DEFAULT_CHARACTER_CONFIG(config.characterId),
    ...config,
    firstMessage: config.firstMessage ?? '',
    dialogueWidth: clamp(config.dialogueWidth ?? DEFAULT_DIALOGUE_WIDTH, 20, 90),
    dialogueHeight: clamp(config.dialogueHeight ?? DEFAULT_DIALOGUE_HEIGHT, 10, 60),
    dialogueX: clamp(config.dialogueX ?? DEFAULT_DIALOGUE_X, 5, 95),
    dialogueY: clamp(config.dialogueY ?? DEFAULT_DIALOGUE_Y, 10, 90),
    chatModel: config.chatModel ?? '',
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}
