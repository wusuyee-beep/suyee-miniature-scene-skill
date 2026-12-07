# 下雪参数与细滑杆

starter 已包含完整 `src/snow.js` 粒子模块、HTML 双滑杆、CSS 样式、配置读取、事件绑定和主渲染循环接入。天气默认关闭，用户要求下雪时将 `scene.config.json` 的 `decor.weather.enabled` 改为 `true` 并重新构建即可，不需另写雪模块。

## 配置和运行

```json
"weather": { "enabled": true, "amount": 0.4, "size": 1, "capacity": 4200 }
```

`amount` 为 0–1（滑杆显示 0–100%），`size` 为 .5–1.8 倍；`capacity` 是预分配上限（最多 8000）。运行中使用 `snow.setEnabled(boolean)`、`snow.setAmount(number)`、`snow.setSize(number)`，控件和数值会同步更新。关闭后再开保留本次会话参数。每帧已有主循环调用 `snow.update(dt, elapsedSeconds, reducedMotion)`，不要另建动画循环。卸载时 `snow.dispose()` 清除输入监听、粒子及 GPU 资源。

默认雪体积根据主体底座和包围盒高度计算。可在 weather 中提供 `volume:[宽,高,深]`、`center:[x,y,z]`、`floor:落点高度`，按新建筑调整；保持边缘渐隐、真实遮挡。模块无远程资源，程序绘制透明六角枝晶纹理，使用共享材质、drawRange 和尺寸 uniform 即时更新。减少动态偏好下保留静态雪花，页面隐藏时主循环暂停。

## 外观与布局

沿用页面字体、同色系文字与细分隔线；轨道约 2px、圆滑块约 8px，无粗胶囊底、大圆钮、亮色填充或硬面板。可操作区域至少 24px 高，视觉仍保持轻细。使用 starter 的 `.weather-controls`、`.weather-control` 样式，放入现有 `.controls`，共用柔雾衬底。手机和矮屏检查控件总高度，必要时压缩文案间距，不能挤出屏幕。

```html
<div class="weather-controls" role="group" aria-label="下雪设置">
  <label class="weather-control" for="snow-amount">
    <span>雪量 · Snowfall</span><output id="snow-amount-value" for="snow-amount">40%</output>
    <input id="snow-amount" type="range" min="0" max="100" step="1" value="40">
  </label>
  <label class="weather-control" for="snow-size">
    <span>大小 · Flake size</span><output id="snow-size-value" for="snow-size">1.0×</output>
    <input id="snow-size" type="range" min="0.5" max="1.8" step="0.05" value="1">
  </label>
</div>
```

范围和初始值可按场景调整，默认中小雪，不用铺满画面的暴雪。每个输入有标签、清晰焦点、当前值，保留方向键操作；值不要用高频 aria-live 播报。

## 更新合同

- 雪量只改变当前可见雪花数量/生成密度：推荐 0–100%，0 完全隐藏。预分配粒子池，通过 drawRange、实例 count 或存活数量更新，不能在每次 input 时重建场景、几何或材质。
- 大小是已有雪花基准尺寸的倍率（示例 .5–1.8×），保留单片随机差异与远近透视；不改变雪量、落速或相机。限制近镜头雪花尺寸，不能形成大白斑。
- 监听 `input` 即时更新，输出百分比与倍率。模板已经将输入绑定到 `snow.setAmount(value / 100)` 与 `snow.setSize(Number(value))`，修改控件结构时保持该绑定，不能只更新数字。
- 时段切换只改变灯光、背景及必要的雪花亮度，保留两项设置与相机；不重复创建雪模块。天气关闭时隐藏控件，重新开启保留本次会话设置。
- 雪花仍用有透明轮廓的纹理或几何，层级低于文字，世界空间遮挡正确；滑杆不能把模型变成积雪或自动引入四季系统。

交付前实际测试最小/最大值、归零、连续拖动和键盘、三时段切换与手机布局，确认数量与尺寸相互独立且内存/绘制开销不随拖动累积。
