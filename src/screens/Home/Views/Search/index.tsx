import { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { InteractionManager, View, BackHandler, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native'
import searchState, { type SearchType } from '@/store/search/state'
import commonState from '@/store/common/state'
import searchMusicState from '@/store/search/music/state'
import searchSonglistState, { type ListInfoItem } from '@/store/search/songlist/state'
import { getSearchSetting, saveSearchSetting } from '@/utils/data'
import { consumePendingAction } from '@/core/pendingAction'
import { createStyle } from '@/utils/tools'
import { addHistoryWord, setSearchText as setSearchState } from '@/core/search/search'
import { COMPONENT_IDS } from '@/config/constant'
import { useSettingValue } from '@/store/setting/hook'
import { designSpacing } from '@/theme/DesignTokens'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import musicSdk from '@/utils/musicSdk'
import Text from '@/components/common/Text'
import SonglistDetail from '../../../SonglistDetail'
import List, { type ListType } from './List'
import SearchTypeSelector from './SearchTypeSelector'
import HeaderBar, { type HeaderBarProps, type HeaderBarType } from './HeaderBar'

interface SearchInfo {
  temp_source: LX.OnlineSource
  source: LX.OnlineSource | 'all'
  searchType: 'music' | 'songlist' | 'singer' | 'album'
}

export default () => {
  const headerBarRef = useRef<HeaderBarType>(null)
  const listRef = useRef<ListType>(null)
  const searchInfo = useRef<SearchInfo>({ temp_source: 'kw', source: 'kw', searchType: 'music' })
  const [selectedList, setSelectedList] = useState<ListInfoItem | null>(null)
  const [source, setSource] = useState<SearchInfo['source']>(searchInfo.current.source)
  const [sourceType, setSourceType] = useState<SearchInfo['searchType']>(searchInfo.current.searchType)
  const selectedListRef = useRef(selectedList)
  selectedListRef.current = selectedList

  const enabledSources = useSettingValue('search.enabledSources')
  // 语义统一为「显式 true 才算启用」，即 key 缺失 = 未启用。
  // 三处读法（这里两处 + 下方联想建议）与设置页勾选框必须一致，故写成 === true 而非真值判断。
  const filteredMusicSources = useMemo(
    () => searchMusicState.sources.filter(s => enabledSources[s]),
    [enabledSources],
  )
  const filteredSonglistSources = useMemo(
    () => searchSonglistState.sources.filter(s => enabledSources[s]),
    [enabledSources],
  )

  const availableSources = useMemo(
    () => sourceType === 'songlist' ? filteredSonglistSources : filteredMusicSources,
    [filteredMusicSources, filteredSonglistSources, sourceType],
  )

  const [headerKey, setHeaderKey] = useState(Date.now())
  // 输入框文本（非提交态）与联想建议（紧贴搜索框的下拉）
  const [inputText, setInputText] = useState('')
  // 已提交的搜索词：非空时才展示「歌曲/歌单/歌手/专辑」二级分类（空白页无意义）
  const [committedText, setCommittedText] = useState(searchState.searchText)
  const [suggestions, setSuggestions] = useState<Array<{ word: string, source: LX.OnlineSource }>>([])
  // 搜索框底边相对 HeaderBar 容器内容区的 Y 坐标（onLayout 实测，标题行高度不定）
  const [searchBoxBottom, setSearchBoxBottom] = useState(0)
  const theme = useTheme()
  const t = useI18n()
  // 最近一次已提交的搜索词：与输入框相同时不再弹联想（刚完成搜索）
  const lastSubmittedRef = useRef('')

  useEffect(() => {
    const onBackPress = () => {
      if (selectedListRef.current) {
        const lastScreen = commonState.componentIds[commonState.componentIds.length - 1]

        if (lastScreen && lastScreen.name !== COMPONENT_IDS.home) {
          return false
        }

        setSelectedList(null)
        return true
      }
      return false
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress)

    return () => { subscription.remove() }
  }, [])

  useEffect(() => {
    if (!selectedList) {
      setHeaderKey(Date.now())
      if (searchState.searchText) {
        listRef.current?.loadList(
          searchState.searchText,
          searchInfo.current.source,
          searchInfo.current.searchType,
        )
      }
    }
  }, [selectedList])

  const handleSearch: HeaderBarProps['onSearch'] = useCallback((text) => {
    lastSubmittedRef.current = text.trim()
    setSuggestions([])
    setSelectedList(null)
    setInputText(text)
    setCommittedText(text.trim())
    setSearchState(text)
    headerBarRef.current?.setText(text)
    headerBarRef.current?.blur()
    void addHistoryWord(text)
    void listRef.current?.loadList(text, searchInfo.current.source, searchInfo.current.searchType)
  }, [])

  useEffect(() => {
    void getSearchSetting().then((info) => {
      searchInfo.current.temp_source = info.temp_source
      searchInfo.current.source = info.source
      searchInfo.current.searchType = info.type
      setSource(info.source)
      setSourceType(info.type)
      headerBarRef.current?.setText(searchState.searchText)
      void listRef.current?.loadList(
        searchState.searchText,
        searchInfo.current.source,
        searchInfo.current.searchType,
      )
    })

    const handleTypeChange = (type: SearchType) => {
      setSelectedList(null)
      searchInfo.current.searchType = type
      setSourceType(type)
      void saveSearchSetting({ type })
      if (searchState.searchText) {
        listRef.current?.loadList(searchState.searchText, searchInfo.current.source, type)
      }
    }
    global.app_event.on('searchTypeChanged', handleTypeChange)

    const handleSearchDeepLink = async(keyword: string, source: string, type: string) => {
      const info = await getSearchSetting()
      searchInfo.current.source = (source || info.source) as LX.OnlineSource
      searchInfo.current.searchType = (type || info.type) as SearchType
      setSource(searchInfo.current.source)
      setSourceType(searchInfo.current.searchType)
      if (type) {
        global.app_event.searchTypeChanged(searchInfo.current.searchType)
      }
      if (keyword) {
        setCommittedText(keyword.trim())
        headerBarRef.current?.setText(keyword)
        listRef.current?.loadList(
          keyword,
          searchInfo.current.source,
          searchInfo.current.searchType,
        )
      }
      setTimeout(() => headerBarRef.current?.focus(), 300)
    }
    global.app_event.on('searchDeepLink', handleSearchDeepLink)

    return () => {
      global.app_event.off('searchTypeChanged', handleTypeChange)
      global.app_event.off('searchDeepLink', handleSearchDeepLink)
    }
  }, [filteredMusicSources, filteredSonglistSources, headerKey])

  useEffect(() => {
    const handleNavChange = async(id: string) => {
      if (id === 'nav_search') {
        const info = await getSearchSetting()
        searchInfo.current.source = info.source
        searchInfo.current.searchType = info.type
        setSource(info.source)
        setSourceType(info.type)
        headerBarRef.current?.setText(searchState.searchText)
        if (searchState.searchText) {
          void listRef.current?.loadList(searchState.searchText, info.source, info.type)
        }
        if (consumePendingAction('searchFocus')) {
          void InteractionManager.runAfterInteractions(() => {
            headerBarRef.current?.focus()
          })
        }
      }
    }
    global.state_event.on('navActiveIdUpdated', handleNavChange)

    if (consumePendingAction('searchFocus')) {
      void InteractionManager.runAfterInteractions(() => {
        headerBarRef.current?.focus()
      })
    }

    return () => {
      global.state_event.off('navActiveIdUpdated', handleNavChange)
    }
  }, [])

  // 实时搜索联想：输入变化防抖 250ms 后请求提示词。与已提交的搜索词相同、
  // 或输入清空时立即复位。聚合（all）时并发请求所有已启用且支持联想接口的
  // 平台（无 tipSearch 的平台自动跳过），交错合并去重，各平台都能露脸。
  const keyword = inputText.trim()
  useEffect(() => {
    if (!keyword || keyword == lastSubmittedRef.current) {
      setSuggestions([])
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      const fetchMerged = async(): Promise<Array<{ word: string, source: LX.OnlineSource }>> => {
        if (source == 'all') {
          // 统一「缺失 = 未启用」：与上方 filteredMusicSources（enabledSources[s]）以及
          // 设置页「启用搜索平台」的勾选框（checked={enabledSources[id]}）保持同一语义。
          // 早前这里写的是 `!== false`，会把尚未写入配置的音源当成已启用，
          // 与主搜索列表的筛选结果相反（同时命中一个 key 缺失的音源时，下拉有、列表没有）。
          const sourceIds = searchMusicState.sources.filter(id =>
            id != 'all' && enabledSources[id],
          ) as LX.OnlineSource[]
          const results = await Promise.all(sourceIds.map(async(id) => {
            const tip = (musicSdk as any)[id]?.tipSearch as { search: (s: string) => Promise<string[]> } | undefined
            const list = tip ? await tip.search(keyword).catch(() => [] as string[]) : []
            return list.map(word => ({ word, source: id }))
          }))
          // 交错合并：第 1 条来自第一个平台、第 2 条来自第二个……并按文本去重
          const merged: Array<{ word: string, source: LX.OnlineSource }> = []
          const seen = new Set<string>()
          const maxLen = results.reduce((max, list) => Math.max(max, list.length), 0)
          for (let i = 0; i < maxLen; i++) {
            for (const list of results) {
              const item = list[i]
              if (item && !seen.has(item.word)) {
                seen.add(item.word)
                merged.push(item)
              }
            }
          }
          return merged
        }
        const tipSearch = (musicSdk as any)[source]?.tipSearch as { search: (s: string) => Promise<string[]> } | undefined
        const list = tipSearch ? await tipSearch.search(keyword).catch(() => [] as string[]) : []
        return list.map(word => ({ word, source: source as LX.OnlineSource }))
      }
      fetchMerged().then((result) => {
        if (cancelled) return
        setSuggestions((result ?? []).slice(0, 15))
      }).catch(() => {
        if (!cancelled) setSuggestions([])
      })
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [keyword, source, enabledSources])

  const handleSourceChange: HeaderBarProps['onSourceChange'] = (source) => {
    setSelectedList(null)
    setSource(source)
    searchInfo.current.source = source
    void saveSearchSetting({ source: source as LX.OnlineSource })
    // 无条件刷新列表：有搜索词时按新平台重搜；无搜索词（空白页）时重新触发
    // 空白视图 show，让热词按新平台重新拉取（此前只在有搜索词时才刷新，
    // 导致空白页切换平台后热词不变）
    void listRef.current?.loadList(searchState.searchText, source, searchInfo.current.searchType)
  }
  const handleCancelSearch = useCallback(() => {
    setSelectedList(null)
    setInputText('')
    setCommittedText('')
    lastSubmittedRef.current = ''
    setSuggestions([])
    setSearchState('')
    headerBarRef.current?.setText('')
    headerBarRef.current?.blur()
    void listRef.current?.loadList('', searchInfo.current.source, searchInfo.current.searchType)
  }, [])
  const handleOpenDetail = useCallback((item: ListInfoItem) => {
    setSelectedList(item)
  }, [])
  // 输入框文本变化：清空时若当前有搜索结果，还原为初始空白页（热词/历史），
  // 与点 × 的复位行为一致（但不收键盘，手动删光后光标仍在输入框）
  const handleInputChange = useCallback((text: string) => {
    setInputText(text)
    if (!text.trim() && searchState.searchText) {
      lastSubmittedRef.current = ''
      setSuggestions([])
      setCommittedText('')
      setSearchState('')
      void listRef.current?.loadList('', searchInfo.current.source, searchInfo.current.searchType)
    }
  }, [])
  const searchHeader = selectedList ? null : (
    <View>
      <HeaderBar
        key={headerKey}
        ref={headerBarRef}
        sources={availableSources}
        source={source}
        onSourceChange={handleSourceChange}
        onSearch={handleSearch}
        onCancelSearch={handleCancelSearch}
        onInputChange={handleInputChange}
        onSearchBarBottom={setSearchBoxBottom}
      />
      {/* 二级分类只在已提交搜索词（存在搜索结果）时展示，空白页不出现 */}
      {committedText ? (
        <View style={styles.typeRow}>
          <SearchTypeSelector />
        </View>
      ) : null}
    </View>
  )

  // 联想浮层顶部位置：searchBoxBottom 已包含 HeaderBar 的 paddingTop（安全区 + 8pt），
  // 是相对页面顶部的绝对坐标，这里只需再加搜索框下沿的间距。
  const suggestTop = searchBoxBottom + designSpacing.sm

  return (
    // 键盘规避：键盘弹出时压缩结果列表高度，避免键盘遮挡列表底部（iOS 用 padding）
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS == 'ios' ? 'padding' : undefined}
    >
      {searchHeader}
      { !selectedList && (
        // 搜索结果列表区域**不铺底色**，保持透明，也不再受
        // 「设置 - 主题设置 - 底色透明度」控制。
        // 曾在此铺过一层 c-content-background，实测整片结果区被一层白罩住，
        // 观感不好（见歌单二级页 SonglistDetail 处的同类说明）。
        // 各搜索结果列表（OnlineList / SonglistList / SearchResultList）的行底色
        // 本身是透明的，因此整页直接以背景图为底。
        <View style={styles.listWrap}>
          <List
            ref={listRef}
            onSearch={handleSearch}
            onOpenDetail={handleOpenDetail}
          />
        </View>
      )}
      {selectedList ? (
        <View style={styles.content}>
          <SonglistDetail
            info={selectedList}
            onBack={() => { setSelectedList(null) }}
            initialScrollToInfo={null}
          />
        </View>
      ) : null}
      {keyword && suggestions.length > 0 ? (
        <View
          style={[
            styles.suggestPanel,
            {
              top: suggestTop,
              backgroundColor: theme['c-content-background'],
              borderColor: theme['c-border-background'],
            },
          ]}
        >
          <ScrollView keyboardShouldPersistTaps={'always'} style={styles.suggestScroll}>

            {suggestions.map((item, index) => {
              const word = item.word
              // 命中词高亮显示（样式与主题主色一致）
              const matchIndex = word.toLowerCase().indexOf(keyword.toLowerCase())
              const matchText = matchIndex >= 0 ? word.slice(matchIndex, matchIndex + keyword.length) : ''
              const before = matchIndex > 0 ? word.slice(0, matchIndex) : ''
              const after = matchIndex >= 0 ? word.slice(matchIndex + keyword.length) : word
              return (
                <TouchableOpacity
                  key={word}
                  activeOpacity={0.55}
                  style={[
                    styles.suggestionItem,
                    index < suggestions.length - 1
                      ? { borderBottomWidth: 0.5, borderBottomColor: theme['c-border-background'] }
                      : null,
                  ]}
                  onPress={() => {
                    handleSearch(word)
                  }}
                >
                  <Text size={14} color={theme['c-font']} numberOfLines={1} style={styles.suggestionText}>
                    {before}
                    <Text size={14} color={theme['c-primary']}>{matchText || after}</Text>
                    {matchText ? after : null}
                  </Text>
                  {source == 'all' ? (
                    <Text size={11} color={theme['c-font-label']} numberOfLines={1} style={styles.suggestionSource}>
                      {t(`source_${item.source}`)}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              )
            })}
          </ScrollView>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  )
}


const styles = createStyle({
  container: {
    width: '100%',
    flex: 1,
  },
  listWrap: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  typeRow: {
    height: 36,
    paddingHorizontal: designSpacing.lg,
    // 二级分类整体居左
    alignItems: 'flex-start',
    justifyContent: 'center',
    // 上下都要与相邻内容拉开：上方是「搜索平台」胶囊行（HeaderBar 的
    // platformContent 只留 4pt），下方是搜索结果首行。
    // 分类行去掉整条白底后若贴近平台行会糊成一片，故上留 sm(12)、下留 md(16)。
    marginTop: designSpacing.sm,
    marginBottom: designSpacing.md,
  },
  suggestPanel: {
    position: 'absolute',
    left: designSpacing.lg,
    right: designSpacing.lg,
    zIndex: 20,
    // 与搜索框一致：1pt + 主题边框色（颜色由渲染处内联传入）
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
    // 下拉面板浮于内容之上：iOS 阴影
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  suggestScroll: {
    maxHeight: 400,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: designSpacing.md,
  },
  suggestionText: {
    flex: 1,
  },
  // 聚合模式下每条联想右侧的来源平台标签
  suggestionSource: {
    marginLeft: 8,
  },
})
