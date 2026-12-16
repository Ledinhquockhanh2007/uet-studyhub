/* ==========================================================================
   UET StudyHub — Shared State, Theme, Tabs, Reveals & Scrollspy (file:// Safe)
   ========================================================================== */
(function (global) {
  "use strict";

  var STORAGE_KEY = "uet_study_hub_v1";
  var LIVE_BASE_URL = "https://ledinhquockhanh2007.github.io/uet-studyhub/";

  var defaultState = {
    theme: "light",
    done: {},
    traps: {}
  };

  function safeRead() {
    try {
      var raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      var parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === "dark" ? "dark" : "light",
        done: parsed.done && typeof parsed.done === "object" ? parsed.done : {},
        traps: parsed.traps && typeof parsed.traps === "object" ? parsed.traps : {}
      };
    } catch (err) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function safeWrite(state) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (err) {
      /* Ignore storage quota or private mode errors cleanly on file:// */
    }
  }

  function encodeStateCode(state) {
    var payload = {
      t: state.theme === "dark" ? 1 : 0,
      d: Object.keys(state.done || {}).filter(function (k) { return state.done[k]; }),
      r: state.traps || {}
    };
    var json = JSON.stringify(payload);
    var bytes = new TextEncoder ? new TextEncoder().encode(json) : unescape(encodeURIComponent(json));
    var bin = "";
    for (var i = 0; i < bytes.length; i++) {
      bin += typeof bytes[i] === "number" ? String.fromCharCode(bytes[i]) : bytes[i];
    }
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function decodeStateCode(rawInput) {
    var str = String(rawInput || "").trim();
    if (!str) throw new Error("Empty sync code");
    var qIdx = str.indexOf("sync=");
    if (qIdx !== -1) {
      str = str.slice(qIdx + 5).split("&")[0].split("#")[0].trim();
    }
    var b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) b64 += "=";
    var bin = atob(b64);
    var json;
    if (typeof TextDecoder !== "undefined") {
      var u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      json = new TextDecoder().decode(u8);
    } else {
      json = decodeURIComponent(escape(bin));
    }
    var parsed = JSON.parse(json);
    var doneObj = {};
    if (Array.isArray(parsed.d)) {
      for (var j = 0; j < parsed.d.length; j++) {
        doneObj[String(parsed.d[j])] = true;
      }
    } else if (parsed.done && typeof parsed.done === "object") {
      doneObj = parsed.done;
    }
    return {
      theme: parsed.t === 1 || parsed.theme === "dark" ? "dark" : "light",
      done: doneObj,
      traps: parsed.r || parsed.traps || {}
    };
  }

  var StudyStore = {
    getState: function () {
      return safeRead();
    },
    getTheme: function () {
      return safeRead().theme;
    },
    setTheme: function (theme) {
      var s = safeRead();
      s.theme = theme === "dark" ? "dark" : "light";
      safeWrite(s);
      document.documentElement.setAttribute("data-theme", s.theme);
      return s.theme;
    },
    isDone: function (id) {
      var s = safeRead();
      return Boolean(s.done[id]);
    },
    setDone: function (id, value) {
      var s = safeRead();
      if (value) s.done[id] = true;
      else delete s.done[id];
      safeWrite(s);
      return Boolean(s.done[id]);
    },
    toggleDone: function (id) {
      return this.setDone(id, !this.isDone(id));
    },
    countByPrefix: function (prefix) {
      var s = safeRead();
      var count = 0;
      var keys = Object.keys(s.done);
      for (var i = 0; i < keys.length; i++) {
        if (keys[i].indexOf(prefix) === 0 && s.done[keys[i]]) count++;
      }
      return count;
    },
    setTrapStatus: function (trapId, status) {
      var s = safeRead();
      if (status) s.traps[trapId] = status;
      else delete s.traps[trapId];
      safeWrite(s);
      return s.traps;
    },
    getTrapStatus: function (trapId) {
      var s = safeRead();
      return s.traps[trapId] || "new";
    }
  };

  function applyThemeUI() {
    var theme = StudyStore.getTheme();
    document.documentElement.setAttribute("data-theme", theme);
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].textContent = theme === "dark" ? "☀️" : "🌙";
      btns[i].title = theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối";
    }
  }

  function refreshProgressUI() {
    var doneBoxes = document.querySelectorAll("[data-done-id]");
    for (var i = 0; i < doneBoxes.length; i++) {
      var el = doneBoxes[i];
      var id = el.getAttribute("data-done-id");
      var isDone = StudyStore.isDone(id);
      if (el.tagName === "INPUT" && el.type === "checkbox") {
        el.checked = isDone;
      } else if (el.classList.contains("unit-done-toggle")) {
        el.classList.toggle("is-done", isDone);
        el.innerHTML = isDone ? "✓ Đã nắm vững" : "○ Đánh dấu đã xong";
      }
    }

    var meters = document.querySelectorAll("[data-progress-prefix]");
    for (var m = 0; m < meters.length; m++) {
      var meter = meters[m];
      var prefix = meter.getAttribute("data-progress-prefix");
      var total = parseInt(meter.getAttribute("data-progress-total") || "1", 10);
      var count = StudyStore.countByPrefix(prefix);
      var pct = total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;
      var textTarget = meter.querySelector("[data-progress-text]");
      var barTarget = meter.querySelector("[data-progress-fill]");
      if (textTarget) textTarget.textContent = count + "/" + total + " (" + pct + "%)";
      if (barTarget) barTarget.style.width = pct + "%";
    }
  }

  function initInteractions() {
    document.addEventListener("click", function (e) {
      var themeBtn = e.target.closest("[data-theme-toggle]");
      if (themeBtn) {
        var next = StudyStore.getTheme() === "dark" ? "light" : "dark";
        StudyStore.setTheme(next);
        applyThemeUI();
        return;
      }

      var unitBtn = e.target.closest(".unit-done-toggle[data-done-id]");
      if (unitBtn) {
        StudyStore.toggleDone(unitBtn.getAttribute("data-done-id"));
        refreshProgressUI();
        return;
      }

      var revealBtn = e.target.closest("[data-reveal-btn]");
      if (revealBtn) {
        var targetId = revealBtn.getAttribute("data-reveal-btn");
        var box = document.getElementById(targetId);
        if (box) {
          var isOpen = box.classList.toggle("open");
          var openLabel = revealBtn.getAttribute("data-label-open") || "Ẩn nội dung";
          var closedLabel = revealBtn.getAttribute("data-label-closed") || "Xem đáp án / gợi ý";
          revealBtn.textContent = isOpen ? openLabel : closedLabel;
        }
        return;
      }

      var flipBtn = e.target.closest("[data-flip-btn]");
      if (flipBtn) {
        var card = flipBtn.closest(".flip-card");
        if (card) {
          var shown = card.classList.toggle("revealed");
          flipBtn.textContent = shown ? "Ẩn giải thích" : "Lật xem lỗi sai & cách sửa";
        }
        return;
      }

      var tabBtn = e.target.closest("[data-tab-target]");
      if (tabBtn) {
        var group = tabBtn.closest("[data-tab-group]") || document;
        var targetPanelId = tabBtn.getAttribute("data-tab-target");
        var allBtns = group.querySelectorAll("[data-tab-target]");
        var allPanels = group.querySelectorAll(".tab-panel");
        for (var i = 0; i < allBtns.length; i++) {
          allBtns[i].classList.toggle("active", allBtns[i] === tabBtn);
        }
        for (var j = 0; j < allPanels.length; j++) {
          allPanels[j].classList.toggle("active", allPanels[j].id === targetPanelId);
        }
        return;
      }
    });

    document.addEventListener("change", function (e) {
      var cb = e.target;
      if (cb && cb.matches("input[type='checkbox'][data-done-id]")) {
        StudyStore.setDone(cb.getAttribute("data-done-id"), cb.checked);
        refreshProgressUI();
      }
    });
  }

  function initScrollSpy() {
    var tocLinks = document.querySelectorAll(".toc-item a[href^='#']");
    if (!tocLinks.length || typeof IntersectionObserver === "undefined") return;

    var sections = [];
    for (var i = 0; i < tocLinks.length; i++) {
      var id = tocLinks[i].getAttribute("href").slice(1);
      var sec = document.getElementById(id);
      if (sec) sections.push(sec);
    }
    if (!sections.length) return;

    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          var activeId = entries[i].target.id;
          for (var j = 0; j < tocLinks.length; j++) {
            var item = tocLinks[j].closest(".toc-item");
            if (item) {
              item.classList.toggle("active", tocLinks[j].getAttribute("href") === "#" + activeId);
            }
          }
        }
      }
    }, { rootMargin: "-18% 0px -65% 0px", threshold: 0.05 });

    for (var k = 0; k < sections.length; k++) {
      observer.observe(sections[k]);
    }
  }

  function showToast(msg) {
    var toast = document.getElementById("studyToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "studyToast";
      toast.className = "sync-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 3400);
  }

  function initLocalDocLinks() {
    var docLinks = document.querySelectorAll("a[data-local-doc]");
    if (!docLinks.length) return;
    var isLocalFile = global.location && global.location.protocol === "file:";
    if (isLocalFile) {
      var base = global.location.href.split("#")[0].split("?")[0].replace(/\/StudyHub\/.*$/i, "/");
      for (var i = 0; i < docLinks.length; i++) {
        var rel = docLinks[i].getAttribute("data-local-doc") || "";
        docLinks[i].setAttribute("href", base + rel.replace(/^\/+/, ""));
      }
      return;
    }
    for (var j = 0; j < docLinks.length; j++) {
      docLinks[j].classList.add("is-local-only");
      docLinks[j].setAttribute("href", "#local-doc");
      docLinks[j].addEventListener("click", function (e) {
        e.preventDefault();
        showToast("File PDF gốc nằm trên máy tính — trên điện thoại bạn học trọn bộ lý thuyết, Xưởng vẽ cây & lời giải ngay trên web này.");
      });
    }
  }

  function initMobileTOC() {
    var sidebar = document.querySelector(".sidebar");
    if (!sidebar || sidebar.querySelector(".mobile-toc-toggle")) return;
    var wrapper = document.createElement("div");
    wrapper.className = "sidebar-body";
    while (sidebar.firstChild) {
      wrapper.appendChild(sidebar.firstChild);
    }
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "mobile-toc-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span>📑 Mục lục &amp; Tiến độ bài học</span><span>▾</span>";
    sidebar.appendChild(toggle);
    sidebar.appendChild(wrapper);

    toggle.addEventListener("click", function () {
      var open = sidebar.classList.toggle("is-mobile-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.lastElementChild.textContent = open ? "▴" : "▾";
    });

    sidebar.addEventListener("click", function (e) {
      var link = e.target.closest(".toc-item a");
      if (link && global.innerWidth <= 960) {
        sidebar.classList.remove("is-mobile-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.lastElementChild.textContent = "▾";
      }
    });
  }

  function buildSyncUrl(state) {
    var code = encodeStateCode(state);
    if (global.location && global.location.protocol !== "file:") {
      var cleanBase = global.location.origin + global.location.pathname;
      return cleanBase + "?sync=" + code;
    }
    var pathPart = "";
    var match = global.location.href.match(/\/StudyHub\/([^?#]*)/i);
    if (match && match[1]) pathPart = match[1];
    return LIVE_BASE_URL + pathPart + "?sync=" + code;
  }

  function applyImportedState(incoming, mode) {
    var cur = safeRead();
    if (mode === "replace") {
      cur = incoming;
    } else {
      var dKeys = Object.keys(incoming.done || {});
      for (var i = 0; i < dKeys.length; i++) {
        if (incoming.done[dKeys[i]]) cur.done[dKeys[i]] = true;
      }
      var tKeys = Object.keys(incoming.traps || {});
      for (var j = 0; j < tKeys.length; j++) {
        cur.traps[tKeys[j]] = incoming.traps[tKeys[j]];
      }
    }
    safeWrite(cur);
    applyThemeUI();
    refreshProgressUI();
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(okMsg);
      }).catch(function () {
        showToast("Hãy bôi đen và copy thủ công trong ô bên trên.");
      });
    } else {
      showToast("Hãy bôi đen và copy thủ công trong ô bên trên.");
    }
  }

  function initSyncUI() {
    var nav = document.querySelector(".top-nav");
    if (nav && !nav.querySelector("[data-sync-open]")) {
      var syncBtn = document.createElement("button");
      syncBtn.type = "button";
      syncBtn.className = "btn-icon";
      syncBtn.setAttribute("data-sync-open", "1");
      syncBtn.setAttribute("aria-label", "Đồng bộ tiến độ Máy tính và Điện thoại");
      syncBtn.title = "Đồng bộ tiến độ Máy tính ↔ Điện thoại";
      syncBtn.textContent = "☁️";
      var themeBtn = nav.querySelector("[data-theme-toggle]");
      if (themeBtn) nav.insertBefore(syncBtn, themeBtn);
      else nav.appendChild(syncBtn);
    }

    var backdrop = document.createElement("div");
    backdrop.id = "syncBackdrop";
    backdrop.className = "sync-backdrop";
    backdrop.innerHTML =
      '<div class="sync-modal" role="dialog" aria-modal="true" aria-label="Đồng bộ tiến độ học tập">' +
        '<div class="sync-header">' +
          '<h3>☁️ Đồng bộ tiến độ Máy tính &harr; Điện thoại</h3>' +
          '<button type="button" class="btn btn-sm" id="syncCloseBtn">✕</button>' +
        '</div>' +
        '<div class="sync-box">' +
          '<strong style="font-size:0.88rem;">1. Gửi tiến độ hiện tại sang thiết bị kia</strong>' +
          '<span style="font-size:0.82rem; color:var(--text-muted);" id="syncStatsLine">Đang kiểm tra...</span>' +
          '<textarea id="syncExportText" class="sync-textarea" readonly aria-label="Link đồng bộ"></textarea>' +
          '<div style="display:flex; gap:0.5rem; flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="syncCopyLinkBtn">📋 Copy Link gửi Zalo (Cloud của tôi)</button>' +
            '<button type="button" class="btn btn-sm" id="syncCopyCodeBtn">Copy mã ngắn</button>' +
          '</div>' +
        '</div>' +
        '<div class="sync-box">' +
          '<strong style="font-size:0.88rem;">2. Nhận tiến độ từ thiết bị kia</strong>' +
          '<span style="font-size:0.82rem; color:var(--text-muted);">Dán link đồng bộ hoặc mã ngắn vào đây (hoặc bấm trực tiếp link vừa nhận).</span>' +
          '<textarea id="syncImportText" class="sync-textarea" placeholder="Dán link ?sync=... hoặc mã đồng bộ..."></textarea>' +
          '<div style="display:flex; gap:0.5rem; flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary btn-sm" id="syncMergeBtn">Gộp tiến độ (Giữ cả 2 máy)</button>' +
            '<button type="button" class="btn btn-sm" id="syncReplaceBtn">Ghi đè theo mã mới</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    var exportEl = document.getElementById("syncExportText");
    var importEl = document.getElementById("syncImportText");
    var statsLine = document.getElementById("syncStatsLine");

    function openSyncModal(prefillCode) {
      var st = safeRead();
      var doneCnt = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
      statsLine.textContent = "Hiện đã tick " + doneCnt + " mục bài học/bài tập trên máy này.";
      exportEl.value = buildSyncUrl(st);
      if (prefillCode) importEl.value = prefillCode;
      backdrop.classList.add("open");
    }

    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-sync-open]")) {
        openSyncModal("");
      } else if (e.target === backdrop || e.target.closest("#syncCloseBtn")) {
        backdrop.classList.remove("open");
      }
    });

    document.getElementById("syncCopyLinkBtn").addEventListener("click", function () {
      var url = buildSyncUrl(safeRead());
      exportEl.value = url;
      copyText(url, "Đã copy Link đồng bộ! Dán vào Zalo Cloud của tôi rồi mở trên máy kia.");
    });

    document.getElementById("syncCopyCodeBtn").addEventListener("click", function () {
      var code = encodeStateCode(safeRead());
      exportEl.value = code;
      copyText(code, "Đã copy mã đồng bộ ngắn!");
    });

    function handleImport(mode) {
      try {
        var incoming = decodeStateCode(importEl.value);
        applyImportedState(incoming, mode);
        backdrop.classList.remove("open");
        var cnt = Object.keys(incoming.done).length;
        showToast((mode === "replace" ? "Đã ghi đè " : "Đã gộp ") + cnt + " mục tiến độ thành công!");
      } catch (err) {
        showToast("Mã hoặc link đồng bộ không hợp lệ. Hãy kiểm tra lại.");
      }
    }

    document.getElementById("syncMergeBtn").addEventListener("click", function () { handleImport("merge"); });
    document.getElementById("syncReplaceBtn").addEventListener("click", function () { handleImport("replace"); });

    /* Auto-detect ?sync=... in URL when opening a shared sync link */
    if (global.location && global.location.search && global.location.search.indexOf("sync=") !== -1) {
      var params = new URLSearchParams(global.location.search);
      var syncCode = params.get("sync");
      if (syncCode) {
        try {
          var incomingPreview = decodeStateCode(syncCode);
          if (global.history && global.history.replaceState) {
            var cleanUrl = global.location.pathname + global.location.hash;
            global.history.replaceState(null, "", cleanUrl);
          }
          openSyncModal(syncCode);
          statsLine.textContent = "Nhận thấy link chứa " + Object.keys(incomingPreview.done).length + " mục tiến độ — bấm 'Gộp tiến độ' bên dưới để nạp vào máy này.";
        } catch (err) {
          showToast("Link đồng bộ trong URL bị lỗi hoặc thiếu ký tự.");
        }
      }
    }
  }

  function initPWA() {
    if (!global.location) return;
    var isSecure = global.location.protocol === "https:" || global.location.hostname === "localhost" || global.location.hostname === "127.0.0.1";
    if (!isSecure || !("serviceWorker" in navigator)) return;
    var manifestLink = document.querySelector("link[rel='manifest']");
    var manifestHref = manifestLink ? manifestLink.getAttribute("href") : "manifest.webmanifest";
    var swPath = manifestHref.indexOf("../") === 0 ? "../sw.js" : "./sw.js";
    try {
      navigator.serviceWorker.register(swPath).catch(function () {});
    } catch (err) {
      /* Ignore SW registration errors cleanly */
    }
  }

  global.StudyHub = {
    store: StudyStore,
    refreshProgress: refreshProgressUI,
    applyTheme: applyThemeUI,
    encodeState: encodeStateCode,
    decodeState: decodeStateCode
  };

  document.addEventListener("DOMContentLoaded", function () {
    applyThemeUI();
    initInteractions();
    initLocalDocLinks();
    initMobileTOC();
    initSyncUI();
    refreshProgressUI();
    initScrollSpy();
    initPWA();
  });
})(typeof window !== "undefined" ? window : globalThis);
