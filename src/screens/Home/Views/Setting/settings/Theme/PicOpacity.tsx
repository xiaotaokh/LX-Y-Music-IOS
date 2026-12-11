// screens/Home/Views/Setting/settings/Theme/PicOpacity.tsx
//
// 背景图片透明度：盖在背景图之上那层白色蒙层的透明程度。
// 语义即字面意思：**值越大越透明**（蒙层越透明 → 背景图越清晰）。
//   0   = 蒙层完全不透明（背景图被完全盖住，看不见）
//   100 = 蒙层完全透明（背景图原样清晰显示）
//
// 存储值与界面显示值完全一致（不取反），故**不传** invertValue。
// 消费端 PageContent 用 (100 - picOpacity) 作为蒙层 opacity。

import { memo } from 'react'

import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SliderRow from '../../components/SliderRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const picOpacity = useSettingValue('theme.picOpacity')

  return (
    <SliderRow
      settingKey="theme.picOpacity"
      title={t('setting_basic_theme_pic_opacity')}
      desc={t('setting_basic_theme_pic_opacity_desc')}
      value={picOpacity}
      isLast={isLast}
    />
  )
})
