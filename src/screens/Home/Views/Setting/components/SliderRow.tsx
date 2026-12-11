// screens/Home/Views/Setting/components/SliderRow.tsx
//
// 设置页「数值 + 滑块」行。
//
// 历史缺陷一（宽度抖动）：左侧数值 Text 的宽度会随数值位数变化，而 Slider 是
// flexGrow:1 —— 数值一变宽，Slider 的可用宽度被压缩，圆角容器跟着缩窄/左移。
// 用户拖动时数值持续跳动，看到的就是「容器跟着动」。修法：数值宽度固定 34pt 并
// 右对齐 + tabular 等宽数字（0~100 的整数最大是 "100"，34pt 足够）。
//
// 历史缺陷二（右侧溢出）：Slider 曾被 maxWidth:320 + flexShrink:0 钳住，
// 「数值区 42 + 滑块 320」在窄屏上撑破内容区。修法：Slider 只留 flexGrow/Shrink，
// 不给 maxWidth。
//
// 2026-12 改版（对齐设计稿）：本行改为「两行」结构 ——
//   第 1 行：标题（左，占满）+ 数值（右，固定 34pt 右对齐）
//   第 2 行：滑块独占整行通栏
// 之前是「数值在左 + 滑块在右」的同一行横排，数值把滑块挤到右侧、滑块右端
// 与卡片右边缘之间还差一截，视觉上很别扭。改成两行后滑块左端 = 卡片内容区
// 左边界、右端 = 右边界，天然对齐；数值挪到标题行右侧后，位数变化也再不会
// 影响滑块宽度（两行互不牵连），34pt 固定宽仅用于防止数值区自身跳动。
// ⚠️ 数值区宽度 34 是 scripts/sim-setting-slider-width.js 的建模常量，不要改。

import { memo, useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
import { useSettingValue } from '@/store/setting/hook'
import { createStyle } from '@/utils/tools'
import { updateSetting } from '@/core/common'
import { designSpacing, designTypography } from '@/theme/DesignTokens'
import Slider, { type SliderProps } from './Slider'

interface SliderRowProps {
  /** 该行对应的设置项 key（值必须是 number） */
  settingKey: 'theme.blur' | 'theme.glassOpacity' | 'theme.picOpacity' | 'theme.cardOpacity' | 'theme.tabBarDistance'
  title: string
  value: number
  /**
   * 行下方的说明小字：讲清「这个值到底改变了什么」。
   * 适用于作用域不直观、或与所在页面对不上的设置项 —— 例如「容器背景不透明度」
   * 效果只出现在音源页/播放页，若只写标题，用户在主题页拖动会以为「调了没用」。
   */
  desc?: string
  minimumValue?: number
  maximumValue?: number
  step?: number
  /**
   * 值写入设置后的回调。用于「改完还需要主动重算」的设置项：
   * 例如底边透明度走主题色令牌，必须重新生成主题色板并广播才会全局生效。
   */
  onChanged?: () => void
  /**
   * 界面按「透明度」呈现：显示值 = maximumValue - 存储值，写回时再反算。
   *
   * 为什么需要它：这几项在存储里存的是**浓度**（值越大越不透明），而界面上
   * 用户想调的是**透明度**（值越大越透明），两者方向相反。
   * 例：背景图遮罩存的是 76，用户看到「76」会以为图很清晰，实际只剩 24% 可见。
   * 加上本开关后，界面显示 24，并注明是「透明度」——拖到 100 = 全透明（图看不见），
   * 拖到 0 = 完全不透明（图最清楚），与用户直觉一致。
   *
   * ⚠️ 只反转「界面 ↔ 存储」的映射，存储值与所有消费端保持原样：
   * defaultSetting 里的默认值、PageContent / themes / ModernTabBar 等读取方
   * 全部不动，因此老用户升级后外观不会突变，也无需数据迁移。
   */
  invertValue?: boolean
  /** 是否为卡片内最后一行，最后一行不画分隔线 */
  isLast?: boolean
}

export default memo(({
  settingKey,
  title,
  value,
  desc,
  minimumValue = 0,
  maximumValue = 100,
  step = 1,
  onChanged,
  invertValue = false,
  isLast = false,
}: SliderRowProps) => {
  const theme = useTheme()
  const settingValue = useSettingValue(settingKey)
  // 拖动过程中的临时值 + 是否正在拖动。
  // 二者分开存：isSliding 只用于决定「数值跟本地临时值还是跟存储值」，
  // 避免每次 onValueChange 都触发设置写入。
  const [sliderValue, setSliderValue] = useState(settingValue)
  const [isSliding, setSliding] = useState(false)

  // 存储值 → 界面值（反显）与界面值 → 存储值（写回）的唯一转换点。
  // invertValue 打开时按 maximumValue 镜像；关掉时是恒等映射，行为与以前完全一致。
  const toDisplay = useCallback(
    (stored: number) => (invertValue ? maximumValue + minimumValue - stored : stored),
    [invertValue, maximumValue, minimumValue],
  )

  const handleSlidingStart = useCallback<NonNullable<SliderProps['onSlidingStart']>>(() => {
    setSliding(true)
  }, [])

  // ⚠️ onValueChange 给出的 next 已经是**界面值**（因为 Slider 的 value 传的是 displayValue），
  // 所以这里原样存下即可，绝不能再过一次 toDisplay —— 否则拖动过程中会被取反两次，
  // 表现为「滑动时右侧数字是反的（100-x），松手后才跳回正确值」。
  const handleValueChange = useCallback<NonNullable<SliderProps['onValueChange']>>((next) => {
    setSliderValue(next)
  }, [])

  const handleSlidingComplete = useCallback<NonNullable<SliderProps['onSlidingComplete']>>(
    (next) => {
      setSliding(false)
      // next 是界面值；写回前反算成存储值（界面值 → 存储值只需一次转换）。
      // 未开启反显时 toDisplay 是恒等映射，行为与改动前完全一致。
      const stored = toDisplay(next)
      if (settingValue === stored) return
      // updateSetting 的 key 是联合类型，这里按传入的具体 key 收窄
      updateSetting({ [settingKey]: stored } as Partial<LX.AppSetting>)
      onChanged?.()
    },
    [settingValue, settingKey, onChanged, toDisplay],
  )

  // 滑杆与数值的取值分两种状态，两者都已经是【界面值】，不再做任何转换：
  //   拖动中：用本地临时值（onValueChange 直接给的就是界面值）
  //   静止时：把存储值换算成界面值显示
  // 静止态用调用方传入的 value（与 settingValue 同源），settingValue 专用于
  // 「值是否真的变了」的判断，避免重复写设置。
  const displayValue = isSliding ? sliderValue : toDisplay(value)

  return (
    <View
      style={[styles.row, !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null]}
    >
      {/* 第 1 行：标题左、数值右。数值固定 34pt 右对齐，位数变化不推动标题。 */}
      <View style={styles.head}>
        <Text size={15} style={styles.title} color={theme['c-font']} numberOfLines={1}>
          {title}
        </Text>
        <Text size={15} style={styles.value} color={theme['c-primary-font']}>
          {displayValue}
        </Text>
      </View>
      {/* 第 2 行：滑块独占整行，左右端与卡片内容区齐平 */}
      <View style={styles.sliderWrap}>
        <Slider
          minimumValue={minimumValue}
          maximumValue={maximumValue}
          onSlidingComplete={handleSlidingComplete}
          onValueChange={handleValueChange}
          onSlidingStart={handleSlidingStart}
          step={step}
          value={displayValue}
        />
      </View>
      {desc ? (
        <Text style={styles.desc} color={theme['c-font-label']} size={designTypography.caption}>
          {desc}
        </Text>
      ) : null}
    </View>
  )
})

const styles = createStyle({
  row: {
    paddingVertical: designSpacing.sm,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    // 占满标题行剩余宽度，把数值顶到最右
    flex: 1,
    flexShrink: 1,
    fontWeight: '400',
  },
  value: {
    // 固定宽度 + 右对齐 + 等宽数字：数值 1 位变 3 位时占位不变，
    // 标题与数值的间距稳定，不会出现数字左右横跳。
    width: 34,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  sliderWrap: {
    // 明确铺满内容区宽度，给 Slider 的 flexShrink 一个确定的收缩基准。
    width: '100%',
    marginTop: designSpacing.xs,
  },
  desc: {
    // 与滑块之间留一点呼吸；用次级文字色，避免抢标题的视觉层级。
    marginTop: designSpacing.xs,
    lineHeight: 16,
  },
})
