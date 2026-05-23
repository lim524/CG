import { useState } from 'react'
import { useApp } from '../../../context/AppContext'

export function PersonaSettingsPanel() {
  const { t, settings, updatePersona } = useApp()
  const [saved, setSaved] = useState(false)
  const persona = settings.persona

  async function handleSave() {
    await updatePersona(persona)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="settings-panel">
      <h2>{t.settings.sections.persona}</h2>
      <p className="form-hint">{t.settings.persona.hint}</p>

      <div className="form-group">
        <label htmlFor="persona-name">{t.settings.persona.name}</label>
        <input
          id="persona-name"
          type="text"
          value={persona.name}
          onChange={(e) => void updatePersona({ name: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="persona-desc">{t.settings.persona.description}</label>
        <textarea
          id="persona-desc"
          rows={8}
          value={persona.description}
          onChange={(e) => void updatePersona({ description: e.target.value })}
        />
      </div>

      <button type="button" className="btn btn-primary" onClick={() => void handleSave()}>
        {t.common.save}
      </button>
      {saved && <p className="form-success">{t.settings.ai.saved}</p>}
    </div>
  )
}
