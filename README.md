# 微缩场景制作 Skill

**给 AI 一张参考图，把喜欢的建筑做成可以旋转、缩放、切换日夜的三维微缩场景。**

A SUYEE WORK · 适用于具备文件与代码执行能力的 Agent

![中戏、执信、清华：三维微缩场景日夜效果拼图](docs/images/showcase.jpg)

这是一份分享给 AI 助手使用的制作技能。把建筑比例、主体替换、灯光、排版、交互和交付检查整理成可以复用的流程，附带可运行的 Three.js 模板。校园、街角小店、纪念建筑，都可以作为新的主体。

**你使用自己的 AI 工具和额度，无需为本 Skill 单独配置模型 API Key。** 首次构建需要 Node.js 20+、npm 和网络；生成的单文件 HTML 可以离线打开。

## 安装

在支持读取 GitHub、安装 Agent Skills 的 Codex、Claude Code 等工具里，直接发送：

```text
帮我安装这个 Skill：
https://github.com/wusuyee-beep/miniature-scene-skill/tree/main/skills/miniature-world
```

也可以下载 [最新 Skill ZIP](https://github.com/wusuyee-beep/miniature-scene-skill/releases/latest)，使用客户端的技能导入入口。请保留整个 `miniature-world` 文件夹，里面的模板、字体和参考文件也是技能的一部分。

| 使用工具 | 安装方式 |
|---|---|
| Codex | 让 Agent 根据上面的链接安装；或复制到项目 `.agents/skills/miniature-world/` |
| Claude Code | 让 Agent 安装；或复制到项目 `.claude/skills/miniature-world/`，用 `/miniature-world` 调用 |
| Claude Chat | 下载 Skill ZIP，在支持自定义技能的账户中通过技能上传入口导入；不要直接套用本机目录安装法 |
| WorkBuddy | 下载 Skill ZIP，使用当前版本提供的技能导入入口；界面名称以客户端为准 |
| 其他 Agent | 让它读取整个技能目录中的 `SKILL.md`，按需读取配套资料并执行 |

不同工具的能力和权限有差别。普通聊天框若不能写文件、执行构建或预览网页，就无法完成同样的自动交付。跨客户端安装尚未逐一实机验证；[详细说明与手动制作](docs/usage.md)。

## 怎么使用

安装完成后，附上参考图，对 Agent 说：

```text
使用微缩场景制作 Skill（miniature-world），按这些参考图制作这栋建筑。
保留建筑的比例、入口方向和主要细节，做成有厚度底座的三维微缩场景。
加入白天、黄昏、夜晚切换，以及旋转、缩放和复位。
配上适合这个主体的中英文标题、花体英文和柔雾颗粒背景。
先隐藏树木，不做四季。请实际运行检查，交付离线 HTML 和完整源码。
```

修改现有作品时，告诉它哪些部分已经满意、这次只改什么。比如「保留建筑与布局，只调整灯光和左侧排版」。Skill 会优先复用现有工程。

## 作品效果

拼图均为现有项目的实际浏览器截图裁切与排版，没有用生成图片代替模型渲染。展示的是经参考图建模和多轮调整后的效果，**不是安装后直接获得的三套模型预设，也不保证一次生成即可达到相同精度**。

| 中戏 · 雪落中戏 | 执信 · 执我所信 | 清华 · 雪落清华 |
|---|---|---|
| ![中戏夜景](docs/images/cad-night.jpg) | ![执信夜景](docs/images/zhixin-night.jpg) | ![清华夜景](docs/images/tsinghua-night.jpg) |
| 深蓝石材、校门与校园中轴 | 红砖绿瓦、门楼与建筑细节 | 二校门、柱式与雪景 |

中戏是这套方法的起点；执信和清华是在同一套通用模板上继续重建主体的案例。[查看中戏交互作品](https://wusuyee-beep.github.io/snowfall-at-cad/)。执信、清华在这里以截图展示；本仓库不分发三校的完整工程或原始参考照片。

## 这个 Skill 包含什么

- **制作流程**：参考比例与朝向 → 主体重建 → 灯光材质 → 排版交互 → 实际验收。
- **可运行模板**：校园入口和咖啡馆两个简化主体，便于替换为自己的建筑。
- **展示系统**：白天、黄昏、夜晚平滑切换，暖窗光、内部阴影与柔和底座接触阴影。
- **网页交互**：旋转、缩放、多机位、复位，桌面与手机布局。
- **视觉规范**：花体英文、同色系静态渐变、文字上层显示、柔雾颗粒背景。
- **离线交付**：单文件 HTML、可编辑源码与必要许可证。
- **可选底图**：14 张纸纹、柔雾与渐层底图，按建筑和时段选择；也可自行生成底色或换入本地图片。

本次分享版不包含四季与树木生成系统，树木默认隐藏。雪景等天气需要按具体请求另行实现；效果案例中已有的雪不代表通用模板已自带天气。

## 背景自由搭配

![十四款可选底图](docs/images/backgrounds.jpg)

纸纹、银杏压纹、浅青、暮雾、银白、蓝灰都可作为候选。Agent 会结合主体与时段调整明度、色温和文字对比，不将某张图固定绑定某所学校或某个时段。也可以完全不用底图，自行生成适合场景的底色。模板内置按时段选图、淡入淡出和离线内嵌；配置方法见 [背景适配指南](skills/miniature-world/references/backgrounds.md)。

## 目录

```text
skills/miniature-world/
  SKILL.md                技能入口
  agents/openai.yaml      Codex 展示信息
  references/             视觉规范、主体替换与验收
  scripts/scaffold.mjs    初始化工程
  assets/starter/         Three.js 模板和开源字体
docs/images/              中戏、执信、清华效果与首页拼图
docs/usage.md             安装补充与手动构建
scripts/package.py        生成可导入的 Skill ZIP
```

## 分享与许可

分享给朋友时，发送**本仓库链接**，让他们照上面的安装指令使用即可；只想看效果，可以发送首页拼图或中戏交互作品链接。无需发送你的 AI 账号或项目工作目录。

这是整理后的可独立运行分享版，不包含私人聊天、账号凭据、原始参考照片和个人工作记录。**公开技能包里的文件可以被查看和复制**；新增自己的资料前，请自行确认是否愿意分享。

通用技能、脚本和模板代码采用 [MIT](LICENSE)。开源字体、配套底图与依赖见 [第三方许可](THIRD_PARTY_NOTICES.md)。三校效果截图和配套底图不属于通用代码的 MIT 素材授权；底图用于本 Skill 的场景适配，原有权利归相应权利人。建筑题字、名称和标识不主张为作者原创，不表示与相关学校存在官方合作。

本仓库借鉴 [Khazix Skills](https://github.com/KKKKhazix/khazix-skills) 的「GitHub 分享技能 + Agent 安装 + 示例展示」方式；场景流程、模板与作品为本项目独立整理，不复制其写作 Skill。
