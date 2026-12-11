import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import Text from '@/components/common/Text'
import { Icon } from '@/components/common/Icon'
import { SvgIcon } from '@/components/common/SvgIcon'
import { confirmDialog, createStyle, toast } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import music from '@/utils/musicSdk'
import { getPlaylistIndex, getCachedPlaylistIndexCount } from '@/core/playlistIndex'
import { getSonglistDetailCacheSummary } from '@/utils/data/songlistDetail'
import settingState from '@/store/setting/state'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import Button from '../../components/Button'
import SettingTip from '../List/components/SettingTip'
import SettingsCard from './components/SettingsCard'

/**
 * cookie 歌单（我的歌单）缓存与手动同步。
 *
 * 规则（用户定义）：
 * - 登录酷狗 / QQ / 网易后，对应平台的「我的歌单」**第一次点开时刷新并缓存**，
 *   之后打开直接用缓存；
 * - 只有在这里点「刷新歌单」才会重新拉取并重新写缓存；
 * - 推荐页推荐歌单 / 排行榜 / 歌单页列表**不缓存**，故不在此面板出现。
 *
 * 两套缓存必须分开统计（用户实锤：cookie 登录 QQ 后点「刷新歌单」，页面数字一直不动，
 * 看起来像「写不进缓存」）：
 *   ① 歌单索引（playlistIndexCache）= 歌单**列表本身**，由「刷新歌单」写入；
 *   ② 歌单详情（songlistDetailCache）= 每张歌单里的**歌曲**，打开歌单时才写入。
 * 旧实现只统计 ② → 只刷新了列表、还没进过任何歌单时，永远显示 0 张 · 0 首。
 *
 * ⚠️ 上面这套「索引 / 详情分开统计」的文案是 scripts/sim-playlist-cache-sync.js
 *    的结构不变量（锚点见该脚本），下面的行文案与刷新提示字符串不得改写。
 */

const COOKIE_SOURCES = [
  { source: 'wy', settingKey: 'common.wy_cookie' },
  { source: 'tx', settingKey: 'common.tx_cookie' },
  { source: 'kg', settingKey: 'common.kg_cookie' },
] as const

const sourceName = (source: string) =>
  music.sources.find(item => item.id === source)?.name ?? source

interface Row {
  source: LX.OnlineSource
  cookieKey: string
  loggedIn: boolean
  /** 歌单索引缓存里的歌单数（列表本身，「刷新歌单」写入） */
  indexCount: number
  /** 已缓存详情的歌单数（进过歌单、缓存过歌曲） */
  playlistCount: number
  songCount: number
}

// 状态徽标：未登录 = 中性灰；已登录 = 主题色浅底（不硬编码设计稿绿色）。
const StatusBadge = ({ loggedIn }: { loggedIn: boolean }) => {
  const theme = useTheme()
  return (
    <View
      style={[
        styles.badge,
        loggedIn
          ? {
              backgroundColor: theme['c-primary-light-900-alpha-200'],
              borderColor: theme['c-border-background'],
            }
          : {
              backgroundColor: theme.isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)',
              borderColor: theme['c-border-background'],
            },
      ]}
    >
      {/* 徽标文字走正文色：c-primary 在白卡上仅 2.5~3.2:1，11pt 字号看不清 */}
      <Text size={11} color={theme['c-font']}>
        {loggedIn ? '已登录' : '未登录'}
      </Text>
    </View>
  )
}

export default memo(() => {
  const theme = useTheme()
  const [rows, setRows] = useState<Row[]>([])
  const [syncingSource, setSyncingSource] = useState<LX.OnlineSource | 'all' | null>(null)
  const syncing = syncingSource != null

  const refreshStats = useCallback(async() => {
    // 不请求体积：避免为每条缓存（MB 级）做整串序列化（省 CPU / 省电）
    const summary = await getSonglistDetailCacheSummary({ withSize: false }).catch(() => null)
    const items = summary?.items ?? []
    const next: Row[] = []
    for (const { source, settingKey } of COOKIE_SOURCES) {
      const cookie = (settingState.setting[settingKey] as string | undefined) ?? ''
      const list = items.filter(item => item.source === source)
      // 歌单索引（列表）与歌单详情（歌曲）是两份缓存：前者由「刷新歌单」写，
      // 后者要进过歌单才会有；只统计后者会让「只刷新过列表」看起来像没写进缓存。
      const indexCount = cookie
        ? await getCachedPlaylistIndexCount(source as LX.OnlineSource).catch(() => 0)
        : 0
      next.push({
        source: source as LX.OnlineSource,
        cookieKey: settingKey,
        loggedIn: !!cookie,
        indexCount,
        playlistCount: list.length,
        songCount: list.reduce((sum, item) => sum + item.songCount, 0),
      })
    }
    setRows(next)
  }, [])

  useEffect(() => {
    void refreshStats()
  }, [refreshStats])

  const cachedInfo = useMemo(() => rows.filter(row => row.playlistCount > 0 || row.indexCount > 0), [rows])

  /** 刷新某个平台的 cookie 歌单（索引）：重新拉取并重新写缓存 */
  const refreshOne = useCallback(async(source: LX.OnlineSource) => {
    await getPlaylistIndex(source, { force: true })
    // 返回写入后的索引条数：刷新成功的提示要能证明「确实写进缓存了」
    return await getCachedPlaylistIndexCount(source).catch(() => 0)
  }, [])

  const handleRefresh = useCallback((source: LX.OnlineSource) => {
    if (syncing) return
    setSyncingSource(source)
    void refreshOne(source)
      .then((count) => { toast(`已刷新：${sourceName(source)} 歌单（索引 ${count} 张）`) })
      .catch((err: Error) => { toast(`刷新失败：${err?.message ?? '未登录或 Cookie 失效'}`) })
      .finally(() => {
        setSyncingSource(null)
        void refreshStats()
      })
  }, [syncing, refreshOne, refreshStats])

  const handleRefreshAll = useCallback(() => {
    if (syncing) return
    const targets = rows.filter(row => row.loggedIn)
    if (!targets.length) {
      toast('请先登录酷狗 / QQ / 网易平台')
      return
    }
    void confirmDialog({
      message: `将依次刷新 ${targets.length} 个平台的「我的歌单」并重新缓存，是否继续？`,
      confirmButtonText: '开始同步',
    }).then((confirm) => {
      if (!confirm) return
      setSyncingSource('all')
      void (async() => {
        let ok = 0
        for (const row of targets) {
          try {
            await refreshOne(row.source)
            ok++
          } catch (err) {
            console.log('[SonglistCacheSync] 刷新失败', row.source, (err as Error)?.message)
          }
        }
        toast(`全部同步完成：成功 ${ok}/${targets.length} 个平台`)
      })().finally(() => {
        setSyncingSource(null)
        void refreshStats()
      })
    })
  }, [syncing, rows, refreshOne, refreshStats])

  const titleIcon = useMemo(() => (
    <View style={styles.titleIconWrap}>
      <SvgIcon name="refresh" size={14} color={theme['c-font']} />
    </View>
  ), [theme])

  return (
    <>
      <SettingsCard title="COOKIE 歌单缓存与同步" titleIcon={titleIcon}>
        <View style={styles.tipWrap}>
          <SettingTip>
            登录平台后，「我的歌单」第一次点开时刷新并缓存歌单列表（索引），之后打开直接读缓存；点开某张歌单时会缓存它的歌曲（详情）。需要更新列表时点下面的「刷新歌单」。
          </SettingTip>
          {cachedInfo.length
            ? (
              <Text size={12} color={theme['c-600']} style={styles.summary}>
                已缓存 歌单索引 {cachedInfo.reduce((n, row) => n + row.indexCount, 0)} 张 ·
                歌单详情 {cachedInfo.reduce((n, row) => n + row.playlistCount, 0)} 张 / {cachedInfo.reduce((n, row) => n + row.songCount, 0)} 首
              </Text>
              )
            : null}
        </View>
        {rows.map((row, index) => (
          <View
            key={row.source}
            style={[
              styles.row,
              index !== rows.length - 1
                ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] }
                : null,
            ]}
          >
            <View style={styles.rowMain}>
              <View style={styles.rowTitleRow}>
                <Text size={15} style={styles.rowLabel} color={theme['c-font']} numberOfLines={1}>
                  {sourceName(row.source)}歌单 (cookie)
                </Text>
                <StatusBadge loggedIn={row.loggedIn} />
              </View>
              {row.loggedIn
                ? (
                  <Text size={12} color={theme['c-600']} style={styles.rowDesc}>
                    {`索引 ${row.indexCount} 张 · 详情 ${row.playlistCount} 张 / ${row.songCount} 首`}
                  </Text>
                  )
                : null}
            </View>
            <Button
              variant="outline"
              compact
              disabled={syncing || !row.loggedIn}
              onPress={() => { handleRefresh(row.source) }}
            >
              {syncingSource === row.source ? '刷新中...' : '刷新歌单'}
            </Button>
          </View>
        ))}
      </SettingsCard>
      <View style={styles.footer}>
        <Button variant="solid" disabled={syncing} onPress={handleRefreshAll}>
          <View style={styles.syncAllInner}>
            {/* solid 形态是无底色 + 主题色描边：图标可用主题色（非图形元素门槛 3:1），
                文字必须走正文色（c-primary 在白卡仅 2.5~3.2:1） */}
            {syncingSource === 'all'
              ? <Icon name="list-loop" size={14} color={theme['c-primary']} />
              : <SvgIcon name="refresh" size={14} color={theme['c-primary']} />}
            <Text size={14} style={styles.label} color={theme['c-font']}>
              {syncingSource === 'all' ? '同步中...' : '全部同步'}
            </Text>
          </View>
        </Button>
      </View>
    </>
  )
})

const styles = createStyle({
  titleIconWrap: {
    marginRight: 6,
  },
  tipWrap: {
    paddingTop: designSpacing.md,
  },
  summary: {
    marginBottom: designSpacing.sm,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: designSpacing.sm,
    gap: designSpacing.sm,
  },
  rowMain: {
    flex: 1,
    gap: 3,
  },
  rowTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: designSpacing.xs,
  },
  rowLabel: {
    fontWeight: '600',
    flexShrink: 1,
  },
  rowDesc: {
    lineHeight: 17,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: designRadius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  footer: {
    flexDirection: 'row',
    marginBottom: designSpacing.lg,
  },
  syncAllInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontWeight: '600',
  },
})
