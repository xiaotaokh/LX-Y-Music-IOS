import { memo, useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react'
import { View, TouchableOpacity, ScrollView } from 'react-native'
// import { gzip, ungzip } from 'pako'
import { Icon } from '@/components/common/Icon'

import { getSyncHostHistory, removeSyncHostHistory, setSyncHost } from '@/plugins/sync/data'
import Popup, { type PopupType } from '@/components/common/Popup'
import { BorderWidths } from '@/theme'
import Text from '@/components/common/Text'
import { useTheme } from '@/store/theme/hook'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { createStyle } from '@/utils/tools'
import { designSpacing } from '@/theme/DesignTokens'
import Button from '../../components/Button'

type SyncHistoryItem = Awaited<ReturnType<typeof getSyncHostHistory>>[number]

const HistoryListItem = ({
  item,
  index,
  onRemove,
  onSelect,
}: {
  item: SyncHistoryItem
  index: number
  onRemove: (index: number) => void
  onSelect: (index: number) => void
}) => {
  const theme = useTheme()
  const handleSetHost = () => {
    onSelect(index)
    // setHost({
    //   host: item.host,
    //   port: item.port,
    // })
    // setSyncHost({
    //   host: item.host,
    //   port: item.port,
    // })
  }
  const handleRemove = () => {
    onRemove(index)
  }

  return (
    <View style={{ ...styles.listItem, borderBottomColor: theme['c-border-background'] }}>
      <TouchableOpacity style={styles.listName} onPress={handleSetHost}>
        <Text numberOfLines={1}>{item}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleRemove} style={styles.listBtn}>
        {/* 删除图标走 c-600：c-font-label(=c-450) 在白底仅 2.78:1，
            低于非图形元素 3:1 门槛，12pt 的 ✕ 很容易看不见 */}
        <Icon name="remove" color={theme['c-600']} size={12} />
      </TouchableOpacity>
    </View>
  )
}

interface HistoryListProps {
  onSelect: (item: SyncHistoryItem) => void
}
interface HistoryListType {
  show: () => void
}
const HistoryList = forwardRef<HistoryListType, HistoryListProps>(({ onSelect }, ref) => {
  const popupRef = useRef<PopupType>(null)
  const [visible, setVisible] = useState(false)
  const [list, setList] = useState<SyncHistoryItem[]>([])
  // const isUnmountedRef = useRef(true)
  const theme = useTheme()
  const t = useI18n()

  const handleShow = () => {
    popupRef.current?.setVisible(true)
    requestAnimationFrame(() => {
      void getSyncHostHistory().then((historyList) => {
        setList([...historyList])
      })
    })
  }
  useImperativeHandle(ref, () => ({
    show() {
      if (visible) handleShow()
      else {
        setVisible(true)
        requestAnimationFrame(() => {
          handleShow()
        })
      }
    },
  }))

  const handleSelect = useCallback(
    (index: number) => {
      popupRef.current?.setVisible(false)
      onSelect(list[index])
    },
    [list, onSelect],
  )

  const handleRemove = useCallback(
    (index: number) => {
      void removeSyncHostHistory(index)
      const newList = [...list]
      newList.splice(index, 1)
      setList(newList)
    },
    [list],
  )

  return visible ? (
    <Popup ref={popupRef} title={t('setting_sync_history_title')}>
      <ScrollView style={styles.list}>
        {list.length ? (
          list.map((item, index) => (
            <HistoryListItem
              item={item}
              index={index}
              onRemove={handleRemove}
              key={item}
              onSelect={handleSelect}
            />
          ))
        ) : (
          // 空态提示走 c-600（浅底 4.29:1 / 深底 5.60:1），原 c-font-label 看不清
          <Text style={styles.tipText} color={theme['c-600']}>
            {t('setting_sync_history_empty')}
          </Text>
        )}
      </ScrollView>
    </Popup>
  ) : null
})

export default memo(({ setHost }: { setHost: (host: string) => void }) => {
  const t = useI18n()
  const isEnableSync = useSettingValue('sync.enable')
  const listRef = useRef<HistoryListType>(null)

  const showPopup = () => {
    listRef.current?.show()
  }

  const handleSelect = (item: SyncHistoryItem) => {
    setHost(item)
    void setSyncHost(item)
  }

  return (
    <>
      <View style={styles.btn}>
        {/* 与其它设置页动作按钮统一为「无底色 + 描边」形态 */}
        <Button variant="outline" compact disabled={isEnableSync} onPress={showPopup}>
          {t('setting_sync_history')}
        </Button>
      </View>
      <HistoryList ref={listRef} onSelect={handleSelect} />
    </>
  )
})

const styles = createStyle({
  btn: {
    flexDirection: 'row',
    marginBottom: designSpacing.lg,
  },
  tipText: {
    textAlign: 'center',
    marginTop: designSpacing.sm,
  },
  list: {
    flexShrink: 1,
    flexGrow: 0,
    paddingHorizontal: designSpacing.md,
    paddingBottom: designSpacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: designSpacing.xs,
    paddingBottom: designSpacing.xs,
    borderBottomWidth: BorderWidths.normal,
  },
  listName: {
    flex: 1,
  },
  listBtn: {
    padding: designSpacing.xs,
  },
})
