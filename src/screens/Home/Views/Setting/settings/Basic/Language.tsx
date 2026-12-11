import { memo, useMemo, useRef } from 'react'
import { Pressable, View } from 'react-native'
import Svg, { Circle, Ellipse, Line } from 'react-native-svg'

import ControlRow from './components/ControlRow'
import Text from '@/components/common/Text'
import { Icon } from '@/components/common/Icon'
import Menu, { type MenuType, type Menus } from '@/components/common/Menu'
import { useTheme } from '@/store/theme/hook'
import { useI18n, langList } from '@/lang'
import { setLanguage } from '@/core/common'
import { useSettingValue } from '@/store/setting/hook'
import { createStyle } from '@/utils/tools'
import { designSpacing } from '@/theme/DesignTokens'

// 地球图标：IcoMoon 字体里没有该字形，按设计稿手绘
const GlobeIcon = ({ size, color }: { size: number, color: string }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.6" />
    <Ellipse cx="12" cy="12" rx="4" ry="9" stroke={color} strokeWidth="1.4" />
    <Line x1="3" y1="12" x2="21" y2="12" stroke={color} strokeWidth="1.4" />
  </Svg>
)

// 语言行：右侧主题色下拉药丸，点击弹出语言菜单（当前内置语言仅简体中文一项）
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const theme = useTheme()
  const langId = useSettingValue('common.langId')
  const pillRef = useRef<View>(null)
  const menuRef = useRef<MenuType>(null)

  const currentLang = useMemo(() => langList.find((lang) => lang.locale === langId) ?? langList[0], [langId])
  const menus = useMemo<Menus>(() => langList.map((lang) => ({ action: lang.locale, label: lang.name })), [])

  const handlePress = () => {
    pillRef.current?.measureInWindow((x, y, w, h) => {
      menuRef.current?.show({ x, y, w, h })
    })
  }

  const handleMenuPress = ({ action }: { action: string }) => {
    setLanguage(action as typeof langList[number]['locale'])
  }

  const fontColor = theme['c-primary-light-1000']

  return (
    <ControlRow label={t('setting_basic_lang')} isLast={isLast}>
      <Pressable
        ref={pillRef}
        style={[styles.pill, { backgroundColor: theme['c-primary'] }]}
        onPress={handlePress}
        accessibilityRole="button"
      >
        <GlobeIcon size={14} color={fontColor} />
        <Text size={13} style={styles.label} color={fontColor}>
          {currentLang?.name}
        </Text>
        <Icon name="chevron-right" size={11} color={fontColor} style={styles.chevron} />
      </Pressable>
      <Menu ref={menuRef} menus={menus} onPress={handleMenuPress} width={160} />
    </ControlRow>
  )
})

const styles = createStyle({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: designSpacing.sm,
    borderRadius: 10,
  },
  label: {
    fontWeight: '600',
  },
  chevron: {
    transform: [{ rotate: '90deg' }],
  },
})
