# 潮汐信标 · Tide Signal

一套中等难度的原生 JavaScript / Canvas 2D 弹幕射击开发题。你驾驶巡灯艇冲进三段风暴，要在一分钟内守住最后一条命，并让自动炮火击中风暴眼至少 120 次。靠近敌弹能为清屏蓄能，真正会受伤的是船身中央那颗白芯。

![参考成品的起航画面](evidence/ready.png)

## 三种打开方式

| 用途 | 从解压目录开始 |
|---|---|
| 交给受测开发者 | **只复制** [spec](spec/README.md) 和 [starter](starter/index.html) 两个完整目录到新的空目录。先读题，再双击 `starter/index.html` 检查输入。起始工程展示静态素材及按键，核心逻辑留给开发者实现。盲测时不要提供完整仓库、评测数据和答案。 |
| 试玩成品 | 双击 [reference/index.html](reference/index.html)，按 Enter。用方向键或 WASD 移动，按住 Shift 慢移。瞄准靠走位，炮火自动发射。五格蓄满按空格清屏。P 或 Enter 暂停与恢复，R 随时重新开始。 |
| 验收与复核 | 阅读 [Agent 试玩手册和评分表](tests/PLAYTEST.md)。先独立试玩，再打开 [tests/replay.html](tests/replay.html) 查看三条轨迹，拖动或输入帧号，逐帧核对。最后对照[测试记录及截图](evidence/RESULTS.md)。 |

浏览器请打开解压出的本地文件。GitHub 网页的代码预览不执行游戏。实测 Windows 11 x64（内核 10.0.26300）、Microsoft Edge 159.0.4402.78、Node.js v24.19.0。游戏与回放只需浏览器，自动评测另需 Node.js 24。不需要账号、联网、npm 安装、构建或本地服务器。图形均用代码绘制，使用系统字体，游戏无音频依赖。

## 开发题如何评分

原始需求、操控、弹道图和验收表见 [spec/README.md](spec/README.md)，尺寸、动作、字段与逐帧时序见 [spec/INTERFACE.md](spec/INTERFACE.md)。评测关注可观察行为。参考实现与候选工程遵循同一份接口。

在解压根目录打开 PowerShell，先运行正式测试。

```powershell
node tests/run.cjs
```

预期退出码为 0，控制台列出 19 个通过项。结果写入 [tests/report.json](tests/report.json)。每次重跑默认覆盖对应报告，需要存档可加 `--report other.json`。若失败，请读用例编号、首差帧、输入和字段，再核对预期值与实测值。数值误差与判定顺序见接口文档。

测试候选时，先检查来源及代码，在无敏感资料的隔离环境中执行。将完成的工程放入根目录下的 `candidate/`，其中包含实现同一接口的 `game.js`。执行以下命令会写出 `tests/candidate-report.json`。请勿把 Node 的 vm 运行环境当作安全沙箱。

```powershell
node tests/run.cjs ./candidate
```

**可选的反例检查**单独运行 `node tests/run.cjs --self-check`。测试故意多写 1 像素，正确表现为退出码 1 并报告第 1 帧 x 期望 215、实测 214。详见 [tests/self-check.json](tests/self-check.json)。它不计入正式测试的 19 项。

## 回放对照

| 轨迹 | 重点帧 | 终局 |
|---|---|---|
| 通关 | 2900 与 2901，脉冲消除 31 颗敌弹。3258 观察弹墙与扇射交错 | 3600 帧，剩 2 命，命中 320 |
| 生命耗尽 | 265 首次受伤，336 与 337 核对保护结束 | 553 帧，剩 0 命，命中 11 |
| 命中不足 | 3599 与 3600，时间到时仍差一发 | 3600 帧，剩 3 命，命中 119 |

[输入序列](tests/traces.js)的每段依次保存持续帧数、横向和纵向动作、是否慢移、段首是否清屏。回放与实际游戏共用同一逻辑和绘制代码，不写入结局。自动测试另用预先生成的[逐帧基准](tests/expected.json)比较候选输出。浏览器回放只展示参考成品，不能代替候选本身的视觉测试。

![交错弹幕的逐帧定位](evidence/cross.png)

最初的 15 秒[单波原型](tests/prototype/tide.html)保留在评测区，用 `node tests/prototype/verify.cjs` 独立复测。它使用 36 发门槛，与本题的 60 秒正式版分开。

[设计演进和实测记录](evidence/RESULTS.md) · [逐文件来源与清单](SOURCES.md) · [许可说明](LICENSE.md)
