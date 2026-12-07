# 木铎与悬挂件动力

当主体有木铎、风铃或类似悬挂件且需要动态时使用；没有悬挂件就不自动添加。可复用 `assets/starter/src/muduo-motion.js`，这是在执信项目验证过的双轴阻尼摆模型，不依赖物理引擎。

## 建模与接入

1. 在实际固定吊点建立 Group 作为旋转枢轴，设置 `pivot.userData.pendulum = true`。吊链、吊环、钟身和木舌位于枢轴下方，同属该组；转动时连接连续，不能绕钟身中心自转。建筑上固定的支架留在父组。不要将动态组烘焙合并到静态建筑，也不能对它 freeze matrix。
2. 建完模型后调用一次 `createMuduoMotion(THREE, root, camera, renderer.domElement)`。只监听场景画布，让滑杆和按钮不触发摆动，不妨碍 OrbitControls。
3. 在已有渲染循环中调用 `motion.update(dt, elapsedSeconds, reducedMotion)`；dt 用秒并限制为不超过 .1。隐藏页面暂停，恢复后丢弃暂停时长。切换时段不重新创建模块或清空摆动状态。
4. 模型移除或页面组件卸载时调用 `motion.dispose()` 清理监听。模块不创建悬挂件、灯光或独立动画循环。

```js
import {createMuduoMotion} from './muduo-motion.js';
const motion = createMuduoMotion(THREE, root, camera, renderer.domElement);
// 现有 requestAnimationFrame 内，控制器更新之后：
motion.update(Math.min(dt, .1), elapsedSeconds, reducedMotion);
// 卸载时：motion.dispose();
```

## 受力和观感

- 重力将悬挂件拉回竖直方向：角加速度包含 `-gravity * sin(angle)`，阻尼与角速度方向相反。拖动结束不能立即停止，也不能一直匀速旋转。
- 轻风以低频、不同相位的小扭矩作用，保留每个悬挂件的轻微差异；静止时克制，不能整排同步大幅摆动。尊重减少动态设置，停止持续风动，保留用户直接操作的短暂反馈。
- 拖动画面时，悬挂件相对固定吊点向手势的反方向滞后，松手后惯性延续，再逐渐衰减。根据相机的屏幕右/上向量换算世界受力，再转入各吊点父组的局部坐标；不能只写死世界 X 方向，否则转到背面会反向错误。
- 保持角速度状态，用时间步长积分；长帧用小步细分以稳定模拟。限制最大摆角（参考约 ±.34 弧度）和角速度，极端拖动不穿屋檐、不甩飞。
- 参考参数：重力系数 15、阻尼 1.05、轻风 .14 与 .06 的低频叠加。按悬挂长度、建筑尺度及实际观感调整，不当作测量得到的物理常数。

## 验收

检查正面、背面和侧面：左右拖动均反向滞后，拖动后角度继续变化，松手数秒后幅度明显下降，轻风保持细微。固定吊点不漂移、吊链无断口、钟身不穿梁。调整雪滑杆不能触发摆动；时段切换保留相机与摆动状态。重复挂载/卸载没有多余事件监听或动画循环。
