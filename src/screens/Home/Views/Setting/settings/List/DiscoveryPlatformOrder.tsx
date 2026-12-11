import { memo, useCallback, useMemo } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import Text from '@/components/common/Text'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { createStyle } from '@/utils/tools'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import songlistState, { type Source } from '@/store/songlist/state'
import { getDiscoveryPlatformOrder } from '@/config/constant'
import SettingsCard from '../Basic/components/SettingsCard'
import SettingTip from './components/SettingTip'

// 推荐页平台排序：与其它设置页统一为 SettingsCard（卡头标题在卡内），
// 说明框放在卡片顶部；卡片内每行 = 序号徽标 + 平台名 + 上/下移按钮。
export default memo(() => {
  const t = useI18n()
  const theme = useTheme()
  const sourceNameType = useSettingValue('common.sourceNameType')
  const platformOrder = useSettingValue('common.discoveryPlatformOrder')

  // 与推荐页同一数据源：只有支持歌单/榜单的平台才会出现在推荐页按钮里
  const supportedSources = useMemo(
    () => songlistState.sources.filter(
      (source): source is Source => !!songlistState.sortList[source]?.length,
    ),
    [],
  )
  const orderedSources = useMemo(
    () => getDiscoveryPlatformOrder(supportedSources, platformOrder),
    [supportedSources, platformOrder],
  )
  // 平台文案与推荐页一致（source_${sourceNameType}_${source}）
  const sourceLabel = useCallback(
    (source: string) => t(`source_${sourceNameType}_${source}`),
    [sourceNameType, t],
  )

  const moveSource = useCallback((from: number, to: number) => {
    if (to < 0 || to >= orderedSources.length) return
    const next = [...orderedSources]
    next.splice(to, 0, ...next.splice(from, 1))
    updateSetting({ 'common.discoveryPlatformOrder': next })
  }, [orderedSources])

  return (
    <SettingsCard title={t('setting_list_discovery_platform_order')}>
      <SettingTip>{t('setting_list_discovery_platform_order_tip')}</SettingTip>
      {orderedSources.map((source, index) => {
        const isLast = index === orderedSources.length - 1
        return (
          <View
            key={source}
            style={[
              styles.row,
              !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null,
            ]}
          >
            <View
              style={[
                styles.badge,
                { backgroundColor: index === 0 ? theme['c-primary'] : theme['c-primary-background'] },
              ]}
            >
              <Text
                size={12}
                color={index === 0 ? theme['c-primary-light-1000'] : theme['c-font-label']}
              >
                {index + 1}
              </Text>
            </View>
            <View style={styles.labelRow}>
              <Text style={styles.label} size={14} color={theme['c-font']} numberOfLines={1}>
                {sourceLabel(source)}
              </Text>
              {index === 0 ? (
                <Text size={11} color={theme['c-primary']}>
                  {t('setting_list_discovery_platform_order_default_badge')}
                </Text>
              ) : null}
            </View>
            <Pressable
              hitSlop={6}
              style={[styles.actionBtn, { borderColor: theme['c-border-background'] }, index === 0 ? styles.actionDisabled : null]}
              disabled={index === 0}
              onPress={() => { moveSource(index, index - 1) }}
              accessibilityRole="button"
              accessibilityLabel={t('setting_list_discovery_platform_order_up')}
            >
              <Text size={14} color={index === 0 ? theme['c-350'] : theme['c-font']}>↑</Text>
            </Pressable>
            <Pressable
              hitSlop={6}
              style={[styles.actionBtn, { borderColor: theme['c-border-background'] }, isLast ? styles.actionDisabled : null]}
              disabled={isLast}
              onPress={() => { moveSource(index, index + 1) }}
              accessibilityRole="button"
              accessibilityLabel={t('setting_list_discovery_platform_order_down')}
            >
              <Text size={14} color={isLast ? theme['c-350'] : theme['c-font']}>↓</Text>
            </Pressable>
          </View>
        )
      })}
    </SettingsCard>
  )
})

const styles = createStyle({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: designSpacing.sm,
    gap: designSpacing.sm,
  },
  badge: {
    minWidth: 26,
    height: 26,
    borderRadius: designRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  labelRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: designSpacing.xs,
  },
  label: {
    flexShrink: 1,
    fontWeight: '400',
  },
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: designRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionDisabled: {
    opacity: 0.4,
  },
})
