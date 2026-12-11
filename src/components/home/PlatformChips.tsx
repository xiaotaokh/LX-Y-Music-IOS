import { memo, useMemo } from 'react'
import { Image, Pressable, ScrollView } from 'react-native'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { designSpacing } from '@/theme/DesignTokens'
import Text from '@/components/common/Text'

// 平台徽标：与搜索页平台行一致，使用各平台官方 App 图标
const PLATFORM_ICONS: Partial<Record<string, ReturnType<typeof require>>> = {
  kw: require('@/resources/images/platforms/kw.jpg'),
  kg: require('@/resources/images/platforms/kg.jpg'),
  tx: require('@/resources/images/platforms/tx.jpg'),
  wy: require('@/resources/images/platforms/wy.jpg'),
  mg: require('@/resources/images/platforms/mg.jpg'),
  bilibili: require('@/resources/images/platforms/bilibili.jpg'),
}

export interface PlatformOption {
  id: string
  label: string
}

interface PlatformChipsProps {
  options: PlatformOption[]
  selectedId: string
  onChange: (id: string) => void
  /** 嵌入已带水平内边距的容器（如歌单页头部）时关闭自带的左右内边距 */
  noInset?: boolean
}

const styles = createStyle({
  scroll: {
    flexGrow: 0,
  },
  content: {
    paddingHorizontal: designSpacing.lg,
    paddingRight: designSpacing.md,
  },
  contentBare: {
    // 用于无父容器内边距的场景（如歌单页头部）：滚动范围直达屏幕两缘，
    // 仅通过内容内边距保证首屏位置与标题对齐、末尾胶囊不贴边
    paddingLeft: designSpacing.lg,
    paddingRight: designSpacing.lg,
  },
  chip: {
    // 与搜索页平台胶囊一致：图标 + 文案，选中主色填充
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.md,
    marginRight: designSpacing.sm,
    borderRadius: 999,
    borderWidth: 1,
  },
  // 平台官方 App 图标（圆角方形，近似 iOS 图标观感）
  icon: {
    width: 20,
    height: 20,
    borderRadius: 5,
    marginRight: 7,
  },
  label: {
    fontWeight: '600',
  },
})

const PlatformChips = memo(({ options, selectedId, onChange, noInset }: PlatformChipsProps) => {
  const theme = useTheme()

  const activeChipStyle = useMemo(
    () => ({
      backgroundColor: theme['c-primary'],
      borderColor: theme['c-primary'],
    }),
    [theme],
  )

  const inactiveChipStyle = useMemo(
    () => ({
      // 与搜索页平台胶囊一致：白底 + 浅黑描边
      backgroundColor: theme['c-content-background'],
      borderColor: theme['c-border-background'],
    }),
    [theme],
  )

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={noInset ? styles.contentBare : styles.content}
      horizontal
      showsHorizontalScrollIndicator={false}
      // 嵌套滚动容器内按钮触摸立即下发，避免概率性点击无响应
      delaysContentTouches={false}
    >
      {options.map((option) => {
        const isActive = option.id === selectedId
        const iconSource = PLATFORM_ICONS[option.id]
        return (
          <Pressable
            key={option.id}
            style={[styles.chip, isActive ? activeChipStyle : inactiveChipStyle]}
            onPress={() => { onChange(option.id) }}
          >
            {iconSource ? <Image source={iconSource} style={styles.icon} /> : null}
            <Text
              style={styles.label}
              size={15}
              color={isActive ? theme['c-primary-light-1000'] : theme['c-font']}
              numberOfLines={1}
            >
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
})
PlatformChips.displayName = 'HomePlatformChips'
export default PlatformChips
