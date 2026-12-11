import { BUILTIN_USER_API_IDS } from '@/config/builtinUserApis'

const defaultSetting: LX.AppSetting = {
  version: '2.0',
  'version.autoCheckUpdate': true,
  'common.isAutoTheme': false,
  'common.isDarkMode': false,
  'common.langId': null,
  // 首次安装默认选中第一个内置音源；已有安装保留用户自己的选择
  'common.apiSource': BUILTIN_USER_API_IDS[0],
  'common.sourceNameType': 'alias',
  'common.shareType': 'system',
  // 默认 false：首次安装启动时弹出协议弹窗（PactModal），同意后写入 true 不再弹出
  'common.isAgreePact': false,
  'common.autoHidePlayBar': true,
  // 「启用竖屏首页横向滚动」设置已移除：首页固定，仅通过底部 tab / 侧边栏切换页面。
  // 该键不再被读取；旧安装里残留的 true 值为死数据，无任何代码引用。
  'common.allowProgressBarSeek': true,
  'common.showBackBtn': false,
  'common.showExitBtn': false,
  'common.wy_cookie': '',
  'common.wy_serpapi_key': '',
  'common.tx_cookie': '',
  'common.kg_cookie': '',
  'common.yt_cookie': '',
  'common.isEnableLog': true,
  'common.isEnableSyncLog': false,
  'common.isEnableUserApiLog': false,
  'common.isEnableWebDAVLog': false,
  'common.isEnableSearchLog': false,
  'common.isEnablePlayerLog': false,
  // 错误日志查看器的显示阈值（条）：原来只是页面内 useState，离开设置页就回到 2000，
  // 用户改过的值不保存。
  'common.logMaxLines': 2000,
  'common.bilibili_multi_page': false,
  'common.quality_show_highest': false,

  'common.navStatus': {
    nav_discovery: true,
    nav_songlist: true,
    nav_top: true,
    nav_love: true,
    nav_daily_rec: true,
    nav_my_playlist: true,
    nav_followed_artists: true,
    nav_subscribed_albums: true,
    nav_webdav: true,
    nav_tx_daily_rec: true,
    nav_play_history: true,
  },

  'common.navOrder': [
    'nav_discovery',
    'nav_search',
    'nav_play_history',
    'nav_songlist',
    'nav_top',
    'nav_love',
    'nav_daily_rec',
    'nav_kg_daily_rec',
    'nav_tx_daily_rec',
    'nav_kg_playlist',
    'nav_tx_playlist',
    'nav_followed_artists',
    'nav_subscribed_albums',
    'nav_my_playlist',
    'nav_webdav',
    'nav_local_download',
    'nav_setting',
  ],

  'common.navFlatOrder': [],

  // 推荐页平台按钮顺序（平台 id 数组）。空数组 = 按默认顺序显示；
  // 排在第一位的平台为进入推荐页时的默认选中平台。
  'common.discoveryPlatformOrder': [],

  'common.sectionExpandedStatus': {
    setting_player: true,
    setting_download: true,
    setting_theme: true,
    setting_sync: true,
    setting_search: true,
    setting_list: true,
    setting_basic: true,
    setting_other: true,
    setting_backup: true,
    setting_about: true,
    setting_version: true,
    setting_basic_nav_menu: true,
    setting_basic_source_user_api: true,
  },

  'player.startupPushPlayDetailScreen': false,
  'player.togglePlayMethod': 'listLoop',
  'player.playQuality': '320k',
  'player.isSavePlayTime': true,
  'player.volume': 1,
  'player.playbackRate': 1,
  'player.cacheLimit': 0,
  'player.timeoutExit': '',
  'player.timeoutExitPlayed': true,
  'player.isAutoCleanPlayedList': false,
  'player.autoSkipOnError': true,
  'player.soundEffect.enabled': false,
  'player.soundEffect.preset': 'none',
  'player.soundEffect.convolution.fileName': '',
  'player.soundEffect.convolution.mainGain': 10,
  'player.soundEffect.convolution.sendGain': 0,
  'player.soundEffect.eq.31': 0,
  'player.soundEffect.eq.62': 0,
  'player.soundEffect.eq.125': 0,
  'player.soundEffect.eq.250': 0,
  'player.soundEffect.eq.500': 0,
  'player.soundEffect.eq.1000': 0,
  'player.soundEffect.eq.2000': 0,
  'player.soundEffect.eq.4000': 0,
  'player.soundEffect.eq.8000': 0,
  'player.soundEffect.eq.16000': 0,
  'player.isHandleAudioFocus': true,
  'player.isEnableAudioPreload': false,
  'player.cacheSize': '1024',
  'player.isEnableAudioOffload': false,
  'player.useNativeFlacPlayer': false,
  'player.isShowLyricTranslation': true,
  'player.isShowLyricRoma': false,
  'player.isShowNotificationImage': true,
  'player.isS2t': true,
  // 启动软件自动播放（前提：启动时恢复出一首「暂停中」的歌曲）
  'player.startupAutoPlay': false,
  // 蓝牙歌词：开 = 把当前歌词行推送到系统媒体信息（控制中心 / 锁屏 / 车机 / 蓝牙音箱
  // 读的都是同一份 MPNowPlayingInfoCenter，artist 字段承载歌词行）；
  // 关 = 只显示歌名·歌手，不推送歌词行。默认开，保持既有行为。
  'player.isShowBluetoothLyric': true,

  'playDetail.isCoverSpin': false,
  'playDetail.style.align': 'center',
  'playDetail.style.miniLyricAlign': 'center',
  'playDetail.style.coverSize': 100,
  'playDetail.style.coverShape': 'circle',
  'playDetail.vertical.style.lrcFontSize': 200,
  'playDetail.horizontal.style.lrcFontSize': 220,
  'playDetail.isShowLyricProgressSetting': true,

  'search.isShowHotSearch': false,
  'search.isShowHistorySearch': true,
  'search.enabledSources': { kw: true, kg: true, tx: true, wy: true, mg: true, bilibili: true, all: true },

  'list.isClickPlayList': false,
  'list.isShowSource': true,
  'list.isShowAlbumName': true,
  'list.isShowInterval': true,
  'list.isSaveScrollLocation': true,
  'list.addMusicLocationType': 'top',
  'list.isAutoSaveDailyRec': true,
  'list.myListVisibility': {},
  'list.isShowCover': true,

  'menu.playLater': true,
  'menu.addTo': true,
  'menu.dislike': true,

  'menu.moveTo': true,
  'menu.changePosition': true,
  'menu.changeSource': true,
  'artistDetail.albumViewMode': 'grid',

  'download.enable': true,
  'download.path': '',
  'download.fileName': '歌名 - 歌手',
  'download.writeLyric': false,
  'download.writeRomaLyric': false,
  'download.writeEmbedLyric': true,
  'download.writeMetadata': true,
  'download.writePicture': true,
  'download.writeAlias': false,
  'download.quality': '128k',

  'sync.enable': false,
  'sync.webdav.enable': false,
  'sync.webdav.syncLists': false,
  'sync.webdav.syncPlayHistory': true,
  'sync.webdav.syncDownloadTasks': true,
  'sync.webdav.url': '',
  'sync.webdav.username': '',
  'sync.webdav.password': '',
  'webdav.downloadPath': '',
  'sync.webdav.path': '/LX_Music/',
  'sync.webdav.lastSyncTimeLists': 0,

  'theme.id': 'green',
  'theme.lightId': 'green',
  'theme.darkId': 'black',
  'theme.dynamicBg': true,
  'theme.blur': 0,
  'theme.fontShadow': false,
  // 「玻璃透明度」（0~100）：存储的是浓度，与界面方向相反：界面值 = 100 - 本值。
  // 默认 60 → 界面显示 40。
  'theme.glassOpacity': 60,
  // 「底色透明度」（0~100）：控制全软件所有**内容底**（设置页整张列表卡、
  // SettingsCard、搜索/歌单/发现/每日推荐、弹层、Modal 等）的透明程度，
  // 让用户设置的背景图能透出来。统一作用于 c-content-background。
  // 语义即字面意思：**值越大越透明**（不做取反，界面显示值 = 存储值）。
  // 0 = 内容底完全不透明（出厂外观，与历史版本一致）。
  // 用户把值调大 → 内容底变透明、背景图透出（100 时内部保留 0.35 下限保证可读）。
  'theme.cardOpacity': 0,
  // 「Tab 栏距离」（0~100）：首页展开态迷你播放器与底部 Tab 栏之间的间距，
  // 100 = 当前间距（手机 12pt / iPad 横屏 8pt），0 = 贴在 Tab 栏上。
  // 与字体大小无关（间距是固定 token），滑杆只在 0~当前值之间缩放。
  'theme.tabBarDistance': 100,
  // 液态玻璃（vendored LiquidGlassKit Metal 折射）开关，仅 iOS 14~26.1 生效；
  // 关闭走系统磨砂。「玻璃透明度」设置只对磨砂形态有意义（见 ThemeScreen）。
  // 26.2+ 强制磨砂（开关已隐藏、消费点门控，2026-09-30 定案）
  'theme.liquidGlass': true,
  'theme.isLandscapeStretch': false,
  // 歌单页封面列数（手机竖屏）：2 / 3 个一排，默认 2。
  // iPad 与大屏仍在 List.tsx 里按可用宽度自适应多列。
  'theme.songlistColumns': 2,
  'theme.customBgPicPath': '',
  // 「背景图片透明度」（0~100）：盖在背景图之上那层白色蒙层的透明度。
  // 语义即字面意思：值越大越透明（蒙层越淡、背景图越清晰），不做取反。
  // PageContent 里用 (100 - 本值) 作为蒙层 opacity：
  //   0   = 蒙层完全不透明，背景图被完全盖住、看不见
  //   100 = 蒙层完全透明，背景图原样清晰显示
  // 默认 85 → 蒙层仅 15% 不透明，背景图基本完整可见。
  'theme.picOpacity': 85,
}

if (new Date().getMonth() < 2) {
  defaultSetting['theme.id'] = 'happy_new_year'
}

export default defaultSetting
