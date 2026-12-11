import { memo } from 'react'

import Part from './Part'
// import MaxCache from './MaxCache'

// 备份与恢复页：卡片分组由 Part 自己提供（与基本/主题/平台/数据同步页同一套
// SettingsCard 视觉语言），这里不再套旧的 Section 容器。
export default memo(() => {
  return (
    <>
      <Part />
      {/* <MaxCache /> */}
    </>
  )
})
