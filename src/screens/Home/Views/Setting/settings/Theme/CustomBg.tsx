import { memo } from 'react'
import { StyleSheet, View } from 'react-native'
import { launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { createStyle, toast } from '@/utils/tools'
import Text from '@/components/common/Text'
import { SvgIcon } from '@/components/common/SvgIcon'
import { privateStorageDirectoryPath, mkdir, copyFile, unlink, existsFile } from '@/utils/fs'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'
import { designRadius, designSpacing, designTypography } from '@/theme/DesignTokens'
import Button from '@/components/common/Button'

const BG_PIC_DIR = privateStorageDirectoryPath + '/backgrounds'

// 自定义背景：从相册选一张图作为全软件背景，或清除回主题底色。
//
// 视觉（2026-12 改版）：标题 15pt 加粗 → 状态小字（次级色）→ 两枚胶囊按钮。
//   「选择图片」是主操作：主题色淡底 + 主题色描边 + 左侧手绘图标；
//   「清除背景」是次操作：只用中性描边底，不与主操作抢注意力。
//   两枚按钮都用 designRadius.pill，与「更多主题」胶囊同一套语言。
export default memo(({ isLast = false }: { isLast?: boolean }) => {
  const t = useI18n()
  const theme = useTheme()
  const customBgPath = useSettingValue('theme.customBgPicPath')

  const handleSelectPath = () => {
    void launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 })
      .then(async(response: ImagePickerResponse) => {
        if (response.didCancel || response.errorCode || !response.assets?.length) return

        const asset = response.assets[0]
        const uri = asset.uri
        if (!uri) return

        try {
          await mkdir(BG_PIC_DIR)

          if (customBgPath?.startsWith('file://' + BG_PIC_DIR)) {
            if (await existsFile(customBgPath.replace('file://', ''))) {
              await unlink(customBgPath.replace('file://', ''))
            }
          }
          const rawExt = asset.fileName?.split('.').pop() ??
            uri.split('.').pop()?.split('?')[0] ??
            'jpg'
          const extension = rawExt.toLowerCase()
          const newFileName = `bg_${Date.now()}.${extension}`
          const newPath = `${BG_PIC_DIR}/${newFileName}`
          await copyFile(uri.replace(/^file:\/\//, ''), newPath)
          updateSetting({ 'theme.customBgPicPath': `file://${newPath}` })
          toast('背景设置成功')
        } catch (error: any) {
          console.error('设置背景图片失败:', error)
          toast(`设置背景图片失败: ${error.message}`, 'long')
        }
      })
      .catch((error: any) => {
        console.error('打开相册失败:', error)
        toast(`打开相册失败: ${error.message}`, 'long')
      })
  }

  const handleClearPath = async() => {
    if (customBgPath?.startsWith('file://' + BG_PIC_DIR)) {
      try {
        if (await existsFile(customBgPath.replace('file://', ''))) {
          await unlink(customBgPath.replace('file://', ''))
        }
      } catch (e) {
        console.error('删除旧背景图片失败:', e)
      }
    }
    updateSetting({ 'theme.customBgPicPath': '' })
  }

  return (
    <View
      style={[styles.row, !isLast ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme['c-border-background'] } : null]}
    >
      <Text size={15} style={styles.title} color={theme['c-font']} numberOfLines={1}>
        {t('setting_basic_theme_custom_bg_pic')}
      </Text>
      <Text
        style={styles.status}
        size={designTypography.caption}
        color={theme['c-font-label']}
        numberOfLines={2}
      >
        {customBgPath ? t('setting_basic_theme_custom_bg_picked') : t('setting_basic_theme_custom_bg_none')}
      </Text>
      <View style={styles.btns}>
        {/* 主操作：主题色淡底 + 主题色描边 + 图标 */}
        <Button
          style={[
            styles.pill,
            {
              backgroundColor: theme['c-primary-light-900-alpha-200'],
              borderColor: theme['c-primary-light-1000'],
            },
          ]}
          onPress={handleSelectPath}
          accessibilityLabel={t('setting_basic_theme_custom_bg_select')}
        >
          <SvgIcon name="image-plus" size={17} color={theme['c-primary']} />
          <Text size={15} style={styles.pillLabel} color={theme['c-primary']}>
            {t('setting_basic_theme_custom_bg_select')}
          </Text>
        </Button>
        {/* 次操作：中性描边，无图标 */}
        <Button
          style={[styles.pill, { borderColor: theme['c-border-background'] }]}
          onPress={handleClearPath}
          accessibilityLabel={t('setting_basic_theme_custom_bg_clear')}
        >
          <Text size={15} style={styles.pillLabel} color={theme['c-font-label']}>
            {t('setting_basic_theme_custom_bg_clear')}
          </Text>
        </Button>
      </View>
    </View>
  )
})

const styles = createStyle({
  row: {
    paddingVertical: designSpacing.sm,
  },
  title: {
    fontWeight: '600',
  },
  status: {
    marginTop: 2,
    lineHeight: 18,
  },
  btns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: designSpacing.sm,
    gap: designSpacing.sm,
  },
  pill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: designSpacing.md,
    borderRadius: designRadius.pill,
    borderWidth: 1,
  },
  pillLabel: {
    fontWeight: '600',
  },
})
