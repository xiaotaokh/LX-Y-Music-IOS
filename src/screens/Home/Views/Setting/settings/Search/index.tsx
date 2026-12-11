import { memo } from 'react'

import { useI18n } from '@/lang'
import SettingsCard from '../Basic/components/SettingsCard'
import IsShowHotSearch from './IsShowHotSearch'
import IsShowHistorySearch from './IsShowHistorySearch'
import BilibiliMultiPage from './BilibiliMultiPage'
import QualityShowHighest from './QualityShowHighest'
import SearchSourceFilter from './SearchSourceFilter'

// 搜索设置页。
//
// 视觉语言对齐「基本设置」「主题设置」：白底 + 轻阴影 + 圆角的卡片分组
// （复用 Basic/components/SettingsCard），卡内每行由行组件自己按 isLast 画
// 发丝分隔线。此前是 Section + CheckBoxItem 裸行 + SubTitle 小标题，
// 与已改造的两个页面不统一。
//
// 分组（自上而下）：
//   1. 搜索首页    —— 显示热门搜索、显示历史搜索记录（开关行）
//   2. 搜索结果    —— 哔哩哔哩多P、音质显示最高支持（开关行，带说明）
//   3. 启用搜索平台 —— 多选勾选行（SearchSourceFilter 自带卡片）
export default memo(() => {
  const t = useI18n()

  return (
    <>
      <SettingsCard title={t('setting_search_group_homepage')}>
        <IsShowHotSearch />
        <IsShowHistorySearch isLast />
      </SettingsCard>
      <SettingsCard title={t('setting_search_group_result')}>
        <BilibiliMultiPage />
        <QualityShowHighest isLast />
      </SettingsCard>
      <SearchSourceFilter />
    </>
  )
})
