import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { LXM_FILE_EXT_RXP } from '@/config/constant'
import ChoosePath, { type ChoosePathType } from '@/components/common/ChoosePath'
import { selectFile, shareFile, temporaryDirectoryPath } from '@/utils/fs'
import { toast } from '@/utils/tools'
import { log } from '@/utils/log'
import { handleExportList, handleExportListToFile, handleImportList } from './actions'

export interface SelectInfo {
  // listInfo: LX.List.MyListInfo
  // selectedList: LX.Music.MusicInfo[]
  // index: number
  // listId: string
  // single: boolean
  action: 'import' | 'export'
}
const initSelectInfo = {}

// export interface ListImportExportProps {
//   // onRename: (listInfo: LX.List.UserListInfo) => void
//   // onImport: (index: number) => void
//   // onExport: (listInfo: LX.List.MyListInfo) => void
//   // onSync: (listInfo: LX.List.UserListInfo) => void
//   // onRemove: (listInfo: LX.List.MyListInfo) => void
// }
export interface ListImportExportType {
  import: () => void
  export: () => void
}

export default forwardRef<ListImportExportType, {}>((props, ref) => {
  const [visible, setVisible] = useState(false)
  const choosePathRef = useRef<ChoosePathType>(null)
  const selectInfoRef = useRef<SelectInfo>(initSelectInfo as SelectInfo)
  console.log('render import export')

  useImperativeHandle(ref, () => ({
    import() {
      selectInfoRef.current.action = 'import'
      // iOS：导入备份文件使用系统原生文档选择器（UIDocumentPicker）
      if (Platform.OS === 'ios') {
        void selectFile({ extTypes: LXM_FILE_EXT_RXP })
          .then((res) => {
            // 选择器关闭后必须给出结果反馈：拿到文件 → 进入导入流程（内部有
            // 「解析中 / 导入成功 / 导入失败」toast）；没拿到文件 → 明确提示失败，
            // 避免出现「选完文件后什么都没发生」。
            if (res?.data) handleImportList(res.data)
            else toast(global.i18n.t('setting_backup_part_import_list_tip_error'))
          })
          .catch((err: any) => {
            if (err?.code === 'picker_cancelled') return
            // 原生选择器不可用或失败时回退到内置目录浏览器
            if (visible) {
              choosePathRef.current?.show({
                title: global.i18n.t('setting_backup_all_import_desc'),
                dirOnly: false,
                filter: LXM_FILE_EXT_RXP,
              })
            } else {
              setVisible(true)
              requestAnimationFrame(() => {
                choosePathRef.current?.show({
                  title: global.i18n.t('setting_backup_all_import_desc'),
                  dirOnly: false,
                  filter: LXM_FILE_EXT_RXP,
                })
              })
            }
          })
        return
      }
      if (visible) {
        choosePathRef.current?.show({
          title: global.i18n.t('setting_backup_all_import_desc'),
          dirOnly: false,
          filter: LXM_FILE_EXT_RXP,
        })
      } else {
        setVisible(true)
        requestAnimationFrame(() => {
          choosePathRef.current?.show({
            title: global.i18n.t('setting_backup_all_import_desc'),
            dirOnly: false,
            filter: LXM_FILE_EXT_RXP,
          })
        })
      }
    },
    export() {
      selectInfoRef.current.action = 'export'
      // iOS：导出备份使用系统原生分享面板（UIActivityViewController）
      if (Platform.OS === 'ios') {
        toast(global.i18n.t('setting_backup_part_export_list_tip_zip'))
        const tempFile = `${temporaryDirectoryPath}/lx_backup.lxmc`
        void handleExportListToFile(tempFile)
          .then(async() => shareFile(tempFile))
          .then((res) => {
            // 原生在用户关闭分享面板后才 resolve：completed === false 表示用户
            // 在面板中取消了分享，此时不提示「导出成功」；旧原生没有该字段，按成功处理。
            if (res?.completed === false) return
            toast(global.i18n.t('setting_backup_part_export_list_tip_success'))
          })
          .catch((err: any) => {
            if (err?.code === 'file_not_found') {
              toast(global.i18n.t('setting_backup_part_export_list_tip_failed'))
              return
            }
            log.error(err)
            toast(
              global.i18n.t('setting_backup_part_export_list_tip_failed') + ': ' + (err?.message ?? ''),
            )
          })
        return
      }
      if (visible) {
        choosePathRef.current?.show({
          title: global.i18n.t('setting_backup_all_export_desc'),
          dirOnly: true,
          filter: LXM_FILE_EXT_RXP,
        })
      } else {
        setVisible(true)
        requestAnimationFrame(() => {
          choosePathRef.current?.show({
            title: global.i18n.t('setting_backup_all_export_desc'),
            dirOnly: true,
            filter: LXM_FILE_EXT_RXP,
          })
        })
      }
    },
  }))

  const onConfirmPath = (path: string) => {
    switch (selectInfoRef.current.action) {
      case 'import':
        handleImportList(path)
        break
      case 'export':
        handleExportList(path)
        break
    }
  }

  return visible ? <ChoosePath ref={choosePathRef} onConfirm={onConfirmPath} /> : null
})
