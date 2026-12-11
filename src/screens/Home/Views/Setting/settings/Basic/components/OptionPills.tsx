import { memo } from 'react'
import { Pressable, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { Icon } from '@/components/common/Icon'
import { designSpacing } from '@/theme/DesignTokens'

export interface OptionPillItem {
  id: string
  label: string
}

interface OptionPillsProps {
  options: readonly OptionPillItem[]
  activeId: string
  onChange: (id: string) => void
}

// 分段选择药丸组（单选）：选中项为实心主题色 + 白色 ✓，
// 未选项为描边药丸 + 灰色空心方块，与设计稿一致。
const OptionPills = memo(({ options, activeId, onChange }: OptionPillsProps) => {
  const theme = useTheme()

  return (
    <View style={styles.container}>
      {options.map((option) => {
        const isActive = option.id === activeId
        return (
          <Pressable
            key={option.id}
            style={[
              styles.pill,
              {
                borderColor: isActive ? theme['c-primary'] : theme['c-border-background'],
                backgroundColor: isActive ? theme['c-primary'] : 'transparent',
              },
            ]}
            onPress={() => { onChange(option.id) }}
            accessibilityRole="radio"
            accessibilityState={{ selected: isActive }}
          >
            {isActive
              ? (
                <Text size={12} style={styles.check} color={theme['c-primary-light-1000']}>
                  ✓
                </Text>
                )
              : (
                <Icon name="checkbox-blank-outline" size={15} color={theme['c-450']} />
                )}
            <Text
              size={13}
              style={styles.label}
              color={isActive ? theme['c-primary-light-1000'] : theme['c-font']}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
})

OptionPills.displayName = 'BasicOptionPills'

const styles = createStyle({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 32,
    paddingHorizontal: designSpacing.sm,
    borderRadius: 10,
    borderWidth: 1,
  },
  check: {
    fontWeight: '700',
    marginTop: -1,
  },
  label: {
    fontWeight: '500',
    flexShrink: 1,
  },
})

export default OptionPills
