import { useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react'
import { Image, ScrollView, TouchableOpacity, View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'

// import music from '@/utils/musicSdk'
import { designSpacing } from '@/theme/DesignTokens'
// import InsetShadow from 'react-native-inset-shadow'
import SearchInput, { type SearchInputType, type SearchInputProps } from './SearchInput'
import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { useSafeAreaTop } from '@/store/common/hook'
import { useI18n } from '@/lang'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { type Source as MusicSource } from '@/store/search/music/state'
import { type Source as SonglistSource } from '@/store/search/songlist/state'

type Sources = Readonly<Array<MusicSource | SonglistSource>>

// 平台徽标：各平台官方 App 图标（取自 App Store 公开图标资源，256px 缩略图，
// 位于 src/resources/images/platforms/）。聚合无对应 App，用主题色圆底「聚」字。
const PLATFORM_ICONS: Partial<Record<string, ReturnType<typeof require>>> = {
  kw: require('@/resources/images/platforms/kw.jpg'),
  kg: require('@/resources/images/platforms/kg.jpg'),
  tx: require('@/resources/images/platforms/tx.jpg'),
  wy: require('@/resources/images/platforms/wy.jpg'),
  mg: require('@/resources/images/platforms/mg.jpg'),
  bilibili: require('@/resources/images/platforms/bilibili.jpg'),
}

// 聚合图标：四色 2x2 宫格（对应“多平台聚合”语义，彩色观感与各平台 App 图标一致）
const AggregateIcon = ({ size = 20 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect width="24" height="24" rx="6" fill="#FFFFFF" />
    <Rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2.2" fill="#3CB371" />
    <Rect x="13" y="2.5" width="8.5" height="8.5" rx="2.2" fill="#4A90D9" />
    <Rect x="2.5" y="13" width="8.5" height="8.5" rx="2.2" fill="#F5A623" />
    <Rect x="13" y="13" width="8.5" height="8.5" rx="2.2" fill="#E0505C" />
  </Svg>
)

export interface HeaderBarProps {
  sources: Sources
  source: MusicSource | SonglistSource
  onSourceChange: (source: MusicSource | SonglistSource) => void
  onSearch: SearchInputProps['onSubmit']
  onCancelSearch: () => void
  // 输入框文本变化回调（用于搜索联想下拉）
  onInputChange?: (text: string) => void
  // 搜索框底边相对本组件容器顶部的 Y 坐标（已包含容器 paddingTop，可直接作为页面内绝对位置），
  // 供联想下拉面板精确定位（标题行高度不固定，无法用常量推算）
  onSearchBarBottom?: (bottom: number) => void
}

export interface HeaderBarType {
  setText: SearchInputType['setText']
  focus: SearchInputType['focus']
  blur: SearchInputType['blur']
}

export default forwardRef<HeaderBarType, HeaderBarProps>(
  ({
    sources,
    source,
    onSourceChange,
    onSearch,
    onCancelSearch,
    onInputChange,
    onSearchBarBottom,
  }, ref) => {
    const searchInputRef = useRef<SearchInputType>(null)
    const theme = useTheme()
    const safeAreaTop = useSafeAreaTop()
    const t = useI18n()
    // 输入框当前是否有内容：空输入时不显示「取消」（用户要求：没有输入任何内容时不要
    // 多出一个可以点的取消）；输入内容后出现，点它清空并复位搜索。
    const [hasText, setHasText] = useState(false)

    const handleChangeText = useCallback<SearchInputProps['onChangeText']>((text) => {
      setHasText(text.trim().length > 0)
      onInputChange?.(text.trim())
    }, [onInputChange])

    useImperativeHandle(
      ref,
      () => ({
        setText(text) {
          // 父级预填/清空（例如从歌单菜单「搜索同名歌曲」、返回时复位）也要同步取消按钮
          setHasText(text.trim().length > 0)
          searchInputRef.current?.setText(text)
        },
        focus() {
          searchInputRef.current?.focus()
        },
        blur() {
          searchInputRef.current?.blur()
        },
      }),
      [],
    )

    // 顶部节奏统一：安全区 + 8pt（页头固定、不在列表内，自行补全安全区）
    return (
      <View style={[styles.container, { paddingTop: safeAreaTop + designSpacing.xs }]}>
        {/* 页标题：与其他页面（发现/我的歌单等）一致的 26pt 标题行 */}
        <View style={styles.titleRow}>
          <Text size={26} color={theme['c-font']} style={styles.titleText}>{t('nav_search')}</Text>
        </View>
        <View
          style={styles.openHeader}
          onLayout={(e) => {
            // layout.y 已包含容器 paddingTop（安全区 + 8pt）；搜索框高度固定 46
            onSearchBarBottom?.(e.nativeEvent.layout.y + 46)
          }}
        >
          <View
            style={{
              ...styles.searchBar,
              flexShrink: 1,
              // 大众化搜索框：白底 + 浅黑描边
              backgroundColor: theme['c-content-background'],
              borderColor: theme['c-border-background'],
            }}
          >
            <View style={styles.searchIcon}>
              <Icon name="search-2" size={19} color={theme['c-450']} />
            </View>
            <SearchInput
              ref={searchInputRef}
              onChangeText={handleChangeText}
              onSubmit={onSearch}
            />
            {hasText ? (
              <TouchableOpacity style={styles.clearButton} onPress={onCancelSearch}>
                <Icon name="close" size={13} color={theme['c-font-label']} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
        <View style={styles.platformHeader}>
          <Text size={17} style={styles.platformTitle} color={theme['c-font']}>搜索平台</Text>
          <Text size={13} color={theme['c-primary']}>{t(`source_${source}`)}</Text>
        </View>
        <ScrollView
          style={styles.platformScroll}
          contentContainerStyle={styles.platformContent}
          horizontal
          keyboardShouldPersistTaps="always"
          showsHorizontalScrollIndicator={false}
        >
          {sources.map((sourceId) => {
            const isActive = sourceId == source
            const iconSource = PLATFORM_ICONS[sourceId]
            return (
              <TouchableOpacity
                key={sourceId}
                style={{
                  ...styles.platformItem,
                  backgroundColor: isActive
                    ? theme['c-primary']
                    : theme['c-content-background'],
                  borderColor: isActive ? theme['c-primary'] : theme['c-border-background'],
                }}
                onPress={() => {
                  onSourceChange(sourceId)
                }}
              >
                {iconSource ? (
                  <Image source={iconSource} style={styles.platformIcon} />
                ) : (
                  <View style={styles.platformIcon}>
                    <AggregateIcon />
                  </View>
                )}
                <Text
                  size={15}
                  color={isActive ? theme['c-primary-light-1000'] : theme['c-font']}
                >
                  {t(`source_${sourceId}`)}
                </Text>
              </TouchableOpacity>
            )
          })}
        </ScrollView>
      </View>
    )
  },
)

const styles = createStyle({
  container: {
    zIndex: 2,
    marginBottom: 0,
  },
  openHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.lg,
    // 与搜索框的间距挂在**行**上（原来挂在搜索框的 marginBottom 上：那样搜索框盒高
    // 比文字高 8pt，行内居中的「取消」看起来比搜索框中心低 4pt，用户反馈偏下）。
    paddingBottom: designSpacing.sm,
  },
  // 页标题行：与发现/我的歌单等页面统一（26pt、加粗、左右 lg 缩进）；
  // 下边距与推荐页标题区一致（标题行 12 + 下一区块上 16 = 28）
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.lg,
    marginBottom: designSpacing.sm + designSpacing.md,
  },
  titleText: {
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    marginRight: designSpacing.sm,
    borderRadius: 999,
    borderWidth: 1,
    zIndex: 2,
  },
  searchIcon: {
    paddingLeft: designSpacing.md,
    paddingRight: 6,
    justifyContent: 'center',
  },
  // 搜索框内的清空按钮（有输入时显示）
  clearButton: {
    paddingHorizontal: designSpacing.sm,
    paddingVertical: 8,
  },
  platformHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: designSpacing.lg,
    marginTop: designSpacing.xs,
  },
  platformTitle: {
    fontWeight: '700',
  },
  platformScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  platformContent: {
    paddingHorizontal: designSpacing.lg,
    paddingTop: designSpacing.sm,
    // 平台行与下方二级分类的间距收小（此前 sm 双侧 12pt 叠加 typeRow 边距过大）
    paddingBottom: 4,
  },
  platformItem: {
    minHeight: 38,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    // 左右内边距对称，图标+文字在胶囊内水平居中
    paddingHorizontal: designSpacing.md,
    marginRight: designSpacing.sm,
    borderRadius: 999,
    borderWidth: 1,
  },
  platformBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 7,
  },
  // 平台官方 App 图标（圆角方形，近似 iOS 图标观感）
  platformIcon: {
    width: 20,
    height: 20,
    borderRadius: 5,
    marginRight: 7,
  },
  platformBadgeText: {
    fontWeight: '700',
  },
})
