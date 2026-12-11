declare module '*.jpg' {
  const asset: number
  export default asset
}

declare module '*.png' {
  const asset: number
  export default asset
}

// 内置自定义源脚本（metro 静态资源，运行时读文本导入）
declare module '*.userapi' {
  const asset: number
  export default asset
}
