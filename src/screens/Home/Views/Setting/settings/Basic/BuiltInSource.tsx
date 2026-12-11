import { memo, useMemo } from 'react'

import SettingsCard from './components/SettingsCard'
import CheckRow from './components/CheckRow'
import { BUILTIN_USER_API_IDS } from '@/config/builtinUserApis'
import { setApiSource } from '@/core/apiSource'
import { useSettingValue } from '@/store/setting/hook'
import { useUserApiList } from '@/store/userApi'
import { useI18n } from '@/lang'

const formatVersionName = (version: string) => {
  return /^\d/.test(version) ? `v${version}` : version
}

// 内置音源：随 App 分发、永远存在，顺序固定，不可删除/修改/排序。
// 与「自定义源」共用同一个 common.apiSource 设置，因此两处选择天然互斥（只能选中一个）。
export default memo(() => {
  const t = useI18n()
  const apiSource = useSettingValue('common.apiSource')
  const userApiList = useUserApiList()

  const list = useMemo<Array<{ id: string, name: string }>>(() => {
    return BUILTIN_USER_API_IDS.flatMap((id) => {
      const api = userApiList.find(item => item.id === id)
      if (!api) return []
      return [{
        id: api.id,
        name: api.version ? `${api.name} ${formatVersionName(api.version)}` : api.name,
      }]
    })
  }, [userApiList])

  return (
    <SettingsCard title={t('setting_basic_builtin_source')}>
      {list.map((item, index) => (
        <CheckRow
          key={item.id}
          label={item.name}
          checked={apiSource === item.id}
          onPress={() => { setApiSource(item.id) }}
          isLast={index === list.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
