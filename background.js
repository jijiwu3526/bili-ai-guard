const DEFAULT_CONFIG = {
  enabled: true,
  mode: "warning", // warning | strict | relaxed
  endpoint: "http://127.0.0.1:8000/v1/chat/completions",
  apiKey: "",
  model: "qwen-27b",
  whitelistUPs: "3Blue1Brown,跟李沐学AI"
};

const resultCache = new Map(); // key: `${bvid}_${mode}`

function getOriginPattern(endpoint) {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.protocol}//${url.hostname}/*`;
  } catch (_) {
    return null;
  }
}

function buildSystemPrompt(mode) {
  if (mode === "relaxed") {
    return `你是一个宽松的学习监督员。请判断给定 B 站视频是否具有一定知识价值。
【放行】学科学习、编程、AI、科研、科普、纪录片、效率工具、深度访谈、书评、软技能。
【拦截】纯游戏实况/攻略、娱乐八卦、鬼畜、舞蹈颜值、吃播探店、纯情绪宣泄、无营养短视频。
严格输出 JSON，不要包含 Markdown 标记：{"allow": true或false, "reason": "不超过20字的简短理由"}`;
  }
  return `你是一个严格的学习专注力监督员。请判断给定 B 站视频是否与【硬核学习、科研、专业技术、英语/学术写作】强相关。
【放行】计算机、AI、数学、物理、嵌入式、论文精读、代码教程、英语学习、高质量专业课。
【拦截】游戏、动漫、影视解说、娱乐八卦、鬼畜、生活Vlog、数码开箱种草、情感/自律鸡汤。
严格输出 JSON，不要包含 Markdown 标记：{"allow": true或false, "reason": "不超过20字的简短理由"}`;
}

function parseAIResponse(rawText) {
  // 剥离推理模型可能输出的 <think>...</think>
  const cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const parsed = JSON.parse(match[0]);
      if (typeof parsed.allow === "boolean") {
        return { allow: parsed.allow, reason: parsed.reason || "AI 判定完成" };
      }
    } catch (_) {}
  }
  // 兜底：文本包含 false 则拦截
  const isBlocked = /"allow"\s*:\s*false/i.test(cleaned);
  return { allow: !isBlocked, reason: isBlocked ? "判定与学习无关" : "解析异常，默认放行" };
}

async function fetchVideoMetadata(bvid) {
  const res = await fetch(`https://api.bilibili.com/x/web-interface/view?bvid=${encodeURIComponent(bvid)}`);
  if (!res.ok) throw new Error(`B站接口 HTTP ${res.status}`);
  const json = await res.json();
  if (json.code !== 0 || !json.data) {
    throw new Error(`B站接口异常(code=${json.code})`);
  }
  const { title, owner, tname, desc } = json.data;
  return {
    bvid,
    title: title || "",
    up: owner?.name || "",
    tname: tname || "",
    desc: desc || ""
  };
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "CLOSE_CURRENT_TAB" && sender.tab?.id) {
    chrome.tabs.remove(sender.tab.id);
    return;
  }

  if (msg.type === "CHECK_VIDEO") {
    (async () => {
      const config = { ...DEFAULT_CONFIG, ...(await chrome.storage.local.get(Object.keys(DEFAULT_CONFIG))) };
      if (!config.enabled) {
        sendResponse({ skipped: true });
        return;
      }

      let meta = msg.payload || {};
      const bvid = meta.bvid;
      if (!bvid) {
        sendResponse({ skipped: true });
        return;
      }

      // 在 Service Worker 中请求 B 站公开接口，避免 MV3 content script 的跨域限制
      if (!meta.title) {
        try {
          meta = await fetchVideoMetadata(bvid);
        } catch (err) {
          sendResponse({ allow: true, reason: `获取视频信息失败(${err.message})，默认放行`, mode: config.mode, error: true });
          return;
        }
      }

      const { title, up, tname, desc } = meta;

      // 1. 白名单检查
      const whitelist = config.whitelistUPs.split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
      if (whitelist.includes(up)) {
        sendResponse({ allow: true, reason: "UP主在白名单中", title, mode: config.mode });
        return;
      }

      // 2. 缓存检查
      const cacheKey = `${bvid}_${config.mode}`;
      if (resultCache.has(cacheKey)) {
        sendResponse({ ...resultCache.get(cacheKey), title, mode: config.mode, cached: true });
        return;
      }

      // 3. 按需主机权限校验（避免全站默认权限）
      const originPattern = getOriginPattern(config.endpoint);
      if (!originPattern) {
        sendResponse({ allow: true, reason: "API Endpoint 格式无效，请在设置中检查", title, mode: config.mode, error: true });
        return;
      }
      const hasPermission = await chrome.permissions.contains({ origins: [originPattern] });
      if (!hasPermission) {
        sendResponse({
          allow: true,
          reason: "未授权该 API 域名，请点插件图标点击「保存配置」授权",
          title,
          mode: config.mode,
          error: true
        });
        return;
      }

      // 4. 调用 OpenAI 兼容 API
      try {
        const headers = { "Content-Type": "application/json" };
        if (config.apiKey) headers["Authorization"] = `Bearer ${config.apiKey}`;

        const resp = await fetch(config.endpoint, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: config.model,
            temperature: 0.0,
            messages: [
              { role: "system", content: buildSystemPrompt(config.mode) },
              {
                role: "user",
                content: JSON.stringify({
                  title,
                  up,
                  category: tname,
                  desc: (desc || "").slice(0, 150)
                })
              }
            ]
          })
        });

        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const content = data.choices?.[0]?.message?.content || "";
        const result = parseAIResponse(content);

        resultCache.set(cacheKey, result);
        sendResponse({ ...result, title, mode: config.mode });
      } catch (err) {
        sendResponse({ allow: true, reason: `API 请求失败(${err.message})，默认放行`, title, mode: config.mode, error: true });
      }
    })();
    return true; // 保持异步消息通道
  }
});
