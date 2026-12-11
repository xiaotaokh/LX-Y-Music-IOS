// screens/Home/Views/Setting/settings/Theme/CardOpacity.tsx
//
// 「底色透明度」：全软件所有**内容底**的透明程度，让自定义背景图能透出来。
// 作用于主题色令牌 c-content-background（设置页整张列表卡、SettingsCard、
// 搜索/歌单/发现/每日推荐、弹层、Modal 等 38 个文件 58 处一起跟随）。
// 因此改值后必须重新生成主题色板并广播（refreshActiveTheme），否则不会生效。
// 界面语义就是字面意思：**值越大越透明**。
//   0   = 完全不透明（默认，与历史外观一致）
//   100 = 最透明（内部保留 0.35 下限，保证正文可读）
// 存储值与界面显示一致（不取反），故**不传** invertValue。

import { memo } from 'react'

import { useSettingValue } from '@/store/setting/hook'
import { useI18n } from '@/lang'
import { refreshActiveTheme } from '@/core/theme'
import SliderRow from '../../components/SliderRow'

export default memo(({ isLast }: { isLast?: boolean }) => {
  const t = useI18n()
  const cardOpacity = useSettingValue('theme.cardOpacity')

  return (
    <SliderRow
      settingKey="theme.cardOpacity"
      title={t('setting_basic_theme_card_opacity')}
      desc={t('setting_basic_theme_card_opacity_desc')}
      value={cardOpacity}
      onChanged={refreshActiveTheme}
      isLast={isLast}
    />
  )
})
