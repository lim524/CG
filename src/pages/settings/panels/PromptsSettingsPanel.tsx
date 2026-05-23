import { useState } from 'react'
import { db } from '../../../db'
import { useApp } from '../../../context/AppContext'
import { useLiveQuery } from '../../../hooks/useLiveQuery'
import { createId } from '../../../utils/id'
import { downloadJson, parseJsonFile, pickJsonFile } from '../../../utils/importExport'
import type { PromptTemplate } from '../../../types'

export function PromptsSettingsPanel() {
  const { t, settings, updateSettings } = useApp()
  const prompts = useLiveQuery(() => db.prompts.orderBy('updatedAt').reverse().toArray(), [])
  const [editing, setEditing] = useState<PromptTemplate | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', content: '' })

  function openCreate() {
    setCreating(true)
    setEditing(null)
    setForm({ name: '', content: '' })
  }

  function openEdit(p: PromptTemplate) {
    setEditing(p)
    setCreating(false)
    setForm({ name: p.name, content: p.content })
  }

  async function handleSave() {
    const now = Date.now()
    if (editing) {
      await db.prompts.update(editing.id, { ...form, updatedAt: now })
    } else {
      const id = createId()
      await db.prompts.add({
        id,
        ...form,
        createdAt: now,
        updatedAt: now,
      })
      if (!settings.activePromptId) {
        await updateSettings({ activePromptId: id })
      }
    }
    setCreating(false)
    setEditing(null)
  }

  async function handleDelete(id: string) {
    await db.prompts.delete(id)
    if (settings.activePromptId === id) {
      await updateSettings({ activePromptId: undefined })
    }
    if (editing?.id === id) setEditing(null)
  }

  async function handleImport() {
    try {
      const raw = await pickJsonFile()
      const data = await parseJsonFile<PromptTemplate | PromptTemplate[]>(raw)
      const list = Array.isArray(data) ? data : [data]
      const now = Date.now()
      for (const item of list) {
        await db.prompts.put({
          id: item.id || createId(),
          name: item.name || 'Imported',
          content: item.content ?? '',
          createdAt: item.createdAt ?? now,
          updatedAt: now,
        })
      }
    } catch {
      /* cancelled */
    }
  }

  function handleExport() {
    downloadJson(`chatgame-prompts-${Date.now()}.json`, prompts ?? [])
  }

  const showForm = creating || editing

  return (
    <div className="settings-panel">
      <h2>{t.settings.prompts.title}</h2>
      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          {t.settings.prompts.create}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => void handleImport()}>
          {t.settings.prompts.import}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleExport}
          disabled={!prompts?.length}
        >
          {t.settings.prompts.export}
        </button>
      </div>

      {showForm && (
        <div className="editor-card">
          <div className="form-group">
            <label>{t.settings.prompts.name}</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label>{t.settings.prompts.content}</label>
            <textarea
              rows={12}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>
          <div className="toolbar">
            <button type="button" className="btn btn-primary" onClick={() => void handleSave()}>
              {t.settings.prompts.save}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setCreating(false)
                setEditing(null)
              }}
            >
              {t.settings.prompts.cancel}
            </button>
          </div>
        </div>
      )}

      <div className="form-group">
        <label>{t.settings.prompts.active}</label>
        <select
          value={settings.activePromptId ?? ''}
          onChange={(e) =>
            void updateSettings({
              activePromptId: e.target.value || undefined,
            })
          }
        >
          <option value="">—</option>
          {(prompts ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <ul className="item-list">
        {(prompts ?? []).length === 0 && !showForm && (
          <li className="text-muted">{t.settings.prompts.empty}</li>
        )}
        {(prompts ?? []).map((p) => (
          <li key={p.id} className="item-list-row">
            <div>
              <strong>{p.name}</strong>
              {settings.activePromptId === p.id && (
                <span className="badge">Active</span>
              )}
            </div>
            <div className="item-actions">
              <button type="button" className="btn btn-ghost" onClick={() => openEdit(p)}>
                {t.settings.prompts.edit}
              </button>
              <button
                type="button"
                className="btn btn-ghost danger"
                onClick={() => void handleDelete(p.id)}
              >
                {t.settings.prompts.delete}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
