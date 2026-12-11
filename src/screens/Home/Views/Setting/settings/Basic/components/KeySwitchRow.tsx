import { updateSetting } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import SwitchRow from './SwitchRow'

export interface KeySwitchRowProps<K extends keyof LX.AppSetting> {
  /** 该行对应的布尔设置键 */
  settingKey: K
  label: string
  /** ⓘ 帮助弹窗内容（长说明走弹窗，不撑卡片） */
  helpDesc?: string
  /** 是否为卡片内最后一行，最后一行不画分隔线 */
  isLast?: boolean
}

/**
 * 「纯透传」的布尔开关行：读 settingKey → 原样写回，没有任何附加副作用。
 *
 * 播放设置里有 8 个行组件是同一段样板代码的复制（useSettingValue + updateSetting +
 * SwitchRow），差异只有键名、文案和 isLast。对**没有副作用**的那些行，本组件可直接替代，
 * 调用方只写 `label` 即可，避免每加一个开关就复制一个文件。
 *
 * ⚠️ 有副作用的行**不要**用本组件：切换后要 toast、要 reloadConfig、要 toggle 歌词通路、
 * 要 applyBluetoothLyricSetting 的，各自保留独立组件（副作用是它们的核心逻辑，
 * 合并会让「改一个开关误伤另一个」的风险变高）。
 *
 * ⚠️ 受契约脚本约束的两个组件（IsAutoPlayOnStartup / IsShowBluetoothLyric）必须保持
 * 独立文件与同名导出，不得改成调用本组件。
 */
export const KeySwitchRow = <K extends keyof LX.AppSetting>({
  settingKey,
  label,
  helpDesc,
  isLast = false,
}: KeySwitchRowProps<K>) => {
  const value = useSettingValue(settingKey)

  return (
    <SwitchRow
      label={label}
      helpDesc={helpDesc}
      value={!!value}
      onChange={(next) => { updateSetting({ [settingKey]: next } as Partial<LX.AppSetting>) }}
      isLast={isLast}
    />
  )
}

export default KeySwitchRow
