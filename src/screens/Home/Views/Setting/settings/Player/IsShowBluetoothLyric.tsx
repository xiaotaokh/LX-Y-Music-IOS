import { memo } from 'react'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { applyBluetoothLyricSetting } from '@/core/init/player/lyric'
import SwitchRow from '../Basic/components/SwitchRow'

/**
 * 显示蓝牙歌词。
 *
 * 开：把当前歌词行推送到系统媒体信息（MPNowPlayingInfoCenter 的 artist 字段），
 * 控制中心 / 锁屏 / 车机 / 蓝牙音箱读的都是同一份系统媒体信息，故一处开关同时
 * 覆盖「车机歌词」与「音箱歌词」。
 * 关：媒体信息只显示「歌名 · 歌手」，不推送歌词行。
 *
 * 设置值落库后立即调用 applyBluetoothLyricSetting 让开关当场生效（不必等下一首），
 * 该函数会同时对齐 JS 逐行通路与原生歌词时间轴（两条独立通路，见其文档注释）。
 *
 * ⚠️ 自成一张卡（不接外部的 isLast）：scripts/sim-bluetooth-lyric.js 要求播放设置页
 *    以**不带任何 props** 的形式渲染本组件；本文件内的读写键、以及下面那处真实的
 *    落库后调用（apply 函数名 + 空参数对）都是该脚本的精确匹配锚点，不得改写，
 *    也**不要在本注释里原样复述**——反例 tamper 用 String.replace 只替换首次命中，
 *    注释先出现会让「删除调用」的反例落空。
 */
export default memo(() => {
  const t = useI18n()
  const isShowBluetoothLyric = useSettingValue('player.isShowBluetoothLyric')
  const setShowBluetoothLyric = (isShowBluetoothLyric: boolean) => {
    updateSetting({ 'player.isShowBluetoothLyric': isShowBluetoothLyric })
    applyBluetoothLyricSetting()
  }

  return (
    <SwitchRow
      label={t('setting_play_show_bluetooth_lyric')}
      value={isShowBluetoothLyric}
      onChange={setShowBluetoothLyric}
      isLast
    />
  )
})
