import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import type { SettingsSection } from '../../types'
import { AISettingsPanel } from './panels/AISettingsPanel'
import { PersonaSettingsPanel } from './panels/PersonaSettingsPanel'
import { LanguageSettingsPanel } from './panels/LanguageSettingsPanel'
import { InterfaceSettingsPanel } from './panels/InterfaceSettingsPanel'
import { ModulesSettingsPanel } from './panels/ModulesSettingsPanel'
import { PromptsSettingsPanel } from './panels/PromptsSettingsPanel'
import { ShortcutsSettingsPanel } from './panels/ShortcutsSettingsPanel'
import './SettingsPage.css'

const SECTIONS: { key: SettingsSection; path: string }[] = [
  { key: 'ai', path: 'ai' },
  { key: 'persona', path: 'persona' },
  { key: 'language', path: 'language' },
  { key: 'interface', path: 'interface' },
  { key: 'modules', path: 'modules' },
  { key: 'prompts', path: 'prompts' },
  { key: 'shortcuts', path: 'shortcuts' },
]

export function SettingsPage() {
  const { t } = useApp()
  const navigate = useNavigate()

  return (
    <div className="settings-page">
      <h1 className="page-title">{t.settings.title}</h1>
      <div className="settings-layout">
        <aside className="settings-sidebar">
          <nav>
            {SECTIONS.map(({ key, path }) => (
              <NavLink
                key={key}
                to={`/settings/${path}`}
                className={({ isActive }) =>
                  isActive ? 'settings-nav-item active' : 'settings-nav-item'
                }
              >
                {t.settings.sections[key]}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="settings-content">
          <Routes>
            <Route index element={<Navigate to="ai" replace />} />
            <Route path="ai" element={<AISettingsPanel />} />
            <Route path="persona" element={<PersonaSettingsPanel />} />
            <Route path="language" element={<LanguageSettingsPanel />} />
            <Route path="interface" element={<InterfaceSettingsPanel />} />
            <Route path="modules" element={<ModulesSettingsPanel />} />
            <Route path="prompts" element={<PromptsSettingsPanel />} />
            <Route path="shortcuts" element={<ShortcutsSettingsPanel />} />
            <Route path="*" element={<Navigate to="ai" replace />} />
          </Routes>
        </div>
      </div>
      <button
        type="button"
        className="btn btn-ghost settings-mobile-back"
        onClick={() => navigate(-1)}
      >
        {t.nav.back}
      </button>
    </div>
  )
}
