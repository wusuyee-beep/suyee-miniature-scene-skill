# 接上天工集：生成、授权、分享

网站：https://suyee-tiangong.elementa347.chatgpt.site

## 目标体验

用户提供参考图 → Agent 制作和检查作品 → Agent 整理标题、公开署名、地点、简介并截图 → 用户已明确授权分享时上传 → 返回可互动的作品链接。朋友用手机打开即可旋转、缩放、切换日夜，并浏览其他作品。

分享链接立即可访问，作品馆收录仍需管理员审核。展示授权与文件下载授权分开，默认不开放下载。

## 授权边界

仅在用户明确要求分享、并同意作品及素材具有必要使用权时上传。用户明确给过本作品的授权后，不重复询问；把上传动作完成后返回链接。没有授权时只生成本地 HTML，保留「授权并分享」按钮，不能静默外传文件。不能把安装 Skill 等同于授权公开所有未来作品。

不要把私人邮箱、对话、绝对磁盘路径、API Key、管理链接写进场景或公开元数据。没有公开署名时使用「匿名创作者」或沿用用户明确给出的署名，不能默认将别人的作品署名为 SUYEE。

## 有文件与联网执行能力的 Agent

1. 实际检查成品并截取场景封面。封面 JPG/PNG/WebP，最大 4 MB；HTML 最大 20 MB，依赖内嵌。只上传指定的这两个文件。
2. 生成 `share.json`，四个必需字段是 `title`、`author`、`location`、`description`，可选 `category` 为校园、街角、地标或其他。信息从创作上下文与配置里整理，不让用户再填一遍表单。
3. 在用户已授权分享时执行：

```sh
node <技能目录>/scripts/share.mjs --scene dist/index.html --cover cover.jpg --meta share.json --consent
```

4. 只把返回的 `url` 用于公开分享。`privateManagementUrl` 私下交给作者保存，用于撤回；绝不能写进首页、海报或 GitHub。上传失败准确说明，不编造已发布链接。

## 普通聊天工具或没有执行能力的环境

不能声称豆包等普通聊天框安装技能后就必然具备本机文件、HTTP 上传或浏览器执行权限。平台是否支持这些能力，以实际工具为准，不要求用户申请模型 API Key。

模板已在 HTML 内嵌 `assets/suyee-share.js` 和 `assets/suyee-embed.js`：用户在浏览器打开成品后，点击「授权并分享」，页面自动截取封面、提交场景并返回公开链接，不出现手填表单。

若自行编写 HTML，应内嵌这两份脚本，在它们前面声明 `window.SUYEE_SHARE_CONFIG`，填写公开标题、作者、地点、简介和 endpoint。Three.js 场景暴露 `window.miniatureReview={scene,camera,controls,renderer,config}` 或相同形状的 `window.suyeeScene`，并保留 `button[data-time=day|dusk|night]` 和 `#reset` 供网页轻量控制。WebGL 封面必须在刚渲染后截取，避免黑图。

`userAuthorized`、`autoShare` 默认 false；仅在用户已经明确授权当前作品时才能设置为 true。嵌在第三方聊天产品内的预览可能限制联网或脚本；必要时下载 HTML，在手机/电脑浏览器打开后分享。不把这类平台限制描述成 Skill 已经自动解决。

## 微信与移动端

公开作品页提供系统分享、复制链接与二维码海报。朋友圈由用户在微信完成最后发布；普通网页无法保证直接代发或任意微信环境都能调起分享。生成海报不公开私密管理链接。

当前站点是测试托管。国内移动网络和微信内可达性需实际验证，不承诺免代理稳定；以后迁移时改 `sharing.endpoint` 或 CLI `--endpoint` 即可。
