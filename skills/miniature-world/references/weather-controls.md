# 下雪参数与细滑杆

仅当用户要求下雪时实现独立雪模块，并显示“雪量 / Snowfall”和“大小 / Flake size”两条原生 range 滑杆。天气默认关闭；starter 只提供可复用控件样式，不包含已实现的雪模块。不要把样式当成雪功能已经完成。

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
- 监听 `input` 即时更新，输出百分比与倍率。接口可用 `snow.setAmount(value / 100)` 与 `snow.setSize(Number(value))`，必须接到实际粒子系统，不能只更新数字。
- 时段切换只改变灯光、背景及必要的雪花亮度，保留两项设置与相机；不重复创建雪模块。天气关闭时隐藏控件，重新开启保留本次会话设置。
- 雪花仍用有透明轮廓的纹理或几何，层级低于文字，世界空间遮挡正确；滑杆不能把模型变成积雪或自动引入四季系统。

交付前实际测试最小/最大值、归零、连续拖动和键盘、三时段切换与手机布局，确认数量与尺寸相互独立且内存/绘制开销不随拖动累积。
