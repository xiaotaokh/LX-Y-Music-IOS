import { memo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from './Text'

interface BackPillProps {
  onPress?: () => void
  label?: string
}

// chevron 左箭头：统一用内联 SVG，和项目其它图标保持一致，且不依赖字体加载。
const ChevronLeft = ({ size = 12, color = '#334155' }: { size?: number, color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 4.5L7.5 12l7.5 7.5"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

// 统一返回胶囊（参考设计稿 2）：白底、细描边、浅投影、左箭头 + 「返回」。
// 高度 31、左右 12 内边距、圆角 999 保持胶囊形态。
// 全项目页头返回统一使用本组件，不再各自实现。
//
// 底色/描边/文字色一律取主题令牌，不再写死 '#FFFFFF' + '#334155'：
// 早期硬编码导致深色主题下一片刺眼白、且不跟随「底色透明度」。
// 底色用 c-content-background（与其他内容底口径一致），
// 文字用 c-font，在浅色/深色主题下都能保证对比度。
const BackPill = memo(({ onPress, label = '返回' }: BackPillProps) => {
  const theme = useTheme()
  const fg = theme['c-font']

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme['c-content-background'],
          borderColor: theme['c-border-background'],
        },
        pressed ? { backgroundColor: theme['c-primary-light-900-alpha-200'] } : null,
      ]}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
    >
      <View style={styles.chevron}>
        <ChevronLeft size={12} color={fg} />
      </View>
      <Text style={styles.text} size={13} color={fg}>
        {label}
      </Text>
    </Pressable>
  )
})

BackPill.displayName = 'CommonBackPill'

const styles = createStyle({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 31,
    paddingHorizontal: 12,
    borderRadius: 999,
    // 底色 / 描边 / 按下态颜色都在组件内按主题令牌叠加，见上
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  chevron: {
    marginRight: 2,
    marginLeft: -2,
  },
  text: {
    fontWeight: '500',
  },
})

export default BackPill
