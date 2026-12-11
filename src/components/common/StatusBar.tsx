import { useTheme } from '@/store/theme/hook'
import { Platform, StatusBar as RNStatusBar } from 'react-native'

const StatusBar = function() {
  const theme = useTheme()
  // iOS 的状态栏由 react-native-navigation 按页面管理；RN 的 StatusBar 组件
  // 每次渲染都会把样式推给原生 RCTStatusBarManager，在 UIViewControllerBased
  // StatusBarAppearance=YES 的工程里会触发断言红屏（Debug），这里直接不渲染。
  if (Platform.OS === 'ios') return null
  const statusBarStyle = theme.isDark ? 'light-content' : 'dark-content'
  return (
    <RNStatusBar backgroundColor="rgba(0,0,0,0)" barStyle={statusBarStyle} translucent={true} />
  )
}

// currentHeight 在 iOS 恒为 0 且无人使用（统一走 SizeView 的 StatusBarManager 校准），
// 仅保留 setBarStyle 供主题切换时同步系统状态栏样式。
// iOS 的状态栏由 react-native-navigation 按页面管理（Info.plist 中
// UIViewControllerBasedStatusBarAppearance 为 YES，RN 旧式 API 在 iOS 上无效，
// Debug 下还会触发 RCTStatusBarManager 断言导致红屏），这里在 iOS 上置空。
StatusBar.setBarStyle = Platform.OS === 'ios' ? () => {} : RNStatusBar.setBarStyle

export default StatusBar
