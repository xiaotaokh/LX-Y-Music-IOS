// 随 App 分发的内置音源（脚本见 src/resources/userApis/）。
// 内置音源永远存在、不可删除/修改，且不参与备份导入导出与 WebDAV 同步。
export const BUILTIN_USER_API_IDS: readonly string[] = [
  'user_api_builtin_xinghai',
  'user_api_builtin_molan',
]
