import { useState } from 'react'
import { Download, Plus, Trash2, Upload } from 'lucide-react'
import { db } from '../../../db'
import type { CharacterConfig, RegexScript, RegexScriptMode } from '../../../types/chatroom'
import { createId } from '../../../utils/id'
import {
  downloadJson,
  parseJsonFile,
  pickJsonFiles,
} from '../../../utils/importExport'

const MODES: { value: RegexScriptMode; label: string }[] = [
  { value: 'input', label: '입력문 수정' },
  { value: 'output', label: '출력문 수정' },
  { value: 'request', label: '리퀘스트 수정' },
  { value: 'display', label: '디스플레이 수정' },
]

interface Props {
  characterId: string
  config: CharacterConfig
  scripts: RegexScript[]
  onConfigChange: (patch: Partial<CharacterConfig>) => void
  onRefresh: () => void
}

export function ScriptsPanel({
  characterId,
  config,
  scripts,
  onConfigChange,
  onRefresh,
}: Props) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set())

  function toggleOpen(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function addScript() {
    const id = createId()
    await db.regexScripts.add({
      id,
      characterId,
      name: `스크립트 ${scripts.length + 1}`,
      mode: 'output',
      patternIn: '',
      patternOut: '',
      enabled: true,
    })
    setOpenIds((prev) => new Set(prev).add(id))
    onRefresh()
  }

  async function updateScript(id: string, patch: Partial<RegexScript>) {
    await db.regexScripts.update(id, patch)
    onRefresh()
  }

  async function removeScript(id: string) {
    await db.regexScripts.delete(id)
    onRefresh()
  }

  async function handleImport() {
    try {
      const raws = await pickJsonFiles()
      for (const raw of raws) {
        const data = await parseJsonFile<RegexScript | RegexScript[]>(raw)
        const list = Array.isArray(data) ? data : [data]
        for (const item of list) {
          await db.regexScripts.put({
            id: item.id || createId(),
            characterId,
            name: item.name || 'Imported',
            mode: item.mode ?? 'output',
            patternIn: item.patternIn ?? '',
            patternOut: item.patternOut ?? '',
            enabled: item.enabled ?? true,
          })
        }
      }
      onRefresh()
    } catch {
      /* cancelled */
    }
  }

  function handleExport() {
    downloadJson(`regex-scripts-${characterId}.json`, scripts)
  }

  return (
    <div>
      <p className="cr-section-title">백그라운드 임베딩</p>
      <p className="cr-hint">채팅 화면 배경 마크다운/HTML</p>
      <textarea
        rows={4}
        value={config.backgroundEmbedding}
        onChange={(e) => onConfigChange({ backgroundEmbedding: e.target.value })}
        placeholder="<div>...</div>"
        style={{
          width: '100%',
          padding: '0.45rem',
          background: '#111',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: 5,
          color: '#eee',
          font: 'inherit',
          fontSize: '0.78rem',
          marginBottom: '0.75rem',
        }}
      />

      <p className="cr-section-title">정규식 스크립트</p>
      <p className="cr-hint">IN: 슬래시 없는 정규식 · OUT: $1, @@emo 등</p>
      <div className="cr-toolbar">
        <button type="button" className="cr-btn-sm primary" onClick={() => void addScript()}>
          <Plus size={14} />
        </button>
        <button type="button" className="cr-btn-sm" onClick={() => void handleImport()} title="Import">
          <Upload size={14} />
        </button>
        <button
          type="button"
          className="cr-btn-sm"
          onClick={handleExport}
          disabled={!scripts.length}
          title="Export"
        >
          <Download size={14} />
        </button>
      </div>
      {scripts.map((s) => (
        <div key={s.id} className="cr-accordion">
          <div
            className="cr-accordion-header"
            onClick={() => toggleOpen(s.id)}
            onKeyDown={() => {}}
            role="button"
            tabIndex={0}
          >
            <span>{s.name}</span>
            <input
              type="checkbox"
              checked={s.enabled}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => void updateScript(s.id, { enabled: e.target.checked })}
            />
          </div>
          {openIds.has(s.id) && (
            <div className="cr-accordion-body">
              <div className="cr-form-group">
                <label>이름</label>
                <input
                  value={s.name}
                  onChange={(e) => void updateScript(s.id, { name: e.target.value })}
                />
              </div>
              <div className="cr-form-group">
                <label>모드</label>
                <select
                  value={s.mode}
                  onChange={(e) =>
                    void updateScript(s.id, { mode: e.target.value as RegexScriptMode })
                  }
                >
                  {MODES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="cr-form-group">
                <label>IN</label>
                <input
                  value={s.patternIn}
                  onChange={(e) => void updateScript(s.id, { patternIn: e.target.value })}
                />
              </div>
              <div className="cr-form-group">
                <label>OUT</label>
                <input
                  value={s.patternOut}
                  onChange={(e) => void updateScript(s.id, { patternOut: e.target.value })}
                />
              </div>
              <button
                type="button"
                className="cr-btn-sm danger"
                onClick={() => void removeScript(s.id)}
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
