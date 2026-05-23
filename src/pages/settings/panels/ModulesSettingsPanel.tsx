import { useState } from 'react'
import { db } from '../../../db'
import { useApp } from '../../../context/AppContext'
import { useLiveQuery } from '../../../hooks/useLiveQuery'
import { createId } from '../../../utils/id'
import { downloadJson, parseJsonFile, pickJsonFile } from '../../../utils/importExport'
import type { Module, ModuleType } from '../../../types'

const MODULE_TYPES: ModuleType[] = ['lorebook', 'regex', 'asset']

export function ModulesSettingsPanel() {
  const { t } = useApp()
  const modules = useLiveQuery(() => db.modules.orderBy('updatedAt').reverse().toArray(), [])
  const [editing, setEditing] = useState<Module | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    name: '',
    type: 'lorebook' as ModuleType,
    content: '',
    enabled: true,
  })

  const typeLabel = (type: ModuleType) => {
    const m = t.settings.modules
    if (type === 'lorebook') return m.lorebook
    if (type === 'regex') return m.regex
    return m.asset
  }

  function openCreate() {
    setCreating(true)
    setEditing(null)
    setForm({ name: '', type: 'lorebook', content: '', enabled: true })
  }

  function openEdit(mod: Module) {
    setEditing(mod)
    setCreating(false)
    setForm({
      name: mod.name,
      type: mod.type,
      content: mod.content,
      enabled: mod.enabled,
    })
  }

  async function handleSave() {
    const now = Date.now()
    if (editing) {
      await db.modules.update(editing.id, {
        ...form,
        updatedAt: now,
      })
    } else {
      await db.modules.add({
        id: createId(),
        ...form,
        createdAt: now,
        updatedAt: now,
      })
    }
    setCreating(false)
    setEditing(null)
  }

  async function handleDelete(id: string) {
    await db.modules.delete(id)
    if (editing?.id === id) setEditing(null)
  }

  async function handleImport() {
    try {
      const raw = await pickJsonFile()
      const data = await parseJsonFile<Module | Module[]>(raw)
      const list = Array.isArray(data) ? data : [data]
      const now = Date.now()
      for (const item of list) {
        await db.modules.put({
          id: item.id || createId(),
          name: item.name || 'Imported',
          type: item.type ?? 'lorebook',
          content: item.content ?? '',
          enabled: item.enabled ?? true,
          createdAt: item.createdAt ?? now,
          updatedAt: now,
        })
      }
    } catch {
      /* user cancelled */
    }
  }

  function handleExport() {
    const list = modules ?? []
    downloadJson(`chatgame-modules-${Date.now()}.json`, list)
  }

  const showForm = creating || editing

  return (
    <div className="settings-panel">
      <h2>{t.settings.modules.title}</h2>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          {t.settings.modules.create}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => void handleImport()}>
          {t.settings.modules.import}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExport}
          disabled={!modules?.length}
        >
          {t.settings.modules.export}
        </button>
      </div>

      {showForm && (
        <div className="editor-card">
          <div className="form-group">
            <label>{t.settings.modules.name}</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>{t.settings.modules.type}</label>
            <select
              value={form.type}
              onChange={(e) =>
                setForm((f) => ({ ...f, type: e.target.value as ModuleType }))
              }
            >
              {MODULE_TYPES.map((tp) => (
                <option key={tp} value={tp}>
                  {typeLabel(tp)}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>{t.settings.modules.content}</label>
            <textarea
              rows={10}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>
          <label className="option-item">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
            />
            <span>{t.settings.modules.enabled}</span>
          </label>
          <div className="toolbar">
            <button type="button" className="btn btn-primary" onClick={() => void handleSave()}>
              {t.settings.modules.save}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setCreating(false)
                setEditing(null)
              }}
            >
              {t.settings.modules.cancel}
            </button>
          </div>
        </div>
      )}

      <ul className="item-list">
        {(modules ?? []).length === 0 && !showForm && (
          <li className="text-muted">{t.settings.modules.empty}</li>
        )}
        {(modules ?? []).map((mod) => (
          <li key={mod.id} className="item-list-row">
            <div>
              <strong>{mod.name}</strong>
              <span className="item-meta">
                {typeLabel(mod.type)} · {mod.enabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <div className="item-actions">
              <button type="button" className="btn btn-ghost" onClick={() => openEdit(mod)}>
                {t.settings.modules.edit}
              </button>
              <button
                type="button"
                className="btn btn-ghost danger"
                onClick={() => void handleDelete(mod.id)}
              >
                {t.settings.modules.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
