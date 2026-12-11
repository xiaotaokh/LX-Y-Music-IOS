import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Keyboard, Pressable, StyleSheet, View } from 'react-native'
import Clipboard from '@react-native-clipboard/clipboard'

import { createStyle, toast } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import Input, { type InputType, type InputProps } from '@/components/common/Input'
import { SvgIcon } from '@/components/common/SvgIcon'
import { designRadius, designSpacing } from '@/theme/DesignTokens'

export interface InputCardProps extends Pick<InputProps, 'inputMode' | 'autoCapitalize' | 'autoCorrect' | 'editable' | 'secureTextEntry' | 'maxLength'> {
  /** 卡片标题（设计稿：卡内顶部加粗标题，不再是「标题在输入框里」） */
  label: string
  value: string
  placeholder?: string
  /** 右侧粘贴入口。Cookie / 地址类需要「从剪贴板一键填入」，密码类应关掉 */
  showPaste?: boolean
  /** 失焦 / 收起键盘时提交（与旧 InputItem 同一契约） */
  onChanged: (text: string) => void
  /**
   * - `card`（默认）：独立白卡（平台设置页的 Cookie / API Key，一屏一张）；
   * - `row`：嵌在 SettingsCard 内的「标题 + 输入区」行，自带 hairline 分隔线，
   *   不再画自己的白底/描边/投影/外边距（避免卡中卡）。
   */
  variant?: 'card' | 'row'
  /** `row` 形态下是否为分组内最后一行（最后一行不画分隔线） */
  isLast?: boolean
}

// 设置页的「标题 + 输入框 + 粘贴」白卡（平台 Cookie、WebDAV 连接、同步地址共用）。
//
// 视觉语言对齐基本设置 / 主题设置页：白底 + hairline 描边 + 柔和投影的圆角卡片
// （与 SettingsCard 同一档阴影），卡内是「加粗标题 + 描边输入区」。
// 输入区按用户要求**不填底色**，只靠描边勾出可输入范围。
//
// 提交时机沿用 InputItem 的既有契约：失焦与键盘收起各提交一次，输入过程中
// **不**提交（Cookie 动辄上千字符，逐字写设置 + 同步原生会抖）。
const InputCard = memo(({ label, value, placeholder, showPaste = true, onChanged, inputMode, autoCapitalize = 'none', autoCorrect = false, editable, secureTextEntry, maxLength, variant = 'card', isLast = false }: InputCardProps) => {
  const theme = useTheme()
  const [text, setText] = useState(value)
  const textRef = useRef(value)
  const inputRef = useRef<InputType>(null)

  const onChangedRef = useRef(onChanged)
  useEffect(() => {
    onChangedRef.current = onChanged
  }, [onChanged])

  const saveValue = useCallback(() => {
    onChangedRef.current(textRef.current)
  }, [])

  // 键盘收起即提交（与 InputItem 一致）：用户粘完 / 打完字直接点返回收起键盘时，
  // TextInput 不一定触发 onBlur，漏掉这里会把刚输入的内容丢掉。
  useEffect(() => {
    const handleKeyboardDidHide = () => {
      if (!inputRef.current?.isFocused()) return
      saveValue()
    }
    const keyboardDidHide = Keyboard.addListener('keyboardDidHide', handleKeyboardDidHide)
    return () => {
      keyboardDidHide.remove()
    }
  }, [saveValue])

  // 只跟随「外部值」变化同步输入框（网页登录弹窗拿到 Cookie 后写回设置项）。
  // ⚠️ 依赖里绝不能放 text：输入时本地 text 每敲一个字都变，而外部 value 要等
  // 提交后才更新，这期间 effect 一旦被 text 触发就会把刚输入的内容回滚成旧值
  // （InputItem 里注释记录的同一个坑）。改读 textRef 规避。
  useEffect(() => {
    const newValue = String(value)
    if (newValue === textRef.current) return
    setText(newValue)
    textRef.current = newValue
  }, [value])

  const handleChangeText = useCallback((next: string) => {
    setText(next)
    textRef.current = next
  }, [])

  const handlePaste = useCallback(async() => {
    let clip = ''
    try {
      clip = await Clipboard.getString()
    } catch (err) {
      console.log('[InputCard] 读取剪贴板失败', (err as Error)?.message)
      toast('无法读取剪贴板，请手动粘贴', 'long')
      return
    }
    clip = clip.trim()
    if (!clip) {
      toast('剪贴板为空，请先复制内容', 'long')
      return
    }
    setText(clip)
    textRef.current = clip
    onChangedRef.current(clip)
    toast('已粘贴')
  }, [])

  const fieldStyle = useMemo(() => ({
    borderColor: theme['c-border-background'],
  }), [theme])

  // 占位符不能再用 c-font-label（= c-450，白卡上对比度仅 2.78:1，用户反馈看不清）；
  // c-600 在浅色主题 4.29:1、深色主题 5.60:1，两端都达到可读水平。
  const placeholderTextColor = theme['c-600']

  const isRow = variant === 'row'

  const containerStyle = isRow
    ? [
        styles.row,
        !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null,
      ]
    : [
        styles.card,
        {
          backgroundColor: theme['c-content-background'],
          borderColor: theme['c-border-background'],
        },
      ]

  return (
    <View style={containerStyle}>
      <Text size={15} style={styles.title} color={theme['c-font']}>
        {label}
      </Text>
      <View style={[styles.field, fieldStyle]}>
        <Input
          ref={inputRef}
          value={text}
          onChangeText={handleChangeText}
          onBlur={saveValue}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor}
          autoCorrect={autoCorrect}
          autoCapitalize={autoCapitalize}
          inputMode={inputMode}
          editable={editable}
          secureTextEntry={secureTextEntry}
          maxLength={maxLength}
          numberOfLines={1}
          style={styles.input}
        />
        {showPaste
          ? (
            <Pressable
              style={({ pressed }) => [styles.pasteBtn, pressed ? styles.pasteBtnPressed : null]}
              onPress={() => { void handlePaste() }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`粘贴${label}`}
            >
              <SvgIcon name="paste" size={17} color={theme['c-font']} />
            </Pressable>
            )
          : null}
      </View>
    </View>
  )
})

InputCard.displayName = 'SettingInputCard'

const styles = createStyle({
  card: {
    borderRadius: designRadius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: designSpacing.md,
    paddingTop: designSpacing.md,
    paddingBottom: designSpacing.md,
    marginBottom: designSpacing.lg,
    // 与 SettingsCard / 列表设置页同一档投影
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  title: {
    fontWeight: '700',
    marginBottom: designSpacing.sm,
  },
  // 行内形态：交给父级 SettingsCard 画白底/描边/投影与水平内边距，
  // 本行只负责纵向节奏 + 与上一行之间的 hairline（由 containerStyle 补）。
  row: {
    paddingVertical: designSpacing.md,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    borderRadius: designRadius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingRight: designSpacing.xs,
  },
  input: {
    flex: 1,
    height: 44,
    paddingLeft: designSpacing.sm,
    // iOS 上 TextInput 默认带不透明底色，会盖掉卡片的白底，必须显式透明。
    // 字号不在这里写：Input 内部用 size（默认 14）经 setSpText 缩放，
    // createStyle 不缩放 fontSize，写在这里会把缩放逻辑覆盖成固定值。
    backgroundColor: 'transparent',
  },
  pasteBtn: {
    width: 34,
    height: 34,
    borderRadius: designRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pasteBtnPressed: {
    opacity: 0.5,
  },
})

export default InputCard
