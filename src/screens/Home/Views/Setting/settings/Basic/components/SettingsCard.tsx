import { memo, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { designRadius, designSpacing } from '@/theme/DesignTokens'

interface SettingsCardProps {
  title?: string
  /** 卡头标题左侧图标（如平台设置页的 ⟳）；仅 title 形态生效，header 形态自带图标 */
  titleIcon?: ReactNode
  /** 卡头右侧操作区（按钮 / 说明链接等） */
  right?: ReactNode
  /** 自定义整行卡头（如可折叠的「源测试」头），优先于 title/right，自带内边距与分隔线 */
  header?: ReactNode
  children?: ReactNode
}

// 基本设置页的白色分组卡片：与列表设置页同一套「白底 + 轻阴影 + 圆角」卡片语言。
// 卡头（可选）= 标题 + 右侧操作区，卡头下方一条细线与内容分隔；
// 行间分隔线由各行组件自己绘制（isLast 控制）。
const SettingsCard = memo(({ title, titleIcon, right, header, children }: SettingsCardProps) => {
  const theme = useTheme()

  return (
    <View
      style={[styles.card, {
        backgroundColor: theme['c-content-background'],
        borderColor: theme['c-border-background'],
      }]}
    >
      {header ?? (title != null
        ? (
          <View
            style={[styles.header, {
              borderBottomWidth: children ? StyleSheet.hairlineWidth : 0,
              borderBottomColor: theme['c-border-background'],
            }]}
          >
            {titleIcon}
            <Text size={15} style={styles.title} color={theme['c-font']}>{title}</Text>
            {right}
          </View>
          )
        : null)}
      <View style={styles.content}>{children}</View>
    </View>
  )
})

SettingsCard.displayName = 'BasicSettingsCard'

const styles = createStyle({
  card: {
    borderRadius: designRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: designSpacing.lg,
    // iOS 原生阴影：与列表设置页同一档「清晰可见的柔和投影」
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.md,
    paddingVertical: designSpacing.sm,
  },
  title: {
    flex: 1,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: designSpacing.md,
  },
})

export default SettingsCard
