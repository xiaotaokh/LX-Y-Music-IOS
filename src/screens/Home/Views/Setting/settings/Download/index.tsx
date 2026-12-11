import { memo } from 'react'

import { useI18n } from '@/lang'
import SettingsCard from '../Basic/components/SettingsCard'
import DownloadPath from './DownloadPath'
import DownloadQuality from './DownloadQuality'
import FileNameFormat from './FileNameFormat'
import IsWriteTags from './IsWriteTags'
import IsWriteAlias from './IsWriteAlias'
import IsWriteCover from './IsWriteCover'
import IsWriteLyrics from './IsWriteLyrics'
import IsWriteRomaLyrics from './IsWriteRomaLyrics'
import IsWriteEmbedLyrics from './IsWriteEmbedLyrics'

// 下载设置页。
//
// 视觉语言对齐「基本设置」「主题设置」「搜索设置」：白底 + 轻阴影 + 圆角的卡片
// 分组（复用 Basic/components/SettingsCard），卡内每行由行组件自己按 isLast 画
// 发丝分隔线。此前是 Section + SubTitle + CheckBoxItem 裸行 / 两列 CheckBox，
// 与已改造的几个页面不统一。
//
// 分组（自上而下）：
//   1. 下载路径    —— 卡内展示当前生效路径（只读）
//   2. 下载音质    —— 单选勾选行（选项仍来自 TRY_QUALITYS_LIST + 128k）
//   3. 标签与封面  —— 写入标签 / 写入别名（依附标签）/ 写入封面
//   4. 歌词        —— 歌词文件 / 罗马音 / 内嵌歌词
//   5. 文件命名格式 —— 单选勾选行
//
// ⚠️ 设置项的 key 与取值一律未改，只换 UI 外壳与分组标题文案。
// ⚠️ IsEnable（download.enable）原本就被注释掉未渲染，保持不渲染。
export default memo(() => {
  const t = useI18n()

  return (
    <>
      <DownloadPath />
      <DownloadQuality />
      <SettingsCard title={t('setting_download_group_metadata')}>
        <IsWriteTags />
        <IsWriteAlias />
        <IsWriteCover isLast />
      </SettingsCard>
      <SettingsCard title={t('setting_download_group_lyric')}>
        <IsWriteLyrics />
        <IsWriteRomaLyrics />
        <IsWriteEmbedLyrics isLast />
      </SettingsCard>
      <FileNameFormat />
    </>
  )
})
