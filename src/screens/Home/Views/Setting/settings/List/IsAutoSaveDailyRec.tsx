import { memo } from 'react'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import SwitchRow from '../Basic/components/SwitchRow'

// 说明走 SwitchRow 自带的 ⓘ 弹窗（helpDesc），与原先手写 tipDialog 的内容一致。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isAutoSaveDailyRec = useSettingValue('list.isAutoSaveDailyRec')
  const setAutoSaveDailyRec = (enable: boolean) => {
    updateSetting({ 'list.isAutoSaveDailyRec': enable })
  }

  return (
    <SwitchRow
      label={t('setting_list_auto_save_daily_rec')}
      helpDesc={t('setting_list_auto_save_daily_rec_tip')}
      value={isAutoSaveDailyRec}
      onChange={setAutoSaveDailyRec}
      isLast={isLast}
    />
  )
})
