import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

import { createStyle } from '@/utils/tools'
import { useI18n } from '@/lang'
import { useTheme } from '@/store/theme/hook'
import Text from '@/components/common/Text'
import { getTags } from '@/core/songlist'
import { type Source, type TagInfo } from '@/store/songlist/state'
import { designSpacing, designTypography } from '@/theme/DesignTokens'

export interface TagRowsProps {
  onTagChange: (name: string, id: string) => void
}

export interface TagRowsType {
  setSource: (source: Source, activeId: string) => void
}

// 平台标签分组行：每个分组一行（左侧组名 + 竖分隔线 + 横向滚动的标签胶囊），
// 进入页面 / 切换平台直接平铺展示当前平台的全部标签数据（不再有「默认」占位与收起/展开）。
// 点击已选中的标签可再次取消筛选，回到全量歌单。
export default forwardRef<TagRowsType, TagRowsProps>(({ onTagChange }, ref) => {
  const theme = useTheme()
  const t = useI18n()
  const [groups, setGroups] = useState<TagInfo['tags']>([])
  const [activeId, setActiveId] = useState('')
  const prevSource = useRef('')
  const isUnmountedRef = useRef(false)

  useEffect(() => {
    isUnmountedRef.current = false
    return () => {
      isUnmountedRef.current = true
    }
  }, [])

  useImperativeHandle(ref, () => ({
    setSource(source, activeId) {
      setActiveId(activeId)
      if (source == prevSource.current) return
      prevSource.current = source
      setGroups([])
      void getTags(source)
        .then((tagInfo) => {
          if (isUnmountedRef.current) return
          setGroups(
            [
              { name: t('songlist_tag_hot'), list: [...tagInfo.hotTag] },
              ...tagInfo.tags,
            ].filter((group) => group.list.length),
          )
        })
        .catch(() => {
          // 汽水等平台无标签列表（getTags reject），保持空标签即可
        })
    },
  }))

  const handlePress = (name: string, id: string) => {
    // 已选中的标签再次点击 → 取消筛选（当前平台全量歌单）
    const nextId = activeId == id ? '' : id
    setActiveId(nextId)
    onTagChange(nextId ? name : '', nextId)
  }

  return (
    <View style={styles.container}>
      {groups.length ? (
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme['c-content-background'],
              // 卡片描边比通用边框（c-border-background，30%）更淡一档（20%），
              // 避免标签区看起来像一条深色框压在列表上方
              borderColor: theme['c-primary-light-100-alpha-800'],
            },
          ]}
        >
          {groups.map((group, index) => (
            <View
              key={`${group.name}-${index}`}
              style={[
                styles.groupRow,
                index
                  ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme['c-border-background'] }
                  : null,
              ]}
            >
              <Text
                style={styles.groupName}
                size={designTypography.caption}
                color={theme['c-font-label']}
                numberOfLines={1}
              >
                {/* 组名最多展示 3 个字，避免较长的分组名被系统省略成「曲...」 */}
                {group.name.length > 3 ? group.name.slice(0, 3) : group.name}
              </Text>
              <View style={[styles.divider, { backgroundColor: theme['c-border-background'] }]} />
              <ScrollView
                style={styles.groupScroll}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="always"
                contentContainerStyle={styles.groupContent}
              >
                {group.list.map((tag) => {
                  const isActive = activeId == tag.id
                  return (
                    <Pressable
                      key={tag.id}
                      style={[
                        styles.tagButton,
                        { backgroundColor: isActive ? theme['c-primary'] : theme['c-primary-light-900-alpha-300'] },
                      ]}
                      onPress={() => { handlePress(tag.name, tag.id) }}
                    >
                      <Text
                        style={styles.tagText}
                        size={14}
                        color={isActive ? theme['c-primary-light-1000'] : theme['c-font']}
                      >
                        {tag.name}
                      </Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
})

const styles = createStyle({
  container: {
    // 与上方「最热 / 最新」tab 行留出呼吸感（与全局间距节奏一致）
    marginTop: designSpacing.sm,
    // 标签分组区整体收进页面左右内边距内（与标题 / 平台行 / 歌单卡片对齐），
    // 不再横贯到屏幕两缘
    paddingHorizontal: designSpacing.lg,
  },
  // 白色卡片容器：承载全部标签分组行，行分隔线随圆角一起裁剪
  card: {
    borderRadius: 14,
    borderWidth: 1,
    // 卡片上下额外留白，首尾行标签不贴边
    paddingVertical: designSpacing.xs,
    overflow: 'hidden',
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    // 收紧行高：标签区只作筛选入口，尽量避免挤占歌单列表的首屏空间
    paddingVertical: designSpacing.xs,
  },
  // 左侧组名：左对齐（2 字 / 3 字组名的左边缘都在同一条竖线上），
  // 固定宽度保证各行标签横向起点对齐
  groupName: {
    width: 60,
    paddingLeft: designSpacing.sm,
  },
  // 组名与标签之间的竖分隔线
  divider: {
    width: 1,
    height: 14,
    marginRight: designSpacing.sm,
  },
  groupScroll: {
    flexGrow: 1,
    flexShrink: 1,
  },
  groupContent: {
    flexDirection: 'row',
    alignItems: 'center',
    // 卡片右侧留一点呼吸空间，避免滑到末尾时最后一个胶囊贴住边框
    paddingRight: designSpacing.sm,
  },
  tagButton: {
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: designSpacing.sm,
    marginRight: designSpacing.xs,
    borderRadius: 999,
  },
  tagText: {
    textAlign: 'center',
  },
})
