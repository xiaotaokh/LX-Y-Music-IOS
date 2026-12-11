import { memo, useMemo } from 'react'

import SettingsCard from './components/SettingsCard'
import CheckRow from './components/CheckRow'
import { useSettingValue } from '@/store/setting/hook'
import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'

type SourceNameType = LX.AppSetting['common.sourceNameType']

// 歌曲来源名称：独立卡片，两个选项各占一行（右侧勾选框，单选）。
export default memo(() => {
  const t = useI18n()
  const sourceNameType = useSettingValue('common.sourceNameType')

  const options = useMemo<Array<{ id: SourceNameType, label: string }>>(() => [
    { id: 'real', label: t('setting_basic_sourcename_real') },
    { id: 'alias', label: t('setting_basic_sourcename_alias') },
  ], [t])

  return (
    <SettingsCard title={t('setting_basic_sourcename')}>
      {options.map((option, index) => (
        <CheckRow
          key={option.id}
          label={option.label}
          checked={sourceNameType == option.id}
          onPress={() => { updateSetting({ 'common.sourceNameType': option.id }) }}
          isLast={index === options.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
