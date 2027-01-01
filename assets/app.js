/* Sandbox · 前端逻辑（底部导航版） */
'use strict';

/* ================= 常量 ================= */

const TYPES = {
  web: { name: '动态网站', short: 'WEB', chip: 'web', desc: '模板渲染 · SQLite · JSON API，可做留言板、表单收集、小型后台' },
  mc:  { name: 'Minecraft', short: 'MC',  chip: 'mc',  desc: 'Java 版服务端 · 自动安装 OpenJDK · 一键联机' }
};

const STATUS = { stopped: '已停止', starting: '启动中', running: '运行中', installing: '安装中', error: '异常' };

const NAV_BASE = [
  { id: 'overview', label: '概览' },
  { id: 'server',   label: '服务' },
  { id: 'files',    label: '文件' },
  { id: 'console',  label: '终端' },
  { id: 'more',     label: '更多' }
];

const NAV_ICO = { overview: 'grid', server: 'server', files: 'folder', console: 'terminal', modules: 'puzzle', more: 'moreV' };

/* 已添加模块时，「模块」页签自动出现在「更多」前面 */
function navItems() {
  const items = [];
  NAV_BASE.forEach(function (n) {
    if (n.id === 'more' && installedModules().length) items.push({ id: 'modules', label: '模块' });
    items.push(n);
  });
  return items;
}

const ICONS = {
  grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2"/>',
  server: '<rect x="3" y="4" width="18" height="6.5" rx="2"/><rect x="3" y="13.5" width="18" height="6.5" rx="2"/><path d="M7 7.2h.01M7 16.8h.01"/>',
  folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2.5h6.5A2.5 2.5 0 0 1 21 10v7.5A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9.5l2.8 2.8L7 15.1M12.5 15.4h4"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  moreV: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
  power: '<path d="M12 3v8"/><path d="M6.1 6.3a8 8 0 1 0 11.8 0"/>',
  chevDown: '<path d="M6 9.5l6 6 6-6"/>',
  chevRight: '<path d="M9.5 6l6 6-6 6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 6.2A2.2 2.2 0 0 0 12.8 4H5.2A2.2 2.2 0 0 0 3 6.2v7.6A2.2 2.2 0 0 0 5.2 16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  upload: '<path d="M12 16V4"/><path d="M7.5 8.5L12 4l4.5 4.5"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4.5V11h-6.2"/>',
  trash: '<path d="M4 7h16"/><path d="M9.5 7V4.8A.8.8 0 0 1 10.3 4h3.4a.8.8 0 0 1 .8.8V7"/><path d="M6.5 7l.9 12.2a1.8 1.8 0 0 0 1.8 1.7h5.6a1.8 1.8 0 0 0 1.8-1.7L17.5 7"/>',
  link: '<path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.3-2.3a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.3 2.3a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5S14.4 18.1 12 20.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5z"/>',
  wifi: '<path d="M4 9.5a13 13 0 0 1 16 0"/><path d="M6.8 13.2a9 9 0 0 1 10.4 0"/><path d="M9.6 16.8a5 5 0 0 1 4.8 0"/><circle cx="12" cy="20" r="1"/>',
  play: '<path d="M8 5.2v13.6L19 12z"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 6.5l3 3"/>',
  file: '<path d="M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M13.5 3v5.5H19"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2.6"/><circle cx="8.4" cy="10" r="1.5"/><path d="M20.4 16.4l-4.5-4.3-3.1 3-2.1-1.9-3.5 3.3"/>',
  book: '<path d="M4 5.4A2.4 2.4 0 0 1 6.4 3H19v15.4H6.6A2.6 2.6 0 0 0 4 21z"/><path d="M4 18.4A2.6 2.6 0 0 1 6.6 16H19"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  external: '<path d="M13 5h6v6"/><path d="M19 5l-8 8"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.2M12 17.4h.01"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  box: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4.2 7.4L12 11.6l7.8-4.2"/><path d="M12 11.6V21"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5V5.5"/><path d="M8 7h7M8 11h5"/>',
  phone: '<rect x="6.5" y="3" width="11" height="18" rx="2.6"/><path d="M10.5 5.5h3"/>',
  battery: '<rect x="3" y="7.5" width="15" height="9" rx="2.2"/><path d="M20.5 11v2"/>',
  bell: '<path d="M6 9.5a6 6 0 0 1 12 0c0 3.6 1.2 5 1.8 5.6H4.2C4.8 14.5 6 13.1 6 9.5z"/><path d="M10 18.5a2 2 0 0 0 4 0"/>',
  rocket: '<path d="M12 3.5c3 2.2 4.6 5.4 4.6 9.2L12 16.5l-4.6-3.8c0-3.8 1.6-7 4.6-9.2z"/><path d="M9 16.5V20M15 16.5V20M12 19.5V22"/>',
  send: '<path d="M4.5 11.5L20 4.5l-4.5 15.5-3.2-6.2z"/><path d="M12.3 13.8L20 4.5"/>',
  shield: '<path d="M12 3.2l7 2.6v5.6c0 4.2-2.8 7.4-7 9.4-4.2-2-7-5.2-7-9.4V5.8z"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>',
  download: '<path d="M12 3.8v10.4"/><path d="M7.6 10l4.4 4.4L16.4 10"/><path d="M4.5 16.6v1.9c0 .9.7 1.6 1.6 1.6h11.8c.9 0 1.6-.7 1.6-1.6v-1.9"/>',
  puzzle: '<path d="M10 4.5a2 2 0 1 1 4 0V6h3a1 1 0 0 1 1 1v3h-1.5a2 2 0 1 0 0 4H18v3a1 1 0 0 1-1 1h-3v-1.5a2 2 0 1 0-4 0V18H7a1 1 0 0 1-1-1v-3h1.5a2 2 0 1 0 0-4H6V7a1 1 0 0 1 1-1h3z"/>'
};

function icon(name, cls) {
  return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    + 'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
}

/* ================= 模组 / 插件中文名对照 =================
   用于中文关键词搜英文模组：输入「机械动力」会按 create 去搜。
   表里只放常见条目，命中不到时退回到原文搜索。 */
var CN_DICT = [
  /* 优化 / 客户端 */
  ['钠', 'sodium'], ['锂', 'lithium'], ['磷', 'phosphor'], ['铟', 'indium'],
  ['铷', 'rubidium'], ['镁', 'magnesium'], ['氙', 'xenon'], ['嵌入', 'embeddium'],
  ['星光', 'starlight'], ['实体剔除', 'entityculling'], ['内存泄漏修复', 'memoryleakfix'],
  ['配方缓存', 'ferritecore'], ['快速加载', 'immediatelyfast'], ['区块加载优化', 'c2me'],
  ['优化', 'performance'], ['性能', 'performance'], ['流畅度', 'fps'],
  ['小地图', 'minimap'], ['世界地图', 'worldmap'], ['旅行地图', 'journeymap'],
  ['物品管理器', 'jei'], ['合成查看', 'jei'], ['物品查看', 'roughly enough items'],
  ['苹果皮', 'appleskin'], ['提示框', 'wthit'], ['模组菜单', 'mod menu'],
  ['配置库', 'cloth config'], ['前置库', 'fabric api'],
  ['光影', 'shaders'], ['着色器', 'iris'], ['光影前置', 'oculus'],
  /* 科技 / 魔法 */
  ['机械动力', 'create'], ['通用机械', 'mekanism'], ['沉浸工程', 'immersive engineering'],
  ['热力膨胀', 'thermal expansion'], ['工业时代', 'industrial craft'], ['格雷科技', 'gregtech'],
  ['应用能源', 'applied energistics'], ['精致存储', 'refined storage'], ['管道', 'pipes'],
  ['能源', 'energy'], ['植物魔法', 'botania'], ['血魔法', 'blood magic'],
  ['神秘时代', 'thaumcraft'], ['星辉魔法', 'astral sorcery'], ['新生魔艺', 'ars nouveau'],
  ['魔法', 'magic'], ['等价交换', 'projecte'], ['无尽贪婪', 'avaritia'],
  ['匠魂', 'tinkers construct'], ['林业', 'forestry'], ['农夫乐事', 'farmers delight'],
  ['农业', 'farming'], ['食物', 'food'], ['烹饪', 'cooking'],
  /* 世界 / 探索 */
  ['地形生成', 'terralith'], ['地形', 'terrain'], ['生物群系', 'biomes'],
  ['地牢', 'dungeons'], ['结构', 'structures'], ['村庄', 'villages'],
  ['亚历克斯的生物', 'alexs mobs'], ['生物', 'mobs'], ['冰与火', 'ice and fire'],
  ['自定义npc', 'custom npcs'], ['天体', 'celestial'],
  /* 战斗 / 装备 */
  ['拔刀剑', 'slashblade'], ['史诗战斗', 'epic fight'], ['枪械', 'guns'],
  ['武器', 'weapons'], ['装备', 'armor'], ['附魔描述', 'enchantment descriptions'],
  ['附魔', 'enchantment'], ['枪', 'gun'], ['汽车', 'vehicles'], ['飞机', 'aircraft'],
  /* 便利 */
  ['精致背包', 'sophisticated backpacks'], ['旅行者背包', 'travelers backpack'],
  ['背包', 'backpack'], ['收纳', 'storage'], ['存储网络', 'storage network'],
  ['传送石碑', 'waystones'], ['传送', 'teleport'], ['墓碑', 'gravestone'],
  ['连锁挖矿', 'vein mining'], ['一键砍树', 'tree chopping'], ['自动钓鱼', 'autofish'],
  ['鼠标手势', 'mouse tweaks'], ['物品整理', 'inventory sorter'], ['家具', 'furniture'],
  ['装饰', 'decoration'], ['村民', 'villagers'], ['交易', 'trading'],
  /* 联机 / 服务端 */
  ['简单语音', 'simple voice chat'], ['语音', 'voice chat'], ['联机', 'multiplayer'],
  ['领地保护', 'worldguard'], ['领地', 'claims'], ['区块声明', 'ftb chunks'],
  ['预生成', 'chunky'], ['任务', 'quests'], ['经济', 'economy'],
  ['输入法修复', 'imblocker'], ['输入法', 'imblocker'], ['中文输入', 'chinese'],
  ['汉化', 'translation'], ['资源包', 'resource pack'], ['材质', 'resource pack'],
  /* 插件 */
  ['基础插件', 'essentialsx'], ['权限管理', 'luckperms'], ['权限', 'luckperms'],
  ['创世神', 'worldedit'], ['版本兼容', 'viaversion'], ['方块日志', 'coreprotect'],
  ['登录插件', 'authme'], ['多世界', 'multiverse'], ['变量', 'placeholderapi'],
  ['基岩互通', 'geyser'], ['性能分析', 'spark'], ['网页地图', 'dynmap'],
  ['商店', 'shopgui'], ['菜单', 'deluxemenus'], ['家园', 'huskhomes'],
  ['地皮', 'plotsquared'], ['世界编辑', 'worldedit']
];

/* 热门中文关键词，搜不到时给出可点的建议 */
var CN_HOT = ['机械动力', '小地图', '优化', '光影', '背包', '传送', '任务', '地牢'];

var CN_SORTED = null;

function hasCJK(s) { return /[\u4e00-\u9fff]/.test(String(s || '')); }

function cnList() {
  if (!CN_SORTED) {
    CN_SORTED = CN_DICT.slice().sort(function (a, b) { return b[0].length - a[0].length; });
  }
  return CN_SORTED;
}

/* 中文查询 → 英文查询。返回 { q, hits, cn, miss } */
function trQuery(raw) {
  var out = { q: String(raw || '').trim().toLowerCase(), hits: [], cn: '', miss: false };
  if (!hasCJK(out.q)) return out;
  var list = cnList();
  var rest = out.q;
  var hits = [];
  var i;
  for (i = 0; i < list.length && hits.length < 4; i++) {
    if (rest.indexOf(list[i][0]) >= 0) {
      hits.push(list[i]);
      rest = rest.split(list[i][0]).join(' ');
    }
  }
  // 没命中整词时，用「包含」关系兜底，比如输入「机械」也能找到机械动力
  if (!hits.length) {
    for (i = 0; i < list.length && hits.length < 3; i++) {
      if (list[i][0].indexOf(out.q) === 0) hits.push(list[i]);
    }
    if (!hits.length) {
      for (i = 0; i < list.length && hits.length < 3; i++) {
        if (list[i][0].indexOf(out.q) >= 0) hits.push(list[i]);
      }
    }
  }
  var latin = rest.replace(/[\u4e00-\u9fff]+/g, ' ').replace(/\s+/g, ' ').trim();
  var en = hits.map(function (h) { return h[1]; }).join(' ');
  if (latin) en = en ? en + ' ' + latin : latin;
  out.hits = hits;
  out.cn = hits.map(function (h) { return h[0]; }).join('、');
  out.q = en;
  out.miss = !en;
  return out;
}

/* 英文结果反查中文名，用于在卡片上显示（建表 O(1) 查，不要每张卡都扫词表） */
var CN_BY_EN = null;

function cnMap() {
  if (CN_BY_EN) return CN_BY_EN;
  CN_BY_EN = {};
  CN_DICT.forEach(function (p) {
    var k = p[1].replace(/\s+/g, '-');
    if (!CN_BY_EN[k]) CN_BY_EN[k] = p[0];
  });
  return CN_BY_EN;
}

function cnOf(hit) {
  if (!hit) return '';
  var m = cnMap();
  var slug = String(hit.slug || '').toLowerCase().replace(/\s+/g, '-');
  if (slug && m[slug]) return m[slug];
  var name = String(hit.title || '').toLowerCase().replace(/\s+/g, '-');
  if (m[name]) return m[name];
  return '';
}

/* ================= 状态 ================= */

let S = { boxes: [] };
let curId = '';
let tab = 'overview';
let logCursor = 0;
let logLines = [];
let mcCache = { loading: false, versions: [], error: '', updated: 0 };
let filePath = '';
let editingPath = '';
let promptCb = null;
let confirmCb = null;
let modalOpen = false;
let appbarSig = '';
let lastPub = '';
let lastStatus = '';
let KA = { ignoring: false, notifications: true, autoStart: 0, total: 0, service: false };
let lastKASig = '';
let pendingUpload = null;
let logViewStart = 0;
let logStick = true;
let LOG_TR = true;
let lastProbe = 0, lastHeal = 0, probeBusy = false, userStopped = false;
let shizukuBusy = '';
let shizukuPollTimer = null;
const LOG_PAGE = 40;

let cmdHistory = [];
let cmdIndex = 0;

/* ================= 基础工具 ================= */

function call(name) {
  try {
    const fn = window.Nebula && window.Nebula[name];
    if (!fn) return { ok: false, error: '原生接口不可用' };
    const args = Array.prototype.slice.call(arguments, 1).map(function (a) {
      return a === null || a === undefined ? '' : String(a);
    });
    return JSON.parse(fn.apply(window.Nebula, args));
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function $(id) { return document.getElementById(id); }

function box() {
  for (let i = 0; i < S.boxes.length; i++) if (S.boxes[i].id === curId) return S.boxes[i];
  return null;
}

function statusText(st) { return STATUS[st] || st || '未知'; }

function fmtSize(n) {
  n = Number(n) || 0;
  if (n < 1024) return n + ' B';
  if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
  if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
  return (n / 1073741824).toFixed(2) + ' GB';
}

function joinPath(a, b) {
  if (!a) return b;
  return a.replace(/\/+$/, '') + '/' + b;
}

function isEditing() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

function toast(msg) {
  const root = $('toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(function () {
    el.style.transition = 'opacity .25s';
    el.style.opacity = '0';
    setTimeout(function () { el.remove(); }, 260);
  }, 2200);
}

function copyText(t) {
  try {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('已复制到剪贴板');
  } catch (e) {
    toast('复制失败');
  }
}

function copyCode(btn) {
  const c = btn.parentElement.querySelector('.c');
  if (c) copyText(c.innerText);
}

/* ================= 启动 ================= */

function boot() {
  const st = call('state');
  if (st && st.boxes) S = st;
  if (!S.boxes) S.boxes = [];
  if (!curId && S.boxes.length) curId = S.boxes[0].id;
  refreshKA();
  v6Migrate();
  if (curId) pollLogs(false);
  renderShell(true);
  setInterval(tick, 1300);
  setInterval(function () { pollMc(false); }, 2400);
  document.addEventListener('visibilitychange', function () {
  if (!document.hidden) {
    if (tab === 'more') renderView();
    if (!UPD.checking && (!UPD.last || Date.now() - UPD.last > 600000)) checkUpdate(true);
  }
});
window.addEventListener('orientationchange', function () {
    setTimeout(function () { scrollLogBottom(); }, 250);
  });
  maybeShowSetup();
  setTimeout(function () { updInit(); }, 1200);
}

function refreshKA() {
  const r = call('keepAlive');
  if (r && r.ok) KA = r;
}

/* 1.0.7：检测到公网 IPv6 时，把还在走中继的 MC 服务切成直连（只做一次） */
function v6Migrate() {
  let done = false;
  try { done = localStorage.getItem('sb_v6_migrated') === '1'; } catch (e) { done = false; }
  if (done) return;
  if (!S || !S.ipv6) return;
  const todo = (S.boxes || []).filter(function (x) { return x.type === 'mc' && x.linkMode === 'quick'; });
  if (!todo.length) {
    try { localStorage.setItem('sb_v6_migrated', '1'); } catch (e) {}
    return;
  }
  const r = call('setLinkMode', todo[0].id, 'ipv6');
  if (r && r.ok) {
    try { localStorage.setItem('sb_v6_migrated', '1'); } catch (e) {}
    const st2 = call('state');
    if (st2 && st2.boxes) S = st2;
    toast('已默认改用 IPv6 直连 · 可在「公网访问」换回中继');
  }
}

function tick() {
  const st = call('state');
  if (st && st.boxes) {
    S = st;
    if (!box()) {
      curId = S.boxes.length ? S.boxes[0].id : '';
      renderShell(true);
      return;
    }
    v6Migrate();
  }
  renderAppbar(false);
  updateLive();
  pollLogs(false);
  refreshKA();
  if (tab === 'overview' || tab === 'more') {
    const sig = [KA.ignoring, KA.notifications, KA.service, KA.autoStart, S.boxes.length].join('|');
    if (sig !== lastKASig && !isEditing()) {
      lastKASig = sig;
      renderView();
    }
  }
  if (tab === 'server') { pollMc(false); pollInstall(); }
  pollPendingUpload();
  pollPickImport();
}

/* ================= 外壳 ================= */

function renderShell(force) {
  renderAppbar(true);
  renderNav();
  renderView();
  if (force) appbarSig = '';
}

function renderAppbar(force) {
  const el = $('appbar');
  if (!el) return;
  const b = box();
  if (!b) {
    el.innerHTML = '<div class="sb-btn" onclick="openSwitcher()">'
      + '<span class="sb-ico">' + icon('box', 'sb-ico-svg') + '</span>'
      + '<span class="sb-meta"><span class="sb-name">Sandbox</span>'
      + '<span class="sb-sub">还没有沙箱 · 点这里新建</span></span>'
      + '</div>'
      + '<div class="appbar-actions">'
      + '<button class="icon-btn" onclick="showNewSandbox()" title="新建沙箱">' + icon('plus') + '</button></div>';
    appbarSig = 'empty';
    return;
  }
  const sig = [b.id, b.name, b.type, b.status, b.port].join('|');
  if (!force && sig === appbarSig) return;
  appbarSig = sig;
  const t = TYPES[b.type] || TYPES.web;
  el.innerHTML = '<button class="sb-btn" onclick="openSwitcher()">'
    + '<span class="sb-ico ' + t.chip + '">' + t.short + '</span>'
    + '<span class="sb-meta"><span class="sb-name">' + esc(b.name) + '</span>'
    + '<span class="sb-sub" id="sbSub"><i class="dot ' + b.status + '"></i>' + statusText(b.status)
    + '<em>·</em>' + b.port + '</span></span>'
    + icon('chevDown', 'sb-chev')
    + '</button>'
    + '<div class="appbar-actions">'
    + '<button class="icon-btn power ' + b.status + '" id="btnPower" onclick="toggleServer()" title="启动 / 停止">' + icon('power') + '</button>'
    + '<button class="icon-btn" onclick="openBoxMenu()" title="更多操作">' + icon('more') + '</button>'
    + '</div>';
}

function renderNav() {
  const el = $('tabbar');
  if (!el) return;
  const items = navItems();
  el.className = 'tabbar' + (items.length > 5 ? ' nav-many' : '');
  el.innerHTML = items.map(function (n) {
    const dot = n.id === 'more' && UPD.latest && UPD.skipped !== UPD.latest.ver
      ? '<span class="tab-dot" aria-hidden="true"></span>' : '';
    return '<button class="tab' + (tab === n.id ? ' active' : '') + '" onclick="goTab(\'' + n.id + '\')">'
      + '<span class="tab-ico">' + icon(NAV_ICO[n.id] || 'grid') + '</span>'
      + '<span class="tab-label">' + n.label + '</span>' + dot + '</button>';
  }).join('');
}

function goTab(id) {
  if (modalOpen) closeModal();
  if (tab === id) {
    if (id === 'files') loadFiles(filePath);
    return;
  }
  tab = id;
  renderNav();
  renderView();
  const v = $('view');
  if (v) v.scrollTop = 0;
}

function renderView() {
  const v = $('view');
  if (!v) return;
  document.body.setAttribute('data-page', tab);
  renderFab();
  const b = box();
  if (!b) {
    v.innerHTML = '<div class="page-title">欢迎</div>'
      + '<div class="sec"><div class="sec-body pad">'
      + '<p class="muted" style="margin:0 0 12px;font-size:13px;line-height:1.65">'
      + '在这里创建互相隔离的沙箱，随时启动动态网站或 Minecraft 服务端。</p>'
      + '<button class="btn primary block" onclick="showNewSandbox()">' + icon('plus') + ' 创建第一个沙箱</button>'
      + '</div></div>';
    return;
  }
  if (tab === 'modules' && !installedModules().length) { tab = 'more'; renderNav(); }
  if (tab === 'overview') v.innerHTML = overviewHtml(b);
  else if (tab === 'server') { v.innerHTML = serverHtml(b); afterServerRender(b); }
  else if (tab === 'files') { v.innerHTML = filesHtml(); loadFiles(filePath); }
  else if (tab === 'console') { v.innerHTML = consoleHtml(); openConsole(); }
  else if (tab === 'modules') v.innerHTML = modulesHtml(b);
  else v.innerHTML = moreHtml(b);
}

function renderFab() {
  const el = $('fabWrap');
  if (!el) return;
  el.innerHTML = (tab === 'files' && box())
    ? '<button class="fab" onclick="fileActions()" title="文件操作">' + icon('plus') + '</button>'
    : '';
}

/* ================= 概览 ================= */

function overviewHtml(b) {
  const t = TYPES[b.type] || TYPES.web;
  const run = b.status === 'running';
  const hasPub = !!b.publicUrl && !b.publicUrlStale;

  return '<div class="hero ' + b.status + '">'
    + '<div class="hero-top"><div style="min-width:0">'
    + '<div class="hero-kicker">' + t.name + '</div>'
    + '<div class="hero-status"><i class="dot ' + b.status + '" id="heroDot"></i>'
    + '<span id="heroStatus">' + statusText(b.status) + '</span></div>'
    + '</div>'
    + '<button class="hero-btn ' + (run ? 'stop' : 'go') + '" id="ovToggle" onclick="toggleServer()">'
    + (run ? icon('stop') + '停止' : icon('play') + '启动') + '</button>'
    + '</div>'
    + '<div class="hero-desc">端口 <code>' + b.port + '</code> · ' + t.short
    + (b.type === 'mc' && b.version ? ' · ' + esc(b.version) : '') + '</div>'
    + (b.lastError ? '<div class="hero-err">' + esc(b.lastError) + '</div>' : '')
    + '</div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">访问地址</span></div>'
    + '<div class="sec-body">'
    + rowItem('wifi', '局域网', b.lanUrl, 'copyText(box().lanUrl)', 'copy')
    + rowItem('globe', '公网链接',
        hasPub ? b.publicUrl : (b.publicUrl ? '已断开，需要重新生成' : '未生成'),
        hasPub ? 'copyText(box().publicUrl)' : 'genTunnel()',
        hasPub ? 'copy' : 'link')
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">快捷操作</span></div>'
    + '<div class="tiles">'
    + '<button class="tile' + (b.type === 'mc' ? '' : ' hot') + '" onclick="' + (b.type === 'mc' ? 'goTab(\'console\')' : 'openSite()') + '">'
    + icon(b.type === 'mc' ? 'terminal' : 'external') + '<span>' + (b.type === 'mc' ? '控制台' : '打开站点') + '</span></button>'
    + '<button class="tile" onclick="' + (hasPub ? 'openPublic()' : 'genTunnel()') + '">' + icon('globe') + '<span>' + (hasPub ? '打开公网' : '生成公网') + '</span></button>'
    + '<button class="tile" onclick="goTab(\'files\')">' + icon('folder') + '<span>文件</span></button>'
    + '<button class="tile" onclick="goTab(\'server\')">' + icon('server') + '<span>服务设置</span></button>'
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">实时日志</span>'
    + '<button class="btn sm ghost" onclick="goTab(\'console\')">全部日志' + icon('chevRight') + '</button></div>'
    + '<div class="sec-body"><button class="log-preview" id="logPreview" onclick="goTab(\'console\')">' + logPreviewHtml() + '</button></div></div>'

    + keepAliveSec(b);
}

function rowItem(ico, label, value, onclick, actIco) {
  return '<button class="row-item" onclick="' + (onclick || '') + '">'
    + '<span class="row-ico">' + icon(ico) + '</span>'
    + '<span class="row-main"><span class="row-label">' + esc(label) + '</span>'
    + '<span class="row-value mono">' + esc(value || '—') + '</span></span>'
    + '<span class="row-act">' + icon(actIco || 'chevRight') + '</span>'
    + '</button>';
}

function keepAliveSec(b) {
  const bat = !!KA.ignoring;
  const notify = KA.notifications !== false;
  const svcNeed = b.status === 'running' || b.status === 'starting' || b.status === 'installing';
  const svc = !!KA.service;
  return '<div class="sec"><div class="sec-head"><span class="sec-title">后台保活</span>'
    + '<button class="btn sm ghost" onclick="openKeepAlive()">设置</button></div>'
    + '<div class="sec-body"><div class="badges">'
    + badge(svc ? 'on' : (svcNeed ? 'off' : 'idle'), svc ? '前台服务' : (svcNeed ? '服务未启动' : '服务空闲'))
    + badge(bat ? 'on' : 'off', '电池白名单')
    + badge(notify ? 'on' : 'off', '通知权限')
    + badge(b.autoStart ? 'on' : 'off', '开机自启')
    + '</div></div></div>';
}

function badge(state, text) {
  const cls = state === 'on' ? 'badge on' : state === 'off' ? 'badge off' : 'badge';
  const ico = state === 'on' ? 'check' : state === 'off' ? 'alert' : 'clock';
  return '<span class="' + cls + '">' + icon(ico) + esc(text) + '</span>';
}

function openKeepAlive() {
  const b = box();
  if (!b) return;
  const bat = !!KA.ignoring;
  const notify = KA.notifications !== false;
  const svcNeed = b.status === 'running' || b.status === 'starting' || b.status === 'installing';
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">后台保活</div>'
    + '<div class="sheet-sub">让服务器在息屏、后台时继续运行。不同厂商的省电策略不同，必要时还需在系统设置里允许「自启动 / 后台运行」。</div></div>'
    + '<div class="kv-grid">'
    + '<div class="kv"><span>前台服务</span><b class="' + (KA.service ? 'ok' : (svcNeed ? 'bad' : '')) + '">'
    + (KA.service ? '运行中' : (svcNeed ? '未启动' : '空闲')) + '</b></div>'
    + '<div class="kv"><span>电池白名单</span><b class="' + (bat ? 'ok' : 'bad') + '">' + (bat ? '已加入' : '未加入') + '</b></div>'
    + '<div class="kv"><span>通知权限</span><b class="' + (notify ? 'ok' : 'bad') + '">' + (notify ? '已开启' : '未开启') + '</b></div>'
    + '<div class="kv"><span>开机自启</span><b class="' + (b.autoStart ? 'ok' : 'bad') + '">' + (b.autoStart ? '已开启' : '未开启') + '</b></div>'
    + '</div>'
    + '<label class="check" style="margin:14px 0 4px"><input type="checkbox" ' + (b.autoStart ? 'checked' : '')
    + ' onchange="toggleAutoStart(this.checked)"> 开机时自动启动此沙箱</label>'
    + '<div class="sheet-list" style="margin-top:12px">'
    + sheetItem('battery', '加入电池优化白名单', bat ? '已在白名单中' : '系统会弹出「忽略电池优化」确认框', 'requestBattery()')
    + (notify ? '' : sheetItem('bell', '开启通知权限', '前台服务需要常驻通知', 'requestNotifications()'))
    + sheetItem('shield', '应用权限设置', '网络、唤醒锁属于普通权限，不会在权限页显示', 'openAppSettings()')
    + '</div>'
    + '<div id="shizukuBox" style="margin-top:16px"></div>'
    + '<div class="hint">系统设置里的「权限」只列出运行时权限；电池优化位于「特殊应用权限」。</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">关闭</button></div>');
  setTimeout(function () { refreshShizukuBox(); }, 60);
}

function refreshShizukuBox() {
  const el = $('shizukuBox');
  if (!el) return;
  const z = call('shizukuStatus') || {};
  el.innerHTML = shizukuHtml(z);
  if (z.pending) {
    if (!shizukuBusy) shizukuBusy = z.pendingKind || 'enable';
    if (!shizukuPollTimer) startShizukuPoll();
  }
}

function shizukuHtml(z) {
  const h = '<div class="sheet-title" style="font-size:13.5px;margin:4px 0 8px">Shizuku 三层保活</div>';
  const auto = !!z.auto;
  const alive = !!z.enabled;
  const a11yHeal = !!z.a11yHeal;
  const a11yOn = !!z.a11yOn;
  const a11yConn = !!z.a11yConnected;
  const svc = !!KA.service;
  const pendingKind = shizukuBusy || (z.pending ? (z.pendingKind || 'enable') : '');
  const pending = !!pendingKind;
  const pendingText = pendingKind === 'enable' ? '正在启用三层保活，写入系统设置并启动看门狗…'
    : pendingKind === 'disable' ? '正在关闭三层保活并清理看门狗…'
    : pendingKind === 'a11y_on' ? '正在开启无障碍自愈…'
    : pendingKind === 'a11y_off' ? '正在关闭无障碍自愈…'
    : '正在处理…';
  const l3 = '<div class="hint" style="margin-top:8px">第 3 层 · 基础保活：前台服务' + (svc ? '运行中' : '未运行') + ' · 开机/更新广播已注册 · 看门狗每 5 分钟检查。</div>';
  if (!z.installed) {
    return h + '<div class="hint">未安装 Shizuku，当前仅使用第 3 层基础保活（前台服务、开机广播、定时拉起）。安装并启动 Shizuku 后可开启第 1、2 层。</div>' + l3;
  }
  if (!z.running) {
    return h + '<div class="kv-grid"><div class="kv"><span>Shizuku 服务</span><b class="bad">未运行</b></div>'
      + '<div class="kv"><span>自动重放</span><b class="' + (auto ? 'ok' : '') + '">' + (auto ? '已保存' : '未开启') + '</b></div></div>'
      + (auto ? '<div class="hint">已保存三层保活开关：启动并授权 Shizuku 后会自动写入系统白名单、开启无障碍自愈并启动看门狗。</div>' : '')
      + '<div class="hint">请先打开 Shizuku 并启动服务；Android 11+ 可在 Shizuku 里通过无线调试启动。</div>'
      + l3
      + '<div class="sheet-list" style="margin-top:8px">'
      + sheetItem('refresh', '重新检测', 'Shizuku 启动后再点这里', 'refreshShizukuBox()')
      + '</div>';
  }
  if (!z.granted) {
    return h + '<div class="kv-grid"><div class="kv"><span>Shizuku 服务</span><b class="ok">运行中</b></div>'
      + '<div class="kv"><span>授权</span><b class="bad">未授权</b></div></div>'
      + '<div class="hint">授权后可通过 Shizuku 写入系统级保活设置、开启无障碍自愈，并由看门狗自动拉起。'
      + (auto ? '已保存开关，授权后会自动启用。' : '') + '</div>'
      + l3
      + '<div class="sheet-list" style="margin-top:8px">'
      + sheetItem('shield', '授权 Shizuku', '在 Shizuku 弹窗里选择允许', 'shizukuAuth()')
      + sheetItem('refresh', '重新检测', '授权完成后刷新状态', 'refreshShizukuBox()')
      + '</div>';
  }
  const on = auto || alive || a11yHeal;
  const wd = alive ? '运行中' : (auto ? '等待 Shizuku' : '未开启');
  const a11yText = a11yHeal ? (a11yOn ? (a11yConn ? '已开启 · 已连接' : '已写入 · 未连接') : '已开启 · 待写入') : '未开启';
  return h + '<div class="kv-grid">'
    + '<div class="kv"><span>Shizuku 权限</span><b class="ok">' + (z.root ? 'root' : 'shell') + '</b></div>'
    + '<div class="kv"><span>第 1 层 白名单/看门狗</span><b class="' + (alive ? 'ok' : (on ? '' : 'bad')) + '">' + wd + '</b></div>'
    + '<div class="kv"><span>第 2 层 无障碍自愈</span><b class="' + (a11yHeal && a11yOn ? 'ok' : (on ? '' : 'bad')) + '">' + a11yText + '</b></div>'
    + '<div class="kv"><span>第 3 层 基础保活</span><b class="' + (svc ? 'ok' : 'bad') + '">' + (svc ? '前台服务运行中' : '前台服务未运行') + '</b></div>'
    + '</div>'
    + '<div class="hint">开启后：写入电池/后台白名单、取消 inactive 冻结、设为 active 分组；写入系统设置让常驻无障碍服务被关闭时自动恢复；独立看门狗在 App 被清理后自动拉起。非 root 的 Shizuku 重启后需要重新激活，重新连接后会自动重放这些设置；无线调试模式可在电脑端执行 adb tcpip 5555 固定端口，root 模式会写入 service.d 开机守护。</div>'
    + (pending
        ? '<div class="hint" style="margin-top:10px"><b>' + esc(pendingText) + '</b></div>'
            + '<div class="hint">操作在后台执行，页面不会卡住；完成后会自动刷新状态。</div>'
        : '<div class="sheet-list" style="margin-top:8px">'
            + (on
                ? sheetItem('power', '关闭三层保活', '停止看门狗并移除本应用的无障碍服务', 'shizukuSet(false)')
                : sheetItem('shield', '启用三层保活', '系统白名单 + 无障碍自愈 + 看门狗', 'shizukuSet(true)', true))
            + (on ? sheetItem('bell', a11yHeal ? '关闭无障碍自愈' : '开启无障碍自愈', a11yHeal ? '保留其他无障碍服务，只移除本应用' : '写入系统设置并自动恢复开关', 'shizukuA11y(' + (a11yHeal ? 'false' : 'true') + ')') : '')
            + sheetItem('refresh', '刷新状态', '重新读取三层保活状态', 'refreshShizukuBox()')
            + '</div>');
}

function shizukuAuth() {
  const r = call('shizukuRequest');
  if (!r || !r.ok) return toast((r && r.error) || 'Shizuku 请求失败');
  if (r.granted) { toast('已授权 Shizuku'); refreshShizukuBox(); return; }
  toast('请在 Shizuku 弹窗里允许，然后点「重新检测」');
  setTimeout(function () { if ($('shizukuBox')) refreshShizukuBox(); }, 2500);
}

function shizukuSet(on) {
  if (shizukuBusy) return;
  const r = call('shizukuKeepAlive', on ? '1' : '0');
  if (!r || !r.ok) {
    toast((r && r.error) || '设置失败');
    refreshShizukuBox();
    return;
  }
  if (r.pending) {
    shizukuBusy = r.pendingKind || (on ? 'enable' : 'disable');
    refreshShizukuBox();
    startShizukuPoll();
    return;
  }
  if (on && !r.enabled) toast(r.error || '看门狗未能启动');
  else if (!on && r.warning) toast(r.warning);
  else toast(on ? '已开启三层保活' : '已关闭三层保活');
  refreshShizukuBox();
}

function shizukuA11y(on) {
  if (shizukuBusy) return;
  const r = call('shizukuA11y', on ? '1' : '0');
  if (!r || !r.ok) {
    toast((r && r.error) || '设置失败');
    refreshShizukuBox();
    return;
  }
  if (r.pending) {
    shizukuBusy = r.pendingKind || (on ? 'a11y_on' : 'a11y_off');
    refreshShizukuBox();
    startShizukuPoll();
    return;
  }
  toast(on ? '已开启无障碍自愈' : '已关闭无障碍自愈');
  refreshShizukuBox();
}

function startShizukuPoll() {
  if (shizukuPollTimer) return;
  shizukuPollTimer = setTimeout(function () {
    shizukuPollTimer = null;
    if (!$('shizukuBox')) { shizukuBusy = ''; return; }
    const z = call('shizukuStatus') || {};
    if (z.pending) {
      if (!shizukuBusy) shizukuBusy = z.pendingKind || 'enable';
      refreshShizukuBox();
      if (!shizukuPollTimer) startShizukuPoll();
      return;
    }
    const kind = shizukuBusy;
    shizukuBusy = '';
    refreshShizukuBox();
    if (z.actionError) toast(z.actionError);
    else if (kind === 'enable') toast(z.enabled ? '已开启三层保活' : '设置已执行，看门狗未启动');
    else if (kind === 'disable') toast('已关闭三层保活');
    else if (kind === 'a11y_on') toast('已开启无障碍自愈');
    else if (kind === 'a11y_off') toast('已关闭无障碍自愈');
  }, 600);
}

function requestBattery() {
  const r = call('requestIgnoreBattery');
  if (!r || !r.ok) return toast((r && r.error) || '无法请求权限');
  toast(r.ignoring ? '已在电池优化白名单中' : '请在系统弹窗中允许');
  setTimeout(function () { refreshKA(); if (modalOpen) closeModal(); renderView(); }, 900);
}

function requestNotifications() {
  const r = call('requestNotifications');
  if (!r || !r.ok) return toast((r && r.error) || '无法请求通知权限');
  toast('请在系统弹窗中允许通知');
  setTimeout(function () { refreshKA(); if (modalOpen) closeModal(); renderView(); }, 900);
}

function openAppSettings() {
  const r = call('openAppSettings');
  if (!r.ok) toast(r.error || '无法打开应用设置');
}

function toggleAutoStart(on) {
  const b = box();
  if (!b) return;
  const r = call('setAutoStart', b.id, on ? 'true' : 'false');
  if (!r.ok) return toast(r.error || '设置失败');
  b.autoStart = !!on;
  toast(on ? '已开启开机自启' : '已关闭开机自启');
}

/* ================= 服务器 ================= */

function serverHtml(b) {
  return (b.type === 'mc' ? mcServerHtml(b) : webServerHtml(b));
}

function webServerHtml(b) {
  return '<div class="page-title">服务设置</div>'
    + '<div class="sec"><div class="sec-head"><span class="sec-title">监听端口</span></div><div class="sec-body pad">'
    + '<div class="row"><input id="portInput" type="number" inputmode="numeric" min="1024" max="65535" value="' + b.port + '">'
    + '<button class="btn" onclick="savePort()">保存</button></div>'
    + '<div class="field-hint">修改后需要重启服务。默认自动分配空闲端口，也可改为 8080、3000 等。</div>'
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">直连 · 自托管</span></div>'
    + '<div class="sec-body">'
    + rowItem('wifi', '局域网地址', b.lanUrl, 'copyText(box().lanUrl)', 'copy')
    + (ipv6Url(b) ? rowItem('globe', 'IPv6 公网地址', ipv6Url(b), 'copyText(\'' + ipv6Url(b) + '\')', 'copy') : '')
    + '</div>'
    + '<div class="hint">同一 Wi-Fi 下用局域网地址即可访问。要让互联网直接访问，需要公网 IP：家庭宽带可在路由器做端口映射或 DMZ；IPv6 直连需要运营商放行入站。手机流量多在运营商 NAT 后，外部无法主动连接，这种情况只能用隧道。</div>'
    + '</div>'

    + tunnelSec(b, false)

    + '<div class="sec"><div class="sec-head"><span class="sec-title">网站说明</span></div><div class="sec-body pad">'
    + '<p class="muted" style="margin:0;font-size:12.5px;line-height:1.65">入口文件为 <code>index.html</code>，所有 <code>.html/.htm/.nb</code> 都会经过服务端模板渲染；'
    + '表单可按 <code>nb-collection</code> 自动写入 SQLite，并提供 <code>/api/&lt;集合&gt;</code> JSON 接口。</p>'
    + '</div></div>';
}

function ipv6Url(b) {
  const v6 = (S.ipv6 || '').replace(/[^0-9a-fA-F:.]/g, '');
  return v6 ? 'http://[' + v6 + ']:' + b.port : '';
}

function mcServerHtml(b) {
  const installed = !!b.version;
  const mstate = mcSel(b);
  return '<div class="page-title">服务设置</div>'
    + '<div class="sec"><div class="sec-head"><span class="sec-title">版本与安装</span></div><div class="sec-body pad">'
    + '<div class="field"><label>服务端版本</label>'
    + '<div class="row"><select id="verSelect" onchange="onVerChange()"><option value="">点「刷新」加载版本列表</option></select>'
    + '<button class="btn" onclick="refreshMc()">刷新</button></div>'
    + '<div class="field-hint" id="verHint">' + (installed ? '当前已安装：' + esc(b.version) : '版本来自 Mojang 官方清单，仅显示正式版') + '</div></div>'
    + '<div class="field"><label>模组加载器</label>'
    + '<div class="ldr-row" id="ldrRow"></div>'
    + '<div class="field-hint" id="ldrHint"></div></div>'
    + '<div class="field" id="modField"></div>'
    + '<div class="field" id="pluginField"></div>'
    + '<label class="check" style="margin-bottom:12px"><input type="checkbox" id="eulaChk"> 我已阅读并同意 Minecraft EULA（aka.ms/MinecraftEULA）</label>'
    + '<button class="btn primary block" id="installBtn" onclick="startInstall()">下载并安装服务端</button>'
    + '<div class="progress"><div class="bar" id="installBar" style="width:' + (b.progress || 0) + '%"></div></div>'
    + '<div class="field-hint" id="installPct">' + (b.status === 'installing' ? '安装中 ' + (b.progress || 0) + '%' : (installed ? '已安装 ' + esc(b.version) : '尚未安装')) + '</div>'
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">启动配置</span></div><div class="sec-body pad">'
    + '<div class="field"><label>内存上限（MB）</label>'
    + '<input id="memInput" type="number" inputmode="numeric" min="512" max="8192" step="256" value="' + (b.mem || 1024) + '">'
    + '<div class="field-hint">手机建议 1024 - 2048。内存越大启动越快，但更容易被系统回收。</div></div>'
    + '<div class="action-row"><button class="btn primary grow" onclick="launchMc()">' + icon('play')
    + (b.status === 'running' ? '重启服务器' : '启动服务器') + '</button>'
    + '<button class="btn grow" onclick="goTab(\'console\')">' + icon('terminal') + '控制台</button></div>'
    + '<div class="hint"><b>沙箱内 Linux：</b>通过 proot 运行独立 Alpine，服务端挂载到 Linux 的 <code>/sandbox</code>。'
    + '首次启动会下载 rootfs 并自动安装 OpenJDK：1.16 及以下用 Java 8，1.17–1.20.4 用 Java 17，1.20.5 及以上用 Java 21。</div>'
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">局域网直连</span></div><div class="sec-body">'
    + rowItem('wifi', '联机地址', b.lanUrl.replace(/^https?:\/\//, ''), 'copyText(box().lanUrl.replace(/^https?:\\/\\//, \'\'))', 'copy')
    + '</div><div class="hint">MC 客户端「添加服务器」填 <code>IP:端口</code>，不带 http://。同一台手机用 <code>127.0.0.1:端口</code>。</div></div>'

    + tunnelSec(b, true);
}

function tunnelSec(b, isMc) {
  const has = !!b.publicUrl;
  const stale = !!b.publicUrlStale;
  const ipv6 = b.linkMode === 'ipv6';
  const fixed = b.linkMode === 'fixed';
  const sakura = b.linkMode === 'sakura';
  const chipText = isMc ? (sakura ? 'TCP · SakuraFrp' : ipv6 ? 'TCP · IPv6' : 'TCP · Pinggy 中继') : (fixed ? 'HTTPS · 固定域名' : ipv6 ? 'IPv6 · 直连' : 'HTTPS · trycloudflare');
  return '<div class="sec"><div class="sec-head"><span class="sec-title">公网访问</span>'
    + '<span class="field-hint" style="margin:0">' + chipText + '</span></div>'
    + '<div class="sec-body pad">'
    + '<div class="seg-row" style="margin-bottom:12px">'
    + (isMc
        ? '<button class="seg' + (!ipv6 && !sakura ? ' on' : '') + '" onclick="setLinkMode(\'quick\')"><b>快速联机</b><span>Pinggy 中继</span></button>'
          + '<button class="seg' + (sakura ? ' on' : '') + '" onclick="setLinkMode(\'sakura\')"><b>SakuraFrp</b><span>需密钥</span></button>'
          + '<button class="seg' + (ipv6 ? ' on' : '') + '" onclick="setLinkMode(\'ipv6\')"><b>IPv6 直连</b><span>无需第三方</span></button>'
        : '<button class="seg' + (!fixed && !ipv6 ? ' on' : '') + '" onclick="setLinkMode(\'quick\')"><b>随机地址</b><span>免注册</span></button>'
          + '<button class="seg' + (fixed ? ' on' : '') + '" onclick="setLinkMode(\'fixed\')"><b>固定域名</b><span>需 Token</span></button>'
          + '<button class="seg' + (ipv6 ? ' on' : '') + '" onclick="setLinkMode(\'ipv6\')"><b>IPv6 直连</b><span>无需账号</span></button>')
    + '</div>'
    + (sakura ? frpPanel(b) : '')
    + '<div class="tunnel-box"><div id="tunnelLink" class="link ' + (has ? (stale ? 'stale' : '') : 'empty') + '">'
    + (has ? esc(b.publicUrl) : '尚未生成') + '</div>'
    + '<div class="note" id="tunnelStatus">' + tunnelStatusText(b) + '</div>'
    + (has ? (ipv6
        ? '<div class="q-row" id="pubQuality"><span class="q-txt muted">本机端口未自检</span>'
          + '<button class="q-btn" onclick="runProbe()">自检</button></div>'
        : '<div class="q-row" id="pubQuality"><span class="q-bars">' + bars(0) + '</span>'
          + '<span class="q-txt muted">' + (isMc ? '未测速' : '质量检测中…') + '</span>'
          + (isMc ? '<button class="q-btn" onclick="runProbe()">测延迟</button>' : '') + '</div>') : '')
    + '</div>'
    + '<div class="action-row" id="tunnelActions">'
    + '<button class="btn primary grow" id="genTunnelBtn"' + (tunnelBusy(b) ? ' disabled' : '') + ' onclick="genTunnel()">'
    + (tunnelBusy(b) ? (sakura ? '正在连接...' : '正在生成...')
        : (has ? (sakura || fixed ? '重新连接' : ipv6 ? '刷新地址' : '重新生成')
          : (sakura ? '开始联机' : fixed ? '连接固定域名' : ipv6 ? '获取 IPv6 地址' : '生成公网链接')))
    + '</button>'
    + (has && !stale && !sakura ? '<button class="btn" id="tunnelOpenBtn" onclick="openPublic()">' + icon('external') + '打开</button>' : '')
    + (has ? '<button class="btn ghost" onclick="copyText(box().publicUrl)">' + icon('copy') + '复制</button>' : '')
    + '<button class="btn ghost" onclick="stopTunnel()">关闭</button>'
    + '</div>'
    + '<div class="field-hint" id="tunnelProgress" style="margin-top:9px">' + tunnelProgressText(b) + '</div>'
    + (isMc && !sakura && !ipv6 ? '<div class="field-hint" style="margin-top:8px">免费中继由 Pinggy 提供，地址有效期约 60 分钟，到期会自动重连并更换地址。</div>' : '')
    + (fixed
      ? '<details class="cf-fixed" style="margin-top:12px" open><summary style="font-size:13px;font-weight:600;cursor:pointer">固定域名配置</summary>'
        + '<p class="field-hint" style="margin:8px 0">Cloudflare Zero Trust → 网络 → Tunnels → 创建隧道，公共主机名指向 <code>http://127.0.0.1:' + b.port + '</code>，再粘贴 Token 与域名。端口改动后需同步修改。</p>'
        + '<input id="cfDomainInput" class="cf-inp" placeholder="site.example.com" value="' + esc(b.cfDomain || '') + '" style="margin-bottom:8px">'
        + '<input id="cfTokenInput" class="cf-inp" placeholder="' + (b.hasCfToken ? 'Token 已保存，留空则不修改' : 'Tunnel Token') + '">'
        + '<button class="btn block" style="margin-top:10px" onclick="saveCfDomain()">保存并连接</button>'
        + '</details>'
      : '')
    + (ipv6 ? '<div class="field-hint" style="margin-top:10px">'
        + (isMc
            ? 'MC 客户端「添加服务器」直接填 <code>' + esc(b.publicUrl || '[地址]:端口') + '</code>，方括号不能少，也不要加 http://。'
            : '直连是 <code>http://</code> 而不是 https://：证书必须绑定域名，IP 无法签发可信证书。')
        + ' 地址随前缀变化自动更新。</div>'
        + '<details class="cf-fixed" style="margin-top:10px"><summary style="font-size:13px;font-weight:600;cursor:pointer">连不上？三个原因按顺序查</summary>'
        + '<ol class="lore" style="margin:10px 0 0;padding-left:18px;line-height:1.7">'
        + '<li><b>光猫 / 路由器的 IPv6 防火墙</b>默认拦入站。Wi-Fi 下必须进路由器放行 <code>' + (b.port || '') + '</code> 端口，或给手机做 IPv6 放行规则。</li>'
        + '<li><b>对方没有 IPv6</b>。家宽多数已开，但手机流量的 IPv6 时有时无；对端能不能连，取决于对端自己。</li>'
        + '<li><b>地址变了</b>。前缀或临时地址变化后旧地址失效，这里会自动更新，让玩家换新地址。</li>'
        + '</ol></details>'
      : '')
    + (isMc ? terracottaSlotHtml(b) : '')
    + '</div></div>';
}

function tunnelProgressText(b) {
  if (b.type === 'mc') return '';
  if (!(b.tunnelProgress >= 0)) return '';
  return '组件下载中 ' + b.tunnelProgress + '%' + (b.tunnelBytes > 0 ? ' · ' + fmtSize(b.tunnelBytes) : '');
}

function tunnelBusy(b) {
  if (b.linkMode === 'sakura') {
    return b.tunnelState === 'download' || b.tunnelState === 'connecting' || b.tunnelState === 'connect';
  }
  return !!b.tunnelRunning;
}

function tunnelStatusText(b) {
  if (b.linkMode === 'sakura') {
    if (b.tunnelError) return 'SakuraFrp 失败：' + b.tunnelError;
    if (b.publicUrl && !b.publicUrlStale) return '节点已连通 · 把上面的地址发给朋友';
    if (b.publicUrlStale) return '通道已断开 · 请重新连接';
    if (b.tunnelState === 'download') return '正在下载 frpc 组件…';
    if (b.tunnelState === 'connecting' || b.tunnelState === 'connect') return '正在连接节点，首次会先下载组件…';
    return FRP.hasToken ? (FRP.tid ? '已就绪 · 点「开始联机」' : '请先选择或新建一个隧道') : '请先填写访问密钥';
  }
  if (b.linkMode === 'ipv6') {
    if (b.publicUrl && !b.publicUrlStale) return '直连地址已就绪 · 外网能否连进取决于运营商/路由器是否放行';
    if (b.tunnelError) return '直连未就绪：' + b.tunnelError;
    if (b.tunnelState === 'running') return '正在读取本机 IPv6 地址...';
    return '尚未获取地址 · 需要先启动服务';
  }
  if (b.type === 'mc') {
    if (b.publicUrl && !b.publicUrlStale) return '公网联机已就绪 · 可跨网络连接';
    if (b.publicUrl && b.publicUrlStale) return '联机通道已断开 · 请重新生成';
    if (b.tunnelError) return '联机失败：' + b.tunnelError;
    if (b.tunnelState === 'connect') return '正在建立公网联机通道...';
    if (b.tunnelState === 'running') return '正在申请联机地址...';
    return '尚未生成 · 需要服务器处于运行状态';
  }
  if (b.publicUrl && !b.publicUrlStale) return '公网访问已开启 · 可在任意网络打开';
  if (b.publicUrl && b.publicUrlStale) return '公网通道已断开 · 请重新生成';
  if (b.tunnelError) return '隧道失败：' + b.tunnelError;
  if (b.tunnelState === 'download' || b.tunnelProgress >= 0) return '正在下载隧道组件...';
  if (b.tunnelState === 'connect') return '正在建立公网通道...';
  if (b.tunnelState === 'running') return '正在生成公网链接...';
  return '尚未生成 · 需要服务器处于运行状态';
}

function afterServerRender(b) {
  if (b.type !== 'mc') return;
  if (mcCache.versions && mcCache.versions.length) fillVersions(b);
  else refreshMc(true);
  renderLoaderRow();
  if (b.linkMode === 'sakura' && !FRP.loaded && !FRP.loading) {
    setTimeout(function () { if (frpOn()) frpLoad(); }, 80);
  }
}

/* ================= 实时更新 ================= */

function updateLive() {
  const b = box();
  if (!b) return;

  if (tab === 'server' && b.publicUrl && !b.publicUrlStale && b.type !== 'mc' && !document.hidden) {
    if (Date.now() - lastProbe > 25000) { lastProbe = Date.now(); runProbe(); }
  }
  if (tab === 'modules') updateModulesLive(b);
  if (tab === 'server') tcTick(b);
  if (tab === 'server' && b.publicUrl && b.publicUrlStale && b.status === 'running'
      && !b.tunnelRunning && !userStopped && Date.now() - lastHeal > 90000) {
    lastHeal = Date.now();
    toast('通道已断开，正在自动重连…');
    setTimeout(function () { if (box() && box().status === 'running') genTunnel(); }, 900);
  }

  const power = $('btnPower');
  if (power) {
    power.className = 'icon-btn power ' + b.status;
    power.disabled = b.status === 'starting' || b.status === 'installing';
  }

  const hs = $('heroStatus');
  if (hs) hs.textContent = statusText(b.status);
  const hd = $('heroDot');
  if (hd) hd.className = 'dot ' + b.status;
  const ov = $('ovToggle');
  if (ov) ov.innerHTML = b.status === 'running' ? icon('stop') + '停止' : icon('play') + '启动';

  const stStatus = $('stStatus');
  if (stStatus) {
    stStatus.textContent = statusText(b.status);
    stStatus.className = 'stat-value' + (b.status === 'running' ? ' ok' : b.status === 'error' ? ' bad' : '');
  }
  const stPort = $('stPort'); if (stPort) stPort.textContent = b.port;
  const stLan = $('stLan'); if (stLan) stLan.textContent = b.lanUrl;
  const stPub = $('stPub'); if (stPub) stPub.textContent = b.publicUrl || '未生成';

  if (b.status !== lastStatus) {
    lastStatus = b.status;
    if ((tab === 'server' || tab === 'overview' || tab === 'more') && !isEditing()) renderView();
  }

  if (b.publicUrl !== lastPub) {
    lastPub = b.publicUrl;
    if (b.publicUrl && tab === 'server' && !$('tunnelOpenBtn') && !isEditing()) renderView();
  }

  const link = $('tunnelLink');
  if (link) {
    link.textContent = b.publicUrl || '尚未生成';
    link.className = 'link' + (b.publicUrl ? (b.publicUrlStale ? ' stale' : '') : ' empty');
  }
  const tst = $('tunnelStatus');
  if (tst) tst.textContent = tunnelStatusText(b);
  const gen = $('genTunnelBtn');
  if (gen) {
    gen.disabled = tunnelBusy(b);
    const isSk = b.linkMode === 'sakura';
    gen.textContent = tunnelBusy(b) ? (isSk ? '正在连接...' : '正在生成...')
      : (b.publicUrl ? (isSk || b.linkMode === 'fixed' ? '重新连接' : b.linkMode === 'ipv6' ? '刷新地址' : '重新生成')
        : (isSk ? '开始联机' : '生成公网链接'));
  }
  const tp = $('tunnelProgress');
  if (tp) tp.textContent = tunnelProgressText(b);

  const bar = $('installBar');
  if (bar) bar.style.width = Math.max(0, Math.min(100, b.progress || 0)) + '%';
  const pct = $('installPct');
  if (pct) {
    if (b.status === 'installing') {
      pct.textContent = (wizStage || '安装中')
        + (b.progress > 0 ? ' · ' + b.progress + '%' : ' · 准备中');
    } else {
      pct.textContent = b.version ? '已安装 ' + b.version + ' · 就绪' : '尚未安装';
    }
  }
  const ib = $('installBtn');
  if (ib) {
    ib.disabled = b.status === 'installing';
    ib.textContent = b.status === 'installing' ? '安装中...' : (b.version ? '重新下载安装' : '下载并安装服务端');
  }
  const mem = $('memInput');
  if (mem && document.activeElement !== mem) mem.value = b.mem || 1024;
  const hint = $('verHint');
  if (hint && b.version) hint.textContent = '当前已安装：' + b.version;

  updateLogPreview();
}

function updateLogPreview() {
  const el = $('logPreview');
  if (!el) return;
  el.innerHTML = logPreviewHtml();
}

function logPreviewHtml() {
  const lines = logLines.slice(-5);
  if (!lines.length) return '<span class="empty">暂无日志 · 启动服务器后这里会显示最新输出</span>';
  return lines.map(function (l) {
    const cls = /失败|错误|异常|error|ERR|Exception/i.test(l) ? 'ln-err'
      : /已启动|安装完成|已生成|就绪/.test(l) ? 'ln-ok' : '';
    return '<span class="' + cls + '">' + esc(l) + '</span>';
  }).join('\n');
}

/* ================= 日志 / 控制台 ================= */

function consoleHtml() {
  const b = box();
  const mc = b && b.type === 'mc';
  const ph = mc ? '输入 MC 指令，如 op 玩家名' : '输入 Shell 指令，在沙箱目录执行';
  const hint = mc
    ? '原版指令可直接用（无需 /）：op / kick / seed / weather / time / give / whitelist / stop，输入 help 看全部。'
    : 'Shell 指令在沙箱目录执行并回显（已装 Linux 则在 Alpine 内执行）。';
  return '<div class="console">'
    + '<div class="con-head">'
    + '<span class="con-title"><i class="dot ' + (b ? b.status : '') + '"></i>控制台</span>'
    + '<button class="con-btn wide" onclick="refreshLogs()">' + icon('refresh') + '刷新</button>'
    + '<button class="con-btn wide" onclick="clearLogs()">' + icon('trash') + '清屏</button>'
    + '<button class="con-btn wide" onclick="copyText(logLines.join(\'\\n\'))">' + icon('copy') + '复制</button>'
    + '</div>'
    + '<div class="tr-bar"><button class="tr-chip' + (LOG_TR ? ' on' : '') + '" id="trBtn" onclick="toggleTr()">'
    + (LOG_TR ? '中文' : '原文') + '</button>'
    + '<span class="field-hint">自动翻译服务器日志 · 点某一行可看原文</span></div>'
    + '<div class="older-wrap" id="olderWrap">'
    + '<button class="btn sm ghost" onclick="loadOlderLogs()">查看更早的消息</button></div>'
    + '<pre class="log" id="logPre"></pre>'
    + '<div class="composer">'
    + '<input id="cmdInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(ph) + '">'
    + '<button class="send-btn" onclick="sendCommand()" title="发送">' + icon('send') + '</button>'
    + '</div>'
    + '<div class="con-hint">' + hint + '</div>'
    + '</div>';
}

function openConsole() {
  logCursor = 0;
  logLines = [];
  pollLogs(true);
  const input = $('cmdInput');
  if (input) input.addEventListener('keydown', consoleKey);
  const pre = $('logPre');
  if (pre) pre.addEventListener('scroll', consoleScroll);
  updateOlderBtn();
}

function sendCommand() {
  const el = $('cmdInput');
  if (!el) return;
  const v = el.value.trim();
  if (!v) return;
  const r = call('command', curId, v);
  if (r && r.ok) {
    cmdHistory.push(v);
    if (cmdHistory.length > 100) cmdHistory.shift();
    cmdIndex = cmdHistory.length;
    el.value = '';
    pollLogs(false);
    setTimeout(function () { pollLogs(false); }, 400);
  } else {
    toast(r && r.error ? r.error : '指令发送失败');
  }
}

function consoleKey(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    sendCommand();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (!cmdHistory.length) return;
    cmdIndex = Math.max(0, cmdIndex - 1);
    e.target.value = cmdHistory[cmdIndex];
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (!cmdHistory.length) return;
    cmdIndex = Math.min(cmdHistory.length, cmdIndex + 1);
    e.target.value = cmdIndex < cmdHistory.length ? cmdHistory[cmdIndex] : '';
  }
}

function pollLogs(force) {
  if (!curId) return;
  const r = call('logs', curId, logCursor);
  if (!r || !r.ok) return;
  if (r.next) logCursor = r.next;
  if (r.lines && r.lines.length) {
    const merged = logLines.concat(r.lines);
    const dropped = Math.max(0, merged.length - 600);
    logLines = merged.slice(-600);
    if (dropped > 0) logViewStart = Math.max(0, logViewStart - dropped);
    if (force) renderInitialLogs();
    else appendLogs(r.lines);
  } else if (force) {
    renderInitialLogs();
  }
}

function renderInitialLogs() {
  const pre = $('logPre');
  if (!pre) return;
  pre.innerHTML = '';
  logViewStart = Math.max(0, logLines.length - LOG_PAGE);
  logStick = true;
  appendLogs(logLines.slice(logViewStart));
  updateOlderBtn();
  scrollLogBottom();
}

function loadOlderLogs() {
  const pre = $('logPre');
  if (!pre || logViewStart <= 0) return;
  const start = Math.max(0, logViewStart - LOG_PAGE);
  const older = logLines.slice(start, logViewStart);
  logViewStart = start;
  const prevHeight = pre.scrollHeight;
  const prevTop = pre.scrollTop;
  const frag = document.createDocumentFragment();
  older.forEach(function (l) {
    frag.appendChild(makeLogSpan(l));
    if (isMcStarted(l)) frag.appendChild(makeStartedSpan());
  });
  pre.insertBefore(frag, pre.firstChild);
  pre.scrollTop = prevTop + (pre.scrollHeight - prevHeight);
  updateOlderBtn();
}

function updateOlderBtn() {
  const w = $('olderWrap');
  if (w) w.style.display = logViewStart > 0 ? '' : 'none';
}

function consoleScroll() {
  const pre = $('logPre');
  if (!pre) return;
  logStick = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 60;
  if (pre.scrollTop < 30) loadOlderLogs();
}

/* 服务器完全启动（Minecraft 输出 Done）时，追加一行绿色提示 */
function isMcStarted(l) {
  return /\bDone \(\d+(?:[.,]\d+)?s\)!/.test(l);
}

function makeStartedSpan() {
  const s = document.createElement('span');
  s.className = 'ln-ok';
  s.dataset.synthetic = '1';
  s.textContent = '服务器启动成功！\n';
  return s;
}

function makeLogSpan(l) {
  const span = document.createElement('span');
  span.dataset.raw = l;
  const zh = LOG_TR && typeof translateLog === 'function' ? translateLog(l) : null;
  if (zh) {
    span.textContent = zh + '\n';
    span.className = 'ln-tr';
    if (/失败|错误|异常|error|ERR|Exception|Unable|Failed|refused|timeout/i.test(l)) span.className += ' ln-err';
    else if (/Done|joined the game|启动完成|就绪/i.test(l)) span.className += ' ln-ok';
    span.dataset.tr = '1';
    span.onclick = function () { toggleLogLine(span); };
    return span;
  }
  span.textContent = l + '\n';
  if (/失败|错误|异常|error|ERR|Exception/i.test(l)) span.className = 'ln-err';
  else if (/已启动|安装完成|已生成|就绪/.test(l)) span.className = 'ln-ok';
  return span;
}

/* 点一行在「译文 / 原文」之间切换 */
function toggleLogLine(span) {
  if (!span.dataset.tr) return;
  const raw = span.dataset.raw || '';
  const zh = typeof translateLog === 'function' ? translateLog(raw) : null;
  const toRaw = span.dataset.rawon !== '1';
  span.dataset.rawon = toRaw ? '1' : '0';
  span.textContent = (toRaw ? raw : (zh || raw)) + '\n';
}

function toggleTr() {
  LOG_TR = !LOG_TR;
  const btn = $('trBtn');
  if (btn) { btn.classList.toggle('on', LOG_TR); btn.textContent = LOG_TR ? '中文' : '原文'; }
  renderInitialLogs();
  toast(LOG_TR ? '控制台已开中文翻译' : '已切回原文');
}

function logKey(s) {
  return String(s).replace(/\[[^\]]*\]/g, '').replace(/\d+/g, '#').trim();
}

/* apk 的进度条输出被原生转成一行行：ESCAPE 换成换行后，
   每帧是「7  37% ███」「8」「[0K」三行，这里把它们合成一条实时进度。 */
let dlLine = null;
let dlPkg = '';

function dlNoise(l) {
  return /^\s*$/.test(l) || /^8$/.test(l) || /^\[0K\s*$/.test(l);
}

function dlPctOf(l) {
  const m = String(l).match(/^\s*7\s+(\d{1,3})\s*%/);
  return m ? Math.min(100, parseInt(m[1], 10)) : -1;
}

function dlPkgOf(l) {
  const m = String(l).match(/^\((\d+)\/(\d+)\) Installing ([.\w+-]+)/);
  return m ? m[3] : '';
}

function dlText(pkg, pct) {
  const w = 14;
  const n = Math.round(pct / 100 * w);
  let bar = '';
  for (let i = 0; i < w; i++) bar += i < n ? '█' : '░';
  return '下载中 ' + (pkg || '软件包') + '  ' + bar + '  ' + pct + '%';
}

function appendLogs(lines) {
  const pre = $('logPre');
  if (!pre) return;
  const frag = document.createDocumentFragment();
  lines.forEach(function (l) {
    if (dlNoise(l)) return;
    const name = dlPkgOf(l);
    if (name) dlPkg = name;
    const pct = dlPctOf(l);
    if (pct >= 0) {
      if (!dlLine || !dlLine.parentNode) {
        dlLine = document.createElement('span');
        dlLine.className = 'ln-dl';
        frag.appendChild(dlLine);
      }
      dlLine.textContent = dlText(dlPkg, pct) + '\n';
      return;
    }
    const span = makeLogSpan(l);
    const prev = pre.lastChild;
    // 只合并带百分号的进度行，避免进度刷屏；普通日志不受影响
    if (prev && l.indexOf('%') >= 0 && logKey(prev.textContent) === logKey(l)) {
      prev.textContent = span.textContent;
      prev.className = span.className;
      return;
    }
    frag.appendChild(span);
    if (isMcStarted(l)) frag.appendChild(makeStartedSpan());
  });
  pre.appendChild(frag);
  while (pre.childNodes.length > 700) pre.removeChild(pre.firstChild);
  if (logStick) scrollLogBottom();
}

function scrollLogBottom() {
  const pre = $('logPre');
  if (pre) {
    logStick = true;
    pre.scrollTop = pre.scrollHeight;
  }
}

function clearLogs() {
  logLines = [];
  logViewStart = 0;
  const pre = $('logPre');
  if (pre) pre.innerHTML = '';
  updateOlderBtn();
  toast('已清屏');
}

/* 刷新控制台：从第 0 条重新拉取日志并重新渲染 */
function refreshLogs() {
  if (!curId) return;
  const r = call('logs', curId, 0);
  if (!r || !r.ok) return toast((r && r.error) || '刷新失败');
  logLines = (r.lines || []).slice(-600);
  logCursor = r.next || 0;
  renderInitialLogs();
  toast('控制台已刷新');
}

/* ================= 打开文件所在位置 ================= */

function envInfo() {
  const r = call('openFolder', curId, filePath || '', 'probe');
  return (r && r.ok) ? r : null;
}

function openLocation() {
  if (!curId) return;
  const info = envInfo() || {};
  const abs = info.path || '';
  const mt = !!info.mt;
  const api = info.api || 0;

  // Android 10 及以下且装了 MT：直接跳真实目录，最省事
  if (api > 0 && api < 30 && mt) {
    const r = call('openFolder', curId, filePath || '', 'mt');
    if (r && r.ok) { toast(r.note || '已在 MT 中打开'); return; }
  }
  showLocationSheet(abs, info);
}

function showLocationSheet(abs, info) {
  info = info || {};
  const mt = !!info.mt;
  const api = info.api || 0;
  const sys = info.sys !== false;
  const priv = !!info.private;
  const where = filePath ? filePath : '根目录';
  const shizukuTip = info.shizukuGranted ? '已授权 Shizuku'
    : (info.shizuku ? '未授权 Shizuku，可能读不到私有目录' : '需要 root 或 Shizuku 才能读私有目录');
  const exportTarget = 'Download/Sandbox/' + (box() ? box().name : 'sandbox');

  // Android 11 起私有目录基本读不到，优先导出
  const preferExport = api >= 30;

  const items = [
    '<button class="sheet-item' + (preferExport ? '' : ' reco') + '" onclick="doOpenLocation(\'mt\')">'
    + '<span class="si-ico">' + icon('phone') + '</span>'
    + '<span class="si-main"><span class="si-title">用 MT 管理器打开' + (preferExport ? '' : '<span class="si-badge">推荐</span>') + '</span>'
    + '<span class="si-desc">' + (mt ? '真实目录 · ' + shizukuTip : '未检测到 MT 管理器，点它会提示去安装') + '</span></span>'
    + icon('chevRight', 'row-chev') + '</button>',

    '<button class="sheet-item' + (preferExport ? ' reco' : '') + '" onclick="doOpenLocation(\'mtx\')">'
    + '<span class="si-ico">' + icon('folder') + '</span>'
    + '<span class="si-main"><span class="si-title">导出后用 MT 打开' + (preferExport ? '<span class="si-badge">推荐</span>' : '') + '</span>'
    + '<span class="si-desc">复制到 ' + esc(exportTarget) + '，无需 root，一定能打开</span></span>'
    + icon('chevRight', 'row-chev') + '</button>',

    '<button class="sheet-item" onclick="doOpenLocation(\'sys\')">'
    + '<span class="si-ico">' + icon('layers') + '</span>'
    + '<span class="si-main"><span class="si-title">系统文件管理器</span>'
    + '<span class="si-desc">' + (sys ? '真实目录 · 同样受私有目录限制' : '没有找到可用的文件管理器') + '</span></span>'
    + icon('chevRight', 'row-chev') + '</button>',

    '<button class="sheet-item" onclick="doOpenLocation(\'sysx\')">'
    + '<span class="si-ico">' + icon('external') + '</span>'
    + '<span class="si-main"><span class="si-title">导出后用系统文件管理器打开</span>'
    + '<span class="si-desc">导出到 ' + esc(exportTarget) + '</span></span>'
    + icon('chevRight', 'row-chev') + '</button>',

    abs ? '<button class="sheet-item" onclick="copyAbs()">'
      + '<span class="si-ico">' + icon('copy') + '</span>'
      + '<span class="si-main"><span class="si-title">复制路径</span>'
      + '<span class="si-desc mono">' + esc(abs) + '</span></span>'
      + icon('chevRight', 'row-chev') + '</button>' : ''
  ].join('');

  pendingCopy = abs;
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">文件所在位置</div>'
    + '<div class="sheet-sub">当前目录 <b class="mono">' + esc(where) + '</b>'
    + (abs && priv ? '<br><span class="mono">' + esc(abs) + '</span>' : '')
    + (priv ? '<br>这是应用私有目录，没有 root 时文件管理器读不进去，建议用「导出后用 MT 打开」。' : '')
    + '</div></div>'
    + '<div class="sheet-list">' + items + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button></div>');
}

function doOpenLocation(mode) {
  closeModal();
  const r = call('openFolder', curId, filePath || '', mode);
  if (!r) return toast('打开失败');
  if (r.ok) {
    if (r.opened === false) {
      toast(r.note || '已导出，请到下载目录查看');
      showExported(r.path);
    } else {
      toast(r.note || '已打开');
    }
  } else {
    toast(r.error || '打开失败');
  }
}

function showExported(path) {
  pendingCopy = path || '';
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">已导出</div>'
    + '<div class="sheet-sub mono">' + esc(path || '') + '</div></div>'
    + '<div class="sheet-list">'
    + '<button class="sheet-item" onclick="copyAbs()">'
    + '<span class="si-ico">' + icon('copy') + '</span>'
    + '<span class="si-main"><span class="si-title">复制导出路径</span>'
    + '<span class="si-desc">粘贴到 MT 管理器的地址栏即可跳转</span></span></button>'
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">知道了</button></div>');
}

/* ================= 操作 ================= */

function selectBox(id) {
  if (id === curId) {
    if (modalOpen) closeModal();
    return;
  }
  curId = id;
  logCursor = 0;
  logLines = [];
  filePath = '';
  lastPub = '';
  lastStatus = '';
  mcCache = { loading: false, versions: [], error: '', updated: 0 };
  if (modalOpen) closeModal();
  renderShell(true);
}

function toggleServer() {
  const b = box();
  if (!b) return;
  if (b.status === 'running' || b.status === 'starting') stopServer();
  else startServer();
}

function startServer() {
  const b = box();
  if (!b) return;
  const r = b.type === 'mc' ? call('launchMc', b.id, b.mem || 1024) : call('start', b.id);
  if (!r.ok) return toast(r.error || '启动失败');
  toast('正在启动...');
  setTimeout(tick, 500);
}

function stopServer() {
  const b = box();
  if (!b) return;
  const r = call('stop', b.id);
  if (!r.ok) return toast(r.error || '操作失败');
  toast('已请求停止');
  setTimeout(tick, 400);
}

function savePort() {
  const b = box();
  const input = $('portInput');
  if (!b || !input) return;
  const r = call('setPort', b.id, input.value);
  if (!r.ok) return toast(r.error || '端口保存失败');
  toast('端口已更新，重启后生效');
  renderView();
}

/* ================= SakuraFrp 联机 ================= */

var FRP = {
  loaded: false, loading: false, hasToken: false, user: null,
  tunnels: [], nodes: null, tid: 0, err: '', create: false,
  showAll: false, nodeId: 0
};

function frpOn() {
  const b = box();
  return !!b && b.linkMode === 'sakura';
}

function frpCall(action, payload) {
  const b = box();
  if (!b) return { ok: false, error: '沙箱不存在' };
  let r = null;
  try {
    r = call('frp', b.id, action, payload == null ? '' : String(payload));
  } catch (e) {
    return { ok: false, error: '联机组件无响应' };
  }
  if (!r || typeof r !== 'object') return { ok: false, error: '联机组件无响应' };
  return r;
}

function frpNodeOk(n) {
  return !!n && !!n.open && !n.offline && (FRP.showAll || !!n.game);
}

function frpLoad(force) {
  if (!frpOn()) return;
  if (FRP.loaded && !force) return;
  FRP.loading = true;
  let info = { ok: false };
  try {
    info = frpCall('info');
    FRP.hasToken = !!info.hasToken;
    FRP.user = info.user || null;
    FRP.tid = info.tunnelId || 0;
    FRP.err = info.error || '';
    if (FRP.hasToken) {
      const t = frpCall('tunnels');
      if (t.ok) {
        FRP.tunnels = t.items || [];
        FRP.tid = t.current || FRP.tid || (FRP.tunnels[0] ? FRP.tunnels[0].id : 0);
        FRP.err = '';
        if (FRP.tid && FRP.tid !== (info.tunnelId || 0)) frpCall('select', FRP.tid);
      } else {
        FRP.tunnels = [];
        FRP.err = t.error || '读取隧道失败';
      }
    } else {
      FRP.tunnels = [];
    }
  } catch (e) {
    FRP.err = '读取账号失败';
  }
  FRP.loaded = true;
  FRP.loading = false;
  if (tab === 'server') renderView();
}

function frpSaveToken() {
  const el = $('frpTokenInput');
  if (!el) return;
  const v = el.value.trim();
  if (v.length < 8) return toast('密钥不完整，请重新复制');
  el.blur();
  toast('正在验证访问密钥…');
  const r = frpCall('save', v);
  if (!r.ok) {
    FRP.err = r.error || '验证失败';
    renderView();
    return toast(FRP.err);
  }
  FRP.err = '';
  FRP.hasToken = true;
  FRP.user = r.user || null;
  FRP.loaded = false;
  toast('已绑定 ' + ((r.user && r.user.name) || 'SakuraFrp') + ' 账号');
  frpLoad(true);
}

function frpReload() {
  FRP.loaded = false;
  toast('正在刷新账号信息…');
  frpLoad(true);
}

function frpUnbind() {
  askConfirm('解绑 SakuraFrp', '只删除保存在本机的访问密钥，账号里的隧道不会受影响。', function () {
    frpCall('clear');
    FRP = { loaded: false, loading: false, hasToken: false, user: null, tunnels: [], nodes: null, tid: 0, err: '', create: false, showAll: false, nodeId: 0 };
    toast('已解绑');
    tick();
    renderView();
  });
}

function frpPick(tid) {
  const r = frpCall('select', tid);
  if (!r.ok) return toast(r.error || '选择失败');
  FRP.tid = tid;
  FRP.loaded = false;
  lastPub = '';
  tick();
  toast('已选用隧道 #' + tid + '，点「开始联机」连接');
  frpLoad(true);
}

function frpDel(tid) {
  askConfirm('删除隧道', '会在 SakuraFrp 账号里删除隧道 #' + tid + '，无法恢复。', function () {
    const r = frpCall('remove', tid);
    if (!r.ok) return toast(r.error || '删除失败');
    if (FRP.tid === tid) FRP.tid = 0;
    FRP.loaded = false;
    lastPub = '';
    toast('已删除隧道 #' + tid);
    tick();
    frpLoad(true);
  });
}

function frpNew() {
  if (!FRP.nodes) {
    toast('正在读取节点列表…');
    const r = frpCall('nodes');
    if (!r.ok) return toast(r.error || '读取节点失败');
    FRP.nodes = r.items || [];
    const first = FRP.nodes.filter(frpNodeOk)[0];
    FRP.nodeId = first ? first.id : 0;
  }
  FRP.create = true;
  renderView();
}

function frpToggleAll() {
  FRP.showAll = !FRP.showAll;
  const pool = (FRP.nodes || []).filter(frpNodeOk);
  if (!pool.some(function (n) { return n.id === FRP.nodeId; })) FRP.nodeId = pool[0] ? pool[0].id : 0;
  renderView();
}

function frpCreate() {
  const nameEl = $('frpName');
  const nodeEl = $('frpNode');
  const portEl = $('frpLocal');
  const remoteEl = $('frpRemote');
  const name = nameEl ? nameEl.value.trim() : '';
  const node = nodeEl ? Number(nodeEl.value) : 0;
  const port = portEl ? Number(portEl.value) : 0;
  const remote = remoteEl ? remoteEl.value.trim() : '';
  if (!node) return toast('请先选择一个节点');
  if (!port || port < 1 || port > 65535) return toast('本地端口填 1-65535');
  toast('正在创建隧道…');
  const r = frpCall('create', JSON.stringify({ name: name, node: node, port: port, remote: remote }));
  if (!r.ok) return toast(r.error || '创建失败');
  frpCall('select', r.id);
  FRP.tid = r.id;
  FRP.create = false;
  FRP.loaded = false;
  toast('已创建隧道 #' + r.id + '（' + (r.remote ? '远程端口 ' + r.remote : '远程端口待分配') + '）');
  frpLoad(true);
}

function frpPanel(b) {
  let h = '<div class="frp-panel">';
  if (!FRP.hasToken) {
    h += '<div class="frp-title">' + icon('link') + '<b>SakuraFrp 账号</b></div>'
      + '<div class="field-hint" style="margin:7px 0 9px">在 natfrp.com 登录后打开「用户中心 → 访问密钥」，整串复制到这里。密钥只存在本机，隧道照旧归你的账号所有。</div>'
      + '<input id="frpTokenInput" class="cf-inp" type="password" placeholder="访问密钥" autocomplete="off" spellcheck="false">'
      + '<button class="btn primary block" style="margin-top:9px" onclick="frpSaveToken()">保存并验证</button>'
      + (FRP.err ? '<div class="frp-err">' + esc(FRP.err) + '</div>' : '')
      + (FRP.loading ? '<div class="field-hint" style="margin-top:8px">正在读取…</div>' : '');
    return h + '</div>';
  }
  const u = FRP.user || {};
  const used = FRP.tunnels.length;
  h += '<div class="frp-title">' + icon('link') + '<b>' + esc(u.name || 'SakuraFrp') + '</b>'
    + '<span class="frp-tag">' + used + '/' + (u.tunnels || 0) + ' 隧道</span>'
    + '<button class="frp-mini" onclick="frpReload()">刷新</button>'
    + '<button class="frp-mini" onclick="frpUnbind()">解绑</button></div>';
  if (u.dayTraffic) {
    h += '<div class="field-hint" style="margin:4px 0 0">今日已用 ' + fmtSize(u.dayTraffic)
      + (u.leftTraffic != null ? ' · 剩余流量 ' + fmtSize(u.leftTraffic) : '') + '</div>';
  }
  h += '<div class="frp-list">';
  if (!FRP.tunnels.length) {
    h += '<div class="frp-empty">账号里还没有隧道，新建一条就能用</div>';
  } else {
    for (let i = 0; i < FRP.tunnels.length; i++) {
      const t = FRP.tunnels[i];
      const on = t.id === FRP.tid;
      const addr = (t.host ? t.host + ':' + t.remote : (t.remote ? '远程端口 ' + t.remote : '远程端口未分配'));
      h += '<div class="frp-t' + (on ? ' on' : '') + '" onclick="frpPick(' + t.id + ')">'
        + '<span class="frp-radio"></span>'
        + '<div class="frp-t-main"><b>' + esc(t.name || ('#' + t.id)) + '</b>'
        + '<span>' + esc(t.nodeName || '节点') + ' · 本地 ' + t.localPort + ' → ' + esc(addr) + '</span>'
        + (t.game ? '' : '<span class="frp-warn-line">该节点不是公开游戏节点，公开宣传有封号风险</span>')
        + '</div>'
        + '<button class="frp-x" onclick="event.stopPropagation();frpDel(' + t.id + ')">' + icon('trash') + '</button>'
        + '</div>';
    }
  }
  h += '</div>';
  if (FRP.create) {
    const pool = (FRP.nodes || []).filter(frpNodeOk);
    let opts = '';
    for (let i = 0; i < pool.length; i++) {
      const n = pool[i];
      opts += '<option value="' + n.id + '"' + (n.id === FRP.nodeId ? ' selected' : '') + '>'
        + esc(n.name) + (n.game ? ' · 游戏' : '') + (n.vip > 0 ? ' · VIP' : '') + '</option>';
    }
    h += '<div class="frp-form">'
      + '<input id="frpName" class="cf-inp" placeholder="隧道名" value="' + esc('MC-' + (b.port || '')) + '">'
      + (opts
        ? '<select id="frpNode" class="cf-inp" style="margin-top:8px" onchange="FRP.nodeId=Number(this.value)">' + opts + '</select>'
        : '<div class="frp-err" style="margin-top:8px">没有可用的游戏节点，换设备网络或稍后再试</div>')
      + '<div class="frp-pair" style="margin-top:8px">'
      + '<input id="frpLocal" class="cf-inp" type="number" inputmode="numeric" placeholder="本地端口" value="' + (b.port || 25565) + '">'
      + '<input id="frpRemote" class="cf-inp" type="number" inputmode="numeric" placeholder="远程端口（可空）">'
      + '</div>'
      + '<label class="frp-check" onclick="frpToggleAll()"><span class="frp-box' + (FRP.showAll ? ' on' : '') + '"></span>显示全部节点（含非游戏节点）</label>'
      + '<div class="frp-row"><button class="btn primary grow"' + (opts ? '' : ' disabled') + ' onclick="frpCreate()">创建并选中</button>'
      + '<button class="btn ghost" onclick="FRP.create=false;renderView()">取消</button></div>'
      + '<div class="field-hint">公开的服务器（贴群、发视频）只能用带「游戏」标记的节点，否则账号会被封。自己人玩可以随便选。</div>'
      + '</div>';
  } else {
    h += '<button class="btn block" style="margin-top:9px" onclick="frpNew()">' + icon('plus') + '新建隧道</button>';
  }
  if (FRP.err) h += '<div class="frp-err">' + esc(FRP.err) + '</div>';
  return h + '</div>';
}

function genTunnel() {
  userStopped = false;
  const b = box();
  if (!b) return;
  if (b.linkMode === 'sakura') {
    if (b.status !== 'running') return toast('请先启动服务器');
    if (!FRP.hasToken) return toast('请先填写 SakuraFrp 访问密钥');
    if (!FRP.tid) return toast('请先选择或新建一个隧道');
    const rs = frpCall('start', FRP.tid);
    if (!rs.ok) return toast(rs.error || 'SakuraFrp 启动失败');
    toast('正在连接 SakuraFrp 节点，请稍候');
    tick();
    return;
  }
  if (b.status !== 'running') return toast('请先启动服务器');
  if (b.publicUrl) {
    const r0 = call('tunnel', b.id, 'stop');
    if (!r0.ok) return toast(r0.error);
  }
  const r = call('tunnel', b.id, 'start');
  if (!r.ok) return toast(r.error || '隧道启动失败');
  toast('正在生成公网链接，请稍候');
  setTimeout(function () { tick(); }, 600);
}

function setLinkMode(mode) {
  const b = box();
  if (!b) return;
  if (b.type === 'mc' && mode === 'fixed') return toast('MC 不支持固定域名模式');
  if (mode === 'sakura') {
    const rs = frpCall('mode');
    if (!rs.ok) return toast(rs.error || '切换失败');
    lastPub = '';
    lastStatus = '';
    const st = call('state');
    if (st && st.boxes) S = st;
    FRP.loaded = false;
    FRP.loading = false;
    if (tab === 'server') renderView();
    toast('已切换为 SakuraFrp 联机');
    tick();
    frpLoad(true);
    return;
  }
  const r = call('setLinkMode', b.id, mode);
  if (!r.ok) return toast(r.error || '切换失败');
  lastPub = '';
  lastStatus = '';
  const st = call('state');
  if (st && st.boxes) S = st;
  if (tab === 'server') renderView();
  toast(mode === 'fixed' ? '已切换为固定域名，请填写 Token 与域名'
    : mode === 'ipv6' ? '已切换为 IPv6 直连'
    : b.type === 'mc' ? '已切换为快速联机（Pinggy TCP）' : '已切换为随机地址');
  tick();
}

function saveCfDomain() {
  const dEl = document.getElementById('cfDomainInput');
  const tEl = document.getElementById('cfTokenInput');
  if (!dEl) return;
  const d = dEl.value.trim();
  if (!d) return toast('请填写域名，例如 site.example.com');
  const r = call('setTunnelDomain', box().id, tEl ? tEl.value.trim() : '', d);
  if (!r.ok) return toast(r.error || '保存失败');
  if (tEl) tEl.value = '';
  toast('已保存固定域名，正在连接');
  tick();
}

function stopTunnel() {
  userStopped = true;
  const b = box();
  if (!b) return;
  call('tunnel', b.id, 'stop');
  lastPub = '';
  lastStatus = '';
  toast('已关闭隧道');
  if (tab === 'server') renderView();
}

function openPublic() {
  const b = box();
  if (b && b.publicUrl) call('open', b.publicUrl);
}

function openSite() {
  const b = box();
  if (!b) return;
  if (b.status !== 'running') return toast('请先启动服务器');
  const r = call('open', b.lanUrl);
  if (!r.ok) toast(r.error || '无法打开');
}

/* ================= 沙箱切换 / 管理 ================= */

function openSwitcher() {
  const list = S.boxes.length
    ? S.boxes.map(function (b) {
        const t = TYPES[b.type] || TYPES.web;
        return '<button class="sheet-item" onclick="selectBox(\'' + b.id + '\')">'
          + '<span class="si-ico ' + (b.id === curId ? '' : '') + '">' + (b.id === curId ? icon('check') : t.short) + '</span>'
          + '<span class="si-main"><span class="si-title">' + esc(b.name) + '</span>'
          + '<span class="si-desc">' + statusText(b.status) + ' · 端口 ' + b.port + ' · ' + t.name + '</span></span>'
          + '<i class="dot ' + b.status + '"></i></button>';
      }).join('')
    : '<div class="empty">还没有沙箱</div>';

  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">切换沙箱</div>'
    + '<div class="sheet-sub">共 ' + S.boxes.length + ' 个 · 每个沙箱目录与端口相互隔离</div></div>'
    + '<div class="sheet-list">' + list + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button>'
    + '<button class="btn primary" onclick="showNewSandbox()">' + icon('plus') + '新建沙箱</button></div>');
}

function openBoxMenu() {
  const b = box();
  if (!b) return;
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">' + esc(b.name) + '</div>'
    + '<div class="sheet-sub">' + (TYPES[b.type] || TYPES.web).name + ' · 端口 ' + b.port + ' · ' + statusText(b.status) + '</div></div>'
    + '<div class="sheet-list">'
    + sheetItem('edit', '重命名', '修改沙箱显示名称', 'askRename()')
    + sheetItem('folder', '浏览文件', '查看和编辑沙箱目录', 'goTab(\'files\')')
    + sheetItem('terminal', '控制台', '查看实时日志、执行指令', 'goTab(\'console\')')
    + sheetItem('copy', '复制局域网地址', b.lanUrl, 'copyText(box().lanUrl)')
    + sheetItem('plus', '新建沙箱', '再开一个独立的沙箱', 'showNewSandbox()')
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button>'
    + '<button class="btn danger" onclick="askDelete()">' + icon('trash') + '删除沙箱</button></div>');
}

function sheetItem(ico, title, desc, onclick, reco) {
  return '<button class="sheet-item' + (reco ? ' reco' : '') + '" onclick="' + onclick + '">'
    + '<span class="si-ico">' + icon(ico) + '</span>'
    + '<span class="si-main"><span class="si-title">' + esc(title) + '</span>'
    + '<span class="si-desc">' + esc(desc) + '</span></span>'
    + icon('chevRight', 'row-chev') + '</button>';
}

function askRename() {
  const b = box();
  if (!b) return;
  inputModal('重命名沙箱', '最多 24 个字符', '例如：我的网站', b.name, function (v) {
    const r = call('rename', b.id, v);
    if (!r.ok) return toast(r.error || '重命名失败');
    const st = call('state');
    if (st && st.boxes) S = st;
    renderShell(true);
    toast('名称已更新');
  });
}

function askDelete() {
  const b = box();
  if (!b) return;
  askConfirm('删除沙箱', '将永久删除「' + b.name + '」及其全部文件，无法恢复。', function () {
    const r = call('remove', b.id);
    if (!r.ok) return toast(r.error || '删除失败');
    curId = '';
    filePath = '';
    toast('沙箱已删除');
    const st = call('state');
    if (st && st.boxes) S = st;
    curId = S.boxes.length ? S.boxes[0].id : '';
    renderShell(true);
  });
}

/* ================= MC ================= */

function refreshMc(silent) {
  const b = box();
  if (!b) return;
  const r = call('refreshMc', b.id);
  if (!r.ok && !silent) return toast(r.error || '刷新失败');
  mcCache.loading = true;
  const hint = $('verHint');
  if (hint) hint.textContent = '正在获取版本列表...';
  pollMc(true);
}

function pollMc(force) {
  if (!force && tab !== 'server') return;
  const b = box();
  if (!b || b.type !== 'mc') return;
  const r = call('mcVersions', b.id);
  if (!r || r.error) return;
  const prev = (mcCache.versions || []).length + '|' + mcCache.loading;
  mcCache = r;
  const now = (r.versions || []).length + '|' + r.loading;
  if (now !== prev || force) {
    fillVersions(b);
    const hint = $('verHint');
    if (hint) {
      if (r.loading) hint.textContent = '正在获取版本列表...';
      else if (r.error) hint.textContent = '获取失败：' + r.error;
      else if (b.version) hint.textContent = '当前已安装：' + b.version;
      else hint.textContent = '共 ' + (r.versions || []).length + ' 个版本，仅显示正式版';
    }
  }
}

function fillVersions(b) {
  const sel = $('verSelect');
  if (!sel) return;
  const releases = (mcCache.versions || []).filter(function (v) { return v.type === 'release'; });
  if (!releases.length) return;
  const saved = mcSel(b).game || '';
  const current = sel.value || saved || b.version || '';
  sel.innerHTML = releases.map(function (v) {
    return '<option value="' + esc(v.id) + '">' + esc(v.id) + '</option>';
  }).join('');
  if (current) {
    for (let i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === current) { sel.selectedIndex = i; break; }
    }
  }
}

function installMc() { startInstall(); }

/* ================= 模组加载器 / 模组 / 插件 ================= */

const MC_LOADERS = [
  { id: 'vanilla', name: '原版', tag: '官方', mods: false, plugins: false,
    desc: 'Mojang 官方服务端，下载最快。不能装模组或插件。' },
  { id: 'fabric', name: 'Fabric', tag: '模组', mods: true, plugins: false,
    desc: '轻量模组加载器，启动快、跟进新版本快，优化类模组基本都优先支持它。' },
  { id: 'forge', name: 'Forge', tag: '模组', mods: true, plugins: false,
    desc: '模组数量最多，老整合包基本都用它。安装时要在沙箱里跑官方安装器，比其它加载器慢很多。' },
  { id: 'paper', name: 'Paper', tag: '插件', mods: false, plugins: true,
    desc: '高兼容插件服务端，能跑 Bukkit / Spigot 插件，性能比原版好；不能装模组。' }
];

let wizStage = '';
let pickKind = 'mod';
let pickBox = '';
let pickHits = [];
let pickTotal = 0;
let pickOffset = 0;
let pickQ = '';
let pickLoading = false;
let pickTimer = 0;
let pickTr = { q: '', hits: [], cn: '', miss: false };
let pickImpAt = 0;
let pickImpSig = '';
let pickImpChk = 0;

function loaderMeta(id) {
  for (let i = 0; i < MC_LOADERS.length; i++) if (MC_LOADERS[i].id === id) return MC_LOADERS[i];
  return MC_LOADERS[0];
}

function mcSelById(id) {
  let o = null;
  try { o = JSON.parse(localStorage.getItem('sb_mc_' + id) || 'null'); } catch (e) { o = null; }
  if (!o || typeof o !== 'object') o = {};
  if (!o.loader) o.loader = 'vanilla';
  if (typeof o.game !== 'string') o.game = '';
  if (!Array.isArray(o.mods)) o.mods = [];
  if (!Array.isArray(o.plugins)) o.plugins = [];
  return o;
}

function mcSel(b) { return mcSelById(b.id); }

function mcSelSaveId(id, o) {
  try { localStorage.setItem('sb_mc_' + id, JSON.stringify(o)); } catch (e) { /* 忽略 */ }
}

function mcSelSave(b, o) { mcSelSaveId(b.id, o); }

function forgeOk(game) {
  const p = String(game || '').split('.');
  if (p.length < 2) return false;
  const a = parseInt(p[0].replace(/[^0-9]/g, '') || '0', 10);
  const b = parseInt(p[1].replace(/[^0-9]/g, '') || '0', 10);
  if (a !== 1) return a > 1;
  return b >= 13;
}

function currentGame() {
  const b = box();
  const st = b ? mcSel(b) : { game: '' };
  const sel = $('verSelect');
  return (sel && sel.value) || st.game || '';
}

function renderLoaderRow() {
  const b = box();
  if (!b || b.type !== 'mc') return;
  const st = mcSel(b);
  const game = currentGame();
  const el = $('ldrRow');
  if (!el) return;
  el.innerHTML = MC_LOADERS.map(function (m) {
    const off = m.id === 'forge' && !!game && !forgeOk(game);
    return '<button class="ldr' + (st.loader === m.id ? ' on' : '') + (off ? ' off' : '') + '"'
      + (off ? ' disabled' : '') + ' onclick="setLoader(\'' + m.id + '\')">'
      + '<b>' + m.name + '</b><span>' + m.tag + '</span></button>';
  }).join('');
  const hint = $('ldrHint');
  if (hint) {
    if (st.loader === 'forge' && game && !forgeOk(game)) {
      hint.textContent = 'Forge 只支持 1.13 及以上；1.12.2 及更早的服务端要手动配置，这里做不了。';
    } else {
      hint.textContent = loaderMeta(st.loader).desc;
    }
  }
  renderSelFields();
}

function setLoader(id) {
  const b = box();
  if (!b) return;
  const st = mcSel(b);
  if (st.loader === id) return;
  const m = loaderMeta(id);
  let drop = 0;
  if (!m.mods && st.mods.length) { drop += st.mods.length; st.mods = []; }
  if (!m.plugins && st.plugins.length) { drop += st.plugins.length; st.plugins = []; }
  st.loader = id;
  mcSelSave(b, st);
  renderLoaderRow();
  if (drop) toast('已清空 ' + drop + ' 个不兼容的选择');
}

function onVerChange() {
  const b = box();
  if (!b) return;
  const st = mcSel(b);
  const ver = ($('verSelect') || {}).value || '';
  if (ver && st.game && ver !== st.game && (st.mods.length || st.plugins.length)) {
    st.mods = [];
    st.plugins = [];
    toast('版本变了，已清空不兼容的模组 / 插件');
  }
  if (ver) st.game = ver;
  mcSelSave(b, st);
  renderLoaderRow();
}

function selBlock(kind, label, items, hint) {
  const chips = items.length
    ? '<div class="sel-chips">' + items.map(function (it) {
      return '<button class="sel-chip" onclick="removeSel(\'' + kind + '\',\'' + esc(it.id) + '\')">'
        + esc(it.title) + ' <i>×</i></button>';
    }).join('') + '</div>'
    : '';
  return '<label>' + label + (items.length ? '<span class="cnt">' + items.length + '</span>' : '') + '</label>'
    + chips
    + '<button class="btn' + (kind === 'plugin' ? ' ghost' : '') + ' block" onclick="openPicker(\'' + kind + '\')">'
    + icon('plus') + ' ' + (kind === 'mod' ? '添加模组' : '添加插件') + '</button>'
    + '<div class="field-hint">' + hint + '</div>';
}

function renderSelFields() {
  const b = box();
  if (!b || b.type !== 'mc') return;
  const st = mcSel(b);
  const m = loaderMeta(st.loader);
  const mf = $('modField');
  if (mf) {
    mf.innerHTML = m.mods
      ? selBlock('mod', '模组', st.mods, '在软件内搜索 Modrinth，可多选，中英文都能搜；也可以导入手机里的 .jar。只显示支持 ' + m.name + ' 和当前版本的服务端模组。')
      : '<label>模组</label><div class="field-hint">' + m.name + ' 不能装模组。要用模组请把加载器换成 Fabric 或 Forge。</div>';
  }
  const pf = $('pluginField');
  if (pf) {
    pf.innerHTML = m.plugins
      ? selBlock('plugin', '插件', st.plugins, '打开就能看到热门插件，也可以搜索；只显示支持当前版本的 Paper / Spigot 插件。')
      : '<label>插件</label><div class="field-hint">' + m.name + ' 不能装插件。要用插件请把加载器换成 Paper。</div>';
  }
}

function removeSel(kind, id) {
  const b = box();
  if (!b) return;
  const st = mcSel(b);
  const arr = kind === 'mod' ? st.mods : st.plugins;
  st[kind === 'mod' ? 'mods' : 'plugins'] = arr.filter(function (x) { return x.id !== id; });
  mcSelSave(b, st);
  renderSelFields();
  renderPickCtx();
}

/* ---------- 选择面板 ---------- */

function openPicker(kind) {
  const b = box();
  if (!b) return;
  const st = mcSel(b);
  const m = loaderMeta(st.loader);
  if (kind === 'mod' && !m.mods) return toast(m.name + ' 不能装模组，先换 Fabric 或 Forge');
  if (kind === 'plugin' && !m.plugins) return toast(m.name + ' 不能装插件，先换 Paper');
  const game = currentGame();
  if (!game) return toast('先在上面选一个服务端版本');
  pickKind = kind;
  pickBox = b.id;
  pickQ = '';
  pickHits = [];
  pickTotal = 0;
  pickOffset = 0;
  pickLoading = true;
  let el = $('pickRoot');
  if (!el) {
    el = document.createElement('div');
    el.id = 'pickRoot';
    el.className = 'cmdb';
    document.body.appendChild(el);
  }
  el.innerHTML = '<div class="cmdb-head">'
    + '<button class="icon-btn" onclick="closePicker()" title="返回">' + icon('x') + '</button>'
    + '<div class="cmdb-title">' + (kind === 'mod' ? '添加模组' : '添加插件') + '</div>'
    + '<span class="cmdb-count" id="pickCount"></span></div>'
    + '<div class="cmdb-search"><input id="pickInput" autocomplete="off" placeholder="'
    + (kind === 'mod' ? '搜模组名，中英文都行：钠、小地图、sodium' : '搜插件名，中英文都行：权限、商店、luckperms')
    + '" oninput="pickType(this.value)"></div>'
    + '<div class="pick-local" id="pickLocal"></div>'
    + '<div class="pick-ctx" id="pickCtx"></div>'
    + '<div class="cmdb-list" id="pickList"></div>'
    + '<div class="pick-foot"><button class="btn ghost" onclick="closePicker(1)">取消</button>'
    + '<button class="btn primary grow" id="pickDone" onclick="closePicker()">完成</button></div>';
  el.style.display = 'flex';
  renderPickCtx();
  renderPickList('');
  pickSearch(true);
  setTimeout(renderPickLocal, 0);
}

function closePicker(silent) {
  const el = $('pickRoot');
  if (el) el.style.display = 'none';
  renderSelFields();
  if (!silent) depPrompt();
}

/* 关面板时兜底：已选模组还有没加的前置就提醒一次（只算已知的，不发新请求） */
var pendingDeps = [];

function depMissing() {
  const st = mcSelById(pickBox);
  const arr = pickKind === 'mod' ? st.mods : st.plugins;
  const chosen = {};
  arr.forEach(function (x) { chosen[x.id] = 1; });
  const tail = '|' + depLoaders(pickKind, st.loader).join(',') + '|' + (currentGame() || '');
  const miss = [];
  Object.keys(DEP).forEach(function (k) {
    if (k.slice(-tail.length) !== tail) return;
    const id = k.slice(0, k.length - tail.length);
    if (!chosen[id]) return;
    (DEP[k].req || []).forEach(function (x) {
      if (chosen[x.id]) return;
      for (let i = 0; i < miss.length; i++) if (miss[i].id === x.id) return;
      miss.push(x);
    });
  });
  return miss;
}

function depPrompt() {
  const miss = depMissing();
  if (!miss.length) return;
  pendingDeps = miss;
  showModal('<h3>还有前置没加</h3>'
    + '<div class="sub">' + esc(miss.map(function (x) { return x.title || x.slug; }).join('、'))
    + ' 是已选模组的前置，不加可能起不来。</div>'
    + '<div class="modal-actions"><button class="btn ghost" onclick="closeModal()">就这样</button>'
    + '<button class="btn primary" onclick="depAddAll()">全部加入</button></div>');
}

function depAddAll() {
  const list = pendingDeps || [];
  pendingDeps = [];
  closeModal();
  list.forEach(function (x) { depAdd(x.id); });
}

function pickType(v) {
  pickQ = String(v || '').trim();
  if (pickTimer) clearTimeout(pickTimer);
  pickTimer = setTimeout(function () { pickSearch(true); }, 320);
}

/* ---------- 搜索：优先走 WebView 里的异步 fetch ----------
   原生 search 是同步 JavascriptInterface，请求期间整个界面会卡住；
   直接在 WebView 里 fetch 就不卡，还能取消上一次请求、缓存结果。 */

var MOD_API = 'https://api.modrinth.com/v2/search';
var PICK_CACHE = {};
var pickSeq = 0;
var pickCtl = null;
var jsNet = 1;        // 1 可用；连续失败 2 次就永久退回原生通道
var jsNetFail = 0;

function pickFacets(kind, loader, game) {
  const g = [];
  g.push(['project_type:' + (kind === 'plugin' ? 'plugin' : 'mod')]);
  if (kind === 'plugin') {
    g.push(['categories:paper', 'categories:spigot', 'categories:bukkit', 'categories:folia']);
  } else {
    g.push(['categories:' + (loader || 'fabric')]);
  }
  if (game) g.push(['versions:' + game]);
  if (kind !== 'plugin') g.push(['server_side:required', 'server_side:optional']);
  return JSON.stringify(g);
}

function pickHitsFromApi(j) {
  const out = [];
  (j.hits || []).forEach(function (h) {
    out.push({
      id: h.project_id || '', slug: h.slug || '', title: h.title || '',
      desc: h.description || '', dl: h.downloads || 0,
      author: h.author || '', icon: h.icon_url || ''
    });
  });
  return out;
}

/* ---------- 前置（依赖）查询 ----------
   选中一个模组后去查它在当前加载器 / 版本下的最新版本，
   取出 dependency_type=required 的项目，卡片底下给一行红字。 */

var DEP = {};        // key -> { items, at }
var DEP_BUSY = {};
var DEP_ITEM = {};   // projectId -> hit 结构，点击红字时用
var DEP_TTL = 30 * 60 * 1000;

function depLoaders(kind, loader) {
  return kind === 'plugin' ? ['paper', 'spigot', 'bukkit'] : [loader || 'fabric'];
}

function depKey(id, loader, game) {
  return id + '|' + depLoaders(pickKind, loader).join(',') + '|' + (game || '');
}

function depFill(list) {
  const out = [];
  (list || []).forEach(function (d) {
    if (!d || !d.project_id) return;
    if (out.some(function (x) { return x.id === d.project_id; })) return;
    const known = DEP_ITEM[d.project_id];
    out.push(known || { id: d.project_id, slug: '', title: '', desc: '', dl: 0, icon: '', author: '' });
  });
  return out;
}

function depLookup(hit, cb) {
  if (!hit || !hit.id) { if (cb) cb(); return; }
  const st = mcSelById(pickBox);
  const game = currentGame();
  const key = depKey(hit.id, st.loader, game);
  const c = DEP[key];
  if (c && Date.now() - c.at < DEP_TTL) { if (cb) cb(c); return; }
  if (DEP_BUSY[key]) return;
  DEP_BUSY[key] = 1;
  const url = 'https://api.modrinth.com/v2/project/' + encodeURIComponent(hit.id) + '/version'
    + '?loaders=' + encodeURIComponent(JSON.stringify(depLoaders(pickKind, st.loader)))
    + '&game_versions=' + encodeURIComponent(JSON.stringify(game ? [game] : []));
  fetch(url).then(function (r) {
    return r.ok ? r.json() : [];
  }).then(function (vers) {
    const v = Array.isArray(vers) && vers.length ? vers[0] : null;
    const req = depFill(v ? v.dependencies.filter(function (d) {
      return d && d.dependency_type === 'required';
    }) : []);
    const bad = depFill(v ? v.dependencies.filter(function (d) {
      return d && d.dependency_type === 'incompatible';
    }) : []);
    const miss = [];
    req.concat(bad).forEach(function (x) {
      if (!x.title && miss.indexOf(x.id) < 0) miss.push(x.id);
    });
    if (!miss.length) return { req: req, bad: bad };
    return fetch('https://api.modrinth.com/v2/projects?ids=' + encodeURIComponent(JSON.stringify(miss)))
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (ps) {
        (ps || []).forEach(function (p) {
          if (!p || !p.id) return;
          DEP_ITEM[p.id] = {
            id: p.id, slug: p.slug || '', title: p.title || '',
            desc: p.description || '', dl: p.downloads || 0,
            icon: p.icon_url || '', author: ''
          };
        });
        return { req: depFill(req.map(function (x) { return { project_id: x.id }; })), bad: depFill(bad.map(function (x) { return { project_id: x.id }; })) };
      });
  }).then(function (res) {
    DEP[key] = { req: res.req || [], bad: res.bad || [], at: Date.now() };
  }).catch(function () {
    DEP[key] = { req: [], bad: [], at: Date.now() };
  }).then(function () {
    delete DEP_BUSY[key];
    if (cb) cb(DEP[key]);
  });
}

var depRenderTimer = 0;

function depFlush() {
  if (depRenderTimer) return;
  depRenderTimer = setTimeout(function () {
    depRenderTimer = 0;
    renderPickList('');
  }, 120);
}

/* 搜索结果出来后先在后台把前几个模组的前置查好，点选时就能立刻出红字 */
function depPrefetch() {
  if (!jsNet || !pickHits.length) return;
  const list = pickHits.slice(0, 6);
  const st = mcSelById(pickBox);
  for (let i = 0; i < list.length; i++) {
    const h = list[i];
    if (!h || !h.id) continue;
    const key = depKey(h.id, st.loader, currentGame());
    if (DEP[key] || DEP_BUSY[key]) continue;
    (function (hit, delay) {
      setTimeout(function () { depLookup(hit, depFlush); }, delay);
    })(h, 80 + i * 200);
  }
}

/* 卡片底下那几行红字：前置 + 冲突 */
function depCache(id) {
  const st = mcSelById(pickBox);
  return DEP[depKey(id, st.loader, currentGame())];
}

function selList() {
  const st = mcSelById(pickBox);
  return pickKind === 'mod' ? st.mods : st.plugins;
}

function conflictPairs() {
  const arr = selList();
  const chosen = {};
  const names = {};
  arr.forEach(function (x) { chosen[x.id] = 1; names[x.id] = x.title || x.slug || x.id; });
  const tail = '|' + depLoaders(pickKind, mcSelById(pickBox).loader).join(',') + '|' + (currentGame() || '');
  const out = [];
  Object.keys(DEP).forEach(function (k) {
    if (k.slice(-tail.length) !== tail) return;
    const a = k.slice(0, k.length - tail.length);
    if (!chosen[a]) return;
    (DEP[k].bad || []).forEach(function (x) {
      if (!chosen[x.id]) return;
      out.push({ a: a, b: x.id, an: names[a], bn: x.title || names[x.id] || x.slug });
    });
  });
  return out;
}

function depLine(h) {
  const c = depCache(h.id);
  const key = depKey(h.id, mcSelById(pickBox).loader, currentGame());
  const chosen = {};
  selList().forEach(function (x) { chosen[x.id] = 1; });
  const on = !!chosen[h.id];
  let html = '';
  if (on) {
    if (!c) {
      if (DEP_BUSY[key]) html += '<div class="mcard-dep wait">正在查前置…</div>';
    } else if (c.req && c.req.length) {
      const need = c.req.filter(function (x) { return !chosen[x.id]; });
      if (need.length) {
        html += '<div class="mcard-dep">此' + (pickKind === 'mod' ? '模组' : '插件') + '有前置，为'
          + need.map(function (x) {
            return '<button class="dep-link" onclick="event.stopPropagation();depAdd(\'' + esc(x.id) + '\')">'
              + esc(x.title || x.slug || x.id) + '</button>';
          }).join('、') + '</div>';
      }
    }
  }
  const mine = [];
  conflictPairs().forEach(function (p) {
    let other = '';
    if (p.a === h.id) other = p.bn;
    else if (p.b === h.id) other = p.an;
    if (other && mine.indexOf(other) < 0) mine.push(other);
  });
  if (mine.length) {
    html += '<div class="mcard-dep">与已选的 ' + esc(mine.join('、')) + ' 冲突，不能一起装</div>';
  }
  return html;
}

/* 点红字里的名字：直接加进已选 */
function depAdd(id) {
  const it = DEP_ITEM[id];
  if (!it) return;
  const st = mcSelById(pickBox);
  const arr = pickKind === 'mod' ? st.mods : st.plugins;
  for (let i = 0; i < arr.length; i++) if (arr[i].id === id) return;
  arr.push({ id: it.id, slug: it.slug, title: it.title, desc: it.desc, dl: it.dl, icon: it.icon });
  mcSelSaveId(pickBox, st);
  toast('已加上前置 ' + (it.title || it.slug));
  renderPickList('');
  renderPickCtx();
  renderSelFields();
  depLookup(it, function () { renderPickList(''); });
}

function pickApply(hits, total, reset, key) {
  pickLoading = false;
  pickHits = reset ? hits : pickHits.concat(hits);
  pickTotal = total >= 0 ? total : pickHits.length;
  if (key) PICK_CACHE[key] = { hits: hits, total: pickTotal, at: Date.now() };
  renderPickList('');
  renderPickCtx();
}

function pickFetch(q, loader, game, offset, finish, onFail) {
  var ctl = null;
  try { if (window.AbortController) ctl = new AbortController(); } catch (e) { ctl = null; }
  if (pickCtl) { try { pickCtl.abort(); } catch (e) { /* 忽略 */ } }
  pickCtl = ctl;
  var timedOut = false;
  var timer = setTimeout(function () { timedOut = true; if (ctl) ctl.abort(); }, 12000);
  var url = MOD_API + '?limit=20&offset=' + offset
    + '&index=' + (q ? 'relevance' : 'downloads')
    + '&query=' + encodeURIComponent(q || '')
    + '&facets=' + encodeURIComponent(pickFacets(pickKind, loader, game));
  fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (j) {
    clearTimeout(timer);
    jsNetFail = 0;
    finish(pickHitsFromApi(j), typeof j.total_hits === 'number' ? j.total_hits : -1);
  }).catch(function (e) {
    clearTimeout(timer);
    // 被新一次输入取消的请求直接丢掉，不报错
    if (!timedOut && e && e.name === 'AbortError') return;
    onFail();
  });
}

function pickNative(q, offset, finish, fail) {
  const st = mcSelById(pickBox);
  const body = JSON.stringify({
    kind: pickKind, loader: st.loader, game: currentGame(), q: q, offset: offset
  });
  setTimeout(function () {
    const r = call('wizard', pickBox, 'search', body);
    if (!r || !r.ok) { fail((r && r.error) || '搜索失败'); return; }
    finish(r.hits || [], r.total || 0);
  }, 30);
}

function pickNetSearch(q, loader, game, reset, key) {
  const seq = ++pickSeq;
  pickLoading = true;
  renderPickList('');
  const offset = reset ? 0 : pickOffset;
  const finish = function (hits, total) {
    if (seq !== pickSeq) return;
    pickApply(hits, total, reset, key);
  };
  const fail = function (msg) {
    if (seq !== pickSeq) return;
    pickLoading = false;
    renderPickList(msg || '搜索失败');
  };
  if (jsNet) {
    pickFetch(q, loader, game, offset, finish, function () {
      if (seq !== pickSeq) return;
      jsNetFail++;
      if (jsNetFail >= 2) jsNet = 0;
      pickNative(q, offset, finish, fail);
    });
  } else {
    pickNative(q, offset, finish, fail);
  }
}

function pickSearch(reset) {
  if (reset) {
    pickOffset = 0;
    pickHits = [];
    pickLoading = true;
    renderPickList('');
  }
  const tr = trQuery(pickQ);
  pickTr = tr;
  const st = mcSelById(pickBox);
  if (tr.miss) {
    // 纯中文但词表里没有：不发请求，直接给建议
    pickLoading = false;
    pickHits = [];
    pickTotal = 0;
    renderPickList('');
    renderPickCtx();
    return;
  }
  const game = currentGame();
  const off = reset ? 0 : pickOffset;
  const key = [pickKind, st.loader, game, tr.q, off].join('|');
  const c = PICK_CACHE[key];
  if (c && Date.now() - c.at < 300000) {
    pickLoading = false;
    pickHits = reset ? c.hits : pickHits.concat(c.hits);
    pickTotal = c.total;
    renderPickList('');
    renderPickCtx();
    return;
  }
  pickNetSearch(tr.q, st.loader, game, reset, key);
}

function pickTip(t) {
  pickQ = t;
  const inp = $('pickInput');
  if (inp) inp.value = t;
  pickSearch(true);
}

function pickMore() {
  pickOffset = pickHits.length;
  pickSearch(false);
}

function fmtDl(n) {
  n = Number(n) || 0;
  if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + ' 亿';
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + ' 万';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

function renderPickCtx() {
  const ctx = $('pickCtx');
  const st = mcSelById(pickBox);
  const m = loaderMeta(st.loader);
  if (ctx) {
    let line = m.name + ' · ' + (currentGame() || '未选版本')
      + (pickKind === 'mod' ? ' · 只列服务端可用的模组' : ' · 只列 Paper 系插件');
    if (pickTr && pickTr.hits.length) {
      line += ' · 中文「' + pickTr.cn + '」→ ' + pickTr.q;
    } else if (pickQ && hasCJK(pickQ)) {
      line += ' · 词表里没有这个词，可以试试下面的关键词';
    }
    ctx.textContent = line;
  }
  const cnt = $('pickCount');
  if (cnt) cnt.textContent = '已选 ' + ((pickKind === 'mod' ? st.mods : st.plugins).length);
  const done = $('pickDone');
  if (done) done.textContent = '完成 · 已选 ' + ((pickKind === 'mod' ? st.mods : st.plugins).length);
}

function renderPickList(err) {
  const el = $('pickList');
  if (!el) return;
  const st = mcSelById(pickBox);
  const list = pickKind === 'mod' ? st.mods : st.plugins;
  const chosen = {};
  list.forEach(function (x) { chosen[x.id] = 1; });
  if (pickLoading) { el.innerHTML = '<div class="cmdb-empty">搜索中…</div>'; return; }
  if (err) { el.innerHTML = '<div class="cmdb-empty">没搜到：' + esc(err) + '</div>'; return; }
  if (!pickHits.length) {
    const tips = (pickQ ? CN_HOT : []).map(function (t) {
      return '<button class="pick-tip" onclick="pickTip(\'' + esc(t) + '\')">' + esc(t) + '</button>';
    }).join('');
    el.innerHTML = '<div class="cmdb-empty">没有匹配的结果<br>'
      + (pickTr && pickTr.hits.length ? '换个别名试试，或直接用英文名' : '中文词表没有收录，可以试下面的关键词')
      + '</div>'
      + (tips ? '<div class="pick-tips">' + tips + '</div>' : '');
    return;
  }
  const cards = pickHits.map(function (h) {
    const on = !!chosen[h.id];
    const cn = cnOf(h);
    const initial = (String(h.title || '?').replace(/[^0-9A-Za-z\u4e00-\u9fa5]/g, '').slice(0, 1) || '?').toUpperCase();
    return '<div class="mcard' + (on ? ' on' : '') + '" onclick="pickToggle(\'' + esc(h.id) + '\')">'
      + '<div class="mcard-ico">' + (h.icon
        ? '<img src="' + esc(h.icon) + '" alt="" onerror="this.remove()">'
        : initial) + '</div>'
      + '<div class="mcard-body">'
      + '<div class="mcard-title">' + esc(h.title)
      + (cn ? '<span class="mcard-cn">' + esc(cn) + '</span>' : '')
      + '<span class="mcard-dl">' + fmtDl(h.dl) + '</span></div>'
      + '<div class="mcard-desc">' + esc(h.desc) + '</div>'
      + '<div class="mcard-tags">' + esc(h.author || '') + '</div>'
      + depLine(h)
      + '</div>'
      + '<div class="mcard-chk">' + icon('check') + '</div></div>';
  }).join('');
  const more = pickHits.length < pickTotal
    ? '<button class="pick-more" onclick="pickMore()">加载更多（' + pickHits.length + ' / ' + pickTotal + '）</button>'
    : '<div style="height:18px"></div>';
  el.innerHTML = cards + more;
  // 后台把前几个结果的前置/冲突都查好，点选时红字能立刻出来
  depPrefetch();
}

function pickToggle(id) {
  let item = null;
  for (let i = 0; i < pickHits.length; i++) if (pickHits[i].id === id) { item = pickHits[i]; break; }
  if (!item) return;
  const st = mcSelById(pickBox);
  const key = pickKind === 'mod' ? 'mods' : 'plugins';
  const arr = st[key];
  let at = -1;
  for (let i = 0; i < arr.length; i++) if (arr[i].id === id) { at = i; break; }
  if (at >= 0) {
    arr.splice(at, 1);
  } else {
    arr.push({ id: item.id, slug: item.slug, title: item.title, desc: item.desc, dl: item.dl, icon: item.icon });
    mcSelSaveId(pickBox, st);
    // 先发起查询再重绘：卡片立刻显示「正在查前置…」，出结果时再补上红字
    depLookup(item, depFlush);
    renderPickList('');
    renderPickCtx();
    renderSelFields();
    return;
  }
  mcSelSaveId(pickBox, st);
  renderPickList('');
  renderPickCtx();
  renderSelFields();
}

/* ---------- 本地模组：导入 / 管理 ---------- */

/* 当前沙箱下某个相对目录的绝对路径（缓存 2 分钟，probe 有系统查询开销） */
var ABS = {};
function absRoot(id) {
  id = id || curId || pickBox;
  const c = ABS[id];
  if (c && Date.now() - c.at < 120000) return c.root;
  const r = call('openFolder', id, '', 'probe');
  const root = (r && r.ok && r.path) ? r.path : '';
  ABS[id] = { root: root, at: Date.now() };
  return root;
}

function absPath(rel, id) {
  const root = absRoot(id);
  if (!root) return '';
  return rel ? root + '/' + rel : root;
}

function pickDirName(kind) { return kind === 'plugin' ? 'plugins' : 'mods'; }

function pickJars() {
  const dir = pickDirName(pickKind);
  const r = call('files', pickBox, dir);
  const out = [];
  if (r && r.ok) {
    (r.entries || []).forEach(function (e) {
      if (!e.dir && /\.(jar|zip)$/i.test(e.name)) out.push(e);
    });
  }
  return out;
}

function pickJarsSig() {
  return pickJars().map(function (e) { return e.name + ':' + e.size; }).join('|');
}

function renderPickLocal() {
  const el = $('pickLocal');
  if (!el || !pickBox) return;
  const dir = pickDirName(pickKind);
  const jars = pickJars();
  const abs = absPath(dir, pickBox);
  const label = pickKind === 'plugin' ? '插件' : '模组';
  const rows = jars.map(function (e) {
    return '<div class="pl-item">'
      + '<span class="pl-name mono">' + esc(e.name) + '</span>'
      + '<span class="pl-size">' + fmtSize(e.size) + '</span>'
      + '<button class="pl-del" onclick="delJar(\'' + esc(e.name) + '\')">' + icon('trash') + '</button>'
      + '</div>';
  }).join('');
  el.innerHTML = '<div class="pl-head">'
    + '<span class="pl-title">本地' + label + ' <b>' + jars.length + '</b></span>'
    + '<button class="pl-add" onclick="importJar()">' + icon('upload') + ' 导入</button>'
    + '</div>'
    + (abs ? '<div class="pl-path mono" onclick="copyText(\'' + esc(abs) + '\')" title="点击复制">' + esc(abs) + '</div>' : '')
    + (jars.length ? '<div class="pl-list">' + rows + '</div>'
      : '<div class="pl-empty">还没有本地文件。点「导入」从手机里选 .jar 放进 ' + dir + ' 目录，安装或重启后生效。</div>');
}

function importJar() {
  const dir = pickDirName(pickKind);
  const r = call('pickFile', pickBox, dir);
  if (!r || !r.ok) return toast((r && r.error) || '无法打开文件选择器');
  pickImpSig = pickJarsSig();
  pickImpAt = Date.now();
  toast('请选择 .jar 文件');
}

function pollPickImport() {
  if (!pickImpAt) return;
  if (Date.now() - pickImpAt > 5 * 60 * 1000) { pickImpAt = 0; return; }
  const el = $('pickRoot');
  if (!el || el.style.display === 'none') { pickImpAt = 0; return; }
  // 第一次立刻查，之后每 2 秒查一次，别每帧扫目录
  if (Date.now() - pickImpChk < 2000) return;
  pickImpChk = Date.now();
  if (pickJarsSig() === pickImpSig) return;
  pickImpAt = 0;
  renderPickLocal();
  toast('已导入到 ' + pickDirName(pickKind) + ' 目录');
}

function delJar(name) {
  askConfirm('删除文件', '确定删除「' + name + '」吗？此操作无法撤销。', function () {
    const r = call('del', pickBox, pickDirName(pickKind) + '/' + name);
    if (!r || !r.ok) return toast((r && r.error) || '删除失败');
    toast('已删除');
    renderPickLocal();
  });
}

/* ---------- 开始安装 ---------- */

function startInstall() {
  const b = box();
  if (!b) return;
  const chk = $('eulaChk');
  if (!chk || !chk.checked) return toast('请先勾选同意 Minecraft EULA');
  const ver = ($('verSelect') || {}).value || '';
  if (!ver) return toast('请先选择版本');
  const st = mcSel(b);
  const m = loaderMeta(st.loader);
  if (st.loader === 'forge' && !forgeOk(ver)) return toast('Forge 不支持 ' + ver + '，请换 Fabric 或 1.13 以上');
  const mods = m.mods ? st.mods : [];
  const plugins = m.plugins ? st.plugins : [];
  st.game = ver;
  mcSelSave(b, st);
  wizStage = '准备中';
  const payload = JSON.stringify({
    game: ver,
    loader: st.loader,
    mods: mods.map(function (x) { return { id: x.id, title: x.title }; }),
    plugins: plugins.map(function (x) { return { id: x.id, title: x.title }; })
  });
  const r = call('wizard', b.id, 'install', payload);
  if (!r.ok) { wizStage = ''; return toast(r.error || '安装启动失败'); }
  toast('开始安装 ' + ver + ' · ' + m.name
    + (mods.length + plugins.length ? ' · 另加 ' + (mods.length + plugins.length) + ' 项' : ''));
  if (tab !== 'server') goTab('server');
  setTimeout(tick, 500);
}

function pollInstall() {
  const b = box();
  if (!b || b.type !== 'mc' || b.status !== 'installing') return;
  const r = call('wizard', b.id, 'progress');
  if (!r || !r.ok) return;
  if (r.running) {
    wizStage = r.stage || '安装中';
    return;
  }
  wizStage = '';
  if (r.failed) {
    toast('安装失败：' + (r.error || '未知错误'));
  } else {
    toast('安装完成 · ' + (b.version || ''));
  }
  const st2 = call('state');
  if (st2 && st2.boxes) { S = st2; renderAppbar(true); }
  renderView();
}
function launchMc() {
  const b = box();
  if (!b) return;
  const mem = ($('memInput') || {}).value || b.mem || 1024;
  const r = call('launchMc', b.id, mem);
  if (!r.ok) return toast(r.error || '启动失败');
  toast('正在启动 Minecraft...');
  setTimeout(tick, 600);
}

/* ================= 文件 ================= */

function filesHtml() {
  const b = box();
  return '<div class="page-title" style="margin-bottom:6px">文件</div>'
    + keyDirsHtml(b)
    + '<div class="crumbs" id="crumb"></div>'
    + '<div class="sec-body" style="margin-top:2px"><div id="fileList"><div class="empty">加载中...</div></div></div>'
    + '<div class="field-hint" style="margin:10px 4px 0">点文件名打开 / 进入 · 点右侧「···」更多操作 · 右下角 ＋ 上传或新建</div>';
}

/* 关键目录：把世界、模组、插件、配置的绝对路径直接标在文件页上 */
var FILE_TAGS = {
  world: '世界', world_nether: '世界·下界', world_the_end: '世界·末地',
  mods: '模组', plugins: '插件', config: '配置', logs: '日志',
  'server.properties': '配置', 'eula.txt': '协议', 'ops.json': '管理员'
};

function fileTag(name) {
  if (FILE_TAGS[name]) return FILE_TAGS[name];
  if (/^world([_-]|$)/.test(name)) return '世界';
  return '';
}

function keyDirsHtml(b) {
  if (!b || b.type !== 'mc') return '';
  const root = absRoot(b.id);
  if (!root) return '';
  const r = call('files', b.id, '');
  const have = {};
  if (r && r.ok) {
    (r.entries || []).forEach(function (e) { have[e.name] = e.dir ? 'dir' : 'file'; });
  }
  const rows = [
    ['world', '世界存档', 'globe', 'dir'],
    ['mods', '模组文件夹', 'box', 'dir'],
    ['plugins', '插件文件夹', 'layers', 'dir'],
    ['server.properties', '服务端配置', 'file', 'file']
  ].map(function (it) {
    const name = it[0], title = it[1], ico = it[2], kind = it[3];
    const exists = kind === 'dir' ? have[name] === 'dir' : have[name] === 'file';
    const abs = root + '/' + name;
    const act = kind === 'dir' ? 'loadFiles(\'' + name + '\')' : 'openEditor(\'' + name + '\')';
    return '<div class="dirline' + (exists ? '' : ' miss') + '">'
      + '<span class="dl-ico">' + icon(ico) + '</span>'
      + '<span class="dl-main"' + (exists ? ' onclick="' + act + '"' : '') + '>'
      + '<span class="dl-name">' + title + '<em>' + esc(name) + '</em></span>'
      + '<span class="dl-path mono" onclick="copyText(\'' + esc(abs) + '\');event.stopPropagation()" title="点击复制">'
      + esc(abs) + '</span></span>'
      + (exists
        ? '<button class="dl-go" onclick="event.stopPropagation();' + act + '">' + (kind === 'dir' ? '进入' : '编辑') + '</button>'
        : '<span class="dl-off">未生成</span>')
      + '</div>';
  }).join('');
  return '<div class="sec"><div class="sec-head"><span class="sec-title">关键目录</span>'
    + '<span class="field-hint" style="margin:0">点路径复制</span></div>'
    + '<div class="sec-body" style="padding:2px 14px 4px">' + rows + '</div></div>';
}

function fileActions() {
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">文件操作</div>'
    + '<div class="sheet-sub mono">' + esc(filePath || '根目录') + '</div></div>'
    + '<div class="sheet-list">'
    + sheetItem('upload', '上传文件', '从手机存储选择文件导入到当前目录', 'uploadFile(filePath)', true)
    + sheetItem('box', '上传压缩包', '支持 ZIP / TAR / TAR.GZ，可选是否解压到当前目录', 'archiveUploadSheet()')
    + sheetItem('edit', '新建文件', '创建后会直接打开编辑器', 'newFile()')
    + sheetItem('folder', '新建文件夹', '在当前目录创建子目录', 'newFolder()')
    + sheetItem('external', '打开所在位置', '用 MT 管理器 / 系统文件管理器打开', 'openLocation()')
    + sheetItem('refresh', '刷新列表', '重新读取当前目录', 'closeModal();loadFiles(filePath)')
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button></div>');
}

function archiveUploadSheet() {
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">上传压缩包</div>'
    + '<div class="sheet-sub mono">' + esc(filePath || '根目录') + '</div></div>'
    + '<div class="sheet-list">'
    + sheetItem('upload', '仅上传压缩包', '保存到当前目录，不解压', 'pickArchiveUpload(false)')
    + sheetItem('box', '上传并解压到当前目录', '压缩包保留；同名文件自动改名', 'pickArchiveUpload(true)', true)
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button></div>');
}

/* 打开系统文件选择器并导入文件；导入过程中自动刷新列表 */
function uploadFile(dir) {
  const target = typeof dir === 'string' ? dir : filePath;
  if (modalOpen) closeModal();
  const r = call('pickFile', curId, target);
  if (!r.ok) return toast(r.error || '无法打开文件选择器');
  pendingUpload = {
    id: curId, dir: target, kind: 'files', at: Date.now(),
    base: dirSignature(target), last: '', stable: 0, done: false
  };
  toast('请选择要上传的文件');
}

/* 上传压缩包；extract 为 true 时由原生在上传到当前目录后直接解压 */
function pickArchiveUpload(extract) {
  const target = filePath;
  if (modalOpen) closeModal();
  const r = call('pickArchive', curId, target, extract ? '1' : '0');
  if (!r.ok) return toast(r.error || '无法打开文件选择器');
  pendingUpload = {
    id: curId, dir: target, kind: 'files', at: Date.now(),
    base: dirSignature(target), last: '', stable: 0, done: false
  };
  toast(extract ? '请选择要上传并解压的压缩包' : '请选择要上传的压缩包');
}

function dirSignature(dir) {
  const r = call('files', curId, dir || '');
  if (!r || !r.ok) return '';
  return (r.entries || []).map(function (e) { return e.name + ':' + e.size; }).join('|');
}

function pollPendingUpload() {
  const p = pendingUpload;
  if (!p) return;
  if (p.id !== curId || Date.now() - p.at > 30 * 60 * 1000) {
    pendingUpload = null;
    return;
  }
  const r = call('files', curId, p.dir);
  if (!r || !r.ok) return;
  const sig = (r.entries || []).map(function (e) { return e.name + ':' + e.size; }).join('|');
  if (!sig || sig === p.base) return;
  if (sig === p.last) p.stable++;
  else { p.last = sig; p.stable = 0; }
  if (tab === 'files' && filePath === p.dir) loadFiles(p.dir);
  if (p.stable >= 4) pendingUpload = null;
}

function loadFiles(p) {
  const r = call('files', curId, p || '');
  if (!r || !r.ok) { toast(r ? r.error : '读取失败'); return; }
  filePath = r.path || '';
  renderCrumb(filePath);
  const list = $('fileList');
  if (!list) return;
  const entries = r.entries || [];
  if (!entries.length) {
    list.innerHTML = '<div class="empty">目录为空 · 用右下角 ＋ 新建或上传</div>';
    return;
  }
  list.innerHTML = entries.map(function (e) {
    const tag = fileTag(e.name);
    return '<div class="file-row">'
      + '<span class="file-ico' + (e.dir ? ' dir' : '') + '">' + icon(e.dir ? 'folder' : 'file') + '</span>'
      + '<span class="file-name" data-name="' + esc(e.name) + '">' + esc(e.name) + '</span>'
      + (tag ? '<span class="file-tag">' + tag + '</span>' : '')
      + '<span class="file-meta">' + (e.dir ? 'DIR' : fmtSize(e.size)) + '</span>'
      + '<button class="file-more" data-more="' + esc(e.name) + '">' + icon('moreV') + '</button>'
      + '</div>';
  }).join('');
  list.onclick = function (ev) {
    const more = ev.target.closest('[data-more]');
    if (more) {
      ev.stopPropagation();
      fileRowSheet(more.getAttribute('data-more'), entries);
      return;
    }
    const nameEl = ev.target.closest('.file-name');
    if (!nameEl) return;
    const name = nameEl.getAttribute('data-name');
    let entry = null;
    for (let i = 0; i < entries.length; i++) if (entries[i].name === name) entry = entries[i];
    if (!entry) return;
    const target = joinPath(filePath, name);
    if (entry.dir) loadFiles(target);
    else openEditor(target);
  };
}

let rowName = '';
let rowIsDir = false;
let pendingCopy = '';

function copyAbs() { copyText(pendingCopy); }

function fileRowSheet(name, entries) {
  let entry = null;
  for (let i = 0; i < entries.length; i++) if (entries[i].name === name) entry = entries[i];
  if (!entry) return;
  rowName = name;
  rowIsDir = !!entry.dir;
  const target = joinPath(filePath, name);
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">' + esc(name) + '</div>'
    + '<div class="sheet-sub mono">' + esc(joinPath(filePath, name) || '根目录') + ' · ' + (entry.dir ? '文件夹' : fmtSize(entry.size)) + '</div></div>'
    + '<div class="sheet-list">'
    + (entry.dir
      ? sheetItem('folder', '打开文件夹', '进入该目录', 'openRow()', true)
      : sheetItem('download', '下载文件', '保存到 ' + saveTarget(joinPath(filePath, name)), 'downloadFile()', true)
        + sheetItem('edit', '编辑内容', '在应用内直接修改', 'openRow()'))
    + sheetItem('external', '打开所在位置', '用 MT 管理器或系统文件管理器打开', 'openLocation()')
    + sheetItem('copy', '复制路径', target, 'copyRow()')
    + sheetItem('trash', '删除', '此操作无法撤销', 'delRow()')
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button></div>');
}

/* 下载目标（仅用于界面展示，实际以原生返回的路径为准） */
function saveTarget(rel) {
  const b = box();
  const name = b ? String(b.name || '').replace(/[\\/:*?"<>|]/g, '_') : 'sandbox';
  return 'Download/Sandbox/' + name + (rel ? '/' + rel : '');
}

/* 把单个文件导出到 Download/Sandbox/<沙箱名>/ 下（文件夹不出这个选项） */
function downloadFile() {
  const name = rowName;
  if (!name || rowIsDir) return;
  const rel = joinPath(filePath, name);
  closeModal();
  const r = call('openFolder', curId, rel, 'export');
  if (!r) return toast('保存失败');
  if (!r.ok) {
    // 导不出去（常见是没给存储权限）：退回到用 MT 打开原文件
    pendingCopy = joinPath(filePath, name);
    sheet('<div class="sheet-grip"></div>'
      + '<div class="sheet-head"><div class="sheet-title">下载失败</div>'
      + '<div class="sheet-sub">' + esc(r.error || '保存失败') + '</div></div>'
      + '<div class="sheet-list">'
      + sheetItem('phone', '用 MT 管理器打开', '直接在应用目录里找到这个文件', "doOpenLocation('mt')", true)
      + sheetItem('copy', '复制路径', esc(joinPath(filePath, name)), 'copyAbs()')
      + '</div>'
      + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">知道了</button></div>');
    return;
  }
  const p = r.path || '';
  if (!p) { toast(r.note || '已保存到 Download/Sandbox'); return; }
  pendingCopy = p;
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">已保存到下载目录</div>'
    + '<div class="sheet-sub">' + esc(rel) + '<br><span class="mono">' + esc(p) + '</span></div></div>'
    + '<div class="sheet-list">'
    + sheetItem('copy', '复制路径', '粘贴到 MT 管理器地址栏即可定位', 'copyAbs()', true)
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">知道了</button></div>');
}

function openRow() {
  const n = rowName;
  const dir = rowIsDir;
  const base = filePath;
  closeModal();
  const target = joinPath(base, n);
  if (dir) loadFiles(target);
  else openEditor(target);
}

function copyRow() { copyText(joinPath(filePath, rowName)); }

function delRow() { delFile(rowName); }

function delFile(name) {
  closeModal();
  const p2 = joinPath(filePath, name);
  askConfirm('删除文件', '确定删除「' + name + '」吗？此操作无法撤销。', function () {
    const rr = call('del', curId, p2);
    if (!rr.ok) return toast(rr.error);
    toast('已删除');
    loadFiles(filePath);
  });
}

function renderCrumb(path) {
  const el = $('crumb');
  if (!el) return;
  const parts = String(path || '').split('/').filter(function (x) { return x; });
  let html = '<button class="crumb' + (parts.length ? '' : ' last') + '" data-path="">根目录</button>';
  let acc = '';
  parts.forEach(function (p, i) {
    acc = joinPath(acc, p);
    html += '<span class="crumb-sep">/</span>'
      + '<button class="crumb' + (i === parts.length - 1 ? ' last' : '') + '" data-path="' + esc(acc) + '">' + esc(p) + '</button>';
  });
  el.innerHTML = html;
  el.onclick = function (ev) {
    const b = ev.target.closest('[data-path]');
    if (!b) return;
    loadFiles(b.getAttribute('data-path') || '');
  };
}

function openEditor(path) {
  const r = call('read', curId, path);
  if (!r || !r.ok) return toast(r ? r.error : '读取失败');
  if (r.binary) return toast('二进制文件（' + fmtSize(r.size) + '），暂不支持在线编辑');
  editingPath = path;
  const name = path.split('/').pop();
  showModal('<h3>' + esc(name) + '</h3><div class="sub mono">' + esc(path) + ' · ' + fmtSize(r.size) + '</div>'
    + '<textarea id="editorArea" spellcheck="false">' + esc(r.content) + '</textarea>'
    + '<div class="modal-actions"><button class="btn ghost" onclick="closeModal()">取消</button>'
    + '<button class="btn primary" onclick="saveEditor()">保存</button></div>', true);
}

function saveEditor() {
  const area = $('editorArea');
  if (!area) return;
  const r = call('write', curId, editingPath, area.value);
  if (!r.ok) return toast(r.error || '保存失败');
  toast('已保存');
  closeModal();
  if (tab === 'files') loadFiles(filePath);
}

function newFile() {
  closeModal();
  inputModal('新建文件', '输入文件名，例如 about.html', 'index2.html', '', function (name) {
    if (!name) return;
    const p = joinPath(filePath, name);
    const r = call('write', curId, p, '');
    if (!r.ok) return toast(r.error);
    toast('文件已创建');
    loadFiles(filePath);
    setTimeout(function () { openEditor(p); }, 120);
  });
}

function newFolder() {
  closeModal();
  inputModal('新建文件夹', '输入文件夹名称', 'assets', '', function (name) {
    if (!name) return;
    const r = call('mkdir', curId, filePath, name);
    if (!r.ok) return toast(r.error);
    toast('文件夹已创建');
    loadFiles(filePath);
  });
}

/* ================= 新建沙箱 ================= */

function showNewSandbox() {
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">新建沙箱</div>'
    + '<div class="sheet-sub">每个沙箱相互隔离，拥有独立目录和端口</div></div>'
    + '<div class="field"><label>沙箱名称</label>'
    + '<input id="newName" type="text" placeholder="例如：我的网站" value="新沙箱"></div>'
    + '<div class="type-grid">'
    + '<button class="type-card" onclick="createBox(\'web\')"><span class="tc-ico">WEB</span>'
    + '<span class="tc-name">动态网站</span><span class="tc-desc">模板渲染、表单入库、SQLite 与 JSON API</span></button>'
    + '<button class="type-card" onclick="createBox(\'mc\')"><span class="tc-ico" style="background:rgba(61,220,151,.12);color:#3ddc97">MC</span>'
    + '<span class="tc-name">Minecraft</span><span class="tc-desc">Java 版服务端，可选版本下载</span></button>'
    + '</div>'
    + '<div class="sheet-foot"><button class="btn ghost" onclick="closeModal()">取消</button></div>');
}

function createBox(type) {
  const nameEl = $('newName');
  const name = nameEl ? nameEl.value.trim() : '新沙箱';
  const r = call('create', name || '新沙箱', type);
  if (!r.ok) return toast(r.error || '创建失败');
  closeModal();
  curId = r.id;
  tab = 'overview';
  filePath = '';
  logCursor = 0;
  logLines = [];
  mcCache = { loading: false, versions: [], error: '', updated: 0 };
  const st = call('state');
  if (st && st.boxes) S = st;
  renderShell(true);
  toast('沙箱已创建');
}

/* ================= 应用图标 ================= */

let ICONCH = { cur: 'mesh', custom: false, items: [] };

function iconState() {
  const r = call('icon', 'list', '');
  if (r && r.ok && r.cur) {
    ICONCH = { cur: r.cur, custom: !!r.custom, items: r.items || [] };
  }
  return ICONCH;
}

function iconSecHtml() {
  iconState();
  const items = ICONCH.items.length ? ICONCH.items : [
    { id: 'mesh', name: '节点' }, { id: 'core', name: '核心' }, { id: 'gate', name: '光门' }];
  const tiles = items.map(function (it) {
    const on = ICONCH.cur === it.id;
    return '<button class="ic-tile' + (on ? ' on' : '') + '" onclick="setAppIcon(\'' + it.id + '\')">'
      + '<span class="ic-thumb"><img src="icon_' + it.id + '.webp" alt=""></span>'
      + '<span class="ic-name">' + esc(it.name) + '</span>'
      + (on ? '<span class="ic-check">' + icon('check') + '</span>' : '')
      + '</button>';
  }).join('');
  return '<div class="sec"><div class="sec-head"><span class="sec-title">应用图标</span>'
    + '<button class="btn sm ghost" onclick="pickAppIcon()">' + icon('image') + '自选图片</button></div>'
    + '<div class="sec-body pad"><div class="ic-grid">' + tiles + '</div>'
    + '<div class="field-hint" style="margin-top:10px">点图标即可切换，桌面可能需要几秒重排。'
    + '「自选图片」是生成一张带该图的桌面快捷方式（系统会弹确认）。</div>'
    + (ICONCH.custom ? '<div class="field-hint">已创建过自定义图标快捷方式。</div>' : '')
    + '</div></div>';
}

function setAppIcon(id) {
  const r = call('icon', 'set', id);
  if (r && r.ok) { toast('图标已切换'); renderView(); }
  else toast((r && r.error) || '切换失败');
}

function pickAppIcon() {
  const r = call('icon', 'pick', '');
  if (r && r.ok) toast('选一张图片，确认后添加到桌面');
  else toast((r && r.error) || '无法打开相册');
}

/* ================= 更多 ================= */

function moreHtml(b) {
  const t = TYPES[b.type] || TYPES.web;
  const boxes = S.boxes.map(function (x) {
    const xt = TYPES[x.type] || TYPES.web;
    return '<button class="row-item" onclick="selectBox(\'' + x.id + '\')">'
      + '<span class="row-ico">' + (x.id === curId ? icon('check') : xt.short) + '</span>'
      + '<span class="row-main"><span class="row-label">' + esc(x.name) + (x.id === curId ? ' ·当前' : '') + '</span>'
      + '<span class="row-value"><i class="dot ' + x.status + '"></i> ' + statusText(x.status) + ' · 端口 ' + x.port + '</span></span>'
      + icon('chevRight', 'row-chev') + '</button>';
  }).join('');

  return '<div class="page-title">更多</div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">我的沙箱</span>'
    + '<button class="btn sm ghost" onclick="showNewSandbox()">' + icon('plus') + '新建</button></div>'
    + '<div class="sec-body">' + (boxes || '<div class="empty">还没有沙箱</div>') + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">当前沙箱</span>'
    + '<span class="field-hint" style="margin:0">' + t.name + '</span></div>'
    + '<div class="sec-body">'
    + rowItem('edit', '重命名', b.name, 'askRename()', 'chevRight')
    + rowItem('terminal', '控制台', '实时日志与指令', 'goTab(\'console\')', 'chevRight')
    + rowItem('battery', '后台保活', (KA.service ? '服务运行中' : '服务空闲') + ' · ' + (KA.ignoring ? '已加入白名单' : '未加入白名单'), 'openKeepAlive()', 'chevRight')
    + rowItem('external', '打开沙箱目录', '用 MT 管理器或文件管理器打开', 'openLocation()', 'chevRight')
    + '</div></div>'

    + moduleSecHtml()

    + iconSecHtml()

    + '<div class="sec"><div class="sec-head"><span class="sec-title">工具</span></div>'
    + '<div class="sec-body">'
    + rowItem('book', '我的世界指令大全', '全部指令 + 中文解析 + 示例', 'openCmdBook()', 'chevRight')
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">使用教程</span></div>'
    + '<div class="tut" style="margin-top:2px">' + tutorialHtml() + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">应用更新</span>'
    + '<span class="field-hint" style="margin:0">GitHub · ' + esc(UPDATE_REPO) + '</span></div>'
    + '<div class="sec-body pad">'
    + (UPD.latest
      ? '<button class="upd-card" onclick="showUpdateSheet()">'
        + '<span class="upd-card-ico">' + icon('rocket') + '</span>'
        + '<span class="upd-card-main"><span class="upd-card-title">发现新版本 v' + esc(UPD.latest.ver) + '</span>'
        + '<span class="upd-card-sub">当前 v' + esc(appVersion()) + ' · 点这里查看并更新</span></span>'
        + '<span class="upd-card-badge">NEW</span></button>'
      : '')
    + '<button class="btn ghost block" onclick="checkUpdate()"' + (UPD.checking ? ' disabled' : '') + '>'
    + icon('refresh') + (UPD.checking ? '正在检查…' : '检查更新') + '</button>'
    + '<div class="field-hint" style="margin:8px 2px 0">' + esc(updStateText()) + '</div>'
    + '</div></div>'

    + '<div class="sec"><div class="sec-head"><span class="sec-title">本机信息</span></div>'
    + '<div class="sec-body pad">'
    + kvLine('设备', S.model || 'Android')
    + kvLine('系统', 'Android ' + (S.android || '-') + ' · ' + (S.abi || '-'))
    + kvLine('局域网 IP', S.ip || '-')
    + kvLine('应用版本', 'v' + appVersion())
    + '</div>'
    + '<div class="field-hint" style="margin:8px 4px 0">沙箱文件保存在应用私有目录，卸载应用会一并清除。</div>'
    + '</div>'
    + '<div class="sec"><div class="sec-head"><span class="sec-title">危险操作</span></div>'
    + '<div class="sec-body pad"><button class="btn danger block" onclick="askDelete()">' + icon('trash') + '删除当前沙箱</button>'
    + '<div class="field-hint">会删除「' + esc(b.name) + '」的全部文件，无法恢复。</div></div></div>';
}

function kvLine(k, v) {
  return '<div class="row" style="justify-content:space-between;padding:6px 0;font-size:13px">'
    + '<span class="muted">' + esc(k) + '</span><span class="mono" style="font-size:12.5px">' + esc(v) + '</span></div>';
}

/* ================= 模块系统 ================= */

const MODULES_KEY = 'sb_modules_v1';

const MODULE_CATALOG = [
  { id: 'status', name: '实时状态', icon: 'server', tag: '状态',
    desc: '集中查看当前沙箱的运行状态、端口、内网与公网地址。',
    body: moduleStatusBody },
  { id: 'quickcmd', name: '快捷指令', icon: 'terminal', tag: 'MC',
    desc: '一键发送 Minecraft 常用控制台指令，也可以输入自定义指令。',
    body: moduleQuickCmdBody },
  { id: 'watch', name: '公网巡检', icon: 'wifi', tag: '网络',
    desc: '定时检测公网地址的连通性与延迟，异常时一眼就能看到。',
    body: moduleWatchBody },
  { id: 'notes', name: '沙箱备忘', icon: 'edit', tag: '工具',
    desc: '为每个沙箱单独记下配置、账号提示或待办事项，自动保存。',
    body: moduleNotesBody }
];

let moduleWatch = { url: '', data: null, at: 0, busy: false };

function moduleCatalogDef(id) {
  for (let i = 0; i < MODULE_CATALOG.length; i++) {
    if (MODULE_CATALOG[i].id === id) return MODULE_CATALOG[i];
  }
  return null;
}

function installedModules() {
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem(MODULES_KEY) || '[]'); } catch (e) { arr = []; }
  if (!Array.isArray(arr)) arr = [];
  return arr.filter(function (m) {
    if (!m || !m.id) return false;
    if (m.imported || m.custom) return true;
    return !!moduleCatalogDef(m.id);
  });
}

function moduleDef(m) {
  if (m && (m.imported || m.custom)) {
    const ic = m.icon && Object.prototype.hasOwnProperty.call(ICONS, m.icon) ? m.icon : 'terminal';
    const tc = m.kind === 'terracotta' || m.provider === 'terracotta';
    return { id: m.id, name: m.name || '导入模块', icon: ic, tag: m.tag || '导入',
      desc: m.desc || (tc ? '在服务设置的联机选择下方生成陶瓦联机邀请码' : '导入的 Minecraft 控制台指令模块'),
      imported: true, custom: true,
      body: function (b) { return tc ? moduleTerracottaIntro(m, b) : moduleCustomBody(m); } };
  }
  return (m && moduleCatalogDef(m.id)) ||
    { id: m && m.id, name: '模块', icon: 'puzzle', tag: '', desc: '',
      body: function () { return ''; } };
}

function moduleIsOn(id) {
  const list = installedModules();
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i].enabled !== false;
  }
  return false;
}

function commitModules(arr) {
  try { localStorage.setItem(MODULES_KEY, JSON.stringify(arr)); } catch (e) { /* 忽略 */ }
  const tcOn = arr.some(function (m) {
    return m && m.enabled !== false && (m.kind === 'terracotta' || m.provider === 'terracotta');
  });
  if (!tcOn && typeof tcNative === 'function' && TC.bid) {
    tcNative('stopHost');
    TC.bid = '';
    TC.busy = false;
    TC.info = null;
    TC.lastErr = '';
    TC.at = 0;
  }
  renderNav();
  if (tab === 'modules' || tab === 'more') renderView();
}

function moduleSecHtml() {
  const n = installedModules().length;
  return '<div class="sec"><div class="sec-head"><span class="sec-title">模块</span>'
    + '<span class="field-hint" style="margin:0">' + (n ? '已添加 ' + n + ' 个' : '未添加') + '</span></div>'
    + '<div class="sec-body">'
    + (n ? rowItem('puzzle', '模块管理', '集中管理已添加的 ' + n + ' 个模块', 'goTab(\'modules\')', 'chevRight') : '')
    + rowItem('plus', '添加模块', n ? '继续从模块库添加功能' : '加入后底部会出现「模块」入口', 'openModuleStore()', 'chevRight')
    + '</div></div>';
}

function moduleStoreItemHtml(c) {
  const added = installedModules().some(function (m) { return !m.imported && !m.custom && m.id === c.id; });
  return '<button class="sheet-item mod-store-item" data-mod="' + esc(c.id) + '" onclick="addModule(this.getAttribute(\'data-mod\'))">'
    + '<span class="si-ico">' + icon(c.icon) + '</span>'
    + '<span class="si-main"><span class="si-title">' + esc(c.name) + '</span>'
    + '<span class="si-desc">' + esc(c.desc) + '</span></span>'
    + '<span class="mod-add-tag' + (added ? ' added' : '') + '">' + (added ? '已添加' : '添加') + '</span>'
    + '</button>';
}

function moduleStoreListHtml() {
  return MODULE_CATALOG.map(moduleStoreItemHtml).join('');
}

function refreshModuleStore() {
  const el = $('moduleStoreList');
  if (el) el.innerHTML = moduleStoreListHtml();
}

function openModuleStore() {
  sheet('<div class="sheet-grip"></div>'
    + '<div class="sheet-head"><div class="sheet-title">添加模块</div>'
    + '<div class="sheet-sub">点一下即可加入。添加后底部导航会出现「模块」，可在里面启用、停用或移除。</div></div>'
    + '<div class="sheet-list" id="moduleStoreList">' + moduleStoreListHtml() + '</div>'
    + '<div class="mod-custom-box">'
    + '<div class="mod-custom-title">导入模块</div>'
    + '<button class="btn primary block" onclick="importModuleFile()">' + icon('file') + '选择模块文件</button>'
    + '<textarea id="modImportText" class="mod-import" spellcheck="false" placeholder="或粘贴模块代码，例如：&#10;export default {&#10;  name: \'清理掉落物\',&#10;  cmd: \'kill @e[type=item]\'&#10;}"></textarea>'
    + '<button class="btn block" onclick="importModules()">' + icon('upload') + '导入模块</button>'
    + '<div class="field-hint">支持 .js 模块文件或直接粘贴模块代码；名称、图标、标签、说明和指令按钮会直接从模块里提取，无需填写字段。</div>'
    + '</div>'
    + '<div class="sheet-foot"><button class="btn primary" onclick="closeModal()">完成</button></div>');
}

function addModule(id) {
  const def = moduleCatalogDef(id);
  if (!def) return;
  const list = installedModules();
  for (let i = 0; i < list.length; i++) {
    if (!list[i].imported && !list[i].custom && list[i].id === id) {
      toast('「' + def.name + '」已经在模块里了');
      return;
    }
  }
  list.push({ id: id, enabled: true, addedAt: Date.now() });
  commitModules(list);
  refreshModuleStore();
  toast('已添加模块：' + def.name);
}

const MODULE_IMPORT_MAX = 20;
const MODULE_IMPORT_BTN_MAX = 8;
const MODULE_SOURCE_MAX = 200000;

function importStr(v, max) {
  if (typeof v !== 'string') return '';
  const s = v.trim();
  return max && s.length > max ? s.slice(0, max) : s;
}

function importButtons(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (let i = 0; i < raw.length && out.length < MODULE_IMPORT_BTN_MAX; i++) {
    const it = raw[i];
    let label = '';
    let cmd = '';
    if (typeof it === 'string') {
      cmd = importStr(it, 512);
    } else if (it && typeof it === 'object') {
      label = importStr(it.label || it.title || it.name, 20);
      cmd = importStr(it.cmd || it.command, 512);
    }
    if (!cmd) continue;
    out.push({ label: label || ('指令 ' + (out.length + 1)), cmd: cmd });
  }
  return out;
}

/* 从模块文件源码里提取数据对象：支持 export default / module.exports = /
   defineModule(...) 以及直接导出的对象字面量。只解析数据，不执行模块代码。 */
function parseModuleSource(text) {
  const s = String(text === null || text === undefined ? '' : text).replace(/^\uFEFF/, '');
  if (!s.trim()) throw new Error('模块内容是空的');
  if (s.length > MODULE_SOURCE_MAX) throw new Error('模块文件太大（最多 200KB）');
  let i = 0;

  function err(msg) { throw new Error(msg); }

  function skip() {
    for (;;) {
      while (i < s.length && /\s/.test(s[i])) i++;
      if (s[i] === '/' && s[i + 1] === '/') {
        i += 2;
        while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++;
        continue;
      }
      if (s[i] === '/' && s[i + 1] === '*') {
        const e = s.indexOf('*/', i + 2);
        if (e < 0) err('模块注释没有闭合');
        i = e + 2;
        continue;
      }
      break;
    }
  }

  function ident() {
    const m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(s.slice(i));
    if (!m) err('模块里出现无法识别的内容');
    i += m[0].length;
    return m[0];
  }

  function str(quote) {
    i++;
    let out = '';
    while (i < s.length) {
      const c = s[i++];
      if (c === quote) return out;
      if (c === '\\') {
        if (i >= s.length) err('模块里的字符串没有结束');
        const e = s[i++];
        if (e === 'n') out += '\n';
        else if (e === 'r') out += '\r';
        else if (e === 't') out += '\t';
        else if (e === 'b') out += '\b';
        else if (e === 'f') out += '\f';
        else if (e === 'v') out += '\v';
        else if (e === '0' && !/[0-9]/.test(s[i] || '')) out += '\0';
        else if (e === 'x') {
          const h = s.slice(i, i + 2);
          if (!/^[0-9a-fA-F]{2}$/.test(h)) err('模块里的 \\x 转义不正确');
          out += String.fromCharCode(parseInt(h, 16));
          i += 2;
        } else if (e === 'u') {
          if (s[i] === '{') {
            const end = s.indexOf('}', i + 1);
            if (end < 0) err('模块里的 \\u 转义不正确');
            const h = s.slice(i + 1, end);
            if (!/^[0-9a-fA-F]{1,6}$/.test(h)) err('模块里的 \\u 转义不正确');
            const cp = parseInt(h, 16);
            if (cp > 0x10FFFF) err('模块里的 \\u 转义超出范围');
            out += String.fromCodePoint(cp);
            i = end + 1;
          } else {
            const h = s.slice(i, i + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(h)) err('模块里的 \\u 转义不正确');
            out += String.fromCharCode(parseInt(h, 16));
            i += 4;
          }
        } else if (e === '\n') {
          /* 续行 */
        } else if (e === '\r') {
          if (s[i] === '\n') i++;
        } else {
          out += e;
        }
      } else if (quote === '`' && c === '$' && s[i] === '{') {
        err('模块字符串里不支持 ${…} 插值');
      } else {
        if (c === '\n' && quote !== '`') err('模块里的字符串没有结束');
        out += c;
      }
    }
    err('模块里的字符串没有结束');
  }

  function num() {
    const m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(s.slice(i));
    if (!m) err('模块里出现无法识别的数字');
    i += m[0].length;
    return Number(m[0]);
  }

  function val() {
    skip();
    if (i >= s.length) err('模块内容没有写完');
    const c = s[i];
    if (c === '{') return obj();
    if (c === '[') return arr();
    if (c === '"' || c === "'" || c === '`') return str(c);
    if (c === '-' || (c >= '0' && c <= '9')) return num();
    if (/[A-Za-z_$]/.test(c)) {
      const w = ident();
      if (w === 'true') return true;
      if (w === 'false') return false;
      if (w === 'null') return null;
      err('模块字段只能是文字、数字、布尔值或数组，不支持 ' + w);
    }
    err('模块里出现无法识别的内容：' + c);
  }

  function key() {
    skip();
    const c = s[i];
    if (c === '"' || c === "'" || c === '`') return str(c);
    if (c === '-' || (c >= '0' && c <= '9')) return String(num());
    if (/[A-Za-z_$]/.test(c || '')) return ident();
    err('模块字段名不正确');
  }

  function obj() {
    i++;
    const out = {};
    for (;;) {
      skip();
      if (s[i] === '}') { i++; return out; }
      if (i >= s.length) err('模块的 { } 没有闭合');
      if (s[i] === '.' && s[i + 1] === '.' && s[i + 2] === '.') err('模块里不支持展开运算符');
      const k = key();
      skip();
      if (s[i] !== ':') err('模块字段「' + k + '」后面缺少冒号');
      i++;
      out[k] = val();
      skip();
      if (s[i] === ',') { i++; continue; }
      if (s[i] === '}') { i++; return out; }
      err('模块对象里缺少逗号或右花括号');
    }
  }

  function arr() {
    i++;
    const out = [];
    for (;;) {
      skip();
      if (s[i] === ']') { i++; return out; }
      if (i >= s.length) err('模块的 [ ] 没有闭合');
      out.push(val());
      skip();
      if (s[i] === ',') { i++; continue; }
      if (s[i] === ']') { i++; return out; }
      err('模块数组里缺少逗号或右方括号');
    }
  }

  /* 跳过模块文件头部（export default、module.exports =、defineModule( 等），
     定位到第一个模块对象或数组。 */
  for (;;) {
    skip();
    if (i >= s.length) err('没有找到模块内容');
    const c = s[i];
    if (c === '{' || c === '[') break;
    if (c === '"' || c === "'") { str(c); continue; }
    if (c === '`') err('模块头部不支持模板字符串');
    const rest = s.slice(i);
    let m = /^export\s+default\b/.exec(rest);
    if (m) { i += m[0].length; continue; }
    m = /^module\.exports\s*=/.exec(rest);
    if (m) { i += m[0].length; continue; }
    m = /^export\s+(?:const|let|var)\s+[A-Za-z_$][A-Za-z0-9_$]*\s*=/.exec(rest);
    if (m) { i += m[0].length; continue; }
    m = /^defineModule\s*\(/.exec(rest);
    if (m) { i += m[0].length; continue; }
    i++;
  }

  const out = s[i] === '{' ? obj() : arr();
  skip();
  while (i < s.length && (s[i] === ';' || s[i] === ')')) { i++; skip(); }
  if (i < s.length) err('模块文件只能导出一个模块对象');
  if (!out || typeof out !== 'object') err('模块内容必须是一个对象');
  return out;
}

function normalizeImportModule(raw, idx) {
  const at = '第 ' + (idx + 1) + ' 个模块';
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(at + '不是对象');
  }
  const name = importStr(raw.name || raw.title, 30);
  if (!name) throw new Error(at + '缺少名称 name');
  const kind = importStr(raw.kind || raw.type, 24).toLowerCase();
  const slot = importStr(raw.slot || raw.target, 40).toLowerCase();
  const provider = importStr(raw.provider, 24).toLowerCase();
  const iconName = importStr(raw.icon, 24);
  const iconKey = iconName && Object.prototype.hasOwnProperty.call(ICONS, iconName) ? iconName : 'terminal';
  if (kind === 'terracotta' || kind === 'terracotta-link' || provider === 'terracotta') {
    if (slot && slot !== 'server.link' && slot !== 'server.linkmode') {
      throw new Error(at + '的 slot 仅支持 server.link');
    }
    return {
      name: name,
      icon: iconKey === 'terminal' && !iconName ? 'link' : iconKey,
      tag: importStr(raw.tag, 8) || '联机',
      desc: importStr(raw.desc || raw.description, 120) || '在服务设置的联机选择下方生成陶瓦联机邀请码',
      kind: 'terracotta',
      slot: 'server.link',
      provider: 'terracotta',
      cmd: '',
      buttons: []
    };
  }
  const cmd = importStr(raw.cmd || raw.command, 512);
  const buttons = importButtons(raw.buttons || raw.commands || raw.actions);
  if (!cmd && !buttons.length) throw new Error(at + '缺少 cmd / command 或 buttons / commands');
  return {
    name: name,
    icon: iconKey,
    tag: importStr(raw.tag, 8) || '导入',
    desc: importStr(raw.desc || raw.description, 120) || '导入的 Minecraft 控制台指令模块',
    cmd: cmd,
    buttons: buttons
  };
}

function importModuleList(raw) {
  let arr;
  if (Array.isArray(raw)) {
    arr = raw;
  } else if (raw && typeof raw === 'object' && Array.isArray(raw.modules)) {
    arr = raw.modules;
  } else if (raw && typeof raw === 'object') {
    arr = [raw];
  } else {
    throw new Error('模块内容必须是一个对象或对象数组');
  }
  if (!arr.length) throw new Error('没有可导入的模块');
  if (arr.length > MODULE_IMPORT_MAX) throw new Error('一次最多导入 ' + MODULE_IMPORT_MAX + ' 个模块');
  const out = [];
  for (let i = 0; i < arr.length; i++) out.push(normalizeImportModule(arr[i], i));
  return out;
}

function importKey(m) {
  const btns = (m.buttons || []).map(function (x) {
    return (x.label || '') + '\u0001' + (x.cmd || '');
  }).join('\u0002');
  return (m.name || '') + '\u0003' + (m.kind || '') + '\u0003' + (m.slot || '')
    + '\u0003' + (m.provider || '') + '\u0003' + (m.cmd || '') + '\u0003' + btns;
}

function addImportedModules(items, sourceEl) {
  const list = installedModules();
  const have = {};
  for (let i = 0; i < list.length; i++) {
    if (list[i].imported || list[i].custom) have[importKey(list[i])] = true;
  }
  let added = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const k = importKey(it);
    if (have[k]) continue;
    have[k] = true;
    list.push({
      id: 'imp_' + Date.now() + '_' + added,
      imported: true, name: it.name, icon: it.icon, tag: it.tag,
      desc: it.desc, cmd: it.cmd, buttons: it.buttons,
      kind: it.kind || '', slot: it.slot || '', provider: it.provider || '',
      enabled: true, addedAt: Date.now()
    });
    added++;
  }
  if (!added) { toast('这些模块已经在列表里了'); return false; }
  commitModules(list);
  if (sourceEl) sourceEl.value = '';
  refreshModuleStore();
  toast('已导入 ' + added + ' 个模块' + (added < items.length ? '，跳过重复' : ''));
  return true;
}

function extractAndImportModule(text, sourceEl) {
  let items;
  try {
    const raw = parseModuleSource(text);
    items = importModuleList(raw);
  } catch (e) {
    toast(e && e.message ? e.message : '模块内容不正确');
    return false;
  }
  return addImportedModules(items, sourceEl);
}

function importModules() {
  const el = $('modImportText');
  const text = el ? el.value.trim() : '';
  if (!text) return toast('请先选择模块文件或粘贴模块代码');
  extractAndImportModule(text, el);
}

let modulePickTimer = null;

function stopModulePickPoll() {
  if (modulePickTimer) {
    clearTimeout(modulePickTimer);
    modulePickTimer = null;
  }
}

function importModuleFile() {
  if (!window.Nebula || typeof window.Nebula.pickModuleFile !== 'function'
      || typeof window.Nebula.pickModuleResult !== 'function') {
    return toast('当前环境请使用下方输入框粘贴模块代码');
  }
  stopModulePickPoll();
  let r;
  try { r = call('pickModuleFile'); } catch (e) { r = { ok: false, error: String(e) }; }
  if (!r || !r.ok) return toast((r && r.error) || '打开文件选择器失败');
  let ticks = 0;
  (function poll() {
    const res = call('pickModuleResult');
    if (!res || !res.ok) {
      stopModulePickPoll();
      return toast((res && res.error) || '读取模块文件失败');
    }
    if (res.text) {
      stopModulePickPoll();
      const src = String(res.text);
      if (!extractAndImportModule(src, null)) {
        const el = $('modImportText');
        if (el) el.value = src;
      }
      return;
    }
    if (res.pending === true) {
      ticks++;
      if (ticks > 240) {
        stopModulePickPoll();
        return toast('等待选择模块文件超时');
      }
      modulePickTimer = setTimeout(poll, 500);
      return;
    }
    stopModulePickPoll();
    toast((res && res.error) || '没有选择模块文件');
  })();
}

function toggleModule(id, on) {
  const list = installedModules();
  let target = null;
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) { list[i].enabled = !!on; target = list[i]; }
  }
  if (!target) return;
  commitModules(list);
  toast('「' + moduleDef(target).name + '」' + (on ? '已启用' : '已停用'));
}

function removeModule(id) {
  const list = installedModules();
  let target = null;
  const rest = [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) target = list[i]; else rest.push(list[i]);
  }
  if (!target) return;
  const d = moduleDef(target);
  askConfirm('移除模块', '移除「' + d.name + '」后功能会隐藏，可随时在「添加模块」里重新加入。', function () {
    commitModules(rest);
    if (!rest.length && tab === 'modules') { tab = 'more'; renderNav(); renderView(); }
    toast('已移除模块：' + d.name);
  }, '确认移除');
}

function modulesHtml(b) {
  const list = installedModules();
  const cards = list.map(function (m) { return moduleCardHtml(m, b); }).join('');
  return '<div class="page-title">模块</div>'
    + '<div class="mod-intro">已添加 ' + list.length + ' 个模块 · 可随时启用、停用或移除。</div>'
    + '<div class="sec"><div class="sec-head"><span class="sec-title">我的模块</span>'
    + '<button class="btn sm ghost" onclick="openModuleStore()">' + icon('plus') + '添加</button></div>'
    + '<div class="mod-list">' + (cards || '<div class="empty">还没有模块</div>') + '</div></div>'
    + '<div class="field-hint" style="margin:10px 4px 0">模块作用于当前沙箱「' + esc(b.name) + '」；停用后功能保留，可随时重新开启。</div>';
}

function moduleCardHtml(m, b) {
  const d = moduleDef(m);
  const on = m.enabled !== false;
  return '<div class="mod-card' + (on ? '' : ' off') + '">'
    + '<div class="mod-top">'
    + '<span class="mod-ico">' + icon(d.icon) + '</span>'
    + '<span class="mod-main"><span class="mod-name">' + esc(d.name)
    + (d.tag ? '<em>' + esc(d.tag) + '</em>' : '') + '</span>'
    + '<span class="mod-desc">' + esc(d.desc) + '</span></span>'
    + '<label class="mod-switch"><input type="checkbox"' + (on ? ' checked' : '')
    + ' onchange="toggleModule(\'' + esc(m.id) + '\', this.checked)"><span></span></label>'
    + '</div>'
    + (on
      ? '<div class="mod-body">' + moduleBodyHtml(m, d, b) + '</div>'
      : '<div class="mod-off-note">已停用 · 功能不会运行</div>')
    + '<div class="mod-foot"><button class="btn sm ghost" onclick="removeModule(\'' + esc(m.id) + '\')">'
    + icon('trash') + '移除</button></div>'
    + '</div>';
}

function moduleBodyHtml(m, d, b) {
  if (d && typeof d.body === 'function') return d.body(b);
  return '';
}

function moduleStatusBody(b) {
  return '<div class="mod-kv"><span>运行状态</span><b id="modStStatus"><i class="dot ' + b.status + '"></i>' + statusText(b.status) + '</b></div>'
    + '<div class="mod-kv"><span>服务类型</span><b>' + (TYPES[b.type] || TYPES.web).name + '</b></div>'
    + '<div class="mod-kv"><span>监听端口</span><b id="modStPort">' + b.port + '</b></div>'
    + '<div class="mod-kv"><span>内网地址</span><b id="modStLan">' + esc(b.lanUrl || '-') + '</b></div>'
    + '<div class="mod-kv"><span>公网地址</span><b id="modStPub">' + esc(b.publicUrl || '未生成') + '</b></div>'
    + '<div class="mod-kv"><span>' + (b.type === 'mc' ? '已装版本' : '应用模板') + '</span><b id="modStVer">' + esc(b.version || '-') + '</b></div>';
}

function moduleQuickCmdBody(b) {
  if (b.type !== 'mc') {
    return '<div class="mod-msg">快捷指令目前只支持 Minecraft 服务端；当前沙箱是' + (TYPES[b.type] || TYPES.web).name + '。</div>';
  }
  const cmds = [
    ['保存世界', 'save-all'],
    ['在线玩家', 'list'],
    ['设为白天', 'time set day'],
    ['设为晴天', 'weather clear'],
    ['重载白名单', 'whitelist reload'],
    ['自动保存开', 'save-on']
  ];
  const btns = cmds.map(function (c) {
    return '<button class="btn ghost" data-mccmd="' + esc(c[1]) + '" onclick="sendMcCmd(this.getAttribute(\'data-mccmd\'))">' + esc(c[0]) + '</button>';
  }).join('');
  return '<div class="mod-cmd-grid">' + btns + '</div>'
    + '<div class="mod-cmd-input"><input id="modCmdInput" type="text" placeholder="输入指令，如 say 大家好">'
    + '<button class="btn sm primary" onclick="sendCustomMcCmd()">发送</button></div>'
    + '<div class="mod-msg" id="modCmdHint">' + (b.status === 'running' ? '服务器运行中，指令会直接发送到控制台。' : '服务器未运行，启动后才能发送指令。') + '</div>';
}

function sendMcCmd(cmd) {
  const b = box();
  if (!b || b.type !== 'mc') return toast('仅支持 Minecraft 服务端');
  if (b.status !== 'running') return toast('服务器未运行，无法发送指令');
  const r = call('command', b.id, cmd);
  if (!r || !r.ok) return toast((r && r.error) || '发送失败');
  toast('已发送：' + cmd);
}

function sendCustomMcCmd() {
  const el = $('modCmdInput');
  if (!el) return;
  const v = el.value.trim();
  if (!v) return toast('请输入指令');
  sendMcCmd(v);
  el.value = '';
}

function moduleCustomBody(m) {
  const buttons = Array.isArray(m.buttons) ? m.buttons : [];
  if (buttons.length) {
    const btns = buttons.map(function (x, i) {
      const label = (x && x.label) || ('指令 ' + (i + 1));
      const cmd = (x && x.cmd) || '';
      return '<button class="btn ghost" data-modcmd="' + esc(cmd)
        + '" onclick="sendMcCmd(this.getAttribute(\'data-modcmd\'))">' + esc(label) + '</button>';
    }).join('');
    return '<div class="mod-cmd-grid">' + btns + '</div>'
      + '<div class="mod-actions"><span class="field-hint">点击按钮发送到 Minecraft 控制台</span></div>';
  }
  return '<div class="mod-custom-cmd">' + esc(m.cmd || '') + '</div>'
    + '<div class="mod-actions"><button class="btn sm primary" data-modcmd="' + esc(m.cmd || '')
    + '" onclick="sendMcCmd(this.getAttribute(\'data-modcmd\'))">' + icon('play') + '执行</button>'
    + '<span class="field-hint">发送到 Minecraft 控制台</span></div>';
}

function moduleWatchBody(b) {
  return '<div id="modWatchBox">' + moduleWatchHtml(b) + '</div>';
}

function moduleWatchHtml(b) {
  if (!b.publicUrl) {
    return '<div class="mod-msg">还没有公网地址。先在「服务 → 公网访问」生成地址。</div>';
  }
  const w = moduleWatch;
  const same = w.url === b.publicUrl;
  let state = '<span class="muted">尚未检测</span>';
  if (b.publicUrlStale) state = '<span class="bad">地址已断开</span>';
  else if (same && w.busy) state = '<span class="muted">检测中…</span>';
  else if (same && w.data && w.data.ok) state = '<span class="ok">✓ 连通 · ' + (w.data.ms | 0) + 'ms</span>';
  else if (same && w.data) state = '<span class="bad">✕ ' + esc(w.data.error || '连不上') + '</span>';
  return '<div class="mod-kv"><span>当前地址</span><b>' + esc(b.publicUrl) + '</b></div>'
    + '<div class="mod-kv"><span>检测结果</span><b id="modWatchState">' + state + '</b></div>'
    + '<div class="mod-actions"><button class="btn sm" onclick="runModuleWatch()">立即检测</button>'
    + '<span class="field-hint" id="modWatchAt">' + moduleWatchAtText() + '</span></div>';
}

function moduleWatchAtText() {
  if (!moduleWatch.at) return '开启后每 60 秒自动检测一次';
  return '上次检测 ' + timeAgo(moduleWatch.at);
}

function timeAgo(t) {
  const s = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (s < 60) return s + ' 秒前';
  if (s < 3600) return Math.floor(s / 60) + ' 分钟前';
  return Math.floor(s / 3600) + ' 小时前';
}

function refreshModuleWatch(b) {
  const el = $('modWatchBox');
  if (!el || !b) return;
  el.innerHTML = moduleWatchHtml(b);
}

function runModuleWatch(silent) {
  const b = box();
  if (!b) return;
  if (!b.publicUrl) { if (!silent) toast('还没有公网地址'); return; }
  if (moduleWatch.busy) { if (!silent) toast('正在检测中…'); return; }
  if (probeBusy) { if (!silent) toast('探测进行中，请稍候'); return; }
  moduleWatch.url = b.publicUrl;
  moduleWatch.busy = true;
  moduleWatch.data = null;
  if (tab === 'modules') refreshModuleWatch(b);
  probeUrl(b.publicUrl, function (st) {
    moduleWatch.busy = false;
    moduleWatch.at = Date.now();
    moduleWatch.data = st;
    const cur = box();
    if (cur && cur.publicUrl === moduleWatch.url && tab === 'modules') refreshModuleWatch(cur);
  });
}

function moduleNotesBody(b) {
  let v = '';
  try { v = localStorage.getItem('sb_mod_note_' + b.id) || ''; } catch (e) { v = ''; }
  return '<textarea id="modNoteInput" class="mod-note" placeholder="记录这个沙箱的配置、账号提示或待办…" oninput="saveModuleNote(true)">'
    + esc(v) + '</textarea>'
    + '<div class="mod-actions"><button class="btn sm primary" onclick="saveModuleNote(false)">保存</button>'
    + '<span class="field-hint" id="modNoteHint">按沙箱分别保存，输入时自动存草稿</span></div>';
}

function saveModuleNote(silent) {
  const b = box();
  const el = $('modNoteInput');
  if (!b || !el) return;
  try { localStorage.setItem('sb_mod_note_' + b.id, el.value); } catch (e) { /* 忽略 */ }
  const hint = $('modNoteHint');
  if (hint) hint.textContent = '已保存 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
  if (!silent) toast('备忘已保存');
}

function updateModulesLive(b) {
  if (!b) return;
  const st = $('modStStatus');
  if (st) st.innerHTML = '<i class="dot ' + b.status + '"></i>' + statusText(b.status);
  const port = $('modStPort');
  if (port) port.textContent = b.port;
  const lan = $('modStLan');
  if (lan) lan.textContent = b.lanUrl || '-';
  const pub = $('modStPub');
  if (pub) pub.textContent = b.publicUrl || '未生成';
  const ver = $('modStVer');
  if (ver) ver.textContent = b.version || '-';
  const hint = $('modCmdHint');
  if (hint) hint.textContent = b.status === 'running' ? '服务器运行中，指令会直接发送到控制台。' : '服务器未运行，启动后才能发送指令。';

  if (!moduleIsOn('watch')) return;
  const wbox = $('modWatchBox');
  if (!wbox) return;
  if (!b.publicUrl) {
    if (moduleWatch.url) moduleWatch = { url: '', data: null, at: 0, busy: false };
    wbox.innerHTML = moduleWatchHtml(b);
    return;
  }
  if (moduleWatch.url !== b.publicUrl) {
    moduleWatch = { url: b.publicUrl, data: null, at: 0, busy: false };
    refreshModuleWatch(b);
  } else {
    const at = $('modWatchAt');
    if (at) at.textContent = moduleWatch.busy ? '正在检测…' : moduleWatchAtText();
  }
  if (!moduleWatch.busy && !probeBusy && b.publicUrl && !b.publicUrlStale
      && Date.now() - moduleWatch.at > 60000) {
    runModuleWatch(true);
  }
}

/* ================= 陶瓦联机模块 ================= */

let TC = { info: null, at: 0, bid: '', player: '', busy: false, lastErr: '' };

function tcModules() {
  return installedModules().filter(function (m) {
    return m && m.enabled !== false && (m.kind === 'terracotta' || m.provider === 'terracotta');
  });
}

function tcModuleOn() { return tcModules().length > 0; }

function tcNative(name, args) {
  try {
    const fn = window.Terracotta && window.Terracotta[name];
    if (!fn) return { ok: false, error: '陶瓦组件不可用（需要 1.1.14 APK）' };
    const r = fn.apply(window.Terracotta, args || []);
    if (typeof r !== 'string') return { ok: false, error: '陶瓦组件无响应' };
    return JSON.parse(r);
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

function tcState() {
  const inf = TC.info;
  if (!inf || !inf.state) return { state: 'waiting', index: 0 };
  return inf.state;
}

function tcStateName() { return tcState().state || 'waiting'; }

function tcIsActive() {
  const st = tcStateName();
  return st === 'host-scanning' || st === 'host-starting' || st === 'host-ok'
    || st === 'guest-connecting' || st === 'guest-starting' || st === 'guest-ok';
}

function tcRoom() {
  const st = tcState();
  return st && st.state === 'host-ok' && st.room ? String(st.room) : '';
}

function tcProfiles() {
  const st = tcState();
  return st && Array.isArray(st.profiles) ? st.profiles : [];
}

function tcBusyNow(b) {
  const st = tcStateName();
  return TC.busy || st === 'host-scanning' || st === 'host-starting'
    || !!(TC.info && TC.info.initializing);
}

function tcTone() {
  if (tcRoom()) return 'ok';
  if (TC.lastErr || tcStateName() === 'exception') return 'bad';
  if (tcBusyNow()) return 'warn';
  return '';
}

function tcChipText() {
  const st = tcStateName();
  if (tcRoom()) return '已生成';
  if (st === 'host-scanning') return '扫描中';
  if (st === 'host-starting') return '创建中';
  if (st === 'exception') return '异常';
  if (TC.busy || (TC.info && TC.info.initializing)) return '准备中';
  return '未开启';
}

function tcStatusText(b) {
  if (!b || b.type !== 'mc') return '仅支持 Minecraft 服务器';
  if (!window.Terracotta) return '当前 APK 未包含陶瓦组件（需 1.1.14 及以上）';
  if (TC.lastErr) return TC.lastErr;
  if (TC.info && TC.info.needVpn) return '请在弹出的系统窗口中允许 VPN';
  const st = tcStateName();
  if (!b.status || b.status !== 'running') {
    if (tcIsActive()) return '服务器已停止，陶瓦联机会自动关闭';
    return '先启动服务器，再点「生成邀请码」';
  }
  if (st === 'host-scanning') return '正在扫描本机服务器，请稍候…';
  if (st === 'host-starting') return '正在创建房间，请稍候…';
  if (tcRoom()) return '邀请码已生成 · 朋友在 HMCL / 陶瓦联机输入邀请码加入';
  if (st === 'exception') {
    const ty = tcState().type | 0;
    const map = { 0: '无法连接房主', 1: '与房主连接中断', 2: '加入方 EasyTier 崩溃',
      3: '房主 EasyTier 崩溃', 4: '房主端 Minecraft 服务器失联', 5: '陶瓦协议错误' };
    return '陶瓦异常：' + (map[ty] || ('代码 ' + ty));
  }
  if (TC.info && TC.info.initializing) return '正在准备陶瓦组件…';
  return '服务器运行中，点击下方按钮生成邀请码';
}

function terracottaPanelHtml(b) {
  const room = tcRoom();
  const running = !!b && b.status === 'running';
  const busy = tcBusyNow(b);
  const needVpn = !!(TC.info && TC.info.needVpn);
  const disabled = !running || busy || needVpn || !window.Terracotta;
  const label = busy ? '正在生成…' : (room ? '重新生成' : '生成邀请码');
  const active = tcIsActive() || busy || needVpn;
  const members = tcProfiles().length;
  return '<div class="tw-box">'
    + '<div class="tw-head"><div class="tw-title">'
    + '<span class="tw-ico">' + icon('link') + '</span>陶瓦联机</div>'
    + '<span class="tw-chip ' + tcTone() + '">' + esc(tcChipText()) + '</span></div>'
    + '<div class="tw-status">' + esc(tcStatusText(b)) + '</div>'
    + '<div class="tw-code' + (room ? '' : ' empty') + '">' + (room ? esc(room) : '尚未生成邀请码') + '</div>'
    + (members > 1 ? '<div class="tw-meta">房间成员：' + members + ' 人</div>' : '')
    + '<div class="action-row" style="margin-top:10px">'
    + '<button class="btn primary grow" id="tcStartBtn"' + (disabled ? ' disabled' : '')
    + ' onclick="tcGenerate()">' + icon('link') + esc(label) + '</button>'
    + (room ? '<button class="btn" onclick="tcCopy()">' + icon('copy') + '复制</button>' : '')
    + (active ? '<button class="btn ghost" onclick="tcStop()">关闭</button>' : '')
    + '</div>'
    + '<div class="field-hint" style="margin-top:8px">'
    + (window.Terracotta
      ? '首次使用会请求系统 VPN 授权；联机期间状态栏会显示钥匙图标。邀请码请只发给朋友。'
      : '请安装 1.1.14 或更新版本的 Sandbox 后使用。')
    + '</div>'
    + '</div>';
}

function terracottaSlotHtml(b) {
  if (!b || b.type !== 'mc' || !tcModuleOn()) return '';
  return '<div id="tcHost" data-sig="">' + terracottaPanelHtml(b) + '</div>';
}

function tcRefresh(b) {
  const host = $('tcHost');
  if (!host || !b) return;
  const sig = [b.status, TC.busy, tcStateName(), tcRoom(), TC.lastErr,
    tcProfiles().length, TC.info && TC.info.initializing, TC.info && TC.info.needVpn,
    TC.bid, !!window.Terracotta].join('|');
  if (host.getAttribute('data-sig') === sig) return;
  host.innerHTML = terracottaPanelHtml(b);
  host.setAttribute('data-sig', sig);
}

function tcTake(r) {
  if (r && r.ok) {
    if (r.error) {
      TC.lastErr = r.error;
      TC.busy = false;
      TC.info = { ok: true, started: false, error: r.error, state: { state: 'waiting', index: 0 } };
      return;
    }
    if (r.started) TC.lastErr = '';
    TC.info = r;
    if (r.state && r.state.state && r.state.state !== 'waiting') TC.busy = false;
  } else {
    TC.lastErr = (r && r.error) || '陶瓦组件无响应';
    TC.busy = false;
  }
}

function tcPoll(b, force) {
  if (!b || !$('tcHost') || !window.Terracotta) { if (b) tcRefresh(b); return; }
  const st = tcStateName();
  const shouldPoll = TC.busy
    || !!(TC.info && (TC.info.initializing || TC.info.needVpn))
    || st === 'host-scanning' || st === 'host-starting' || st === 'host-ok';
  if (!shouldPoll && !force) { tcRefresh(b); return; }
  const gap = st === 'host-ok' ? 1500 : 700;
  if (!force && Date.now() - TC.at < gap) { tcRefresh(b); return; }
  TC.at = Date.now();
  const r = tcNative('status');
  tcTake(r);
  if (TC.info && TC.info.ok && !TC.info.error && TC.info.started && !TC.info.needVpn) TC.lastErr = '';
  tcRefresh(b);
}

function tcGenerate() {
  const b = box();
  if (!b || b.type !== 'mc') return toast('仅支持 Minecraft 服务器');
  if (b.status !== 'running') return toast('请先启动服务器');
  if (!window.Terracotta) return toast('当前 APK 未包含陶瓦组件');
  if (tcBusyNow()) return toast('正在生成邀请码，请稍候');
  if (TC.bid && TC.bid !== b.id) tcNative('stopHost');
  TC.bid = b.id;
  TC.player = b.name || 'Sandbox';
  TC.busy = true;
  TC.lastErr = '';
  TC.at = 0;
  const r = tcNative('startHost', [TC.player]);
  if (!r || !r.ok) {
    TC.busy = false;
    TC.lastErr = (r && r.error) || '启动陶瓦联机失败';
    tcRefresh(b);
    return toast(TC.lastErr);
  }
  TC.info = { ok: true, started: false, initializing: true, needVpn: !!r.needVpn,
    state: { state: 'waiting', index: 0 } };
  tcRefresh(b);
  setTimeout(function () {
    const cur = box();
    if (cur && cur.id === TC.bid) tcPoll(cur, true);
  }, 350);
}

function tcStop(silent) {
  const b = box();
  tcNative('stopHost');
  TC.bid = '';
  TC.player = '';
  TC.busy = false;
  TC.info = { ok: true, started: false, state: { state: 'waiting', index: 0 } };
  TC.lastErr = '';
  TC.at = 0;
  if (b) tcRefresh(b);
  if (!silent) toast('已关闭陶瓦联机');
}

function tcCopy() {
  const room = tcRoom();
  if (!room) return toast('还没有邀请码');
  copyText(room);
}

function tcTick(b) {
  if (!b || tab !== 'server' || !$('tcHost') || !tcModuleOn()) return;
  if (TC.bid && TC.bid !== b.id) {
    tcNative('stopHost');
    TC.bid = '';
    TC.busy = false;
    TC.info = null;
    TC.lastErr = '';
    TC.at = 0;
  }
  if (b.status !== 'running' && TC.bid) {
    tcNative('stopHost');
    TC.bid = '';
    TC.busy = false;
    TC.info = null;
    TC.lastErr = '';
    TC.at = 0;
    tcRefresh(b);
    return;
  }
  tcPoll(b, false);
}

function moduleTerracottaIntro(m, b) {
  const where = '服务器开启后，在「服务设置 → 联机选择」下方点击「生成邀请码」。';
  return '<div class="mod-kv"><span>显示位置</span><b>服务设置 · 联机选择下方</b></div>'
    + '<div class="mod-kv"><span>当前状态</span><b>' + esc(tcChipText()) + '</b></div>'
    + '<div class="mod-actions"><button class="btn sm primary" onclick="goTab(\'server\')">'
    + icon('link') + '前往服务设置</button><span class="field-hint">' + where + '</span></div>';
}

/* ================= 面板 / 弹窗 ================= */

function sheet(html) {
  modalOpen = true;
  $('modalRoot').innerHTML = '<div class="overlay" onclick="if(event.target===this)closeModal()">'
    + '<div class="sheet">' + html + '</div></div>';
}

function showModal(html) {
  sheet('<div class="sheet-grip"></div><div class="modal">' + html + '</div>');
}

function closeModal() {
  modalOpen = false;
  promptCb = null;
  confirmCb = null;
  $('modalRoot').innerHTML = '';
  if (UPD && UPD.pending) {
    UPD.pending = false;
    setTimeout(function () {
      if (UPD.latest && UPD.skipped !== UPD.latest.ver && !updModalOpen()) showUpdateSheet();
    }, 280);
  }
}

function inputModal(title, sub, placeholder, value, cb) {
  promptCb = cb;
  showModal('<h3>' + esc(title) + '</h3><div class="sub">' + esc(sub) + '</div>'
    + '<input id="promptInput" type="text" placeholder="' + esc(placeholder) + '" value="' + esc(value) + '">'
    + '<div class="modal-actions"><button class="btn ghost" onclick="closeModal()">取消</button>'
    + '<button class="btn primary" onclick="__promptOk()">确定</button></div>');
  setTimeout(function () {
    const el = $('promptInput');
    if (el) el.focus();
  }, 120);
}

function __promptOk() {
  const el = $('promptInput');
  const v = el ? el.value.trim() : '';
  const cb = promptCb;
  if (!v) return toast('内容不能为空');
  closeModal();
  if (cb) cb(v);
}

function askConfirm(title, text, cb, okLabel) {
  confirmCb = cb;
  showModal('<h3>' + esc(title) + '</h3><div class="sub">' + esc(text) + '</div>'
    + '<div class="modal-actions"><button class="btn ghost" onclick="closeModal()">取消</button>'
    + '<button class="btn danger" onclick="__confirmOk()">' + esc(okLabel || '确认删除') + '</button></div>');
}

function __confirmOk() {
  const cb = confirmCb;
  closeModal();
  if (cb) cb();
}

/* ================= 首次授权引导 ================= */

function maybeShowSetup() {
  try {
    if (localStorage.getItem('nb_setup_done') === '1') return;
  } catch (e) {
  }
  refreshKA();
  showModal('<h3>让服务器长期在线</h3>'
    + '<div class="sub">首次使用请完成下面的授权。手机息屏、长时间不操作（保持有电）时，沙箱服务器也能持续运行。</div>'
    + '<div class="setup-list">'
    + '<div class="setup-item"><b>1. 通知权限</b><span>前台服务通知用于后台保活。</span></div>'
    + '<div class="setup-item"><b>2. 忽略电池优化</b><span>防止系统在休眠时清理后台进程。</span></div>'
    + '<div class="setup-item"><b>3. 开机自启</b><span>手机重启后自动恢复沙箱服务器。</span></div>'
    + '</div>'
    + '<div class="modal-actions"><button class="btn ghost" onclick="setupLater()">稍后设置</button>'
    + '<button class="btn primary" onclick="setupAllow()">一键授权</button></div>'
    + '<p class="field-hint">点击后系统会依次弹出「通知」和「电池优化」两个确认框，都选允许。之后可随时在「更多 → 后台保活」调整。</p>');
}

function setupAllow() {
  call('setAutoStart', 'all', 'true');
  const r = call('setupPermissions');
  try {
    localStorage.setItem('nb_setup_done', '1');
  } catch (e) {
  }
  closeModal();
  if (!r || !r.ok) return toast((r && r.error) || '无法发起授权');
  toast('请依次允许通知与电池优化');
  setTimeout(function () {
    refreshKA();
    renderShell(true);
  }, 2500);
  setTimeout(function () {
    refreshKA();
    renderShell(true);
  }, 6000);
}

function setupLater() {
  try {
    localStorage.setItem('nb_setup_done', '1');
  } catch (e) {
  }
  closeModal();
}

/* ================= 返回键 ================= */

window.__onBack = function () {
  if (typeof closeCmdBook === 'function' && closeCmdBook()) return true;
  if (modalOpen) { closeModal(); return true; }
  if (tab !== 'overview') { goTab('overview'); return true; }
  return false;
};

/* ================= 教程 ================= */

function codeBlock(text) {
  return '<div class="code-block"><button class="copy" onclick="copyCode(this)">复制</button><div class="c">' + esc(text) + '</div></div>';
}

function tutorialHtml() {
  return '<details open><summary>快速开始</summary><div class="body">'
    + '<p>沙箱是相互隔离的运行环境：每个沙箱有自己的目录和端口，可独立启动、停止和删除。</p>'
    + '<ol><li>点顶部标题切换沙箱，或在「更多」里新建；</li>'
    + '<li>在「服务」页完成配置（网站端口 / MC 版本）；</li>'
    + '<li>点右上角电源键启动，到「终端」看实时日志；</li>'
    + '<li>需要公网访问时，在「服务 → 公网访问」里选链接方式：「随机地址」（免注册，地址会变）、「固定域名」（需 Token）或「IPv6 直连」（无需账号）。</li>'
    + '<li><b>IPv6 直连：</b>要求手机或宽带取得全局 IPv6 且入站未被拦截；地址形如 <code>http://[240e:...]:端口</code>，随前缀自动更新，直连是 HTTP（证书需要域名）。</li>'
    + '<li><b>固定域名：</b>在 Cloudflare Zero Trust → 网络 → Tunnels 创建隧道，公共主机名指向 <code>http://127.0.0.1:端口</code>，复制 Tunnel Token 回填。之后地址永久不变。</li></ol>'
    + '<p>同一 Wi-Fi 下，其他设备可直接访问概览页里的局域网地址。</p>'
    + '</div></details>'

    + '<details><summary>动态网站服务器</summary><div class="body">'
    + '<p>与静态托管不同，沙箱会<b>在服务端渲染模板并读写数据库</b>，可以真正处理表单、保存数据、对外提供 API。</p>'
    + '<ol><li>新建「动态网站」沙箱；</li>'
    + '<li>「文件」页编辑 <code>index.html</code> 等页面；</li>'
    + '<li>「服务」页确认端口并启动；</li>'
    + '<li>点「生成公网链接」获得随机地址（形如 https://xxxx.trycloudflare.com）。</li></ol>'
    + '<p><b>模板语法：</b>所有 <code>.html / .htm / .nb</code> 文件都会经过服务端渲染。</p>'
    + codeBlock('{{ 变量 }}           输出（自动 HTML 转义）\\n{{{ 变量 }}}         输出（不转义）\\n{% if 条件 %} ... {% elif %} ... {% else %} ... {% endif %}\\n{% for m in db.guestbook %} ... {% else %} ... {% endfor %}\\n{% include "header.html" %}')
    + '<p><b>表单入库：</b>页面 head 加 <code>&lt;meta name="nb-collection" content="guestbook"&gt;</code>，'
    + '提交的 POST 表单会自动写入 SQLite 的 <code>guestbook</code> 集合，隐藏字段 <code>_redirect</code> 可指定提交后跳转。</p>'
    + codeBlock('<meta name="nb-collection" content="guestbook">\\n\\n<form method="post" action="/">\\n  <input type="hidden" name="_redirect" value="/">\\n  <input name="name" placeholder="昵称">\\n  <textarea name="message"></textarea>\\n  <button>提交</button>\\n</form>\\n\\n{% for m in db.guestbook %}\\n  <p>{{ m.name }}：{{ m.message }}</p>\\n{% else %}\\n  <p>还没有留言</p>\\n{% endfor %}')
    + '<p><b>数据接口：</b>每个集合自动拥有 JSON API，带 CORS，可直接给前端或小程序调用。</p>'
    + codeBlock('GET    /api/guestbook?limit=50\\nPOST   /api/guestbook          # JSON 或表单\\nDELETE /api/guestbook?id=1')
    + '<p><b>过滤器：</b><code>upper</code>、<code>lower</code>、<code>trim</code>、<code>length</code>、'
    + '<code>default("值")</code>、<code>join(",")</code>、<code>urlencode</code>；'
    + '<b>函数：</b><code>count()</code>、<code>now()</code>、<code>len()</code>。</p>'
    + '<p><b>数据文件：</b>SQLite 数据库为沙箱目录下的 <code>site.db</code>，不对外暴露。</p>'
    + '<p><b>不用隧道的直连：</b>同一 Wi-Fi 直接用局域网地址。家庭宽带有公网 IPv4 时可在路由器做端口映射（或 DMZ）；'
    + '有公网 IPv6 且运营商放行入站时可在「服务 → 直连」复制 IPv6 地址。手机流量通常在运营商 NAT 后，外部无法主动连接，这时才需要隧道。</p>'
    + '<p><b>注意：</b>随机地址由 Cloudflare 分配，无法自定义域名；首次生成会下载约 35 MB 隧道组件。</p>'
    + '</div></details>'

    + '<details><summary>后台保活与权限</summary><div class="body">'
    + '<p>为了让服务器在息屏、长时间不操作（保持有电）时继续运行，App 使用前台服务常驻 + WakeLock + WifiLock，并提供电池优化白名单与开机自启。</p>'
    + '<ol><li>首次启动会弹出授权引导，点「一键授权」；</li>'
    + '<li>在系统弹窗中允许通知，并允许忽略电池优化；</li>'
    + '<li>在「更多 → 后台保活」开启「开机时自动启动此沙箱」；</li>'
    + '<li>部分厂商（小米、华为、OPPO、vivo 等）还需在系统设置里允许「自启动 / 后台运行 / 锁定后台」；</li>'
    + '<li>需要更强保活时，在「更多 → 后台保活 → Shizuku 增强保活」中授权并启用：会加入电池/后台白名单、取消 inactive 冻结、设置活跃分组，并由 Shizuku 看门狗在 App 被清理后自动拉起。</li></ol>'
    + '<p><b>Shizuku 模式说明：</b>Shizuku 以 shell 权限运行时无需 root；手机重启后非 root 的 Shizuku 服务需要重新激活；如果 Shizuku 服务本身被停止，看门狗也会随之停止，App 自己的前台服务、电池白名单和 10 分钟看门狗仍会继续工作。</p>'
    + '<p><b>说明：</b>服务器运行时会持有唤醒锁并显示常驻通知，耗电会高于普通应用；'
    + '没有服务器在跑时服务会自动停止，不会一直占着唤醒锁。'
    + '从最近任务划掉不会停止前台服务；若进程仍被系统回收，看门狗每 10 分钟检查并自动拉起。</p>'
    + '</div></details>'

    + '<details><summary>Minecraft 开服</summary><div class="body">'
    + '<p>本 App 会自动完成：获取 Mojang 官方版本清单、下载对应 <code>server.jar</code>、生成 <code>eula.txt</code> 与 <code>server.properties</code>、分配端口。</p>'
    + '<ol><li>新建「Minecraft」沙箱，进入「服务」页；</li>'
    + '<li>点「刷新」加载正式版列表，选择版本；</li>'
    + '<li>勾选同意 EULA，点「下载并安装服务端」；</li>'
    + '<li>设置内存后点「启动服务器」，在控制台查看日志。</li></ol>'
    + '<p><b>沙箱内 Linux：</b>首次启动会在该 MC 沙箱的 <code>linux</code> 目录安装 Alpine rootfs，通过 proot 进入环境，无需 root。'
    + '沙箱目录挂载为 Linux 内的 <code>/sandbox</code>，<code>server.jar</code>、世界和配置文件仍可在「文件」页管理。</p>'
    + '<p><b>Java 自动安装：</b>在 Linux 内通过 Alpine 官方仓库安装 OpenJDK：1.16 及以下用 Java 8，1.17–1.20.4 用 Java 17，1.20.5 及以上用 Java 21。'
    + '每个沙箱的 Linux 环境相互独立；首次安装需要下载较多文件，之后复用。</p>'
    + '<p><b>连接方式：</b>启动后自动进行局域网广播，同一 Wi-Fi 下的客户端可在「多人游戏 → 局域网世界」看到服务器；'
    + '也可手动「添加服务器」填「IP:端口」（如 <code>192.168.1.5:21000</code>，同一台设备用 <code>127.0.0.1:端口</code>）。'
    + '默认已关闭正版验证，仅建议在可信网络使用。</p>'
    + '<p><b>控制台指令：</b>底部输入框原样发送，支持全部原版指令：'
    + '<code>op 玩家</code>/<code>deop</code>、<code>kick</code>、<code>ban</code>/<code>pardon</code>、'
    + '<code>seed</code>、<code>difficulty hard</code>、<code>weather rain</code>、<code>time set day</code>、'
    + '<code>give</code>/<code>tp</code>/<code>gamemode</code>、<code>whitelist</code>、<code>save-all</code>、<code>stop</code>；'
    + '无需输入开头的 /，输入 <code>help</code> 查看全部。</p>'
    + '<p><b>提示：</b>部分旧版本没有独立服务端 jar，需选择 1.2.5 之后的正式版；首次启动会生成世界文件，占用空间较大。</p>'
    + '</div></details>'

    + '<details><summary>公网链接与网络说明</summary><div class="body">'
    + '<p>公网链接使用 Cloudflare Quick Tunnel：自动下载 cloudflared，向 Cloudflare 申请随机 <code>*.trycloudflare.com</code> 地址，把本机端口代理出去。</p>'
    + '<ul><li>无需注册账号，链接随机且临时；</li>'
    + '<li>关闭服务器或隧道后链接立即失效；</li>'
    + '<li>首次使用需要下载约 35 MB 组件，之后可离线复用；</li>'
    + '<li>部分网络会拦截隧道，若失败请使用局域网地址。</li></ul>'
    + '<p>端口小于 1024 需要系统权限，App 已限制为 1024 以上。</p>'
    + '</div></details>'

    + '<details open><summary>文件位置与 MT 管理器</summary><div class="body">'
    + '<p>沙箱文件存放在应用私有目录 <code>/data/data/com.nebula.sandbox/files/sandboxes/…</code>，'
    + '<b>没有 root 时任何文件管理器都读不进去</b>，这是 Android 的限制，不是应用的问题。</p>'
    + '<p>「文件」页右下角 ＋ → <b>打开所在位置</b>会列出几种方式：</p>'
    + '<ul><li><b>用 MT 管理器打开</b>：Android 10 及以下直接跳真实目录；11 及以上受私有目录限制，通常读不到；</li>'
    + '<li><b>导出后用 MT 打开</b>（推荐）：复制到 <code>/Download/Sandbox/沙箱名/</code>，再用 MT 打开，一定能看；</li>'
    + '<li><b>系统文件管理器</b>：同上，只是换成系统自带的文件管理器；</li>'
    + '<li><b>复制路径</b>：粘贴到 MT 的地址栏也能跳转。</li></ul>'
    + '<p>导出需要一次存储权限授权，只在你主动导出时才会申请。导出的副本和沙箱内文件是两份，改沙箱文件后需要重新导出。</p>'
    + '</div></details>'

    + '<details><summary>常见问题</summary><div class="body">'
    + '<p><b>Q：切后台或息屏后服务器会停吗？</b><br>服务器运行在常驻前台服务中，并持有 WakeLock / WifiLock。'
    + '请完成授权（通知 + 电池优化白名单），并在「更多 → 后台保活」开启开机自启；'
    + '部分厂商的省电策略仍可能回收，需在系统设置里额外允许「自启动 / 后台运行」。</p>'
    + '<p><b>Q：公网链接会丢失吗？</b><br>链接生成后立即写入沙箱配置，切后台、界面重建都不会丢。'
    + 'Cloudflare 随机地址在进程被杀后无法保留，重新生成会得到新地址；快速联机走 Pinggy 中继，地址有效期约 60 分钟，到期会自动重连并更换地址。</p>'
    + '<p><b>Q：卸载应用文件会保留吗？</b><br>不会，所有沙箱文件都在应用私有目录，卸载会一并删除。</p>'
    + '<p><b>Q：网站打开是 404？</b><br>确认目录里存在 <code>index.html</code>，或直接在地址后访问具体文件名。</p>'
    + '<p><b>Q：Minecraft 启动失败？</b><br>先看「终端」日志。首次启动需要安装 Alpine Linux 和对应 OpenJDK，下载失败可检查网络后重试。'
    + '不要删除沙箱内的 linux 目录，否则需要重新安装。</p>'
    + '</div></details>';
}

window.addEventListener('load', boot);

/* ================= 应用更新 ================= */

const UPDATE_REPO = '3475507149/Sandbox';
const UPDATE_API = 'https://api.github.com/repos/' + UPDATE_REPO + '/releases/latest';
const UPDATE_PAGE = 'https://github.com/' + UPDATE_REPO + '/releases/latest';
const UPD_SKIP_KEY = 'sb_upd_skip';
const APP_VERSION_FALLBACK = '1.1.21';

let UPD = {
  checking: false,
  error: '',
  latest: null,
  data: null,
  skipped: '',
  pending: false,
  shown: '',
  last: 0,
  dl: { state: 'idle', got: 0, total: 0, error: '', timer: null, url: '', name: '', ver: '' }
};

/* 调用原生 Updater 接口（失败返回 null） */
function updBridge(name, args) {
  try {
    const fn = window.Updater && window.Updater[name];
    if (!fn) return null;
    const r = fn.apply(window.Updater, args || []);
    return typeof r === 'string' ? JSON.parse(r) : r;
  } catch (e) {
    return null;
  }
}

function appVersion() {
  const r = updBridge('current');
  if (r && r.ok && r.version) return String(r.version);
  return String(S.app && S.app !== '1.0.0' ? S.app : APP_VERSION_FALLBACK);
}

function verParts(v) {
  return String(v || '').replace(/^v/i, '').split(/[-+\s]/)[0].split('.').map(function (x) {
    const n = parseInt(x, 10);
    return isNaN(n) ? 0 : n;
  });
}

function verNewer(a, b) {
  const x = verParts(a), y = verParts(b), n = Math.max(x.length, y.length, 3);
  for (let i = 0; i < n; i++) {
    const dx = x[i] || 0, dy = y[i] || 0;
    if (dx !== dy) return dx > dy;
  }
  return false;
}

function updNotesHtml(body) {
  let text = String(body || '').replace(/\r\n/g, '\n').trim();
  if (!text) return '<div class="upd-note-line muted">这个版本没有附带更新说明。</div>';
  if (text.length > 1600) text = text.slice(0, 1600) + '\n…（完整说明请看发布页）';
  return text.split('\n').map(function (line) {
    const raw = line.trim();
    if (!raw) return '';
    if (/^#{1,6}\s/.test(raw)) {
      return '<div class="upd-note-line upd-note-h">' + esc(raw.replace(/^#{1,6}\s*/, '')) + '</div>';
    }
    if (/^[-*]\s+/.test(raw)) {
      return '<div class="upd-note-line upd-note-li">' + esc(raw.replace(/^[-*]\s+/, '· ')) + '</div>';
    }
    return '<div class="upd-note-line">' + esc(raw) + '</div>';
  }).join('');
}

function updInit() {
  try { UPD.skipped = localStorage.getItem(UPD_SKIP_KEY) || ''; } catch (e) { UPD.skipped = ''; }
  checkUpdate(true);
}

function updStateText() {
  if (UPD.checking) return '正在检查 GitHub…';
  if (UPD.latest) return '发现新版本 v' + UPD.latest.ver + '，点这里查看';
  if (UPD.error) return '检查失败 · ' + UPD.error;
  if (UPD.data) return '已是最新版本 v' + appVersion();
  return '当前 v' + appVersion() + '，点这里检查';
}

function refreshUpdUi() {
  try { renderNav(); } catch (e) {}
  if (tab === 'more') renderView();
}

function checkUpdate(silent) {
  if (UPD.checking) return;
  UPD.checking = true;
  UPD.error = '';
  if (!silent) toast('正在检查更新…');
  if (tab === 'more') renderView();
  let ctl = null, timer = null;
  try {
    if (window.AbortController) {
      ctl = new AbortController();
      timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 9000);
    }
  } catch (e) { ctl = null; }
  fetch(UPDATE_API, { headers: { Accept: 'application/vnd.github+json' }, signal: ctl ? ctl.signal : undefined })
    .then(function (r) {
      if (!r || !r.ok) throw new Error('HTTP ' + (r ? r.status : '?'));
      return r.json();
    })
    .then(function (j) {
      if (timer) clearTimeout(timer);
      UPD.checking = false;
      UPD.last = Date.now();
      const cur = appVersion();
      const tag = String((j && (j.tag_name || j.name)) || '').trim();
      const assets = (j && j.assets) || [];
      let asset = null;
      for (let i = 0; i < assets.length; i++) {
        if (/\.apk$/i.test(String(assets[i].name || ''))) { asset = assets[i]; break; }
      }
      const info = {
        tag: tag,
        ver: tag.replace(/^v/i, ''),
        name: (j && j.name) || '',
        notes: (j && j.body) || '',
        html: (j && j.html_url) || UPDATE_PAGE,
        asset: asset ? { name: asset.name, size: asset.size || 0, url: asset.browser_download_url || '' } : null
      };
      UPD.data = info;
      if (tag && verNewer(tag, cur)) {
        UPD.latest = info;
        const auto = !silent || UPD.shown !== info.ver;
        if (UPD.skipped === info.ver) {
          UPD.pending = false;
          if (!silent) toast('已跳过 v' + info.ver);
        } else if (updModalOpen()) {
          if (UPD.shown !== info.ver) {
            UPD.shown = info.ver;
            UPD.pending = true;
          }
        } else if (auto) {
          UPD.shown = info.ver;
          showUpdateSheet();
        }
      } else {
        UPD.latest = null;
        if (!silent) toast('已是最新版本 v' + cur);
      }
      refreshUpdUi();
    })
    .catch(function (e) {
      if (timer) clearTimeout(timer);
      UPD.checking = false;
      UPD.error = (e && e.message) || '网络不可用';
      if (!silent) toast('检查更新失败：' + UPD.error);
      if (tab === 'more') renderView();
    });
}

function updModalOpen() {
  const el = $('modalRoot');
  return !!(el && el.innerHTML.length > 0);
}

function showUpdateSheet() {
  const u = UPD.latest;
  if (!u) return;
  const cur = appVersion();
  const size = u.asset && u.asset.size > 0 ? ' · ' + fmtSize(u.asset.size) : '';
  const d = UPD.dl;
  const ready = !!(d && d.state === 'done' && d.ver === u.ver);
  const busy = !!(d && (d.state === 'running' || d.state === 'pending' || d.state === 'paused') && d.ver === u.ver);
  const act = ready ? 'updInstall()' : (busy ? 'showUpdateProgress()' : 'startUpdate()');
  const actText = ready ? '立即安装' : (busy ? '查看进度' : '立即更新');
  sheet('<div class="sheet-grip"></div>'
    + '<div class="upd-sheet">'
    + '<div class="upd-top"><div class="upd-orb">' + icon('rocket') + '</div>'
    + '<div><div class="upd-kicker">发现新版本</div>'
    + '<div class="upd-verline"><span class="upd-vnew">v' + esc(u.ver) + '</span>'
    + '<span class="upd-vold">当前 v' + esc(cur) + '</span></div></div></div>'
    + '<div class="upd-meta">' + icon('clock') + '<span>' + esc(u.tag || ('v' + u.ver)) + size + ' · GitHub Release</span></div>'
    + '<div class="upd-notes">' + updNotesHtml(u.notes) + '</div>'
    + '<div class="sheet-foot upd-foot">'
    + '<button class="btn ghost" onclick="closeModal()">稍后</button>'
    + '<button class="btn primary" onclick="' + act + '">' + icon('download') + actText + '</button>'
    + '</div>'
    + '<button class="upd-link" onclick="skipUpdate()">跳过此版本，之后不再提示</button>'
    + '</div>');
}

function skipUpdate() {
  const v = UPD.latest ? UPD.latest.ver : '';
  UPD.skipped = v;
  try { localStorage.setItem(UPD_SKIP_KEY, v); } catch (e) {}
  closeModal();
  toast('已跳过 v' + v);
  refreshUpdUi();
}

function startUpdate() {
  const u = UPD.latest;
  if (!u) return;
  const d = UPD.dl;
  if (d.timer) { clearInterval(d.timer); d.timer = null; }
  if (!u.asset || !u.asset.url) {
    closeModal();
    toast('这个版本没有上传 APK，打开发布页看看');
    if (u.html) call('open', u.html);
    return;
  }
  if (!window.Updater || !window.Updater.download) {
    closeModal();
    toast('当前版本不支持应用内更新，改用浏览器下载');
    call('open', u.asset.url || u.html);
    return;
  }
  const r = updBridge('download', [u.asset.url, u.asset.name || ('Sandbox_' + u.ver + '-mod.apk')]);
  if (!r || !r.ok) {
    toast('开始下载失败：' + ((r && r.error) || '未知错误'));
    return;
  }
  d.state = 'running';
  d.got = 0;
  d.total = (u.asset.size | 0) || 0;
  d.error = '';
  d.url = u.asset.url;
  d.name = u.asset.name || '';
  d.ver = u.ver;
  d.timer = setInterval(pollUpdate, 500);
  showUpdateProgress();
}

function updDlReason(code) {
  code = code | 0;
  const map = {
    1000: '未知错误', 1001: '文件写入失败，请检查存储权限或空间',
    1002: '服务器返回异常状态', 1003: '重定向异常',
    1004: '网络传输中断', 1005: '跳转次数过多',
    1006: '存储空间不足', 1007: '未找到存储设备',
    1008: '下载无法继续', 1009: '同名文件已存在',
    1010: '系统阻止了下载'
  };
  if (map[code]) return map[code];
  if (code >= 400 && code < 600) return '服务器返回 HTTP ' + code;
  return '下载失败（' + code + '）';
}

function pollUpdate() {
  const d = UPD.dl;
  if (!d || (d.state !== 'running' && d.state !== 'pending' && d.state !== 'paused')) return;
  const r = updBridge('status');
  if (!r) return;
  if (!r.ok) {
    d.state = 'failed';
    d.error = r.error || '下载失败';
    if (d.timer) { clearInterval(d.timer); d.timer = null; }
    showUpdateProgress();
    return;
  }
  d.got = Math.max(0, r.got | 0);
  if (r.total > 0) d.total = r.total;
  if (r.state === 'done') {
    d.state = 'done';
    if (r.total > 0) d.total = r.total;
    d.got = d.total || d.got;
    if (d.timer) { clearInterval(d.timer); d.timer = null; }
    showUpdateProgress();
  } else if (r.state === 'failed') {
    d.state = 'failed';
    d.error = updDlReason(r.reason);
    if (d.timer) { clearInterval(d.timer); d.timer = null; }
    showUpdateProgress();
  } else {
    if (r.state === 'running') d.state = 'running';
    else if (r.state === 'pending') d.state = 'pending';
    else if (r.state === 'paused') d.state = 'paused';
    syncUpdateProgress();
  }
}

function syncUpdateProgress() {
  const d = UPD.dl;
  const bar = $('updBar'), got = $('updGot'), pct = $('updPct'), kicker = $('updKicker');
  if (!bar && !got && !pct) return;
  const total = d.total || 0;
  const p = total > 0 ? Math.min(100, Math.max(0, Math.round(d.got * 1000 / total) / 10)) : 0;
  if (bar) bar.style.width = (d.state === 'pending' ? 0 : p) + '%';
  if (got) got.textContent = fmtSize(d.got) + (total > 0 ? ' / ' + fmtSize(total) : '');
  if (pct) {
    pct.textContent = d.state === 'paused' ? '等待网络…'
      : (total > 0 ? p + '%' : '获取文件大小…');
  }
  if (kicker) {
    kicker.textContent = d.state === 'paused' ? '等待网络'
      : (d.state === 'pending' ? '准备下载更新' : '正在下载更新');
  }
}

function showUpdateProgress() {
  const d = UPD.dl;
  const u = UPD.latest || {};
  const cur = appVersion();
  const total = d.total || 0;
  const pct = total > 0 ? Math.min(100, Math.max(0, Math.round(d.got * 1000 / total) / 10)) : 0;
  const kicker = d.state === 'done' ? '下载完成' : (d.state === 'failed' ? '下载失败' : '正在下载更新');
  const orb = d.state === 'done' ? 'check' : (d.state === 'failed' ? 'alert' : 'download');
  let mid, foot;
  if (d.state === 'done') {
    mid = '<div class="upd-done">APK 已保存到手机下载目录，点下面开始安装。</div>';
    foot = '<div class="sheet-foot upd-foot">'
      + '<button class="btn ghost" onclick="closeModal()">稍后安装</button>'
      + '<button class="btn primary" onclick="updInstall()">' + icon('download') + '立即安装</button>'
      + '</div>';
  } else if (d.state === 'failed') {
    mid = '<div class="upd-done bad">' + esc(d.error || '下载失败') + '</div>'
      + '<div class="upd-note-line muted">可以点「重试」，或到发布页用浏览器下载。</div>';
    foot = '<div class="sheet-foot upd-foot">'
      + '<button class="btn ghost" onclick="closeModal()">关闭</button>'
      + '<button class="btn primary" onclick="startUpdate()">重试</button>'
      + '</div>';
  } else {
    mid = '<div class="progress"><div class="bar" id="updBar" style="width:' + (d.state === 'pending' ? 0 : pct) + '%"></div></div>'
      + '<div class="upd-prog-txt"><span id="updGot">' + esc(fmtSize(d.got)) + (total > 0 ? ' / ' + esc(fmtSize(total)) : '') + '</span>'
      + '<span id="updPct">' + (d.state === 'paused' ? '等待网络…' : (total > 0 ? pct + '%' : '获取文件大小…')) + '</span></div>'
      + '<div class="upd-note-line muted">下载在后台继续，完成后会切回这个窗口。</div>';
    foot = '<div class="sheet-foot upd-foot">'
      + '<button class="btn ghost" onclick="closeModal()">关闭</button></div>';
  }
  sheet('<div class="sheet-grip"></div>'
    + '<div class="upd-sheet">'
    + '<div class="upd-top"><div class="upd-orb">' + icon(orb) + '</div>'
    + '<div><div class="upd-kicker" id="updKicker">' + kicker + '</div>'
    + '<div class="upd-verline"><span class="upd-vnew">v' + esc(d.ver || u.ver || '') + '</span>'
    + '<span class="upd-vold">当前 v' + esc(cur) + '</span></div></div></div>'
    + mid + foot + '</div>');
}

function updInstall() {
  const r = updBridge('install');
  if (!r) {
    toast('当前版本不支持应用内安装');
    return;
  }
  if (r.needPermission) {
    sheet('<div class="sheet-grip"></div>'
      + '<div class="upd-sheet">'
      + '<div class="upd-top"><div class="upd-orb">' + icon('shield') + '</div>'
      + '<div><div class="upd-kicker">需要系统授权</div>'
      + '<div class="upd-verline"><span class="upd-vnew">允许安装</span></div></div></div>'
      + '<div class="upd-notes"><div class="upd-note-line">已打开系统设置，请打开「允许来自此来源的应用」，然后返回这里继续。</div></div>'
      + '<div class="sheet-foot upd-foot">'
      + '<button class="btn ghost" onclick="closeModal()">取消</button>'
      + '<button class="btn primary" onclick="updInstall()">继续安装</button>'
      + '</div></div>');
    return;
  }
  if (!r.ok) {
    toast('无法启动安装：' + (r.error || '未知错误'));
    return;
  }
  closeModal();
  toast('请按系统提示完成安装');
}

/* ================= 公网质量检测 ================= */

function bars(n) {
  let h = '';
  for (let i = 0; i < 4; i++) h += '<i class="' + (i < n ? 'on' : '') + '" style="height:' + (6 + i * 3) + 'px"></i>';
  return h;
}

function renderQuality(st) {
  const b0 = box();
  if (b0 && b0.linkMode === 'ipv6') return renderV6Check(st);
  const el = $('pubQuality');
  if (!el) return;
  if (!st) {
    el.innerHTML = '<span class="q-bars">' + bars(0) + '</span><span class="q-txt muted">质量：检测中…</span>';
    return;
  }
  if (!st.ok) {
    el.innerHTML = '<span class="q-bars">' + bars(0) + '</span>'
      + '<span class="q-txt bad">连不上' + (st.error ? ' · ' + esc(st.error) : '') + '</span>';
    return;
  }
  const ms = st.ms | 0;
  const lv = ms < 120 ? 4 : ms < 260 ? 3 : ms < 500 ? 2 : 1;
  const cls = lv >= 3 ? 'good' : (lv === 2 ? 'warn' : 'bad');
  el.innerHTML = '<span class="q-bars ' + cls + '">' + bars(lv) + '</span>'
    + '<span class="q-txt ' + cls + '">实测延迟 ' + ms + 'ms · ' + lv + '/4 格</span>'
    + '<span class="q-kind">' + (st.kind === 'tcp' ? 'TCP 握手' : 'HTTP') + '</span>';
}

function renderV6Check(st) {
  const el = $('pubQuality');
  if (!el) return;
  if (!st) {
    el.innerHTML = '<span class="q-txt muted">端口自检中…</span>';
    return;
  }
  if (!st.ok) {
    el.innerHTML = '<span class="q-txt bad">✕ 本机端口没响应 · ' + esc(st.error || '失败') + '</span>'
      + '<button class="q-btn" onclick="runProbe()">重试</button>';
    return;
  }
  el.innerHTML = '<span class="q-txt good">✓ 服务器已在监听 · ' + (st.ms | 0) + 'ms</span>'
    + '<span class="q-kind">本机回环</span>';
}

/* 统一的异步探测入口：一次只跑一个，完成后回调结果 */
function probeUrl(url, cb) {
  if (probeBusy) return false;
  probeBusy = true;
  const r0 = call('probe', url);
  if (!r0 || !r0.ok) {
    probeBusy = false;
    cb({ ok: false, error: (r0 && r0.error) || '启动探测失败' });
    return false;
  }
  let n = 0;
  const timer = setInterval(function () {
    n++;
    const r = call('probeResult');
    if (r && r.state === 'done') {
      clearInterval(timer); probeBusy = false;
      cb(r.data || { ok: false, error: '无结果' });
    } else if (n > 60) {
      clearInterval(timer); probeBusy = false;
      cb({ ok: false, error: '探测超时' });
    }
  }, 250);
  return true;
}

function runProbe() {
  const b = box();
  if (!b || !b.publicUrl || probeBusy) return;
  renderQuality(null);
  probeUrl(b.publicUrl, function (st) { renderQuality(st); });
}

/* ================= 我的世界指令大全 ================= */

let cmdbQuery = '';
let cmdbCat = '全部';

function openCmdBook() {
  let el = $('cmdbRoot');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cmdbRoot';
    el.className = 'cmdb';
    document.body.appendChild(el);
  }
  cmdbQuery = '';
  cmdbCat = '全部';
  el.innerHTML = '<div class="cmdb-head">'
    + '<button class="icon-btn" onclick="closeCmdBook()" title="关闭">' + icon('x') + '</button>'
    + '<div class="cmdb-title">我的世界指令大全</div>'
    + '<span class="cmdb-count">' + CMD_BOOK.length + ' 条</span></div>'
    + '<div class="cmdb-search"><input id="cmdbInput" placeholder="搜索：传送、give、白名单、天气…" oninput="cmdbFilter(this.value)"></div>'
    + '<div class="cmdb-cats" id="cmdbCats"></div>'
    + '<div class="cmdb-list" id="cmdbList"></div>';
  el.style.display = 'flex';
  renderCats();
  renderCmdList();
}

function closeCmdBook() {
  const el = $('cmdbRoot');
  if (!el || el.style.display === 'none') return false;
  el.style.display = 'none';
  return true;
}

function renderCats() {
  const el = $('cmdbCats');
  if (!el) return;
  el.innerHTML = CMD_CATS.map(function (c) {
    const n = c === '全部' ? CMD_BOOK.length : CMD_BOOK.filter(function (x) { return x.c === c; }).length;
    return '<button class="cmdb-cat' + (cmdbCat === c ? ' on' : '') + '" onclick="cmdbSetCat(\'' + c + '\')">'
      + c + ' <b>' + n + '</b></button>';
  }).join('');
}

function cmdbSetCat(c) {
  cmdbCat = c;
  renderCats();
  renderCmdList();
}

function cmdbFilter(v) {
  cmdbQuery = String(v || '').trim().toLowerCase();
  renderCmdList();
}

function renderCmdList() {
  const el = $('cmdbList');
  if (!el) return;
  const q = cmdbQuery;
  const list = CMD_BOOK.filter(function (x) {
    if (cmdbCat !== '全部' && x.c !== cmdbCat) return false;
    if (!q) return true;
    return (x.n + ' ' + x.t + ' ' + x.d + ' ' + x.e + ' ' + x.c).toLowerCase().indexOf(q) >= 0;
  });
  if (!list.length) {
    el.innerHTML = '<div class="cmdb-empty">没找到匹配的指令，换个词试试</div>';
    return;
  }
  el.innerHTML = list.map(function (x) {
    return '<div class="cmd-card">'
      + '<div class="cmd-top"><span class="cmd-name">' + esc(x.n) + '</span>'
      + (x.srv ? '<span class="cmd-tag">服务端</span>' : '')
      + '<span class="cmd-lv">权限 ' + x.lv + '</span></div>'
      + '<div class="cmd-syn">' + esc(x.t) + '</div>'
      + '<div class="cmd-desc">' + esc(x.d) + '</div>'
      + '<div class="cmd-eg">例：' + esc(x.e) + '</div></div>';
  }).join('');
}
