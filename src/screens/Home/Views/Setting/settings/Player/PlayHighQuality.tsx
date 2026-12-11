import { memo, useMemo } from 'react'

import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { TRY_QUALITYS_LIST } from '@/core/music/utils'
import SettingsCard from '../Basic/components/SettingsCard'
import CheckRow from '../Basic/components/CheckRow'

// 优先播放的音质：单选卡片（卡头标题 + 勾选行，选中即改值），与「下载设置 →
// 下载音质」「基本设置 → 内置音源」同一形态。选项仍来自 TRY_QUALITYS_LIST + 128k，
// 顺序与可见文案（t(q)）保持原样，只换外壳。
export default memo(() => {
  const t = useI18n()
  const playQuality = useSettingValue('player.playQuality')

  const playQualityList = useMemo(() => {
    return [...TRY_QUALITYS_LIST, '128k'].reverse() as LX.Quality[]
  }, [])

  return (
    <SettingsCard title={t('setting_play_play_quality')}>
      {playQualityList.map((q, index) => (
        <CheckRow
          key={q}
          label={t(q)}
          checked={playQuality == q}
          onPress={() => { updateSetting({ 'player.playQuality': q }) }}
          isLast={index === playQualityList.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
