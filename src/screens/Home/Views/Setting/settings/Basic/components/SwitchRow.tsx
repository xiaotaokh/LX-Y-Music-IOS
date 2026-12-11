import { memo, useMemo } from 'react'
import { StyleSheet, Switch, TouchableOpacity, View } from 'react-native'

import { createStyle, tipDialog } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { Icon } from '@/components/common/Icon'
import { designSpacing } from '@/theme/DesignTokens'

interface SwitchRowProps {
  label: string
  /** 说明文字（灰色小字） */
  description?: string
  value: boolean
  onChange: (value: boolean) => void
  /** 是否为卡片内最后一行，最后一行不画分隔线 */
  isLast?: boolean
  /**
   * 禁用态：标签变次级色、开关变灰且不可点。用于「依赖父开关」的行
   * （如下载设置的「写入别名」需先开「写入标签」）。默认不禁用。
   */
  disabled?: boolean
  /**
   * 帮助说明：标签右侧渲染 ⓘ，点击弹 tipDialog。沿用旧 CheckBoxItem 的
   * helpTitle / helpDesc 契约——播放设置页有六七条上百字的说明（音频卸载、
   * 原生 FLAC、预加载…），摊进行内会把卡片撑满、把开关挤没，故保留弹窗形态。
   */
  helpTitle?: string
  helpDesc?: string
}

// 基本设置页的开关行：加粗标题（+ 灰色说明 / ⓘ 帮助），右侧 iOS 原生开关。
const SwitchRow = memo(({ label, description, value, onChange, isLast = false, disabled = false, helpTitle, helpDesc }: SwitchRowProps) => {
  const theme = useTheme()

  const hasHelp = (helpTitle ?? helpDesc) != null
  const handleShowHelp = useMemo(() => () => {
    void tipDialog({
      title: helpTitle ?? '',
      message: helpDesc,
      btnText: global.i18n.t('understand'),
    })
  }, [helpTitle, helpDesc])

  return (
    <View
      style={[styles.row, !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null]}
    >
      <View style={styles.labelWrap}>
        <View style={styles.labelRow}>
          <Text size={14} style={styles.label} color={disabled ? theme['c-600'] : theme['c-font']} numberOfLines={1}>
            {label}
          </Text>
          {hasHelp
            ? (
              <TouchableOpacity
                style={styles.helpBtn}
                onPress={handleShowHelp}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`${label}的说明`}
              >
                <Icon name="help" size={15} color={theme['c-600']} />
              </TouchableOpacity>
              )
            : null}
        </View>
        {description
          ? (
            // 说明小字走 c-600（浅卡 4.29:1 / 深卡 5.60:1）；
            // c-font-label(=c-450) 在白卡上只有 2.78:1，12pt 看不清
            <Text size={12} style={styles.desc} color={theme['c-600']}>
              {description}
            </Text>
            )
          : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        // 禁用态交给 RN 原生开关自己处理（iOS UISwitch 置灰 + 降透明度 + 不响应点击）
        disabled={disabled}
        trackColor={{ false: theme['c-450'], true: theme['c-primary'] }}
        ios_backgroundColor={theme['c-450']}
      />
    </View>
  )
})

SwitchRow.displayName = 'BasicSwitchRow'

const styles = createStyle({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: designSpacing.sm,
    gap: designSpacing.sm,
  },
  labelWrap: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  label: {
    fontWeight: '400',
    // 标签过长时先截断，把 ⓘ 留在可见区域（开关列宽度固定，不能被挤掉）
    flexShrink: 1,
  },
  helpBtn: {
    // 32×32 触摸区，与旧 CheckBoxItem 的 ⓘ 同规格
    height: 24,
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  desc: {
    marginTop: 2,
    lineHeight: 18,
  },
})

export default SwitchRow
