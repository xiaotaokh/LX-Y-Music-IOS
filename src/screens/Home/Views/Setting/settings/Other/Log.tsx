import { memo, useEffect, useRef, useState } from 'react'
import { View, Clipboard, Text as RNText } from 'react-native'
import { getLogs, clearLogs } from '@/utils/log'

import { createStyle, toast } from '@/utils/tools'
import LogConfirmAlert, { type LogConfirmAlertType } from '@/components/common/LogConfirmAlert'
import { useI18n } from '@/lang'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
import settingState from '@/store/setting/state'
import { updateSetting } from '@/core/common'
import { searchLog } from '@/utils/searchLog'
import { playerLog } from '@/utils/playerLog'
import Button from '../../components/Button'
import SettingsCard from '../Basic/components/SettingsCard'
import SwitchRow from '../Basic/components/SwitchRow'
import InputRow from '../Basic/components/InputRow'

const DEFAULT_MAX_LOG_LINES = 2000

// 日志设置：与「基本设置 / 主题设置 / 下载设置」同一套卡片语言 ——
// SettingsCard 白卡 + SwitchRow 开关行（子开关随总开关禁用）+ InputRow 阈值行，
// 原先的 SubTitle + CheckBoxItem 裸行 + InputItem 独立卡片已统一进卡内。
// 「查看日志」按钮挪到卡头右侧（与自定义源卡的「管理」同一位置），
// 日志弹层 LogConfirmAlert 的逻辑与文案完全未动。
export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const alertRef = useRef<LogConfirmAlertType>(null)
  const [logLines, setLogLines] = useState<string[]>([])
  const [isTruncated, setIsTruncated] = useState(false)
  const isUnmountedRef = useRef(true)

  const [isEnableLog, setIsEnableLog] = useState(settingState.setting['common.isEnableLog'])
  const [isEnableSyncErrorLog, setIsEnableSyncErrorLog] = useState(settingState.setting['common.isEnableSyncLog'])
  const [isEnableUserApiLog, setIsEnableUserApiLog] = useState(settingState.setting['common.isEnableUserApiLog'])
  const [isEnableWebDAVLog, setIsEnableWebDAVLog] = useState(settingState.setting['common.isEnableWebDAVLog'])
  const [isEnableSearchLog, setIsEnableSearchLog] = useState(settingState.setting['common.isEnableSearchLog'])
  const [isEnablePlayerLog, setIsEnablePlayerLog] = useState(settingState.setting['common.isEnablePlayerLog'])
  // 阈值持久化到设置（原来只是页面内 state，离开设置页再进来就回到默认 2000）。
  const [maxLogLines, setMaxLogLines] = useState(() => {
    const saved = Number(settingState.setting['common.logMaxLines'])
    return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_MAX_LOG_LINES
  })

  const copyToClipboard = async(text: string) => {
    try {
      Clipboard.setString(text)
      toast(t('setting_other_log_tip_copy_success'))
    } catch {
      toast(t('setting_other_log_tip_copy_failed'))
    }
  }

  const handleCopyAll = () => {
    copyToClipboard(logLines.join('\n\n'))
  }

  const getErrorLog = () => {
    void getLogs().then((log) => {
      if (isUnmountedRef.current) return
      const logArr = log.split(/^----lx log----\n|\n----lx log----\n|\n----lx log----$/)
      logArr.reverse()
      const filtered = logArr.filter(line => line.trim())
      if (filtered.length > maxLogLines) {
        setIsTruncated(true)
        setLogLines(filtered.slice(0, maxLogLines))
      } else {
        setIsTruncated(false)
        setLogLines(filtered)
      }
    })
  }

  const renderLogItem = (item: string, index: number) => (
    // 必须显式给颜色：RNText 默认是黑色，而弹层底色取自 c-content-background，
    // 暗色主题下黑字压暗底完全看不见（漏用主题色是历史遗留）。
    <RNText
      key={index}
      selectable={true}
      style={{ fontSize: 13, lineHeight: 18, paddingVertical: 4, color: theme['c-font'] }}
    >
      {item}
    </RNText>
  )

  const openLogModal = () => {
    getErrorLog()
    alertRef.current?.setVisible(true)
  }

  // 交给 InputRow 的提交口：返回规范化后应显示的最终值（非法/空 → 回到默认阈值）。
  // 逻辑与原 handleMaxLogLinesChange 一致，只是不再需要手动回写输入框。
  const commitMaxLogLines = (text: string): string => {
    const num = parseInt(text, 10)
    const valid = text !== '' && !isNaN(num) && num > 0
    const next = valid ? num : DEFAULT_MAX_LOG_LINES
    setMaxLogLines(next)
    updateSetting({ 'common.logMaxLines': next })
    return String(next)
  }

  const handleCleanLog = () => {
    void clearLogs().then(() => {
      toast(t('setting_other_log_tip_clean_success'))
      getErrorLog()
    })
  }

  const handleSetEnableLog = (enable: boolean) => {
    setIsEnableLog(enable)
    global.lx.isEnableLog = enable
    updateSetting({ 'common.isEnableLog': enable })
  }

  const handleSetEnableSyncErrorLog = (enable: boolean) => {
    setIsEnableSyncErrorLog(enable)
    global.lx.isEnableSyncLog = enable
    updateSetting({ 'common.isEnableSyncLog': enable })
  }

  const handleSetEnableUserApiLog = (enable: boolean) => {
    setIsEnableUserApiLog(enable)
    global.lx.isEnableUserApiLog = enable
    updateSetting({ 'common.isEnableUserApiLog': enable })
  }

  const handleSetEnableWebDAVLog = (enable: boolean) => {
    setIsEnableWebDAVLog(enable)
    updateSetting({ 'common.isEnableWebDAVLog': enable })
  }

  const handleSetEnableSearchLog = (enable: boolean) => {
    setIsEnableSearchLog(enable)
    updateSetting({ 'common.isEnableSearchLog': enable })
    searchLog.updateEnabled(enable)
  }

  const handleSetEnablePlayerLog = (enable: boolean) => {
    setIsEnablePlayerLog(enable)
    updateSetting({ 'common.isEnablePlayerLog': enable })
    playerLog.updateEnabled(enable)
  }

  useEffect(() => {
    isUnmountedRef.current = false
    return () => {
      isUnmountedRef.current = true
    }
  }, [])

  return (
    <>
      <SettingsCard
        title={t('setting_other_log')}
        right={(
          <Button variant="outline" compact onPress={openLogModal}>
            {t('setting_other_log_btn_show')}
          </Button>
        )}
      >
        <SwitchRow
          label={t('setting_other_log_enable_all')}
          value={isEnableLog}
          onChange={handleSetEnableLog}
        />
        <SwitchRow
          label={t('setting_other_log_sync_log')}
          value={isEnableSyncErrorLog}
          onChange={handleSetEnableSyncErrorLog}
          disabled={!isEnableLog}
        />
        <SwitchRow
          label={t('setting_other_log_user_api_log')}
          value={isEnableUserApiLog}
          onChange={handleSetEnableUserApiLog}
          disabled={!isEnableLog}
        />
        <SwitchRow
          label={t('setting_other_log_webdav_log')}
          value={isEnableWebDAVLog}
          onChange={handleSetEnableWebDAVLog}
          disabled={!isEnableLog}
        />
        <SwitchRow
          label={t('setting_other_log_search_log')}
          value={isEnableSearchLog}
          onChange={handleSetEnableSearchLog}
          disabled={!isEnableLog}
        />
        <SwitchRow
          label={t('setting_other_log_player_log')}
          value={isEnablePlayerLog}
          onChange={handleSetEnablePlayerLog}
          disabled={!isEnableLog}
        />
        <InputRow
          label={t('setting_other_log_max_lines')}
          value={String(maxLogLines)}
          onCommit={commitMaxLogLines}
          keyboardType="number-pad"
          isLast
        />
      </SettingsCard>
      <LogConfirmAlert
        ref={alertRef}
        cancelText={t('setting_other_log_btn_hide')}
        confirmText={t('setting_other_log_btn_clean')}
        onConfirm={handleCleanLog}
        showConfirm={logLines.length > 0}
        reverseBtn={true}
        middleText={t('setting_other_log_btn_copy_all')}
        onMiddle={handleCopyAll}
        showMiddle={logLines.length > 0}
      >
        <View style={styles.renameContent}>
          {logLines.length > 0 ? (
            <>
              {isTruncated ? (
                <Text style={{ color: 'orange', paddingVertical: 4 }} size={13}>
                  {t('setting_other_log_tip_truncated', { num: maxLogLines })}
                </Text>
              ) : null}
              {logLines.map((item, index) => renderLogItem(item, index))}
            </>
          ) : (
            <Text size={13}>{t('setting_other_log_tip_null')}</Text>
          )}
        </View>
      </LogConfirmAlert>
    </>
  )
})

const styles = createStyle({
  renameContent: {
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: 'column',
  },
})
