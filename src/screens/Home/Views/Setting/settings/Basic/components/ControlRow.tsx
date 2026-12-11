import { memo, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { designSpacing } from '@/theme/DesignTokens'

interface ControlRowProps {
  label: string
  /** 标签下方的灰色说明（小字）。不传则与原来完全一致 */
  description?: string
  /** 右侧控件（分段药丸 / 下拉药丸等） */
  children: ReactNode
  /** 是否为卡片内最后一行，最后一行不画分隔线 */
  isLast?: boolean
}

// 基本设置页的「左侧标签 + 右侧控件」行：标签加粗，控件右对齐。
const ControlRow = memo(({ label, description, children, isLast = false }: ControlRowProps) => {
  const theme = useTheme()

  return (
    <View
      style={[styles.row, !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null]}
    >
      {/* 标签不加粗、14 号并允许换行（最多两行）：长标签在任何字体大小设置下都不出现省略号 */}
      <View style={styles.labelWrap}>
        <Text size={14} style={styles.label} color={theme['c-font']} numberOfLines={2}>
          {label}
        </Text>
        {description
          ? (
            /* 说明小字走 c-600（浅卡 4.29:1 / 深卡 5.60:1）；
               c-font-label(=c-450) 在白卡上只有 2.78:1，用户反馈看不清 */
            <Text size={12} style={styles.desc} color={theme['c-600']}>
              {description}
            </Text>
            )
          : null}
      </View>
      {children}
    </View>
  )
})

ControlRow.displayName = 'BasicControlRow'

const styles = createStyle({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: designSpacing.sm,
    gap: designSpacing.sm,
  },
  labelWrap: {
    flex: 1,
  },
  label: {
    fontWeight: '400',
  },
  desc: {
    marginTop: 2,
    lineHeight: 17,
  },
})

export default ControlRow
