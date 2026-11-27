# 商店上架提交资料 / Store Listing Copy

以下内容可直接复制到 **Microsoft Edge Add-ons (Partner Center)** 与 **Chrome Web Store Developer Dashboard**。

## 1. 基本信息

- **扩展名称（中文）**：B站 AI 学习监督助手
- **Extension Name (EN)**：Bilibili AI Study Guard
- **分类 / Category**：效率工具 / Productivity
- **简短描述（中文，≤132 字）**：
  打开 B 站视频时由你自定义的大模型实时判定是否与学习相关，支持警告、严苛、宽松三种模式与 UP 主白名单，助你保持专注。
- **Short Description (EN, ≤132 chars)**：
  Uses your own OpenAI-compatible LLM to check if a Bilibili video is study-related, with Warning, Strict, and Relaxed modes.

## 2. 详细介绍（中文）

平时正常逛 B 站不受打扰，只在点开具体视频播放页时触发 AI 学习裁判，直接复用 B 站网页版原生界面。

**核心功能：**
- **精准元数据判定**：调用 B 站公开接口获取视频标题、UP 主、分区与简介，交给你的 OpenAI 兼容大模型（支持本地 Ollama / vLLM / LM Studio 或任意云端兼容接口）实时判定。
- **三种监督模式**：
  - **警告模式**：判定为非学习视频时自动暂停并弹出全屏警告与 AI 理由，可选择关闭标签页或继续观看。
  - **严苛模式**：采用严格学术与专业技术标准，判定不通过时暂停并在 1 秒后自动关闭当前标签页。
  - **宽松模式**：放宽至泛科普、纪录片、工具评测与深度访谈，仅拦截纯游戏、娱乐八卦、鬼畜等分心内容。
- **SPA 切页实时监听**：在播放页点击右侧推荐视频时无需刷新即可自动重新判定。
- **UP 主白名单与本地缓存**：常看的学习区 UP 主直接秒放行，不消耗 API 额度。
- **隐私友好**：无任何开发者服务器，所有配置仅存于本地浏览器，API 域名按需授权。

## 3. 权限用途说明（粘贴到商店审核表单）

### 单一用途说明（Single Purpose）
- 中文：在用户浏览 B 站视频播放页时，通过用户自行配置的 OpenAI 兼容大语言模型实时判定视频是否与学习相关，并在非学习视频页面暂停播放、弹出提醒或关闭标签页。
- English: Evaluates whether a Bilibili video opened by the user is study-related using the user's own OpenAI-compatible LLM API, and pauses playback, displays a warning, or closes the tab when distracting content is detected.

### 逐项权限理由（Permission Justifications）
- **`storage`**：用于在浏览器本地保存用户的监督模式、开关状态、UP 主白名单以及用户自行填写的 API Endpoint、模型名与 API Key。
  *(Stores user settings, mode, whitelist, and custom LLM API configuration locally.)*
- **`host_permissions` (`*://*.bilibili.com/*`)**：用于在 `www.bilibili.com/video/*` 页面注入内容脚本（暂停视频、展示提示/遮罩），并在后台 Service Worker 中请求 `api.bilibili.com/x/web-interface/view` 获取当前视频的公开标题、UP 主、分区和简介。
  *(Injects the study-guard UI on Bilibili video pages and fetches public video metadata from Bilibili's public API.)*
- **`optional_host_permissions` (`http://*/*`, `https://*/*`)**：因为用户可能使用本地模型服务（如 `http://127.0.0.1:8000`）或任意第三方 OpenAI 兼容 API，无法在发版前穷举所有域名；插件仅在用户点击弹窗中的「保存并授权 API 域名」时，通过 `chrome.permissions.request()` 针对用户填写的单个域名按需申请权限。
  *(Requested on demand via `chrome.permissions.request()` only for the specific LLM API origin entered by the user on Save, supporting both local inference servers and custom cloud endpoints.)*

## 4. 审核员测试步骤（Notes for Certification / Reviewer）

1. Install the extension and click its toolbar icon.
2. Enter any OpenAI-compatible chat completions endpoint, API key (if required), and model name, select **Warning mode**, and click **保存并授权 API 域名 (Save & Authorize)** to grant host permission for that single API origin.
3. Open any Bilibili video page (`https://www.bilibili.com/video/BV...`).
4. Study-related videos show a green pass toast in the top-right corner; non-study videos automatically pause and show a full-screen warning overlay with the AI's reason.
