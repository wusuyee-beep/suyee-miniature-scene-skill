# 安装与制作说明

## 安装完整技能目录

GitHub 安装地址指向 `skills/suyee-miniature-world`，显示名称是「suyee的微缩场景skill」。安装包第一层为 `suyee-miniature-world/`，包含 `SKILL.md`、`references/`、`scripts/`、`assets/`、`agents/` 和许可证。只粘贴入口文字无法代替配套模板。

Codex 和 Claude Code 可让 Agent 读取仓库链接并安装。若手动操作，分别使用项目 `.agents/skills/suyee-miniature-world/` 和 `.claude/skills/suyee-miniature-world/`；安装后重新加载会话。Claude Chat 或 WorkBuddy 使用技能 ZIP 导入入口，不假设它们能访问本机 CLI 的技能目录。功能入口和账号可用性以当前产品为准。

平台资料：[Agent Skills](https://agentskills.io/)、[Claude Code](https://code.claude.com/docs/en/skills)、[Claude 自定义技能](https://support.claude.com/en/articles/12512180-use-skills-in-claude)、[WorkBuddy 技能](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Skills-Market)。

## 从零制作

提供主体的正面和侧面参考图（有背面更好）、需要保留的建筑关系、标题和想要的氛围。尺寸不明确时按照片估算，复杂建筑需要多轮核对。

Agent 会先建立主体约束，再复制模板，重写 `src/subject.js` 的模型，调整 `scene.config.json` 的文案和镜头，最后构建并运行检查。换成另一栋建筑需要重建几何，不是只修改标题。

没有浏览器工具时，应交付代码并明确未做视觉验收；不能用自动构建成功代替实际效果检查。发布到外部账户不属于安装技能本身，执行时须有用户授权。

## 手动运行模板

在仓库目录中执行，输出路径必须为空：

```sh
node skills/suyee-miniature-world/scripts/scaffold.mjs ../my-miniature campus
cd ../my-miniature
npm install
npm run build
```

打开 `dist/index.html`。首次安装依赖需要网络，构建结果不再需要联网。把 `campus` 改为 `cafe` 可创建咖啡馆骨架。

| 需要调整 | 文件 |
|---|---|
| 建筑轮廓、入口、门窗、配楼 | `src/subject.js` |
| 标题、配色、比例、机位 | `scene.config.json` |
| 时段灯光、旋转缩放 | `src/main.js` |
| 字体、页面排版、背景 | `src/style.css` |

## 直接开启下雪

模板已接好 `src/snow.js` 与两个细滑杆。把 `scene.config.json` 的 `decor.weather` 改为：

```json
{"enabled": true, "amount": 0.4, "size": 1, "capacity": 4200}
```

重新运行 `npm run build`，打开 `dist/index.html` 即可看到下雪、雪量和大小控件。雪量归零可关闭雪花，日夜切换保留设置；默认模板关闭天气。模块 API、体积适配和卸载方式见 [天气控件](../skills/suyee-miniature-world/references/weather-controls.md)。

可选浏览器复核脚本为 `scripts/verify-snow.mjs`，使用与 `scripts/verify.mjs` 相同的 `_checks/campus`、`_checks/cafe` 构建目录及 Playwright 环境变量。运行前将校园测试配置天气关闭、咖啡馆测试配置天气开启，capacity 均为 4200，重新构建两个目录；脚本会同时检查默认关闭及配置开启两种入口。

## 版本与边界

v0.1.0 分享版：两个简化可替换主体、三时段灯光、页面交互、离线打包。不包含四季、树木生成器或三校完整模型。截图反映具体作品，不代表对任意输入的质量承诺。

本地验证涵盖模板构建、浏览器运行和三校截图采集；尚未在每一个兼容客户端实机安装。用户需要已有的 Agent 使用权限与额度，本 Skill 不附带模型服务、不代付额度、不要求额外的模型 API Key。
