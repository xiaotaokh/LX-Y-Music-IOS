import { memo, useCallback, useMemo } from 'react'

import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { useMyList } from '@/store/list/hook'
import { LIST_IDS } from '@/config/constant'
import CheckRow from '../Basic/components/CheckRow'
import SettingsCard from '../Basic/components/SettingsCard'
import SettingTip from './components/SettingTip'

const PLATFORM_ITEM_IDS = [
  'nav_my_playlist',
  'nav_kg_playlist',
  'nav_tx_playlist',
  'nav_followed_artists',
  'nav_subscribed_albums',
] as const

// 「我的页列表显示」分组：与其它设置页统一为 SettingsCard（卡头标题在卡内）
// + Basic/CheckRow（右侧勾选框）的行语言，说明提示框放在卡片顶部。
export default memo(() => {
  const t = useI18n()
  const allList = useMyList()
  const visibility = useSettingValue('list.myListVisibility')

  const listItems = useMemo(() => {
    return allList.map((list) => ({
      id: list.id,
      name: list.id === LIST_IDS.DEFAULT
        ? t('list_name_default')
        : list.id === LIST_IDS.LOVE
          ? t('list_name_love')
          : list.name,
    }))
  }, [allList, t])

  const platformItems = useMemo(() => {
    return PLATFORM_ITEM_IDS.map(id => ({ id, name: t(id) }))
  }, [t])

  const handleChange = useCallback((listId: string, visible: boolean) => {
    updateSetting({
      'list.myListVisibility': {
        ...visibility,
        [listId]: visible,
      },
    })
  }, [visibility])

  const rows = useMemo(() => [...listItems, ...platformItems], [listItems, platformItems])

  return (
    <SettingsCard title={t('setting_list_my_list_visibility')}>
      <SettingTip>{t('setting_list_my_list_visibility_tip')}</SettingTip>
      {rows.map((item, index) => (
        <CheckRow
          key={item.id}
          label={item.name}
          checked={visibility[item.id] ?? true}
          onPress={() => { handleChange(item.id, !(visibility[item.id] ?? true)) }}
          role="checkbox"
          isLast={index === rows.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
