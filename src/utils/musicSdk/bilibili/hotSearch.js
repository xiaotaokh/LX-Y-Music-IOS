import { httpFetch } from '../../request'

// B 站官方热搜（综合榜，B 站无独立音乐热搜接口）：
// https://api.bilibili.com/x/web-interface/search/square → data.trending.list[].keyword
export default {
  _requestObj: null,
  async getList(retryNum = 0) {
    if (this._requestObj) this._requestObj.cancelHttp()
    if (retryNum > 2) return Promise.reject(new Error('try max num'))

    const _requestObj = httpFetch('https://api.bilibili.com/x/web-interface/search/square?limit=10', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.90 Safari/537.36',
        referer: 'https://www.bilibili.com/',
      },
    })
    const { body, statusCode } = await _requestObj.promise
    if (statusCode != 200 || body.code !== 0) throw new Error('获取热搜词失败')
    return { source: 'bilibili', list: this.filterList(body.data?.trending?.list ?? []) }
  },
  filterList(rawList) {
    return rawList.map((item) => item.keyword).filter(Boolean)
  },
}
