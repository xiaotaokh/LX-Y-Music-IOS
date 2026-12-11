// screens/Home/Views/Setting/settings/Theme/GlassOpacity.tsx
// 玻璃（Tab 栏 / 迷你播放条 / 收起圆钮）整体的**透明度**，界面语义：
// 0 = 完全不透明（全强度磨砂，看不清背后），100 = 完全透明（透出背景）。
// 对应两处实现（存储值是浓度，故传 invertValue 反向映射）：
//   - 原生染色覆层浓度（乘 maxTintAlpha(0.6) 封顶，见 LGGlassViewFactory.swift）；
//   - 磨砂形态下，宿主视图整体 α（材质 + 衬底一起变淡），
//     见 PlayerBar/ModernTabBar 传给 LiquidGlass 的 style.opacity。
// 实时生效。液态形态（iOS ≤26.1 开关开）下滑杆隐藏，浓度由玻璃自身表达。
//
// 契约：本行是否渲染由 ThemeScreen 的 showGlassOpacity 决定，组件自身不做门控。

import { memo } from 'react'

import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SliderRow from '../../components/SliderRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const glassOpacity = useSettingValue('theme.glassOpacity')

  return (
    <SliderRow
      settingKey="theme.glassOpacity"
      title={t('setting_basic_theme_glass_opacity')}
      value={glassOpacity}
      invertValue
      isLast={isLast}
    />
  )
})
