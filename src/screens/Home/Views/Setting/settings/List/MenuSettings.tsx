import { memo } from 'react'

import { useI18n } from '@/lang'
import SettingsCard from '../Basic/components/SettingsCard'
import KeySwitchRow from '../Basic/components/KeySwitchRow'

// 菜单设置：与列表设置页其它分组统一为 SettingsCard + Basic/SwitchRow 的行语言。
//
// 这两项是「歌曲菜单里是否显示某入口」的独立开关（不是一组互斥单选），
// 故用开关行而不是勾选行；switch 行自带 ⓘ 帮助入口，正好承接原来的 helpDesc
// 说明（CheckRow 没有帮助入口，迁过去会把说明丢掉）。
export default memo(() => {
  const t = useI18n()

  return (
    <SettingsCard title="菜单设置">
      <KeySwitchRow
        settingKey="menu.playLater"
        label={t('play_later')}
        helpDesc="在歌曲菜单中显示「稍后播放」"
      />
      <KeySwitchRow
        settingKey="menu.dislike"
        label={t('dislike')}
        helpDesc="在歌曲菜单中显示「不喜欢」"
        isLast
      />
    </SettingsCard>
  )
})
