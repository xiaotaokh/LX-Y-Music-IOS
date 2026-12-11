import { memo, useRef } from 'react'
import { toast } from '@/utils/tools'
import { useI18n } from '@/lang'
import { state, useRuleNum } from '@/store/dislikeList'
import { overwirteDislikeInfo } from '@/core/dislikeList'
import Button from '../../components/Button'
import SettingsCard from '../Basic/components/SettingsCard'
import ControlRow from '../Basic/components/ControlRow'
import DislikeEditModal, { type DislikeEditModalType } from './DislikeEditModal'

// 「不喜欢的歌曲」规则：与基本 / 主题 / 下载设置页同一套卡片语言 ——
// SettingsCard 白卡 + ControlRow（左标签 + 右侧控件）。「编辑规则」按钮收进
// 行右侧（卡内只有一行，isLast 不画分隔线），弹层与保存逻辑未动。
export default memo(() => {
  const t = useI18n()
  const modalRef = useRef<DislikeEditModalType>(null)
  const ruleNum = useRuleNum()

  const handleShow = () => {
    modalRef.current?.show(state.dislikeInfo.rules)
  }

  const handleSave = async(rules: string) => {
    if (state.dislikeInfo.rules.trim() == rules.trim()) return
    await overwirteDislikeInfo(rules)
    toast(t('setting__other_dislike_list_saved_tip'))
  }

  return (
    <SettingsCard title={t('setting__other_dislike_list')}>
      <ControlRow label={t('setting__other_dislike_list_label', { num: ruleNum })} isLast>
        <Button variant="outline" compact onPress={handleShow}>
          {t('setting_other_dislike_list_show_btn')}
        </Button>
      </ControlRow>
      <DislikeEditModal ref={modalRef} onSave={handleSave} />
    </SettingsCard>
  )
})
