import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { toast } from '@/utils/tools'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「写入标签」：见 IsWriteTags.tsx 的说明。
// 注：本页 index.tsx 目前未渲染此项（下载功能默认开启），保留组件与原逻辑不动。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isDownloadEnable = useSettingValue('download.enable')
  const handleUpdate = (isDownloadEnable: boolean) => {
    if (isDownloadEnable) {
      toast(t('setting_download_enabled_tip'))
    }
    updateSetting({ 'download.enable': isDownloadEnable })
  }

  return (
    <SwitchRow
      label={t('setting_download_enable')}
      value={isDownloadEnable}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
