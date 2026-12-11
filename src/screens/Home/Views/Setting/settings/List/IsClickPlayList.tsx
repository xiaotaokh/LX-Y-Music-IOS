import { memo } from 'react'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import SwitchRow from '../Basic/components/SwitchRow'

// 与其它设置页统一：Basic/SwitchRow（标签 + 说明 + 右侧 iOS 开关）。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isClickPlayList = useSettingValue('list.isClickPlayList')
  const setClickPlayList = (isClickPlayList: boolean) => {
    updateSetting({ 'list.isClickPlayList': isClickPlayList })
  }

  return (
    <SwitchRow
      label={t('setting_list_click_action_title')}
      description={t('setting_list_click_action_desc')}
      value={isClickPlayList}
      onChange={setClickPlayList}
      isLast={isLast}
    />
  )
})
