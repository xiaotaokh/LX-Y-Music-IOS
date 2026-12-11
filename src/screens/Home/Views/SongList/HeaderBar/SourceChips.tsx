import { forwardRef, useImperativeHandle, useMemo, useState } from 'react'

import PlatformChips from '@/components/home/PlatformChips'
import songlistState, { type Source } from '@/store/songlist/state'
import { useI18n } from '@/lang'

export interface SourceChipsProps {
  onSourceChange: (source: Source) => void
}

export interface SourceChipsType {
  setSource: (source: Source) => void
}

// 平台切换胶囊组：替代原来的右侧下拉选择器，与搜索页平台行同一样式（官方图标 + 短名，
// 酷我 / 酷狗 / QQ / 网易…），一次点击直接切换歌单/排行榜的数据平台。
export default forwardRef<SourceChipsType, SourceChipsProps>(({ onSourceChange }, ref) => {
  const [source, setSourceState] = useState<Source>('kw')
  const t = useI18n()

  useImperativeHandle(ref, () => ({
    setSource(nextSource) {
      setSourceState(nextSource)
    },
  }))

  const options = useMemo(
    () => songlistState.sources.map((s) => ({
      id: s as string,
      label: t(`source_${s}` as any),
    })),
    [t],
  )

  return (
    <PlatformChips
      options={options}
      selectedId={source}
      noInset
      onChange={(id) => {
        const nextSource = id as Source
        setSourceState(nextSource)
        onSourceChange(nextSource)
      }}
    />
  )
})
