import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from '../Basic/components/SwitchRow'

// 卡片行样式同「基本设置」：见 IsShowHotSearch.tsx 的说明。
// 原先的 helpDesc（ⓘ 弹窗）改为开关标题下的灰色说明文字，与
// 「允许拖动播放进度条跳转」等行的描述写法一致，少一层点击成本。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const qualityShowHighest = useSettingValue('common.quality_show_highest')
  const handleUpdate = (qualityShowHighest: boolean) => {
    updateSetting({ 'common.quality_show_highest': qualityShowHighest })
  }

  return (
    <SwitchRow
      label={t('setting_common_quality_show_highest')}
      description={t('setting_common_quality_show_highest_tip')}
      value={qualityShowHighest}
      onChange={handleUpdate}
      isLast={isLast}
    />
  )
})
