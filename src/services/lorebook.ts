import type { LorebookEntry } from '../types/chatroom'

export function getActiveLorebookEntries(
  entries: LorebookEntry[],
  context: string,
): LorebookEntry[] {
  return entries
    .filter((e) => e.enabled)
    .sort((a, b) => a.order - b.order)
    .filter((entry) => matchesLorebook(entry, context))
}

function matchesLorebook(entry: LorebookEntry, context: string): boolean {
  if (entry.alwaysActive) return true
  const key = entry.activationKey.trim()
  if (!key) return false

  const keys = entry.multipleKeys
    ? key.split(/[,|]/).map((k) => k.trim()).filter(Boolean)
    : [key]

  return keys.some((k) => {
    if (entry.useRegex) {
      try {
        return new RegExp(k, 'i').test(context)
      } catch {
        return false
      }
    }
    return context.toLowerCase().includes(k.toLowerCase())
  })
}

export function buildLorebookPrompt(entries: LorebookEntry[]): string {
  if (!entries.length) return ''
  return entries
    .map((e) => `[Lorebook: ${e.name}]\n${e.prompt.trim()}`)
    .filter((s) => s.length > 10)
    .join('\n\n')
}
