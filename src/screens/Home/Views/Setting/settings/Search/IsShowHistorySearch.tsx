import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「基本设置」：见 IsShowHotSearch.tsx 的说明。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isShowHistorySearch = useSettingValue('search.isShowHistorySearch')
  const handleUpdate = (isShowHistorySearch: boolean) => {
    updateSetting({ 'search.isShowHistorySearch': isShowHistorySearch })
  }

  return (
    <SwitchRow
      label={t('setting_search_show_history_search')}
      value={isShowHistorySearch}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
