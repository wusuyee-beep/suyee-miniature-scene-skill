# 主体替换合同

展示外壳调用 `buildSubject(THREE, config)`，返回：

```js
{
  root,       // THREE.Group：主体、配楼、道路、底座，全在此组
  litWindows // 材质数组：由外壳在三时段切换 emissiveIntensity
}
```

约定 Y 向上，地面 y=0，模型中心接近原点。尺寸以微缩世界单位计，先确定底座宽深，再摆建筑。模板的校园和咖啡馆仅是两种参考实现；不代表能用 JSON 自动变成任意真实建筑。

简单替换：更改 `scene.config.json` 的 `subject.preset`、`subject.palette`、`subject.base`、`subject.scale`、文案和相机。例子在 `subjects/campus.json` 与 `subjects/cafe.json`。

完整换楼：改 `src/subject.js` 的 buildSubject，实现新立面、入口、屋顶和附属物；保留返回合同。对于复杂雕塑或不规则建筑，可导入用户已有的合法 GLB，并独立处理包围尺寸、朝向、资源内嵌和灯材质，不能把不存在的模型 URL 写进成品。

保持稳定的改动边界：

- 文案与整体配色：`scene.config.json`。
- 建筑比例、细节、配景：`src/subject.js`。
- 相机、日昏夜灯光：`src/main.js`。
- 字体、背景、响应式：`src/style.css`。
- 树：`config.decor.trees.visible=false`。模板有独立隐藏组，但无树生成器；启用前须实现并验收树形，不把 visible 改为 true 就宣称完成。
- 四季与季节天气不在本版合同内。

标题、文案必须经 `textContent` 写入；不要把用户文案作为 HTML 拼接。自定义主体配置是本地 JSON，不执行其中的代码。

材质、字体、模型若来自第三方，记录来源和许可证；不能把本地系统商业字体、私人参考照片、平台缓存或收费源码悄悄打包。模板自带 Great Vibes 开源字体及 OFL；不依赖原项目的云素材和本机绝对路径。
