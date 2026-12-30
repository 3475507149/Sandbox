# Sandbox

星盒沙箱（包名 `com.nebula.sandbox`）的**界面重做 + 功能增强版**。

> 当前发布版本：**1.1.15**（`versionCode 26`）
> 本仓库只维护当前版本，旧版本不再分发。

## 下载

| 文件 | 适用 |
| --- | --- |
| [Sandbox_1.1.15-mod.apk](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox_1.1.15-mod.apk) | Android 7.0 及以上 |
| [模块系统设计文档](docs/modules/README.md) | 在线浏览 |
| [模块系统文档 zip](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox-Module-Docs-1.1.15.zip) | 下载离线包 |

- APK SHA-256：`d4270425efdd6329bfb0dc1f6f482b8e511e9db9764e802fc70002d8dd27d2b1`
- 文档包 SHA-256：`1ce58a6556f9a0f2d3904b01d43ae3872a2cd29d164cb097c9ec6304bd80da23`
- 签名证书 SHA-256：`36178baaeb6c95b508a46bdf11fb51cda3420a72fe425c350c66c695a34fba6b`

装之前可以先核对一下签名，确认不是别人二次打包的：

```bash
apksigner verify --print-certs Sandbox_1.1.15-mod.apk
```

## 安装

- 已经在用本仓库 1.1.0 及以上版本：直接覆盖安装，不用卸载，数据会保留。
- 还在 1.0.9 或原版：签名不同，必须先卸载再装（沙箱里的数据会一起没掉，重要文件先导出）。
- 最低 Android 7.0（`minSdk 24`），目标 SDK 28。

## 本版更新

### 陶瓦联机位置调整（1.1.15）

- 陶瓦联机组件移到「我的世界服务器 → 服务设置 → 公网访问」区域最下方，快速联机 / SakuraFrp / IPv6 面板、生成按钮和说明保持在上方。
- 陶瓦联机功能不变：服务器运行时可生成邀请码、复制、重新生成和关闭房间。

### 陶瓦联机支持（1.1.14）

- 新增陶瓦联机原生支持：内置陶瓦原生库、VPN 服务和 `window.Terracotta` 桥接，可生成邀请码、复制、重新生成和关闭房间。
- 局域网广播补充 `[MOTD]`，陶瓦扫描器可以识别沙箱的 Minecraft 服务端端口。
- 陶瓦联机需要另行导入陶瓦联机模块，本次上传不包含该模块文件。

### 导入模块（1.1.13）

- 支持直接选择 `.js` 模块文件或粘贴模块代码，自动提取名称、图标、标签、说明和指令。
- 支持单个模块、数组批量导入，最多 20 个，重复模块自动跳过；只解析数据，不执行脚本。
- 旧版自定义指令模块和 1.1.12 导入模块继续兼容。

### 导入指令模块（1.1.12）

- 「添加模块」改为导入模块，支持单条指令或多按钮指令，并校验重复和格式。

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
  --out Sandbox_1.1.15-mod.apk out/aligned.apk
```

签名私钥不在仓库里。自己构建请换用自己的 key；签名不同，只能卸载重装。

## 模块文档

模块系统的设计、数据结构和开发方式在 [`docs/modules/`](docs/modules/README.md)：

- 设计总览、生命周期与界面规则
- `sb_modules_v1` 数据结构、模块 API 和 DOM 约定
- 新增内置模块的分步教程
- 模块文件格式、导入流程与提取规则
- 原生能力扩展、测试构建和常见故障

离线包见 [Sandbox模块系统设计文档_1.1.15.zip](docs/Sandbox模块系统设计文档_1.1.15.zip)。
