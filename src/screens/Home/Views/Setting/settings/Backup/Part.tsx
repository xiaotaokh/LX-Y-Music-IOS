import { memo, useRef } from 'react'

// import { gzip, ungzip } from 'pako'

import { useI18n } from '@/lang'
import SettingsCard from '../Basic/components/SettingsCard'
import ControlRow from '../Basic/components/ControlRow'
import Button from '../../components/Button'
import ListImportExport, { type ListImportExportType } from './ListImportExport'

// 备份与恢复页。
//
// 视觉语言对齐「基本设置」「主题设置」「平台设置」「数据同步」：白底 + hairline 描边 +
// 柔和投影的圆角卡片（SettingsCard / ControlRow 同一套 token），不再用旧的
// Section + SubTitle + 裸按钮行。
//
// 卡内两行（设计稿的「左标签 + 右侧控件」）：
//   1. 导入备份 —— 说明「选择备份文件」      + 右侧「导入」按钮
//   2. 导出备份 —— 说明「选择备份文件保存位置」+ 右侧「导出」按钮
// 说明文字原先是卡外一段游离小字（且误用了「所有数据」的词条 setting_backup_all_tip），
// 现收进对应行的 description，与按钮一一对应，不再单独占位。
//
// ⚠️ 只搬 UI：import / export 仍走 ListImportExport 的同一套 ref 方法，
//    iOS 原生文档选择器 / 分享面板逻辑一行未动（见 ListImportExport.tsx）。
export default memo(() => {
  const t = useI18n()
  const listImportExportRef = useRef<ListImportExportType>(null)

  return (
    <>
      <SettingsCard title={t('setting_backup_part')}>
        <ControlRow
          label={t('setting_backup_part_import_list')}
          description={t('setting_backup_part_import_list_desc')}
        >
          <Button variant="outline" compact onPress={() => listImportExportRef.current?.import()}>
            {t('setting_backup_all_import')}
          </Button>
        </ControlRow>
        <ControlRow
          label={t('setting_backup_part_export_list')}
          description={t('setting_backup_part_export_list_desc')}
          isLast
        >
          <Button variant="outline" compact onPress={() => listImportExportRef.current?.export()}>
            {t('setting_backup_all_export')}
          </Button>
        </ControlRow>
      </SettingsCard>
      {/* <SubTitle title={t('setting_backup_all')}>
        <View style={styles.list}>
          <Button onPress={() => importAndExportData('import', 'all')}>{t('setting_backup_all_import')}</Button>
          <Button onPress={() => importAndExportData('export', 'all')}>{t('setting_backup_all_export')}</Button>
        </View>
      </SubTitle> */}
      <ListImportExport ref={listImportExportRef} />
    </>
  )
})
