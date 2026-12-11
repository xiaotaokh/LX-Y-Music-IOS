import { memo, useCallback } from 'react'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import InputCard from './components/InputCard'

export default memo(() => {
  const serpApiKey = useSettingValue('common.wy_serpapi_key')

  const handleChanged = useCallback((text: string) => {
    updateSetting({ 'common.wy_serpapi_key': text.trim() })
  }, [])

  // 设计稿：API Key 卡片没有粘贴入口（密钥一般手动填入），故关掉粘贴按钮
  return (
    <InputCard
      value={serpApiKey}
      label="SerpApi API Key"
      onChanged={handleChanged}
      placeholder="用于网易云搜索补充 Google 搜索结果"
      showPaste={false}
    />
  )
})
