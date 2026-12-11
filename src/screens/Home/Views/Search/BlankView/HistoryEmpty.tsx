import { useEffect, useRef } from 'react'
import { Animated, Easing, View } from 'react-native'
import Text from '@/components/common/Text'
import { Icon } from '@/components/common/Icon'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import { useAppActive } from '@/store/common/hook'
import { createStyle } from '@/utils/tools'
import { designRadius, designSpacing } from '@/theme/DesignTokens'

// 历史搜索空态：中心「唱片」徽标上下缓慢浮动，外圈两圈呼吸波纹错峰扩散，
// 周围三颗音符小点依次跳起。
// 所有动画只改 transform / opacity 并走原生驱动（useNativeDriver），不占 JS 线程；
// App 切后台 / 锁屏时（useAppActive 为 false）全部停住，回到前台自动恢复。
const RING_COUNT = 2
const RING_DURATION = 2400
const RING_STAGGER = RING_DURATION / RING_COUNT
const DOT_COUNT = 3
const DOT_STAGGER = 320

const DOT_POSITIONS = [
  { left: 26, top: 16 },
  { right: 28, top: 34 },
  { right: 44, bottom: 12 },
] as const

export default () => {
  const theme = useTheme()
  const t = useI18n()
  const appActive = useAppActive()

  // 0 → 1 驱动中心徽标上下浮动
  const float = useRef(new Animated.Value(0)).current
  // 每圈波纹独立的 0 → 1 进度（用延迟错开，画面上形成连续扩散）
  const rings = useRef(
    Array.from({ length: RING_COUNT }, () => new Animated.Value(0)),
  ).current
  // 三颗小点各自的跳动相位
  const dots = useRef(
    Array.from({ length: DOT_COUNT }, () => new Animated.Value(0)),
  ).current
  // 空态出现时的入场动画（淡入 + 轻微上移）
  const enter = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const animation = Animated.timing(enter, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    })
    animation.start()
    return () => {
      animation.stop()
    }
  }, [enter])

  useEffect(() => {
    if (!appActive) {
      float.stopAnimation()
      rings.forEach((ring) => { ring.stopAnimation() })
      dots.forEach((dot) => { dot.stopAnimation() })
      return
    }

    const animations: Animated.CompositeAnimation[] = []

    float.setValue(0)
    animations.push(
      Animated.loop(
        Animated.sequence([
          Animated.timing(float, {
            toValue: 1,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(float, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ),
    )

    rings.forEach((ring, index) => {
      ring.setValue(0)
      animations.push(
        Animated.loop(
          Animated.sequence([
            // 首圈立即可见，后续圈先等一个间隔再起，避免两圈同时出现
            Animated.delay(index * RING_STAGGER),
            Animated.timing(ring, {
              toValue: 1,
              duration: RING_DURATION,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(ring, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
            // 补回剩余等待，保证每圈周期一致
            Animated.delay(RING_DURATION - index * RING_STAGGER),
          ]),
        ),
      )
    })

    dots.forEach((dot, index) => {
      dot.setValue(0)
      animations.push(
        Animated.loop(
          Animated.sequence([
            Animated.delay(index * DOT_STAGGER),
            Animated.timing(dot, {
              toValue: 1,
              duration: 900,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.timing(dot, {
              toValue: 0,
              duration: 900,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
            Animated.delay((DOT_COUNT - 1 - index) * DOT_STAGGER),
          ]),
        ),
      )
    })

    animations.forEach((item) => { item.start() })
    return () => {
      animations.forEach((item) => { item.stop() })
    }
  }, [appActive, dots, float, rings])

  const floatY = float.interpolate({
    inputRange: [0, 1],
    outputRange: [3, -5],
  })
  const enterTranslateY = enter.interpolate({
    inputRange: [0, 1],
    outputRange: [8, 0],
  })

  return (
    <Animated.View
      style={[
        styles.wrap,
        { opacity: enter, transform: [{ translateY: enterTranslateY }] },
      ]}
    >
      <View style={styles.stage}>
        {rings.map((ring, index) => (
          <Animated.View
            key={`ring_${index}`}
            style={[
              styles.ring,
              {
                borderColor: theme['c-primary'],
                opacity: ring.interpolate({
                  inputRange: [0, 0.15, 1],
                  outputRange: [0, 0.42, 0],
                }),
                transform: [{
                  scale: ring.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.7, 1.6],
                  }),
                }],
              },
            ]}
          />
        ))}
        <Animated.View
          style={[
            styles.badge,
            {
              backgroundColor: theme['c-primary-light-900-alpha-200'],
              shadowColor: theme['c-primary'],
              transform: [{ translateY: floatY }],
            },
          ]}
        >
          <Icon name="music_time" size={30} color={theme['c-primary']} />
        </Animated.View>
        {dots.map((dot, index) => (
          <Animated.View
            key={`dot_${index}`}
            style={[
              styles.dot,
              DOT_POSITIONS[index],
              {
                backgroundColor: theme['c-primary'],
                opacity: dot.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.3, 1, 0.3],
                }),
                transform: [{
                  translateY: dot.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -7],
                  }),
                }],
              },
            ]}
          />
        ))}
      </View>
      <Text size={14} color={theme['c-650']} style={styles.title}>
        {t('search_history_empty_title')}
      </Text>
      <Text size={12} color={theme['c-font-label']} style={styles.desc}>
        {t('search_history_empty_desc')}
      </Text>
    </Animated.View>
  )
}

const styles = createStyle({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: designSpacing.sm,
    paddingBottom: designSpacing.md,
  },
  stage: {
    width: 150,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 扩散波纹：以中心徽标为圆心向外放大并淡出
  ring: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
  },
  // 中心徽标（圆角方块），带一点主题色柔光
  badge: {
    width: 58,
    height: 58,
    borderRadius: designRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  // 周围跳动的小点：位置固定，靠 translateY 上下起伏
  dot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  title: {
    marginTop: designSpacing.xs,
    fontWeight: '600',
  },
  desc: {
    marginTop: 4,
  },
})
