'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const appPath = process.argv[2];
const modPath = process.argv[3] || path.join(__dirname, '..', '示例', '陶瓦联机.js');
const src = fs.readFileSync(appPath, 'utf8');
const els = {};
function el(id) {
  if (!els[id]) els[id] = { id, innerHTML: '', className: '', textContent: '', value: '', style: {},
    disabled: false, onclick: null, setAttribute() {}, getAttribute() { return ''; },
    addEventListener() {}, appendChild() {}, remove() {}, querySelector() { return null; }, querySelectorAll() { return []; } };
  return els[id];
}
const store = {};
const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const boxes = [{ id: 'b1', name: 'Minecraft 生存', type: 'mc', status: 'stopped', port: 25565,
  lanUrl: 'http://192.168.1.5:25565', publicUrl: '', publicUrlStale: false, version: '1.20.1', mem: 1024, linkMode: 'quick' }];
const document = { getElementById: id => el(id), body: { setAttribute() {} }, activeElement: null, addEventListener() {},
  createElement: () => ({ style: {}, className: '', appendChild() {}, setAttribute() {}, click() {}, remove() {} }), querySelector: () => null };
let nativeState = { ok: true, started: true, state: { state: 'waiting', index: 0 } };
let nativeStart = 0, nativeStop = 0;
const window = { localStorage: ls,
  Nebula: { state: () => JSON.stringify({ boxes, ip: '192.168.1.5' }),
    command: () => JSON.stringify({ ok: true }), logs: () => JSON.stringify({ ok: true, lines: [] }),
    probe: () => JSON.stringify({ ok: true }), probeResult: () => JSON.stringify({ state: 'done', data: { ok: true } }),
    device: () => JSON.stringify({ version: '1.1.15' }), icon: () => JSON.stringify({ ok: true, cur: 'mesh', items: [] }),
    keepAlive: () => JSON.stringify({ ignoring: false, notifications: true, autoStart: 0, total: 0, service: false }) },
  Terracotta: {
    startHost(player) { nativeStart++; nativeState = { ok: true, started: true, state: { state: 'host-scanning', index: 1 } }; return JSON.stringify({ ok: true, pending: true }); },
    status() { return JSON.stringify(nativeState); },
    stopHost() { nativeStop++; nativeState = { ok: true, started: true, state: { state: 'waiting', index: 1 } }; return JSON.stringify({ ok: true }); }
  }, addEventListener() {} };
const ctx = { window, document, localStorage: ls, console, setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
  AbortController: global.AbortController, Date, Math, JSON, String, Number, Array, Object, RegExp, Error,
  navigator: { userAgent: 'test' }, location: { href: 'file:///test' }, alert() {}, fetch: () => Promise.reject(new Error('no net')) };
vm.createContext(ctx);
vm.runInContext(src + `;globalThis.__t = {
  setBox(){ S = call('state'); curId = S.boxes[0].id; },
  box, tunnelSec, renderView,
  extractAndImportModule, installedModules, toggleModule, parseModuleSource,
  tcGenerate, tcPoll, tcStop, tcModuleOn, terracottaSlotHtml, tcStateName
};`, ctx);
const T = ctx.__t;
function check(ok, msg) { if (!ok) { console.error('FAIL: ' + msg); process.exit(1); } console.log('ok - ' + msg); }
T.setBox();
const mod = fs.readFileSync(modPath, 'utf8');
check(T.extractAndImportModule(mod, null) === true, '导入陶瓦联机模块文件');
check(T.installedModules().length === 1, '模块入库');
const m = T.installedModules()[0];
check(m.kind === 'terracotta' && m.slot === 'server.link' && m.provider === 'terracotta', '提取陶瓦模块类型与挂载位置');
const b = T.box();
const pageMc = T.tunnelSec(b, true);
check(pageMc.indexOf('陶瓦联机') >= 0, '服务页公网访问区域出现陶瓦联机组件');
check(pageMc.indexOf('id="tcHost"') > pageMc.indexOf('id="genTunnelBtn"') && pageMc.indexOf('id="tcHost"') > pageMc.indexOf('id="tunnelProgress"'), '陶瓦联机位于现有联机面板下方');
check(pageMc.indexOf('id="tcHost"') > pageMc.indexOf('免费中继由 Pinggy 提供'), '陶瓦联机位于公网访问区底部');
check(T.tunnelSec(b, true).indexOf('tcStartBtn') >= 0, '组件渲染生成邀请码按钮');
check(T.tunnelSec({ ...b, type: 'web' }, false).indexOf('陶瓦联机') < 0, '网站服务器页不显示陶瓦组件');
check(T.terracottaSlotHtml({ ...b, status: 'stopped' }).indexOf('disabled') >= 0, '服务器未启动时按钮禁用');
check(T.terracottaSlotHtml({ ...b, status: 'running' }).indexOf('disabled') < 0, '服务器运行后按钮可点');
b.status = 'running';
T.tcGenerate();
check(nativeStart === 1, '点击后调用陶瓦开房');
T.tcPoll(b, true);
check(T.tcStateName() === 'host-scanning', '进入扫描状态');
nativeState = { ok: true, started: true, state: { state: 'host-ok', index: 2, room: 'U/ABCD-EFGH-IJKL-MNOP', profiles: [{ name: 'Host', kind: 'HOST' }] } };
T.tcPoll(b, true);
const html = T.terracottaSlotHtml(b);
check(html.indexOf('U/ABCD-EFGH-IJKL-MNOP') >= 0, '生成后显示邀请码');
check(html.indexOf('复制') >= 0, '邀请码旁出现复制按钮');
T.tcStop();
check(nativeStop === 1, '关闭时通知原生停止');
check(T.tcStateName() === 'waiting', '关闭后状态复位');
T.toggleModule(m.id, false);
check(T.installedModules()[0].enabled === false, '停用模块');
check(T.tunnelSec(b, true).indexOf('陶瓦联机') < 0, '停用后服务页不显示组件');
T.toggleModule(m.id, true);
check(T.tunnelSec(b, true).indexOf('陶瓦联机') >= 0, '重新启用后组件恢复');
console.log('ALL_OK');
