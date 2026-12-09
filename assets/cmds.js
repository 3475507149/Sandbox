/* ============================================================
   控制台翻译 + 我的世界指令大全
   ============================================================ */

/* ---------- 1. 控制台翻译 ---------- */

const TR_LEVEL = {
  INFO: '信息', WARN: '警告', ERROR: '错误', FATAL: '致命',
  DEBUG: '调试', TRACE: '跟踪'
};

const TR_THREAD = {
  'Server thread': '服务端线程',
  'Server console handler': '控制台处理',
  'main': '主线程',
  'Render thread': '渲染线程',
  'Netty Server IO': '网络线程',
  'Worker-Main': '工作线程',
  'Chunk IO': '区块读写',
  'pool': '线程池',
  'Linux': '系统',
  'alpine': '系统'
};

/* 每条规则：正则 + 译文（$1..$9 取捕获组） */
const TR_RULES = [
  /* --- 启动阶段 --- */
  [/^Starting minecraft server version (.+)$/i, '正在启动 Minecraft 服务端 $1'],
  [/^Loading properties$/i, '正在读取 server.properties'],
  [/^Default game type: (\w+)$/i, function (m) { return '默认游戏模式：' + trGameMode(m[1]); }],
  [/^Generating keypair(?:\.\.\.)?$/i, '正在生成 RSA 密钥对'],
  [/^Starting Minecraft server on (.+)$/i, '服务端开始监听 $1'],
  [/^Using (\w+) channel type$/i, '网络 IO 使用 $1 模式'],
  [/^Preparing level "(.+)"$/i, '正在加载世界「$1」'],
  [/^Preparing start region for dimension (.+)$/i, '正在预生成出生点区块（$1）'],
  [/^Preparing spawn area: (\d+)%$/i, '出生点生成中：$1%'],
  [/^Time elapsed: (\d+) ms$/i, '耗时 $1 毫秒'],
  [/^Done \(([\d.]+)s\)!? For help, type "?help"?/i, '启动完成（$1 秒）！输入 help 查看指令'],
  [/^You need to agree to the EULA in order to run the server.*$/i, '必须先同意 EULA 才能开服（改 eula.txt 为 eula=true）'],
  [/^Failed to load (?:eula|properties).*$/i, '读取配置文件失败：$1'],
  [/^Default game type/i, '默认游戏模式'],

  /* --- 玩家进出 --- */
  [/^(\S+) joined the game$/i, '玩家 $1 加入了游戏'],
  [/^(\S+) left the game$/i, '玩家 $1 离开了游戏'],
  [/^(\S+) lost connection: (.+)$/i, '玩家 $1 断开连接：$2'],
  [/^(\S+)\[\/([\d.:a-fA-F]+):(\d+)\] logged in with entity id (\d+)/i,
    '玩家 $1（$2:$3）登录成功，实体 ID $4'],
  [/^(\S+) has just earned the achievement \[(.+)\]$/i, '玩家 $1 达成了成就「$2」'],
  [/^(\S+) has made the advancement \[(.+)\]$/i, '玩家 $1 完成了进度「$2」'],
  [/^UUID of player (\S+) is (.+)$/i, '玩家 $1 的 UUID：$2'],
  [/^Disconnecting (\S+) .*$/i, '正在断开玩家 $1'],
  [/^Player (\S+) was kicked: (.+)$/i, '玩家 $1 被踢出：$2'],
  [/^Added (\S+) to the whitelist$/i, '已把 $1 加入白名单'],
  [/^Removed (\S+) from the whitelist$/i, '已把 $1 移出白名单'],
  [/^Whitelist (on|off)$/i, function (m) { return '白名单已' + (m[1].toLowerCase() === 'on' ? '开启' : '关闭'); }],
  [/^Kicked? (\S+): (.+)$/i, '已踢出 $1：$2'],
  [/^Opped (\S+)$/i, '已给 $1 管理员权限（OP）'],
  [/^De-opped (\S+)$/i, '已移除 $1 的管理员权限'],
  [/^Banned (\S+)(?:: (.+))?$/i, '已封禁 $1'],
  [/^Unbanned? (\S+)$/i, '已解封 $1'],

  /* --- 运行期警告 / 错误 --- */
  [/^Can.t keep up! Is the server overloaded\? Running (\d+)ms or (\d+) ticks behind$/i,
    '服务器跟不上！落后 $1 毫秒（$2 tick），可能内存或 CPU 不足'],
  [/^Saving chunks for level '(.+?)'\/(.+)$/i, '正在保存区块：$1 / $2'],
  [/^Saving (?:players|worlds|the game)$/i, '正在保存数据'],
  [/^All dimensions are saved$/i, '所有维度已保存完毕'],
  [/^All chunks are saved$/i, '所有区块已保存完毕'],
  [/^Stopping the server$/i, '正在停止服务器'],
  [/^Stopping server$/i, '正在关闭服务端'],
  [/^ThreadedAnvilChunkStorage.*$/i, '区块存储：处理完成'],
  [/^SERVER IS RUNNING IN OFFLINE\/INSECURE MODE.*$/i, '服务器运行在离线模式（不验证正版账号）'],
  [/^Unable to find spawn biome$/i, '找不到可用的出生点生物群系'],
  [/^Couldn.t (?:load|read|open) (.+)$/i, '无法读取 $1'],
  [/^Failed to (?:load|save|read|write) (.+)$/i, '操作失败：$1'],
  [/^Encountered an unexpected exception$/i, '服务端遇到未预期的异常（下方为堆栈）'],
  [/^java\.lang\.OutOfMemoryError.*$/i, '内存不足：堆空间耗尽，请调大内存或减少模组'],
  [/^java\.lang\.StackOverflowError.*$/i, '栈溢出：通常是死循环或递归过深'],
  [/^Caused by: (.+)$/i, '原因：$1'],
  [/^at ([a-zA-Z0-9_.$]+)\((.+)\)$/i, '调用位置：$1（$2）'],
  [/^Exception in thread "(.+)" (.+)$/i, '线程 $1 抛出异常：$2'],
  [/^java\.net\.BindException: Address already in use.*$/i, '端口已被占用：换一个端口或先关掉占用的程序'],
  [/^java\.net\.BindException: Permission denied.*$/i, '端口绑定被拒绝：端口号太小需要 root'],
  [/^java\.net\.ConnectException: Connection refused.*$/i, '连接被拒绝：目标端口没有在监听'],
  [/^java\.net\.SocketTimeoutException.*$/i, '连接超时：网络不通或对方无响应'],
  [/^Unknown or incomplete command.*$/i, '指令错误或不完整'],
  [/^Unknown command.*$/i, '未知指令'],
  [/^Incorrect argument for command.*$/i, '指令参数不正确'],
  [/^That player does not exist$/i, '该玩家不存在或不在线'],
  [/^You do not have permission to use this command.*$/i, '你没有权限使用这条指令'],

  /* --- HTTP / 站点 --- */
  [/^(GET|POST|PUT|DELETE|HEAD|OPTIONS)\s+(\S+)\s+(\d{3})$/i, function (m) {
    return 'HTTP ' + m[1].toUpperCase() + ' ' + m[2] + ' → ' + m[3] + ' ' + httpText(m[3]);
  }],
  [/^Listening on (?:port )?(\d+)$/i, '正在监听端口 $1'],
  [/^Server started.*$/i, '站点服务已启动'],
  [/^Server stopped.*$/i, '站点服务已停止'],
  [/^Address already in use.*$/i, '端口被占用，换一个端口'],
  [/^Permission denied.*$/i, '权限不足（目标路径不可写或需要 root）'],

  /* --- Linux / proot --- */
  [/^proot warning: (.*)$/i, 'proot 提示：$1'],
  [/^proot info: (.*)$/i, 'proot 信息：$1'],
  [/^execve\((.+)\): No such file or directory$/i, '找不到可执行文件：$1'],
  [/^execve\((.+)\): Permission denied$/i, '没有执行权限：$1'],
  [/^bash: (.+): command not found$/i, '命令不存在：$1'],
  [/^Cannot allocate memory.*$/i, '内存分配失败'],
  [/^No space left on device.*$/i, '存储空间不足'],
  [/^Killed$/i, '进程被系统杀死（通常是内存不足）'],

  /* --- Alpine / apk 包管理 --- */
  [/^\((\d+)\/(\d+)\) Installing ([.\w+-]+) \(([^)]+)\)$/i, '（$1/$2）正在安装 $3（$4）'],
  [/^\((\d+)\/(\d+)\) Upgrading ([.\w+-]+) \(([^)]+)\)$/i, '（$1/$2）正在升级 $3（$4）'],
  [/^\((\d+)\/(\d+)\) Purging ([.\w+-]+)$/i, '（$1/$2）正在卸载 $3'],
  [/^\((\d+)\/(\d+)\) (.+)$/i, '（$1/$2）$3'],
  [/^fetch (\S+)$/i, '下载 $1'],
  [/^Fetching (\S+)$/i, '下载 $1'],
  [/^OK: ([\d.]+ [KMGT]?iB) in (\d+) packages?$/i, '完成：共 $2 个包，占用 $1'],
  [/^OK: (.+)$/i, '完成：$1'],
  [/^ERROR: (.+)$/i, '错误：$1'],
  [/^WARNING: (.+)$/i, '警告：$1'],
  [/^Executing ([\w.-]+)$/i, '正在执行安装脚本 $1'],
  [/^Downloading (.+)$/i, '正在下载 $1'],
  [/^Unpacking (.+)$/i, '正在解压 $1'],
  [/^Verifying (.+)$/i, '正在校验 $1'],
  [/^Installing (.+)$/i, '正在安装 $1'],
  [/^tar: (.+)$/i, '解压失败：$1'],
  [/^mv: (.+)$/i, '移动文件失败：$1'],
  [/^chmod: (.+)$/i, '设置权限失败：$1'],
  [/^Segmentation fault.*$/i, '段错误：程序崩溃'],

  /* --- 隧道 --- */
  [/^cloudflared.*(?:error|failed).*$/i, 'cloudflared 隧道出错（详见下行）'],
  [/^Registered tunnel connection.*$/i, '隧道连接已注册'],
  [/^Connection.*(?:timeout|refused|reset).*$/i, '连接超时或被重置'],
  [/^bore.*(?:error|failed).*$/i, 'bore 中继出错'],
  [/^Listening at (.+)$/i, '隧道地址：$1']
];

function trGameMode(v) {
  const m = { survival: '生存', creative: '创造', adventure: '冒险', spectator: '旁观' };
  return m[String(v).toLowerCase()] || v;
}

function httpText(code) {
  const c = String(code);
  if (c[0] === '2') return '成功';
  if (c === '301' || c === '302' || c === '307' || c === '308') return '跳转';
  if (c === '304') return '未修改';
  if (c === '400') return '请求有误';
  if (c === '401' || c === '403') return '无权限';
  if (c === '404') return '页面不存在';
  if (c === '405') return '方法不允许';
  if (c === '413') return '请求体过大';
  if (c === '429') return '请求过多';
  if (c === '500') return '服务器内部错误';
  if (c === '502' || c === '503') return '上游不可用';
  return '响应';
}

function applyRule(msg) {
  for (let i = 0; i < TR_RULES.length; i++) {
    const m = msg.match(TR_RULES[i][0]);
    if (!m) continue;
    const zh = TR_RULES[i][1];
    if (typeof zh === 'function') return zh(m);
    return zh.replace(/\$(\d)/g, function (_, d) { return m[+d] || ''; });
  }
  return null;
}

/* 返回 { zh, tag } 或 null（无法翻译） */
function translateLog(line) {
  let s = String(line);
  if (!s) return null;
  if (/[\u4e00-\u9fa5]/.test(s)) return null;      // 已经是中文

  let prefix = '';
  const pm = s.match(/^\[([^\]]*)\]\s*\[([^\]]+)\]:\s?([\s\S]*)$/);
  if (pm) {
    const time = pm[1];
    const who = pm[2].split('/');
    const thread = TR_THREAD[who[0]] || who[0];
    const lvl = TR_LEVEL[who[1]] || who[1] || '信息';
    prefix = '[' + time + '] [' + (thread ? thread + '/' : '') + lvl + '] ';
    s = pm[3];
  } else {
    const pm2 = s.match(/^\[([^\]]+)\]:\s?([\s\S]*)$/);
    const pm3 = pm2 ? null : s.match(/^(?:\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*)?\[([A-Za-z][^\]]{0,24})\]\s+([\s\S]*)$/);
    if (pm2) {
      prefix = '[' + (TR_THREAD[pm2[1]] || pm2[1]) + '] ';
      s = pm2[2];
    } else if (pm3) {
      prefix = (pm3[1] ? '[' + pm3[1] + '] ' : '') + '[' + (TR_THREAD[pm3[2]] || pm3[2]) + '] ';
      s = pm3[3];
    }
  }

  const zh = applyRule(s.trim());
  if (!zh) return null;
  return prefix + zh;
}

/* ---------- 2. 我的世界指令大全 ---------- */

/* c 分类 / n 指令 / t 语法 / d 解析 / e 示例 / lv 权限等级 / srv 仅服务端 */
const CMD_CATS = ['全部', '玩家', '世界', '方块与实体', '数据与脚本', '服务器管理', '物品'];

const CMD_BOOK = [
  /* ===== 服务器管理（控制台可直接用，不带 /） ===== */
  { c: '服务器管理', n: '/stop', t: '/stop', d: '保存所有数据并安全关闭服务器。直接断电会丢存档。', e: '/stop', lv: 4, srv: 1 },
  { c: '服务器管理', n: '/save-all', t: '/save-all [flush]', d: '立即把世界写盘。flush 会强制同步磁盘，稍慢但更安全。', e: '/save-all flush', lv: 4, srv: 1 },
  { c: '服务器管理', n: '/save-on', t: '/save-on', d: '恢复自动保存（默认就是开）。', e: '/save-on', lv: 4, srv: 1 },
  { c: '服务器管理', n: '/save-off', t: '/save-off', d: '暂停自动保存。备份或复制存档前用，别忘了再打开。', e: '/save-off', lv: 4, srv: 1 },
  { c: '服务器管理', n: '/list', t: '/list [uuids]', d: '列出在线玩家与人数上限。加 uuids 显示 UUID。', e: '/list', lv: 0, srv: 1 },
  { c: '服务器管理', n: '/op', t: '/op <玩家>', d: '给玩家管理员权限（等级 4），可用全部指令。务必只给信任的人。', e: '/op Steve', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/deop', t: '/deop <玩家>', d: '撤销管理员权限。', e: '/deop Steve', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/kick', t: '/kick <玩家> [原因]', d: '把玩家踢下线，可以再进。', e: '/kick Steve 别刷屏', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/ban', t: '/ban <玩家> [原因]', d: '按名字封禁，进不了服。会写入 banned-players.json。', e: '/ban Steve 破坏建筑', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/ban-ip', t: '/ban-ip <IP|玩家> [原因]', d: '按 IP 封禁，同 IP 都进不来。误封很麻烦，慎用。', e: '/ban-ip 114.114.114.114', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/pardon', t: '/pardon <玩家>', d: '解除名字封禁。', e: '/pardon Steve', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/pardon-ip', t: '/pardon-ip <IP>', d: '解除 IP 封禁。', e: '/pardon-ip 114.114.114.114', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/banlist', t: '/banlist [ips|players]', d: '查看封禁名单。', e: '/banlist players', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/whitelist', t: '/whitelist on|off|add|remove|list|reload', d: '白名单开关与增删。开了之后只有名单里的人能进，适合私人服。', e: '/whitelist add Steve', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/setidletimeout', t: '/setidletimeout <分钟>', d: '无人时多久自动踢出并关服，0 表示不超时。', e: '/setidletimeout 10', lv: 3, srv: 1 },
  { c: '服务器管理', n: '/reload', t: '/reload', d: '重载数据包与部分配置。不会重载 server.properties。', e: '/reload', lv: 4, srv: 1 },
  { c: '服务器管理', n: '/help', t: '/help [指令]', d: '列出所有指令或某条指令的用法。', e: '/help give', lv: 0 },
  { c: '服务器管理', n: '/version', t: '/version', d: 'Paper/Spigot 才有：显示服务端版本。', e: '/version', lv: 0, srv: 1 },
  { c: '服务器管理', n: '/tps', t: '/tps', d: 'Paper/Spigot：最近 1/5/15 分钟 TPS。20 是满分，低于 18 会卡。', e: '/tps', lv: 0, srv: 1 },
  { c: '服务器管理', n: '/mspt', t: '/mspt', d: 'Paper：每 tick 耗时（毫秒）。超过 50ms 就会掉 TPS。', e: '/mspt', lv: 0, srv: 1 },
  { c: '服务器管理', n: '/plugins', t: '/plugins', d: 'Bukkit/Paper：列出已装插件。', e: '/plugins', lv: 0, srv: 1 },

  /* ===== 玩家 ===== */
  { c: '玩家', n: '/gamemode', t: '/gamemode <模式> [玩家]', d: '切换游戏模式：survival 生存 / creative 创造 / adventure 冒险 / spectator 旁观。', e: '/gamemode creative Steve', lv: 2 },
  { c: '玩家', n: '/tp', t: '/tp <目标> <坐标|x y z|玩家> [朝向]', d: '传送。也可以把别人传到自己身边：/tp 玩家 自己。', e: '/tp Steve 0 64 0', lv: 2 },
  { c: '玩家', n: '/spawnpoint', t: '/spawnpoint [玩家] [坐标] [角度]', d: '设置玩家复活点。不填坐标就设在当前位置。', e: '/spawnpoint Steve 0 64 0', lv: 2 },
  { c: '玩家', n: '/setworldspawn', t: '/setworldspawn [坐标] [角度]', d: '设置世界出生点，所有没单独设置复活点的玩家都在这重生。', e: '/setworldspawn 0 64 0', lv: 2 },
  { c: '玩家', n: '/kill', t: '/kill [目标]', d: '杀死实体（玩家会掉物品并回出生点）。', e: '/kill @e[type=zombie]', lv: 2 },
  { c: '玩家', n: '/clear', t: '/clear [玩家] [物品] [最大数量]', d: '清空背包或指定物品。', e: '/clear Steve diamond 10', lv: 2 },
  { c: '玩家', n: '/xp', t: '/xp add <玩家> <数量> [points|levels]', d: '给经验。points 是经验点，levels 是等级。', e: '/xp add Steve 30 levels', lv: 2 },
  { c: '玩家', n: '/effect', t: '/effect give <玩家> <效果> [秒] [等级] [隐藏粒子]', d: '施加状态效果，如 speed、regeneration、night_vision。clear 可清除。', e: '/effect give Steve speed 60 2', lv: 2 },
  { c: '玩家', n: '/enchant', t: '/enchant <玩家> <附魔> [等级]', d: '给手上物品附魔，等级不能超过该附魔上限。', e: '/enchant Steve sharpness 5', lv: 2 },
  { c: '玩家', n: '/give', t: '/give <玩家> <物品> [数量]', d: '给物品。支持 NBT，如自定义名字的剑。', e: '/give Steve diamond_sword 1', lv: 2 },
  { c: '玩家', n: '/tag', t: '/tag <玩家> add|remove|list [标签]', d: '给玩家打标签，供命令方块或数据包判断。', e: '/tag Steve add vip', lv: 2 },
  { c: '玩家', n: '/team', t: '/team add|remove|list|modify|join|leave|empty', d: '管理队伍：名字、颜色、友伤、前缀后缀。', e: '/team add red', lv: 2 },
  { c: '玩家', n: '/advancement', t: '/advancement grant|revoke <玩家> <进度> [条件]', d: '授予或撤销进度（成就）。', e: '/advancement grant Steve only minecraft:story/root', lv: 2 },
  { c: '玩家', n: '/attribute', t: '/attribute <玩家> <属性> get|base|modifier ...', d: '读写移动速度、最大生命等属性。', e: '/attribute Steve minecraft:generic.max_health base set 40', lv: 2 },
  { c: '玩家', n: '/spreadplayers', t: '/spreadplayers <中心> <间距> <范围> <同队> <玩家>', d: '把玩家随机分散到一片区域，常用于开局或小游戏。', e: '/spreadplayers 0 0 10 100 false @a', lv: 2 },
  { c: '玩家', n: '/trigger', t: '/trigger <计分板> [add|set] [值]', d: '让普通玩家触发计分板，配合命令方块做小游戏。需要先启用。', e: '/trigger start', lv: 0 },
  { c: '玩家', n: '/ride', t: '/ride <目标> mount|dismount [载具]', d: '让实体骑上另一个实体 / 下车。', e: '/ride @e[type=cow,limit=1] mount @p', lv: 2 },
  { c: '玩家', n: '/transfer', t: '/transfer <主机> <端口> [玩家]', d: '1.20.2+ 把玩家转到另一个服务器，像 BungeeCord 的跳服。', e: '/transfer play.example.com 25565', lv: 3 },
  { c: '玩家', n: '/publish', t: '/publish [端口]', d: '单人存档开局域网，聊天栏显示连接地址。', e: '/publish 25565', lv: 4 },

  /* ===== 世界 ===== */
  { c: '世界', n: '/time', t: '/time set|add|query <值>', d: '设置或查询时间。set day / night / noon / midnight，也可写 tick 数。', e: '/time set day', lv: 2 },
  { c: '世界', n: '/weather', t: '/weather clear|rain|thunder [秒]', d: '切换天气并可选持续时长。', e: '/weather thunder 600', lv: 2 },
  { c: '世界', n: '/difficulty', t: '/difficulty <peaceful|easy|normal|hard>', d: '设置游戏难度。和平难度下怪物不生成。', e: '/difficulty hard', lv: 2 },
  { c: '世界', n: '/gamerule', t: '/gamerule <规则> [值]', d: '改世界规则：keepInventory 死亡不掉落、doDaylightCycle 时间流动、mobGriefing 怪物破坏方块等。', e: '/gamerule keepInventory true', lv: 2 },
  { c: '世界', n: '/seed', t: '/seed', d: '显示世界种子。', e: '/seed', lv: 2 },
  { c: '世界', n: '/worldborder', t: '/worldborder set|add|get|center|damage|warning|shrink <值>', d: '世界边界：大小、中心、越界伤害。', e: '/worldborder set 2000', lv: 2 },
  { c: '世界', n: '/forceload', t: '/forceload add|remove|query <区块>', d: '强制加载区块，红石机器离远了也能转。很吃内存。', e: '/forceload add 0 0 15 15', lv: 2 },
  { c: '世界', n: '/locate', t: '/locate structure|biome|poi <名称>', d: '定位最近的建筑或群系，如 village、stronghold、ancient_city。', e: '/locate structure minecraft:village', lv: 2 },

  /* ===== 方块与实体 ===== */
  { c: '方块与实体', n: '/setblock', t: '/setblock <坐标> <方块> [replace|keep|destroy]', d: '在指定位置放一个方块，会覆盖原来的。', e: '/setblock 0 64 0 minecraft:stone', lv: 2 },
  { c: '方块与实体', n: '/fill', t: '/fill <起点> <终点> <方块> [模式] [替换目标]', d: '批量填充长方体。模式：replace 替换 / keep 只填空 / hollow 空心 / outline 只描边 / destroy 破坏式。', e: '/fill 0 60 0 10 70 10 minecraft:glass hollow', lv: 2 },
  { c: '方块与实体', n: '/clone', t: '/clone <起点> <终点> <目标> [masked|replace] [force|move|normal]', d: '复制一块区域到别处，做建筑模板很方便。', e: '/clone 0 60 0 10 70 10 20 60 0', lv: 2 },
  { c: '方块与实体', n: '/summon', t: '/summon <实体> [坐标] [NBT]', d: '生成生物或实体。带 NBT 可以定制血量、名字、装备。', e: '/summon zombie 0 64 0 {CustomName:"\\"守卫\\""}', lv: 2 },
  { c: '方块与实体', n: '/particle', t: '/particle <粒子> [坐标] [范围] [速度] [数量]', d: '播粒子特效，做特效和提示很好用。', e: '/particle minecraft:flame 0 64 0 0.2 0.2 0.2 0.01 30', lv: 2 },
  { c: '方块与实体', n: '/place', t: '/place feature|jigsaw|structure|template <名称> [坐标]', d: '直接放置结构或地物，如村庄、要塞。', e: '/place structure minecraft:village_plains 0 64 0', lv: 2 },
  { c: '方块与实体', n: '/data', t: '/data get|merge|modify|remove <目标> <路径> [NBT]', d: '读写方块/实体/储物箱的 NBT 数据，进阶指令的核心。', e: '/data get entity @p Health', lv: 2 },
  { c: '方块与实体', n: '/execute', t: '/execute as|at|positioned|if|unless|store|run ...', d: '指令的“管道”：改变执行者/位置/条件后再 run。做条件判断全靠它。', e: '/execute as @a at @s run say 我在自己脚下说话', lv: 2 },
  { c: '方块与实体', n: '/random', t: '/random value|roll <范围> [sequence]', d: '生成随机数或随机结果，可存进计分板。', e: '/random value 1..6', lv: 2 },
  { c: '方块与实体', n: '/tick', t: '/tick freeze|step|query|rate', d: '1.20.3+ 冻结/单步/调速服务器 tick，调试红石神器。', e: '/tick rate 10', lv: 3 },

  /* ===== 数据与脚本 ===== */
  { c: '数据与脚本', n: '/function', t: '/function <命名空间:函数> [参数]', d: '运行数据包里的 .mcfunction 文件，一条命令跑一整套。', e: '/function mypack:start', lv: 2 },
  { c: '数据与脚本', n: '/schedule', t: '/schedule function <函数> <时间> [append|replace]', d: '定时执行函数，比如每天刷一次怪。', e: '/schedule function mypack:tick 1d', lv: 2 },
  { c: '数据与脚本', n: '/scoreboard', t: '/scoreboard objectives|players <操作> ...', d: '计分板：记分、做经济系统、控制显示位置。', e: '/scoreboard objectives add money dummy 金币', lv: 2 },
  { c: '数据与脚本', n: '/datapack', t: '/datapack enable|disable|list [名称]', d: '启用/停用数据包。', e: '/datapack list', lv: 3 },
  { c: '数据与脚本', n: '/bossbar', t: '/bossbar add|set|get|remove <ID> ...', d: '顶部 Boss 血条，可当进度条或提示条用。', e: '/bossbar add raid "突袭进度"', lv: 2 },
  { c: '数据与脚本', n: '/title', t: '/title <玩家> title|subtitle|actionbar|times|clear|reset ...', d: '屏幕大标题、副标题、动作栏文字。', e: '/title @a title {"text":"欢迎","color":"gold"}', lv: 2 },
  { c: '数据与脚本', n: '/tellraw', t: '/tellraw <玩家> <JSON文本>', d: '发送带颜色、可点击的富文本。', e: '/tellraw @a {"text":"点我","color":"aqua","clickEvent":{"action":"run_command","value":"/spawn"}}', lv: 2 },
  { c: '数据与脚本', n: '/return', t: '/return <值> | run <指令> | fail', d: '1.20.2+ 在函数里提前返回一个值，供 execute store 使用。', e: '/return run data get entity @s Health', lv: 2 },
  { c: '数据与脚本', n: '/jfr', t: '/jfr start|stop [参数]', d: '开启 JFR 性能采样，排查卡顿用。生成的文件在 debug 目录。', e: '/jfr start', lv: 4 },
  { c: '数据与脚本', n: '/debug', t: '/debug start|stop|function <函数>', d: '调试模式，记录性能数据到 debug 文件夹。', e: '/debug start', lv: 3 },

  /* ===== 聊天与声音 ===== */
  { c: '玩家', n: '/say', t: '/say <内容>', d: '以服务器名义发一条公屏消息。', e: '/say 五分钟后重启', lv: 2 },
  { c: '玩家', n: '/tell', t: '/tell <玩家> <内容>', d: '私聊（/msg、/w 同义）。', e: '/tell Steve 来一下', lv: 0 },
  { c: '玩家', n: '/me', t: '/me <动作>', d: '以第三人称描述动作，如 *Steve 挥了挥手。', e: '/me 正在挖矿', lv: 0 },
  { c: '玩家', n: '/playsound', t: '/playsound <声音> <声道> <玩家> [坐标] [音量] [音高]', d: '播放音效，可指定只给某个人听。', e: '/playsound minecraft:entity.player.levelup master @a', lv: 2 },
  { c: '玩家', n: '/stopsound', t: '/stopsound <玩家> [声道] [声音]', d: '停止正在播放的音效。', e: '/stopsound @a', lv: 2 },

  /* ===== 物品 ===== */
  { c: '物品', n: '/item', t: '/item replace|modify|copy <目标> <槽位> ...', d: '直接改容器或玩家背包里的物品，不用手动给。', e: '/item replace entity @p armor.head with minecraft:diamond_helmet', lv: 2 },
  { c: '物品', n: '/loot', t: '/loot give|insert|spawn|replace <目标> loot <战利品表>', d: '按战利品表发东西，比如开箱、钓鱼奖励。', e: '/loot give @a loot minecraft:chests/simple_dungeon', lv: 2 },
  { c: '物品', n: '/recipe', t: '/recipe give|take <玩家> <配方>', d: '解锁或锁定配方书里的配方。', e: '/recipe give @a *', lv: 2 }
];
