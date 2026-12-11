import { httpFetch } from '../../request'

// B 站搜索联想：https://s.search.bilibili.com/main/suggest 返回
// result.tag[].value（干净文本）与 .name（带 <em> 高亮标签，不使用）
export default {
  requestObj: null,
  cancelTipSearch() {
    if (this.requestObj && this.requestObj.cancelHttp) this.requestObj.cancelHttp()
  },
  tipSearchBySong(str) {
    this.cancelTipSearch()
    this.requestObj = httpFetch(
      `https://s.search.bilibili.com/main/suggest?term=${encodeURIComponent(str)}&main_ver=v1`,
      {
        headers: {
          'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.90 Safari/537.36',
          referer: 'https://www.bilibili.com/',
        },
      },
    )
    return this.requestObj.promise.then(({ statusCode, body }) => {
      if (statusCode != 200 || body.code != 0) return Promise.reject(new Error('请求失败'))
      return body.result?.tag ?? []
    })
  },
  handleResult(rawData) {
    return rawData.map((info) => info.value).filter(Boolean)
  },
  async search(str) {
    return this.tipSearchBySong(str).then((result) => this.handleResult(result))
  },
}
