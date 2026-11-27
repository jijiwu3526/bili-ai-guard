const DEFAULTS = {
  enabled: true,
  mode: "warning",
  endpoint: "http://127.0.0.1:8000/v1/chat/completions",
  apiKey: "",
  model: "qwen-27b",
  whitelistUPs: "3Blue1Brown,跟李沐学AI"
};

function getOriginPattern(endpoint) {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.protocol}//${url.hostname}/*`;
  } catch (_) {
    return null;
  }
}

async function refreshPermissionHint() {
  const permEl = document.getElementById("permStatus");
  const endpoint = document.getElementById("endpoint").value.trim();
  const originPattern = getOriginPattern(endpoint);
  if (!originPattern) {
    permEl.textContent = "请输入有效的 http(s):// API 地址";
    permEl.className = "hint warn";
    return;
  }
  const granted = await chrome.permissions.contains({ origins: [originPattern] });
  if (granted) {
    permEl.textContent = `已授权访问：${originPattern}`;
    permEl.className = "hint ok";
  } else {
    permEl.textContent = `保存时将按需请求访问：${originPattern}`;
    permEl.className = "hint warn";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const data = { ...DEFAULTS, ...(await chrome.storage.local.get(Object.keys(DEFAULTS))) };
  document.getElementById("enabled").checked = data.enabled;
  document.getElementById("mode").value = data.mode;
  document.getElementById("endpoint").value = data.endpoint;
  document.getElementById("apiKey").value = data.apiKey;
  document.getElementById("model").value = data.model;
  document.getElementById("whitelistUPs").value = data.whitelistUPs;
  await refreshPermissionHint();
});

document.getElementById("endpoint").addEventListener("input", () => {
  refreshPermissionHint();
});

document.getElementById("save").addEventListener("click", async () => {
  const status = document.getElementById("status");
  const endpoint = document.getElementById("endpoint").value.trim();
  const originPattern = getOriginPattern(endpoint);

  if (!originPattern) {
    status.textContent = "API Endpoint 格式无效，请检查后重试";
    status.className = "err";
    return;
  }

  await chrome.storage.local.set({
    enabled: document.getElementById("enabled").checked,
    mode: document.getElementById("mode").value,
    endpoint,
    apiKey: document.getElementById("apiKey").value.trim(),
    model: document.getElementById("model").value.trim(),
    whitelistUPs: document.getElementById("whitelistUPs").value.trim()
  });

  let granted = await chrome.permissions.contains({ origins: [originPattern] });
  if (!granted) {
    try {
      granted = await chrome.permissions.request({ origins: [originPattern] });
    } catch (_) {
      granted = false;
    }
  }

  await refreshPermissionHint();

  if (granted) {
    status.textContent = "已保存并授权，刷新或切换视频生效";
    status.className = "";
  } else {
    status.textContent = "配置已保存，但未授予该 API 域名访问权限";
    status.className = "err";
  }

  setTimeout(() => {
    status.textContent = "";
    status.className = "";
  }, 3000);
});
