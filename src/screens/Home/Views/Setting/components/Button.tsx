import { memo } from 'react'

import Button, { type BtnProps } from '@/components/common/Button'
import Text from '@/components/common/Text'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'

export interface SettingButtonProps extends BtnProps {
  /**
   * - `soft`（默认）：半透明主题色底 + 1px 边框 + 主题色文字（其它设置页沿用，未改动）；
   * - `outline`：仅 1px 边框 + 正文色文字，**无底色**（卡片行内的「刷新歌单」）；
   * - `tint`：品牌色描边 + 品牌色图标 + 正文色文字，**无底色**（平台登录药丸）；
   * - `solid`：主题色描边 + 正文色加粗文字，**无底色**（页面主操作「全部同步」）。
   *
   * ⚠️ 文字一律不用 c-primary / 品牌色（用户要求「文字要保证看得清楚」）。
   * 实测 WCAG 对比度：c-primary 在白卡上仅 2.5~3.2:1（green 2.71 / pink 2.52 /
   * blue 3.15），品牌色 E5534B / 3B82F6 / 4A90D9 也只有 3.3~3.7:1，都低于
   * 小字号可读门槛；而 c-font 在白卡 10.05:1、深卡 9.40:1。
   * 颜色层级改由**描边 + 图标**表达：非图形的对比度门槛是 3:1，品牌色描边/图标达标。
   */
  variant?: 'soft' | 'outline' | 'tint' | 'solid'
  /** `tint` 形态的品牌色（如 '#E5534B'），只用于描边与图标，不用于文字 */
  tint?: string
  /** 紧凑形态：高度 32、左右 12（卡片行内的小按钮） */
  compact?: boolean
}

// 设置页的动作按钮：圆角 + 1px 边框 + 高对比文字。
//
// children 为纯文本时用 Text 包裹（沿用旧行为）；传入自定义节点（图标 + 文字的行）
// 时原样渲染，避免把 View 塞进 Text。
export default memo(({ disabled, onPress, children, variant = 'soft', tint, compact = false }: SettingButtonProps) => {
  const theme = useTheme()

  const brand = tint ?? theme['c-primary']

  // backgroundColor 为 'transparent' 的三种形态 = 无底色（平台设置页）
  const appearance = variant === 'solid'
    ? {
      // 无底色后主操作靠「主题色描边 + 加粗正文」表达。
      // 早期实心底配的反色白字（c-primary-light-1000）在透明底上看不见，
      // 而主题色文字对比度又不足，故文字统一走 c-font。
        backgroundColor: 'transparent',
        borderColor: theme['c-primary'],
        fontColor: theme['c-font'],
      }
    : variant === 'tint'
      ? {
          backgroundColor: 'transparent',
          borderColor: `${brand}66`,
          fontColor: theme['c-font'],
        }
      : variant === 'outline'
        ? {
            backgroundColor: 'transparent',
            borderColor: theme['c-border-background'],
            fontColor: theme['c-font'],
          }
        : {
            backgroundColor: theme['c-primary-light-900-alpha-200'],
            borderColor: theme['c-border-background'],
            fontColor: theme['c-primary'],
          }

  return (
    <Button
      style={[
        styles.button,
        compact ? styles.compact : null,
        {
          backgroundColor: appearance.backgroundColor,
          borderColor: appearance.borderColor,
        },
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      {typeof children === 'string' || typeof children === 'number'
        ? (
          <Text size={compact ? 13 : 14} style={styles.label} color={appearance.fontColor}>
            {children}
          </Text>
          )
        : children}
    </Button>
  )
})

const styles = createStyle({
  button: {
    minHeight: 40,
    paddingHorizontal: designSpacing.md,
    borderRadius: designRadius.md,
    borderWidth: 1,
    marginRight: 10,
    // minHeight 撑高后，RN 默认纵向排列会把文字顶到上沿，必须显式双向居中
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 紧凑形态：卡片行内 / 药丸组用，高度 32，行距交给父容器的 gap，
  // 不再带旧的 marginRight: 10（否则卡片内右对齐的按钮会被顶离右边缘）
  compact: {
    minHeight: 32,
    paddingHorizontal: designSpacing.sm,
    borderRadius: designRadius.sm,
    marginRight: 0,
  },
  label: {
    fontWeight: '600',
  },
})
