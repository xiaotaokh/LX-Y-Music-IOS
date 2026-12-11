import { memo, useCallback, useEffect } from 'react'
import CookieManager from '@react-native-cookies/cookies'
import { useI18n } from '@/lang'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { toast } from '@/utils/tools'
import InputCard from './components/InputCard'


const syncCookieToNative = async(cookie: string) => {
  const domain = 'https://music.163.com'
  try {
    await CookieManager.clearAll(true)

    if (cookie) {
      const cookiePairs = cookie.split(';').map(pair => pair.trim())
      for (const pair of cookiePairs) {
        const [name, ...valueParts] = pair.split('=')
        if (name && valueParts.length > 0) {
          await CookieManager.set(domain, {
            name: name.trim(),
            value: valueParts.join('=').trim(),
            domain: '.music.163.com',
            path: '/',
          })
        }
      }
    }
    console.log('Native cookie synchronized successfully.')
  } catch (error) {
    console.error('Failed to sync native cookie:', error)
    toast('Cookie 同步失败，部分请求可能异常', 'long')
  }
}

export default memo(() => {
  const t = useI18n()
  const cookie = useSettingValue('common.wy_cookie')

  const handleChanged = useCallback((val: string) => {
    void syncCookieToNative(val).then(() => {
      updateSetting({ 'common.wy_cookie': val })
    })
  }, [])

  useEffect(() => {
    // 网页登录弹窗拿到 Cookie 后写回设置项
    const handleCookieSet = (cookie: string) => {
      handleChanged(cookie)
    };

    (global.app_event as any).on('wy-cookie-set', handleCookieSet)
    return () => {
      (global.app_event as any).off('wy-cookie-set', handleCookieSet)
    }
  }, [handleChanged])

  return (
    <InputCard
      value={cookie}
      label={t('setting_basic_wy_cookie')}
      onChanged={handleChanged}
      placeholder={t('setting_basic_wy_cookie_placeholder')}
    />
  )
})
