import { memo } from 'react'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { getDefaultDownloadPath } from '@/utils/downloadPath'
import { designSpacing } from '@/theme/DesignTokens'
import SettingsCard from '../Basic/components/SettingsCard'

// 下载路径：与「基本设置」「主题设置」同一张卡片形态 —— 卡头是标题，卡内展示路径值。
// 原先是 SubTitle 小标题 + 一段「当前路径：xxx」文字，与已改造页面的卡片语言不统一；
// 卡头已说明是路径，卡内就不再重复「当前路径：」前缀，长路径允许换行完整显示。
// （「当前路径：{path}」词条仍被 DownloadManager/DownloadPathBar.tsx 使用，未删除。）
export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const downloadPath = useSettingValue('download.path')
  const defaultDownloadPath = getDefaultDownloadPath()

  return (
    <SettingsCard title={t('setting_download_path')}>
      <Text style={styles.path} size={13} color={theme['c-font-label']}>
        {downloadPath || defaultDownloadPath}
      </Text>
    </SettingsCard>
  )
})

const styles = createStyle({
  path: {
    paddingTop: designSpacing.sm,
    paddingBottom: designSpacing.sm,
    lineHeight: 18,
  },
})
