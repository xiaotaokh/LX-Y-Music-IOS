import { memo, useMemo } from 'react'
import { Pressable, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { getTextSize } from '@/utils/pixelRatio'
import { designSpacing } from '@/theme/DesignTokens'

export interface OptionPillItem<T> {
  value: T
  label: string
}

interface OptionPillGridProps<T> {
  /** 选项列表，按数组顺序每 perRow 个排一行 */
  options: Array<OptionPillItem<T>>
  /** 当前选中值（用 == 比较，兼容数字 / 字符串两种存储形态） */
  activeValue: T
  onSelect: (value: T) => void
  /** 每行几个，默认 3（与「字体大小」卡的 2×3 网格一致） */
  perRow?: number
  /**
   * 选中态是否填底色。默认 false —— 「字体大小」卡只描边不填底，
   * 「缓存大小上限」卡填一层主题淡底以示区分，故做成开关。
   */
  fillActive?: boolean
}

/**
 * 设置页的「等宽药丸选项网格」：选中项 = 主题色描边 + 主题色文字 + ✓。
 *
 * 目前两处消费方形态完全一致，此前各自手写一份 Pressable 网格
 * （Basic/FontSize.tsx、Player/ClearCache.tsx），圆角 / 描边 / 选中态配色
 * 一旦改动就得同步两处，容易漂移，故抽成共享组件。
 *
 * 注意：药丸文字用固定字号（getTextSize）而非 size 属性 —— 选项本身不能
 * 随全局「字体大小」缩放，否则切换档位时选项文字跟着变，用户无法据此比较。
 */
function OptionPillGrid<T extends string | number>({
  options,
  activeValue,
  onSelect,
  perRow = 3,
  fillActive = false,
}: OptionPillGridProps<T>) {
  const theme = useTheme()

  const rows = useMemo(() => {
    const result: Array<Array<OptionPillItem<T>>> = []
    for (let i = 0; i < options.length; i += perRow) result.push(options.slice(i, i + perRow))
    return result
  }, [options, perRow])

  return (
    <View style={styles.grid}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.gridRow}>
          {row.map(({ value, label }) => {
            const isActive = activeValue == value
            return (
              <Pressable
                key={String(value)}
                style={[styles.pill, {
                  borderColor: isActive ? theme['c-primary'] : theme['c-border-background'],
                  backgroundColor: isActive && fillActive ? theme['c-primary-light-900-alpha-200'] : 'transparent',
                }]}
                onPress={() => { onSelect(value) }}
                accessibilityRole="radio"
                accessibilityState={{ selected: isActive }}
              >
                {isActive
                  ? (
                    <Text style={[styles.check, { fontSize: getTextSize(10) }]} color={theme['c-primary']}>
                      ✓
                    </Text>
                    )
                  : null}
                <Text
                  style={[styles.pillLabel, { fontSize: getTextSize(13) }]}
                  color={isActive ? theme['c-primary'] : theme['c-font']}
                >
                  {label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      ))}
    </View>
  )
}

OptionPillGrid.displayName = 'BasicOptionPillGrid'

const styles = createStyle({
  grid: {
    paddingBottom: designSpacing.md,
    gap: designSpacing.xs,
  },
  gridRow: {
    flexDirection: 'row',
    gap: designSpacing.xs,
  },
  pill: {
    flex: 1,
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  check: {
    fontWeight: '700',
    marginTop: -1,
  },
  pillLabel: {
    fontWeight: '600',
  },
})

export default memo(OptionPillGrid) as typeof OptionPillGrid
