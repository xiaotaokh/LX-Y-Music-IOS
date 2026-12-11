import { memo } from 'react'

import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const isDynamicBg = useSettingValue('theme.dynamicBg')
  const setIsDynamicBg = (isDynamicBg: boolean) => {
    updateSetting({ 'theme.dynamicBg': isDynamicBg })
  }

  return (
    <SwitchRow
      label={t('setting_basic_theme_dynamic_bg')}
      value={isDynamicBg}
      onChange={setIsDynamicBg}
      isLast={isLast}
    />
  )
})
