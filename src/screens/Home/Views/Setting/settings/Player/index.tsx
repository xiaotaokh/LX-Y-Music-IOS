import { memo } from 'react'

import { useI18n } from '@/lang'
import SettingsCard from '../Basic/components/SettingsCard'
import IsSavePlayTime from './IsSavePlayTime'
import IsAutoPlayOnStartup from './IsAutoPlayOnStartup'
import IsAutoCleanPlayedList from './IsAutoCleanPlayedList'
import IsAutoSkipOnError from './IsAutoSkipOnError'
import IsHandleAudioFocus from './IsHandleAudioFocus'
import IsEnableAudioOffload from './IsEnableAudioOffload'
import IsEnableAudioPreload from './IsEnableAudioPreload'
import UseNativeFlacPlayer from './UseNativeFlacPlayer'
import IsShowLyricTranslation from './IsShowLyricTranslation'
import IsShowLyricRoma from './IsShowLyricRoma'
import IsS2T from './IsS2T'
import IsShowBluetoothLyric from './IsShowBluetoothLyric'
import CardSelfCheck from './CardSelfCheck'
import ClearCache from './ClearCache'
import PlayHighQuality from './PlayHighQuality'
import IsShowNotificationImage from './IsShowNotificationImage'

// 播放设置页。
//
// 视觉语言对齐「基本设置 / 主题设置 / 搜索设置 / 下载设置 / 其他设置」：
// 白底 + 轻阴影 + 圆角的卡片分组（复用 Basic/components/SettingsCard），
// 卡内每行由行组件自己按 isLast 画发丝分隔线。此前是 Section + SubTitle +
// CheckBoxItem 裸行，与已改造的页面不统一。
//
// 分组（自上而下）：
//   1. 优先播放的音质  —— 单选勾选行（PlayHighQuality 自带卡片）
//   2. 播放行为        —— 记住进度 / 启动自动播放 / 自动清空已播列表 / 失败自动跳过
//   3. 音频与解码      —— 与其他应用同时播放 / 音频卸载 / 音频预加载 / 原生 FLAC
//   4. 歌词与锁屏显示  —— 翻译 / 罗马音 / 简转繁 / 通知栏封面 / 蓝牙歌词
//   5. 媒体卡片自检    —— CardSelfCheck 自带卡片
//   6. 资源缓存管理    —— ClearCache 自带两张卡片（清理行 + 上限网格）
//
// ⚠️ 三处对外契约（回归脚本按字面匹配，改动会触发失败，请勿"顺手"调整）：
//   - IsAutoPlayOnStartup 必须**不带任何 props** 渲染（sim-startup-autoplay.js）；
//     它因此不能当分组末行，末行交给后面的组件自己传 isLast。
//   - IsShowBluetoothLyric 同样必须不带 props（sim-bluetooth-lyric.js）；该组件
//     内部自己 isLast，故必须排在「歌词与锁屏显示」卡的最后一行。
//   - CardSelfCheck 必须不带 props，**且渲染行的缩进保持六个空格不变**
//     （sim-nowplaying-engine-truth.js 的反例锚点是含该缩进的精确字符串）。
//   注：以上三处在代码里的写法**不要**在本文件注释中原样复述——脚本 tamper 用的是
//   String.replace（只替换首次命中），注释里先出现锚点会让"删除入口"的反例落空。
export default memo(() => {
  const t = useI18n()

  return (
    <>
      <PlayHighQuality />
      <SettingsCard title={t('setting_play_group_behavior')}>
        <IsSavePlayTime />
        <IsAutoPlayOnStartup />
        <IsAutoCleanPlayedList />
        <IsAutoSkipOnError isLast />
      </SettingsCard>
      <SettingsCard title={t('setting_play_group_audio_engine')}>
        <IsHandleAudioFocus />
        <IsEnableAudioOffload />
        <IsEnableAudioPreload />
        <UseNativeFlacPlayer isLast />
      </SettingsCard>
      <SettingsCard title={t('setting_play_group_lyric_display')}>
        <IsShowLyricTranslation />
        <IsShowLyricRoma />
        <IsS2T />
        <IsShowNotificationImage />
        <IsShowBluetoothLyric />
      </SettingsCard>
      <CardSelfCheck />
      <ClearCache />
    </>
  )
})
