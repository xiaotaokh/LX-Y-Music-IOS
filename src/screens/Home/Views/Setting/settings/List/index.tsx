import { memo } from 'react'

import { useI18n } from '@/lang'
import SettingsCard from '../Basic/components/SettingsCard'
import AddMusicLocationType from './AddMusicLocationType'
import DiscoveryPlatformOrder from './DiscoveryPlatformOrder'
import IsClickPlayList from './IsClickPlayList'
import IsShowAlbumName from './IsShowAlbumName'
import IsShowInterval from './IsShowInterval'
import IsAutoSaveDailyRec from './IsAutoSaveDailyRec'
import MyListVisibility from './MyListVisibility'

import MenuSettings from './MenuSettings'

// 列表设置页。
//
// 视觉语言与其余设置页（基本 / 主题 / 搜索 / 下载 / 播放 / 数据同步 / 备份 / 其他）对齐：
// 统一用 Basic/components/SettingsCard 的白卡分组，分组标题作为卡头放在卡片内，
// 行组件统一用 Basic/components/SwitchRow 与 CheckRow。
//
// 此前本页自成一套：SettingSection（标题在卡外、17 号加粗）+ SettingSwitchRow /
// SettingCheckRow（左侧 40×40 彩色图标块、标题 16 号加粗），与其他 9 个设置页视觉割裂。
export default memo(() => {
  const t = useI18n()

  return (
    <>
      <SettingsCard title={t('setting_list_group_play_display')}>
        <IsClickPlayList />
        <IsShowAlbumName />
        <IsShowInterval />
        <IsAutoSaveDailyRec isLast />
      </SettingsCard>
      <MyListVisibility />
      <AddMusicLocationType />
      <MenuSettings />
      <DiscoveryPlatformOrder />
    </>
  )
})
