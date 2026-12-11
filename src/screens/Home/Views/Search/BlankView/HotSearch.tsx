import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { TouchableOpacity, View } from 'react-native'
import { type Source, type InitState } from '@/store/hotSearch/state'
import Button from '@/components/common/Button'
import { getListWithSource, type HotWord } from '@/core/hotSearch'
import { Icon } from '@/components/common/Icon'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'

interface ListProps {
  onSearch: (keyword: string) => void
}
export interface HotSearchType {
  show: (source: Source) => void
}

export type List = NonNullable<InitState['sourceList'][keyof InitState['sourceList']]>

// 标签文案最长展示 8 个字，超出以省略号结尾
const truncateKeyword = (keyword: string) => keyword.length > 8 ? `${keyword.slice(0, 8)}…` : keyword

const ListItem = ({
  word,
  source,
  onSearch,
}: {
  word: HotWord
  source: Source
  onSearch: (keyword: string) => void
}) => {
  const theme = useTheme()
  const t = useI18n()
  return (
    <Button
      style={{
        ...styles.button,
        backgroundColor: theme['c-primary-light-900-alpha-200'],
      }}
      onPress={() => {
        onSearch(word.word)
      }}
    >
      <Text style={styles.keyword} color={theme['c-font']} size={13} numberOfLines={1}>
        {truncateKeyword(word.word)}
      </Text>
      {source == 'all' ? (
        <>
          <View style={{ ...styles.sourceDivider, backgroundColor: theme['c-border-background'] }} />
          <Text size={11} color={theme['c-font-label']} numberOfLines={1}>
            {t(`source_${word.source}`)}
          </Text>
        </>
      ) : null}
    </Button>
  )
}

// 每批展示的热词条数 / 单批不足两条时隐藏「换一批」
const BATCH_SIZE = 12

export default forwardRef<HotSearchType, ListProps>((props, ref) => {
  // const [listType, setListType] = useState<SearchState['searchType']>('music')
  // const listRef = useRef<MusicListType>(null)
  const [allWords, setAllWords] = useState<HotWord[]>([])
  const [batchIndex, setBatchIndex] = useState(0)
  const [currentSource, setCurrentSource] = useState<Source>('all')
  const theme = useTheme()
  const t = useI18n()

  const isUnmountedRef = useRef(false)
  useEffect(() => {
    isUnmountedRef.current = false
    return () => {
      isUnmountedRef.current = true
    }
  }, [])

  const requestList = (source: Source) => {
    // B 站热搜是 B 站全站综合榜（非音乐），用户要求不展示；SDK 侧实现保留
    if (source == 'bilibili') {
      setAllWords([])
      return
    }
    setCurrentSource(source)
    setBatchIndex(0)
    void getListWithSource(source).then((list) => {
      if (isUnmountedRef.current) return
      setAllWords(list)
    })
  }

  useImperativeHandle(
    ref,
    () => ({
      show(source) {
        requestList(source)
      },
    }),
    [],
  )

  const batchCount = Math.ceil(allWords.length / BATCH_SIZE)
  const list = allWords.slice(batchIndex * BATCH_SIZE, (batchIndex + 1) * BATCH_SIZE)

  // 换一批：各平台热搜榜单条数有限，按条分批在已获取的热词里轮换展示
  const handleChangeBatch = () => {
    setBatchIndex((index) => (index + 1) % batchCount)
  }

  return list.length ? (
    <View
      style={{
        ...styles.card,
        backgroundColor: theme['c-content-background'],
      }}
    >
      <View style={styles.titleRow}>
        <Text size={15}>🔥</Text>
        <Text style={styles.title} size={17}>
          {t('search_hot_search')}
        </Text>
        <View style={{ flex: 1 }} />
        {batchCount > 1 ? (
          <TouchableOpacity style={styles.changeBatch} onPress={handleChangeBatch}>
            <Text size={12} color={theme['c-font-label']}>{t('search_hot_change_batch')}</Text>
            <Icon name="available_updates" size={13} color={theme['c-font-label']} style={styles.changeBatchIcon} />
          </TouchableOpacity>
        ) : null}
      </View>
      <View style={styles.list}>
        {list.map((word) => (
          <ListItem
            word={word}
            source={currentSource}
            key={`${word.source}_${word.word}`}
            onSearch={props.onSearch}
          />
        ))}
      </View>
    </View>
  ) : null
})

const styles = createStyle({
  // 独立白色圆角卡片（背景色由主题内联传入；间距由外层容器提供）
  card: {
    borderRadius: 16,
    padding: designSpacing.md,
    // 柔和投影，让卡片浮于背景之上（设计稿卡片式布局）
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: designSpacing.sm,
  },
  title: {
    marginLeft: 6,
    fontWeight: '700',
  },
  changeBatch: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: designSpacing.sm,
    paddingVertical: 4,
  },
  changeBatchIcon: {
    marginLeft: 4,
  },
  // 流式布局：每条按内容自适应宽度，不再固定每行两个
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 8,
  },
  button: {
    minHeight: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: designSpacing.sm,
    paddingVertical: 5,
    borderRadius: designRadius.pill,
  },
  keyword: {
    flexShrink: 1,
  },
  // 搜索词与平台来源之间的竖线分隔
  sourceDivider: {
    width: 1,
    height: 10,
    marginHorizontal: 6,
  },
})
