import type { Language } from '../../../types'
import { useApp } from '../../../context/AppContext'

const LANGUAGES: Language[] = ['ko', 'en', 'ja', 'zh']

export function LanguageSettingsPanel() {
  const { t, settings, setLanguage } = useApp()

  const labels: Record<Language, string> = {
    ko: t.settings.language.ko,
    en: t.settings.language.en,
    ja: t.settings.language.ja,
    zh: t.settings.language.zh,
  }

  return (
    <div className="settings-panel">
      <h2>{t.settings.language.title}</h2>
      <div className="option-list">
        {LANGUAGES.map((lang) => (
          <label key={lang} className="option-item">
            <input
              type="radio"
              name="language"
              checked={settings.language === lang}
              onChange={() => void setLanguage(lang)}
            />
            <span>{labels[lang]}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
