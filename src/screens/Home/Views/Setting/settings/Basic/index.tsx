import { memo } from 'react'

import SettingsCard from './components/SettingsCard'
import IsAllowProgressBarSeek from './IsAllowProgressBarSeek'
import Language from './Language'
import FontSize from './FontSize'
import ShareType from './ShareType'
import SourceName from './SourceName'
import IsShowBackBtn from './IsShowBackBtn'
import IsShowExitBtn from './IsShowExitBtn'
import IsStartupPushPlayDetailScreen from './IsStartupPushPlayDetailScreen'
import BuiltInSource from './BuiltInSource'
import Source from './Source'
import SourceTest from './SourceTest'

export default memo(() => {
  return (
    <>
      {global.lx.isCarMode ? (
        <>
          <IsShowBackBtn />
          <IsShowExitBtn />
        </>
      ) : null}
      {/* 通用卡：开关 + 启动行为 + 语言 */}
      <SettingsCard>
        <IsAllowProgressBarSeek />
        <IsStartupPushPlayDetailScreen />
        <Language isLast />
      </SettingsCard>
      <FontSize />
      <ShareType />
      <SourceName />
      <BuiltInSource />
      <Source />
      <SourceTest />
    </>
  )
})
