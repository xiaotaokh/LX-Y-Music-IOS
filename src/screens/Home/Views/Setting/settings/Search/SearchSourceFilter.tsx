import { memo, useMemo } from 'react'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { useI18n } from '@/lang'
import CheckRow from '../Basic/components/CheckRow'
import SettingsCard from '../Basic/components/SettingsCard'

// ⚠️ 平台清单：契约脚本 scripts/sim-removed-platforms.js 会检查这里不得再出现
// 已下线平台（git / qs），并以 `{ id: 'all', i18nKey: 'source_all' },` 这一行的
// 字面量做反例注入，增删条目时请保持每行 `id: 'xxx'` 的字面量写法与缩进。
const SOURCE_LIST = [
  { id: 'kw', i18nKey: 'source_kw' },
  { id: 'kg', i18nKey: 'source_kg' },
  { id: 'tx', i18nKey: 'source_tx' },
  { id: 'wy', i18nKey: 'source_wy' },
  { id: 'mg', i18nKey: 'source_mg' },
  { id: 'bilibili', i18nKey: 'source_bilibili' },
  { id: 'all', i18nKey: 'source_all' },
]

// 「启用搜索平台」：与「基本设置」的内置音源 / 分享方式同一张卡片形态
// （白底 + 轻阴影 + 圆角，卡头标题，行内发丝分隔线 + 右侧勾选框）。
// 原来是 SubTitle + 两列 CheckBox 卡片，与本页其它设置项风格不一致。
// 区别只在语义：这里是多选（role=checkbox），不是单选。
export default memo(() => {
  const t = useI18n()
  const enabledSources = useSettingValue('search.enabledSources')

  const list = useMemo(() => SOURCE_LIST.map((s) => ({ id: s.id, name: t(s.i18nKey) })), [t])

  const handleToggle = (id: string) => {
    // 用 === true 判定当前值：与勾选框的 checked={enabledSources[item.id]} 以及
    // 搜索页的筛选（enabledSources[s] === true）保持同一「缺失 = 未启用」语义。
    // 写成 !enabledSources[id] 虽然对 undefined 结果相同，但读不出一条明确规则，
    // 一旦以后改成「缺失 = 启用」的默认值就会和显示态不一致。
    const current = enabledSources[id]
    updateSetting({ 'search.enabledSources': { ...enabledSources, [id]: !current } })
  }

  return (
    <SettingsCard title={t('setting_search_source_toggle')}>
      {list.map((item, index) => (
        <CheckRow
          key={item.id}
          label={item.name}
          role="checkbox"
          checked={enabledSources[item.id]}
          onPress={() => { handleToggle(item.id) }}
          isLast={index === list.length - 1}
        />
      ))}
    </SettingsCard>
  )
})
