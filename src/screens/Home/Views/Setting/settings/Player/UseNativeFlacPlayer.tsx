import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { toast } from '@/utils/tools'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同 IsShowNotificationImage.tsx；切换后的 toast 提示与设置键未动。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const useNativeFlacPlayer = useSettingValue('player.useNativeFlacPlayer')
  const setUseNativeFlacPlayer = (val: boolean) => {
    updateSetting({ 'player.useNativeFlacPlayer': val })
    toast(t('setting_play_use_native_flac_tip'))
  }

  return (
    <SwitchRow
      label={t('setting_play_use_native_flac')}
      helpDesc={t('setting_play_use_native_flac_desc')}
      value={useNativeFlacPlayer}
      onChange={setUseNativeFlacPlayer}
      isLast={isLast}
    />
  )
})
