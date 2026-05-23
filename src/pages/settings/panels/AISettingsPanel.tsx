import { useState } from 'react'
import { useApp } from '../../../context/AppContext'
import { getAppSettings } from '../../../db'

export function AISettingsPanel() {
  const { t, settings, updateAI } = useApp()
  const [tab, setTab] = useState<'model' | 'parameters'>('model')
  const [saved, setSaved] = useState(false)
  const [newModelInput, setNewModelInput] = useState('')
  const ai = settings.ai

  async function handleSaveModel() {
    await updateAI({
      apiKey: ai.apiKey,
      baseUrl: ai.baseUrl,
      model: ai.model,
      registeredModels: ai.registeredModels,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleRegisterModel() {
    const trimmed = newModelInput.trim()
    if (!trimmed) return
    const current = await getAppSettings()
    if (!current.ai.registeredModels.includes(trimmed)) {
      await updateAI({
        registeredModels: [...current.ai.registeredModels, trimmed],
        model: current.ai.model || trimmed,
      })
    } else if (!current.ai.model) {
      await updateAI({ model: trimmed })
    }
    setNewModelInput('')
  }

  async function handleSaveParameters() {
    await updateAI({ parameters: ai.parameters })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="settings-panel">
      <div className="settings-tabs">
        <button
          type="button"
          className={`settings-tab ${tab === 'model' ? 'active' : ''}`}
          onClick={() => setTab('model')}
        >
          {t.settings.ai.model}
        </button>
        <button
          type="button"
          className={`settings-tab ${tab === 'parameters' ? 'active' : ''}`}
          onClick={() => setTab('parameters')}
        >
          {t.settings.ai.parameters}
        </button>
      </div>

      {tab === 'model' && (
        <section>
          <div className="form-group">
            <label htmlFor="api-key">{t.settings.ai.apiKey}</label>
            <input
              id="api-key"
              type="password"
              value={ai.apiKey}
              onChange={(e) => void updateAI({ apiKey: e.target.value })}
              placeholder="sk-..."
              autoComplete="off"
            />
            <span className="form-hint">{t.settings.ai.apiKeyHint}</span>
          </div>

          <div className="form-group">
            <label htmlFor="base-url">{t.settings.ai.baseUrl}</label>
            <input
              id="base-url"
              type="url"
              value={ai.baseUrl}
              onChange={(e) => void updateAI({ baseUrl: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="model-input">{t.settings.ai.modelName}</label>
            <div className="form-row">
              <input
                id="model-input"
                type="text"
                value={newModelInput}
                onChange={(e) => setNewModelInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    void handleRegisterModel()
                  }
                }}
                placeholder="gpt-4o, claude-3-5-sonnet, ..."
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void handleRegisterModel()}
              >
                {t.settings.ai.registerModel}
              </button>
            </div>
            <span className="form-hint">{t.settings.ai.modelNameHint}</span>
          </div>

          {ai.registeredModels.length > 0 && (
            <div className="form-group">
              <label htmlFor="model-select">{t.settings.ai.selectModel}</label>
              <select
                id="model-select"
                value={ai.model}
                onChange={(e) => void updateAI({ model: e.target.value })}
              >
                <option value="">—</option>
                {ai.registeredModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <span className="form-hint">{t.settings.ai.registeredModels}</span>
            </div>
          )}

          <button type="button" className="btn btn-primary" onClick={() => void handleSaveModel()}>
            {t.common.save}
          </button>
        </section>
      )}

      {tab === 'parameters' && (
        <section>
          <div className="form-group">
            <label htmlFor="max-in">{t.settings.ai.maxInput}</label>
            <input
              id="max-in"
              type="number"
              min={512}
              max={200000}
              value={ai.parameters.maxInputLength}
              onChange={(e) =>
                void updateAI({
                  parameters: {
                    ...ai.parameters,
                    maxInputLength: Number(e.target.value),
                  },
                })
              }
            />
          </div>
          <div className="form-group">
            <label htmlFor="max-out">{t.settings.ai.maxOutput}</label>
            <input
              id="max-out"
              type="number"
              min={64}
              max={100000}
              value={ai.parameters.maxOutputLength}
              onChange={(e) =>
                void updateAI({
                  parameters: {
                    ...ai.parameters,
                    maxOutputLength: Number(e.target.value),
                  },
                })
              }
            />
          </div>
          <div className="form-group">
            <label htmlFor="temp">
              {t.settings.ai.temperature} ({ai.parameters.temperature})
            </label>
            <input
              id="temp"
              type="range"
              min={0}
              max={2}
              step={0.05}
              value={ai.parameters.temperature}
              onChange={(e) =>
                void updateAI({
                  parameters: {
                    ...ai.parameters,
                    temperature: Number(e.target.value),
                  },
                })
              }
            />
          </div>
          <div className="form-group">
            <label htmlFor="topk">
              {t.settings.ai.topK} ({ai.parameters.topK})
            </label>
            <input
              id="topk"
              type="range"
              min={0}
              max={200}
              step={1}
              value={ai.parameters.topK}
              onChange={(e) =>
                void updateAI({
                  parameters: { ...ai.parameters, topK: Number(e.target.value) },
                })
              }
            />
          </div>
          <div className="form-group">
            <label htmlFor="topp">
              {t.settings.ai.topP} ({ai.parameters.topP})
            </label>
            <input
              id="topp"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={ai.parameters.topP}
              onChange={(e) =>
                void updateAI({
                  parameters: { ...ai.parameters, topP: Number(e.target.value) },
                })
              }
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void handleSaveParameters()}
          >
            {t.common.save}
          </button>
        </section>
      )}

      {saved && <p className="form-success">{t.settings.ai.saved}</p>}
    </div>
  )
}
