# SocialInbox（简体中文说明）

**在看起来像工作邮箱的标签页里读 X 和 Threads。**

SocialInbox 是一个浏览器扩展，把你的社交信息流显示成网页邮箱收件箱的样子。所有处理都在浏览器本地完成，数据不离开你的设备。

英文原版说明见 [README.md](README.md)，隐私政策见 [PRIVACY.md](PRIVACY.md)。

## 功能

- **信息流变收件箱**：每个对话是一行——作者是发件人，第一行是主题，其余是预览。
- **对话变邮件串**：点开一行，帖子与回复以邮件形式呈现；引用帖显示为转发邮件，照片与视频显示为附件。
- **两种外观**：Gmail 风格布局，以及带文件夹栏、邮件列表与阅读窗格的 Outlook 风格布局。
- **老板键**：按 <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd> 在收件箱视图与真实站点之间切换。
- **标签页伪装**：收件箱显示期间，标签页标题与图标看起来像邮件客户端。
- **自有 Logo**：可在设置里上传自己的 Logo，替代「Mail」标记，也可设为标签页图标；Logo 只保存在本机。
- **无限滚动**：滚到底部会像原站一样加载更早的帖子。
- **隐私优先**：无服务器、无账号、无分析统计，详见[隐私政策](PRIVACY.md)。

## 支持的站点

| 站点 | Gmail 风格 | Outlook 风格 |
| --- | :---: | :---: |
| X（Twitter） | ✅ | ✅ |
| Threads | ✅ | ✅ |

新增站点与主题无需改动现有部分，见[贡献指南](CONTRIBUTING.md)。

## 安装

### Chrome、Edge、Brave（推荐）

从 Chrome 应用商店安装 SocialInbox，可自动更新；Edge 与 Brave 也可从 Chrome 应用商店安装。商店链接见英文 [README.md](README.md)。

### 从发布包安装（无需构建）

1. 从[最新发布](https://github.com/yatping/socialinbox/releases/latest)下载对应浏览器的 zip。
2. **Chrome、Edge、Brave**：解压后打开 `chrome://extensions`，开启**开发者模式**，点击**加载已解压的扩展程序**并选择解压后的文件夹。
3. **Firefox 128+**：打开 `about:debugging#/runtime/this-firefox`，点击**临时载入附加组件**并选择该 zip（或其中的 `manifest.json`）。

### 从源码构建

```sh
git clone https://github.com/yatping/socialinbox.git
cd socialinbox
npm install
npm run build   # 输出 dist/chrome 与 dist/firefox
```

然后按上文方式加载 `dist/chrome` 或 `dist/firefox`。

> 安全提示：运行任何外部代码前请先自行检查脚本与依赖；不要把密钥、令牌写进仓库。本扩展只读取浏览器已经加载的帖子数据，不向任何服务器发送数据。

## 使用

照常打开 x.com 或 threads.com，页面会以收件箱形式呈现。

- 点击一行打开对话，点返回箭头回到列表。
- 按 <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>M</kbd>（macOS 为 <kbd>⌥</kbd>+<kbd>⇧</kbd>+<kbd>M</kbd>）显示真实站点，再按一次回到收件箱。
- **回复**、**转发**与「在新窗口打开」会切换到真实站点，在那里完成操作。
- 点击工具栏图标，可为每个站点选择主题或关闭 SocialInbox。
- 在 Logo 旁选择**上传…**（或打开扩展选项页）使用自己的 Logo。

## 工作原理

真实站点在全屏 Shadow DOM 覆盖层之下继续运行。一个小脚本读取站点已经下载的信息流数据，转成统一的帖子格式，再由主题绘制成邮件样子。打开对话或加载更早帖子会驱动真实站点，因此它抓取的正是平时会抓取的内容。

各部分相互独立：**sources** 懂站点，**themes** 懂外观，任意 source 可配任意 theme。细节见 [docs/architecture.md](docs/architecture.md)。

## 常见问题

**我的数据会被发送到哪里吗？**
不会。扩展自身不发起任何网络请求，只读取站点已经发给浏览器的内容，见 [PRIVACY.md](PRIVACY.md)。

**能在收件箱里发帖、点赞或回复吗？**
还不能。回复与转发会带你去真实站点；原生操作在[路线图](docs/plan.md)上。

**收件箱卡在「Loading…」。**
多半是站点改了内部数据格式。请提交 Site changed 类型的 issue；期间可按老板键继续使用真实站点。

**支持手机吗？**
不支持，面向桌面版 Chrome、Edge、Brave 与 Firefox。

## 参与贡献

欢迎贡献，尤其是修复站点变更、新增站点与新主题。从 [CONTRIBUTING.md](CONTRIBUTING.md) 开始，另见：

- [新增 source](docs/adding-a-source.md)（新站点）
- [新增 theme](docs/adding-a-theme.md)（新外观）
- [开发指南](docs/development.md)（构建、调试、预览主题）

请遵循[行为准则](CODE_OF_CONDUCT.md)，安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。

## 许可证

[MIT](LICENSE) © Patrick Ng

SocialInbox 是独立项目，与 Google、Microsoft、Meta 或 X Corp 无关联，未获其背书或赞助。Gmail 与 Outlook 是各自所有者的商标，此处仅用于描述主题风格。
