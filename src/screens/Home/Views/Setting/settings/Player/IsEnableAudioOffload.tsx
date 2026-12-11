import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { toast } from '@/utils/tools'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同 IsShowNotificationImage.tsx；切换后的 toast 提示与设置键未动。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isEnableAudioOffload = useSettingValue('player.isEnableAudioOffload')
  const setIsEnableAudioOffload = (value: boolean) => {
    updateSetting({ 'player.isEnableAudioOffload': value })
    // 这里必须提示音频卸载自己的说明：早前误用了 setting_play_handle_audio_focus_tip
    // （文案是「重启应用后生效」，属于音频焦点），用户会以为要重启才生效；
    // 而 setting_play_audio_offload_tip（讲某些机型可能加载出错、需关闭后重启）一直是死文案。
    toast(t('setting_play_audio_offload_tip'))
  }

  return (
    <SwitchRow
      label={t('setting_play_audio_offload')}
      helpDesc={t('setting_play_audio_offload_tip')}
      value={isEnableAudioOffload}
      onChange={setIsEnableAudioOffload}
      isLast={isLast}
    />
  )
})
