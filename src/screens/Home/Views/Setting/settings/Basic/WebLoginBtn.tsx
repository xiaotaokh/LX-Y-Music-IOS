import { memo, useMemo } from 'react'
import { View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { SvgIcon } from '@/components/common/SvgIcon'
import { designSpacing } from '@/theme/DesignTokens'
import Button from '../../components/Button'

// 设计稿给每个平台一个品牌色，不跟随主题色（网易红 / QQ 蓝 / 酷狗蓝）。
// 与设置首页 SETTING_ITEM_META 同一手法：固定色 + 透明度生成浅色底。
const LOGIN_ITEMS = [
  { key: 'wy', label: '网易登录', icon: 'music-note', color: '#E5534B' },
  { key: 'tx', label: 'QQ登录', icon: 'chat', color: '#3B82F6' },
  { key: 'kg', label: '酷狗登录', icon: 'letter-k', color: '#4A90D9' },
] as const

// 平台登录入口：三个品牌色描边药丸 + 品牌色图标（对齐设计稿）。
// 文字用正文色而非品牌色：品牌色在白卡上只有 3.3~3.7:1，13pt 字号看不清；
// 颜色识别交给图标与描边（非图形元素门槛是 3:1，达标）。
// 点击行为与原实现完全一致，仍走 global.app_event.show*WebLogin()，
// 对应的 WebView 登录弹窗挂在 SettingDetail 页面视图树内（见该文件注释）。
export default memo(() => {
  const theme = useTheme()

  const handlePress = useMemo(() => {
    const map: Record<(typeof LOGIN_ITEMS)[number]['key'], () => void> = {
      wy: () => { (global.app_event as any).showWebLogin() },
      tx: () => { (global.app_event as any).showTxWebLogin() },
      kg: () => { (global.app_event as any).showKgWebLogin() },
    }
    return map
  }, [])

  return (
    <View style={styles.content}>
      {LOGIN_ITEMS.map((item) => (
        <Button
          key={item.key}
          variant="tint"
          tint={item.color}
          compact
          onPress={handlePress[item.key]}
        >
          <View style={styles.btnInner}>
            <SvgIcon name={item.icon} size={15} color={item.color} />
            <Text size={13} style={styles.label} color={theme['c-font']}>
              {item.label}
            </Text>
          </View>
        </Button>
      ))}
    </View>
  )
})

const styles = createStyle({
  content: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: designSpacing.sm,
    // 与上方卡片、下方分组保持卡片间距
    marginBottom: designSpacing.lg,
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  label: {
    fontWeight: '600',
  },
})
