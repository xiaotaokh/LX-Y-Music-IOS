import { memo } from 'react'

import Slider, { type SliderProps } from '@react-native-community/slider'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'

export type { SliderProps }

// 滑杆本体。
//
// 2026-12 改版（对齐设计稿）：去掉此前套在 Slider 上的圆角描边「框」
// （borderRadius + borderWidth + 半透明底）。设计稿里滑杆是一根通透的细轨道
// 加一个圆点，套框会让它看起来像另一个独立控件，与左侧卡片语言打架。
// 现在只保留尺寸/布局相关的样式，颜色全部交给原生 UISlider 的 tint 参数。
export default memo(
  ({
    value,
    minimumValue,
    maximumValue,
    onSlidingStart,
    onSlidingComplete,
    onValueChange,
    step,
  }: SliderProps) => {
    const theme = useTheme()

    return (
      <Slider
        value={value}
        style={styles.slider}
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        minimumTrackTintColor={theme['c-button-background-active']}
        maximumTrackTintColor={theme['c-button-background']}
        thumbTintColor={theme['c-primary-light-100']}
        onSlidingStart={onSlidingStart}
        onSlidingComplete={onSlidingComplete}
        onValueChange={onValueChange}
        step={step}
      />
    )
  },
)

const styles = createStyle({
  slider: {
    // 独占一整行：父容器（SliderRow.sliderWrap）铺满卡片内容区宽度，
    // 这里撑满父宽即可，左右端自然与卡片内容区对齐。
    //
    // ⚠️ 必须允许收缩（flexShrink: 1），且不要再加 maxWidth ——
    // 历史情况：maxWidth:320 + flexShrink:0 时滑块拒绝收窄，整行按
    // 42 + 320 撑开，在 390pt 屏上右端顶出内容区（详见
    // scripts/sim-setting-slider-width.js 的建模与截图反推）。
    width: '100%',
    flexGrow: 1,
    flexShrink: 1,
    height: 36,
  },
})
