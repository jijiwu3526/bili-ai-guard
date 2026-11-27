# 隐私政策 / Privacy Policy — B站 AI 学习监督助手 (bili-ai-guard)

最后更新 / Last Updated: 2026-11-27

## 中文说明

**B站 AI 学习监督助手** 尊重并保护用户隐私，遵循数据最小化原则：

1. **不收集任何个人身份信息**：本扩展不包含任何开发者自建服务器、埋点统计、广告 SDK 或用户追踪代码，开发者无法获取您的任何浏览记录、B 站账号信息、Cookie 或 API Key。
2. **本地存储内容**：您的插件设置（启用开关、监督模式、API Endpoint、API Key、模型名称、UP 主白名单）仅保存在浏览器本地的 `chrome.storage.local` 中，不会上传至开发者或任何未授权第三方。
3. **数据发送范围**：当您主动打开 `https://www.bilibili.com/video/*` 视频播放页且启用了监督功能时，扩展仅会获取该视频的公开元数据（标题、UP 主名称、分区名称、前 150 字简介），并仅发送至**您自己在设置面板中填写并明确授权的 OpenAI 兼容 API 地址**，用于判断该视频是否与学习相关。
4. **权限说明**：
   - `storage`：在本地保存您的扩展配置。
   - `*://*.bilibili.com/*`：在 B 站视频播放页注入提示/遮罩，并调用 B 站公开接口读取当前视频的公开元数据。
   - 可选主机权限（`optional_host_permissions`）：仅在您点击「保存并授权 API 域名」时，针对您填写的单个 API 域名按需申请访问权限，不会默认访问其他网站。
5. **联系方式**：如对隐私政策有疑问，可通过扩展商店页面或项目开源仓库提交 Issue 联系开发者。

---

## English Version

**Bilibili AI Study Guard (`bili-ai-guard`)** respects your privacy and collects **zero** user data:

1. **No Personal Data Collection**: This extension has no developer-operated backend, analytics, telemetry, or tracking. The developer never collects or sees your browsing history, Bilibili account info, cookies, or API keys.
2. **Local-Only Storage**: Your settings (enabled toggle, supervision mode, API endpoint, API key, model name, and creator whitelist) are stored exclusively on your device via `chrome.storage.local`.
3. **Minimal Data Transmission**: When you open a Bilibili video page (`https://www.bilibili.com/video/*`) with supervision enabled, the extension fetches only public video metadata (title, creator name, category, and the first 150 characters of the description) and sends it solely to the **OpenAI-compatible API endpoint that you explicitly configure and authorize** in the extension popup.
4. **Permissions Used**:
   - `storage`: Stores your local preferences.
   - `*://*.bilibili.com/*`: Runs on Bilibili video pages to pause/display warnings and reads public video metadata from Bilibili's public API.
   - `optional_host_permissions`: Requests host access on demand solely for the specific API origin you enter when clicking Save.
5. **Contact**: If you have any privacy questions, please reach out via the extension store listing or the project repository.
