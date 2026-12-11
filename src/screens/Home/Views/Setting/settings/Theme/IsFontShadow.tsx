import { memo } from 'react'

import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const isFontShadow = useSettingValue('theme.fontShadow')
  const setIsFontShadow = (isFontShadow: boolean) => {
    updateSetting({ 'theme.fontShadow': isFontShadow })
  }

  return (
    <SwitchRow
      label={t('setting_basic_theme_font_shadow')}
      value={isFontShadow}
      onChange={setIsFontShadow}
      isLast={isLast}
    />
  )
})
