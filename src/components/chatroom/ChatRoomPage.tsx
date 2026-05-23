import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, GripVertical, PanelLeftClose, PanelLeftOpen, Send } from 'lucide-react'
import { db } from '../../db'
import {
  ensureDefaultSession,
  getCharacterConfig,
  migrateOrphanMessages,
  saveCharacterConfig,
} from '../../db/chatroom'
import type { CharacterConfig } from '../../types/chatroom'
import { useApp } from '../../context/AppContext'
import { useLiveQuery } from '../../hooks/useLiveQuery'
import { useDialogueDrag } from '../../hooks/useDialogueDrag'
import { useDialogueResize } from '../../hooks/useDialogueResize'
import { ModelPicker } from './ModelPicker'
import { chatCompletion } from '../../services/ai'
import { applyRegexScripts } from '../../services/regexScript'
import { getActiveLorebookEntries } from '../../services/lorebook'
import { parseImageTag, pickBackgroundAsset } from '../../services/imageAsset'
import { createId } from '../../utils/id'
import { ChatSidebar } from './ChatSidebar'
import './ChatRoom.css'

export function ChatRoomPage() {
  const { characterId } = useParams<{ characterId: string }>()
  const { settings, t, updateAI } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [dialoguePos, setDialoguePos] = useState({ x: 50, y: 68 })
  const [dialogueSize, setDialogueSize] = useState({ w: 42, h: 18 })

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), [])

  const character = useLiveQuery(
    () => (characterId ? db.characters.get(characterId) : undefined),
    [characterId, refreshKey],
  )

  const config = useLiveQuery(
    async () => {
      if (!characterId || !character) return undefined
      return getCharacterConfig(characterId, character)
    },
    [characterId, character?.id, refreshKey],
  )

  const sessions = useLiveQuery(
    () =>
      characterId
        ? db.chatSessions.where('characterId').equals(characterId).sortBy('updatedAt')
        : [],
    [characterId, refreshKey],
  )

  const modules = useLiveQuery(() => db.modules.toArray(), [refreshKey]) ?? []
  const lorebooks = useLiveQuery(
    () =>
      characterId
        ? db.lorebookEntries.where('characterId').equals(characterId).toArray()
        : [],
    [characterId, refreshKey],
  ) ?? []
  const assets = useLiveQuery(
    () =>
      characterId
        ? db.imageAssets.where('characterId').equals(characterId).toArray()
        : [],
    [characterId, refreshKey],
  ) ?? []
  const scripts = useLiveQuery(
    () =>
      characterId
        ? db.regexScripts.where('characterId').equals(characterId).toArray()
        : [],
    [characterId, refreshKey],
  ) ?? []

  const messages = useLiveQuery(
    () => {
      if (!characterId || !sessionId) return []
      return db.messages
        .where('[characterId+sessionId]')
        .equals([characterId, sessionId])
        .sortBy('createdAt')
    },
    [characterId, sessionId, refreshKey],
  )

  const activePrompt = useLiveQuery(async () => {
    const id = settings.activePromptId
    if (!id) return null
    return db.prompts.get(id)
  }, [settings.activePromptId])

  useEffect(() => {
    if (!characterId) return
    ;(async () => {
      const session = await ensureDefaultSession(characterId)
      await migrateOrphanMessages(characterId, session.id)
      setSessionId(session.id)
    })()
  }, [characterId])

  useEffect(() => {
    if (!config) return
    setDialoguePos({ x: config.dialogueX, y: config.dialogueY })
    setDialogueSize({ w: config.dialogueWidth, h: config.dialogueHeight })
  }, [config?.dialogueX, config?.dialogueY, config?.dialogueWidth, config?.dialogueHeight, config])

  const persistConfig = useCallback(
    async (patch: Partial<CharacterConfig>) => {
      if (!config || !characterId) return
      const next = { ...config, ...patch }
      await saveCharacterConfig(next)
      refresh()
    },
    [config, characterId, refresh],
  )

  const { stageRef, handleProps } = useDialogueDrag({
    onDrag: (x, y) => setDialoguePos({ x, y }),
    onDragEnd: (x, y) => {
      setDialoguePos({ x, y })
      void persistConfig({ dialogueX: x, dialogueY: y })
    },
  })

  const getStageRect = useCallback(
    () => stageRef.current?.getBoundingClientRect() ?? null,
    [stageRef],
  )

  const { resizeHandleProps } = useDialogueResize({
    width: dialogueSize.w,
    height: dialogueSize.h,
    onResize: (w, h) => setDialogueSize({ w, h }),
    onResizeEnd: (w, h) => {
      setDialogueSize({ w, h })
      void persistConfig({ dialogueWidth: w, dialogueHeight: h })
    },
    getStageRect,
  })

  const modelOptions = useMemo(() => {
    const list: string[] = []
    const add = (m: string) => {
      const t = m.trim()
      if (t && !list.includes(t)) list.push(t)
    }
    for (const m of settings.ai.registeredModels) add(m)
    add(settings.ai.model)
    if (config?.chatModel) add(config.chatModel)
    return list
  }, [settings.ai, config?.chatModel])

  const activeModel = config?.chatModel?.trim() || settings.ai.model

  async function handleModelChange(model: string) {
    await persistConfig({ chatModel: model })
    if (settings.ai.model !== model) {
      await updateAI({ model })
    }
  }

  const displayMessage = useMemo(() => {
    const list = messages ?? []
    const lastAssistant = [...list].reverse().find((m) => m.role === 'assistant')
    if (lastAssistant) {
      return lastAssistant.displayContent ?? lastAssistant.content
    }
    const opening = config?.firstMessage?.trim()
    if (opening) return opening
    return null
  }, [messages, config?.firstMessage])

  const narrativeTitle = config?.profileName || character?.name || '제목 없음'

  const isOpeningLine =
    !(messages ?? []).some((m) => m.role === 'assistant') &&
    Boolean(config?.firstMessage?.trim())

  const backgroundAsset = useMemo(
    () =>
      pickBackgroundAsset(
        assets,
        config?.activeAssetId,
        config?.lockedEmotion,
        displayMessage ?? '',
      ),
    [assets, config?.activeAssetId, config?.lockedEmotion, displayMessage],
  )

  async function handleSend() {
    const text = input.trim()
    if (!text || sending || !characterId || !sessionId || !character || !config) return

    const model = activeModel
    if (!settings.ai.apiKey?.trim()) {
      setError(t.chat.notConfigured)
      return
    }
    if (!model) {
      setError('모델을 선택하세요. (설정 → AI 설정에서 모델 등록)')
      return
    }

    setSending(true)
    setError(null)

    try {
      const regexScripts = scripts
      let userText = text
      const inputApplied = applyRegexScripts(userText, regexScripts, 'input')
      userText = inputApplied.text

      const now = Date.now()
      await db.messages.add({
        id: createId(),
        characterId,
        sessionId,
        role: 'user',
        content: userText,
        createdAt: now,
      })
      setInput('')

      const history = await db.messages
        .where('[characterId+sessionId]')
        .equals([characterId, sessionId])
        .sortBy('createdAt')

      const contextText = history.map((m) => m.content).join('\n')
      const activeLore = getActiveLorebookEntries(lorebooks, contextText + '\n' + userText)

      const session = sessions?.find((s) => s.id === sessionId)
      const enabledMods = modules
        .filter((m) => session?.enabledModuleIds.includes(m.id))
        .map((m) => ({ name: m.name, type: m.type, content: m.content }))

      let requestMessages = history.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      }))

      const requestApplied = applyRegexScripts(
        JSON.stringify(requestMessages),
        regexScripts,
        'request',
      )
      try {
        requestMessages = JSON.parse(requestApplied.text)
      } catch {
        /* keep original */
      }

      let reply = await chatCompletion({
        messages: requestMessages,
        ai: { ...settings.ai, model },
        persona: settings.persona,
        prompt: activePrompt ?? null,
        characterProfile: config,
        lorebookEntries: activeLore,
        imageAssets: assets,
        enabledModules: enabledMods,
      })

      const outputApplied = applyRegexScripts(reply, regexScripts, 'output')
      reply = outputApplied.text

      let displayText = reply
      const displayApplied = applyRegexScripts(displayText, regexScripts, 'display')
      displayText = displayApplied.text

      const emotion = outputApplied.emotion ?? displayApplied.emotion
      const imageName = parseImageTag(reply)
      if (imageName) {
        const match = assets.find(
          (a) => a.enabled && a.name.toLowerCase() === imageName.toLowerCase(),
        )
        if (match) {
          await saveCharacterConfig({ ...config, activeAssetId: match.id })
        }
      }
      if (emotion) {
        await saveCharacterConfig({ ...config, lockedEmotion: emotion })
      }

      const replyNow = Date.now()
      await db.messages.add({
        id: createId(),
        characterId,
        sessionId,
        role: 'assistant',
        content: reply,
        displayContent: displayText,
        createdAt: replyNow,
      })

      await db.chatSessions.update(sessionId, { updatedAt: replyNow })
      await db.characters.update(characterId, {
        lastMessageAt: replyNow,
        lastMessagePreview: displayText.slice(0, 120),
      })
      refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : t.common.error)
    } finally {
      setSending(false)
    }
  }

  if (!characterId) {
    return <div className="chat-room">Invalid character</div>
  }

  if (!character || !config || !sessionId) {
    return (
      <div className="chat-room" style={{ alignItems: 'center', justifyContent: 'center' }}>
        {t.common.loading}
      </div>
    )
  }

  const boxStyle = {
    left: `${dialoguePos.x}%`,
    top: `${dialoguePos.y}%`,
    width: `${dialogueSize.w}%`,
    height: `${dialogueSize.h}vh`,
  } as const

  return (
    <div className="chat-room">
      {backgroundAsset && (
        <div
          className="chat-room-bg"
          style={{ backgroundImage: `url(${backgroundAsset.dataUrl})` }}
        />
      )}
      {config.backgroundEmbedding.trim() && (
        <div className="chat-room-bg-embed">
          <div
            className="chat-room-bg-embed-inner"
            dangerouslySetInnerHTML={{ __html: config.backgroundEmbedding }}
          />
        </div>
      )}
      <div className="chat-room-bg-dim" />

      {sidebarOpen && (
        <button
          type="button"
          className="chat-room-backdrop"
          aria-label="사이드바 닫기"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="chat-room-topbar">
        <button
          type="button"
          className="chat-room-icon-btn"
          onClick={() => setSidebarOpen((o) => !o)}
          aria-label={sidebarOpen ? '사이드바 닫기' : '사이드바 열기'}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>
        <Link to="/" className="chat-room-icon-btn" aria-label={t.nav.back}>
          <ArrowLeft size={18} />
        </Link>
      </div>

      <ChatSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        characterId={characterId}
        sessions={sessions ?? []}
        activeSessionId={sessionId}
        modules={modules}
        config={config}
        lorebooks={lorebooks}
        assets={assets}
        scripts={scripts}
        onSessionSelect={(id) => {
          setSessionId(id)
          setSidebarOpen(false)
        }}
        onNewChat={(id) => {
          setSessionId(id)
          setInput('')
          setError(null)
        }}
        onConfigChange={(p) => void persistConfig(p)}
        onRefresh={refresh}
      />

      <div className="chat-room-stage" ref={stageRef}>
        <div className="chat-narrative-box" style={boxStyle}>
          <div className="chat-narrative-drag" {...handleProps} title="드래그하여 이동">
            <GripVertical size={14} />
            <span className="chat-narrative-title">{narrativeTitle}</span>
          </div>
          <div className="chat-narrative-body">
            {displayMessage ? (
              <p
                className={
                  isOpeningLine
                    ? 'chat-narrative-content chat-narrative-content--opening'
                    : 'chat-narrative-content'
                }
              >
                {displayMessage}
              </p>
            ) : (
              <p className="chat-narrative-empty">
                아직 대화 기록이 없습니다.
                <br />
                아래 입력창에서 대화를 시작해 보세요.
              </p>
            )}
          </div>
          <div
            className="chat-narrative-resize"
            {...resizeHandleProps}
            title="드래그하여 크기 조절"
            aria-label="대화창 크기 조절"
          />
        </div>

        <div className="chat-bottom-bar">
          {error && <p className="chat-room-error">{error}</p>}
          <div className="chat-input-row">
            <ModelPicker
              models={modelOptions}
              value={activeModel}
              onChange={(m) => void handleModelChange(m)}
              disabled={modelOptions.length === 0}
            />
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="행동이나 대사를 입력하세요..."
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void handleSend()
                }
              }}
            />
            <button
              type="button"
              className="chat-send-btn"
              disabled={sending || !input.trim()}
              onClick={() => void handleSend()}
              aria-label={t.chat.send}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
