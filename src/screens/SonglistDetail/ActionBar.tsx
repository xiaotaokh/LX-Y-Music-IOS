import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import Button from '@/components/common/Button'

import { createStyle, toast } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { Icon } from '@/components/common/Icon'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import songlistState from '@/store/songlist/state'
import { useI18n } from '@/lang'
import { useIsSonglistCollected } from '@/store/list/hook'
import { handleCollect, handlePlay, handleUncollect } from './listAction'
import { useListInfo } from './state'

export default memo(({ onBack }: { onBack?: () => void }) => {
  const theme = useTheme()
  const t = useI18n()
  const info = useListInfo()
  // 收藏态订阅「我的歌单」：收藏成功后 mylistUpdated 触发重算，
  // 小心心自动从空心变实心，不用手动 setState 也不会漏掉别处收藏的情况
  const isCollected = useIsSonglistCollected(info.source, info.id)

  const handlePlayAll = () => {
    // 兜底：歌单 id/source 来自 useListInfo()（由 SonglistDetail 的 Provider 提供）。
    // 若 Provider 缺失，这里会拿到默认值（id=''、source='kw'），用空 id 去播放会写出一个
    // 「只有页面已加载部分」的临时列表，且拉取完整歌单必然失败（静默），用户看到的就是
    // 「播放全部后临时列表缺歌」。这里显式提示，避免再退化成静默的半截列表。
    if (!info.id || !info.source) {
      toast('歌单信息未就绪，请稍后重试')
      return
    }
    if (!songlistState.listDetailInfo.list.length) {
      toast('歌单加载失败，请返回重试')
      return
    }
    void handlePlay(info.id, info.source, songlistState.listDetailInfo.list)
  }

  const handleCollection = () => {
    if (!info.id || !info.source) {
      toast('歌单信息未就绪，请稍后重试')
      return
    }
    // 已收藏 → 点它就是取消收藏；未收藏 → 收藏。
    // 两个分支都由 mylistUpdated 事件驱动 isCollected 重算，这里不手动置位，
    // 所以「在我的-歌单列表里删掉」这条外部路径也能让按钮自动回到未收藏态。
    if (isCollected) {
      void handleUncollect(info.id, info.source)
      return
    }
    const name = songlistState.listDetailInfo.info?.name || info.name || '未命名歌单'
    void handleCollect(info.id, info.source, name)
  }

  return (
    <View style={styles.container}>
      {/*
        三层视觉层级，替代原来「三个同款实心胶囊并列」：
          1) 播放全部 —— 主操作，实心主色胶囊，撑满剩余宽度；
          2) 收藏歌单 —— 次操作，描边胶囊（透明底 + 主色描边），与主按钮同高同圆角；
          3) 返回     —— 导航动作，圆形图标按钮，不再占用文案宽度。

        为什么返回改成图标：返回是「离开这一页」，不是页面内的业务动作。
        原来它和收藏都是实心胶囊、背景色还完全相同（c-primary-background 与
        c-button-background 指向同一个 rgba(182,222,201,0.30)），三个按钮长得
        一模一样，既没有主次也没有功能区分。收成一个圆形图标按钮后：
        - 主按钮获得更大宽度（文案「播放全部」不再被挤）；
        - 返回的点击区仍是 44x44，符合 iOS 最小触摸目标；
        - 视觉上「两个业务动作 + 一个导航动作」，层级一眼可辨。
      */}
      <Button
        onPress={handlePlayAll}
        style={StyleSheet.compose(styles.controlBtn, {
          flexGrow: 1,
          backgroundColor: theme['c-primary'],
        })}
      >
        <View style={styles.primaryContent}>
          <Icon name="play" size={15} color={theme['c-primary-light-1000']} />
          <Text style={{ ...styles.controlBtnText, ...styles.controlBtnTextWithIcon, color: theme['c-primary-light-1000'] }}>
            {t('play_all')}
          </Text>
        </View>
      </Button>
      <Button
        onPress={handleCollection}
        style={StyleSheet.compose(styles.controlBtn, {
          flexGrow: 1,
          backgroundColor: isCollected ? theme['c-primary-light-400-alpha-700'] : 'transparent',
          borderWidth: 1,
          borderColor: theme['c-primary'],
        })}
      >
        <View style={styles.primaryContent}>
          {/* 已收藏 → 实心心 + 文字「已收藏」+ 淡主色底；未收藏 → 空心心 + 「收藏歌单」+ 透明底。
              三重信号（字形 / 文案 / 底色）叠加，即使深色主题或背景图下也能一眼看出状态。
              再点一次即取消收藏。 */}
          <Icon
            name={isCollected ? 'love-filled' : 'love'}
            size={15}
            color={theme['c-primary-font']}
          />
          <Text style={{ ...styles.controlBtnText, ...styles.controlBtnTextWithIcon, color: theme['c-primary-font'] }}>
            {isCollected ? t('collected_songlist') : t('collect_songlist')}
          </Text>
        </View>
      </Button>
      {/* 内嵌模式（onBack 存在）才画返回；独立 push 时系统/导航栏已有返回入口 */}
      {onBack ? (
        <Button
          onPress={onBack}
          style={StyleSheet.compose(styles.iconBtn, {
            backgroundColor: theme['c-button-background'],
          })}
        >
          <Icon name="chevron-left" size={20} color={theme['c-primary-font']} />
        </Button>
      ) : null}
    </View>
  )
})

const styles = createStyle({
  container: {
    flexDirection: 'row',
    width: '100%',
    flexGrow: 0,
    flexShrink: 0,
    marginTop: designSpacing.sm,
    paddingHorizontal: designSpacing.md,
    gap: designSpacing.sm,
    paddingBottom: designSpacing.md,
  },
  controlBtn: {
    flexShrink: 1,
    height: 44,
    borderRadius: designRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 返回：圆形图标按钮，与胶囊同高（44），点击区不缩小
  iconBtn: {
    flexGrow: 0,
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: designRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlBtnText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  // 带图标时文字才需要左边距；无图标的按钮不再偏移，保证真正居中
  controlBtnTextWithIcon: {
    marginLeft: 6,
  },
})
