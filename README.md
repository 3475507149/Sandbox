# Sandbox

星盒沙箱（包名 `com.nebula.sandbox`）的**界面重做 + 功能增强版**。

> 当前发布版本：**1.1.22**（`versionCode 33`）
> 本仓库只维护当前版本，旧版本不再分发。

## 下载

| 文件 | 适用 |
| --- | --- |
| [Sandbox_1.1.22-mod.apk](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox_1.1.22-mod.apk) | Android 7.0 及以上 |

- APK SHA-256：`2376c8631c9213b9e288837ce8a0e7802fa987015d33123d4a7e8b38e0ec7e9a`
- 签名证书 SHA-256：`36178baaeb6c95b508a46bdf11fb51cda3420a72fe425c350c66c695a34fba6b`

装之前可以先核对一下签名，确认不是别人二次打包的：

```bash
apksigner verify --print-certs Sandbox_1.1.22-mod.apk
```

## 安装

- 已经在用本仓库 1.1.0 及以上版本：直接覆盖安装，不用卸载，数据会保留。
- 还在 1.0.9 或原版：签名不同，必须先卸载再装（沙箱里的数据会一起没掉，重要文件先导出）。
- 最低 Android 7.0（`minSdk 24`），目标 SDK 28。

## 本版更新

- 修复 Minecraft 服务端启动后，同一 Wi-Fi 下的客户端「多人游戏 → 局域网世界」不自动出现房间的问题。
- 局域网发现包改为按每个可用网络接口分别发送组播、接口广播和受限广播，任意一条发送失败不再影响其他通道；网络切换后会重新枚举接口并恢复广播。
- 增加本机回环单播，并申请 Wi-Fi 组播锁，避免同机客户端因系统组播过滤而看不到房间；广播包改为标准 `[MOTD]...[/MOTD][AD]端口[/AD]` 格式。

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
  --out Sandbox_1.1.22-mod.apk out/aligned.apk
```

签名私钥不在仓库里。自己构建请换用自己的 key；签名不同，只能卸载重装。

## 模块文档

本次发布仅包含 APK，不附带 1.1.22 设计文档；仓库 `docs/modules/` 中保留的是 1.1.15 版本的历史文档。
