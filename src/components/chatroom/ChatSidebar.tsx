import { useState, type MouseEvent } from 'react'
import {
  BookOpen,
  Code,
  Image as ImageIcon,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react'
import { db } from '../../db'
import type { Module } from '../../types'
import type {
  CharacterConfig,
  ChatSession,
  ImageAsset,
  LorebookEntry,
  RegexScript,
  SettingsPanel,
  SidebarTab,
} from '../../types/chatroom'
import { createChatSession } from '../../db/chatroom'
import { ProfilePanel } from './panels/ProfilePanel'
import { ImageAssetsPanel } from './panels/ImageAssetsPanel'
import { LorebookPanel } from './panels/LorebookPanel'
import { ScriptsPanel } from './panels/ScriptsPanel'

interface Props {
  open: boolean
  onClose: () => void
  characterId: string
  sessions: ChatSession[]
  activeSessionId: string
  modules: Module[]
  config: CharacterConfig
  lorebooks: LorebookEntry[]
  assets: ImageAsset[]
  scripts: RegexScript[]
  onSessionSelect: (id: string) => void
  onNewChat: (sessionId: string) => void
  onConfigChange: (patch: Partial<CharacterConfig>) => void
  onRefresh: () => void
}

export function ChatSidebar({
  open,
  onClose,
  characterId,
  sessions,
  activeSessionId,
  modules,
  config,
  lorebooks,
  assets,
  scripts,
  onSessionSelect,
  onNewChat,
  onConfigChange,
  onRefresh,
}: Props) {
  const [tab, setTab] = useState<SidebarTab>('chat')
  const [settingsPanel, setSettingsPanel] = useState<SettingsPanel>('profile')

  const activeSession = sessions.find((s) => s.id === activeSessionId)

  async function handleNewChat() {
    const session = await createChatSession(characterId)
    onNewChat(session.id)
    onRefresh()
  }

  async function deleteSession(id: string, e: MouseEvent) {
    e.stopPropagation()
    if (!confirm('이 채팅 기록을 삭제할까요?')) return
    await db.messages.where('sessionId').equals(id).delete()
    await db.chatSessions.delete(id)
    if (id === activeSessionId) {
      const remaining = sessions.filter((s) => s.id !== id)
      if (remaining.length > 0) {
        onSessionSelect(remaining[remaining.length - 1].id)
      } else {
        const fresh = await createChatSession(characterId)
        onNewChat(fresh.id)
      }
    }
    onRefresh()
  }

  async function toggleModule(moduleId: string) {
    if (!activeSession) return
    const ids = new Set(activeSession.enabledModuleIds)
    if (ids.has(moduleId)) ids.delete(moduleId)
    else ids.add(moduleId)
    await db.chatSessions.update(activeSession.id, {
      enabledModuleIds: [...ids],
      updatedAt: Date.now(),
    })
    onRefresh()
  }

  async function saveConfig(patch: Partial<CharacterConfig>) {
    const next = { ...config, ...patch }
    await db.characterConfigs.put(next)
    onConfigChange(patch)
    onRefresh()
  }

  const settingsIcons: { key: SettingsPanel; label: string; Icon: typeof User }[] = [
    { key: 'profile', label: '프로필', Icon: User },
    { key: 'assets', label: '이미지', Icon: ImageIcon },
    { key: 'lorebook', label: '로어북', Icon: BookOpen },
    { key: 'scripts', label: '스크립트', Icon: Code },
  ]

  return (
    <aside className={`chat-room-sidebar ${open ? 'open' : ''}`}>
      <div className="chat-room-sidebar-head">
        <div className="chat-room-sidebar-tabs" style={{ marginTop: 0, flex: 1 }}>
          <button
            type="button"
            className={tab === 'chat' ? 'active' : ''}
            onClick={() => setTab('chat')}
          >
            채팅
          </button>
          <button
            type="button"
            className={tab === 'settings' ? 'active' : ''}
            onClick={() => setTab('settings')}
          >
            설정
          </button>
        </div>
        <button
          type="button"
          className="chat-room-icon-btn"
          onClick={onClose}
          aria-label="닫기"
          style={{ flexShrink: 0 }}
        >
          <X size={16} />
        </button>
      </div>

      <div className="chat-room-sidebar-body">
        {tab === 'chat' && (
          <>
            <p className="cr-section-title">채팅 관리</p>
            <div className="cr-toolbar">
              <button
                type="button"
                className="cr-btn-sm primary"
                onClick={() => void handleNewChat()}
                title="캐릭터 설정 유지 · 대화만 새로 시작"
              >
                <Plus size={14} />
                새 채팅
              </button>
            </div>
            <ul className="cr-list">
              {[...sessions].reverse().map((s) => (
                <li
                  key={s.id}
                  className={`cr-list-item ${s.id === activeSessionId ? 'active' : ''}`}
                  onClick={() => onSessionSelect(s.id)}
                  onKeyDown={() => {}}
                  role="button"
                  tabIndex={0}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</span>
                  <div className="cr-list-item-actions">
                    <button
                      type="button"
                      className="cr-btn-sm cr-btn-icon danger"
                      title="삭제"
                      onClick={(e) => void deleteSession(s.id, e)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <p className="cr-section-title">모듈</p>
            {modules.length === 0 ? (
              <p className="cr-hint">전역 설정에서 모듈을 추가하세요.</p>
            ) : (
              modules.map((mod) => (
                <div key={mod.id} className="cr-toggle-row">
                  <span>
                    {mod.name} ({mod.type})
                  </span>
                  <input
                    type="checkbox"
                    checked={activeSession?.enabledModuleIds.includes(mod.id) ?? false}
                    onChange={() => void toggleModule(mod.id)}
                  />
                </div>
              ))
            )}
          </>
        )}

        {tab === 'settings' && (
          <>
            <div className="cr-icon-tabs">
              {settingsIcons.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  className={`cr-icon-tab ${settingsPanel === key ? 'active' : ''}`}
                  title={label}
                  onClick={() => setSettingsPanel(key)}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
            {settingsPanel === 'profile' && (
              <ProfilePanel config={config} onChange={(p) => void saveConfig(p)} />
            )}
            {settingsPanel === 'assets' && (
              <ImageAssetsPanel
                characterId={characterId}
                assets={assets}
                activeAssetId={config.activeAssetId}
                onSelectActive={(id) => void saveConfig({ activeAssetId: id })}
                onRefresh={onRefresh}
              />
            )}
            {settingsPanel === 'lorebook' && (
              <LorebookPanel characterId={characterId} entries={lorebooks} onRefresh={onRefresh} />
            )}
            {settingsPanel === 'scripts' && (
              <ScriptsPanel
                characterId={characterId}
                config={config}
                scripts={scripts}
                onConfigChange={(p) => void saveConfig(p)}
                onRefresh={onRefresh}
              />
            )}
          </>
        )}
      </div>
    </aside>
  )
}
