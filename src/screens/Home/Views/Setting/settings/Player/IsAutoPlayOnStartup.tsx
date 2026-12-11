import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 说明（2026-10-03 改造）：原「返回软件时自动播放」在代码里从未接线（只有设置项、
// 没有消费方），现按需求改成「启动软件自动播放」——启动 App 后，只要求链路里
// 恢复出一首处于暂停状态的歌，就自动开始播放（实现见 core/init/player/playInfo.ts）。
// 存储键同步改名 player.autoPlayOnReturn → player.startupAutoPlay（老键在
// config/setting.ts 做一次性迁移）。
//
// ⚠️ scripts/sim-startup-autoplay.js 按字面匹配下列写法，改样式时不得改写：
//   useSettingValue('player.startupAutoPlay')
//   updateSetting({ 'player.startupAutoPlay': startupAutoPlay })
//   t('setting_player_auto_play_on_startup') / t('setting_player_auto_play_on_startup_tip')
// 同时播放设置页里必须原样渲染 <IsAutoPlayOnStartup />（无 props），见 Player/index.tsx。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const startupAutoPlay = useSettingValue('player.startupAutoPlay')
  const setStartupAutoPlay = (startupAutoPlay: boolean) => {
    updateSetting({ 'player.startupAutoPlay': startupAutoPlay })
  }

  return (
    <SwitchRow
      label={t('setting_player_auto_play_on_startup')}
      helpDesc={t('setting_player_auto_play_on_startup_tip')}
      value={startupAutoPlay}
      onChange={setStartupAutoPlay}
      isLast={isLast}
    />
  )
})
