import { useCallback, useRef, forwardRef, useImperativeHandle, useState } from 'react'
import { StyleSheet } from 'react-native'
import Input, { type InputType, type InputProps } from '@/components/common/Input'
import { useTheme } from '@/store/theme/hook'

export interface SearchInputProps {
  onChangeText: (text: string) => void
  onSubmit: (text: string) => void
}

export interface SearchInputType {
  setText: (text: string) => void
  // getText: () => string
  focus: () => void
  blur: () => void
}

export default forwardRef<SearchInputType, SearchInputProps>(
  ({ onChangeText, onSubmit }, ref) => {
    // const theme = useTheme()
    const theme = useTheme()
    const [text, setText] = useState('')
    const inputRef = useRef<InputType>(null)

    useImperativeHandle(ref, () => ({
      // getText() {
      //   return text.trim()
      // },
      setText(text) {
        setText(text)
      },
      focus() {
        inputRef.current?.focus()
      },
      blur() {
        inputRef.current?.blur()
      },
    }))

    const handleChangeText = (text: string) => {
      setText(text)
      onChangeText(text.trim())
    }

    // 兜底：输入法组合输入等场景可能漏掉 onChangeText 事件，失焦时用最新文本再同步一次
    const handleBlur = useCallback(() => {
      onChangeText(text.trim())
    }, [onChangeText, text])

    const handleSubmit = useCallback<NonNullable<InputProps['onSubmitEditing']>>(
      ({ nativeEvent: { text } }) => {
        onSubmit(text)
      },
      [onSubmit],
    )

    return (
      <Input
        ref={inputRef}
        placeholder="搜索歌曲、歌手、专辑或歌单"
        placeholderTextColor={theme['c-450']}
        value={text}
        onChangeText={handleChangeText}
        onBlur={handleBlur}
        style={styles.input}
        onSubmitEditing={handleSubmit}
      />
    )
  },
)

const styles = StyleSheet.create({
  input: {
    backgroundColor: 'transparent',
    height: 40,
    borderRadius: 999,
    paddingLeft: 4,
    paddingRight: 10,
    // 设计稿占位文案字号偏大（约 16-17）
    fontSize: 15,
  },
})
