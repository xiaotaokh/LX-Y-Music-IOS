import { memo } from 'react'
import { useI18n } from '@/lang'
import KeySwitchRow from './components/KeySwitchRow'

// 「启动后打开播放详情页」：读取 player.startupPushPlayDetailScreen，
// 消费方见 screens/Home/index.tsx（Home 挂载时若为 true 就 push 播放详情页）。
//
// 此前本组件的 JSX 从未被 Basic/index.tsx 引用（成了孤儿文件），导致这个功能
// 只能靠默认值 false 一直关着、界面上无法开启。现按基本设置的卡片行接入。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()

  return (
    <KeySwitchRow
      settingKey="player.startupPushPlayDetailScreen"
      label={t('setting_basic_startup_push_play_detail_screen')}
      isLast={isLast}
    />
  )
})
