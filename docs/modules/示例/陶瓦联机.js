// 陶瓦联机模块：导入后显示在「我的世界服务器 → 服务设置 → 公网访问」区域最下方
// 需要 Sandbox 1.1.14 或更新版本（APK 内置陶瓦联机原生组件）
export default {
  name: '陶瓦联机',
  icon: 'link',
  tag: 'MC',
  desc: '在服务设置的公网访问区域最下方显示，服务器开启后一键生成邀请码',
  kind: 'terracotta',
  slot: 'server.link',
  provider: 'terracotta'
};
