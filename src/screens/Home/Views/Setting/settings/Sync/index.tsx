import { memo, useState, useCallback, useMemo, useEffect } from 'react'
import { View } from 'react-native'

import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { createStyle, toast } from '@/utils/tools'
import { dateFormat } from '@/utils/common'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { designSpacing } from '@/theme/DesignTokens'
import { getSyncHost } from '@/utils/data'
import { testConnection, resetClient } from '@/utils/webdav'
import {
  triggerWebDAVSync,
  manualUploadSettingsAndApis,
  manualDownloadSettingsAndApis,
  manualUploadLists,
  manualDownloadLists,
} from '@/core/sync/webdavSync'
import IsEnable from '@/screens/Home/Views/Setting/settings/Sync/IsEnable.tsx'
import Button from '../../components/Button'
import SettingTip from '../List/components/SettingTip'
import InputCard from '../Basic/components/InputCard'
import SwitchRow from '../Basic/components/SwitchRow'
import SettingsCard from '../Basic/components/SettingsCard'
import History from './History'

// 数据同步页。
//
// 视觉语言对齐「基本设置」「主题设置」「平台设置」：白底 + hairline 描边 + 柔和投影的
// 圆角卡片（SettingsCard / InputCard / SwitchRow 同一套 token），不再用旧的
// Section + SubTitle + InputItem + CheckBoxItem 混排。
//
// 自上而下：
//   1. 同步服务        —— 启用开关 + 本机地址/状态 + 服务地址输入 + 历史地址入口
//   2. WebDAV 同步     —— 说明 + 四个开关 + 四条连接配置 + 六个操作按钮 + 上次同步时间
//
// ⚠️ 两处对外契约，改动会触发回归脚本失败，请勿"顺手"调整：
//   - 'sync.webdav.url' 等三个键的写入必须留在本文件（scripts/sim-webdav-page-contract.js
//     不变量⑨断言「设置→数据同步 的 WebDAV 同步配置界面不见了」）；
//   - IsEnable.tsx 里的 normalizeSyncHost / autoCapitalize="none" / 地址为空提示
//     由 scripts/sim-sync-host-contract.js 守护，本次只搬 UI、未动这些逻辑。
export default memo(() => {
  const theme = useTheme()
  const isEnableWebdav = useSettingValue('sync.webdav.enable')
  const isSyncLists = useSettingValue('sync.webdav.syncLists')
  const isSyncPlayHistory = useSettingValue('sync.webdav.syncPlayHistory')
  const isSyncDownloadTasks = useSettingValue('sync.webdav.syncDownloadTasks')
  const webdavUrl = useSettingValue('sync.webdav.url')
  const webdavUsername = useSettingValue('sync.webdav.username')
  const webdavPassword = useSettingValue('sync.webdav.password')
  const webdavPath = useSettingValue('sync.webdav.path')

  const lastSyncTimeLists = useSettingValue('sync.webdav.lastSyncTimeLists')

  const [isTesting, setIsTesting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isUploadingLists, setIsUploadingLists] = useState(false)
  const [isDownloadingLists, setIsDownloadingLists] = useState(false)
  const [host, setHost] = useState('')

  useEffect(() => {
    void getSyncHost().then(setHost)
  }, [])

  const lastSyncTimeListsStr = useMemo(() => {
    return lastSyncTimeLists ? dateFormat(lastSyncTimeLists, 'Y-M-D h:m:s') : '从未'
  }, [lastSyncTimeLists])


  const handleEnableWebDAV = (enable: boolean) => {
    // 启用 WebDAV 同步时，自动开启“同步歌单”，避免仅连接而不同步歌单导致列表为空
    if (enable) {
      updateSetting({ 'sync.webdav.enable': enable, 'sync.webdav.syncLists': true })
    } else {
      updateSetting({ 'sync.webdav.enable': enable })
    }
    resetClient()
  }

  const handleEnableListSync = (enable: boolean) => {
    updateSetting({ 'sync.webdav.syncLists': enable })
  }

  const handleEnablePlayHistorySync = (enable: boolean) => {
    updateSetting({ 'sync.webdav.syncPlayHistory': enable })
  }

  const handleEnableDownloadTasksSync = (enable: boolean) => {
    updateSetting({ 'sync.webdav.syncDownloadTasks': enable })
  }

  const handleTestConnection = useCallback(async() => {
    if (isTesting) return
    setIsTesting(true)
    toast('正在测试连接...')
    try {
      await testConnection()
      toast('连接成功！')
    } catch (error: any) {
      toast(`连接失败: ${error.message}`, 'long')
    } finally {
      setIsTesting(false)
    }
  }, [isTesting])

  const handleSyncNow = useCallback(async() => {
    if (isSyncing) return
    setIsSyncing(true)
    try {
      await triggerWebDAVSync(true)
    } finally {
      setIsSyncing(false)
    }
  }, [isSyncing])

  const handleUpload = useCallback(async() => {
    if (isUploading) return
    setIsUploading(true)
    await manualUploadSettingsAndApis()
    setIsUploading(false)
  }, [isUploading])

  const handleDownload = useCallback(async() => {
    if (isDownloading) return
    setIsDownloading(true)
    await manualDownloadSettingsAndApis()
    setIsDownloading(false)
  }, [isDownloading])

  const handleUploadLists = useCallback(async() => {
    if (isUploadingLists) return
    setIsUploadingLists(true)
    await manualUploadLists()
    setIsUploadingLists(false)
  }, [isUploadingLists])

  const handleDownloadLists = useCallback(async() => {
    if (isDownloadingLists) return
    setIsDownloadingLists(true)
    await manualDownloadLists()
    setIsDownloadingLists(false)
  }, [isDownloadingLists])


  const handleWebdavSettingChanged = (key: keyof LX.AppSetting) => (text: string) => {
    updateSetting({ [key]: text })
    resetClient()
  }

  return (
    <>
      <SettingsCard title="WebDAV 同步">
        <View style={styles.tipWrap}>
          <SettingTip>
            配置一次服务器地址与账号，歌单、设置与自定义音源可在多台设备间同步；也可随时手动上传或下载。
          </SettingTip>
        </View>

        <SwitchRow
          label="启用 WebDAV 同步"
          value={isEnableWebdav}
          onChange={handleEnableWebDAV}
        />
        <SwitchRow
          label="自动同步歌单"
          description="自动同步歌单会同步歌单、播放历史及下载任务，如果有不需要的可以自行关闭"
          value={isSyncLists}
          onChange={handleEnableListSync}
          disabled={!isEnableWebdav}
        />
        <SwitchRow
          label="同步播放历史"
          value={isSyncPlayHistory}
          onChange={handleEnablePlayHistorySync}
          disabled={!isEnableWebdav}
        />
        <SwitchRow
          label="同步下载任务"
          value={isSyncDownloadTasks}
          onChange={handleEnableDownloadTasksSync}
          disabled={!isEnableWebdav}
        />

        {/* WebDAV 凭据字段始终可编辑（去掉 editable={isEnableWebdav} 门控）：
            用户必须先填好地址/账号/密码才能「测试连接」、也才能把同步打开；而 editable={false} 时
            iOS 的 TextInput 会直接忽略点击，键盘根本唤不起来，表现为“填写栏点不动、无法使用”。
            该区块同时不再套 opacity:0.5——半透明会被误读成“已禁用”，进一步让人以为不能填。 */}
        <InputCard
          variant="row"
          label="服务器地址"
          value={webdavUrl}
          onChanged={handleWebdavSettingChanged('sync.webdav.url')}
          placeholder="https://example.com/webdav"
          inputMode="url"
        />
        <InputCard
          variant="row"
          label="用户名"
          value={webdavUsername}
          onChanged={handleWebdavSettingChanged('sync.webdav.username')}
          placeholder="请输入用户名"
        />
        <InputCard
          variant="row"
          label="密码"
          value={webdavPassword}
          onChanged={handleWebdavSettingChanged('sync.webdav.password')}
          placeholder="请输入密码"
          showPaste={false}
          secureTextEntry
        />
        {/* 同步路径仅在同步进行中锁定，避免写入与同步任务并发；空闲时始终可改 */}
        {/* 该行后面还有按钮组，故不是最后一行：画底部 hairline 与按钮组分隔 */}
        <InputCard
          variant="row"
          label="同步路径"
          value={webdavPath}
          onChanged={handleWebdavSettingChanged('sync.webdav.path')}
          placeholder="例如: /LX_Music/"
          editable={!isSyncing}
        />

        <View style={styles.btnGroup}>
          <View style={styles.btnRow}>
            <Button variant="outline" compact onPress={handleTestConnection} disabled={!isEnableWebdav || isTesting}>
              {isTesting ? '测试中...' : '测试连接'}
            </Button>
            <Button variant="outline" compact onPress={handleSyncNow} disabled={!isEnableWebdav || isSyncing}>
              {isSyncing ? '同步中...' : '立即同步歌单'}
            </Button>
          </View>

          <View style={styles.btnRow}>
            <Button variant="outline" compact onPress={handleUpload} disabled={!isEnableWebdav || isUploading}>
              {isUploading ? '上传中...' : '上传设置与音源'}
            </Button>
            <Button variant="outline" compact onPress={handleDownload} disabled={!isEnableWebdav || isDownloading}>
              {isDownloading ? '下载中...' : '下载设置与音源'}
            </Button>
          </View>

          <View style={styles.btnRow}>
            <Button variant="outline" compact onPress={handleUploadLists} disabled={!isEnableWebdav || isUploadingLists}>
              {isUploadingLists ? '上传中...' : '上传歌单'}
            </Button>
            <Button variant="outline" compact onPress={handleDownloadLists} disabled={!isEnableWebdav || isDownloadingLists}>
              {isDownloadingLists ? '下载中...' : '下载歌单'}
            </Button>
          </View>

          <Text style={styles.lastSyncText} size={12} color={theme['c-600']}>
            上次歌单同步时间: {lastSyncTimeListsStr}
          </Text>
        </View>
      </SettingsCard>

      {/* 顺序沿用改造前：WebDAV → 局域网同步服务 → 历史地址（历史地址紧跟同步服务地址，
          点一条就写回上面那个输入框，两者不能被别的卡片隔开） */}
      <IsEnable host={host} setHost={setHost} />
      <History setHost={setHost} />
    </>
  )
})

const styles = createStyle({
  tipWrap: {
    paddingTop: designSpacing.md,
  },
  btnGroup: {
    paddingTop: designSpacing.md,
    paddingBottom: designSpacing.md,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // 卡片化的行自带外边距，这里只补并排两项之间的间隙（不再左缩进，与整行卡片对齐）
    gap: designSpacing.sm,
    marginBottom: designSpacing.sm,
  },
  lastSyncText: {
    marginTop: designSpacing.xs,
  },
})
