import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 「写入别名」依附于「写入标签」：标签未开时本行禁用（沿用原 CheckBoxItem 的
// disabled={!isWriteTags} 语义），禁用态由 SwitchRow 的 disabled 提供。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isWriteAlias = useSettingValue('download.writeAlias')
  const isWriteTags = useSettingValue('download.writeMetadata')
  const handleUpdate = (value: boolean) => {
    updateSetting({ 'download.writeAlias': value })
  }

  return (
    <SwitchRow
      label={t('setting_download_write_alias')}
      value={isWriteAlias}
      onChange={handleUpdate}
      disabled={!isWriteTags}
      isLast={isLast}
    />
  )
})
