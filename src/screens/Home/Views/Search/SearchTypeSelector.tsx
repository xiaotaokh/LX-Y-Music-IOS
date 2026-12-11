import { useEffect, useMemo, useState } from 'react'
import { TouchableOpacity, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { type SearchType } from '@/store/search/state'
import { useI18n } from '@/lang'
import Text from '@/components/common/Text'
import { SvgIcon } from '@/components/common/SvgIcon'
import { useTheme } from '@/store/theme/hook'
import { getSearchSetting } from '@/utils/data'
import { designSpacing } from '@/theme/DesignTokens'

const SEARCH_TYPE_LIST = ['music', 'songlist', 'singer', 'album'] as const

// 二级分类图标（对应设计稿：音符 / 列表 / 人形 / 唱片）
const TYPE_ICONS: Record<SearchType, string> = {
  music: 'music-note',
  songlist: 'list',
  singer: 'artist',
  album: 'album-disc',
}

export default () => {
  const t = useI18n()
  const theme = useTheme()
  const [type, setType] = useState<SearchType>('music')

  useEffect(() => {
    void getSearchSetting().then((info) => {
      setType(info.type)
    })

    const handleTypeChange = (newType: SearchType) => {
      setType(newType)
    }
    global.app_event.on('searchTypeChanged', handleTypeChange)
    return () => {
      global.app_event.off('searchTypeChanged', handleTypeChange)
    }
  }, [])

  const list = useMemo(() => {
    return SEARCH_TYPE_LIST.map((type) => ({ label: t(`search_type_${type}`), id: type }))
  }, [t])

  const handleTypeChange = (type: SearchType) => {
    setType(type)
    global.app_event.searchTypeChanged(type)
  }

  // 不再给整行铺白色圆角底：分类胶囊直接浮在页面背景上（用户要求去掉这行背景），
  // 每个胶囊各自带圆角底与描边，选中态 = 主题色浅底 + 主题色描边 + 主题色文字；
  // 未选中 = 卡片白底 + 边框色，保证在背景图上也看得清。
  // 间距由 item 的 marginRight 提供，末项不补右间距。
  return (
    <View style={styles.container}>
      {list.map((item, index) => {
        const isActive = type == item.id
        const color = isActive ? theme['c-primary'] : theme['c-font-label']
        return (
          <TouchableOpacity
            style={[
              styles.item,
              index === list.length - 1 ? styles.itemLast : null,
              {
                backgroundColor: isActive
                  ? theme['c-primary-light-900-alpha-200']
                  : theme['c-content-background'],
                borderColor: isActive ? theme['c-primary'] : theme['c-border-background'],
              },
            ]}
            key={item.id}
            onPress={() => {
              handleTypeChange(item.id)
            }}
          >
            <View style={styles.itemLabelRow}>
              <SvgIcon name={TYPE_ICONS[item.id]} size={16} color={color} />
              <Text
                style={{
                  ...styles.buttonText,
                  color: isActive ? theme['c-primary'] : theme['c-font'],
                }}
                size={14}
              >
                {item.label}
              </Text>
            </View>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = createStyle({
  // 二级分类：每个分类是一枚独立胶囊（图标 + 文案，选中主题色描边 + 浅底），
  // 不再共用一整条白色容器。整体按内容宽度居左，从 24pt 对齐线开始。
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 36,
    paddingHorizontal: designSpacing.sm,
    marginRight: designSpacing.xs,
    borderRadius: 999,
    borderWidth: 1,
  },
  itemLast: {
    marginRight: 0,
  },
  itemLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    marginLeft: 6,
    fontWeight: '600',
  },
})
