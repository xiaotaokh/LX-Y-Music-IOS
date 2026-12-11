import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BackHandler, FlatList, Keyboard, Platform, ScrollView, StyleSheet, TouchableOpacity, View, useWindowDimensions, type ListRenderItem } from 'react-native'
import { getDiscoveryPlatformOrder, type NAV_ID_Type } from '@/config/constant'
import { useTheme } from '@/store/theme/hook'
import { useSafeAreaTop, useBottomOverlayInset } from '@/store/common/hook'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { forceSyncNavActiveId, setNavActiveId } from '@/core/common'
import { createStyle, toast } from '@/utils/tools'
import { designSpacing, designTypography } from '@/theme/DesignTokens'
import { scaleSizeW } from '@/utils/pixelRatio'
import songlistState, { type ListInfoItem, type Source } from '@/store/songlist/state'
import settingState from '@/store/setting/state'
import boardState, { type BoardItem } from '@/store/leaderboard/state'
import { getList } from '@/core/songlist'
import { getBoardsList } from '@/core/leaderboard'
import { shouldRefreshByTtl } from '@/core/refreshThrottle'
import { saveLeaderboardSettingSync } from '@/utils/data'
import { Icon } from '@/components/common/Icon'
import { SvgIcon } from '@/components/common/SvgIcon'
import Text from '@/components/common/Text'
import PlatformChips from '@/components/home/PlatformChips'
import DailyRecommendCard from '@/components/home/DailyRecommendCard'
import PlaylistCard from '@/components/home/PlaylistCard'
import SectionHeader from '@/components/common/SectionHeader'
import SonglistDetail from '../../../SonglistDetail'
import { rememberHomeSubView, clearHomeSubView, takeRestorableSubView } from '@/core/homeSubView'

// 每日推荐入口与「首页推荐平台」联动：网易/酷狗/QQ 有每日推荐页，
// 进入前要求对应平台的 Cookie 已登录；酷我/咪咕无每日推荐页，隐藏入口。
const DAILY_REC_NAVS: Partial<Record<Source, NAV_ID_Type>> = {
  wy: 'nav_daily_rec',
  kg: 'nav_kg_daily_rec',
  tx: 'nav_tx_daily_rec',
}

const DAILY_REC_COOKIE_KEYS: Partial<Record<Source, 'common.wy_cookie' | 'common.kg_cookie' | 'common.tx_cookie'>> = {
  wy: 'common.wy_cookie',
  kg: 'common.kg_cookie',
  tx: 'common.tx_cookie',
}

const getSortId = (source: Source) => songlistState.sortList[source]?.[0]?.id ?? ''

// 模块级稳定引用：FlatList 的 keyExtractor 每次渲染新建会让 VirtualizedList 认为
// props 变了，多做一轮 props 比对。
const playlistCardKeyExtractor = (item: ListInfoItem) => `${item.source}-${item.id}`

// 推荐页榜单 tab 的彩色图标调色板（按榜单名称匹配，未匹配的按序轮换）
// 前 5 位是「语义色」：名称命中关键字才用，不参与兜底轮换，避免撞色。
const BOARD_ICON_PALETTE = [
  { name: 'heartbeat', color: '#F25B5B' }, // 飙升类
  { name: 'calendar', color: '#3D7FFF' }, // 新歌类
  { name: 'music-note', color: '#F5A623' }, // 热歌类
  { name: 'lyric', color: '#9B6DFF' }, // 抖音热歌类
  { name: 'music-list', color: '#2FB56B' }, // 原创类
] as const

// 未命中关键字的榜单（TOP500 / 蜂鸟流行音乐榜 / 各种「热度榜」）的兜底图标。
// 与语义色完全分开，保证同一个榜单行里不会出现两个一模一样的图标 + 颜色。
const BOARD_FALLBACK_ICONS = [
  { name: 'heart', color: '#EC5FA8' }, // 粉
  { name: 'music-list', color: '#3D7FFF' }, // 蓝
  { name: 'music-note', color: '#9B6DFF' }, // 紫
  { name: 'calendar', color: '#F5A623' }, // 橙
] as const

const styles = createStyle({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 180,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: designSpacing.lg,
    marginBottom: designSpacing.sm,
  },
  title: {
    fontWeight: '700',
  },
  historyButton: {
    width: 42,
    height: 42,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionGap: {
    marginTop: designSpacing.lg,
  },
  chips: {
    marginTop: designSpacing.md,
  },
  daily: {
    marginTop: designSpacing.lg,
    paddingHorizontal: designSpacing.lg,
  },
  platformTitle: {
    paddingHorizontal: designSpacing.lg,
  },
  sectionTitle: {
    paddingHorizontal: designSpacing.lg,
    fontWeight: '700',
  },
  boardContent: {
    paddingHorizontal: designSpacing.lg,
    marginTop: designSpacing.md,
  },
  // 榜单入口行：图标 + 文案直接排在页面底色上，不套白色卡片。
  //
  // 早期这里是一个白色圆角容器（c-content-background + borderRadius 14 + overflow
  // hidden），想和搜索页二级分类统一；但这些是**跳转入口**，浮在页面上更轻，
  // 也不会在下拉时出现一块白底压住背景图（用户反馈：不要背景）。
  // 去掉背景后圆角与裁剪一起移除，容器只剩布局职责。
  //
  // 内边距口径与同页「每日推荐」卡片（DailyRecommendCard）保持一致：
  //   容器 paddingHorizontal 24 + 条目 paddingHorizontal 16 = 图标左缘 40pt，
  //   两张卡片上下排列时图标同一条竖线上对齐。
  //
  // 垂直方向必须上下对称：条目只管水平内边距，上下留白由容器 paddingVertical
  // 统一控制。早期是「容器 paddingTop 8 + 条目 paddingTop 8」两层叠加、
  // 底部却为 0，导致文字上留 16pt、下留 0pt，整体明显偏下且贴底。
  boardContainer: {
    flexDirection: 'row',
    paddingVertical: designSpacing.xs,
  },
  boardTab: {
    alignItems: 'center',
    paddingHorizontal: designSpacing.md,
  },
  boardTabLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  boardName: {
    marginLeft: 6,
    fontWeight: '600',
  },
  // 宽屏并排行：日推卡（左）+ 榜单区（右），各自垂直居中
  wideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: designSpacing.sm,
  },
  wideDaily: {
    flex: 1,
    paddingLeft: designSpacing.lg,
    justifyContent: 'center',
  },
  wideBoards: {
    flex: 1.6,
  },
  status: {
    textAlign: 'center',
    marginTop: designSpacing.lg,
  },
})

export default memo(() => {
  const theme = useTheme()
  // 列表被 RN 自动叠加的安全区顶部插图（固定页比较一屏是否放得下时要用）
  const safeAreaTop = useSafeAreaTop()
  // 底部悬浮层（迷你播放器 + 底部 Tab + 安全区）统一避让高度
  const bottomInset = useBottomOverlayInset()
  // 宽屏判定（iPad 竖屏 768+ / iPad 横屏右栏；iPhone 全系 < 700 不受影响）：
  // 宽屏下「每日推荐 + 榜单」并排一行、榜单改两行网格、歌单卡加大 —— 单列布局
  // 在大屏上内容高度只占屏幕一半上下，观感偏空（AGENTS.md 大屏规范：多列/分栏）。
  const { width: winWidth } = useWindowDimensions()
  const isWide = winWidth >= 700
  const t = useI18n()
  const sourceNameType = useSettingValue('common.sourceNameType')
  // 平台文案走全局语言包别名（source_${sourceNameType}_${source}），与歌单页等处的显示一致
  const sourceLabel = useCallback(
    (source: string) => t(`source_${sourceNameType}_${source}`),
    [sourceNameType, t],
  )
  const supportedSources = useMemo(
    () => songlistState.sources.filter(
      (source): source is Source => !!songlistState.sortList[source]?.length,
    ),
    [],
  )
  // 平台按钮顺序跟随「设置 → 列表设置」里的排序；排在第一位的平台为默认选中平台
  const platformOrder = useSettingValue('common.discoveryPlatformOrder')
  const orderedSources = useMemo(
    () => getDiscoveryPlatformOrder(supportedSources, platformOrder),
    [supportedSources, platformOrder],
  )
  const [selectedSource, setSelectedSource] = useState<Source>((orderedSources[0] as Source) ?? 'kw')
  // 排序变化时选中平台跟随新的第一位，避免改完设置仍停留在旧平台
  useEffect(() => {
    const first = orderedSources[0] as Source | undefined
    if (first) setSelectedSource(first)
  }, [orderedSources])
  const platformOptions = useMemo(
    // 平台名与搜索页平台行一致：短名（酷我 / 酷狗 / QQ / 网易…）
    () => orderedSources.map((source) => ({ id: source, label: t(`source_${source}`) })),
    [orderedSources, t],
  )
  const [playlists, setPlaylists] = useState<ListInfoItem[]>([])
  // 推荐歌单分页：已加载页码 / 是否还有下一页 / 是否正在加载更多。
  // loadingMoreRef 同步挡连发（onEndReached 在同一个滚动批次里可能多次触发）。
  const [loadedPage, setLoadedPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const loadingMoreRef = useRef(false)
  const [loading, setLoading] = useState(true)
  const [selectedPlaylist, setSelectedPlaylist] = useState<ListInfoItem | null>(null)
  const selectedPlaylistRef = useRef(selectedPlaylist)
  selectedPlaylistRef.current = selectedPlaylist
  const loadIdRef = useRef(0)
  const [boards, setBoards] = useState<BoardItem[]>([])
  const boardsLoadIdRef = useRef(0)

  // silent：冷启动首屏自动加载失败时静默（不弹 toast）——源接口不可达对用户毫无意义，
  // 不该在刚进 App 时用红色提示打断；仅在用户手动切换平台时提示。
  const loadPlaylists = useCallback(async(source: Source, silent = false) => {
    const currentLoadId = ++loadIdRef.current
    setLoading(true)
    try {
      // 不落盘缓存；刷新时机 = 冷启动后首次进入/切换必刷，之后满 1 小时才再刷（core/refreshThrottle）
      const isRefresh = shouldRefreshByTtl(`square|discovery|${source}`)
      const result = await getList(source, '', getSortId(source), 1, isRefresh)
      if (currentLoadId !== loadIdRef.current) return
      setPlaylists(result.list.map((item) => ({ ...item, source })))
      // 重置分页状态：能翻页的条件 = 平台给了 total 就按 total 判断，
      // 否则退回「第一页是满页（达到 limit）即认为还有下一页」
      setLoadedPage(1)
      setHasMore(result.total ? result.list.length < result.total : (result.limit ? result.list.length >= result.limit : false))
    } catch (error: any) {
      if (currentLoadId !== loadIdRef.current) return
      setPlaylists([])
      setLoadedPage(1)
      setHasMore(false)
      if (!silent) toast(String(error?.message || t('load_failed')))
    } finally {
      if (currentLoadId === loadIdRef.current) setLoading(false)
    }
  }, [t])

  // 滚动到底加载下一页（推荐歌单网格的「加载更多」）。
  // 用 loadIdRef 判别平台切换/首页重载导致的过期响应；同 id 去重防止平台重复数据。
  const handleLoadMore = useCallback(() => {
    if (loadingMoreRef.current || !hasMore || loading || !playlists.length) return
    const loadId = loadIdRef.current
    const nextPage = loadedPage + 1
    loadingMoreRef.current = true
    setLoadingMore(true)
    void getList(selectedSource, '', getSortId(selectedSource), nextPage)
      .then((result) => {
        if (loadId !== loadIdRef.current) return
        const more = result.list.map((item) => ({ ...item, source: selectedSource }))
        setPlaylists((prev) => {
          if (!more.length) return prev
          const seen = new Set(prev.map((item) => `${item.source}-${item.id}`))
          const added = more.filter((item) => !seen.has(`${item.source}-${item.id}`))
          return added.length ? [...prev, ...added] : prev
        })
        setLoadedPage(nextPage)
        setHasMore(result.total
          ? playlists.length + result.list.length < result.total
          : (result.list.length > 0 && (result.limit ? result.list.length >= result.limit : true)))
      })
      .catch((error: any) => {
        if (loadId !== loadIdRef.current) return
        toast(String(error?.message || t('load_failed')))
      })
      .finally(() => {
        loadingMoreRef.current = false
        setLoadingMore(false)
      })
  }, [hasMore, loading, playlists.length, loadedPage, selectedSource, t])

  const loadBoards = useCallback(async(source: Source) => {
    const currentLoadId = ++boardsLoadIdRef.current
    try {
      // 刷新时机由 core/leaderboard 内部按「冷启动首点必刷 + 1 小时 TTL」统一判定
      const boardList = await getBoardsList(source)
      if (currentLoadId !== boardsLoadIdRef.current) return
      setBoards(boardList)
    } catch {
      if (currentLoadId !== boardsLoadIdRef.current) return
      setBoards([])
    }
  }, [])

  // 首次自动加载静默失败；此后（用户切平台等）失败照常提示
  const isFirstPlaylistLoadRef = useRef(true)
  useEffect(() => {
    const isFirst = isFirstPlaylistLoadRef.current
    isFirstPlaylistLoadRef.current = false
    void loadPlaylists(selectedSource, isFirst)
  }, [loadPlaylists, selectedSource])

  const leaderboardSource = boardState.sources.includes(selectedSource)
    ? selectedSource
    : boardState.sources[0] ?? 'kw'

  useEffect(() => {
    void loadBoards(leaderboardSource)
  }, [leaderboardSource, loadBoards])


  const handleOpenDetail = useCallback((item: ListInfoItem) => {
    setSelectedPlaylist(item)
    rememberHomeSubView(item, 'nav_discovery')
  }, [])

  const handleCloseDetail = useCallback(() => {
    setSelectedPlaylist(null)
    clearHomeSubView()
  }, [])

  // 退出恢复：上次在推荐页打开了某张歌单详情，进入本页直接恢复
  useEffect(() => {
    void takeRestorableSubView('nav_discovery').then((info) => {
      if (info) setSelectedPlaylist(info)
    })
  }, [])

  useEffect(() => {
    const onBackPress = () => {
      if (selectedPlaylistRef.current) {
        setSelectedPlaylist(null)
        clearHomeSubView()
        return true
      }
      return false
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress)
    return () => { subscription.remove() }
  }, [])

  // 点榜单卡片进入排行榜页对应榜单：
  // 1) 持久化 source + boardId —— 排行榜页首次挂载时读取该设置兜底；
  // 2) 发出 showBoardDetail 事件 —— 排行榜页已挂载（切页不卸载）时实时切换到目标榜单。
  const handleOpenBoard = useCallback((board: BoardItem) => {
    // 必须用【同步】写入内存缓存：此前是 `await saveLeaderboardSetting(...)` 再切页，
    // 而该函数首次调用要先 await 一次真实存储读取（AsyncStorage I/O），切页因此被
    // 推迟到 I/O 之后；这段时间没有任何 UI 反馈，用户表现为「点了排行榜按钮有时
    // 没反应」（等待期间再点一次还会叠加两次切页）。同步写入后立即切页，响应确定；
    // 磁盘落盘仍由内部 1000ms throttle 异步完成，挂载时读到的也是刚写入的值。
    saveLeaderboardSettingSync({ source: leaderboardSource, boardId: board.id })
    // 事件 + 切页都保留：
    // - 事件（emit 基于 queueMicrotask，必定早于切页后的 rAF 挂载）在「本页尚未挂载」
    //   时会被丢弃，故排行榜页挂载时会读 getLeaderboardSetting 兜底——写入已同步完成，
    //   兜底读到的一定是本次目标榜单；
    // - 事件在「本页已挂载」时（例如已进入排行榜页后又被唤起）负责实时切榜。
    global.app_event.showBoardDetail({ source: leaderboardSource, boardId: board.id })
    // 先走常规切页，再无条件请求 PagerView 同步到 nav_top。
    //
    // 顺序很关键：forceSyncNavActiveId 重新广播的是**当前** navActiveId，所以要先把
    // 目标 id 落定（setNavActiveId），否则它会先强制切到「点之前那一页」再切到
    // 排行榜，多一次可见的抖动。
    //
    // 为什么必须补一次强制同步：setNavActiveId 有同值短路（id 相同直接 return、
    // 不发事件），而 PagerView 的原生落点可能已与 navActiveId 失配 —— 最典型的是
    // App 从后台恢复后 iOS 重建了 PagerView 的原生子视图、原生落点回到第 0 页
    // （推荐页），但 navActiveId 仍是后台前的 'nav_top'。此时用户在推荐页点榜单卡片
    // → setNavActiveId('nav_top') 被短路 → PagerView 永不校正 → 「点了没反应」
    // （该行横向滚动是原生的，仍能滑）。forceSyncNavActiveId 不受同值短路影响，
    // 会让 Main 真正下发一次 setPage，并要求 onPageSelected 回执刷新「原生真实
    // 落点」，从而把界面校正到排行榜页。
    setNavActiveId('nav_top')
    forceSyncNavActiveId()
  }, [leaderboardSource])

  // 每日推荐入口跟随平台切换；进入前校验对应平台 Cookie 是否已登录
  const dailyRecNav = DAILY_REC_NAVS[selectedSource]
  const handleOpenDailyRec = useCallback(() => {
    const nav = DAILY_REC_NAVS[selectedSource]
    if (!nav) return
    const cookieKey = DAILY_REC_COOKIE_KEYS[selectedSource]
    const logged = cookieKey ? !!settingState.setting[cookieKey] : false
    if (!logged) {
      toast(`请先登录${sourceLabel(selectedSource)}账号（设置 → 平台设置）`)
      return
    }
    setNavActiveId(nav)
  }, [selectedSource, sourceLabel])

  // 大标题距状态栏的距离与底部 tab「歌单」页完全一致：
  //   歌单页的大标题在列表内容里，iOS 会给列表自动叠加一份安全区顶部插图（= safeAreaTop），
  //   再叠加 HeaderBar 自己的 max(sm, 状态栏-16)。本页在列表上关掉了那份系统插图
  //   （contentInsetAdjustmentBehavior + automaticallyAdjustContentInsets，
  //   见下方 FlatList 注释），所以必须自己补上 safeAreaTop，否则标题会比歌单页高出一整个
  //   安全区（iPhone 59~62pt），看起来贴着状态栏/灵动岛。
  const headerStyle = useMemo(
    () => StyleSheet.compose(styles.header, {
      paddingTop: safeAreaTop + designSpacing.xs,
    }),
    [safeAreaTop],
  )

  const titleStyle = useMemo(
    () => StyleSheet.compose(styles.title, {
      color: theme['c-font'],
      // 不写死 lineHeight：fontSize 随 app 字号缩放（setSpText），行高小于字高时
      // 大标题顶部笔画会被裁掉；交给系统按字体度量计算行高，任何字号下都完整显示。
    }),
    [theme],
  )

  const historyButtonStyle = useMemo(
    () => StyleSheet.compose(styles.historyButton, {
      backgroundColor: theme['c-primary-background'],
    }),
    [theme],
  )

  // 「推荐歌单」网格：列数与「设置 → 主题 → 歌单封面列数」联动（手机 2 / 3，默认 2），
  // iPad / 大屏（可用宽 ≥ 600pt）按宽度自适应多列——与歌单 tab 网格同一套规则。
  // 列表本身是 FlatList（网格行虚拟化）：滚动到底自动加载下一页（handleLoadMore），
  // 平台没有更多数据时尾部显示「没有更多了」。
  const songlistColumns = useSettingValue('theme.songlistColumns') ?? 2
  const gridLayout = useMemo(() => {
    const gap = scaleSizeW(20)
    const available = winWidth - designSpacing.lg * 2
    // Platform.isPad 只在 iOS 分支类型上存在，需先用 OS 收窄（与歌单 tab 网格同一写法）
    const isPad = Platform.OS === 'ios' && Platform.isPad
    const isLargeScreen = isPad || available >= 600
    const num = isLargeScreen
      ? Math.min(Math.max(Math.floor(available / (scaleSizeW(110) + gap)), 2), 8)
      : songlistColumns
    return {
      num,
      gap,
      cellWidth: Math.floor((available - gap * (num - 1)) / num),
    }
  }, [winWidth, songlistColumns])
  // 稳定 renderItem：列宽 / 点击处理器不变时引用恒定，追加分页数据不重渲已有卡片
  const renderPlaylistCard: ListRenderItem<ListInfoItem> = useCallback(({ item }) => (
    <PlaylistCard
      item={item}
      width={gridLayout.cellWidth}
      onPress={handleOpenDetail}
    />
  ), [gridLayout.cellWidth, handleOpenDetail])

  // 推荐页整页可上下滚动：内容一屏放得下时列表本来就不会滚动
  // （alwaysBounceVertical=false 也不回弹），内容超出时正常滚动。
  // 旧实现用 onContentSizeChange 实测内容高度、在 JS 里门控 scrollEnabled，
  // 推荐歌单改为多行网格后门控没有生效，内容超出视口仍滚不动（手机端反馈
  // 「推荐页面怎么不能上下滚动」）——去掉门控，交给列表自身判断。

  const renderBoardTab = useCallback((board: BoardItem, index: number) => {
    // 榜单图标：按名称匹配常见榜单给固定色，未命中的走兜底轮换。
    //
    // ⚠️ 兜底不能简单用 index % 调色板长度：调色板前 5 位已被关键字语义占用，
    // index=0（如「TOP500」这类不含关键字的榜单）会落到 BOARD_ICON_PALETTE[0]，
    // 与「飙升榜」撞成完全相同的红心 —— 用户看到两个一模一样的图标。
    // 因此兜底只用 BOARD_FALLBACK_ICONS（不参与关键字匹配的色位），语义色位不参与轮换。
    const name = board.name
    const matched = name.includes('飙升') || name.includes('上升')
      ? BOARD_ICON_PALETTE[0]
      : name.includes('新歌')
        ? BOARD_ICON_PALETTE[1]
        : name.includes('抖音')
          ? BOARD_ICON_PALETTE[3]
          : name.includes('热歌')
            ? BOARD_ICON_PALETTE[2]
            : name.includes('原创')
              ? BOARD_ICON_PALETTE[4]
              : null
    const icon = matched ?? BOARD_FALLBACK_ICONS[index % BOARD_FALLBACK_ICONS.length]
    return (
      <TouchableOpacity
        key={board.id}
        style={styles.boardTab}
        onPress={() => { handleOpenBoard(board) }}
      >
        <View style={styles.boardTabLabelRow}>
          <SvgIcon name={icon.name} size={16} color={icon.color} />
          <Text
            style={styles.boardName}
            numberOfLines={1}
            size={14}
            color={theme['c-font']}
          >
            {board.name}
          </Text>
        </View>
      </TouchableOpacity>
    )
  }, [theme, handleOpenBoard])

  // 榜单入口行：单行横向滚动（手机 / 宽屏一致），图标 + 文案直接排在页面底色上
  const renderBoardsRow = useCallback(() => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      delaysContentTouches={false}
      contentContainerStyle={styles.boardContent}
    >
      <View style={styles.boardContainer}>
        {boards.map((board, index) => renderBoardTab(board, index))}
      </View>
    </ScrollView>
  ), [boards, renderBoardTab])

  // 列表头（大标题 / 平台切换 / 每日推荐 / 榜单 / 「推荐歌单」小节标题）与列表尾
  // （加载中 / 加载更多中 / 没有更多）都由 FlatList 承载，网格卡片自身走虚拟化。
  const listHeaderComponent = (
    <>
      <View style={headerStyle}>
        <Text style={titleStyle} size={26}>{t('nav_discovery')}</Text>
        <TouchableOpacity
          style={historyButtonStyle}
          onPress={() => { setNavActiveId('nav_play_history') }}
        >
          <Icon name="music_time" size={21} color={theme['c-primary']} />
        </TouchableOpacity>
      </View>

      <View style={styles.chips}>
        <PlatformChips
          options={platformOptions}
          selectedId={selectedSource}
          onChange={(id) => { setSelectedSource(id as Source) }}
        />
      </View>

      {isWide ? (
        // 宽屏（iPad 竖屏/横屏）：日推卡（左，垂直居中）与榜单入口行（右）
        // 并排一行，填补单列布局在大屏上的宽度留白；榜单入口统一为单行横向滚动
        <View style={[styles.sectionGap, styles.wideRow]}>
          {dailyRecNav ? (
            <View style={styles.wideDaily}>
              <DailyRecommendCard
                title={t('discovery_daily_title')}
                subtitle={t('discovery_daily_subtitle')}
                onPress={handleOpenDailyRec}
              />
            </View>
          ) : null}
          {boards.length ? (
            <View style={styles.wideBoards}>
              <Text
                style={styles.sectionTitle}
                size={17}
                color={theme['c-font']}
              >
                {t('nav_top')}
              </Text>
              {renderBoardsRow()}
            </View>
          ) : null}
        </View>
      ) : (
        <>
          {dailyRecNav ? (
            <View style={styles.daily}>
              <DailyRecommendCard
                title={t('discovery_daily_title')}
                subtitle={t('discovery_daily_subtitle')}
                onPress={handleOpenDailyRec}
              />
            </View>
          ) : null}

          {boards.length ? (
            <View style={styles.sectionGap}>
              <Text
                style={styles.sectionTitle}
                size={17}
                color={theme['c-font']}
              >
                {t('nav_top')}
              </Text>
              {renderBoardsRow()}
            </View>
          ) : null}
        </>
      )}

      <View style={styles.sectionGap}>
        <SectionHeader title={t('discovery_playlists_title')} />
      </View>
    </>
  )

  const listFooterComponent = (
    <>
      {loading ? (
        <Text style={styles.status} size={designTypography.caption} color={theme['c-font-label']}>
          {t('list_loading')}
        </Text>
      ) : null}
      {loadingMore ? (
        <Text style={styles.status} size={designTypography.caption} color={theme['c-font-label']}>
          {t('list_loading')}
        </Text>
      ) : null}
      {!loading && !loadingMore && !hasMore && playlists.length ? (
        <Text style={styles.status} size={designTypography.caption} color={theme['c-font-label']}>
          没有更多了
        </Text>
      ) : null}
      {!loading && !playlists.length ? (
        <Text style={styles.status} size={designTypography.caption} color={theme['c-font-label']}>
          {t('list_empty')}
        </Text>
      ) : null}
    </>
  )

  return (
    <View style={styles.container}>
      <FlatList
        // numColumns 变更（旋转 / 改列数设置）时必须重挂载 FlatList，RN 不支持运行中变更
        key={`cols-${gridLayout.num}`}
        style={selectedPlaylist ? { opacity: 0 } : null}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset }]}
        data={playlists}
        numColumns={gridLayout.num}
        // 网格行：左右 24pt 与页头对齐，列距 gridLayout.gap，行距 16
        columnWrapperStyle={{ paddingHorizontal: designSpacing.lg, gap: gridLayout.gap, marginBottom: designSpacing.md }}
        renderItem={renderPlaylistCard}
        keyExtractor={playlistCardKeyExtractor}
        ListHeaderComponent={listHeaderComponent}
        ListFooterComponent={listFooterComponent}
        onScrollBeginDrag={Keyboard.dismiss}
        showsVerticalScrollIndicator={false}
        pointerEvents={selectedPlaylist ? 'none' : 'auto'}
        delaysContentTouches={false}
        // 关掉系统给列表自动叠加的安全区插图：
        //   - contentInsetAdjustmentBehavior='never' 覆盖 react-native-navigation 的
        //     全局 swizzle（RNNSwizzles.m 把每个 RCTScrollView 强制成 scrollableAxes：
        //     内容可纵向滚动时才自动补 safeAreaInsets.top）。否则本页可滚性一变，那份插图
        //     就时有时无 —— 标题会突然贴到状态栏/灵动岛（本页历史上就是这么被顶上去的）；
        //   - automaticallyAdjustContentInsets 关掉 RN 自己那条同样会改 contentOffset 的插图路径。
        // 于是本页位置只由 JS 样式决定：大标题自己补 safeAreaTop（见 headerStyle），数值与
        // 底部 tab「歌单」页（列表自动插图 + HeaderBar 公式）完全一致，且不随能否滚动变化。
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        // 内容放得下时不滚动也不回弹；内容超出时正常上下滚
        alwaysBounceVertical={false}
        // 滚动到底自动加载下一页（推荐歌单分页）
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
      />
      {selectedPlaylist ? (
        <View style={StyleSheet.absoluteFill}>
          <SonglistDetail info={selectedPlaylist} onBack={handleCloseDetail} initialScrollToInfo={null} />
        </View>
      ) : null}
    </View>
  )
})
