import type { RegexScript, RegexScriptMode } from '../types/chatroom'

export interface RegexApplyResult {
  text: string
  emotion?: string
}

function applyOne(text: string, patternIn: string, patternOut: string): RegexApplyResult {
  if (!patternIn.trim()) return { text }

  try {
    const regex = new RegExp(patternIn, 'g')

    if (patternOut.startsWith('@@emo')) {
      const emoMatch = patternOut.match(/^@@emo\s+(.+)$/i)
      if (emoMatch && regex.test(text)) {
        return { text, emotion: emoMatch[1].trim() }
      }
      return { text }
    }

    if (patternOut.startsWith('@@')) {
      return { text }
    }

    return { text: text.replace(regex, patternOut) }
  } catch {
    return { text }
  }
}

export function applyRegexScripts(
  text: string,
  scripts: RegexScript[],
  mode: RegexScriptMode,
): RegexApplyResult {
  let result = text
  let emotion: string | undefined

  for (const script of scripts.filter((s) => s.enabled && s.mode === mode)) {
    const applied = applyOne(result, script.patternIn, script.patternOut)
    result = applied.text
    if (applied.emotion) emotion = applied.emotion
  }

  return { text: result, emotion }
}
