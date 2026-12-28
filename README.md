# Sandbox

星盒沙箱（包名 `com.nebula.sandbox`）的**界面重做 + 功能增强版**。

> 当前发布版本：**1.1.9**（`versionCode 20`）
> 本仓库只维护这一个版本，旧版本不再分发。

## 下载

| 文件 | 适用 |
| --- | --- |
| [Sandbox_1.1.9-mod.apk](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox_1.1.9-mod.apk) | Android 7.0 及以上 |

- APK SHA-256：`477b806851bcdf961561300ba9b5955acad3981320cd127b18219adbbbfb9181`
- 签名证书 SHA-256：`36178baaeb6c95b508a46bdf11fb51cda3420a72fe425c350c66c695a34fba6b`

装之前可以先核对一下签名，确认不是别人二次打包的：

```bash
apksigner verify --print-certs Sandbox_1.1.9-mod.apk
```

## 安装

- 已经在用 1.1.0 及以上版本：直接覆盖安装，不用卸载，数据会保留。
- 还在 1.0.9 或原版：签名不同，必须先卸载再装（沙箱里的数据会一起没掉，重要文件先导出）。
- 最低 Android 7.0（`minSdk 24`），目标 SDK 28。

## 改了什么

### 界面

- 整套界面重做，深色科技感风格，不是原版换皮。
- 应用名 **Sandbox**，默认图标「节点」；图标可以在「更多」里自己换。
- 控制台底部的最新输出按钮改成「刷新」。

### 应用更新

- 启动时自动检查 GitHub 上有没有新版本，有就弹窗询问是否更新；「更多」页也有「检查更新」入口。
- 更新包由系统下载器下载到手机下载目录，界面显示 `已下载 / 总大小` 和百分比，下载完点「立即安装」即可拉起安装器。
- 支持「跳过此版本」；检查失败不会打扰使用，手动检查会给出失败原因。

### 文件

- 文件「打开位置」按系统版本走：Android 11 以下直接打开真实目录；11 及以上有 Shizuku 就调起，
  没有就发起请求。
- 文件的三个点菜单新增**下载文件**（文件夹不行），带实时进度 `已下载/总大小`。
- 1.1.8 修好了「下载文件每次都失败」：改成三段式导出 —— 有存储权限就直接复制，
  没有就走系统的下载目录接口（MediaStore，不需要任何权限），都不行才申请权限。
  保存位置与界面显示一致：`Download/Sandbox/<沙箱名>/<相对路径>`。

### 联机

- SakuraFrp 密钥联机：填访问密钥就能开隧道，不用手动配端口。
- IPv6 直连、公网入口，以及地址不确定时的「盲开」。

### 模组

- 下载服务器版本时可以选择模组加载器。
- 模组搜索支持中英文关键词；可以一次选中多个添加到服务器。
- 支持把本地模组文件导入沙箱。
- 模组卡片底部用红字标出前置模组（并行查询，不会卡列表），并提示模组之间的冲突。
- 世界文件和模组文件夹地址可以直接查看、复制。

## 文件保存在哪

| 内容 | 路径 |
| --- | --- |
| 沙箱数据 | `Android/data/com.nebula.sandbox/files/sandboxes/<沙箱名>/` |
| 下载导出的文件 | `Download/Sandbox/<沙箱名>/<相对路径>` |

沙箱本身跑在应用私有目录里，所以读文件不需要存储权限；只有往公共下载目录导出时才需要（或用 MediaStore 绕过）。

## 从源码构建

仓库里 `assets/` 是 1.1.9 的前端资源（改版界面本体），`build/build.sh` 是构建脚本。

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
  --out Sandbox_1.1.9-mod.apk out/aligned.apk
```

签名私钥不在仓库里（避免任何人拿它做出能被你手机覆盖安装的包）。自己构建请换自己的 key，
签名就会变，只能卸载重装。