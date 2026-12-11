import { memo } from 'react'
import { View } from 'react-native'
import { pop } from '@/navigation'
import Text from '@/components/common/Text'
import BackPill from '@/components/common/BackPill'
import { useStatusbarHeight } from '@/store/common/hook'
import { useTheme } from '@/store/theme/hook'
import { createStyle } from '@/utils/tools'
import { scaleSizeH } from '@/utils/pixelRatio'
import { HEADER_HEIGHT as _HEADER_HEIGHT } from '@/config/constant'

const HEADER_HEIGHT = scaleSizeH(_HEADER_HEIGHT)

export default memo(({ componentId, title }: { componentId: string, title: string }) => {
  const statusBarHeight = useStatusbarHeight()
  const theme = useTheme()
  const back = () => { void pop(componentId) }

  return (
    <View style={{ height: HEADER_HEIGHT + statusBarHeight, paddingTop: statusBarHeight }}>
      <View style={styles.container}>
        <BackPill onPress={back} />
        <Text numberOfLines={1} size={17} style={{ ...styles.title, color: theme['c-font'] }}>{title}</Text>
        {/* 与左侧返回胶囊等宽的占位，保证标题视觉居中 */}
        <View style={styles.spacer} />
      </View>
    </View>
  )
})

const styles = createStyle({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
    paddingHorizontal: 12,
  },
  spacer: {
    width: 52,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '700',
  },
})
