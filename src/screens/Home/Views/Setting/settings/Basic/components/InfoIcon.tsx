import { memo } from 'react'
import Svg, { Circle, Line } from 'react-native-svg'

// ⓘ 信息图标（圆圈 + 圆点 + 竖线）：IcoMoon 字体里只有「圆圈 ?」的帮助字形，
// 按设计稿手绘，与列表设置页提示框同一图形。
const InfoIcon = ({ size, color }: { size: number, color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.6" />
    <Circle cx="12" cy="7.6" r="1.3" fill={color} />
    <Line x1="12" y1="10.6" x2="12" y2="16.4" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </Svg>
)

export default memo(InfoIcon)
