import resolveAssetSource from 'react-native/Libraries/Image/resolveAssetSource'
import { BUILTIN_USER_API_IDS } from '@/config/builtinUserApis'
import { getUserApiList, getUserApiScript, upsertUserApi } from '@/utils/data'

// 内置音源：脚本随安装包分发（见 metro.config.js 的 userapi 资源扩展名，
// 文件位于 src/resources/userApis/）。这里只保证它们存在，不改当前选中项
// （首次安装默认选中第一个内置源由 defaultSetting 决定）。
const BUILTIN_USER_API_ASSETS: Record<string, number> = {
  // 星海音乐源 v3.2.23
  [BUILTIN_USER_API_IDS[0]]: require('@/resources/userApis/xinghai-3.2.23.userapi') as number,
  // 墨澜音乐源 v2.3.8
  [BUILTIN_USER_API_IDS[1]]: require('@/resources/userApis/molan-2.3.8.userapi') as number,
}

const loadAssetText = async(asset: number): Promise<string> => {
  const uri = resolveAssetSource(asset)?.uri
  if (!uri) throw new Error('asset uri not found')
  const res = await fetch(uri)
  return res.text()
}

/**
 * 启动时调用：保证内置音源永远存在。
 * - 列表里没有 → 补回（用户删过、备份覆盖过都会补回）
 * - 脚本与安装包不一致（被备份/同步/其他方式改过）→ 恢复为安装包版本
 * 不触碰当前选中的音源，也不改动其他音源与设置；脚本一致时零写入。
 */
export const ensureBundledUserApis = async() => {
  try {
    const list = await getUserApiList()
    for (const id of BUILTIN_USER_API_IDS) {
      const asset = BUILTIN_USER_API_ASSETS[id]
      if (asset == null) continue
      const script = await loadAssetText(asset)
      const existing = list.find(api => api.id == id)
      // 脚本一致且已关闭更新提示时零写入；旧版本留下的 allowShowUpdateAlert=true 也会被纠正
      if (existing && existing.allowShowUpdateAlert === false && await getUserApiScript(id) == script) continue
      await upsertUserApi(id, script)
    }
  } catch (err: any) {
    console.warn('[userApiBuiltin] inject failed:', err?.message)
  }
}
