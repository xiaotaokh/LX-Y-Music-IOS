import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import { useNavActiveId, useSafeAreaBottom, useHomeCovered, useAppActive } from '@/store/common/hook'
import { setNavActiveId } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import { createStyle, isIOS26_2OrAbove } from '@/utils/tools'
import { scaleSizeW } from '@/utils/pixelRatio'
import { useTabBarCollapsed, useMiniPlayerHeight } from '@/utils/tabBarCollapse'
import { setTabBarExpanded } from '@/utils/nativeModules/utils'
import { designRadius, designSpacing, bottomFloatGap } from '@/theme/DesignTokens'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import LiquidGlass from '@/components/common/LiquidGlass'
import LiquidLens from '@/components/common/LiquidLens'

// Tab 栏非选中项文字/图标色（按主题模式分派，替换 c-450）：
//   - c-450 在玻璃底衬上对比度只有 1.45~2.44:1（AA 4.5:1），且可用背景亮度区间
//     测度仅 2.5%，加厚材质也救不了 → 必须换色；
//   - 两个值均经 scripts/sim-glass-contrast.js 断言5/7 在「全部内置主题 × 背景 ×
//     glassOpacity 全域」验证达标（浅色最坏 5.9:1 / 深色最坏 4.7:1）；
//   - 不动全局 c-450（它服务全 App 次级文字，非玻璃背景上对比度尚可）——只改玻璃场景。
// ⚠️ 与脚本常量 TAB_INACTIVE_LIGHT_V(94) / TAB_INACTIVE_DARK_V(248) 人工同步。
const TAB_INACTIVE_LIGHT = 'rgb(94,94,94)'
const TAB_INACTIVE_DARK = 'rgb(248,248,248)'

const styles = createStyle({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: designSpacing.lg,
  },
  // 外层：承接投影（内层 overflow:'hidden' 会把阴影裁掉，投影必须挂在外层）
  barOuter: {
    borderRadius: designRadius.glass,
  },
  // 仅磨砂形态启用（液态玻璃自带边缘光，设计定案不加投影）
  // 2026-12 调整：白底页面上原 0.1/半径18 的散投影几乎不可见，收窄半径 + 提高到 0.18
  // 让投影更聚拢、边缘更清晰；同时配合下面的 edgeLine 描边一起区分悬浮条边界。
  shadowOn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
  },
  // 边界描边：白底 + 白色衬底时，悬浮条与页面背景同为纯白，靠亮度完全无法区分。
  // 加一道极浅的中性描边把轮廓「勾」出来。挂在 barOuter / pillWrapper（不裁剪的外层），
  // 不能被 bar / pillClip 的 overflow:'hidden' 裁掉。
  // 液态玻璃形态也加：玻璃自带边缘光但白底上仍偏弱，描边作为兜底。
  edgeLine: {
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(15, 23, 42, 0.10)',
  },
  edgeLineDark: {
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  // 磨砂衬底：铺满内层，圆角由内层 overflow 裁切
  flatBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bar: {
    // 与迷你播放条胶囊(~54)接近的纤细高度；透镜条带高度按 BAR_HEIGHT 推导
    height: 56,
    flexDirection: 'row',
    // 圆角与透镜一致（designRadius.glass 注释），玻璃衬底同值
    borderRadius: designRadius.glass,
    // 液态形态保持无外圈投影（用户反馈胶囊下方有「底子」）：立体感由玻璃
    // 自身边缘光 + 原生 0.5pt 内缘线提供；磨砂形态的投影挂在外层 barOuter
    overflow: 'hidden',
  },
  // 收起圆钮的裁剪容器：圆角裁切 + 供外层阴影不被裁掉
  pillClip: {
    width: '100%',
    height: '100%',
    borderRadius: designRadius.pill,
    overflow: 'hidden',
  },
  item: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 选中项背景块：绝对定位铺满 tab 项，四边各内缩 6pt 形成胶囊，
  // 不参与布局，图标与文字的居中不受影响。
  // 颜色由组件内按主题叠加（c-primary-background，主题主色淡底）。
  activePill: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 6,
    right: 6,
    borderRadius: designRadius.pill,
  },
  // 深浅色模式均无描边（纯玻璃质感，玻璃材质自带边缘光；覆层为中性色不随主题色）
  pillWrapper: {
    position: 'absolute',
    left: designSpacing.lg,
    // 宽=高，运行时对齐迷你播放器高度（见 pillSize）
    // 外层必须带圆角：阴影/描边挂在这层，缺圆角会露出方形阴影（两个栏合并时最明显）
    borderRadius: designRadius.pill,
  },
  pillInner: {
    width: '100%',
    height: '100%',
    borderRadius: designRadius.pill,
    overflow: 'hidden',
  },
  pillIcon: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 2,
    fontWeight: '600',
  },
  iconWrap: {
    height: 24,
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

const TAB_IDS = [
  { id: 'nav_discovery', icon: 'home' },
  { id: 'nav_songlist', icon: 'album' },
  { id: 'nav_search', icon: 'search-2' },
  { id: 'nav_love', icon: 'love' },
  { id: 'nav_setting', icon: 'setting' },
] as const

const TAB_LABEL_KEYS: Record<(typeof TAB_IDS)[number]['id'], string> = {
  nav_discovery: 'nav_discovery',
  nav_songlist: 'discovery_tab_discover',
  nav_search: 'nav_search',
  nav_love: 'discovery_tab_playlists',
  nav_setting: 'nav_setting',
}

export default memo(() => {
  const theme = useTheme()
  const t = useI18n()
  const activeId = useNavActiveId()
  const safeAreaBottom = useSafeAreaBottom()

  // 深浅色模式均无描边（纯玻璃质感，玻璃材质自带边缘光）

  // 纯玻璃（2026-09-28 定案：玻璃不跟随主题色）：磨砂覆层走原生中性色（浅色白 /
  // 深色黑），浓度由 theme.glassOpacity 用户设置驱动，实时响应滑杆调节；
  // 液态形态走 kit 预设动态色（不传 tint）
  const glassOpacity = useSettingValue('theme.glassOpacity') / 100
  // 非选中项文字/图标色：c-450 在玻璃底衬上对比度只有 1.45~2.44:1（AA 需 4.5:1，
  // 且该色「可用背景亮度区间测度」仅 2.5%，材质救不了），按主题模式分派为经
  // scripts/sim-glass-contrast.js 断言5/7 验证的中性灰。⚠️ 与脚本常量
  // TAB_INACTIVE_LIGHT_V / TAB_INACTIVE_DARK_V 人工同步（脚本有反向指路注释）。
  const tabInactiveColor = theme.isDark ? TAB_INACTIVE_DARK : TAB_INACTIVE_LIGHT
  // 液态玻璃开关：仅 iOS 14~26.1 生效（开 → vendored Metal 液态玻璃；关 → 系统磨砂）。
  // **26.2+ 强制磨砂**（2026-09-30 定案）：UIGlassEffect(.regular) 在白底/图底页面
  // 切换瞬间闪烁，开关已从设置页隐藏，残留的开关值在此屏蔽——同时控制玻璃形态与
  // 液态透镜（LiquidLens）的渲染。最终兜底在 LiquidGlass 组件内部。
  const liquidGlassOn = useSettingValue('theme.liquidGlass') && !isIOS26_2OrAbove
  // 省电门：Home 被压栈页（播放详情等）完全覆盖、或 App 退到后台/锁屏时，暂停玻璃的
  // Metal 渲染循环（不可见期间零逐帧 draw；回到前台即恢复，原生重捕获背景无残帧）。
  // 后台门不能省：边听歌边锁屏时 App 仍常驻运行，MTKView 的连续渲染循环不会随锁屏
  // 自动停，是实打实的后台耗电。
  const homeCovered = useHomeCovered()
  const appActive = useAppActive()
  const glassPaused = homeCovered || !appActive

  // 收起形态（iOS 26 风格）：歌曲列表滚动离开顶部 → 整条 tab 栏收成左下角
  // 圆形玻璃按钮（宫格图标）；点击按钮弹出，保持展开直到下一次滚动离开顶部。
  const collapsed = useTabBarCollapsed()
  // 圆钮尺寸对齐收起态迷你播放器高度（宽=高保持圆形）；未测量时 56 兜底
  const miniPlayerHeight = useMiniPlayerHeight()
  const pillSize = miniPlayerHeight > 0 ? miniPlayerHeight : scaleSizeW(56)
  const collapseAnim = useRef(new Animated.Value(collapsed ? 1 : 0)).current
  useEffect(() => {
    Animated.timing(collapseAnim, {
      toValue: collapsed ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start()
  }, [collapsed, collapseAnim])

  const handlePillPress = useCallback(() => {
    setTabBarExpanded()
  }, [])

  // 液态透镜（上游 LiquidLensView 的 tab 切换动画，仅液态玻璃开启时渲染）：
  // 点击切 tab → 药丸淡入 + 抬起 morph + 弹簧滑到目标项（加速度挤压/拉伸由
  // 透镜内部 displayLink 跟踪产生，全部原生驱动，JS 只更新目标 x）。关闭液态
  // 玻璃 / 收起态不渲染（tab 切换回到直接变色）。透镜条带铺满 tab 栏，静止态
  // 半透明白色药丸常显在选中 tab 上（上游 resting 状态）。长按/横滑拖拽切页
  // 已整体移除（上游 LiquidGlassKit 无此手势层，2026-09-29 定案）。
  const [barWidth, setBarWidth] = useState(0)
  const lensStyle = useMemo(() => StyleSheet.absoluteFill, [])
  const handleLensBarLayout = useCallback((e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width)
  }, [])
  const activeIndex = Math.max(TAB_IDS.findIndex((tab) => tab.id === activeId), 0)
  // 药丸目标中心 = 目标 tab 的中点；首次设置直接落位（不显形），之后原生弹簧滑动
  const lensX = barWidth > 0 ? ((activeIndex + 0.5) * barWidth) / TAB_IDS.length : 0
  // 药丸压扁（2026-09-29 定案）：宽度恒 = 一个 tab 区间的宽度 → 无论停在哪个 tab
  // 形状都一样；最左/最右 tab 时药丸左右边缘恰与胶囊（栏体玻璃）左右边缘重叠，
  // 上下边缘随条带铺满栏体高度而重叠（透镜与胶囊融合成一块玻璃）。圆角由原生取
  // min(宽,高)/2 = 28 = 栏体圆角，端头观感不变。
  const lensPillWidth = barWidth / TAB_IDS.length

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: safeAreaBottom + bottomFloatGap },
      ]}
      pointerEvents="box-none"
    >
      {/* 收起态圆形玻璃按钮（宫格图标）：点击弹出完整 tab 栏；尺寸对齐迷你播放器高度。
          玻璃必须直接挂在动画容器下（与展开态 tab 栏同构），不能包进 Pressable——
          玻璃被 Pressable 包裹时收起圆钮显不出玻璃质感 */}
      <Animated.View
        style={[
          styles.pillWrapper,
          {
            bottom: safeAreaBottom + bottomFloatGap,
            width: pillSize,
            height: pillSize,
            opacity: collapseAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
            transform: [{ scale: collapseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
          },
          liquidGlassOn ? null : styles.shadowOn,
          styles.edgeLine,
          theme.isDark ? styles.edgeLineDark : null,
        ]}
        pointerEvents={collapsed ? 'auto' : 'none'}
      >
        <View style={styles.pillClip}>
          {/* 磨砂形态（液态玻璃关闭）的亮白衬底：去掉系统磨砂在白色页面上的灰雾感 */}
          {liquidGlassOn ? null : (
            <View
              style={[styles.flatBackdrop, { borderRadius: designRadius.pill, backgroundColor: theme.isDark ? `rgba(30,30,32,${glassOpacity})` : `rgba(255,255,255,${glassOpacity * 0.75})` }]}
              pointerEvents="none"
            />
          )}
          <LiquidGlass glassOpacity={glassOpacity} dark={theme.isDark} liquid={liquidGlassOn} paused={glassPaused} style={{ borderRadius: designRadius.pill, opacity: liquidGlassOn ? 1 : glassOpacity }} />
          <Pressable style={styles.pillInner} onPress={handlePillPress}>
            <View style={styles.pillIcon} pointerEvents="none">
              <Icon name="menu" size={20} color={theme['c-primary']} />
            </View>
          </Pressable>
        </View>
      </Animated.View>
      {/* 完整 tab 栏：列表在顶部或手动展开时显示，收起时下滑淡出且不再响应触摸 */}
      <Animated.View
        onLayout={handleLensBarLayout}
        style={[
          styles.barOuter,
          {
            opacity: collapseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [{ translateY: collapseAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 28] }) }],
          },
          liquidGlassOn ? null : styles.shadowOn,
          styles.edgeLine,
          theme.isDark ? styles.edgeLineDark : null,
        ]}
        pointerEvents={collapsed ? 'none' : 'auto'}
      >
        {/* 外圈投影需要无裁剪的外层，圆角裁切与横排布局留给内层 styles.bar */}
        <View style={styles.bar}>
          {/* 磨砂形态（液态玻璃关闭）的亮白衬底：去掉系统磨砂在白色页面上的灰雾感 */}
          {liquidGlassOn ? null : (
            <View
              style={[styles.flatBackdrop, { borderRadius: designRadius.glass, backgroundColor: theme.isDark ? `rgba(30,30,32,${glassOpacity})` : `rgba(255,255,255,${glassOpacity * 0.75})` }]}
              pointerEvents="none"
            />
          )}
          {/* 玻璃衬底带与容器一致的圆角：按压下陷内缩时仍呈圆角，不露直角边。
              圆角 28 = 透镜圆角（56 药丸的胶囊半高，见 LiquidLensView），2026-09-29
              起玻璃端头曲线统一 circular，观感与透镜一致 */}
          <LiquidGlass glassOpacity={glassOpacity} dark={theme.isDark} liquid={liquidGlassOn} paused={glassPaused} style={{ borderRadius: designRadius.glass, opacity: liquidGlassOn ? 1 : glassOpacity }} />
        {/* 液态透镜药丸（tab 切换动画）：玻璃之上、tab 内容之下；快速点击走
            Pressable 切页，透镜动画由原生弹簧驱动 */}
        {liquidGlassOn && !collapsed && barWidth > 0 && (
          <LiquidLens
            style={lensStyle}
            x={lensX}
            pillWidth={lensPillWidth}
          />
        )}
        {TAB_IDS.map((tab) => {
          const isActive = activeId === tab.id
          return (
            <Pressable
              key={tab.id}
              style={styles.item}
              onPress={() => { setNavActiveId(tab.id) }}
            >
              {/* 选中背景块：图标 + 文字整体套一个圆角胶囊底。
                  此前选中态只有图标/文字变主色，没有背景，反馈很弱 ——
                  用户反馈「选中后只是图标和文字变色了」。
                  与液态透镜（LiquidLens）的关系：透镜在更下层（先渲染），
                  本块盖在其上；透镜药丸是半透明白、本块是主题主色淡底，
                  两者叠加仍能看出透镜滑动，不会互相打架。
                  左右各留 6pt、上下留 6pt，避免贴到栏体圆角边缘；
                  高度用 flex 撑满减去外边距，随 tab 栏高度自适应。 */}
              {isActive && (
                <View
                  style={[
                    styles.activePill,
                    { backgroundColor: theme['c-primary-background'] },
                  ]}
                  pointerEvents="none"
                />
              )}
              <View style={styles.iconWrap}>
                {/* 所有 tab 的图标统一放进同尺寸容器：love 是手绘描边心形，字形只占 1em 的
                    66%×63%，体量天生比别的字体图标小一成多，故放大到 30pt（相邻 21pt）
                    视觉高度才齐平；它仍居中在 24pt 容器里，不会撑高布局把文字顶下去。
                    ⚠️ 这个字号与 SvgIcon.HEART_STROKE_WIDTH 绑定（线宽 = 屏幕线宽*1024/字号），
                    改字号必须回去重算线宽，详见该常量注释与 scripts/sim-tabbar-icon-stroke.js */}
                <Icon
                  name={tab.icon}
                  size={tab.icon === 'love' ? 30 : 21}
                  color={isActive ? theme['c-primary'] : tabInactiveColor}
                />
              </View>
              <Text
                style={styles.label}
                size={12}
                color={isActive ? theme['c-primary'] : tabInactiveColor}
                numberOfLines={1}
              >
                {t(TAB_LABEL_KEYS[tab.id])}
              </Text>
            </Pressable>
          )
        })}
        </View>
      </Animated.View>
    </View>
  )
})
