import hotSearchState, { type Source } from '@/store/hotSearch/state'
import hotSearchActions, { type Lists } from '@/store/hotSearch/action'
import musicSdk from '@/utils/musicSdk'

export const getList = async(source: Source): Promise<string[]> => {
  if (source == 'all') {
    let task = []
    for (const source of hotSearchState.sources) {
      if (source == 'all') continue
      // B 站热搜为全站综合榜（非音乐），用户要求聚合热门中排除
      if (source == 'bilibili') continue
      task.push(
        hotSearchState.sourceList[source]?.length
          ? Promise.resolve({ source, list: hotSearchState.sourceList[source] })
          : (
              ((musicSdk[source])?.hotSearch.getList() as Promise<Lists[number]>) ??
              Promise.reject(new Error('source not found: ' + source))
            ).catch((err: any) => {
              console.log(err)
              return { source, list: [] }
            }),
      )
    }
    return Promise.all(task).then((results: Lists) => {
      return hotSearchActions.setList(source, results)
    })
  } else {
    if (hotSearchState.sourceList[source]?.length) return hotSearchState.sourceList[source]
    if (!(musicSdk[source])?.hotSearch) {
      hotSearchActions.setList(source, [])
      return []
    }
    return (musicSdk[source])?.hotSearch
      .getList()
      .catch((err: any) => {
        console.log(err)
        return { source, list: [] }
      })
      .then((data: any) => hotSearchActions.setList(source, data.list))
  }
}

// 清空指定来源的热词缓存（聚合时清空全部平台），供「换一批」重新拉取
export const clearListCache = (source: Source) => {
  if (source == 'all') {
    for (const s of hotSearchState.sources) hotSearchActions.clearList(s)
  } else {
    hotSearchActions.clearList(source)
  }
}

export interface HotWord {
  word: string
  source: LX.OnlineSource
}

const fetchSourceList = async(source: LX.OnlineSource): Promise<{ source: LX.OnlineSource, list: string[] }> => {
  if (hotSearchState.sourceList[source]?.length) return { source, list: hotSearchState.sourceList[source] }
  if (!(musicSdk[source])?.hotSearch) return { source, list: [] }
  return (musicSdk[source])?.hotSearch
    .getList()
    .catch((err: any) => {
      console.log(err)
      return { source, list: [] }
    })
    .then((data: any) => ({ source, list: hotSearchActions.setList(source, data.list) }))
}

// 带来源的热词列表：聚合时按「被几个平台共同热搜」排序（与 setLists 规则一致），
// 每条记录首次收录它的平台，供热门搜索列表展示来源标签
export const getListWithSource = async(source: Source): Promise<HotWord[]> => {
  if (source != 'all') {
    const { list } = await fetchSourceList(source)
    return list.map(word => ({ word, source }))
  }
  const sourceIds = hotSearchState.sources.filter(s => s != 'all' && s != 'bilibili') as LX.OnlineSource[]
  const results = await Promise.all(sourceIds.map(fetchSourceList))
  const map = new Map<string, { count: number, source: LX.OnlineSource }>()
  for (const { source: s, list } of results) {
    for (const raw of list) {
      const word = raw.trim()
      if (!word) continue
      const item = map.get(word)
      if (item) item.count++
      else map.set(word, { count: 1, source: s })
    }
  }
  const merged = Array.from(map.entries()).sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]))
  return merged.slice(0, sourceIds.length * 10).map(([word, info]) => ({ word, source: info.source }))
}
