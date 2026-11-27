let lastCheckedBvid = null;
let pauseGuardTimer = null;

function getBvidFromUrl(url) {
  const match = url.match(/\/video\/(BV[a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function pauseVideo() {
  const video = document.querySelector("video");
  if (video && !video.paused) video.pause();
}

function stopPauseGuard() {
  if (pauseGuardTimer) {
    clearInterval(pauseGuardTimer);
    pauseGuardTimer = null;
  }
}

function removeOverlay() {
  stopPauseGuard();
  document.getElementById("bili-ai-guard-overlay")?.remove();
}

function showToast(text, isError = false) {
  document.getElementById("bili-ai-guard-toast")?.remove();
  const toast = document.createElement("div");
  toast.id = "bili-ai-guard-toast";
  toast.textContent = text;
  Object.assign(toast.style, {
    position: "fixed",
    top: "72px",
    right: "24px",
    zIndex: "999999",
    padding: "10px 16px",
    borderRadius: "8px",
    fontSize: "13px",
    color: "#fff",
    background: isError ? "rgba(220, 38, 38, 0.9)" : "rgba(22, 163, 74, 0.9)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    transition: "opacity 0.3s"
  });
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showWarningOverlay({ title, reason, mode }) {
  removeOverlay();
  pauseVideo();
  // 防止页面延迟自动播放穿透遮罩
  pauseGuardTimer = setInterval(pauseVideo, 300);

  const isStrict = mode === "strict";
  const overlay = document.createElement("div");
  overlay.id = "bili-ai-guard-overlay";
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "9999999",
    background: "rgba(15, 23, 42, 0.88)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "system-ui, -apple-system, sans-serif"
  });

  overlay.innerHTML = `
    <div style="background:#1e293b; color:#f8fafc; padding:28px 32px; border-radius:14px; max-width:440px; width:90%; box-shadow:0 20px 40px rgba(0,0,0,0.4); text-align:center;">
      <div style="font-size:20px; font-weight:700; color:#f87171; margin-bottom:12px;">
        ${isStrict ? "🚫 严苛模式：非学习视频" : "⚠️ AI 专注力警告"}
      </div>
      <div style="font-size:14px; color:#cbd5e1; margin-bottom:10px; line-height:1.5;">
        <strong>视频：</strong>${escapeHtml(title)}
      </div>
      <div style="font-size:14px; color:#fbbf24; background:rgba(251,191,36,0.1); padding:10px; border-radius:8px; margin-bottom:22px;">
        AI 判定：${escapeHtml(reason)}
      </div>
      <div style="display:flex; gap:12px; justify-content:center;">
        <button id="ai-guard-close" style="flex:1; padding:10px 16px; border:none; border-radius:8px; background:#ef4444; color:#fff; font-weight:600; cursor:pointer;">
          ${isStrict ? "正在关闭页面..." : "立即关闭标签页"}
        </button>
        ${isStrict ? "" : `<button id="ai-guard-continue" style="flex:1; padding:10px 16px; border:1px solid #475569; border-radius:8px; background:transparent; color:#cbd5e1; cursor:pointer;">忽略并继续观看</button>`}
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  document.getElementById("ai-guard-close")?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "CLOSE_CURRENT_TAB" });
  });
  document.getElementById("ai-guard-continue")?.addEventListener("click", () => {
    removeOverlay();
    document.querySelector("video")?.play();
  });

  if (isStrict) {
    setTimeout(() => {
      chrome.runtime.sendMessage({ type: "CLOSE_CURRENT_TAB" });
    }, 1000);
  }
}

function checkCurrentVideo() {
  const bvid = getBvidFromUrl(location.href);
  if (!bvid || bvid === lastCheckedBvid) return;
  lastCheckedBvid = bvid;
  removeOverlay();

  chrome.runtime.sendMessage(
    {
      type: "CHECK_VIDEO",
      payload: { bvid }
    },
    (response) => {
      if (chrome.runtime.lastError) {
        console.warn("[Bili AI Guard] 消息通信失败:", chrome.runtime.lastError.message);
        return;
      }
      if (!response || response.skipped) return;
      if (response.allow) {
        showToast(response.error ? `⚠️ ${response.reason}` : `✅ AI 放行：${response.reason}`, Boolean(response.error));
      } else {
        showWarningOverlay({
          title: response.title || document.title,
          reason: response.reason,
          mode: response.mode
        });
      }
    }
  );
}

// 首次进入检查 + 定时监听 B 站 SPA 路由切换
checkCurrentVideo();
setInterval(checkCurrentVideo, 1000);
