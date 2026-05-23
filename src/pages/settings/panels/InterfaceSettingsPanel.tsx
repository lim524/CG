import type { Theme } from '../../../types'
import { useApp } from '../../../context/AppContext'

export function InterfaceSettingsPanel() {
  const { t, settings, setTheme } = useApp()

  const themes: { value: Theme; label: string }[] = [
    { value: 'dark', label: t.settings.interface.dark },
    { value: 'light', label: t.settings.interface.light },
  ]

  return (
    <div className="settings-panel">
      <h2>{t.settings.interface.title}</h2>
      <div className="option-list">
        {themes.map(({ value, label }) => (
          <label key={value} className="option-item">
            <input
              type="radio"
              name="theme"
              checked={settings.theme === value}
              onChange={() => void setTheme(value)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
      <p className="form-hint">{t.settings.interface.moreLater}</p>
    </div>
  )
}
