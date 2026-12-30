/*
 * Sandbox 1.1.11 模块系统冒烟测试（Node.js + vm，不需要 Android）
 *
 * 用法：
 *   node 1.1.11-模块冒烟测试.js /root/work/dec/assets/app.js
 *
 * 覆盖：
 *   - 初始 5 个页签；「更多」里有“添加模块”
 *   - 添加 4 个内置模块后底部出现「模块」并带 nav-many
 *   - 模块页渲染 4 张卡片
 *   - 自定义指令模块能添加并展示
 *   - probeUrl 能通过轮询拿到结果
 */
'use strict';

const fs = require('fs');
const vm = require('vm');

const appPath = process.argv[2];
if (!appPath) {
  console.error('用法：node 1.1.11-模块冒烟测试.js <app.js 路径>');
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
    device: () => JSON.stringify({ version: '1.1.11', model: 'Test', android: '13', abi: 'arm64-v8a', ip: '192.168.1.5' }),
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
  moduleSecHtml, probeUrl, addCustomModule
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

check(T.navItems().map(x => x.id).join(',') === 'overview,server,files,console,more', '初始 5 个页签');
check(T.moduleSecHtml().indexOf('添加模块') >= 0, '更多页含添加模块入口');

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
const html = els.view.innerHTML;
check(html.indexOf('实时状态') >= 0, '渲染实时状态');
check(html.indexOf('快捷指令') >= 0, '渲染快捷指令');
check(html.indexOf('公网巡检') >= 0, '渲染公网巡检');
check(html.indexOf('沙箱备忘') >= 0, '渲染沙箱备忘');

el('modCustomName').value = '清理掉落物';
el('modCustomCmd').value = 'kill @e[type=item]';
T.addCustomModule();
const custom = T.installedModules().filter(x => x.custom);
check(custom.length === 1 && custom[0].name === '清理掉落物', '添加自定义指令模块');
T.renderView();
check(els.view.innerHTML.indexOf('清理掉落物') >= 0, '卡片显示自定义模块');

probeDone = false;
setTimeout(() => { probeDone = true; }, 350);
T.probeUrl('abc.pinggy.link:1234', function (st) {
  check(st && st.ok === true && st.ms === 42, 'probeUrl 回调拿到结果');
  console.log('ALL_OK');
  process.exit(0);
});
setTimeout(() => {
  console.error('FAIL: probe 超时');
  process.exit(1);
}, 4000);
