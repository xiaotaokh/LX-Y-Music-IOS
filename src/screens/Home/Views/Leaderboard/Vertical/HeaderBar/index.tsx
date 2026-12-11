import { forwardRef, useImperativeHandle, useRef } from 'react'
import { View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { useSafeAreaTop } from '@/store/common/hook'
import { useI18n } from '@/lang'
import ActiveListName, { type ActiveListNameType } from './ActiveListName'
import Text from '@/components/common/Text'
import BackPill from '@/components/common/BackPill'
import { designSpacing } from '@/theme/DesignTokens'

export interface HeaderBarType {
  setBound: (source: LX.OnlineSource, id: string, name: string) => void
}

export interface HeaderBarProps {
  onBack?: () => void
}

// 页头：接管「排行榜」大标题（Home 共享页头已对 nav_top 隐藏），
// 左侧返回按钮回到推荐页，当前榜单名以黑色字体与大标题同行展示。
export default forwardRef<HeaderBarType, HeaderBarProps>(({ onBack }, ref) => {
  const activeListNameRef = useRef<ActiveListNameType>(null)
  const theme = useTheme()
  // 页头固定在页面顶部（不在列表内，拿不到列表的系统安全区插图）：
  // 顶距 = 安全区高度 + 8pt 小间距，紧贴状态栏/灵动岛下沿
  const safeAreaTop = useSafeAreaTop()
  const t = useI18n()

  useImperativeHandle(
    ref,
    () => ({
      setBound(source, id, name) {
        activeListNameRef.current?.setBound(id, name)
      },
    }),
    [],
  )

  return (
    <View style={[styles.titleRow, { paddingTop: safeAreaTop + designSpacing.xs }]}>
      <Text style={styles.title} size={20} color={theme['c-font']}>{t('nav_top')}</Text>
      <ActiveListName ref={activeListNameRef} />
      <View style={styles.spacer} />
      {onBack ? <BackPill onPress={onBack} /> : null}
    </View>
  )
})

const styles = createStyle({
  // 紧凑导航栏式页头：纯箭头返回 + 标题 + 灰色小号榜单名，三者垂直居中；
  // 顶距由渲染处按安全区动态内联（paddingTop = safeAreaTop + xs）
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.md,
    marginBottom: designSpacing.sm,
  },
  // 标题 + 副标题靠左，返回胶囊靠右（中间弹性占位撑开）
  spacer: {
    flex: 1,
  },
  title: {
    fontWeight: '700',
  },
})
