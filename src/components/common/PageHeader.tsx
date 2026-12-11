import { memo } from 'react'
import { View } from 'react-native'

import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { designSpacing } from '@/theme/DesignTokens'
import Text from './Text'

interface PageHeaderProps {
  title: string
}

const PageHeader = memo(({ title }: PageHeaderProps) => {
  const theme = useTheme()

  return (
    // 顶部节奏统一（安全区 + 8pt）：本组件位于列表（ScrollView）内，
    // 安全区已由列表的系统插图自动让出，这里只补 8pt，
    // 与 PageTopInset(列表内模式) 同一契约；自补 safeAreaTop 会双倍叠加。
    <View style={[styles.container, { paddingTop: designSpacing.xs }]}>
      <Text style={styles.title} size={26} color={theme['c-font']}>
        {title}
      </Text>
    </View>
  )
})

const styles = createStyle({
  container: {
    paddingHorizontal: designSpacing.lg,
    // 标题下边距与推荐页一致：推荐页 = 标题行 marginBottom 12 + 下一区块 marginTop 16，
    // 合并成标题自身的 28（sm + md）
    paddingBottom: designSpacing.sm + designSpacing.md,
  },
  title: {
    fontWeight: '700',
  },
})

PageHeader.displayName = 'CommonPageHeader'
export default PageHeader
