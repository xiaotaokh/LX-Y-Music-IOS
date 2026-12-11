import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Pressable, TouchableOpacity, View } from 'react-native'
import { type InitState } from '@/store/hotSearch/state'
import Text from '@/components/common/Text'
import { createStyle } from '@/utils/tools'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import { clearHistoryList, getSearchHistory, removeHistoryWord } from '@/core/search/search'
import { Icon } from '@/components/common/Icon'
import HistoryEmpty from './HistoryEmpty'

export type List = NonNullable<InitState['sourceList'][keyof InitState['sourceList']]>

// 标签文案最长展示 8 个字，超出以省略号结尾
const truncateKeyword = (keyword: string) => keyword.length > 8 ? `${keyword.slice(0, 8)}…` : keyword

const ListItem = ({
  keyword,
  onSearch,
  onRemove,
}: {
  keyword: string
  onSearch: (keyword: string) => void
  onRemove: (keyword: string) => void
}) => {
  const theme = useTheme()

  const chipStyle = {
    ...styles.button,
    backgroundColor: theme['c-primary-light-900-alpha-200'],
  }

  return (
    <Pressable
      style={chipStyle}
      onPress={() => {
        onSearch(keyword)
      }}
    >
      <Text color={theme['c-font']} size={13} numberOfLines={1} style={styles.keyword}>
        {truncateKeyword(keyword)}
      </Text>
      <TouchableOpacity
        hitSlop={8}
        style={{ ...styles.removeButton, backgroundColor: theme['c-primary-background-active'] }}
        onPress={() => {
          onRemove(keyword)
        }}
      >
        <Icon name="close" color={theme['c-font-label']} size={9} />
      </TouchableOpacity>
    </Pressable>
  )
}

interface HistorySearchProps {
  onSearch: (keyword: string) => void
}
export interface HistorySearchType {
  show: () => void
}

export default forwardRef<HistorySearchType, HistorySearchProps>((props, ref) => {
  const [list, setList] = useState<List>([])
  // 首次读取完成前不渲染空态，否则「有历史但还在读盘」的一瞬会闪一下空态
  const [loaded, setLoaded] = useState(false)
  const isUnmountedRef = useRef(false)
  const t = useI18n()
  const theme = useTheme()

  useEffect(() => {
    isUnmountedRef.current = false
    return () => {
      isUnmountedRef.current = true
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      show() {
        void getSearchHistory().then((list) => {
          if (isUnmountedRef.current) return
          setList(list)
          setLoaded(true)
        })
      },
    }),
    [],
  )

  const handleClear = () => {
    clearHistoryList()
    setList([])
  }

  const handleRemove = useCallback((keyword: string) => {
    setList((list) => {
      list = [...list]
      const index = list.indexOf(keyword)
      list.splice(index, 1)
      removeHistoryWord(index)
      return list
    })
  }, [])

  return (
    <View
      style={{
        ...styles.card,
        backgroundColor: theme['c-content-background'],
      }}
    >
      <View style={styles.titleRow}>
        <Icon name="music_time" size={20} color={theme['c-primary']} />
        <Text style={styles.title} size={17}>{t('search_history_search')}</Text>
        <View style={{ flex: 1 }} />
        {list.length ? (
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <Icon name="eraser" color={theme['c-font-label']} size={13} />
            <Text size={12} color={theme['c-font-label']} style={styles.clearText}>{t('search_history_clear')}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {list.length ? (
        <View style={styles.list}>
          {list.map((keyword) => (
            <ListItem
              keyword={keyword}
              key={keyword}
              onSearch={props.onSearch}
              onRemove={handleRemove}
            />
          ))}
        </View>
      ) : loaded ? (
        <HistoryEmpty />
      ) : null}
    </View>
  )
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
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: designSpacing.sm,
    paddingVertical: 4,
  },
  clearText: {
    marginLeft: 4,
  },
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 8,
  },
  button: {
    minHeight: 30,
    justifyContent: 'center',
    paddingLeft: designSpacing.sm,
    paddingRight: 4,
    paddingVertical: 4,
    borderRadius: designRadius.pill,
    flexDirection: 'row',
    alignItems: 'center',
  },
  keyword: {
    flexShrink: 1,
  },
  // 独立的圆形删除按钮
  removeButton: {
    marginLeft: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
