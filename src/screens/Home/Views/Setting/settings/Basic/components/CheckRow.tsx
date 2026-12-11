import { memo } from 'react'
import { Pressable, StyleSheet } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import Checkbox from '@/components/common/CheckBox/Checkbox'
import { designSpacing } from '@/theme/DesignTokens'

interface CheckRowProps {
  label: string
  checked?: boolean
  /** 与 checked 等价的另一种命名（主题设置页沿用 check 语义） */
  check?: boolean
  onPress: () => void
  /** 是否为卡片内最后一行，最后一行不画分隔线 */
  isLast?: boolean
  /**
   * 无障碍语义：默认单选（radio）。一组选项可同时勾选多项时（如搜索设置
   * 「启用搜索平台」）传 checkbox，避免 VoiceOver 把多选念成单选。
   * 只影响辅助功能语义，视觉与交互不变。
   */
  role?: 'radio' | 'checkbox'
}

// 单选行：加粗标签 + 右侧勾选框，与列表设置页的勾选行同一套样式。
const CheckRow = memo(({ label, checked, check, onPress, isLast = false, role = 'radio' }: CheckRowProps) => {
  const theme = useTheme()
  const isChecked = check ?? checked ?? false

  return (
    <Pressable
      style={[styles.row, !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null]}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ checked: isChecked }}
    >
      <Text size={14} style={styles.label} color={theme['c-font']} numberOfLines={1}>
        {label}
      </Text>
      <Checkbox
        status={isChecked ? 'checked' : 'unchecked'}
        tintColors={{ true: theme['c-primary'], false: theme['c-450'] }}
        onPress={onPress}
      />
    </Pressable>
  )
})

CheckRow.displayName = 'BasicCheckRow'

const styles = createStyle({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: designSpacing.sm,
    gap: designSpacing.sm,
  },
  label: {
    flex: 1,
    fontWeight: '400',
  },
})

export default CheckRow
