import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「基本设置」：见 IsShowHotSearch.tsx 的说明。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const bilibiliMultiPage = useSettingValue('common.bilibili_multi_page')
  const handleUpdate = (bilibiliMultiPage: boolean) => {
    updateSetting({ 'common.bilibili_multi_page': bilibiliMultiPage })
  }

  return (
    <SwitchRow
      label={t('setting_common_bilibili_multi_page')}
      value={bilibiliMultiPage}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
