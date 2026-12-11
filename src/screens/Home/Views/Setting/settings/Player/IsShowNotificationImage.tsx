import { memo } from 'react'
import { useI18n } from '@/lang'
import KeySwitchRow from '../Basic/components/KeySwitchRow'

// 纯透传开关行：读 player.isShowNotificationImage → 原样写回，无附加副作用，
// 故直接复用 KeySwitchRow，不再单独维护 useSettingValue + updateSetting 样板。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()

  return (
    <KeySwitchRow
      settingKey="player.isShowNotificationImage"
      label={t('setting_play_show_notification_image')}
      isLast={isLast}
    />
  )
})
