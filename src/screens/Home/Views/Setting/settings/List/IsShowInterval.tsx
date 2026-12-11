import { memo } from 'react'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import SwitchRow from '../Basic/components/SwitchRow'

export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isShowInterval = useSettingValue('list.isShowInterval')
  const setShowInterval = (isShowInterval: boolean) => {
    // 同上：延迟一帧再落库，避免列表重排打断开关动画
    requestAnimationFrame(() => {
      updateSetting({ 'list.isShowInterval': isShowInterval })
    })
  }

  return (
    <SwitchRow
      label={t('setting_list_show_interval_title')}
      description={t('setting_list_show_interval_desc')}
      value={isShowInterval}
      onChange={setShowInterval}
      isLast={isLast}
    />
  )
})
