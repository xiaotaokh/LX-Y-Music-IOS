import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { toggleRoma } from '@/core/lyric'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同 IsShowNotificationImage.tsx；toggleRoma 副作用保持原样。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isShowLyricRoma = useSettingValue('player.isShowLyricRoma')
  const setShowLyricRoma = (isShowLyricRoma: boolean) => {
    updateSetting({ 'player.isShowLyricRoma': isShowLyricRoma })
    void toggleRoma(isShowLyricRoma)
  }

  return (
    <SwitchRow
      label={t('setting_play_show_roma')}
      value={isShowLyricRoma}
      onChange={setShowLyricRoma}
      isLast={isLast}
    />
  )
})
