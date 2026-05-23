import type { ImageAsset } from '../types/chatroom'

export function pickBackgroundAsset(
  assets: ImageAsset[],
  activeId?: string,
  emotion?: string,
  context = '',
): ImageAsset | undefined {
  const enabled = assets.filter((a) => a.enabled)
  if (!enabled.length) return undefined

  if (emotion) {
    const byEmotion = enabled.find((a) =>
      matchesTags(a, [emotion.toLowerCase()]),
    )
    if (byEmotion) return byEmotion
  }

  if (activeId) {
    const active = enabled.find((a) => a.id === activeId)
    if (active) return active
  }

  const ctx = context.toLowerCase()
  for (const asset of enabled) {
    if (matchesTags(asset, parseTags(asset.tags))) {
      const tags = parseTags(asset.tags)
      if (tags.some((t) => ctx.includes(t))) return asset
    }
  }

  return enabled[0]
}

export function parseTags(tags: string): string[] {
  return tags
    .split(/[,;|]/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
}

function matchesTags(asset: ImageAsset, tags: string[]): boolean {
  const assetTags = parseTags(asset.tags)
  return tags.some((t) => assetTags.includes(t))
}

export function buildImageAssetPrompt(assets: ImageAsset[]): string {
  const enabled = assets.filter((a) => a.enabled)
  if (!enabled.length) return ''
  const lines = enabled.map(
    (a) => `- ${a.name} (tags: ${a.tags || 'none'})`,
  )
  return `[Available scene images]\nWhen the scene changes, output a line: [IMAGE:name]\n${lines.join('\n')}`
}

export function parseImageTag(text: string): string | undefined {
  const m = text.match(/\[IMAGE:([^\]]+)\]/i)
  return m?.[1]?.trim()
}
