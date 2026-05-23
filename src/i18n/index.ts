import type { Language } from '../types'
import type { TranslationKeys } from './types'
import { ko } from './locales/ko'
import { en } from './locales/en'
import { ja } from './locales/ja'
import { zh } from './locales/zh'

const packages: Record<Language, TranslationKeys> = {
  ko,
  en,
  ja,
  zh,
}

export function getTranslations(lang: Language): TranslationKeys {
  return packages[lang] ?? packages.ko
}

export type { TranslationKeys } from './types'
