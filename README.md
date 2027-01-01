# Sandbox

星盒沙箱（包名 `com.nebula.sandbox`）的**界面重做 + 功能增强版**。

> 当前发布版本：**1.1.21**（`versionCode 32`）
> 本仓库只维护当前版本，旧版本不再分发。

## 下载

| 文件 | 适用 |
| --- | --- |
| [Sandbox_1.1.21-mod.apk](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox_1.1.21-mod.apk) | Android 7.0 及以上 |

- APK SHA-256：`f11a2fe07ccbba3ee8efa3cd59e1e3ed2410f3216dfa723d82dc4f45156edb2a`
- 签名证书 SHA-256：`36178baaeb6c95b508a46bdf11fb51cda3420a72fe425c350c66c695a34fba6b`

装之前可以先核对一下签名，确认不是别人二次打包的：

```bash
apksigner verify --print-certs Sandbox_1.1.21-mod.apk
```

## 安装

- 已经在用本仓库 1.1.0 及以上版本：直接覆盖安装，不用卸载，数据会保留。
- 还在 1.0.9 或原版：签名不同，必须先卸载再装（沙箱里的数据会一起没掉，重要文件先导出）。
- 最低 Android 7.0（`minSdk 24`），目标 SDK 28。

## 本版更新

- 修复应用内更新弹窗反复弹出、跳动的问题。下载进度改为原地刷新，不再周期性重建弹窗；同一版本在本次运行中只自动提示一次，关闭后可从「更多」页手动检查。
- 更新包改由系统下载器选择保存位置，自动避让同名文件，不再依赖公共存储写入权限。
- 下载暂停时显示「等待网络」，并修正各类下载失败原因的提示。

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
  --out Sandbox_1.1.21-mod.apk out/aligned.apk
```

签名私钥不在仓库里。自己构建请换用自己的 key；签名不同，只能卸载重装。

## 模块文档

本次发布仅包含 APK，不附带 1.1.21 设计文档；仓库 `docs/modules/` 中保留的是 1.1.15 版本的历史文档。
