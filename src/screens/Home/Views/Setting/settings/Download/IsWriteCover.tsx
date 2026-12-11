import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「写入标签」：见 IsWriteTags.tsx 的说明。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isWriteCover = useSettingValue('download.writePicture')
  const handleUpdate = (isWriteCover: boolean) => {
    updateSetting({ 'download.writePicture': isWriteCover })
  }

  return (
    <SwitchRow
      label={t('setting_download_write_picture')}
      value={isWriteCover}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
