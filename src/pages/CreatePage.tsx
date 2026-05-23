import { useApp } from '../context/AppContext'
import './CreatePage.css'

export function CreatePage() {
  const { t } = useApp()

  return (
    <div className="create-page">
      <h1 className="page-title">{t.create.title}</h1>
      <p className="text-muted">{t.create.placeholder}</p>
    </div>
  )
}
