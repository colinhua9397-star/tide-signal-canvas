// 《潮汐信标》发题工程 · 纯逻辑入口
// 使用标准 JavaScript。浏览器和 Node 评测程序将调用同一套接口。
(function () {
  'use strict';

  function create() {
    // 初始状态样本。可增加私有字段，保留下列公开字段。
    return {
      t: 0, mode: 'ready', wave: 1, x: 210, y: 472, hp: 3,
      hit: 0, near: 0, energy: 0, shield: 0, pulses: 0, flash: 0,
      rain: [], shots: [], nextId: 1
    };
  }

  function eye(t) {
    // TODO R02 根据题面实现风暴眼运动。当前只提供美术定位点。
    return 210;
  }

  function step(s, a = {}) {
    // TODO R02–R07 根据题面实现单步状态迁移，返回原对象。
    // a 是这一帧的动作，字段均可省略。不可访问 DOM 或依赖系统时钟。
    return s;
  }

  const api = {create, eye, step};
  globalThis.Tide = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
