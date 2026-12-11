import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 【对齐上游】player.autoSkipOnError：播放失败时自动跳下一首（默认开启）。
// 卡片行样式同 IsShowNotificationImage.tsx，长说明沿用 ⓘ 弹窗。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const autoSkipOnError = useSettingValue('player.autoSkipOnError')
  const setAutoSkipOnError = (autoSkipOnError: boolean) => {
    updateSetting({ 'player.autoSkipOnError': autoSkipOnError })
  }

  return (
    <SwitchRow
      label={t('setting_play_auto_skip_error')}
      helpDesc={t('setting_play_auto_skip_error_tip')}
      value={autoSkipOnError}
      onChange={setAutoSkipOnError}
      isLast={isLast}
    />
  )
})
