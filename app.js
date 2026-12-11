/* ==========================================================================
   線形代数アトラス (Linear Algebra Atlas) — Application Controller & Visitor Counter
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LA_DATA;
  const LABS = window.LA_LABS;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Storage & Visitor Counter Config
  const VISITOR_API_BASE = "https://abacus.jasoncameron.dev";
  const VISITOR_NAMESPACE = "linear-algebra-atlas-pg-darksan";
  const VISITOR_KEY = "visitors";
  const VISITOR_DAY_STORAGE = "la-atlas.visitor-day.v1";
  const VISITOR_LAST_COUNT_STORAGE = "la-atlas.visitor-last.v1";
  const PERSONAL_VISIT_STORAGE = "la-atlas.personal-visits.v1";
  const SESSION_VISIT_FLAG = "la-atlas.session-counted.v1";
  const THEME_STORAGE = "la-atlas.theme.v1";
  const MASTERED_STORAGE = "la-atlas.mastered.v1";

  const redrawRegistry = [];
  function registerRedraw(fn) {
    redrawRegistry.push(fn);
  }
  function redrawAllCanvases() {
    for (const fn of redrawRegistry) {
      try { fn(); } catch (_) {}
    }
  }

  /* ------------------------------------------------------------------------
     KaTeX Safe Math Renderer
     ------------------------------------------------------------------------ */
  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== "function") return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false,
        strict: false
      });
    } catch (_) {}
  }

  function renderTexBlock(tex) {
    if (typeof window.katex !== "undefined" && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(tex, { displayMode: true, throwOnError: false, strict: false });
      } catch (_) {}
    }
    return `$$${tex}$$`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     Shared Video Player Utilities (Theater + Chapter Reader + Labs + Reference)
     Each video ends with a clean icon + text ONLY HisatorNotebook sponsor card.
     ------------------------------------------------------------------------ */
  const OUTRO_AD_START_SEC = 23.2;
  const allVideoEls = new Set();
  let selectTheaterVideoById = null;

  function pauseOtherVideos(activeEl) {
    allVideoEls.forEach((el) => {
      if (!document.body.contains(el)) {
        allVideoEls.delete(el);
        return;
      }
      if (el !== activeEl && !el.paused) {
        try { el.pause(); } catch (_) {}
      }
    });
  }

  function wireVideoStage(stageEl, videoEl, playCover, outroPill, endAd, replayBtn) {
    if (!stageEl || !videoEl) return;
    allVideoEls.add(videoEl);

    function startPlayback() {
      if (playCover) playCover.hidden = true;
      if (endAd) endAd.hidden = true;
      videoEl.controls = true;
      stageEl.classList.add("is-playing");
      pauseOtherVideos(videoEl);
      const pr = videoEl.play();
      if (pr && typeof pr.catch === "function") pr.catch(() => {});
    }

    if (playCover) {
      playCover.addEventListener("click", startPlayback);
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        videoEl.currentTime = 0;
        startPlayback();
      });
    }

    videoEl.addEventListener("play", () => {
      if (playCover) playCover.hidden = true;
      if (endAd) endAd.hidden = true;
      stageEl.classList.add("is-playing");
      pauseOtherVideos(videoEl);
    });

    function syncOutroPill() {
      if (!outroPill) return;
      const inOutro = !videoEl.ended && videoEl.currentTime >= OUTRO_AD_START_SEC;
      outroPill.hidden = !inOutro;
    }

    videoEl.addEventListener("timeupdate", syncOutroPill);

    videoEl.addEventListener("seeking", () => {
      if (endAd && videoEl.currentTime < (videoEl.duration || 28) - 0.25) {
        endAd.hidden = true;
      }
      syncOutroPill();
    });

    videoEl.addEventListener("seeked", syncOutroPill);

    videoEl.addEventListener("ended", () => {
      if (outroPill) outroPill.hidden = true;
      if (endAd) endAd.hidden = false;
    });
  }

  function buildVideoCardHTML(v) {
    return `
      <article class="video-card" data-video-id="${escapeHtml(v.id)}">
        <div class="video-stage">
          <video playsinline preload="none" poster="${escapeHtml(v.poster)}">
            <source src="${escapeHtml(v.src)}" type="video/mp4" />
          </video>
          <button type="button" class="video-play-cover" aria-label="${escapeHtml(v.title)} を再生">
            <span class="video-play-circle">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"></polygon></svg>
            </span>
          </button>
          <span class="video-duration-badge">${escapeHtml(v.duration)}</span>
          <a class="video-outro-pill" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer" hidden>
            <img src="./assets/hisator-logo.png" width="22" height="22" alt="" aria-hidden="true" />
            <span>HisatorNotebook ↗</span>
          </a>
          <div class="video-end-ad" hidden>
            <div class="video-end-ad-body">
              <img class="video-end-ad-icon" src="./assets/hisator-logo.png" width="56" height="56" alt="HisatorNotebook" decoding="async" />
              <div class="video-end-ad-copy">
                <span class="video-end-ad-badge">PR · 広告</span>
                <h4>HisatorNotebook</h4>
                <p>マインドマップ・ノート・PDF・AI を 1 つのアプリに</p>
              </div>
            </div>
            <div class="video-end-ad-actions">
              <a class="video-end-ad-cta" href="https://hisator-notebook.com/" target="_blank" rel="sponsored noopener noreferrer">公式サイトへ ↗</a>
              <button type="button" class="video-end-ad-replay">↻ もう一度見る</button>
            </div>
          </div>
        </div>
        <div class="video-card-head">
          <span class="chapter-num-badge">VIDEO ${escapeHtml(v.num)}</span>
          <span class="mono" style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(v.duration)} HD</span>
        </div>
        <h4>${escapeHtml(v.title)}</h4>
        <p class="video-card-desc">${escapeHtml(v.desc)}</p>
        <div class="video-card-formula">${escapeHtml(v.formula)}</div>
      </article>`;
  }

  function wireVideoCardsIn(rootEl) {
    if (!rootEl) return;
    $$(".video-card", rootEl).forEach((card) => {
      wireVideoStage(
        $(".video-stage", card),
        $("video", card),
        $(".video-play-cover", card),
        $(".video-outro-pill", card),
        $(".video-end-ad", card),
        $(".video-end-ad-replay", card)
      );
    });
  }

  /* ------------------------------------------------------------------------
     1. Theme Switcher & Mobile Menu
     ------------------------------------------------------------------------ */
  function initThemeAndNav() {
    const themeBtn = $("#theme-toggle-btn");
    const sunIcon = $("#icon-sun");
    const moonIcon = $("#icon-moon");

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (sunIcon && moonIcon) {
        sunIcon.toggleAttribute("hidden", theme !== "dark");
        moonIcon.toggleAttribute("hidden", theme === "dark");
      }
      if (themeBtn) {
        themeBtn.setAttribute("aria-label", theme === "dark" ? "ライトテーマに切替" : "ダークテーマに切替");
      }
      try { window.localStorage.setItem(THEME_STORAGE, theme); } catch (_) {}
      window.requestAnimationFrame(redrawAllCanvases);
    }

    let initial = "light";
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE);
      if (saved === "dark" || saved === "light") initial = saved;
      else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        initial = "light"; // Default to signature warm drafting paper light theme
      }
    } catch (_) {}
    applyTheme(initial);

    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }

    // Mobile drawer menu
    const menuBtn = $("#mobile-menu-btn");
    const mainNav = $("#main-nav");
    if (menuBtn && mainNav) {
      menuBtn.addEventListener("click", () => {
        const open = mainNav.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      $$(".nav-link", mainNav).forEach((link) => {
        link.addEventListener("click", () => {
          mainNav.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    // Redraw canvases on window resize (debounced)
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(redrawAllCanvases, 120);
    });
  }

  /* ------------------------------------------------------------------------
     2. 12-Chapter Curriculum Explorer & Study Reader
     ------------------------------------------------------------------------ */
  let openChapterFn = null;

  function initCurriculum() {
    const grid = $("#chapter-grid");
    const reader = $("#chapter-reader");
    const stageTabs = $$("[data-stage-filter]");
    const progressFill = $("#curriculum-progress-fill");
    const progressVal = $("#curriculum-progress-val");
    if (!grid || !reader) return;

    let activeStage = "all";
    let selectedId = DATA.CHAPTERS[0].id;
    let mastered = new Set();

    try {
      const saved = JSON.parse(window.localStorage.getItem(MASTERED_STORAGE) || "[]");
      if (Array.isArray(saved)) mastered = new Set(saved);
    } catch (_) {}

    function saveMastered() {
      try {
        window.localStorage.setItem(MASTERED_STORAGE, JSON.stringify(Array.from(mastered)));
      } catch (_) {}
      const pct = (mastered.size / DATA.CHAPTERS.length) * 100;
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressVal) progressVal.textContent = `${mastered.size} / ${DATA.CHAPTERS.length} 章`;
    }

    function renderGrid() {
      const list = activeStage === "all"
        ? DATA.CHAPTERS
        : DATA.CHAPTERS.filter((ch) => String(ch.stage) === activeStage);

      grid.innerHTML = "";
      list.forEach((ch) => {
        const isSel = ch.id === selectedId;
        const isDone = mastered.has(ch.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `chapter-card${isSel ? " is-selected" : ""}${isDone ? " is-mastered" : ""}`;
        btn.setAttribute("data-chapter-id", ch.id);
        const chVideos = (DATA.VIDEOS || []).filter((v) => v.chapter === ch.id);
        btn.innerHTML = `
          <div class="chapter-card-top">
            <span class="chapter-num-badge">CH.${ch.num}${isDone ? " ✓" : ""}</span>
            <div style="display:flex;align-items:center;gap:6px;">
              ${chVideos.length ? `<span class="chapter-video-chip">▶ 動画${chVideos.length}本</span>` : ""}
              <span class="chapter-stage-tag" data-stage="${ch.stage}">Stage ${["", "I", "II", "III", "IV"][ch.stage]}</span>
            </div>
          </div>
          <div class="chapter-card-title">${ch.title}</div>
          <div class="chapter-card-sub">${ch.summary}</div>
          <div class="chapter-card-footer">
            <span class="chapter-formula-preview">${ch.formulaPreview}</span>
            <span>解説を読む →</span>
          </div>
        `;
        btn.addEventListener("click", () => {
          selectChapter(ch.id, false);
        });
        grid.appendChild(btn);
      });
    }

    function selectChapter(id, scrollToReader = false) {
      const idx = DATA.CHAPTERS.findIndex((c) => c.id === id);
      if (idx === -1) return;
      // Pause any currently playing inline video before switching chapter
      $$("video", reader).forEach((v) => { try { v.pause(); } catch (_) {} });

      selectedId = id;
      const ch = DATA.CHAPTERS[idx];
      const isDone = mastered.has(ch.id);
      const prevCh = idx > 0 ? DATA.CHAPTERS[idx - 1] : null;
      const nextCh = idx < DATA.CHAPTERS.length - 1 ? DATA.CHAPTERS[idx + 1] : null;
      const chVideos = (DATA.VIDEOS || []).filter((v) => v.chapter === ch.id);
      const chVideoGridClass = chVideos.length === 1 ? "video-grid is-1col" : "video-grid";

      reader.innerHTML = `
        <div class="reader-header">
          <div>
            <div class="reader-meta">
              <span class="chapter-num-badge">第${parseInt(ch.num, 10)}章 / 全12章</span>
              <span class="chapter-stage-tag" data-stage="${ch.stage}">${DATA.STAGE_LABELS[ch.stage]}</span>
            </div>
            <h3 class="reader-title">${ch.title}</h3>
            <div class="reader-en">${ch.enTitle}</div>
          </div>
          <div class="reader-actions">
            <button type="button" class="mastery-toggle${isDone ? " is-checked" : ""}" id="reader-mastery-btn">
              <span>${isDone ? "✓ 学習済み" : "○ 学習済みにする"}</span>
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="reader-jump-lab-btn">
              ${ch.labLabel} →
            </button>
          </div>
        </div>

        ${chVideos.length ? `
          <div class="reader-videos">
            <div class="inline-videos-head">
              <h4 class="inline-videos-title">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                <span>第${parseInt(ch.num, 10)}章 解説動画（${chVideos.length}本 · HD）</span>
              </h4>
              <span class="inline-videos-sub">まずは28秒アニメーションで幾何学的イメージを掴もう</span>
            </div>
            <div class="${chVideoGridClass}">
              ${chVideos.map(buildVideoCardHTML).join("")}
            </div>
          </div>
        ` : ""}

        <div class="reader-body">
          <div class="reader-col">
            <div>
              <div class="study-block-label">01 · INTUITION / 直感と本質</div>
              <div class="study-intuition">${ch.intuition}</div>
            </div>

            <div>
              <div class="study-block-label">02 · DEFINITIONS & THEOREMS / 厳密な定義と重要定理</div>
              <div class="theorem-list">
                ${ch.theorems.map((th) => `
                  <div class="theorem-item">
                    <div class="theorem-name">${th.name}</div>
                    <div class="theorem-math">${renderTexBlock(th.tex)}</div>
                    <p class="theorem-note">${th.note}</p>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="reader-col">
            <div>
              <div class="study-block-label">03 · WORKED EXAMPLE / 具体的な計算・証明例</div>
              <div class="worked-example">
                <div class="worked-example-problem">${ch.workedExample.problem}</div>
                <ol class="worked-steps">
                  ${ch.workedExample.steps.map((s) => `<li>${s}</li>`).join("")}
                </ol>
              </div>
            </div>

            <div>
              <div class="study-block-label">04 · COMMON PITFALL / つまずきポイント</div>
              <div class="pitfall-box">${ch.pitfall}</div>
            </div>

            <div>
              <div class="study-block-label">05 · KEY CONCEPTS / 重要キーワード</div>
              <div class="keyword-chips">
                ${ch.keywords.map((kw) => `<span class="keyword-chip">${kw}</span>`).join("")}
              </div>
            </div>
          </div>
        </div>

        <div class="reader-footer">
          <div>
            ${prevCh ? `<button type="button" class="btn btn-secondary btn-sm" id="reader-prev-btn">← 第${parseInt(prevCh.num, 10)}章：${prevCh.title}</button>` : `<span></span>`}
          </div>
          <div>
            ${nextCh ? `<button type="button" class="btn btn-secondary btn-sm" id="reader-next-btn">第${parseInt(nextCh.num, 10)}章：${nextCh.title} →</button>` : `<a class="btn btn-primary btn-sm" href="#quiz-glossary">実戦演習クイズに挑戦する →</a>`}
          </div>
        </div>
      `;

      wireVideoCardsIn(reader);
      renderMath(reader);
      renderGrid();

      $("#reader-mastery-btn").addEventListener("click", () => {
        if (mastered.has(ch.id)) mastered.delete(ch.id);
        else mastered.add(ch.id);
        saveMastered();
        selectChapter(ch.id, false);
      });

      $("#reader-jump-lab-btn").addEventListener("click", () => {
        activateLabTab(ch.labTarget, true);
      });

      const prevBtn = $("#reader-prev-btn");
      if (prevBtn && prevCh) {
        prevBtn.addEventListener("click", () => selectChapter(prevCh.id, true));
      }
      const nextBtn = $("#reader-next-btn");
      if (nextBtn && nextCh) {
        nextBtn.addEventListener("click", () => selectChapter(nextCh.id, true));
      }

      if (scrollToReader) {
        reader.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    stageTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeStage = tab.getAttribute("data-stage-filter");
        stageTabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        renderGrid();
      });
    });

    openChapterFn = (id) => {
      activeStage = "all";
      stageTabs.forEach((t) => t.classList.toggle("is-active", t.getAttribute("data-stage-filter") === "all"));
      selectChapter(id, true);
    };

    saveMastered();
    selectChapter(DATA.CHAPTERS[0].id, false);
  }

  /* ------------------------------------------------------------------------
     3. Lab Tab Controller
     ------------------------------------------------------------------------ */
  function activateLabTab(labId, shouldScroll = false) {
    const tabs = $$("[data-lab-tab]");
    const panels = $$("[data-lab-panel]");
    tabs.forEach((t) => t.classList.toggle("is-active", t.getAttribute("data-lab-tab") === labId));
    panels.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-lab-panel") === labId));
    window.requestAnimationFrame(redrawAllCanvases);
    if (shouldScroll) {
      const sec = $("#labs");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function initLabTabs() {
    $$("[data-lab-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activateLabTab(btn.getAttribute("data-lab-tab"), false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Invertible Matrix Theorem, Decomposition Table & Pitfalls
     ------------------------------------------------------------------------ */
  function initReferenceSection() {
    // 4a. Invertible Matrix Theorem 12 Conditions
    const imtCard = $("#imt-card");
    const imtGrid = $("#imt-grid");
    const imtModeBtns = $$("[data-imt-mode]");
    let imtMode = "invertible";

    function renderIMT() {
      if (!imtGrid) return;
      imtCard.classList.toggle("is-singular", imtMode === "singular");
      imtGrid.innerHTML = DATA.INVERTIBLE_CONDITIONS.map((item) => `
        <div class="imt-item">
          <div class="imt-item-num">同値条件 ${item.num}</div>
          <div class="imt-item-text">${imtMode === "invertible" ? item.invertible : item.singular}</div>
          <div class="imt-item-note">${imtMode === "invertible" ? item.note : item.singularNote}</div>
        </div>
      `).join("");
      renderMath(imtGrid);
    }

    imtModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        imtMode = btn.getAttribute("data-imt-mode");
        imtModeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderIMT();
      });
    });
    renderIMT();

    // 4b. Decomposition Comparison Table
    const tbody = $("#decomp-tbody");
    if (tbody) {
      tbody.innerHTML = DATA.DECOMPOSITIONS.map((d) => `
        <tr>
          <td>
            <div class="decomp-name">${d.name}</div>
            <div class="mono" style="font-size:0.74rem;color:var(--text-muted);">${d.en}</div>
          </td>
          <td>${d.formula}</td>
          <td>${d.target}</td>
          <td>${d.geometry}</td>
          <td>${d.uses}</td>
        </tr>
      `).join("");
      renderMath(tbody);
    }

    // 4c. Classic Pitfalls
    const pitGrid = $("#pitfalls-grid");
    if (pitGrid) {
      pitGrid.innerHTML = DATA.PITFALLS.map((p) => `
        <article class="pitfall-card">
          <span class="pitfall-myth">${p.myth}</span>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <div class="pitfall-counterexample">${p.counter}</div>
        </article>
      `).join("");
      renderMath(pitGrid);
    }
  }

  /* ------------------------------------------------------------------------
     5. Practice Quiz (20 Questions) & Searchable Glossary (48 Terms)
     ------------------------------------------------------------------------ */
  function initQuizAndGlossary() {
    // Panel switcher
    const qgTabs = $$("[data-qg-tab]");
    const quizPane = $("#pane-quiz");
    const glossaryPane = $("#pane-glossary");

    function switchQG(tab) {
      qgTabs.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-qg-tab") === tab));
      if (quizPane) quizPane.hidden = tab !== "quiz";
      if (glossaryPane) glossaryPane.hidden = tab !== "glossary";
    }
    qgTabs.forEach((btn) => {
      btn.addEventListener("click", () => switchQG(btn.getAttribute("data-qg-tab")));
    });

    // --- Quiz Logic ---
    const filterBtns = $$("[data-quiz-level]");
    const scorePill = $("#quiz-score-pill");
    const quizBody = $("#quiz-body");
    const levelLabel = { basic: "基礎", standard: "標準", advanced: "応用・証明" };

    let activeLevel = "all";
    let filtered = DATA.QUIZ_QUESTIONS.slice();
    let qIdx = 0;
    const answers = new Map(); // id -> selected option index

    function updateScore() {
      let correct = 0;
      let answered = 0;
      DATA.QUIZ_QUESTIONS.forEach((q) => {
        if (answers.has(q.id)) {
          answered++;
          if (answers.get(q.id) === q.answer) correct++;
        }
      });
      if (scorePill) scorePill.textContent = `正解 ${correct} / 回答済み ${answered}（全${DATA.QUIZ_QUESTIONS.length}問）`;
    }

    function renderQuiz() {
      if (!quizBody) return;
      if (filtered.length === 0) return;
      const q = filtered[qIdx];
      const chosen = answers.has(q.id) ? answers.get(q.id) : null;
      const keys = ["A", "B", "C", "D"];

      quizBody.innerHTML = `
        <div class="quiz-q-meta">
          <span class="mono" style="font-weight:700;color:var(--text-primary);">問題 ${qIdx + 1} / ${filtered.length}</span>
          <span class="quiz-level-badge" data-level="${q.level}">${levelLabel[q.level]}</span>
          <span style="color:var(--text-muted);">${q.chapter}</span>
        </div>
        <div class="quiz-question">${q.question}</div>
        <div class="quiz-options">
          ${q.options.map((opt, idx) => {
            let cls = "quiz-option";
            if (chosen !== null) {
              if (idx === q.answer) cls += " is-correct";
              else if (idx === chosen) cls += " is-wrong";
            }
            return `
              <button type="button" class="${cls}" data-opt-idx="${idx}" ${chosen !== null ? "disabled" : ""}>
                <span class="quiz-opt-key">${keys[idx]}</span>
                <span>${opt}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${chosen !== null ? `
          <div class="quiz-explanation">
            <strong>${chosen === q.answer ? "✓ 正解！" : "✕ 不正解（正解：" + keys[q.answer] + "）"}</strong><br />
            ${q.explanation}
          </div>
        ` : ""}
        <div class="quiz-nav">
          <button type="button" class="btn btn-secondary btn-sm" id="quiz-prev-btn" ${qIdx === 0 ? "disabled" : ""}>← 前の問題</button>
          <button type="button" class="btn btn-ghost btn-sm" id="quiz-reset-btn">回答をリセット</button>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn" ${qIdx >= filtered.length - 1 ? "disabled" : ""}>次の問題 →</button>
        </div>
      `;

      renderMath(quizBody);

      $$("[data-opt-idx]", quizBody).forEach((btn) => {
        btn.addEventListener("click", () => {
          answers.set(q.id, parseInt(btn.getAttribute("data-opt-idx"), 10));
          updateScore();
          renderQuiz();
        });
      });

      const prev = $("#quiz-prev-btn");
      const next = $("#quiz-next-btn");
      const rst = $("#quiz-reset-btn");
      if (prev) prev.addEventListener("click", () => { if (qIdx > 0) { qIdx--; renderQuiz(); } });
      if (next) next.addEventListener("click", () => { if (qIdx < filtered.length - 1) { qIdx++; renderQuiz(); } });
      if (rst) rst.addEventListener("click", () => { answers.clear(); qIdx = 0; updateScore(); renderQuiz(); });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeLevel = btn.getAttribute("data-quiz-level");
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        filtered = activeLevel === "all"
          ? DATA.QUIZ_QUESTIONS.slice()
          : DATA.QUIZ_QUESTIONS.filter((q) => q.level === activeLevel);
        qIdx = 0;
        renderQuiz();
      });
    });

    updateScore();
    renderQuiz();

    // --- Glossary Logic ---
    const gSearch = $("#glossary-search");
    const gCatBtns = $$("[data-glossary-cat]");
    const gGrid = $("#glossary-grid");
    const gCount = $("#glossary-count");
    let gCat = "all";

    function renderGlossary() {
      if (!gGrid) return;
      const q = (gSearch ? gSearch.value : "").trim().toLowerCase();
      const items = DATA.GLOSSARY.filter((item) => {
        const matchCat = gCat === "all" || item.cat === gCat;
        const matchQ = !q ||
          item.term.toLowerCase().includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.def.toLowerCase().includes(q);
        return matchCat && matchQ;
      });

      if (gCount) gCount.textContent = `${items.length} / ${DATA.GLOSSARY.length} 語`;
      gGrid.innerHTML = items.map((it) => `
        <article class="glossary-card">
          <div class="glossary-card-head">
            <div class="glossary-term">${it.term}</div>
            <span class="glossary-cat">${it.cat}</span>
          </div>
          <div class="glossary-en">${it.en}</div>
          <p class="glossary-def">${it.def}</p>
          <div class="glossary-formula">${it.formula}</div>
        </article>
      `).join("");
      renderMath(gGrid);
    }

    if (gSearch) gSearch.addEventListener("input", renderGlossary);
    gCatBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        gCat = btn.getAttribute("data-glossary-cat");
        gCatBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        renderGlossary();
      });
    });
    renderGlossary();

    return { switchQG, setGlossaryQuery: (term) => { switchQG("glossary"); if (gSearch) { gSearch.value = term; renderGlossary(); } } };
  }

  /* ------------------------------------------------------------------------
     5b. Explainer Video Theater (All 25 HD Videos) & Inline Lab/Reference Videos
     ------------------------------------------------------------------------ */
  function initVideos() {
    const videos = DATA.VIDEOS || [];
    if (!videos.length) return;

    // --- 1) Featured Video Theater (#videos) ---
    const theaterStage = $("#theater-stage");
    const theaterVideo = $("#theater-video");
    const theaterPlayCover = $("#theater-play-cover");
    const theaterOutroPill = $("#theater-outro-pill");
    const theaterEndAd = $("#theater-end-ad");
    const theaterReplayBtn = $("#theater-replay-btn");
    const theaterEndNextBtn = $("#theater-end-next-btn");
    const theaterDuration = $("#theater-duration");
    const theaterMetaTag = $("#theater-meta-tag");
    const theaterMetaFormula = $("#theater-meta-formula");
    const theaterMetaTitle = $("#theater-meta-title");
    const theaterMetaDesc = $("#theater-meta-desc");
    const theaterJumpChapter = $("#theater-jump-chapter");
    const theaterPrevBtn = $("#theater-prev-btn");
    const theaterNextBtn = $("#theater-next-btn");
    const theaterPlaylist = $("#theater-playlist");
    const theaterPlaylistCount = $("#theater-playlist-count");
    const theaterCatTabs = $$("#theater-cat-tabs [data-vcat]");

    let activeFilter = "all";
    let filteredList = videos.slice();
    let currentVideoObj = videos[0];

    if (theaterStage && theaterVideo) {
      wireVideoStage(theaterStage, theaterVideo, theaterPlayCover, theaterOutroPill, theaterEndAd, theaterReplayBtn);
    }

    function loadTheaterVideo(videoObj, autoPlay = false) {
      if (!videoObj || !theaterVideo) return;
      currentVideoObj = videoObj;
      theaterVideo.pause();
      theaterVideo.poster = videoObj.poster;
      const srcEl = theaterVideo.querySelector("source");
      if (srcEl) srcEl.src = videoObj.src;
      theaterVideo.src = videoObj.src;
      theaterVideo.load();

      if (theaterDuration) theaterDuration.textContent = videoObj.duration;
      if (theaterMetaTag) theaterMetaTag.textContent = `VIDEO ${videoObj.num} · ${videoObj.chapterLabel}`;
      if (theaterMetaFormula) theaterMetaFormula.textContent = videoObj.formula;
      if (theaterMetaTitle) theaterMetaTitle.textContent = videoObj.title;
      if (theaterMetaDesc) theaterMetaDesc.textContent = videoObj.desc;
      if (theaterOutroPill) theaterOutroPill.hidden = true;
      if (theaterEndAd) theaterEndAd.hidden = true;

      if (autoPlay) {
        if (theaterPlayCover) theaterPlayCover.hidden = true;
        theaterVideo.controls = true;
        theaterStage.classList.add("is-playing");
        pauseOtherVideos(theaterVideo);
        const pr = theaterVideo.play();
        if (pr && typeof pr.catch === "function") pr.catch(() => {});
      } else {
        if (theaterPlayCover) theaterPlayCover.hidden = false;
        theaterVideo.controls = false;
        theaterStage.classList.remove("is-playing");
      }

      if (theaterPlaylist) {
        $$(".playlist-item", theaterPlaylist).forEach((btn) => {
          btn.classList.toggle("is-active", btn.dataset.vid === currentVideoObj.id);
        });
      }
    }

    function renderPlaylist() {
      if (!theaterPlaylist) return;
      filteredList = activeFilter === "all"
        ? videos.slice()
        : videos.filter((v) => v.stageKey === activeFilter);
      if (theaterPlaylistCount) {
        theaterPlaylistCount.textContent =
          activeFilter === "all" ? `全 ${filteredList.length} 本のプレイリスト` : `絞り込み表示: ${filteredList.length} 本`;
      }
      theaterPlaylist.innerHTML = filteredList
        .map(
          (v) => `
          <button type="button" class="playlist-item${v.id === currentVideoObj.id ? " is-active" : ""}" data-vid="${escapeHtml(v.id)}" role="listitem">
            <span class="playlist-thumb">
              <img src="${escapeHtml(v.poster)}" alt="" loading="lazy" decoding="async" />
              <span class="playlist-thumb-num">${escapeHtml(v.num)}</span>
            </span>
            <span class="playlist-info">
              <span class="playlist-ch">${escapeHtml(v.chapterLabel)}</span>
              <span class="playlist-title">${escapeHtml(v.title)}</span>
            </span>
          </button>`
        )
        .join("");

      $$(".playlist-item", theaterPlaylist).forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = videos.find((v) => v.id === btn.dataset.vid);
          if (found) loadTheaterVideo(found, true);
        });
      });
    }

    function stepTheater(delta) {
      const idx = videos.findIndex((v) => v.id === currentVideoObj.id);
      const nextIdx = (idx + delta + videos.length) % videos.length;
      if (activeFilter !== "all" && videos[nextIdx].stageKey !== activeFilter) {
        activeFilter = "all";
        theaterCatTabs.forEach((b) => b.classList.toggle("is-active", b.dataset.vcat === "all"));
        renderPlaylist();
      }
      loadTheaterVideo(videos[nextIdx], true);
    }

    if (theaterPrevBtn) theaterPrevBtn.addEventListener("click", () => stepTheater(-1));
    if (theaterNextBtn) theaterNextBtn.addEventListener("click", () => stepTheater(1));
    if (theaterEndNextBtn) theaterEndNextBtn.addEventListener("click", () => stepTheater(1));
    if (theaterJumpChapter) {
      theaterJumpChapter.addEventListener("click", () => {
        if (currentVideoObj && /^ch-\d{2}$/.test(currentVideoObj.chapter) && typeof openChapterFn === "function") {
          openChapterFn(currentVideoObj.chapter);
          return;
        }
        const target = $(currentVideoObj && currentVideoObj.sectionHref && currentVideoObj.sectionHref !== "#videos" ? currentVideoObj.sectionHref : "#curriculum");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    theaterCatTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        theaterCatTabs.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeFilter = btn.dataset.vcat;
        renderPlaylist();
        if (filteredList.length && !filteredList.some((v) => v.id === currentVideoObj.id)) {
          loadTheaterVideo(filteredList[0], false);
        }
      });
    });

    selectTheaterVideoById = (vid) => {
      const found = videos.find((v) => v.id === vid);
      if (!found) return;
      if (activeFilter !== "all" && found.stageKey !== activeFilter) {
        activeFilter = "all";
        theaterCatTabs.forEach((b) => b.classList.toggle("is-active", b.dataset.vcat === "all"));
        renderPlaylist();
      }
      loadTheaterVideo(found, true);
      const sec = $("#videos");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    renderPlaylist();
    loadTheaterVideo(videos[0], false);

    // --- 2) Inline Lab Videos (inside each of the 5 Labs) ---
    const labMeta = {
      "lab-2d": { heading: "Lab 01 関連解説動画（全3本）", sub: "線形写像・行列積の合成・固有ベクトルの幾何学を動画で確認" },
      "lab-rref": { heading: "Lab 02 関連解説動画（全2本）", sub: "掃き出し法 (RREF)・階数・4つの基本部分空間の対応を可視化" },
      "lab-calc3": { heading: "Lab 03 関連解説動画（全3本）", sub: "グラム＝シュミット QR分解・スペクトル定理・二次形式と正定値性" },
      "lab-ls-pca": { heading: "Lab 04 関連解説動画（全2本）", sub: "最小二乗法の直交射影と主成分分析 (PCA) の違いを動画で比較" },
      "lab-svd": { heading: "Lab 05 関連解説動画（全2本）", sub: "SVD 回転→伸縮→回転の幾何学とエッカート＝ヤング低ランク圧縮" }
    };

    $$(".inline-videos[data-video-lab]").forEach((slot) => {
      const labKey = slot.dataset.videoLab;
      const list = videos.filter((v) => Array.isArray(v.labTargets) && v.labTargets.includes(labKey));
      if (!list.length) return;
      const meta = labMeta[labKey] || { heading: "関連解説動画", sub: "" };
      const gridClass = list.length === 3 ? "video-grid is-3col" : list.length === 1 ? "video-grid is-1col" : "video-grid";
      slot.innerHTML = `
        <div class="inline-videos-head">
          <h4 class="inline-videos-title">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <span>${escapeHtml(meta.heading)}</span>
          </h4>
          <span class="inline-videos-sub">${escapeHtml(meta.sub)}</span>
        </div>
        <div class="${gridClass}">${list.map(buildVideoCardHTML).join("")}</div>`;
      wireVideoCardsIn(slot);
    });

    // --- 3) Inline Reference & Quiz Prep Videos ---
    const groupConfig = {
      reference: {
        heading: "定理マップ・分解・罠 解説動画（全3本）",
        sub: "正則行列の12同値定理・7大行列分解の使い分け・6大トラップを総整理",
        filter: (v) => v.stageKey === "stage-5"
      },
      quiz: {
        heading: "実戦演習の前に確認：6大トラップ総復習動画（1本）",
        sub: "試験・実装で最も誤答が多い6つの罠と反例を28秒で総点検",
        filter: (v) => v.chapter === "quiz"
      }
    };

    $$(".inline-videos[data-video-group]").forEach((slot) => {
      const grp = groupConfig[slot.dataset.videoGroup];
      if (!grp) return;
      const list = videos.filter(grp.filter);
      if (!list.length) return;
      const gridClass = list.length === 3 ? "video-grid is-3col" : list.length === 1 ? "video-grid is-1col" : "video-grid";
      slot.innerHTML = `
        <div class="inline-videos-head">
          <h3 class="inline-videos-title">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <span>${escapeHtml(grp.heading)}</span>
          </h3>
          <span class="inline-videos-sub">${escapeHtml(grp.sub)}</span>
        </div>
        <div class="${gridClass}">${list.map(buildVideoCardHTML).join("")}</div>`;
      wireVideoCardsIn(slot);
    });
  }

  /* ------------------------------------------------------------------------
     6. Site-Wide Quick Search Modal (/ or Ctrl+K)
     ------------------------------------------------------------------------ */
  function initSearchModal(qgApi) {
    const backdrop = $("#search-modal-backdrop");
    const input = $("#search-modal-input");
    const results = $("#search-modal-results");
    const openBtn = $("#open-search-btn");
    const closeBtn = $("#close-search-btn");
    if (!backdrop || !input || !results) return;

    function buildIndex() {
      const idx = [];
      (DATA.VIDEOS || []).forEach((v) => {
        idx.push({
          kind: `動画 ${v.num}`,
          title: `▶ ${v.title}`,
          snippet: `${v.chapterLabel} · ${v.formula}`,
          haystack: `動画 video ${v.num} ${v.title} ${v.chapterLabel} ${v.desc} ${v.formula}`.toLowerCase(),
          action: () => { if (typeof selectTheaterVideoById === "function") selectTheaterVideoById(v.id); }
        });
      });
      DATA.CHAPTERS.forEach((ch) => {
        idx.push({
          kind: `第${parseInt(ch.num, 10)}章`,
          title: ch.title,
          snippet: ch.summary,
          haystack: `${ch.title} ${ch.enTitle} ${ch.summary} ${ch.keywords.join(" ")}`.toLowerCase(),
          action: () => { if (openChapterFn) openChapterFn(ch.id); }
        });
      });
      DATA.DECOMPOSITIONS.forEach((d) => {
        idx.push({
          kind: "行列分解",
          title: `${d.name} (${d.en})`,
          snippet: `${d.target} — ${d.uses}`,
          haystack: `${d.name} ${d.en} ${d.target} ${d.geometry} ${d.uses}`.toLowerCase(),
          action: () => { const el = $("#reference"); if (el) el.scrollIntoView({ behavior: "smooth" }); }
        });
      });
      DATA.GLOSSARY.forEach((g) => {
        idx.push({
          kind: "用語辞典",
          title: `${g.term} (${g.en})`,
          snippet: g.def,
          haystack: `${g.term} ${g.en} ${g.cat} ${g.def}`.toLowerCase(),
          action: () => {
            if (qgApi) qgApi.setGlossaryQuery(g.term);
            const el = $("#quiz-glossary");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }
        });
      });
      return idx;
    }

    const index = buildIndex();

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      const matched = q
        ? index.filter((item) => item.haystack.includes(q)).slice(0, 14)
        : index.slice(0, 8);

      results.innerHTML = "";
      if (matched.length === 0) {
        results.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:0.88rem;">該当する動画・章・定理・用語が見つかりませんでした。</div>`;
        return;
      }
      matched.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-result-item";
        btn.innerHTML = `
          <div class="search-result-head">
            <span class="search-result-kind">${item.kind}</span>
            <span class="search-result-title">${item.title}</span>
          </div>
          <div class="search-result-snippet">${item.snippet}</div>
        `;
        btn.addEventListener("click", () => {
          closeModal();
          item.action();
        });
        results.appendChild(btn);
      });
    }

    function openModal() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }
    function closeModal() {
      backdrop.hidden = true;
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      const inField = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement && document.activeElement.tagName) || "");
      if (((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !inField)) && backdrop.hidden) {
        e.preventDefault();
        openModal();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Global Visitor Counter (Abacus API + Daily Dedup + Personal Counter)
     ------------------------------------------------------------------------ */
  function initVisitorCounter() {
    const headerCountEl = $("#header-visitor-count");
    const footerCountEl = $("#footer-visitor-count");
    const personalEl = $("#personal-visit-count");
    const statusDot = $("#vc-status-dot");
    const statusNote = $("#vc-status-note");

    // 1) Personal browser visit count (increment once per session)
    let personalVisits = 1;
    try {
      const prev = parseInt(window.localStorage.getItem(PERSONAL_VISIT_STORAGE) || "0", 10);
      const validPrev = Number.isFinite(prev) && prev >= 0 ? prev : 0;
      const alreadyInSession = window.sessionStorage.getItem(SESSION_VISIT_FLAG) === "1";
      personalVisits = alreadyInSession ? Math.max(1, validPrev) : validPrev + 1;
      if (!alreadyInSession) {
        window.localStorage.setItem(PERSONAL_VISIT_STORAGE, String(personalVisits));
        window.sessionStorage.setItem(SESSION_VISIT_FLAG, "1");
      }
    } catch (_) {
      personalVisits = 1;
    }
    if (personalEl) personalEl.textContent = personalVisits.toLocaleString("ja-JP");

    function renderGlobalCount(num, isLive, noteText) {
      const formatted = Math.max(1, Math.floor(num)).toLocaleString("ja-JP");
      if (headerCountEl) headerCountEl.textContent = formatted;
      if (footerCountEl) footerCountEl.textContent = formatted;
      if (statusDot) statusDot.classList.toggle("is-fallback", !isLive);
      if (statusNote) statusNote.textContent = noteText;
    }

    // 2) Global counter via Abacus API (once per browser per day on public domain)
    const now = new Date();
    const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    let lastDay = null;
    let cachedCount = null;
    try {
      lastDay = window.localStorage.getItem(VISITOR_DAY_STORAGE);
      const rawCache = parseInt(window.localStorage.getItem(VISITOR_LAST_COUNT_STORAGE) || "", 10);
      if (Number.isFinite(rawCache) && rawCache > 0) cachedCount = rawCache;
    } catch (_) {
      lastDay = null;
    }

    const isLocalHost =
      !/^https?:$/.test(window.location.protocol) ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const alreadyCountedToday = lastDay === today;

    function applyFallback() {
      const fallbackVal = cachedCount ? Math.max(cachedCount, personalVisits) : personalVisits;
      renderGlobalCount(
        fallbackVal,
        false,
        isLocalHost ? "ローカル環境（公開後に全体集計）" : "オフライン記録（ローカル表示）"
      );
    }

    if (typeof window.fetch !== "function" || !/^https?:$/.test(window.location.protocol)) {
      applyFallback();
      return;
    }

    function callAbacus(mode) {
      const url = `${VISITOR_API_BASE}/${mode}/${VISITOR_NAMESPACE}/${VISITOR_KEY}`;
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 7000) : 0;

      return window
        .fetch(url, {
          cache: "no-store",
          credentials: "omit",
          signal: controller ? controller.signal : undefined
        })
        .then((res) => {
          if (res.status === 404 && mode === "get" && !isLocalHost) {
            return callAbacus("hit");
          }
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((payload) => {
          if (!payload || typeof payload !== "object") return;
          const raw = payload.value;
          const n = Number(raw);
          if (!Number.isFinite(n) || n < 0) {
            applyFallback();
            return;
          }
          const displayNum = Math.max(1, Math.floor(n));
          renderGlobalCount(
            displayNum,
            true,
            isLocalHost ? "全体集計（ローカル閲覧は非加算）" : "全訪問者リアルタイム集計"
          );
          try {
            window.localStorage.setItem(VISITOR_LAST_COUNT_STORAGE, String(displayNum));
            if (mode === "hit" && !alreadyCountedToday) {
              window.localStorage.setItem(VISITOR_DAY_STORAGE, today);
            }
          } catch (_) {}
        })
        .catch(() => {
          applyFallback();
        })
        .finally(() => {
          if (timer) window.clearTimeout(timer);
        });
    }

    const initialMode = isLocalHost || alreadyCountedToday ? "get" : "hit";
    callAbacus(initialMode);
  }

  /* ------------------------------------------------------------------------
     Bootstrap on DOMContentLoaded
     ------------------------------------------------------------------------ */
  function boot() {
    initThemeAndNav();
    initCurriculum();
    initVideos();
    initLabTabs();
    initReferenceSection();
    const qgApi = initQuizAndGlossary();
    initSearchModal(qgApi);
    initVisitorCounter();

    // Initialize interactive canvas laboratories
    LABS.initHeroStage(registerRedraw);
    LABS.initLab2D(registerRedraw);
    LABS.initLabRREF();
    LABS.initLabCalc3();
    LABS.initLabLSPCA(registerRedraw);
    LABS.initLabSVD(registerRedraw);

    // Ensure KaTeX runs on full document once deferred scripts finish loading
    renderMath(document.body);
    window.addEventListener("load", () => {
      renderMath(document.body);
      redrawAllCanvases();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
