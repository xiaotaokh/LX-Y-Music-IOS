import { memo } from 'react'

import DislikeList from './DislikeList'
import Log from './Log'

// 「其他」设置页。
//
// 视觉语言对齐「基本设置 / 主题设置 / 搜索设置 / 下载设置」：各分组自己用
// SettingsCard（白底 + 轻阴影 + 圆角）承载，页面层不再套 Section 外边距。
//   1. 「不喜欢的歌曲」规则 —— SettingsCard + ControlRow（右侧「编辑规则」按钮）
//   2. 错误日志            —— SettingsCard + SwitchRow（子开关随总开关禁用）+ InputRow 阈值
export default memo(() => {
  return (
    <>
      <DislikeList />
      <Log />
    </>
  )
})
