import { useState } from 'react'
import { db } from '../../../db'
import { useApp } from '../../../context/AppContext'
import { useLiveQuery } from '../../../hooks/useLiveQuery'
import type { Shortcut } from '../../../types'

export function ShortcutsSettingsPanel() {
  const { t } = useApp()
  const shortcuts = useLiveQuery(() => db.shortcuts.toArray(), [])
  const [draft, setDraft] = useState<Record<string, string>>({})

  async function saveKeys(id: string) {
    const keys = draft[id]
    if (keys === undefined) return
    await db.shortcuts.update(id, { keys })
    setDraft((d) => {
      const next = { ...d }
      delete next[id]
      return next
    })
  }

  return (
    <div className="settings-panel">
      <h2>{t.settings.shortcuts.title}</h2>
      <p className="form-hint">{t.settings.shortcuts.hint}</p>
      <table className="shortcuts-table">
        <thead>
          <tr>
            <th>{t.settings.shortcuts.action}</th>
            <th>{t.settings.shortcuts.keys}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {(shortcuts ?? []).map((s: Shortcut) => (
            <tr key={s.id}>
              <td>
                <code>{s.action}</code>
              </td>
              <td>
                <input
                  value={draft[s.id] ?? s.keys}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, [s.id]: e.target.value }))
                  }
                />
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => void saveKeys(s.id)}
                >
                  {t.settings.shortcuts.save}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
