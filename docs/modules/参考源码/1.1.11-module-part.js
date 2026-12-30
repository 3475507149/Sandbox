/* Sandbox 1.1.11 · 模块系统源码摘录（只读参考）
 * 来源：assets/app.js，从「模块系统」到「面板 / 弹窗」之前。
 * 依赖文件前面的 navItems()、ICONS、box()、call()、probeUrl()、sendMcCmd() 等全局定义。
 */

/* ================= 模块系统 ================= */

const MODULES_KEY = 'sb_modules_v1';

const MODULE_CATALOG = [
  { id: 'status', name: '实时状态', icon: 'server', tag: '状态',
    desc: '集中查看当前沙箱的运行状态、端口、内网与公网地址。' },
  { id: 'quickcmd', name: '快捷指令', icon: 'terminal', tag: 'MC',
    desc: '一键发送 Minecraft 常用控制台指令，也可以输入自定义指令。' },
  { id: 'watch', name: '公网巡检', icon: 'wifi', tag: '网络',
    desc: '定时检测公网地址的连通性与延迟，异常时一眼就能看到。' },
  { id: 'notes', name: '沙箱备忘', icon: 'edit', tag: '工具',
    desc: '为每个沙箱单独记下配置、账号提示或待办事项，自动保存。' }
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
    if (m.custom) return true;
    return !!moduleCatalogDef(m.id);
  });
}

function moduleDef(m) {
  if (m && m.custom) {
    return { id: m.id, name: m.name || '自定义模块', icon: 'terminal', tag: '自定义',
      desc: '自定义控制台指令模块', custom: true };
  }
  return (m && moduleCatalogDef(m.id)) ||
    { id: m && m.id, name: '模块', icon: 'puzzle', tag: '', desc: '' };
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
  const added = installedModules().some(function (m) { return !m.custom && m.id === c.id; });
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
    + '<div class="mod-custom-title">自定义指令模块</div>'
    + '<input id="modCustomName" type="text" placeholder="名称，如：清理掉落物">'
    + '<input id="modCustomCmd" type="text" placeholder="控制台指令，如：kill @e[type=item]">'
    + '<button class="btn block" onclick="addCustomModule()">' + icon('plus') + '添加自定义模块</button>'
    + '<div class="field-hint">自定义模块点击卡片上的「执行」即可发送指令，适用于 Minecraft 服务端。</div>'
    + '</div>'
    + '<div class="sheet-foot"><button class="btn primary" onclick="closeModal()">完成</button></div>');
}

function addModule(id) {
  const def = moduleCatalogDef(id);
  if (!def) return;
  const list = installedModules();
  for (let i = 0; i < list.length; i++) {
    if (!list[i].custom && list[i].id === id) {
      toast('「' + def.name + '」已经在模块里了');
      return;
    }
  }
  list.push({ id: id, enabled: true, addedAt: Date.now() });
  commitModules(list);
  refreshModuleStore();
  toast('已添加模块：' + def.name);
}

function addCustomModule() {
  const nameEl = $('modCustomName');
  const cmdEl = $('modCustomCmd');
  const name = nameEl ? nameEl.value.trim() : '';
  const cmd = cmdEl ? cmdEl.value.trim() : '';
  if (!name) return toast('请填写模块名称');
  if (!cmd) return toast('请填写要执行的指令');
  const list = installedModules();
  list.push({ id: 'custom_' + Date.now(), custom: true, name: name, cmd: cmd, enabled: true, addedAt: Date.now() });
  commitModules(list);
  if (nameEl) nameEl.value = '';
  if (cmdEl) cmdEl.value = '';
  refreshModuleStore();
  toast('已添加自定义模块：' + name);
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
  if (m.custom) return moduleCustomBody(m);
  if (d.id === 'status') return moduleStatusBody(b);
  if (d.id === 'quickcmd') return moduleQuickCmdBody(b);
  if (d.id === 'watch') return moduleWatchBody(b);
  if (d.id === 'notes') return moduleNotesBody(b);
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
