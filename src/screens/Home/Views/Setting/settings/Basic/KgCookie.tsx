import { memo, useCallback, useEffect } from 'react'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { toast } from '@/utils/tools'
import { useI18n } from '@/lang'
import InputCard from './components/InputCard'

export default memo(() => {
  const t = useI18n()
  const kgCookie = useSettingValue('common.kg_cookie')

  const handleChanged = useCallback((text: string) => {
    updateSetting({ 'common.kg_cookie': text })
    if (text && text.length > 50) {
      toast(t('setting_basic_kg_cookie') + ' ' + t('saved' as any))
    }
  }, [t])

  useEffect(() => {
    // 网页登录弹窗拿到 Cookie 后写回设置项
    const handleCookieSet = (cookie: string) => {
      updateSetting({ 'common.kg_cookie': cookie })
    };

    (global.app_event as any).on('kg-cookie-set', handleCookieSet)
    return () => {
      (global.app_event as any).off('kg-cookie-set', handleCookieSet)
    }
  }, [])

  return (
    <InputCard
      value={kgCookie}
      label={t('setting_basic_kg_cookie')}
      onChanged={handleChanged}
      placeholder={t('setting_basic_kg_cookie_placeholder')}
    />
  )
})
