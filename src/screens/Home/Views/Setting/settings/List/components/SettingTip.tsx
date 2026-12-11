import { memo } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Line } from 'react-native-svg'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { designRadius, designSpacing } from '@/theme/DesignTokens'

interface SettingTipProps {
  children: string
}

// ⓘ 信息图标（圆圈 + 圆点 + 竖线）：设计稿是「圆圈 i」，IcoMoon 字体里只有「圆圈 ?」
// 的帮助字形，这里按设计稿手绘，保证提示框与参考图完全一致。
const InfoIcon = ({ size, color }: { size: number, color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.6" />
    <Circle cx="12" cy="7.6" r="1.3" fill={color} />
    <Line x1="12" y1="10.6" x2="12" y2="16.4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </Svg>
)

// 说明提示框：完全按设计稿——中性浅灰面板、无描边、深一号的灰色文字。
// 底色用中性半透明叠色（浅色主题=黑 5% 叠加，深色主题=白 8% 叠加），
// 而不是带主题色的浅绿 token，避免出现「绿灰」色差。
const SettingTip = memo(({ children }: SettingTipProps) => {
  const theme = useTheme()
  const isDark = theme.isDark ?? false

  return (
    <View style={[styles.box, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)' }]}>
      <View style={styles.iconWrap}>
        <InfoIcon size={16} color={theme['c-500']} />
      </View>
      <Text size={13} style={styles.text} color={theme['c-600']}>
        {children}
      </Text>
    </View>
  )
})

SettingTip.displayName = 'ListSettingTip'

const styles = createStyle({
  box: {
    flexDirection: 'row',
    borderRadius: designRadius.sm,
    paddingVertical: designSpacing.sm,
    paddingHorizontal: designSpacing.md,
    marginBottom: designSpacing.sm,
    gap: designSpacing.xs,
  },
  iconWrap: {
    marginTop: 2,
  },
  text: {
    flex: 1,
    lineHeight: 20,
  },
})

export default SettingTip
