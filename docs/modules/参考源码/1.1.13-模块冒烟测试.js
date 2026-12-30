/*
 * Sandbox 1.1.13 模块系统冒烟测试（Node.js + vm，不需要 Android）
 *
 * 用法：
 *   node 1.1.13-模块冒烟测试.js /root/work/dec/assets/app.js
 *
 * 覆盖：
 *   - 初始 5 个页签；「更多」里有“添加模块”
 *   - 添加 4 个内置模块后底部出现「模块」并带 nav-many
 *   - 模块页渲染 4 张内置卡片；目录项自带 body
 *   - 导入模块：从 export default / module.exports / export const 源码提取信息
 *   - 单条指令、多按钮、模块数组、重复跳过、字段报错、旧 custom 兼容
 *   - 原生文件选择轮询（mock）能读取模块文本并导入
 *   - probeUrl 能通过轮询拿到结果
 */
'use strict';

const fs = require('fs');
const vm = require('vm');

const appPath = process.argv[2];
if (!appPath) {
  console.error('用法：node 1.1.13-模块冒烟测试.js <app.js 路径>');
  process.exit(2);
}

const src = fs.readFileSync(appPath, 'utf8');
const els = {};

function el(id) {
  if (!els[id]) {
    els[id] = {
      id: id, innerHTML: '', className: '', textContent: '', value: '',
      style: {}, disabled: false, onclick: null,
      setAttribute() {}, getAttribute() { return ''; },
      addEventListener() {}, appendChild() {}, remove() {},
      querySelector() { return null; }, querySelectorAll() { return []; }
    };
  }
  return els[id];
}

const store = {};
const ls = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};

let probeDone = false;
const boxes = [{
  id: 'b1', name: '测试', type: 'mc', status: 'running', port: 25565,
  lanUrl: 'http://192.168.1.5:25565', publicUrl: 'abc.pinggy.link:1234',
  publicUrlStale: false, version: '1.20.1', mem: 1024, linkMode: 'quick'
}];

const document = {
  getElementById: id => el(id),
  body: { setAttribute() {} },
  activeElement: null,
  addEventListener() {},
  createElement: () => ({
    style: {}, className: '', appendChild() {}, setAttribute() {}, click() {},
    remove() {}
  }),
  querySelector: () => null
};

const window = {
  localStorage: ls,
  Nebula: {
    state: () => JSON.stringify({ boxes: boxes, ip: '192.168.1.5' }),
    probe: () => JSON.stringify({ ok: true }),
    probeResult: () => JSON.stringify(probeDone
      ? { state: 'done', data: { ok: true, kind: 'tcp', ms: 42 } }
      : { state: 'running', data: {} }),
    command: () => JSON.stringify({ ok: true }),
    keepAlive: () => JSON.stringify({ ignoring: false, notifications: true, autoStart: 0, total: 0, service: false }),
    device: () => JSON.stringify({ version: '1.1.13', model: 'Test', android: '13', abi: 'arm64-v8a', ip: '192.168.1.5' }),
    icon: () => JSON.stringify({ ok: true, cur: 'mesh', items: [] }),
    logs: () => JSON.stringify({ ok: true, lines: [] })
  },
  addEventListener() {}
};

const ctx = {
  window: window, document: document, localStorage: ls, console: console,
  setTimeout: setTimeout, clearTimeout: clearTimeout,
  setInterval: setInterval, clearInterval: clearInterval,
  AbortController: global.AbortController,
  Date: Date, Math: Math, JSON: JSON, String: String, Number: Number,
  Array: Array, Object: Object, RegExp: RegExp, Error: Error,
  navigator: { userAgent: 'test' }, location: { href: 'file:///test' },
  alert() {}, fetch: () => Promise.reject(new Error('no net'))
};

vm.createContext(ctx);
vm.runInContext(src + `
;globalThis.__t = {
  get tab(){ return tab; }, set tab(v){ tab = v; },
  setBox(){ const st = call('state'); S = st; curId = S.boxes[0].id; },
  navItems, installedModules, addModule, modulesHtml, renderNav, renderView,
  moduleSecHtml, openModuleStore, MODULE_CATALOG, probeUrl,
  parseModuleSource, importModules, importModuleList, importModuleFile, stopModulePickPoll
};
`, ctx);

const T = ctx.__t;
function check(ok, msg) {
  if (!ok) {
    console.error('FAIL: ' + msg);
    process.exit(1);
  }
  console.log('ok - ' + msg);
}
function expectErr(fn, part, msg) {
  let err = '';
  try { fn(); } catch (e) { err = e.message; }
  check(err.indexOf(part) >= 0, msg + (err ? '（' + err + '）' : ''));
}
function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

(async function () {
  check(T.navItems().map(x => x.id).join(',') === 'overview,server,files,console,more', '初始 5 个页签');
  check(T.moduleSecHtml().indexOf('添加模块') >= 0, '更多页含添加模块入口');
  T.openModuleStore();
  const storeHtml = el('modalRoot').innerHTML || '';
  check(storeHtml.indexOf('选择模块文件') >= 0 && storeHtml.indexOf('modImportText') >= 0,
    '添加弹窗含文件选择与模块代码输入');
  check(storeHtml.indexOf('JSON') < 0 && storeHtml.indexOf('自定义指令模块') < 0,
    '添加弹窗不出现 JSON / 自定义指令模块');
  check(storeHtml.indexOf('直接从模块里提取') >= 0, '弹窗说明信息直接从模块提取');
  check(T.MODULE_CATALOG.every(c => typeof c.body === 'function'), '内置模块目录项自带 body');

  ['status', 'quickcmd', 'watch', 'notes'].forEach(id => T.addModule(id));
  check(T.installedModules().length === 4, '添加 4 个内置模块');
  check(T.navItems().map(x => x.id).join(',') === 'overview,server,files,console,modules,more', '底部插入模块页签');
  check(T.navItems().length === 6, '共 6 个页签');
  T.setBox();
  T.tab = 'modules';
  T.renderNav();
  check(els.tabbar.innerHTML.indexOf('模块') >= 0, '底部标签含“模块”');
  check(els.tabbar.className.indexOf('nav-many') >= 0, 'tabbar 使用 nav-many');
  T.renderView();
  const html0 = els.view.innerHTML;
  check(html0.indexOf('实时状态') >= 0 && html0.indexOf('快捷指令') >= 0
    && html0.indexOf('公网巡检') >= 0 && html0.indexOf('沙箱备忘') >= 0, '渲染 4 个内置模块');
  check(html0.indexOf('modStStatus') >= 0 && html0.indexOf('modCmdHint') >= 0
    && html0.indexOf('modWatchBox') >= 0 && html0.indexOf('modNoteInput') >= 0, '内置模块通过 body 渲染主体');

  el('modImportText').value = `// 清理掉落物\n/* 模块自带的说明 */\nexport default {\n  name: '清理掉落物',\n  icon: 'trash',\n  tag: 'MC',\n  desc: '一键清理地面掉落物',\n  cmd: 'kill @e[type=item]',\n};\n`;
  T.importModules();
  let imported = T.installedModules().filter(x => x.imported);
  check(imported.length === 1 && imported[0].name === '清理掉落物'
    && imported[0].cmd === 'kill @e[type=item]' && imported[0].icon === 'trash',
    '从 export default 模块源码提取信息');
  T.renderView();
  check(els.view.innerHTML.indexOf('清理掉落物') >= 0
    && els.view.innerHTML.indexOf('kill @e[type=item]') >= 0, '卡片显示导入模块');

  el('modImportText').value = `module.exports = {\n  title: "服务器维护",\n  icon: "shield",\n  desc: "维护按钮",\n  commands: [\n    { title: '保存世界', command: 'save-all' },\n    { label: '发公告', command: 'say 维护' }\n  ]\n};`;
  T.importModules();
  imported = T.installedModules().filter(x => x.imported);
  check(imported.length === 2 && imported[1].buttons.length === 2
    && imported[1].buttons[0].label === '保存世界', '从 module.exports 与 commands 提取多按钮');

  el('modImportText').value = `export const module = { name: '设为白天', command: 'time set day' };`;
  T.importModules();
  imported = T.installedModules().filter(x => x.imported);
  check(imported.length === 3 && imported[2].name === '设为白天', '从 export const 模块源码提取信息');

  el('modImportText').value = `export default [\n  { name: '在线玩家', cmd: 'list' },\n  { name: '设为晴天', cmd: 'weather clear' }\n];`;
  T.importModules();
  imported = T.installedModules().filter(x => x.imported);
  check(imported.length === 5, '从模块数组一次导入多个');

  el('modImportText').value = `export default { name: '清理掉落物', cmd: 'kill @e[type=item]' };`;
  T.importModules();
  check(T.installedModules().filter(x => x.imported).length === 5, '重复模块跳过');

  el('modImportText').value = `defineModule({ name: '重载白名单', cmd: 'whitelist reload' });`;
  T.importModules();
  el('modImportText').value = `{ name: '切换难度', cmd: 'difficulty hard' }`;
  T.importModules();
  imported = T.installedModules().filter(x => x.imported);
  check(imported.length === 7 && imported[5].name === '重载白名单'
    && imported[6].name === '切换难度', '支持 defineModule 与直接对象写法');

  T.renderView();
  check(els.view.innerHTML.indexOf('服务器维护') >= 0
    && els.view.innerHTML.indexOf('保存世界') >= 0
    && els.view.innerHTML.indexOf('设为白天') >= 0
    && els.view.innerHTML.indexOf('切换难度') >= 0, '模块页渲染多按钮和单条模块');

  expectErr(() => T.parseModuleSource('   '), '空的', '空内容报错');
  expectErr(() => T.parseModuleSource('export default { name: foo }'), '不支持', '变量值报错');
  expectErr(() => T.parseModuleSource('export default { name: "x", cmd: make() }'), '不支持', '函数调用报错');
  expectErr(() => T.parseModuleSource('export default { name: `x${y}` }'), '插值', '模板字符串插值报错');
  expectErr(() => T.parseModuleSource('export default { name: "x" '), '缺少', '缺少右括号报错');
  expectErr(() => T.importModuleList({ name: 'x' }), '缺少', '缺少指令报错');

  let pickCalls = 0;
  window.Nebula.pickModuleFile = () => JSON.stringify({ ok: true });
  window.Nebula.pickModuleResult = () => {
    pickCalls++;
    if (pickCalls < 2) return JSON.stringify({ ok: true, pending: true });
    return JSON.stringify({ ok: true, text: "export default { name: '文件导入模块', cmd: 'say file' }" });
  };
  T.importModuleFile();
  await sleep(750);
  T.stopModulePickPoll();
  const fileMod = T.installedModules().filter(x => x.name === '文件导入模块');
  check(fileMod.length === 1 && fileMod[0].cmd === 'say file', '原生文件选择轮询并提取模块');

  store['sb_modules_v1'] = JSON.stringify([{
    id: 'custom_1767000000200', custom: true, name: '旧自定义模块',
    cmd: 'list', enabled: true, addedAt: 1767000000200
  }]);
  T.renderView();
  check(els.view.innerHTML.indexOf('旧自定义模块') >= 0 && els.view.innerHTML.indexOf('list') >= 0,
    '兼容旧版自定义指令模块');

  probeDone = false;
  setTimeout(() => { probeDone = true; }, 350);
  await new Promise(function (resolve, reject) {
    T.probeUrl('abc.pinggy.link:1234', function (st) {
      try {
        check(st && st.ok === true && st.ms === 42, 'probeUrl 回调拿到结果');
        resolve();
      } catch (e) { reject(e); }
    });
    setTimeout(() => reject(new Error('probe 超时')), 4000);
  });
  console.log('ALL_OK');
  process.exit(0);
})().catch(function (e) {
  console.error('FAIL: ' + (e && e.message ? e.message : e));
  process.exit(1);
});
