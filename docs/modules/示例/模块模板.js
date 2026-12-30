/*
 * 新内置模块的最小模板（Sandbox 1.1.11）
 *
 * 使用方式：
 *   1. 在 MODULE_CATALOG 末尾加入目录项；
 *   2. 把下面的 moduleMyBody() 追加到 moduleNotesBody 之后；
 *   3. 在 moduleBodyHtml() 增加分发；
 *   4. 需要样式时参考“模块模板.css”。
 * 本文件中的函数名、id、CSS 前缀都带 my，实际复制时替换成自己的名字。
 */

/* ===== 第 1 步：加进 MODULE_CATALOG =====
  { id: 'my', name: '我的模块', icon: 'puzzle', tag: '工具',
    desc: '一句话说明这个模块能做什么。' },
*/

/* ===== 第 3 步：在 moduleBodyHtml() 里加一行 =====
  if (d.id === 'my') return moduleMyBody(b);
*/

/* ===== 模块主体：只负责返回 HTML ===== */
function moduleMyBody(b) {
  /* 1. 按沙箱读取已有数据；读不到或坏数据就退回默认值 */
  var value = '';
  try {
    value = localStorage.getItem('sb_mod_my_' + b.id) || '';
  } catch (e) {
    value = '';
  }

  /* 2. 拼 HTML。动态内容一定要 esc()；需要传值给动作函数时放 data-* 属性 */
  return '<div class="mod-kv"><span>当前沙箱</span><b>' + esc(b.name) + '</b></div>'
    + '<div class="mod-kv"><span>运行状态</span><b>' + esc(statusText(b.status)) + '</b></div>'
    + '<div class="mod-cmd-input">'
    + '<input id="modMyInput" maxlength="80" placeholder="输入一点内容" autocomplete="off"'
    + ' value="' + esc(value) + '">'
    + '<button class="btn sm primary" onclick="moduleMySave()">保存</button>'
    + '</div>'
    + '<div class="field-hint" id="modMyHint">内容保存在当前沙箱的本地存储里。</div>';
}

/* ===== 动作函数：必须是全局函数，供 onclick 调用 ===== */
function moduleMySave() {
  var b = box();
  var el = $('modMyInput');
  if (!b || !el) return;
  var value = el.value.trim();
  try {
    localStorage.setItem('sb_mod_my_' + b.id, value);
  } catch (e) {
    return toast('保存失败');
  }
  var hint = $('modMyHint');
  if (hint) hint.textContent = '已保存 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
  toast('已保存');
}

/* ===== 可选：实时刷新（加到 updateModulesLive 末尾） =====
  if (moduleIsOn('my')) {
    var myVal = $('modMyValue');
    if (myVal) myVal.textContent = b.status;
  }
*/
