import { memo } from 'react'

import { useSettingValue } from '@/store/setting/hook'
import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'
import CheckRow from '../Basic/components/CheckRow'
import SettingsCard from '../Basic/components/SettingsCard'

const setAddMusicLocationType = (type: LX.AddMusicLocationType) => {
  updateSetting({ 'list.addMusicLocationType': type })
}

// 添加歌曲时的列表位置：二选一的单选项，与其它设置页统一为
// SettingsCard + Basic/CheckRow（role=radio）的卡片语言。
export default memo(() => {
  const t = useI18n()
  const addMusicLocationType = useSettingValue('list.addMusicLocationType')

  const options: Array<{ id: LX.AddMusicLocationType, name: string }> = [
    { id: 'top', name: t('setting_list_add_music_location_type_top') },
    { id: 'bottom', name: t('setting_list_add_music_location_type_bottom') },
  ]

  return (
    <SettingsCard title={t('setting_list_add_music_location_type')}>
      {options.map((option, index) => (
        <CheckRow
          key={option.id}
          label={option.name}
          checked={addMusicLocationType == option.id}
          // 单选语义：点击未选中项才切换，已选中项再点不取消
          onPress={() => { setAddMusicLocationType(option.id) }}
          isLast={index === options.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
