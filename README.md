# Sandbox

星盒沙箱（包名 `com.nebula.sandbox`）的**界面重做 + 功能增强版**。

> 当前发布版本：**1.1.11**（`versionCode 22`）
> 本仓库只维护当前版本，旧版本不再分发。

## 下载

| 文件 | 适用 |
| --- | --- |
| [Sandbox_1.1.11-mod.apk](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox_1.1.11-mod.apk) | Android 7.0 及以上 |
| [模块系统设计文档](docs/modules/README.md) | 在线浏览 |
| [模块系统文档 zip](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox%E6%A8%A1%E5%9D%97%E7%B3%BB%E7%BB%9F%E8%AE%BE%E8%AE%A1%E6%96%87%E6%A1%A3_1.1.11.zip) | 下载离线包 |

- APK SHA-256：`b1b08086fe2f40ebbc5092f96133b28f5ef2525f0f9c9ae3c4c86901df3d0e9e`
- 文档包 SHA-256：`e9ec6f895771c0d093a5a0f73d58a20e655039e1b3ffe6e00c6c1d2062d0cc05`
- 签名证书 SHA-256：`36178baaeb6c95b508a46bdf11fb51cda3420a72fe425c350c66c695a34fba6b`

装之前可以先核对一下签名，确认不是别人二次打包的：

```bash
apksigner verify --print-certs Sandbox_1.1.11-mod.apk
```

## 安装

- 已经在用本仓库 1.1.0 及以上版本：直接覆盖安装，不用卸载，数据会保留。
- 还在 1.0.9 或原版：签名不同，必须先卸载再装（沙箱里的数据会一起没掉，重要文件先导出）。
- 最低 Android 7.0（`minSdk 24`），目标 SDK 28。

## 本版更新

### 测速 / 自检修复

- 修复端口自检、网页质量检测和 Minecraft 延迟检测全部失败的问题。
- 原因是探测类缺少内部线程类，调用时直接抛出 `NoClassDefFoundError`；现已补回并验证。
- 探测等待上限延长到 15 秒，网络较慢时也能等到结果，不会过早判超时。

### 模块系统

- 「更多」页新增「模块」区域，可以打开模块库添加功能，也可以填写名称和指令添加**自定义指令模块**。
- 只要添加过任意模块，底部导航就会在「更多」前多出「模块」按钮；全部移除后自动隐藏。
- 「模块」页集中管理：启用 / 停用、移除、继续添加。
- 内置模块：
  - **实时状态**：运行状态、端口、内网和公网地址、已装版本。
  - **快捷指令**：Minecraft 常用指令一键发送，也支持输入任意控制台指令。
  - **公网巡检**：检测公网地址连通性和延迟，支持每 60 秒自动检测。
  - **沙箱备忘**：每个沙箱单独保存一份备忘录，输入时自动保存。
- 自定义指令模块：添加后点卡片上的「执行」，即可把指令发送到当前 Minecraft 服务端。
- 完整设计和制作说明见 [模块系统设计文档](docs/modules/README.md)，包内附架构图、完整示例和测试脚本。

### 快速联机

- 快速联机改用 **Pinggy** 免费 TCP 中继，不依赖已下线的公共 Bore 服务器。
- App 内嵌轻量 SSH 客户端，直接连接 `a.pinggy.io:443` 建立反向隧道，不需要账号、密钥或额外组件。
- 地址形如 `xxxx-xx-xx-xx-xx.run.pinggy-free.link:45255`，Minecraft「添加服务器」直接填 `域名:端口`。
- 免费中继地址有效期约 60 分钟；到期或掉线后会自动重连并更新地址。
- 只使用 Android 7 及以上系统自带的加密算法，不依赖额外库。

### IPv6 直连

- IPv6 直连需要当前网络拿到全局 IPv6 地址；当前 Wi-Fi 没有检测到全局 IPv6 时生成不了地址属于正常现象。
- 失败提示里会建议改用快速联机（Pinggy 中继），并在网络就绪后自动更新地址。

### 终端

- Minecraft 服务端完全启动、日志输出 `Done (x.xxx s)!` 后，终端会追加一行绿色提示：**服务器启动成功！**
- 重新打开终端拉取历史日志时也会显示这一行。

### 界面与更新

- 整套界面重做，深色科技感风格，不是原版换皮。
- 应用名 **Sandbox**，默认图标「节点」；图标可以在「更多」里自己换。
- 启动时自动检查 GitHub 新版本，有更新会弹窗询问；「更多」页也有「检查更新」入口。
- 更新包由系统下载器下载到手机下载目录，界面显示 `已下载 / 总大小` 和百分比，下载完点「立即安装」拉起安装器。
- 支持「跳过此版本」；检查失败不打扰使用，手动检查会给出失败原因。

### 文件

- 文件「打开位置」按系统版本处理：Android 11 以下直接打开真实目录；11 及以上有 Shizuku 就调起，没有就发起请求。
- 文件菜单支持**下载文件**（文件夹不行），显示 `已下载/总大小` 进度。
- 导出文件采用三段式：有存储权限直接复制；没有就走系统下载目录接口（MediaStore，不需要权限）；都不行才申请权限。
- 导出位置：`Download/Sandbox/<沙箱名>/<相对路径>`。

### 联机与模组

- SakuraFrp 密钥联机、IPv6 直连、公网入口，以及地址不确定时的「盲开」。
- 下载服务器版本时可选择模组加载器。
- 模组搜索支持中英文关键词，可一次选中多个添加到服务器。
- 支持把本地模组文件导入沙箱。
- 模组卡片标出前置模组和冲突提示；世界文件和模组文件夹地址可直接查看、复制。

## 文件保存在哪

| 内容 | 路径 |
| --- | --- |
| 沙箱数据 | `Android/data/com.nebula.sandbox/files/sandboxes/<沙箱名>/` |
| 下载导出的文件 | `Download/Sandbox/<沙箱名>/<相对路径>` |

沙箱本身跑在应用私有目录里，所以读写文件不需要存储权限；只有往公共下载目录导出时才需要（或用 MediaStore 绕过）。

## 从源码构建

仓库里 `assets/` 是当前版本的前端资源，`build/build.sh` 是构建脚本。

```bash
# 1. 反编译原版 APK
apktool d base.apk -o dec

# 2. 替换资源 + 放 smali
cp assets/* dec/assets/

# 3. 构建、对齐、签名
apktool b dec -o out/unsigned.apk
zipalign -p -f 4 out/unsigned.apk out/aligned.apk
apksigner sign --ks your.jks --v1-signing-enabled false \
  --v2-signing-enabled true --v3-signing-enabled true \
  --out Sandbox_1.1.11-mod.apk out/aligned.apk
```

签名私钥不在仓库里。自己构建请换用自己的 key；签名不同，只能卸载重装。

## 模块文档

模块系统的设计、数据结构和开发方式在 [`docs/modules/`](docs/modules/README.md)：

- 设计总览、生命周期与界面规则
- `sb_modules_v1` 数据结构、模块 API 和 DOM 约定
- 新增内置模块的分步教程
- 自定义指令模块用法
- 原生能力扩展、测试构建和常见故障

离线包见 [Sandbox模块系统设计文档_1.1.11.zip](docs/Sandbox模块系统设计文档_1.1.11.zip)。
