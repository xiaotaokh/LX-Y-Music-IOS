import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { Keyboard, StyleSheet, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Input, { type InputProps, type InputType } from '@/components/common/Input'
import { designRadius, designSpacing } from '@/theme/DesignTokens'
import ControlRow from './ControlRow'

interface InputRowProps {
  label: string
  /** 外部值（设置项）：只有它变了才回灌输入框 */
  value: string
  /**
   * 提交时机 = 失焦 / 键盘收起（与 components/InputItem 同一契约，输入过程中不写设置）。
   * 返回值 = 规范化后应显示的最终值，非法输入能立刻回滚成有效值。
   */
  onCommit: (text: string) => string
  /** 是否为卡片内最后一行，最后一行不画分隔线 */
  isLast?: boolean
  keyboardType?: InputProps['keyboardType']
  placeholder?: string
}

// 设置页的「左侧标签 + 右侧输入框」行：与控制页其它行同一行语言（ControlRow 负责
// 标签、间距与发丝分隔线），输入区只留 hairline 描边、不填底色，与「附加选项」
// 等开关行对齐。数值/阈值类短输入用它，长文本（Cookie）仍用 CookieInputCard。
const InputRow = memo(({ label, value, onCommit, isLast = false, keyboardType, placeholder }: InputRowProps) => {
  const theme = useTheme()
  const [text, setText] = useState(value)
  const textRef = useRef(value)
  const inputRef = useRef<InputType>(null)
  const isMountRef = useRef(false)

  const commitRef = useRef(onCommit)
  useEffect(() => {
    commitRef.current = onCommit
  }, [onCommit])

  const saveValue = useCallback(() => {
    const next = String(commitRef.current(textRef.current))
    if (!isMountRef.current) return
    setText(next)
    textRef.current = next
  }, [])

  useEffect(() => {
    isMountRef.current = true
    return () => {
      isMountRef.current = false
    }
  }, [])

  // 键盘收起即提交：用户打完字直接收起键盘时 TextInput 不一定触发 onBlur。
  useEffect(() => {
    const handleKeyboardDidHide = () => {
      if (!inputRef.current?.isFocused()) return
      saveValue()
    }
    const listener = Keyboard.addListener('keyboardDidHide', handleKeyboardDidHide)
    return () => {
      listener.remove()
    }
  }, [saveValue])

  // ⚠️ 只跟随「外部值」同步，依赖里绝不能放 text：输入时本地 text 每敲一个字都变，
  // 而外部 value 要等提交后才更新，effect 一旦被 text 触发就会把刚输入的内容回滚成
  // 旧值（Setting/components/InputItem 里记录过的同一个坑）。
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

  return (
    <ControlRow label={label} isLast={isLast}>
      <View style={[styles.field, { borderColor: theme['c-border-background'] }]}>
        <Input
          ref={inputRef}
          value={text}
          onChangeText={handleChangeText}
          onBlur={saveValue}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor={theme['c-font-label']}
          autoCorrect={false}
          autoCapitalize="none"
          numberOfLines={1}
          style={styles.input}
        />
      </View>
    </ControlRow>
  )
})

InputRow.displayName = 'BasicInputRow'

const styles = createStyle({
  field: {
    // 固定窄宽度：数值类输入不需要吃满行宽，右侧留白让标签有呼吸空间
    width: 110,
    flexDirection: 'row',
    alignItems: 'center',
    height: 32,
    borderRadius: designRadius.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    height: 32,
    paddingLeft: designSpacing.xs,
    textAlign: 'right',
    // iOS 上 TextInput 默认带不透明底色，会盖掉卡片白底，必须显式透明
    backgroundColor: 'transparent',
  },
})

export default InputRow
