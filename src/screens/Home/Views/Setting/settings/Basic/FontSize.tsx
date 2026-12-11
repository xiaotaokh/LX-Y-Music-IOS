import { memo, useMemo } from 'react'
import { View } from 'react-native'

import Text from '@/components/common/Text'
import { useI18n } from '@/lang'
import { setFontSize } from '@/core/common'
import { useFontSize } from '@/store/common/hook'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { getTextSize } from '@/utils/pixelRatio'
import { designSpacing } from '@/theme/DesignTokens'
import OptionPillGrid from './components/OptionPillGrid'
import SettingsCard from './components/SettingsCard'

const LIST = [
  {
    size: 0.8,
    name: 'setting_basic_font_size_80',
  },
  {
    size: 0.9,
    name: 'setting_basic_font_size_90',
  },
  {
    size: 1,
    name: 'setting_basic_font_size_100',
  },
  {
    size: 1.1,
    name: 'setting_basic_font_size_110',
  },
  {
    size: 1.2,
    name: 'setting_basic_font_size_120',
  },
  {
    size: 1.3,
    name: 'setting_basic_font_size_130',
  },
] as const

const PER_ROW = 3

// 预览文字：字号随「字体大小」设置实时缩放（保持原有预览逻辑不动）
const SizeText = () => {
  const size = getTextSize(14) * useFontSize()
  const t = useI18n()
  const theme = useTheme()

  return (
    <Text style={{ fontSize: size }} color={theme['c-primary']}>
      {t('setting_basic_font_size_preview')}
    </Text>
  )
}

// 字体大小设置：卡头 = 标题 + 右侧「（重启后生效）」；卡片内先展示实时缩放预览文字，
// 下方为 2×3 网格选项（选中项绿描边 + 绿字 + ✓）。
export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const activeSize = useFontSize()

  const options = useMemo(
    () => LIST.map((item) => ({ value: item.size, label: t(item.name) })),
    [t],
  )

  return (
    <SettingsCard
      title={t('setting_basic_font_size')}
      right={(
        <Text size={12} color={theme['c-font-label']}>
          {t('setting_basic_font_size_restart')}
        </Text>
      )}
    >
      <View style={styles.preview}>
        <SizeText />
      </View>
      <OptionPillGrid
        options={options}
        activeValue={activeSize}
        onSelect={setFontSize}
        perRow={PER_ROW}
      />
    </SettingsCard>
  )
})

const styles = createStyle({
  preview: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: designSpacing.sm,
    paddingBottom: designSpacing.sm,
    minHeight: 40,
  },
})
