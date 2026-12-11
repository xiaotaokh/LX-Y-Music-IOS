// screens/Home/Views/Setting/settings/Theme/Blur.tsx
//
// 背景模糊度：动态背景/自定义背景图片的模糊强度。0 = 完全清晰，越大越糊。

import { memo } from 'react'

import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SliderRow from '../../components/SliderRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const blur = useSettingValue('theme.blur')

  return (
    <SliderRow
      settingKey="theme.blur"
      title={t('setting_basic_theme_blur')}
      value={blur}
      isLast={isLast}
    />
  )
})
