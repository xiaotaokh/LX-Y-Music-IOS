import { memo, useMemo } from 'react'

import SettingsCard from './components/SettingsCard'
import CheckRow from './components/CheckRow'
import { useSettingValue } from '@/store/setting/hook'
import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'

type ShareType = LX.AppSetting['common.shareType']

// 分享方式：独立卡片，两个选项各占一行（右侧勾选框，单选）。
export default memo(() => {
  const t = useI18n()
  const shareType = useSettingValue('common.shareType')

  const options = useMemo<Array<{ id: ShareType, label: string }>>(() => [
    { id: 'system', label: t('setting_basic_share_type_system') },
    { id: 'clipboard', label: t('setting_basic_share_type_clipboard') },
  ], [t])

  return (
    <SettingsCard title={t('setting_basic_share_type')}>
      {options.map((option, index) => (
        <CheckRow
          key={option.id}
          label={option.label}
          checked={shareType == option.id}
          onPress={() => { updateSetting({ 'common.shareType': option.id }) }}
          isLast={index === options.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
