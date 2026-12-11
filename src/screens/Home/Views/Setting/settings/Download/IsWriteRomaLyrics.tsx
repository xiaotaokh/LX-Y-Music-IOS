// src/screens/Home/Views/Setting/settings/Download/IsWriteRomaLyrics.tsx

import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「写入标签」：见 IsWriteTags.tsx 的说明。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isWriteRomaLyrics = useSettingValue('download.writeRomaLyric')
  const handleUpdate = (isWriteRomaLyrics: boolean) => {
    updateSetting({ 'download.writeRomaLyric': isWriteRomaLyrics })
  }

  return (
    <SwitchRow
      label={t('setting_download_write_roma_lyric')}
      value={isWriteRomaLyrics}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
