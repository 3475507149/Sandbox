/*
 * 白名单管家示例测试（Node.js + vm，不需要 Android）
 *
 * 先按“白名单管家-接入步骤.md”把示例接入 assets/app.js，再运行：
 *   node 白名单管家-测试.js /root/work/dec/assets/app.js
 *
 * 覆盖：
 *   - 安装后底部出现「模块」
 *   - 卡片和输入框渲染
 *   - whitelist add / remove 发送与本地记录
 *   - 不同沙箱记录隔离
 *   - Web 沙箱提示不支持
 *   - 服务器未运行时不发送
 */
'use strict';

const fs = require('fs');
const vm = require('vm');

const appPath = process.argv[2];
if (!appPath) {
  console.error('用法：node 白名单管家-测试.js <已接入示例的 app.js 路径>');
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

const cmds = [];
const boxes = [
  {
    id: 'b1', name: '生存服', type: 'mc', status: 'running', port: 25565,
    lanUrl: 'http://192.168.1.5:25565', publicUrl: '', publicUrlStale: false,
    version: '1.20.1', mem: 1024, linkMode: 'quick'
  },
  {
    id: 'b2', name: '网站', type: 'web', status: 'running', port: 8080,
    lanUrl: 'http://192.168.1.5:8080', publicUrl: '', publicUrlStale: false,
    version: '模板', mem: 0, linkMode: 'quick'
  }
];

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
    command: (id, cmd) => { cmds.push([id, cmd]); return JSON.stringify({ ok: true }); },
    probe: () => JSON.stringify({ ok: true }),
    probeResult: () => JSON.stringify({ state: 'running' }),
    keepAlive: () => JSON.stringify({ ignoring: false, notifications: true, autoStart: 0, total: 0, service: false }),
    device: () => JSON.stringify({ version: '1.1.13', model: 'Test', android: '13', abi: 'arm64-v8a', ip: '192.168.1.5' }),
    icon: () => JSON.stringify({ ok: true, cur: 'mesh', items: [] }),
    logs: () => JSON.stringify({ ok: true, lines: [] })
  },
  addEventListener() {}
};

const ctx = {
  window: window, document: document, localStorage: ls, console: console,
  setTimeout: function () { return 0; }, clearTimeout: function () {},
  setInterval: function () { return 0; }, clearInterval: function () {},
  Date: Date, Math: Math, JSON: JSON, String: String, Number: Number,
  Array: Array, Object: Object, RegExp: RegExp, Error: Error,
  navigator: { userAgent: 'test' }, location: { href: 'file:///test' },
  alert() {}, fetch: () => Promise.reject(new Error('no net'))
};

vm.createContext(ctx);
vm.runInContext(src + `
;globalThis.__t = {
  get tab(){ return tab; }, set tab(v){ tab = v; },
  get curId(){ return curId; }, set curId(v){ curId = v; },
  setBox(){ const st = call('state'); S = st; },
  navItems, addModule, installedModules, moduleWlAdd, moduleWlRemove,
  moduleWlNames, moduleWlBody, renderNav, renderView
};
`, ctx);

const T = ctx.__t;
function check(ok, msg) {
  if (!ok) { console.error('FAIL: ' + msg); process.exit(1); }
  console.log('ok - ' + msg);
}

T.setBox();
T.curId = 'b1';
check(T.navItems().length === 5, '初始 5 个页签');
T.addModule('whitelist');
check(T.installedModules().some(x => x.id === 'whitelist'), '白名单管家已安装');
check(T.navItems().map(x => x.id).join(',') === 'overview,server,files,console,modules,more', '底部出现「模块」');
T.tab = 'modules';
T.renderNav();
T.renderView();
check(els.view.innerHTML.indexOf('白名单管家') >= 0, '模块页显示白名单管家');
check(els.view.innerHTML.indexOf('modWlInput') >= 0, '主体包含输入框');

el('modWlInput').value = 'Steve';
T.moduleWlAdd();
check(cmds.length === 1 && cmds[0][0] === 'b1' && cmds[0][1] === 'whitelist add Steve', '发送 whitelist add');
check(T.moduleWlNames('b1').join(',') === 'Steve', '写入当前沙箱本地记录');
check(els.view.innerHTML.indexOf('Steve') >= 0, '重新渲染后显示 Steve');

T.curId = 'b2';
check(T.moduleWlNames('b2').length === 0, '另一个沙箱没有串记录');
check(T.moduleWlBody(boxes[1]).indexOf('仅支持 Minecraft') >= 0, 'Web 沙箱显示不支持');

T.curId = 'b1';
boxes[0].status = 'stopped';
T.setBox();
el('modWlInput').value = 'Alex';
T.moduleWlAdd();
check(cmds.length === 1, '服务器未运行时不发送');

boxes[0].status = 'running';
T.setBox();
T.moduleWlRemove('Steve');
check(cmds.length === 2 && cmds[1][1] === 'whitelist remove Steve', '发送 whitelist remove');
check(T.moduleWlNames('b1').length === 0, '移除后清空本地记录');

console.log('ALL_OK');
