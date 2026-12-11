import { createList, playTempList, removeUserList, setTempList } from '@/core/list'
import { getListDetail, getListDetailAll } from '@/core/songlist'
import listState from '@/store/list/state'
import syncSourceList from '@/core/syncSourceList'
import { confirmDialog, toMD5, toast } from '@/utils/tools'
import { type Source } from '@/store/songlist/state'

const getListId = (id: string, source: LX.OnlineSource) => `${source}__${id}`

/**
 * 从歌单里点一首歌开始播放。
 *
 * 两个「点了没反应」的历史根因（QQ 2000 首歌单实锤）：
 *  ① 旧实现 await setTempList(...) 之后才 playList —— setTempList 要等整张列表落盘
 *     （2000 首 ≈ 1~2MB）才 resolve，点歌后要等几百 ms~数秒才开始播放；
 *  ② 传进来的下标若超出 list 长度（搜索过滤 / 后台补全期间 store 落后于界面），
 *     getList(listId)[index] 是 undefined，静默什么都没播。
 *
 */
export const handlePlay = async(
  id: string,
  source: Source,
  list?: LX.Music.MusicInfoOnline[],
  index = 0,
) => {
  const listId = getListId(id, source)
  let isPlayingList = false
  if (!list?.length) {
    try {
      list = (await getListDetail(id, source, 1)).list
    } catch (err) {
      console.error('[handlePlay] 获取歌单详情失败:', err)
      toast('获取歌单失败，请稍后重试')
      return
    }
  }
  if (list?.length) {
    // 下标越界（搜索过滤后的显示下标、后台补全期间 store 落后于界面等）时会取到
    // undefined —— 表现就是「点了歌没反应」。这里兜底到第 1 首，保证点击一定有反馈。
    const startIndex = Number.isInteger(index) && index >= 0 && index < list.length ? index : 0
    // 立刻开播，不等整表落盘：playTempList 内部同步写内存 → playList，
    // 落盘与 myListMusicUpdate 在后台继续（见 core/list.ts 注释）。
    playTempList(listId, [...list], startIndex)
    isPlayingList = true
  }
  try {
    const fullList = await getListDetailAll(source, id)
    if (!fullList.length) return
    if (isPlayingList) {
      if (listState.tempListMeta.id == listId && fullList.length > (list?.length ?? 0)) {
        console.log(`[handlePlay] 完整歌单已加载：${fullList.length} 首，更新临时列表`)
        await setTempList(listId, [...fullList])
      }
    } else {
      // 同一条「点了没反应」的坑：全量拉到后仍要立刻开播，不等整表落盘
      const startIndex = Number.isInteger(index) && index >= 0 && index < fullList.length ? index : 0
      playTempList(listId, [...fullList], startIndex)
    }
  } catch (err) {
    console.error('[handlePlay] 获取完整歌单失败:', err)
    if (!isPlayingList) {
      toast('获取歌单失败，请稍后重试')
    }
  }
}

export const handleCollect = async(id: string, source: Source, name: string): Promise<boolean> => {
  const listId = getListId(id, source)

  const targetList = listState.userList.find((l) => l.sourceListId == listId)
  if (targetList) {
    const confirm = await confirmDialog({
      message: global.i18n.t('duplicate_list_tip', { name: targetList.name }),
      cancelButtonText: global.i18n.t('list_import_part_button_cancel'),
      confirmButtonText: global.i18n.t('confirm_button_text'),
    })
    if (!confirm) return false
    void syncSourceList(targetList)
    return true
  }

  // 收藏需要拉取完整歌单（逐页请求），耗时可能较长：
  // 点击后立即提示进行中，结束时明确反馈成功/失败，避免长时间无响应的观感
  toast('收藏中...')
  try {
    const list = await getListDetailAll(source, id)
    await createList({
      name,
      id: `${source}_${toMD5(listId)}`,
      list,
      source,
      // 必须存 `source__id`（即 listId），不能存裸 id：
      // 上面查找用的是 sourceListId == listId，而 syncSourceList 也按
      // sourceListId 反查平台歌单。早期这里存的是裸 id，导致收藏完成后
      // 再次进同一歌单查不到 → 收藏按钮永远显示「未收藏」，
      // 重复点击还会再收藏一份重复歌单。
      sourceListId: listId,
    })
    // 1.5s：收藏/取消收藏是高频确认动作，默认 3s 停留偏长，
    // 用户紧接着还要看按钮状态变化，提示不应一直压在那
    toast(global.i18n.t('collect_success'), 1500)
    return true
  } catch (err: any) {
    toast(`收藏失败：${err?.message || '请稍后重试'}`)
    return false
  }
}

/**
 * 取消收藏：从「我的歌单」里移除对应列表。
 *
 * 这是**本地删除**，不会去在线平台取消（各平台取消收藏的接口、鉴权、可撤销性
 * 都不一样，统一做会有一半平台失败）。对用户而言「已收藏」这个状态指的就是
 * 本地的「我的歌单」，取消它即符合直觉；若平台侧仍保留，重新进入本页点收藏
 * 会把歌单再拉一份回来，不会丢数据。
 *
 * 删除需要二次确认：歌单里可能已经手动加过歌，误触后这些歌会一起被删掉。
 */
export const handleUncollect = async(id: string, source: Source): Promise<boolean> => {
  const listId = getListId(id, source)
  const targetList = listState.userList.find((l) => l.sourceListId == listId)
  if (!targetList) return false

  const confirm = await confirmDialog({
    title: global.i18n.t('collect_songlist'),
    message: `确定取消收藏「${targetList.name}」吗？\n歌单内已下载/添加的歌曲也会一并从我的歌单移除。`,
    cancelButtonText: global.i18n.t('dialog_cancel'),
    confirmButtonText: global.i18n.t('dialog_confirm'),
  })
  if (!confirm) return false

  try {
    await removeUserList([targetList.id])
    toast(global.i18n.t('collect_cancel_success'), 1500)
    return true
  } catch (err: any) {
    toast(`取消收藏失败：${err?.message || '请稍后重试'}`)
    return false
  }
}
