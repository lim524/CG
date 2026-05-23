import { useEffect, useRef, useState } from 'react'
import { Star } from 'lucide-react'

interface Props {
  models: string[]
  value: string
  onChange: (model: string) => void
  disabled?: boolean
}

export function ModelPicker({ models, value, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <div className="chat-model-picker" ref={rootRef}>
      <button
        type="button"
        className={`chat-model-picker-btn ${open ? 'active' : ''} ${value ? 'has-model' : ''}`}
        onClick={() => !disabled && setOpen((o) => !o)}
        disabled={disabled || models.length === 0}
        title={value || '모델 선택'}
        aria-label="AI 모델 선택"
        aria-expanded={open}
      >
        <Star size={16} fill={value ? 'currentColor' : 'none'} />
      </button>
      {open && models.length > 0 && (
        <div className="chat-model-menu" role="listbox">
          {models.map((m) => (
            <button
              key={m}
              type="button"
              role="option"
              aria-selected={m === value}
              className={m === value ? 'active' : ''}
              onClick={() => {
                onChange(m)
                setOpen(false)
              }}
            >
              {m}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
