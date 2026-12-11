// 仅供类型引用：歌单详情页的 Header 组件已由 index.tsx 内的 ListHeader 实现接管，
// 这里只保留被 index.tsx / MusicList.tsx 引用的 DetailInfo 类型，
// 避免旧实现继续漂移或被误用（历史上这里曾有一套与真正渲染分叉的旧样式）。
export interface DetailInfo {
  name: string
  desc: string
  playCount: string
  imgUrl?: string
  userId?: string | number
  total?: number
}
