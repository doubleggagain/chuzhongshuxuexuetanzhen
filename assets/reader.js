/* 2026版《西城区数学学习·探究·诊断》初中全套 12 册渐进增强阅读、逐页翻书、键盘导航与刷题自测引擎 */
(function () {
  "use strict";
  document.body.classList.add("js-ready");

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, val) {
    try { window.localStorage.setItem(key, val); } catch (e) {}
  }

  // 1. 左侧目录自动滚动到当前高亮项
  var activeTocLink = document.querySelector(".reader-sidebar .sb-toc-link.is-active");
  if (activeTocLink) {
    try { activeTocLink.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }

  // 2. 快速跳节下拉框
  var jumpSelect = document.getElementById("section-jump-select");
  if (jumpSelect) {
    jumpSelect.addEventListener("change", function () {
      if (jumpSelect.value) {
        window.location.href = jumpSelect.value;
      }
    });
  }

  // 3. 刷题自测模式（隐藏/显示全部【答案】与【详细解析】，支持单题独立展开）
  var quizToggleBtn = document.getElementById("quiz-mode-toggle");
  var qCards = Array.prototype.slice.call(document.querySelectorAll(".q-card"));
  qCards.forEach(function (card) {
    var sol = card.querySelector(".sol-box");
    if (!sol) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sol-reveal-btn";
    btn.textContent = "👁 查看本题答案与详细解析";
    btn.addEventListener("click", function () {
      var shown = card.classList.toggle("reveal-this-sol");
      btn.textContent = shown ? "🙈 收起本题解析" : "👁 查看本题答案与详细解析";
    });
    card.insertBefore(btn, sol);
  });

  function applyQuizMode(on) {
    if (on) {
      document.body.classList.add("quiz-hide-ans");
    } else {
      document.body.classList.remove("quiz-hide-ans");
      qCards.forEach(function (c) {
        c.classList.remove("reveal-this-sol");
        var b = c.querySelector(".sol-reveal-btn");
        if (b) b.textContent = "👁 查看本题答案与详细解析";
      });
    }
    if (quizToggleBtn) {
      quizToggleBtn.classList.toggle("is-active-toggle", on);
      quizToggleBtn.textContent = on ? "👁 显示全部解析" : "🎯 刷题自测（隐藏解析）";
    }
  }

  var savedQuiz = safeGet("xtz_quiz_mode") === "1";
  if (quizToggleBtn) {
    applyQuizMode(savedQuiz);
    quizToggleBtn.addEventListener("click", function () {
      savedQuiz = !document.body.classList.contains("quiz-hide-ans");
      safeSet("xtz_quiz_mode", savedQuiz ? "1" : "0");
      applyQuizMode(savedQuiz);
    });
  }

  // 4. 逐页翻书模式 vs 整节连读模式
  var pagesWrap = document.querySelector(".reader-pages-wrap");
  var pageBlocks = pagesWrap ? Array.prototype.slice.call(pagesWrap.querySelectorAll(":scope > .pdf-page")) : [];
  var modeBtn = document.getElementById("page-mode-toggle");
  var prevPageBtn = document.getElementById("bp-prev-btn");
  var nextPageBtn = document.getElementById("bp-next-btn");
  var pillsBox = document.getElementById("bp-pills-box");
  var curPageIdx = 0;
  var singleMode = false;

  var prevSecLink = document.getElementById("nav-prev-sec");
  var nextSecLink = document.getElementById("nav-next-sec");

  function renderBookPageState() {
    if (!pageBlocks.length) return;
    pageBlocks.forEach(function (blk, idx) {
      blk.classList.toggle("is-visible-page", idx === curPageIdx);
    });
    if (pillsBox) {
      var btns = pillsBox.querySelectorAll(".bp-pill");
      Array.prototype.forEach.call(btns, function (b, idx) {
        b.classList.toggle("is-cur", idx === curPageIdx);
      });
    }
  }

  function setSingleMode(enable) {
    if (pageBlocks.length <= 1) {
      enable = false;
    }
    singleMode = enable;
    document.body.classList.toggle("single-page-mode", singleMode);
    if (modeBtn) {
      modeBtn.classList.toggle("is-active-toggle", singleMode);
      modeBtn.textContent = singleMode
        ? "📜 切换整节连读（共 " + pageBlocks.length + " 页）"
        : "📖 逐页翻书模式（共 " + pageBlocks.length + " 页）";
    }
    if (singleMode) {
      renderBookPageState();
    }
  }

  if (pageBlocks.length > 1 && modeBtn) {
    if (pillsBox) {
      pageBlocks.forEach(function (blk, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "bp-pill" + (idx === 0 ? " is-cur" : "");
        var folio = blk.getAttribute("data-folio-short") || String(idx + 1);
        b.textContent = folio;
        b.title = "跳转到本节第 " + (idx + 1) + " 页";
        b.addEventListener("click", function () {
          curPageIdx = idx;
          renderBookPageState();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
        pillsBox.appendChild(b);
      });
    }
    if (prevPageBtn) {
      prevPageBtn.addEventListener("click", function () {
        if (curPageIdx > 0) {
          curPageIdx--;
          renderBookPageState();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (prevSecLink && prevSecLink.getAttribute("href")) {
          window.location.href = prevSecLink.getAttribute("href");
        }
      });
    }
    if (nextPageBtn) {
      nextPageBtn.addEventListener("click", function () {
        if (curPageIdx + 1 < pageBlocks.length) {
          curPageIdx++;
          renderBookPageState();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (nextSecLink && nextSecLink.getAttribute("href")) {
          window.location.href = nextSecLink.getAttribute("href");
        }
      });
    }
    var savedSingle = safeGet("xtz_single_page") === "1";
    setSingleMode(savedSingle);
    modeBtn.addEventListener("click", function () {
      setSingleMode(!singleMode);
      safeSet("xtz_single_page", singleMode ? "1" : "0");
    });
  } else if (modeBtn) {
    modeBtn.style.display = "none";
  }

  // 5. 键盘左右方向键快捷翻页
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select" || e.altKey || e.ctrlKey || e.metaKey) {
      return;
    }
    if (e.key === "ArrowLeft") {
      if (singleMode && pageBlocks.length > 1 && curPageIdx > 0) {
        curPageIdx--;
        renderBookPageState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (prevSecLink && prevSecLink.getAttribute("href")) {
        window.location.href = prevSecLink.getAttribute("href");
      }
    } else if (e.key === "ArrowRight") {
      if (singleMode && pageBlocks.length > 1 && curPageIdx + 1 < pageBlocks.length) {
        curPageIdx++;
        renderBookPageState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (nextSecLink && nextSecLink.getAttribute("href")) {
        window.location.href = nextSecLink.getAttribute("href");
      }
    }
  });

  // 6. 首页与总目录页即时关键词搜索过滤
  var searchInput = document.getElementById("toc-filter-input");
  var searchCount = document.getElementById("toc-filter-count");
  if (searchInput) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".master-toc-block .vtp-item"));
    var blocks = Array.prototype.slice.call(document.querySelectorAll(".master-toc-block"));
    var chHeadings = Array.prototype.slice.call(document.querySelectorAll(".master-toc-block .vtp-ch-section"));

    searchInput.addEventListener("input", function () {
      var q = searchInput.value.trim().toLowerCase();
      if (!q) {
        items.forEach(function (it) { it.style.display = ""; });
        chHeadings.forEach(function (ch) { ch.style.display = ""; });
        blocks.forEach(function (b) { b.style.display = ""; });
        if (searchCount) searchCount.textContent = "共 " + items.length + " 个练习与测试卷";
        return;
      }
      var matched = 0;
      blocks.forEach(function (blk) {
        var blkMatch = 0;
        var secs = Array.prototype.slice.call(blk.querySelectorAll(".vtp-ch-section"));
        if (secs.length) {
          secs.forEach(function (sec) {
            var secMatch = 0;
            var chTitle = (sec.getAttribute("data-ch-title") || "").toLowerCase();
            Array.prototype.forEach.call(sec.querySelectorAll(".vtp-item"), function (it) {
              var txt = (it.textContent || "").toLowerCase();
              var ok = txt.indexOf(q) !== -1 || chTitle.indexOf(q) !== -1;
              it.style.display = ok ? "" : "none";
              if (ok) { secMatch++; matched++; blkMatch++; }
            });
            sec.style.display = secMatch > 0 ? "" : "none";
          });
        } else {
          Array.prototype.forEach.call(blk.querySelectorAll(".vtp-item"), function (it) {
            var txt = (it.textContent || "").toLowerCase();
            var ok = txt.indexOf(q) !== -1;
            it.style.display = ok ? "" : "none";
            if (ok) { matched++; blkMatch++; }
          });
        }
        if (blkMatch > 0) {
          blk.style.display = "";
          blk.open = true;
        } else {
          blk.style.display = "none";
        }
      });
      if (searchCount) {
        searchCount.textContent = "筛选出 " + matched + " 个匹配单元";
      }
    });
  }
})();
