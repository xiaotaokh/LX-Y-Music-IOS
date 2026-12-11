import { memo, useCallback, useMemo } from 'react'
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import { createStyle } from '@/utils/tools'
import { designSpacing } from '@/theme/DesignTokens'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import commonState from '@/store/common/state'
import { COMPONENT_IDS } from '@/config/constant'
import { navigations } from '@/navigation'
import { SETTING_SCREENS, type SettingScreenIds } from '../Main'
import { useBottomOverlayInset } from '@/store/common/hook'
import Text from '@/components/common/Text'
import PageHeader from '@/components/common/PageHeader'
import { Icon } from '@/components/common/Icon'
import { SvgIcon } from '@/components/common/SvgIcon'
import LandscapeCentered from '@/components/layout/LandscapeCentered'

// 每个设置项的图标与主题色（参考设计稿：浅色圆角底 + 彩色线性图标）；
// svg: true 的项使用手绘 SVG 图标（IcoMoon 字体中没有对应字形）
const SETTING_ITEM_META: Record<SettingScreenIds, { icon: string, color: string, svg?: boolean }> = {
  basic: { icon: 'setting', color: '#64748B' },
  theme: { icon: 'palette', color: '#8B5CF6', svg: true },
  platform: { icon: 'album', color: '#3B82F6' },
  player: { icon: 'play', color: '#10B981' },
  search: { icon: 'search-2', color: '#F59E0B' },
  list: { icon: 'list-order', color: '#8B5CF6' },
  download: { icon: 'download-2', color: '#10B981' },
  sync: { icon: 'available_updates', color: '#3B82F6' },
  backup: { icon: 'sd-card', color: '#64748B' },
  other: { icon: 'menu', color: '#EC4899' },
  about: { icon: 'help', color: '#94A3B8' },
}

export default memo(() => {
  const theme = useTheme()
  const t = useI18n()
  const bottomInset = useBottomOverlayInset()

  const handlePress = useCallback((id: SettingScreenIds) => {
    const homeComponentId = commonState.componentIds.find(({ name }) => name === COMPONENT_IDS.home)?.id
    if (homeComponentId) navigations.pushSettingDetailScreen(homeComponentId, id)
  }, [])

  // ⚠️ 这里只放纵向内边距，**不要**再把水平内边距加回来：
  // PageHeader 自身带着 lg(24) 的水平内边距（与推荐页 Discovery 的 header 同值），
  // 若在 ScrollView 的外层再加一层水平内边距，大标题「设置」会被额外右推，
  // 而推荐页的「推荐」仍在 lg(24) 处。
  const contentContainer = useMemo(() => ({
    // 底部悬浮的迷你播放器 + tab 栏统一避让高度
    paddingBottom: bottomInset,
  }), [bottomInset])

  // 列表容器水平内边距：与大标题、详情页统一为 lg(24)。
  // 用内联常量而非 createStyle，保持 24 不被 scaleSizeW 再放大一次。
  const listStyle = useMemo(() => ({ paddingHorizontal: designSpacing.lg }), [])

  return (
    <View style={styles.container}>
      <LandscapeCentered maxWidth={760}>
        <ScrollView
          style={styles.content}
          contentContainerStyle={contentContainer}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={false}
        >
          <PageHeader title={t('nav_setting')} />
          <View style={listStyle}>
            <View
              style={[
                styles.card,
                {
                  backgroundColor: theme['c-content-background'],
                  borderColor: theme['c-border-background'],
                },
              ]}
            >
              {SETTING_SCREENS.map((id, index) => {
                const meta = SETTING_ITEM_META[id]
                return (
                  <TouchableOpacity
                    key={id}
                    style={[
                      styles.item,
                      index
                        ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme['c-border-background'] }
                        : null,
                    ]}
                    activeOpacity={0.6}
                    onPress={() => { handlePress(id) }}
                  >
                    <View style={[styles.itemIcon, { backgroundColor: `${meta.color}1F` }]}>
                      {meta.svg
                        ? <SvgIcon name={meta.icon} size={18} color={meta.color} />
                        : <Icon name={meta.icon} size={18} color={meta.color} />}
                    </View>
                    <Text
                      size={17}
                      style={styles.itemLabel}
                      color={theme['c-font']}
                    >
                      {t(`setting_${id}`)}
                    </Text>
                    <Icon name="chevron-right" size={16} color={theme['c-font-label']} />
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>
        </ScrollView>
      </LandscapeCentered>
    </View>
  )
})

const styles = createStyle({
  container: {
    flex: 1,
  },
  // 整块白色圆角卡片，项目之间用 hairline 分隔（参考设计稿）
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  item: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.md,
  },
  // 图标底座：34 × 34 圆角 10，浅色底由图标主色 + 12% 透明度生成
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: designSpacing.sm,
  },
  itemLabel: {
    flex: 1,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
})
