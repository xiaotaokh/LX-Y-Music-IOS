import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { TouchableOpacity, View } from 'react-native'

import SortTab, { type SortTabProps, type SortTabType } from './SortTab'
import SourceChips, { type SourceChipsProps, type SourceChipsType } from './SourceChips'
import TagRows, { type TagRowsProps, type TagRowsType } from './TagRows'
import { createStyle } from '@/utils/tools'
import { getSongListSetting } from '@/utils/data'
import { type Source } from '@/store/songlist/state'
import { useTheme } from '@/store/theme/hook'
import { designSpacing, designTypography } from '@/theme/DesignTokens'
import { SvgIcon } from '@/components/common/SvgIcon'
import Text from '@/components/common/Text'

export interface HeaderBarProps {
  title: string
  onSortChange: SortTabProps['onSortChange']
  onTagChange: TagRowsProps['onTagChange']
  onSourceChange: SourceChipsProps['onSourceChange']
}

export interface HeaderBarType {
  setSource: (source: Source, sortId: string, tagName: string, tagId: string) => void
}

// 头部布局：大标题 → 平台切换胶囊行（点击直接切平台）→ 分类胶囊行（可横滑）
// → 标签分组行（原侧边分组抽屉改为各组横向滚动行）。
export default forwardRef<HeaderBarType, HeaderBarProps>(
  ({ title, onSortChange, onTagChange, onSourceChange }, ref) => {
    const sortTabRef = useRef<SortTabType>(null)
    const tagRowsRef = useRef<TagRowsType>(null)
    const sourceChipsRef = useRef<SourceChipsType>(null)
    // 标签筛选区默认收起：排序行右侧「更多」开关控制展开/收起。
    // 收起时仅 display:none 隐藏（组件保持挂载），保证 setSource 的初始化与
    // 切换平台时的数据下发不会因未挂载而丢失。
    const [tagsExpanded, setTagsExpanded] = useState(false)
    const theme = useTheme()

    useImperativeHandle(
      ref,
      () => ({
        setSource(source, sortId, _tagName, tagId) {
          sortTabRef.current?.setSource(source, sortId)
          tagRowsRef.current?.setSource(source, tagId)
          sourceChipsRef.current?.setSource(source)
        },
      }),
      [],
    )

    // 首次进入的兜底初始化：父页面会在读取设置后调用 setSource，但存在时序竞态
    // （父级 effect 早于本页头首次挂载 / 页头被换 key 重建）会导致首个实例永远收不到
    // 调用，表现为「进入歌单页排序行与标签区空白，切换一次平台后才出现」。
    // 这里在挂载后自查一次设置并初始化；各子组件的初始化都是幂等的，与父级调用重复无副作用。
    const didInitRef = useRef(false)
    useEffect(() => {
      if (didInitRef.current) return
      didInitRef.current = true
      void getSongListSetting().then((info) => {
        if (!info) return
        sortTabRef.current?.setSource(info.source, info.sortId)
        tagRowsRef.current?.setSource(info.source, info.tagId)
        sourceChipsRef.current?.setSource(info.source)
      }).catch(() => {})
    }, [])

    // 顶部节奏统一（安全区 + 8pt）：列表由系统自动叠加安全区插图，这里只加 8pt
    return (
      <View style={[styles.container, { paddingTop: designSpacing.xs }]}>
        <Text style={styles.title} size={26} color={theme['c-font']}>{title}</Text>
        <SourceChips ref={sourceChipsRef} onSourceChange={onSourceChange} />
        <View style={styles.sortRow}>
          <SortTab ref={sortTabRef} onSortChange={onSortChange} />
          {/* 标签筛选区的展开/收起开关：默认收起，点「更多」展开 */}
          <TouchableOpacity style={styles.tagsToggle} onPress={() => { setTagsExpanded((v) => !v) }}>
            <Text size={designTypography.caption} color={theme['c-font-label']}>更多</Text>
            <SvgIcon
              name={tagsExpanded ? 'collapse' : 'expand'}
              size={14}
              color={theme['c-font-label']}
              style={styles.tagsToggleIcon}
            />
          </TouchableOpacity>
        </View>
        <View style={tagsExpanded ? undefined : styles.tagsHidden}>
          <TagRows ref={tagRowsRef} onTagChange={onTagChange} />
        </View>
      </View>
    )
  },
)

const styles = createStyle({
  container: {
    zIndex: 2,
    // 不设水平内边距：让平台/分类/标签横滑行的滚动范围直达屏幕两缘，
    // 各行通过 contentContainer 的内边距保证首屏位置与标题对齐。
    marginBottom: designSpacing.xs,
  },
  title: {
    fontWeight: '700',
    // 标题下边距与推荐页一致：推荐页 = 标题行 marginBottom 12 + 平台胶囊行 marginTop 16；
    // 本页平台行没有独立上边距，合并成标题自身的 28（sm + md），视觉节奏与推荐页相同。
    marginBottom: designSpacing.sm + designSpacing.md,
    paddingHorizontal: designSpacing.lg,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: designSpacing.sm,
  },
  // 「更多」展开/收起开关：右侧与页面 24pt 对齐线一致；点击区适当放宽
  tagsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: designSpacing.sm,
    paddingRight: designSpacing.lg,
    paddingVertical: designSpacing.xs,
  },
  tagsToggleIcon: {
    marginLeft: 2,
  },
  // 收起标签区：仅隐藏显示，组件保持挂载（见 tagsExpanded 注释）
  tagsHidden: {
    display: 'none',
  },
})
