import type { ChangeEvent } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { db } from '../../../db'
import type { ImageAsset } from '../../../types/chatroom'
import { createId } from '../../../utils/id'
import { readFileAsDataUrl } from '../../../utils/importExport'

interface Props {
  characterId: string
  assets: ImageAsset[]
  activeAssetId?: string
  onSelectActive: (id: string) => void
  onRefresh: () => void
}

export function ImageAssetsPanel({
  characterId,
  assets,
  activeAssetId,
  onSelectActive,
  onRefresh,
}: Props) {
  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length) return
    for (const file of Array.from(files)) {
      const dataUrl = await readFileAsDataUrl(file)
      await db.imageAssets.add({
        id: createId(),
        characterId,
        name: file.name.replace(/\.[^.]+$/, ''),
        tags: '',
        dataUrl,
        enabled: true,
      })
    }
    onRefresh()
    e.target.value = ''
  }

  async function updateAsset(id: string, patch: Partial<ImageAsset>) {
    await db.imageAssets.update(id, patch)
    onRefresh()
  }

  async function removeAsset(id: string) {
    await db.imageAssets.delete(id)
    onRefresh()
  }

  return (
    <div>
      <div className="cr-toolbar">
        <label className="cr-btn-sm primary" title="이미지 추가 (다중)">
          <ImagePlus size={14} />
          <input type="file" accept="image/*" multiple hidden onChange={(e) => void handleUpload(e)} />
        </label>
      </div>
      <p className="cr-hint">태그는 쉼표 구분 · AI: [IMAGE:이름]</p>
      {assets.length === 0 && <p className="cr-hint">등록된 에셋이 없습니다.</p>}
      {assets.map((a) => (
        <div key={a.id} className="cr-accordion">
          <div
            className="cr-accordion-header"
            onClick={() => onSelectActive(a.id)}
            onKeyDown={() => {}}
            role="button"
            tabIndex={0}
          >
            <span>
              {a.name}
              {activeAssetId === a.id ? ' · 활성' : ''}
            </span>
            <input
              type="checkbox"
              checked={a.enabled}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => void updateAsset(a.id, { enabled: e.target.checked })}
            />
          </div>
          <div className="cr-accordion-body">
            <div className="cr-form-group">
              <label>이름</label>
              <input
                value={a.name}
                onChange={(e) => void updateAsset(a.id, { name: e.target.value })}
              />
            </div>
            <div className="cr-form-group">
              <label>태그</label>
              <input
                value={a.tags}
                placeholder="happy, outdoor, night"
                onChange={(e) => void updateAsset(a.id, { tags: e.target.value })}
              />
            </div>
            <img src={a.dataUrl} alt="" className="cr-asset-thumb" />
            <button
              type="button"
              className="cr-btn-sm danger"
              onClick={() => void removeAsset(a.id)}
            >
              <Trash2 size={13} /> 삭제
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
