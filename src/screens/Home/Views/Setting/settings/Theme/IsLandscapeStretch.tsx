import { memo } from 'react'

import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const isLandscapeStretch = useSettingValue('theme.isLandscapeStretch')
  const setIsLandscapeStretch = (isLandscapeStretch: boolean) => {
    updateSetting({ 'theme.isLandscapeStretch': isLandscapeStretch })
  }

  return (
    <SwitchRow
      label={t('setting_basic_theme_landscape_stretch')}
      value={isLandscapeStretch}
      onChange={setIsLandscapeStretch}
      isLast={isLast}
    />
  )
})
