import { type ImageSourcePropType } from 'react-native'
import { getUserTheme, saveUserTheme } from '@/utils/data'
import themes from '@/theme/themes/themes'
import settingState from '@/store/setting/state'
import themeState from '@/store/theme/state'
import { isUrl } from '@/utils'
import { privateStorageDirectoryPath } from '@/utils/fs'
import chinaInkImage from './images/china_ink.jpg'
import jqbgImage from './images/jqbg.jpg'
import landingMoonImage from './images/landingMoon2.png'
import myzcbgImage from './images/myzcbg.jpg'
import xnklImage from './images/xnkl.png'

export const BG_IMAGES = {
  'china_ink.jpg': chinaInkImage as ImageSourcePropType,
  'jqbg.jpg': jqbgImage as ImageSourcePropType,
  'landingMoon.png': landingMoonImage as ImageSourcePropType,
  'myzcbg.jpg': myzcbgImage as ImageSourcePropType,
  'xnkl.png': xnklImage as ImageSourcePropType,
} as const

let userThemes: LX.Theme[]
export const getAllThemes = async() => {
  userThemes ??= await getUserTheme()
  return {
    themes,
    userThemes,
    dataPath: privateStorageDirectoryPath + '/theme_images',
  }
}

export const saveTheme = async(theme: LX.Theme) => {
  const targetTheme = userThemes.find((t) => t.id === theme.id)
  if (targetTheme) Object.assign(targetTheme, theme)
  else userThemes.push(theme)
  await saveUserTheme(userThemes)
}

export const removeTheme = async(id: string) => {
  const index = userThemes.findIndex((t) => t.id === id)
  if (index < 0) return
  userThemes.splice(index, 1)
  await saveUserTheme(userThemes)
}

export type LocalTheme = (typeof themes)[number]
type ColorsKey = keyof LX.Theme['config']['themeColors']
const varColorRxp = /^var\((.+)\)$/

/**
 * 「底色透明度」滑杆拖到最透明时，内容底允许达到的最小 alpha（可读性下限）。
 *
 * 为什么不给 0：内容底（c-content-background）承载全软件的正文，完全透明会让
 * 设置项标题、列表文字直接压在背景图上，对比度崩掉导致无法阅读。
 * 0.35 = 能明显看到背景图，同时正文仍然清晰。
 */
const MIN_CONTENT_BG_ALPHA = 0.35

/**
 * 把已有颜色改写为指定 alpha（0~1），用于「底色透明度」。
 * 与 applyOpacity 的区别：applyOpacity 是在原 alpha 上**叠加**比例，而这里要的是
 * **直接设定**最终 alpha。
 * 只处理 rgb/rgba/#rrggbb(#rrggbbaa) 三类主题色格式，其余原样返回。
 * ⚠️ 入参不是字符串时直接返回（自定义主题可能缺某个令牌，避免 undefined.trim 崩溃）。
 */
const withAlpha = (color: string, alpha: number): string => {
  if (typeof color != 'string') return color
  const ratio = Math.min(Math.max(alpha, 0), 1)
  const rgba = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[\d.]+\s*)?\)$/.exec(color)
  if (rgba) return `rgba(${rgba[1]}, ${rgba[2]}, ${rgba[3]}, ${ratio.toFixed(2)})`
  const hex = /^#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?$/.exec(color.trim())
  if (hex) return `#${hex[1]}${Math.round(ratio * 255).toString(16).padStart(2, '0')}`
  return color
}

export const buildActiveThemeColors = (theme: LX.Theme): LX.ActiveTheme => {
  let bgImg: ImageSourcePropType | undefined
  if (theme.isCustom) {
    if (theme.config.extInfo['bg-image']) {
      theme.config.extInfo['bg-image'] = isUrl(theme.config.extInfo['bg-image'])
        ? theme.config.extInfo['bg-image']
        : `${privateStorageDirectoryPath}/theme_images/${theme.config.extInfo['bg-image']}`
    }
  } else {
    const extInfo = (theme as LocalTheme).config.extInfo
    if (extInfo['bg-image']) {
      bgImg = BG_IMAGES[extInfo['bg-image']]
    }
  }

  theme.config.extInfo = { ...theme.config.extInfo }

  for (const [k, v] of Object.entries(theme.config.extInfo)) {
    if (!v.startsWith('var(')) continue
    (theme.config.extInfo as any)[k] = theme.config.themeColors[v.replace(varColorRxp, '$1') as ColorsKey]
  }

  const activeTheme: LX.ActiveTheme = {
    id: theme.id,
    name: theme.name,
    isDark: theme.isDark,
    ...theme.config.themeColors,
    ...theme.config.extInfo,
    'c-font': theme.config.themeColors['c-850'],
    'c-font-label': theme.config.themeColors['c-450'],
    'c-primary-font': theme.config.themeColors['c-primary'],
    'c-primary-font-hover': theme.config.themeColors['c-primary-alpha-300'],
    'c-primary-font-active': theme.config.themeColors['c-primary-dark-100-alpha-200'],
    'c-primary-background': theme.config.themeColors['c-primary-light-400-alpha-700'],
    'c-primary-background-hover': theme.config.themeColors['c-primary-light-300-alpha-800'],
    'c-primary-background-active': theme.config.themeColors['c-primary-light-100-alpha-800'],
    'c-primary-input-background': theme.config.themeColors['c-primary-light-400-alpha-700'],
    'c-button-font': theme.config.themeColors['c-primary-alpha-100'],
    'c-button-font-selected': theme.config.themeColors['c-primary-dark-100-alpha-100'],
    'c-button-background': theme.config.themeColors['c-primary-light-400-alpha-700'],
    'c-button-background-selected': theme.config.themeColors['c-primary-alpha-600'],
    'c-button-background-hover': theme.config.themeColors['c-primary-light-300-alpha-600'],
    'c-button-background-active': theme.config.themeColors['c-primary-light-100-alpha-600'],
    'c-list-header-border-bottom': theme.config.themeColors['c-primary-alpha-900'],
    'c-content-background': theme.config.themeColors['c-primary-light-1000'],
    'c-border-background': theme.config.themeColors['c-primary-light-100-alpha-700'],
    'c-liked': theme.config.extInfo['c-liked']!,
    'bg-image': bgImg,
  }

  // 「底色透明度」：控制全软件所有**内容底**（设置页整张列表卡、SettingsCard、
  // 搜索/歌单/发现/每日推荐、弹层、Modal 等）的透明程度，让用户设置的背景图能透出来。
  // 统一作用于 c-content-background（派生自 c-primary-light-1000，原本是不透明纯色，
  // 浅色主题为纯白、深色主题为 rgb(49,49,49)），全项目 38 个文件 58 处一起跟随。
  //
  // 语义就是字面意思：**值越大越透明**。
  //   0   → 内容底 alpha 1.00，完全不透明（出厂默认，保持原有外观）
  //   100 → 内容底 alpha 0.35，最透明（背景图最明显）
  //
  // 存储值与界面显示值完全相同（不做取反），所以 SliderRow 不传 invertValue。
  // 值直接映射到 [MIN_CONTENT_BG_ALPHA, 1] 的线性区间：
  //   若写成 alpha = 1 - 值/100 再夹到下限，会有 35 格行程全部撞在下限上、
  //   拖动毫无反馈；线性重映射能让整段滑竿每一格都有效。
  //
  // ⚠️ 下限 0.35 是**可读性保护**：内容底承载全软件正文（设置项标题、列表文字），
  // 完全透明会让文字直接压在花哨背景图上导致对比度崩溃。
  //
  // 未设置（旧版本无该键 → NaN）时保持主题自带，外观不变。
  const cardOpacity = Number(settingState.setting['theme.cardOpacity'])
  if (Number.isFinite(cardOpacity)) {
    // cardOpacity 就是透明度百分比：0 = 不透明，100 = 最透明
    const transparency = Math.min(Math.max(cardOpacity, 0), 100)
    const contentAlpha =
      1 - (transparency / 100) * (1 - MIN_CONTENT_BG_ALPHA)
    activeTheme['c-content-background'] =
      withAlpha(activeTheme['c-content-background'], contentAlpha)
  }

  if (theme.isDark) {
    activeTheme['c-primary-font-active'] = activeTheme['c-000']
  }

  return activeTheme
}

// const copyTheme = (theme: LX.Theme): LX.Theme => {
//   return {
//     ...theme,
//     config: {
//       ...theme.config,
//       extInfo: { ...theme.config.extInfo },
//       themeColors: { ...theme.config.themeColors },
//     },
//   }
// }
// type IDS = LocalTheme['id']
export const getTheme = async() => {
  // fs.promises.readdir()
  const shouldUseDarkColors = themeState.shouldUseDarkColors
  // let themeId = settingState.setting['theme.id'] == 'auto'
  //   ? shouldUseDarkColors
  //     ? settingState.setting['theme.darkId']
  //     : settingState.setting['theme.lightId']
  //   // : 'china_ink'
  //   : settingState.setting['theme.id']
  let themeId: string
  if (settingState.setting['common.isAutoTheme'] && shouldUseDarkColors) {
    // 跟随系统 + 系统当前为深色 → black
    themeId = 'black'
  } else if (
    !settingState.setting['common.isAutoTheme'] &&
    settingState.setting['common.isDarkMode']
  ) {
    // 不跟随系统 + 手动开启深色模式 → black
    themeId = 'black'
  } else {
    // 其他情况使用用户选定的浅色主题
    themeId = settingState.setting['theme.id']
  }
  // themeId = 'naruto'
  // themeId = 'pink'
  // themeId = 'black'
  let theme: LocalTheme | LX.Theme | undefined = themes.find((theme) => theme.id == themeId)
  if (!theme) {
    userThemes = await getUserTheme()
    theme = userThemes.find((theme) => theme.id == themeId)
    if (!theme) {
      themeId =
        settingState.setting['theme.id'] == 'auto' && shouldUseDarkColors ? 'black' : 'green'
      theme = themes.find((theme) => theme.id == themeId) as LX.Theme
    }
  }

  return theme
}
