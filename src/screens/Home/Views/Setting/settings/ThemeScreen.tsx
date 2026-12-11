import { memo } from 'react'

import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { isIOS26_2OrAbove } from '@/utils/tools'
import SettingsCard from './Basic/components/SettingsCard'
import Theme from './Theme/Theme'
import ThemeMode from './Theme/ThemeMode'
import IsDynamicBg from './Theme/IsDynamicBg'
import IsLandscapeStretch from './Theme/IsLandscapeStretch'
import SonglistColumns from './Theme/SonglistColumns'
import IsFontShadow from './Theme/IsFontShadow'
import Blur from './Theme/Blur'
import LiquidGlassToggle from './Theme/LiquidGlassToggle'
import GlassOpacity from './Theme/GlassOpacity'
import CustomBg from './Theme/CustomBg'
import PicOpacity from './Theme/PicOpacity'
import CardOpacity from './Theme/CardOpacity'
import TabBarDistance from './Theme/TabBarDistance'

// 主题设置页。
//
// 视觉语言对齐「基本设置」：白底 + 轻阴影 + 圆角的卡片分组（SettingsCard），
// 卡内每一行由行组件自己按 isLast 画发丝分隔线。此前是 Section + 3 条手写
// divider，分隔线既不像卡片、也和基本设置页不统一，现已整体换成卡片布局。
//
// 分组（自上而下，与数据依赖顺序一致）：
//   1. 主题颜色        —— 横向色板网格（自成一卡，卡头即标题）
//   2. 外观模式        —— 跟随系统 / 浅色 / 深色 三选一
//   3. 显示与布局      —— 动态背景、横屏拉伸
//   4. 歌单封面列数    —— 自成一卡（含说明与 2/3 选择）
//   5. 自定义背景      —— 选图/清除，以及图片不透明度、模糊度
//   6. 液态玻璃        —— 开关 + 玻璃不透明度（受版本/开关联动）
//   7. 其它            —— 底色透明度、字体阴影、Tab 栏距离
//
// ⚠️ 两处对外契约，改动会触发回归脚本失败，请勿"顺手"调整：
//   - 玻璃不透明度那一行的 `showGlassOpacity` 表达式必须原样保留
//     （scripts/sim-glass-dark-contract.js 不变量 8/9 会做注入替换验证）；
//   - 歌单封面列数的组件必须留在下面的 JSX 里（scripts/sim-songlist-columns.js
//     的反例自检用字符串替换来验证"移除入口必须被发现"）；
//   - 各行的 updateSetting key/值不得变化（本次仅改 UI 与交互）。
export default memo(() => {
  const t = useI18n()
  const liquidGlass = useSettingValue('theme.liquidGlass')
  // 「玻璃不透明度」只对磨砂形态有意义：
  //   - 液态玻璃开 → 隐藏（液态的浓度由主题染色表达，不暴露滑杆）；
  //   - 关（磨砂）→ 显示。
  // **iOS 26.2+ 常显**（2026-09-30 定案）：26.2+ 已隐藏液态玻璃开关、效果强制
  // 系统磨砂（LiquidGlass 组件内兜底），磨砂浓度滑杆全程有意义，不再跟随残留的
  // 开关值。14~26.1 维持「开关关才显示」。
  const showGlassOpacity = !liquidGlass || isIOS26_2OrAbove

  return (
    <>
      <Theme />
      <SettingsCard title={t('setting_basic_theme_appearance')}>
        <ThemeMode />
      </SettingsCard>
      <SettingsCard title={t('setting_basic_theme_display_layout')}>
        <IsDynamicBg />
        <IsLandscapeStretch isLast />
      </SettingsCard>
      <SonglistColumns />
      <SettingsCard title={t('setting_basic_theme_custom_bg')}>
        <CustomBg />
        <PicOpacity />
        <Blur isLast />
      </SettingsCard>
      <SettingsCard title={t('setting_basic_theme_glass_effect')}>
        <LiquidGlassToggle isLast={!showGlassOpacity} />
        {showGlassOpacity && <GlassOpacity isLast />}
      </SettingsCard>
      <SettingsCard title={t('setting_basic_theme_other')}>
        <CardOpacity />
        <IsFontShadow />
        <TabBarDistance isLast />
      </SettingsCard>
    </>
  )
})
