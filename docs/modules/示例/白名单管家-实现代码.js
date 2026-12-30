/*
 * 白名单管家 · 模块实现代码（Sandbox 1.1.11）
 *
 * 这不是独立脚本：把本文件整段追加到 assets/app.js 的
 * “模块系统”段（moduleNotesBody 之后、updateModulesLive 之前）即可。
 * 还必须做两处一行改动：
 *   1. MODULE_CATALOG 数组末尾增加 whitelist 目录项；
 *   2. moduleBodyHtml() 里增加 if (d.id === 'whitelist') 分发。
 * 具体位置见“白名单管家-接入步骤.md”。
 *
 * 作用：为当前 Minecraft 沙箱保存一份“本地白名单记录”，并通过
 * call('command', boxId, 'whitelist add/remove 玩家名') 发送到控制台。
 * 本地记录不是权威数据，服务端结果以 Minecraft 实际回复为准。
 */

/* 玩家名：Java 版允许字母、数字、下划线，长度 1-16。 */
function moduleWlValidName(name) {
  return /^[A-Za-z0-9_]{1,16}$/.test(name);
}

/* 读取某个沙箱的本地记录。坏数据、重复项、非法名字都会被过滤。 */
function moduleWlNames(boxId) {
  var arr = [];
  try {
    arr = JSON.parse(localStorage.getItem('sb_mod_wl_' + boxId) || '[]');
  } catch (e) {
    arr = [];
  }
  if (!Array.isArray(arr)) return [];
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    var n = arr[i];
    if (typeof n !== 'string' || !moduleWlValidName(n)) continue;
    var dup = false;
    for (var j = 0; j < out.length; j++) {
      if (out[j].toLowerCase() === n.toLowerCase()) { dup = true; break; }
    }
    if (!dup) out.push(n);
  }
  return out;
}

function moduleWlSave(boxId, names) {
  try {
    localStorage.setItem('sb_mod_wl_' + boxId, JSON.stringify(names));
  } catch (e) { /* 无存储时静默，不影响指令发送 */ }
}

/* 模块主体 HTML：注意所有动态文本都经过 esc()。 */
function moduleWlBody(b) {
  if (b.type !== 'mc') {
    return '<div class="mod-msg">白名单管家仅支持 Minecraft 服务端；当前沙箱是'
      + esc((TYPES[b.type] || TYPES.web).name) + '。</div>';
  }
  var names = moduleWlNames(b.id);
  var chips = '';
  for (var i = 0; i < names.length; i++) {
    chips += '<button class="mod-wl-chip" data-wlname="' + esc(names[i])
      + '" onclick="moduleWlRemove(this.getAttribute(\'data-wlname\'))">'
      + esc(names[i]) + '<span aria-hidden="true">×</span></button>';
  }
  if (!chips) chips = '<span class="mod-wl-empty">还没有本地记录</span>';

  return '<div class="mod-kv"><span>当前沙箱</span><b>' + esc(b.name) + '</b></div>'
    + '<div class="mod-wl-list">' + chips + '</div>'
    + '<div class="mod-cmd-input"><input id="modWlInput" maxlength="16"'
    + ' placeholder="玩家名，如 Steve" autocomplete="off">'
    + '<button class="btn sm primary" onclick="moduleWlAdd()">添加</button></div>'
    + '<div class="field-hint">添加会发送 whitelist add，移除会发送 whitelist remove。'
    + '本地列表只记录通过这里操作过的名字，实际白名单以服务端为准。</div>';
}

/* 添加：先校验本地输入和服务器状态，再发送指令，成功后才更新本地记录。 */
function moduleWlAdd() {
  var b = box();
  var el = $('modWlInput');
  if (!b || !el) return;
  if (b.type !== 'mc') return toast('仅支持 Minecraft 服务端');
  var name = el.value.trim();
  if (!moduleWlValidName(name)) {
    return toast('玩家名需为 1-16 位字母、数字或下划线');
  }
  if (b.status !== 'running') return toast('服务器未运行，无法发送指令');

  var r = call('command', b.id, 'whitelist add ' + name);
  if (!r || !r.ok) return toast((r && r.error) || '发送失败');

  var list = moduleWlNames(b.id);
  var exists = false;
  for (var i = 0; i < list.length; i++) {
    if (list[i].toLowerCase() === name.toLowerCase()) { exists = true; break; }
  }
  if (!exists) {
    list.push(name);
    moduleWlSave(b.id, list);
  }
  el.value = '';
  toast('已发送：whitelist add ' + name);
  renderView();
}

/* 移除：同样先发指令，成功后才从本地记录删掉，避免“界面删了、服务端没删”。 */
function moduleWlRemove(name) {
  var b = box();
  if (!b) return;
  if (b.type !== 'mc') return toast('仅支持 Minecraft 服务端');
  if (!moduleWlValidName(name)) return toast('玩家名无效');
  if (b.status !== 'running') return toast('服务器未运行，无法发送指令');

  var r = call('command', b.id, 'whitelist remove ' + name);
  if (!r || !r.ok) return toast((r && r.error) || '发送失败');

  var list = moduleWlNames(b.id);
  var rest = list.filter(function (n) {
    return n.toLowerCase() !== name.toLowerCase();
  });
  moduleWlSave(b.id, rest);
  toast('已发送：whitelist remove ' + name);
  renderView();
}
