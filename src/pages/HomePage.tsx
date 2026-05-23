import { useLiveQuery } from '../hooks/useLiveQuery'
import { Link } from 'react-router-dom'
import { db } from '../db'
import { useApp } from '../context/AppContext'
import { createId } from '../utils/id'
import { createChatSession } from '../db/chatroom'
import './HomePage.css'

function formatDate(ts: number, lang: string): string {
  try {
    return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang, {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(ts))
  } catch {
    return new Date(ts).toLocaleString()
  }
}

export function HomePage() {
  const { t, settings } = useApp()
  const characters = useLiveQuery(
    () => db.characters.orderBy('lastMessageAt').reverse().toArray(),
    [],
  )

  async function addSampleCharacter() {
    const id = createId()
    const now = Date.now()
    await db.characters.add({
      id,
      name: 'Sample Character',
      description: 'A sample character for testing the chat room.',
      avatar: undefined,
      lastMessageAt: now,
      lastMessagePreview: 'Hello! Nice to meet you.',
    })
    const session = await createChatSession(id)
    await db.messages.add({
      id: createId(),
      characterId: id,
      sessionId: session.id,
      role: 'assistant',
      content: 'Hello! Nice to meet you.',
      createdAt: now,
    })
  }

  const list = characters ?? []

  return (
    <div className="home-page">
      <h1 className="page-title">{t.home.title}</h1>

      {list.length === 0 ? (
        <div className="home-empty">
          <p>{t.home.empty}</p>
          <p className="text-muted">{t.home.emptyHint}</p>
          <button type="button" className="btn btn-primary" onClick={addSampleCharacter}>
            {t.home.addSample}
          </button>
        </div>
      ) : (
        <div className="character-grid">
          {list.map((char) => (
            <Link key={char.id} to={`/chat/${char.id}`} className="character-card">
              <div className="character-card-avatar">
                {char.avatar ? (
                  <img src={char.avatar} alt="" />
                ) : (
                  <span>{char.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="character-card-body">
                <h3>{char.name}</h3>
                {char.lastMessagePreview && (
                  <p className="character-card-preview">{char.lastMessagePreview}</p>
                )}
                <time className="character-card-time">
                  {t.home.lastChat}: {formatDate(char.lastMessageAt, settings.language)}
                </time>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
