/* 潮汐信标 · 可复现逻辑。渲染、键盘、时间和回放均在此文件之外。 */
(function (root) {
  'use strict';

  function create() {
    return {
      t: 0, mode: 'ready', wave: 1,
      x: 210, y: 472, hp: 3, hit: 0, near: 0, energy: 0,
      shield: 0, pulses: 0, flash: 0, nextId: 1, rain: [], shots: []
    };
  }

  function eye(t) {
    return 210 + 112 * Math.sin(t / 124);
  }

  function steer(s, input) {
    const { dx = 0, dy = 0 } = input;
    const speed = (input.slow ? 1.5 : 4) / Math.max(1, Math.hypot(dx, dy));
    s.x = Math.max(14, Math.min(406, s.x + dx * speed));
    s.y = Math.max(145, Math.min(526, s.y + dy * speed));
    if (s.shield > 0) s.shield--;
    if (s.flash > 0) s.flash--;

    // 只能花掉上一帧结束时已有的能量，不能提前使用本帧擦弹。
    if (input.burst && s.energy === 5) {
      s.rain.length = 0;
      s.energy = 0;
      s.pulses++;
      s.flash = 24;
    }
  }

  function shoot(s, cx) {
    if (s.t % 7 === 0) s.shots.push({ x: s.x, y: s.y - 12 });
    s.shots = s.shots.filter(shot => {
      shot.y -= 9;
      if (shot.y >= 60 && shot.y <= 104 && Math.abs(shot.x - cx) <= 34) {
        s.hit++;
        return false;
      }
      return shot.y > 50;
    });
  }

  function emit(s, kind, x, y, vx, vy) {
    s.rain.push({ id: s.nextId++, x, y, vx, vy, seen: false, kind });
  }

  function storm(s, frame, cx) {
    if (frame <= 120) return;

    if ((s.wave === 1 && (frame - 121) % 72 === 0) ||
        (s.wave === 3 && (frame - 121) % 96 === 0)) {
      // 弹墙下落至初始船位约需 148 帧，反击子弹回到风暴眼约需 40 帧。
      // 缺口在前方，给既想穿墙又想命中的玩家留出提前量。
      const gap = eye(s.t + 182);
      for (let x = 10; x <= 410; x += 25) {
        if (Math.abs(x - gap) > 58) emit(s, 'wall', x, 58, 0, 2.8);
      }
    }
    if ((s.wave === 2 && (frame - 121) % 78 === 0) ||
        (s.wave === 3 && frame >= 169 && (frame - 169) % 96 === 0)) {
      // 以向下为零角，只在发出这一刻瞄准，离膛后不会跟踪玩家。
      const aim = Math.atan2(s.x - cx, s.y - 89);
      for (let i = -5; i <= 5; i++) {
        const theta = aim + 0.15 * i;
        emit(s, 'fan', cx, 89, 3 * Math.sin(theta), 3 * Math.cos(theta));
      }
    }
  }

  function advanceRain(s) {
    s.rain = s.rain.filter(b => {
      b.x += b.vx;
      b.y += b.vy;
      if (b.x <= -6 || b.x >= 426 || b.y <= -6 || b.y >= 566) return false;

      const d2 = (b.x - s.x) ** 2 + (b.y - s.y) ** 2;
      if (d2 <= 64) {
        if (s.shield === 0) {
          s.hp--;
          s.shield = 72;
        }
        return false;
      }
      if (d2 <= 256 && !b.seen) {
        b.seen = true;
        s.near++;
        s.energy = Math.min(5, s.energy + 1);
      }
      return true;
    });
  }

  function step(s, input = {}) {
    // 模式切换不消耗游玩帧，重开优先。暂停时不可用移动或脉冲偷跑。
    if (input.restart || (input.start && s.mode === 'ready')) {
      return Object.assign(s, create(), { mode: 'playing' });
    }
    if (input.pause && (s.mode === 'playing' || s.mode === 'paused')) {
      s.mode = s.mode === 'playing' ? 'paused' : 'playing';
      return s;
    }
    if (s.mode !== 'playing') return s;

    s.t++;
    s.wave = Math.ceil(s.t / 1200);
    const frame = s.t - 1200 * (s.wave - 1);
    if (frame === 1) s.rain.length = 0;
    const cx = eye(s.t);
    steer(s, input);
    shoot(s, cx);
    storm(s, frame, cx);
    advanceRain(s);

    // 最后一帧亦须存活，先结算伤害和命中才可判定通关。
    if (s.hp === 0) s.mode = 'dead';
    else if (s.t === 3600) s.mode = s.hit >= 120 ? 'won' : 'short';
    return s;
  }

  const api = { create, step, eye };
  root.Tide = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
