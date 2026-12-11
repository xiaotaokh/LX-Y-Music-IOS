import { memo, useCallback } from 'react'
import { View } from 'react-native'

import { pop } from '@/navigation'
import StatusBar from '@/components/common/StatusBar'
import BackPill from '@/components/common/BackPill'
import { useI18n } from '@/lang'
import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import { HEADER_HEIGHT as _HEADER_HEIGHT, COMPONENT_IDS } from '@/config/constant'
import { scaleSizeH } from '@/utils/pixelRatio'
import commonState from '@/store/common/state'
import { useStatusbarHeight } from '@/store/common/hook'

const HEADER_HEIGHT = scaleSizeH(_HEADER_HEIGHT)

export default memo(({ musicInfo }: { musicInfo: LX.Music.MusicInfo }) => {
  const t = useI18n()
  const statusBarHeight = useStatusbarHeight()

  const back = useCallback(() => {
    const commentComponent = commonState.componentIds.find(item => item.name === COMPONENT_IDS.comment)
    if (commentComponent) {
      void pop(commentComponent.id)
    }
  }, [])

  return (
    <View style={{ height: HEADER_HEIGHT + statusBarHeight, paddingTop: statusBarHeight }}>
      <StatusBar />
      <View style={{ ...styles.container }}>
        <BackPill onPress={back} />
        <Text numberOfLines={1} size={17} style={styles.title}>
          {t('comment_title', { name: musicInfo.name, singer: musicInfo.singer })}
        </Text>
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
