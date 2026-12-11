import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式与「基本设置」「主题设置」同一套：标签在左、iOS 原生开关在右，
// 发丝分隔线由行自己按 isLast 绘制，卡片外壳与卡头见 Search/index.tsx。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const isShowHotSearch = useSettingValue('search.isShowHotSearch')
  const handleUpdate = (isShowHotSearch: boolean) => {
    updateSetting({ 'search.isShowHotSearch': isShowHotSearch })
  }

  return (
    <SwitchRow
      label={t('setting_search_show_hot_search')}
      value={isShowHotSearch}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
