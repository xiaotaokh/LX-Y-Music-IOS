import playerState from '@/store/player/state'
import listState from '@/store/list/state'
import settingState from '@/store/setting/state'
import { LIST_IDS } from '@/config/constant'
import wyApi from '@/utils/musicSdk/wy/user'

export let scrobbleInfo: {
  songId: string | number
  sourceId: string
  totalTime: number
  accumulatedPlayedTime: number
  lastReportedTime: number
  isScrobbled?: boolean
} | null = null


export const updateScrobbleInfo = () => {
  const musicInfo = playerState.playMusicInfo.musicInfo
  const listId = playerState.playMusicInfo.listId
  if (!musicInfo || !('source' in musicInfo) || musicInfo.source !== 'wy') {
    scrobbleInfo = null
    return
  }
  // 未登录网易云（无 Cookie）时上报必然 reject('未设置Cookie')，直接跳过，
  // 避免后台 fire-and-forget 调用失败产生 unhandled promise rejection 警告
  if (!settingState.setting['common.wy_cookie']) {
    scrobbleInfo = null
    return
  }

  let sourceId = ''
  const sourceListId = listId === LIST_IDS.TEMP ? listState.tempListMeta.id : listId
  if (sourceListId) {
    if (sourceListId.startsWith('album_')) {
      sourceId = sourceListId.replace('album_', '')
    } else if (sourceListId.startsWith('wy__')) {
      sourceId = sourceListId.replace('wy__', '')
    } else if (sourceListId.startsWith('userlist_')) {
      const userListInfo = listState.userList.find(l => l.id === sourceListId)
      if (userListInfo?.source === 'wy' && userListInfo.sourceListId) {
        sourceId = userListInfo.sourceListId
      }
    }
  }

  scrobbleInfo = {
    songId: ('meta' in musicInfo) ? musicInfo.meta.songId : '',
    sourceId,
    totalTime: 0,
    accumulatedPlayedTime: 0,
    lastReportedTime: 0,
    isScrobbled: false,
  }
  console.log('Scrobble info updated for new song:', scrobbleInfo)
}

export const updateScrobblePlayTime = (currentTime: number) => {
  if (!scrobbleInfo || !playerState.isPlay) return

  const deltaTime = currentTime - scrobbleInfo.lastReportedTime

  if (deltaTime > 0 && deltaTime < 2) {
    scrobbleInfo.accumulatedPlayedTime += deltaTime
  }

  scrobbleInfo.lastReportedTime = currentTime

  if (!scrobbleInfo.isScrobbled) {
    const playedTime = Math.floor(scrobbleInfo.accumulatedPlayedTime)
    const { totalTime } = scrobbleInfo
    if (playedTime >= 120 || (totalTime > 0 && playedTime >= totalTime * 0.5)) {
      scrobbleInfo.isScrobbled = true
      console.log(`Scrobbling song realtime: ${scrobbleInfo.songId}, Source ID: '${scrobbleInfo.sourceId}', Time: ${playedTime}s`)
      // 上报属后台静默行为，网络失败/Cookie 失效等不应冒泡为未处理 rejection
      void wyApi.scrobble(scrobbleInfo.songId, scrobbleInfo.sourceId, playedTime).catch(() => {})
    }
  }
}

export const updateScrobbleTotalTime = (time: number) => {
  if (scrobbleInfo) {
    scrobbleInfo.totalTime = time
  }
}
