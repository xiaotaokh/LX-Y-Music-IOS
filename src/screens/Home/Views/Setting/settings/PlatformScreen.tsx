import { memo } from 'react'

import WyCookie from './Basic/WyCookie'
import TxCookie from './Basic/TxCookie'
import KgCookie from './Basic/KgCookie'
import SerpApiKey from './Basic/SerpApiKey'
import WebLoginBtn from './Basic/WebLoginBtn'
import SonglistCacheSync from './Basic/SonglistCacheSync'

// 平台设置页（Cookie / API Key / 平台登录 / 歌单缓存同步）。
//
// 视觉语言对齐「基本设置」「主题设置」：白底 + hairline 描边 + 柔和投影的圆角卡片
// （CookieInputCard / SettingsCard 同一套 token），不再用旧的 Section + 裸 InputItem。
//
// 自上而下与设计稿一致：
//   1. 网易云音乐 Cookie   —— 独立白卡（标题 + 输入区 + 粘贴）
//   2. QQ音乐 Cookie       —— 同上
//   3. 酷狗音乐 Cookie     —— 同上
//   4. SerpApi API Key     —— 同上（无粘贴入口）
//   5. 三个平台登录药丸     —— 品牌色浅底一行（网易红 / QQ 蓝 / 酷狗蓝）
//   6. COOKIE 歌单缓存与同步 —— 卡头 ⟳ + ⓘ 说明 + 三行「状态徽标 + 刷新歌单」
//   7. 全部同步            —— 实心主题色按钮
//
// ⚠️ 第 6 项的行文案与刷新提示字符串是 scripts/sim-playlist-cache-sync.js 的结构
//    不变量锚点，改动前先跑 `npm run sim`。
// ⚠️ 登录弹窗（WebLoginManager 等）挂在 SettingDetail 页面视图树内，本页只负责触发
//    global.app_event.show*WebLogin()，不要在这里挂弹窗。
export default memo(() => {
  return (
    <>
      <WyCookie />
      <TxCookie />
      <KgCookie />
      <SerpApiKey />
      <WebLoginBtn />
      <SonglistCacheSync />
    </>
  )
})
