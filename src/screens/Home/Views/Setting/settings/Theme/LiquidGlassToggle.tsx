// screens/Home/Views/Setting/settings/Theme/LiquidGlassToggle.tsx
// 液态玻璃（vendored LiquidGlassKit 的 Metal 折射引擎）开关，仅 iOS 14~26.1 显示。
// 开：Tab 栏 / 迷你播放条 / 收起圆钮用 Metal 液态玻璃（折射 + 边缘光，随主题染色），
//     即 DnV1eX/LiquidGlassKit 的核心效果（上游定位即 iOS 13~18 的 backport）；
//     **iOS 26.2+ 例外**——呈现系统原生 UIGlassEffect(.regular)（2026-09-30 定案，
//     见 LGGlassViewFactory.swift 的 createGlassBacking：系统合成零捕获成本，规避自研
//     Metal 在 26.2+/27 的跳动/闪烁/前景碎片问题链）。故行下方必须标注版本分档，
//     否则 26.2+ 用户会以为「开了没生效 / 和系统自带的一模一样」。
// 关：退回系统磨砂（UIBlurEffect.systemMaterial）+ 染色覆层。
// 切换实时生效：原生宿主重建背衬并重放缓存的主题属性（见 LiquidGlassViewManager.mm
// 的 applyLiquidMode:）。磨砂形态才有「玻璃不透明度」设置（ThemeScreen 控制显隐）。
//
// **iOS 26.2+ 整行隐藏**（2026-09-30 定案）：UIGlassEffect(.regular) 在白底/图底
// 页面切换瞬间闪烁（Tab 切换即复现），且观感与「系统磨砂」文案承诺不符——根治方案
// 是 26.2+ 强制系统磨砂、从设置页移除本开关（效果侧兜底见 LiquidGlass.tsx 的
// effectiveLiquid），只留「玻璃不透明度」滑杆（ThemeScreen 相应改为 26.2+ 常显）。
// 14~26.1 开关与行为保持现状。契约守卫：scripts/sim-glass-dark-contract.js 不变量8。

import { memo } from 'react'
import { StyleSheet, View } from 'react-native'

import Text from '@/components/common/Text'
import { createStyle, isIOS26_2OrAbove } from '@/utils/tools'
import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import { useTheme } from '@/store/theme/hook'
import { designSpacing, designTypography } from '@/theme/DesignTokens'
import SwitchRow from '../Basic/components/SwitchRow'

export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const theme = useTheme()
  const liquidGlass = useSettingValue('theme.liquidGlass')
  const setLiquidGlass = (liquid: boolean) => {
    updateSetting({ 'theme.liquidGlass': liquid })
  }

  // 26.2+ 整行隐藏（开关 + 分档说明）：详见文件头注释。放在 hooks 之后保证
  // 每次渲染 hook 调用序一致（isIOS26_2OrAbove 为模块级常量，渲染间不变）。
  if (isIOS26_2OrAbove) return null

  return (
    <View
      style={[styles.wrap, !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null]}
    >
      <SwitchRow
        label={t('setting_basic_theme_liquid_glass')}
        value={liquidGlass}
        onChange={setLiquidGlass}
        isLast
      />
      {/* 开关效果按 iOS 版本分两档，且 26.2+ 的「开」并非自研液态玻璃而是系统材质，
          只说标题用户无从得知，故在行下方常驻一行说明（与 SliderRow 的 desc 同规格：
          次级文字色 + caption 字号，不抢标题视觉层级）。 */}
      <Text style={styles.desc} color={theme['c-font-label']} size={designTypography.caption}>
        {t('setting_basic_theme_liquid_glass_desc')}
      </Text>
    </View>
  )
})

const styles = createStyle({
  wrap: {
    // 说明文字上方的间距交给 desc 自己，行内不再叠加上下外边距
    paddingBottom: designSpacing.sm,
  },
  desc: {
    paddingTop: designSpacing.xs,
    lineHeight: 16,
  },
})
