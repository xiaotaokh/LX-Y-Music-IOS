import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同 IsShowNotificationImage.tsx。长说明沿用 ⓘ 弹窗（helpDesc），
// 与旧 CheckBoxItem 一致——这段随机播放规则说明上百字，摊进行内会把卡片撑爆。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isAutoCleanPlayedList = useSettingValue('player.isAutoCleanPlayedList')
  const setAutoCleanPlayedList = (isAutoCleanPlayedList: boolean) => {
    updateSetting({ 'player.isAutoCleanPlayedList': isAutoCleanPlayedList })
  }

  return (
    <SwitchRow
      label={t('setting_play_auto_clean_played_list')}
      helpDesc={t('setting_play_auto_clean_played_list_tip')}
      value={isAutoCleanPlayedList}
      onChange={setAutoCleanPlayedList}
      isLast={isLast}
    />
  )
})
