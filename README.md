# Sandbox

星盒沙箱（包名 `com.nebula.sandbox`）的**界面重做 + 功能增强版**。

> 当前发布版本：**1.1.20**（`versionCode 31`）
> 本仓库只维护当前版本，旧版本不再分发。

## 下载

| 文件 | 适用 |
| --- | --- |
| [Sandbox_1.1.20-mod.apk](https://github.com/3475507149/Sandbox/releases/latest/download/Sandbox_1.1.20-mod.apk) | Android 7.0 及以上 |

- APK SHA-256：`fc80bf17f354522a02fcdff1e0cf6d28a3cc963e38a73237b48818e58767ce6f`
- 签名证书 SHA-256：`36178baaeb6c95b508a46bdf11fb51cda3420a72fe425c350c66c695a34fba6b`

装之前可以先核对一下签名，确认不是别人二次打包的：

```bash
apksigner verify --print-certs Sandbox_1.1.20-mod.apk
```

## 安装

- 已经在用本仓库 1.1.0 及以上版本：直接覆盖安装，不用卸载，数据会保留。
- 还在 1.0.9 或原版：签名不同，必须先卸载再装（沙箱里的数据会一起没掉，重要文件先导出）。
- 最低 Android 7.0（`minSdk 24`），目标 SDK 28。

## 本版更新

### 打开 App 即启动前台保活（1.1.20）

- `MainActivity.onResume()` 在每次回到前台时检查服务是否运行；未运行时立即启动 `SandboxService`，常驻通知随 App 打开出现，不再依赖服务器是否运行。
- 主界面启动服务时附带 `no_autostart=true`，跳过 `autoStartAll()`，打开 App 不会顺带自动启动沙箱。
- 停止或删除最后一个沙箱时不再关闭 `SandboxService`，保活通知继续保留；服务本身已是运行状态时不会重复拉起。
- 常驻通知文案改为「Sandbox 保活中 / 后台保活已开启，点击返回控制台」。
- Android 13 及以上需要开启通知权限；若面板仍显示「通知权限」未开启，在「更多 → 后台保活」中点「开启通知权限」。

### 修复启用三层保活卡住（1.1.19）

- 「启用 / 关闭三层保活」和无障碍自愈开关改为异步：原生接口立即返回 `pending`，后台线程执行 shell，面板显示进行中并自动轮询刷新，不再冻结 WebView。
- Shizuku 状态增加 `pending`、`pendingKind`、`actionOk`、`actionError`，执行期间跳过同步探测。
- shell 执行改为并发读取 stdout / stderr 并加超时保护，异常时返回明确错误而不是一直等待。
- 看门狗启动后自行写入 PID，修正 `setsid` 分包时误报 `WATCHDOG=0` 的问题；停止时按 PID 和 `/proc/<pid>/cmdline` 校验，移除遍历 `/proc` 的慢操作。

### Shizuku 三层后台保活（1.1.18）

- 「更多 → 后台保活」新增三层保活状态面板：第 1 层 Shizuku 权限写入与看门狗、第 2 层无障碍服务自愈、第 3 层基础保活。
- 第 1 层：除原有电池/后台白名单、inactive、standby bucket、后台联网外，补充 `START_FOREGROUND` / `START_ACTIVITIES_FROM_BACKGROUND` appops 和 `WRITE_SECURE_SETTINGS` 授权，Shizuku 自身包名也写入白名单和活跃分组；保存开关状态，Shizuku 重启或重新授权后自动重放全部设置并重启看门狗，无需重新点启用。
- 第 2 层：新增最小化无障碍服务（不读取屏幕内容）。启用时通过 Shizuku 写入 `enabled_accessibility_services`，保留已有其他无障碍服务；看门狗和 App 自身会检查并补写被系统关闭的服务列表和总开关，可单独关闭。
- 第 3 层：`SandboxService` 声明为 `specialUse` 前台服务；新增进程内巡检线程；Alarm 看门狗从 10 分钟缩短为 5 分钟；`BootReceiver` 新增 `MY_PACKAGE_REPLACED`，开机或更新后恢复服务并触发 Shizuku 重连流程；`RestartReceiver` 每次触发也会补做自愈和重放。
- 新增原生接口 `shizukuA11y("1"|"0")` 单独开关无障碍自愈；`shizukuKeepAlive("1"|"0")` 控制整套三层保活。
- 非 root 的 Shizuku 在重启手机后仍需重新激活；重新连接后会自动重放设置。系统强行停止、部分 ROM 对无障碍设置的限制仍会使对应层失效，第 1、3 层继续兜底。

### Shizuku 增强保活（1.1.17）

- 「更多 → 后台保活」新增「Shizuku 增强保活」面板，内置 Shizuku API 13.1.5。
- 授权后可通过 Shizuku 的 shell/root 权限把 Sandbox 加入 Doze 电池白名单、允许后台运行、关闭 inactive 冻结、设为 active 待机分组，并允许后台联网。
- 启用后在 `/data/local/tmp` 运行独立看门狗；App 进程被系统清理时自动通过前台服务、`RestartReceiver` 或启动界面拉起。
- 可随时在面板中关闭；关闭只停止看门狗，已写入的系统白名单保留。
- 非 root 的 Shizuku 在手机重启后需要重新激活 Shizuku 服务；root 模式会尝试写入 `/data/adb/service.d/nebula_keepalive.sh`，让看门狗随开机启动。

### 文件管理：上传压缩包与可选解压（1.1.16）

- 文件页「文件操作」新增「上传压缩包」，支持 ZIP / TAR / TAR.GZ / TGZ。
- 可选择「仅上传压缩包」或「上传并解压到当前目录」；压缩包保留，同名文件自动改名，避免覆盖。
- 其他格式（如 RAR / 7Z）会提示不支持，原文件不会写入目录。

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
  --out Sandbox_1.1.20-mod.apk out/aligned.apk
```

签名私钥不在仓库里。自己构建请换用自己的 key；签名不同，只能卸载重装。

## 模块文档

本次发布仅包含 APK，不附带 1.1.20 设计文档；仓库 `docs/modules/` 中保留的是 1.1.15 版本的历史文档。
