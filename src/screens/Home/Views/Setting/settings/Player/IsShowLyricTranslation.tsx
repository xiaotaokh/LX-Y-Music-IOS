import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { toggleTranslation } from '@/core/lyric'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同 IsShowNotificationImage.tsx；toggleTranslation 副作用保持原样。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isShowLyricTranslation = useSettingValue('player.isShowLyricTranslation')
  const setShowLyricTranslation = (isShowLyricTranslation: boolean) => {
    updateSetting({ 'player.isShowLyricTranslation': isShowLyricTranslation })
    void toggleTranslation(isShowLyricTranslation)
  }

  return (
    <SwitchRow
      label={t('setting_play_show_translation')}
      value={isShowLyricTranslation}
      onChange={setShowLyricTranslation}
      isLast={isLast}
    />
  )
})
