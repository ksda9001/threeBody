# Three Body Lab

[English](README.en.md) · 简体中文

一个纯 JavaScript、零依赖的三体问题动画实验。Canvas 负责渲染，Velocity Verlet 负责积分，项目可以直接部署到 Cloudflare Pages。


## 第一次实验：比较两组初始条件

1. 按下文使用 Python 在仓库目录启动静态服务，访问 `http://127.0.0.1:8788/`，确认画布与指标面板出现。
2. 保持默认的 8 字轨道，点击暂停并观察三条轨迹；点击「重置」还原初始状态。
3. 暂停时在天体编辑区小幅修改其中一个天体的水平或垂直速度，保持引力和时间倍率不变，再继续模拟。与原预设重置后的轨迹对比。
4. 切换速度向量和质心显示辅助观察；拖动平移视角，滚轮缩放。

预期结果是轨迹随着输入条件改变。该现象只用于数值敏感性的直观探索，并不能证明严格意义上的混沌或长期稳定性。

**画布空白怎么办？** 确认 HTML 与 `src/app.js`、`src/styles.css` 一起完整保存，通过本地静态服务器打开并检查浏览器控制台。本实验不依赖远程资源或 npm 编译。极端参数导致天体移出视野时，可重置或换一个预设。

## 功能

- 四个初始轨道预设：8 字轨道、拉格朗日三角、混沌舞步、双星捕获
- 暂停、重置、随机系统
- 时间倍率、引力强度、轨迹长度调节
- 每个天体的质量和初始速度可编辑
- 鼠标拖动画布平移，滚轮缩放
- 速度向量、质心、能量和模拟时间显示

## 本地运行

这个项目是纯静态页面，可以直接打开 `index.html`。如果希望用本地服务预览：

```bash
npx wrangler pages dev .
```

或使用任意静态服务器：

```bash
python -m http.server 8788
```

## Cloudflare Pages 部署

连接 GitHub 仓库后，Cloudflare Pages 设置如下：

- Framework preset: `None`
- Build command: 留空
- Build output directory: `.`

仓库中已包含 `wrangler.toml`，也可以用 Wrangler 直接发布：

```bash
npx wrangler pages deploy .
```

## 源码与数值限制

- [index.html](index.html)：画布、预设和实验控制器。
- [src/app.js](src/app.js)：天体状态、引力计算、Velocity Verlet 积分、轨迹、视图及交互。
- [src/styles.css](src/styles.css)：界面布局。

参数使用实验性模拟单位。有限步长会引入数值误差，长时间或近距离相遇时尤其明显；预设名称不是轨道稳定性的形式证明。本项目适合可视化探索，而非工程级轨道计算。

## 许可

未发现独立 LICENSE；复用及分发前请确认授权。
