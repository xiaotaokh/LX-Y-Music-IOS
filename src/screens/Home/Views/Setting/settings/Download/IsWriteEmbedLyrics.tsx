import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「写入标签」：见 IsWriteTags.tsx 的说明。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isWriteEmbedLyrics = useSettingValue('download.writeEmbedLyric')
  const handleUpdate = (isWriteEmbedLyrics: boolean) => {
    updateSetting({ 'download.writeEmbedLyric': isWriteEmbedLyrics })
  }

  return (
    <SwitchRow
      label={t('setting_download_write_embed_lyric')}
      value={isWriteEmbedLyrics}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
