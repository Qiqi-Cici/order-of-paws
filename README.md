# Order of Paws

**猫爪玩具厂**是一款六关递进的动物玩具排产解谜游戏。

玩家调整订单顺序，让两台机器并行完成组装和打包，在交期、缺料、换模、检修与打包支援之间做出取舍。急单不一定先做，先看懂整条生产线。

## 玩法

- 拖动订单卡或使用上下箭头调整生产顺序。
- 组装机与打包机共享队列，但可以同时处理不同订单。
- 暂停并拖动生产时钟，查看任意时刻的机器、排队与发货状态。
- 通关后对照两种排法，追溯订单等待原因和迟到时刻。
- 每关包含可逐分钟调整条件的厂长加试。
- 番外「改签来电」提供“保住急单”和“让总迟到最少”两种选择。

## 内容

- 6 个主关卡、6 道加试与两种番外结局。
- 双线回放、工序明细、暂停拖动和速度调节。
- 18 颗星、6 枚猫爪章、回信与下班报告。
- 支持鼠标、键盘和触摸操作。

## 运行

在线试玩：https://qiqi-cici.github.io/order-of-paws/

离线游玩可直接打开 `dist/index.html`。重建与测试：

```powershell
node build.cjs
node tests/maintenance.cjs
node tests/check.cjs
node tests/coach.cjs
node tests/theme.cjs
node tests/features.cjs
```

本地预览：

```powershell
node preview.cjs 18380
```

## 结构

- `src/`：排产规则、关卡、交互、图形与样式
- `tests/`：排法、加试、回放和番外回归
- `dist/index.html`：可直接运行的单文件成品
- `build.cjs`：零依赖构建脚本

## 技术

原生 HTML、CSS 与 JavaScript，无第三方运行时依赖。游戏逻辑全部在浏览器本地执行，进度保存在 `localStorage`。
