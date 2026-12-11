import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { ScrollView, TouchableOpacity, View } from 'react-native'
import songlistState, { type SortInfo, type Source } from '@/store/songlist/state'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { SvgIcon } from '@/components/common/SvgIcon'
import { createStyle } from '@/utils/tools'
import { designSpacing } from '@/theme/DesignTokens'

// 排序分类图标：与搜索页二级分类（歌手/歌单/专辑）同款「图标 + 文案 + 下划线」样式。
// 各平台 sortList 字段完整度不一（部分只有 id/name，无 tid），按 tid → id → 名称逐级兜底。
const SORT_ICONS: Record<string, string> = {
  recommend: 'heart',
  hot: 'heartbeat',
  new: 'calendar',
  hot_collect: 'heart-filled',
}
const SORT_NAME_ICONS: Record<string, string> = {
  推荐: 'heart',
  最热: 'heartbeat',
  最新: 'calendar',
  热藏: 'heart-filled',
}
const getSortIcon = (sort: SortInfo) =>
  SORT_ICONS[sort.tid] ?? SORT_ICONS[String(sort.id)] ?? SORT_NAME_ICONS[sort.name] ?? 'music-note'

export interface SortTabProps {
  onSortChange: (id: string) => void
}

export interface SortTabType {
  setSource: (source: Source, activeTab: SortInfo['id']) => void
}

export default forwardRef<SortTabType, SortTabProps>(({ onSortChange }, ref) => {
  const [sortList, setSortList] = useState<SortInfo[]>([])
  const [activeId, setActiveId] = useState<SortInfo['id']>('')
  const theme = useTheme()
  const scrollViewRef = useRef<ScrollView>(null)

  useImperativeHandle(ref, () => ({
    setSource(source, activeTab) {
      scrollViewRef.current?.scrollTo({ x: 0 })
      setSortList(songlistState.sortList[source]!)
      setActiveId(activeTab)
    },
  }))

  const sorts = useMemo(() => {
    // 部分平台（kw/tx/git）的 sortList 没有 tid，i18n 键不存在会渲染成空胶囊，
    // 直接使用音乐平台自带的中文分类名。
    return sortList
  }, [sortList])

  const handleSortChange = (id: string) => {
    onSortChange(id)
    setActiveId(id)
  }

  return (
    <ScrollView
      ref={scrollViewRef}
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps={'always'}
      horizontal
      showsHorizontalScrollIndicator={false}
    >
      <View style={styles.tabContainer}>
        {sorts.map((s) => {
          const isActive = activeId == s.id
          const color = isActive ? theme['c-primary'] : theme['c-font-label']
          return (
            <TouchableOpacity
              style={styles.tabItem}
              onPress={() => {
                handleSortChange(s.id)
              }}
              key={s.id}
            >
              <View style={styles.tabLabelRow}>
                <SvgIcon name={getSortIcon(s)} size={16} color={color} />
                <Text
                  style={{
                    ...styles.tabText,
                    color: isActive ? theme['c-primary'] : theme['c-font'],
                  }}
                  size={14}
                >
                  {s.name}
                </Text>
              </View>
              <View style={{ ...styles.tabIndicator, backgroundColor: isActive ? theme['c-primary'] : 'transparent' }} />
            </TouchableOpacity>
          )
        })}
      </View>
    </ScrollView>
  )
})

const styles = createStyle({
  container: {
    flexGrow: 1,
    flexShrink: 1,
  },
  content: {
    alignItems: 'center',
    paddingLeft: designSpacing.lg,
    paddingRight: designSpacing.lg,
  },
  // 「最热 / 最新 / 热藏」排序行 —— 不再套白色卡片，图标 + 文案直接排在页面底色上。
  // 去掉背景后不需要圆角与 overflow 裁剪：原来那层白色圆角卡片是为了和搜索页
  // 二级分类视觉统一，但这三个是**页面级排序入口**，浮在页面上更轻、也更不抢
  // 下方歌单列表的视觉重量（用户反馈：不要背景）。
  //
  // 内边距：所有条目统一 paddingHorizontal 16，首个条目不特殊对待 ——
  // 早期把首项 paddingLeft 归 0 让图标贴 24pt 线，结果「最热」图标紧贴容器左缘
  // （内边距为 0），而同一行第二项「最新」却有 16pt，首项明显更贴边，视觉不齐。
  //
  // 垂直：文字上方 = paddingTop 8（容器）+ 8（条目）= 16pt；
  //       文字下方 = indicator marginTop 7 + height 3 + paddingBottom 6 = 16pt，
  //       上下严格相等。
  tabContainer: {
    flexDirection: 'row',
    paddingTop: designSpacing.xs,
    paddingBottom: 6,
  },
  tabItem: {
    alignItems: 'center',
    paddingTop: designSpacing.xs,
    paddingHorizontal: designSpacing.md,
  },
  tabLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabText: {
    marginLeft: 6,
    fontWeight: '600',
  },
  tabIndicator: {
    marginTop: 7,
    width: 52,
    height: 3,
    borderRadius: 2,
  },
})
