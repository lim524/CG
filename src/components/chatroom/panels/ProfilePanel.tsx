import type { CharacterConfig } from '../../../types/chatroom'
import {
  DEFAULT_DIALOGUE_HEIGHT,
  DEFAULT_DIALOGUE_WIDTH,
  DEFAULT_DIALOGUE_X,
  DEFAULT_DIALOGUE_Y,
} from '../../../types/chatroom'

interface Props {
  config: CharacterConfig
  onChange: (patch: Partial<CharacterConfig>) => void
}

export function ProfilePanel({ config, onChange }: Props) {
  return (
    <div>
      <div className="cr-form-group">
        <label>캐릭터 이름</label>
        <input
          value={config.profileName}
          onChange={(e) => onChange({ profileName: e.target.value })}
          placeholder="이름"
        />
      </div>
      <div className="cr-form-group">
        <label>캐릭터 설명</label>
        <textarea
          rows={5}
          value={config.profileDescription}
          onChange={(e) => onChange({ profileDescription: e.target.value })}
          placeholder="AI가 참고할 캐릭터 설정"
        />
      </div>
      <div className="cr-form-group">
        <label>첫 대사</label>
        <textarea
          rows={4}
          value={config.firstMessage}
          onChange={(e) => onChange({ firstMessage: e.target.value })}
          placeholder="대화 시작 전·새 채팅 시 대화창에 표시"
        />
      </div>

      <p className="cr-section-title" style={{ marginTop: '0.75rem' }}>
        대화창
      </p>
      <p className="cr-hint">
        제목 줄 드래그: 이동 · 우하단 모서리 드래그: 크기 조절
      </p>
      <div className="cr-toolbar">
        <button
          type="button"
          className="cr-btn-sm"
          onClick={() =>
            onChange({
              dialogueX: DEFAULT_DIALOGUE_X,
              dialogueY: DEFAULT_DIALOGUE_Y,
            })
          }
        >
          위치 초기화
        </button>
        <button
          type="button"
          className="cr-btn-sm"
          onClick={() =>
            onChange({
              dialogueWidth: DEFAULT_DIALOGUE_WIDTH,
              dialogueHeight: DEFAULT_DIALOGUE_HEIGHT,
            })
          }
        >
          크기 초기화
        </button>
      </div>
    </div>
  )
}
