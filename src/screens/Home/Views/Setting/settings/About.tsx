import { memo, useEffect, useState } from 'react'
import { StyleSheet, View, TouchableOpacity } from 'react-native'

import { createStyle, openUrl } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { designSpacing, designTypography } from '@/theme/DesignTokens'
import Text from '@/components/common/Text'
import { getVersionInfo } from '@/utils/nativeModules/utils'
import SettingsCard from './Basic/components/SettingsCard'

// package.json 里的 version 只是打包时的快照，可能与实际安装包不一致，仅作原生读取失败时的兜底
const getFallbackVersion = (): string => {
  try {
    // RN 环境的 process 由 metro polyfill，globalData 启动时已写入 versions.app。
    // （@types/node 的 ProcessVersions 带 string 索引签名，这里已无需 @ts-expect-error 压制。）
    return process.versions?.app ?? ''
  } catch {
    return ''
  }
}

// 「关于」页。
//
// 视觉语言对齐「基本设置 / 主题设置 / 搜索设置 / 下载设置」：内容收进
// SettingsCard（白底 + 轻阴影 + 圆角），不再是一串裸 View 段落 + Section 外边距。
// 段落结构（版本 / 开源 / 致谢）与全部文案、外链保持原样。
//
// ⚠️ scripts/sim-about-text.js 守护本页文案：以下必须原样保留（拼平后精确匹配）——
//   「当前版本：」「本软件(LX-Y Music)完全免费，代码已开源。开源地址：」
//   「致谢」「本软件基于以下上游项目构建，在此致以诚挚的感谢：」
//   以及外链 URL 字面量；同时不得出现 QQ 群 / 防骗 / 纯净那六段旧文案。
//   脚本的反例变异锚点是下面「致谢」块的这两行缩进写法（sim-about-text.js 的
//   ANCHOR 常量），调整 JSX 缩进或结构时须同步更新该锚点。
export default memo(() => {
  const theme = useTheme()
  // 当前安装包的版本号：优先读运行中的主包（CI 构建时按日期注入，如 20260926）
  const [version, setVersion] = useState(getFallbackVersion())
  useEffect(() => {
    void getVersionInfo().then((v) => {
      if (v) setVersion(v)
    })
  }, [])
  const openHomePage = () => {
    void openUrl('https://github.com/1970905901/LX-Y-Music-IOS#readme')
  }
  const openUpstreamIos = () => {
    void openUrl('https://github.com/Q-1515/lx-music-mobile/tree/ios-adaptation')
  }
  const openUpstreamDebug = () => {
    void openUrl('https://github.com/WalnutBai/lx-lxwalnut-music-mobile/tree/main-debug')
  }

  const textLinkStyle = {
    ...styles.link,
    textDecorationLine: 'underline',
    color: theme['c-primary-font'],
  } as const

  return (
    <SettingsCard
      // 「当前版本：xxx」整行作为卡片标题（与内置卡头同款：15 号加粗 + 下方 hairline 分隔）。
      // ⚠️ 必须用 header 形态把文案写在 JSX children 里，不能写成 title="当前版本：…" 字符串属性：
      //   sim-about-text.js 是「剥掉 JSX 标签再拼平」比对 kept-text 的，属性字符串会被一起剥没，
      //   换成 title 属性会让「当前版本：」判定缺失、契约新增一条 FAIL。
      header={(
        <View
          style={[
            styles.header,
            { borderBottomColor: theme['c-border-background'] },
          ]}
        >
          <Text size={15} style={styles.headerTitle} color={theme['c-font']}>
            当前版本：<Text style={styles.headerVersion}>{version || '未知'}</Text>
          </Text>
        </View>
      )}
    >
      <View style={styles.part}>
        <Text style={{ ...styles.text, color: theme['c-font'] }}>本软件(LX-Y Music)完全免费，代码已开源。开源地址：</Text>
        <TouchableOpacity onPress={openHomePage}>
          <Text style={textLinkStyle}>https://github.com/1970905901/LX-Y-Music-IOS</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.part}>
        <Text style={styles.boldText}>致谢</Text>
        <Text style={{ ...styles.text, color: theme['c-font'] }}>
          本软件基于以下上游项目构建，在此致以诚挚的感谢：
        </Text>
        <TouchableOpacity onPress={openUpstreamIos}>
          <Text style={textLinkStyle}>Q-1515/lx-music-mobile (ios-adaptation)</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={openUpstreamDebug}>
          <Text style={textLinkStyle}>WalnutBai/lx-lxwalnut-music-mobile (main-debug)</Text>
        </TouchableOpacity>
      </View>
    </SettingsCard>
  )
})

const styles = createStyle({
  // 卡头：与 SettingsCard 内置卡头同规格（md 水平内边距 + sm 垂直内边距 + hairline 分隔）
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: designSpacing.md,
    paddingVertical: designSpacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    flex: 1,
    fontWeight: '700',
  },
  // 版本号：卡头内用等宽观感的粗体（不额外放大字号，保持标题行高）
  headerVersion: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  // 卡内一段：段落之间留设计间距；最后一段的下边距由卡片自身的 marginBottom 兜底
  part: {
    marginBottom: designSpacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  text: {
    fontSize: designTypography.body,
    lineHeight: 24,
  },
  link: {
    fontSize: designTypography.body,
    lineHeight: 24,
  },
  boldText: {
    fontSize: designTypography.body,
    fontWeight: 'bold',
    lineHeight: 24,
  },
})
