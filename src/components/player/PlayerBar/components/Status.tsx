import { useLrcPlay } from '@/plugins/lyric'
import { useStatusText } from '@/store/player/hook'
// import { createStyle } from '@/utils/tools'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'

export default ({ autoUpdate }: { autoUpdate: boolean }) => {
  const theme = useTheme()
  const { text } = useLrcPlay(autoUpdate)
  const statusText = useStatusText()
  // console.log('render status')

  // 暂停时也保留当前歌词行（原逻辑暂停即显示空文本，用户反馈暂停后
  // 期望看到当前歌词；状态文案优先，其次当前歌词行）
  const status = statusText || text

  return (
    <Text numberOfLines={1} size={12} color={theme['c-font']}>
      {status}
    </Text>
  )
}

// const styles = createStyle({
//   text: {
//     // fontSize: 10,
//     // lineHeight: 18,
//     // height: 18,
//     // height: '100%',
//     // backgroundColor: 'rgba(0,0,0,0.2)',
//   },
// })
