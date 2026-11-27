# bili-ai-guard

B站 AI 学习监督助手（Edge / Chrome Manifest V3 扩展）。在打开 B 站视频播放页时，通过 B 站公开接口获取视频元数据（标题、UP 主、分区、简介），调用用户自行配置的 OpenAI 兼容接口实时判定是否与学习相关，支持警告、严苛、宽松三种模式及 SPA 切页监听。

## 改动记录

### 2026-11-27（上架改造 v1.0.0）
- **最小权限收敛**：
  - `manifest.json` 移除非必需的 `tabs` 权限（`chrome.tabs.remove` 不需要 `tabs` 权限），避免安装时弹出「读取浏览历史」警告。
  - 必选 `host_permissions` 收敛为仅 `*://*.bilibili.com/*`；将 `http://*/*` 与 `https://*/*` 迁至 `optional_host_permissions`。
  - `popup.html` / `popup.js` 在点击「保存并授权 API 域名」时，按需通过 `chrome.permissions.request()` 仅为当前填写的单个 API 域名申请权限，并实时展示授权状态。
  - `background.js` 在发起模型请求前先用 `chrome.permissions.contains()` 校验权限，未授权时返回明确引导提示。
- **商店规范图标**：新增 `icons/icon16.png`、`icons/icon48.png`、`icons/icon128.png`（透明底 128×128，居中 96×96 主体 + 16px 透明留白，符合 Chrome Web Store 规范）及矢量源文件 `assets/icon.svg`。
- **上架配套文档**：新增中英双语 [PRIVACY.md](PRIVACY.md) 隐私政策与 [STORE_LISTING.md](STORE_LISTING.md) 商店简介/权限审核说明。
- **构建上架包**：生成干净的商店提交包 `dist/bili-ai-guard-v1.0.0.zip`（根目录直接包含 `manifest.json`，仅含运行必需文件）。

### 2026-11-27（初始版本）
- 初始化扩展 5 个核心文件：`manifest.json`、`background.js`、`content.js`、`popup.html`、`popup.js`。
- 将 B 站元数据请求移至 `background.js` 避免 MV3 跨域限制；在 `content.js` 增加 HTML 转义与防延迟自动播放穿透保护。

## 验证结果

- 已通过 `python3 -m json.tool` 校验 `manifest.json` 格式。
- 已通过 `node --check` 校验 `background.js`、`content.js`、`popup.js` 语法。
- 已通过 `sips` 校验 `icons/icon16.png`、`icon48.png`、`icon128.png` 均为带 Alpha 通道的规范 PNG。
- 已生成并检查 `dist/bili-ai-guard-v1.0.0.zip` 目录结构。

## 上架前待手动完成的事项

1. 在浏览器中重新加载本扩展并实测「保存并授权 API 域名」弹窗与 B 站视频拦截流程。
2. 截取 1～5 张 **1280×800 或 640×400** 的实机功能截图（绿色放行提示、警告拦截弹窗、设置面板）。
3. 将 `PRIVACY.md` 托管到公开链接（如 GitHub 仓库或 GitHub Pages），用于在商店后台填写隐私政策 URL。
4. 前往 Microsoft Edge Add-ons（Partner Center）或 Chrome Web Store Developer Dashboard 上传 `dist/bili-ai-guard-v1.0.0.zip`，并从 `STORE_LISTING.md` 复制简介与权限说明提交审核。
