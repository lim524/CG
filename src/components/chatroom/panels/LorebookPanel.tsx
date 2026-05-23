import { useState } from 'react'
import { Download, Plus, Trash2, Upload } from 'lucide-react'
import { db } from '../../../db'
import type { LorebookEntry } from '../../../types/chatroom'
import { createId } from '../../../utils/id'
import { downloadJson, parseJsonFile, pickJsonFiles } from '../../../utils/importExport'

interface Props {
  characterId: string
  entries: LorebookEntry[]
  onRefresh: () => void
}

export function LorebookPanel({ characterId, entries, onRefresh }: Props) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set())

  function toggleOpen(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function createEntry() {
    const order = entries.length
    await db.lorebookEntries.add({
      id: createId(),
      characterId,
      name: `로어북 ${order + 1}`,
      activationKey: '',
      order,
      prompt: '',
      alwaysActive: false,
      multipleKeys: false,
      useRegex: false,
      enabled: true,
    })
    onRefresh()
  }

  async function updateEntry(id: string, patch: Partial<LorebookEntry>) {
    await db.lorebookEntries.update(id, patch)
    onRefresh()
  }

  async function removeEntry(id: string) {
    await db.lorebookEntries.delete(id)
    onRefresh()
  }

  async function handleImport() {
    try {
      const raws = await pickJsonFiles()
      for (const raw of raws) {
        const data = await parseJsonFile<LorebookEntry | LorebookEntry[]>(raw)
        const list = Array.isArray(data) ? data : [data]
        for (const item of list) {
          await db.lorebookEntries.put({
            ...item,
            id: item.id || createId(),
            characterId,
          })
        }
      }
      onRefresh()
    } catch {
      /* cancelled */
    }
  }

  function handleExport() {
    downloadJson(`lorebook-${characterId}.json`, entries)
  }

  return (
    <div>
      <div className="cr-toolbar">
        <button type="button" className="cr-btn-sm primary" onClick={() => void createEntry()} title="생성">
          <Plus size={14} />
        </button>
        <button type="button" className="cr-btn-sm" onClick={() => void handleImport()} title="Import">
          <Upload size={14} />
        </button>
        <button
          type="button"
          className="cr-btn-sm"
          onClick={handleExport}
          disabled={!entries.length}
          title="Export"
        >
          <Download size={14} />
        </button>
      </div>
      {entries
        .sort((a, b) => a.order - b.order)
        .map((entry) => (
          <div key={entry.id} className="cr-accordion">
            <div
              className="cr-accordion-header"
              onClick={() => toggleOpen(entry.id)}
              onKeyDown={() => {}}
              role="button"
              tabIndex={0}
            >
              <span>{entry.name}</span>
              <span>{openIds.has(entry.id) ? '▼' : '▶'}</span>
            </div>
            {openIds.has(entry.id) && (
              <div className="cr-accordion-body">
                <div className="cr-form-group">
                  <label>이름</label>
                  <input
                    value={entry.name}
                    onChange={(e) => void updateEntry(entry.id, { name: e.target.value })}
                  />
                </div>
                <div className="cr-form-group">
                  <label>활성화 키</label>
                  <input
                    value={entry.activationKey}
                    onChange={(e) =>
                      void updateEntry(entry.id, { activationKey: e.target.value })
                    }
                  />
                </div>
                <div className="cr-form-group">
                  <label>배치 순서</label>
                  <input
                    type="number"
                    value={entry.order}
                    onChange={(e) =>
                      void updateEntry(entry.id, { order: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="cr-form-group">
                  <label>프롬프트</label>
                  <textarea
                    rows={4}
                    value={entry.prompt}
                    onChange={(e) => void updateEntry(entry.id, { prompt: e.target.value })}
                  />
                </div>
                <div className="cr-toggle-row">
                  <span>언제나 활성화</span>
                  <input
                    type="checkbox"
                    checked={entry.alwaysActive}
                    onChange={(e) =>
                      void updateEntry(entry.id, { alwaysActive: e.target.checked })
                    }
                  />
                </div>
                <div className="cr-toggle-row">
                  <span>멀티플 키</span>
                  <input
                    type="checkbox"
                    checked={entry.multipleKeys}
                    onChange={(e) =>
                      void updateEntry(entry.id, { multipleKeys: e.target.checked })
                    }
                  />
                </div>
                <div className="cr-toggle-row">
                  <span>정규식 사용</span>
                  <input
                    type="checkbox"
                    checked={entry.useRegex}
                    onChange={(e) =>
                      void updateEntry(entry.id, { useRegex: e.target.checked })
                    }
                  />
                </div>
                <div className="cr-toggle-row">
                  <span>활성</span>
                  <input
                    type="checkbox"
                    checked={entry.enabled}
                    onChange={(e) =>
                      void updateEntry(entry.id, { enabled: e.target.checked })
                    }
                  />
                </div>
                <button
                  type="button"
                  className="cr-btn-sm danger"
                  onClick={() => void removeEntry(entry.id)}
                >
                  <Trash2 size={13} /> 삭제
                </button>
              </div>
            )}
          </div>
        ))}
    </div>
  )
}
