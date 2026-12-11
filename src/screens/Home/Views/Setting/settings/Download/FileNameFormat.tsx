import { memo } from 'react'

import { useSettingValue } from '@/store/setting/hook'
import { useI18n } from '@/lang'
import { updateSetting } from '@/core/common'
import SettingsCard from '../Basic/components/SettingsCard'
import CheckRow from '../Basic/components/CheckRow'

const setdownloadFileNameFormat = (type: LX.DownloadFileNameFormat) => {
  updateSetting({ 'download.fileName': type })
}

// 文件命名格式：单选卡片（与「下载音质」同一形态），三个选项各占一行，
// 右侧勾选框单选；id/值与原来完全一致。
export default memo(() => {
  const t = useI18n()
  const fileNameFormat = useSettingValue('download.fileName')

  const options = [
    { id: '歌名 - 歌手' as const, label: t('setting_download_filename_format_1') },
    { id: '歌手 - 歌名' as const, label: t('setting_download_filename_format_2') },
    { id: '歌名' as const, label: t('setting_download_filename_format_3') },
  ]

  return (
    <SettingsCard title={t('setting_download_filename_label')}>
      {options.map((option, index) => (
        <CheckRow
          key={option.id}
          label={option.label}
          checked={fileNameFormat == option.id}
          onPress={() => { setdownloadFileNameFormat(option.id) }}
          isLast={index === options.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
