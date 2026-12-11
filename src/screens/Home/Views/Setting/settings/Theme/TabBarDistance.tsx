import { memo } from 'react'

import { useSettingValue } from '@/store/setting/hook'
import { useI18n } from '@/lang'
import SliderRow from '../../components/SliderRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const tabBarDistance = useSettingValue('theme.tabBarDistance')

  return (
    <SliderRow
      settingKey="theme.tabBarDistance"
      title={t('setting_basic_theme_tab_bar_distance')}
      desc={t('setting_basic_theme_tab_bar_distance_desc')}
      value={tabBarDistance}
      isLast={isLast}
    />
  )
})
