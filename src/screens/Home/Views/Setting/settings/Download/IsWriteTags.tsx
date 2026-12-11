import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 下载设置的各项开关：与「基本设置」「主题设置」同一套卡片行
// （标签在左 + 右侧 iOS 原生开关，发丝分隔线按 isLast 自绘），
// 卡片外壳与卡头见 Download/index.tsx。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isWriteTags = useSettingValue('download.writeMetadata')
  const handleUpdate = (isWriteTags: boolean) => {
    updateSetting({ 'download.writeMetadata': isWriteTags })
  }

  return (
    <SwitchRow
      label={t('setting_download_write_metadata')}
      value={isWriteTags}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
