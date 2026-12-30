/* Sandbox 1.1.13 · 模块系统源码摘录（只读参考）
 * 来源：assets/app.js，从「模块系统」到「面板 / 弹窗」之前。
 * 依赖文件前面的 navItems()、ICONS、box()、call()、probeUrl()、sendMcCmd() 等全局定义。
 */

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
    return { id: m.id, name: m.name || '导入模块', icon: ic, tag: m.tag || '导入',
      desc: m.desc || '导入的 Minecraft 控制台指令模块', imported: true, custom: true,
      body: function () { return moduleCustomBody(m); } };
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
  const cmd = importStr(raw.cmd || raw.command, 512);
  const buttons = importButtons(raw.buttons || raw.commands || raw.actions);
  if (!cmd && !buttons.length) throw new Error(at + '缺少 cmd / command 或 buttons / commands');
  const iconName = importStr(raw.icon, 24);
  return {
    name: name,
    icon: iconName && Object.prototype.hasOwnProperty.call(ICONS, iconName) ? iconName : 'terminal',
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
  return (m.name || '') + '\u0003' + (m.cmd || '') + '\u0003' + btns;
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
