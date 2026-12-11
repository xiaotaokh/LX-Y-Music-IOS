import { memo } from 'react'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import SwitchRow from '../Basic/components/SwitchRow'

export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isShowAlbumName = useSettingValue('list.isShowAlbumName')
  const setShowAlbumName = (isShowAlbumName: boolean) => {
    // 延迟一帧再落库：开关视觉先切换，避免列表重排把开关动画打断
    requestAnimationFrame(() => {
      updateSetting({ 'list.isShowAlbumName': isShowAlbumName })
    })
  }

  return (
    <SwitchRow
      label={t('setting_list_show_album_name_title')}
      description={t('setting_list_show_album_name_desc')}
      value={isShowAlbumName}
      onChange={setShowAlbumName}
      isLast={isLast}
    />
  )
})
