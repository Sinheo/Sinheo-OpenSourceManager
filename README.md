<div align="center">

<img src="assets/icon.svg" width="128" height="128" alt="开源项目收纳管理器图标：黑白猫坐在收纳盒里">

# 开源项目收纳管理器

**贴 GitHub 链接，自动收成卡片。**

把在 B 站等地方看到的开源项目收进自己的收纳柜：自动解析名称、作者、用途、星标、许可证和最近的版本，以后想参考改造时翻出来就能用。

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)
![Platform](https://img.shields.io/badge/Platform-Windows-blue.svg)
![Built with Rust](https://img.shields.io/badge/Built%20with-Rust%20%2B%20Tauri-dea584.svg)

</div>

仓库：[https://github.com/Sinheo/Sinheo-OpenSourceManager](https://github.com/Sinheo/Sinheo-OpenSourceManager)

## 这是什么

看到不错的开源作品，下载部署完就忘了它在哪、干什么用的？这个小工具就是治这个的：

- 粘贴一个 GitHub 链接，自动填好项目名称、作者名字与账号、一句话用途、星标、许可证、语言和最近 10 个版本，收成一张卡片。
- 卡片可以分类、打标签、收藏、搜索，每行固定展示 3 张，整齐好翻。
- 点开卡片默认停在「版本下载」，选好版本直接下载到你指定的文件夹；下载可以取消，并实时显示速度和预计剩余时间。
- 「教程说明」里贴 B 站等视频教程链接，自动抓标题；「我的记录」里记分类、标签、用途、部署踩过的坑，以及以后想借鉴什么、想把它改成什么样。
- 卡片图标可以自己换（手动建卡或 GitHub 项目都行），也可以恢复默认。
- **复制引用声明**：收集这些项目是为以后做自己的项目时参考借鉴；真用到了别人的项目，点一下「复制引用声明」就生成一段现成的致谢文字（Markdown / 纯文本），项目名、作者、许可证和原链接都带上，粘到自己的说明里即可，不用再到处找出处。
- 界面支持中文 / English 切换（含菜单），选择会被记住。
- 不是 GitHub 的项目也能手动建卡。
- 一键检查收纳的项目有没有新版本；支持导出 / 导入 JSON 备份。

解析走 GitHub 官方 REST API，**不需要 AI，不需要账号**（填自己的 GitHub 令牌可以提高访问上限、解析私密项目，令牌只保存在本机 Windows 凭据管理器里）。

## 为什么这么小

底层用 Rust + Tauri 重写，界面借用 Windows 自带的 WebView2 组件显示（不是打开 Edge / Chrome 浏览器，也没有后端黑窗口，就是一个独立窗口）。不再打包一整套浏览器引擎，便携版 exe 约 **4.5 MB**，内存占用和启动速度也明显更好。数据全部保存在本机，不上传任何服务器。

## 截图

> 截图待补充：把界面截图放到 `docs/screenshots/` 后在这里引用即可（建议主界面、详情「版本下载」、详情「我的记录」各一张）。

## 下载与使用

1. 在 Releases 下载 `OpenSourceManager-<版本>-x64.exe`（便携版，免安装），双击即可运行。
   - 首次运行 Windows 可能弹 SmartScreen 蓝色提醒（软件未做数字签名），点「更多信息 → 仍要运行」。
   - Win10 / Win11 大多自带 WebView2 运行时；极少数没装的电脑需先安装微软免费的 WebView2 Runtime。用 NSIS 安装包版时会自动下载补装。
2. 把 GitHub 链接粘贴到顶部输入框，点「收纳」或按回车。
3. 点卡片打开详情：选版本下载、贴教程链接、改分类和记录，点底部固定显示的「保存记录」即可。

### 数据存在哪

- 项目数据：`%APPDATA%\com.opensourcemanager.app\data.json`
- GitHub 令牌（可选）：Windows 凭据管理器（系统加密），只存本机
- 换电脑时用「导出备份 / 导入备份」迁移即可，自定义卡片图标会随备份一起走。

### GitHub 访问上限

未登录访问 GitHub API 每小时上限 60 次；超限时会自动降级用公开页面解析（信息略少）。也可以在「设置」里填自己的 GitHub 令牌提高上限。作者未公开真实姓名时，卡片只显示账号名；没有 Release 的项目只能下载源码包。

## 从源码构建

需要 Rust 工具链（Windows 上构建 Windows 版）和 Python 3。

> 本仓库保持纯文本：二进制图标以 base64 形式存在 `scripts/icons.b64.part*`（`assets/icon.svg` / `src/icon.svg` 内嵌 PNG），克隆后先运行一次提取脚本生成图标文件（已 gitignore，不用提交）。

```powershell
python scripts/extract-icons.py
cargo install tauri-cli --version "^2"
cargo tauri build --bundles nsis
```

产物在 `src-tauri/target/release/`（便携 exe）和 `src-tauri/target/release/bundle/nsis/`（安装包）。

仓库附带 GitHub Actions 工作流（`.github/workflows/build-windows.yml`）：每次推送都会在云端打包便携 exe + NSIS 安装包并上传为构建产物；提交信息带 `[release]`（或推送 `v*` 标签）时还会自动创建 GitHub Release 并附上两个 exe。

## 作者

[Sinheo（楚星河）](https://github.com/Sinheo)

## 许可证

[MIT](LICENSE) © 2026 Sinheo
