(function () {
  const SAVE_KEY = "db_quest_save_v1";
  const chapters = window.DBQuest.chapters || [];
  const bossExam = window.DBQuest.bossExam;
  const labs = window.DBQuest.labs || {};

  // ---------- Persistent State ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      xp: 0,
      masteredGuides: {}, // { guideId: true }
      chapterStars: {},   // { chId: 0..3 }
      chapterBest: {},    // { chId: scorePct }
      bossBest: null,
      mistakes: {}        // { qId: { q, chTitle } }
    };
  }

  let state = loadState();
  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (e) {}
    updateHUD();
  }

  // ---------- Runtime Navigation State ----------
  let view = "map";         // map | level | boss
  let activeChId = 1;
  let activeTab = "guide";  // guide | lab | quiz
  let openAccordions = {};  // { guideId: boolean }
  let quizSession = null;
  let bossTimer = null;

  const mainEl = document.getElementById("main-view");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const toastEl = document.getElementById("toast");

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.add("hidden"), 2600);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function totalGuidesCount() {
    return chapters.reduce((acc, c) => acc + c.guides.length, 0);
  }

  function masteredCount() {
    return Object.keys(state.masteredGuides).filter(k => state.masteredGuides[k]).length;
  }

  function totalStars() {
    return chapters.reduce((acc, c) => acc + (state.chapterStars[c.id] || 0), 0);
  }

  function updateHUD() {
    document.getElementById("hud-mastered").textContent = `${masteredCount()}/${totalGuidesCount()}`;
    document.getElementById("hud-stars").textContent = `${totalStars()}/${chapters.length * 3}`;
    document.getElementById("hud-xp").textContent = state.xp;
    document.getElementById("hud-mistakes-count").textContent = Object.keys(state.mistakes).length;
  }

  function stopBossTimer() {
    if (bossTimer) {
      clearInterval(bossTimer);
      bossTimer = null;
    }
  }

  // ---------- Render Router ----------
  function render() {
    stopBossTimer();
    updateHUD();
    if (view === "map") renderWorldMap();
    else if (view === "level") renderLevelView();
    else if (view === "boss") renderBossView();
  }

  // ---------- 1. World Map View ----------
  function renderWorldMap() {
    const totalG = totalGuidesCount();
    const mG = masteredCount();
    const pct = totalG ? Math.round(((mG / totalG) * 0.5 + (totalStars() / (chapters.length * 3)) * 0.5) * 100) : 0;

    mainEl.innerHTML = `
      <section class="hero-banner">
        <div>
          <span class="hero-tag">🎮 零基础也能通关的数据库原理复习冒险</span>
          <h1>欢迎来到《数据迷宫 · DB Quest》</h1>
          <p>严格按你的期末考纲拆解为 <strong>7 大主题关卡 + 1 座全真模拟 Boss 殿堂</strong>。每关自带「生活类比精讲」「动态原理示意图/实验室」「四大题型实战闯关」，边玩边把考点刻进脑子！</p>
          <div class="hero-steps">
            <span class="hero-step-chip">① 展开零基础精讲图鉴</span>
            <span class="hero-step-chip">② 动手玩交互原理示意图</span>
            <span class="hero-step-chip">③ 闯关刷透选/填/判/应用题</span>
            <span class="hero-step-chip">④ 挑战 Boss 全真模拟</span>
          </div>
        </div>
        <div class="progress-card">
          <div class="progress-head">
            <strong>总体通关进度</strong>
            <strong style="color:var(--primary);font-size:20px;">${pct}%</strong>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);display:flex;justify-content:space-between;">
            <span>已掌握精讲：${mG} / ${totalG}</span>
            <span>关卡星数：${totalStars()} / ${chapters.length * 3} ⭐</span>
          </div>
          <div class="exam-types-row">
            <span class="pill">选择题</span>
            <span class="pill pill-green">填空题</span>
            <span class="pill pill-amber">判断题</span>
            <span class="pill pill-purple">应用 / SQL大题</span>
          </div>
        </div>
      </section>

      <section class="world-map-grid">
        ${chapters.map(ch => {
          const stars = state.chapterStars[ch.id] || 0;
          const starStr = "★".repeat(stars) + "☆".repeat(3 - stars);
          const chMastered = ch.guides.filter(g => state.masteredGuides[g.id]).length;
          return `
            <article class="chapter-card" style="--ch-color:${ch.color}" data-open-ch="${ch.id}">
              <div class="chapter-card-top">
                <span class="chapter-num">${ch.icon} ${ch.code}</span>
                <span class="chapter-stars" style="color:${stars ? '#fbbf24' : '#475569'}">${starStr}</span>
              </div>
              <h2>${ch.title}</h2>
              <p class="chapter-subtitle">${ch.subtitle}</p>
              <div class="chapter-tags">
                ${ch.tags.map(t => `<span class="chapter-tag">${t}</span>`).join("")}
              </div>
              <div class="chapter-card-foot">
                <span>📘 精讲 ${chMastered}/${ch.guides.length} · ⚔️ ${ch.questions.length} 题</span>
                <span style="color:${ch.color};font-weight:700;">进入关卡 →</span>
              </div>
            </article>
          `;
        }).join("")}

        <!-- Boss Hall Card -->
        <article class="chapter-card chapter-boss-card" style="--ch-color:#c084fc" id="card-open-boss">
          <div class="chapter-card-top">
            <span class="chapter-num">👑 FINAL BOSS</span>
            <span class="pill pill-purple">${state.bossBest !== null ? `最高 ${state.bossBest}%` : '未挑战'}</span>
          </div>
          <h2>终极殿堂：期末全真模拟考场</h2>
          <p class="chapter-subtitle">融合全部 7 章高频压轴题（选择 + 判断 + 填空 + SQL/视图/触发器/授权综合应用大题），限时 25 分钟自动批改并生成薄弱章诊断！</p>
          <div class="chapter-tags">
            <span class="chapter-tag">12道精选全真题</span>
            <span class="chapter-tag">自动判分</span>
            <span class="chapter-tag">薄弱章诊断</span>
          </div>
          <div class="chapter-card-foot">
            <span>⚔️ 综合检验复习成果</span>
            <span style="color:#e9d5ff;font-weight:700;">开启 Boss 战 →</span>
          </div>
        </article>
      </section>
    `;

    mainEl.querySelectorAll("[data-open-ch]").forEach(card => {
      card.onclick = () => {
        activeChId = Number(card.dataset.openCh);
        activeTab = "guide";
        quizSession = null;
        // Default open first guide of the chapter
        const ch = chapters.find(c => c.id === activeChId);
        if (ch && ch.guides[0]) openAccordions[ch.guides[0].id] = true;
        view = "level";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
    });

    document.getElementById("card-open-boss").onclick = () => startBossExam();
  }

  // ---------- 2. Level View ----------
  function renderLevelView() {
    const ch = chapters.find(c => c.id === activeChId);
    if (!ch) return;
    const chIdx = chapters.findIndex(c => c.id === activeChId);
    const prevCh = chapters[chIdx - 1];
    const nextCh = chapters[chIdx + 1];

    mainEl.innerHTML = `
      <div class="level-header" style="border-left:4px solid ${ch.color};">
        <div class="level-header-left">
          <button class="btn btn-ghost btn-sm" id="btn-back-map">← 返回地图</button>
          <div class="level-title-group">
            <h1>${ch.icon} ${ch.title}</h1>
            <p>${ch.summary}</p>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${prevCh ? `<button class="btn btn-ghost btn-sm" id="btn-prev-ch">← 上一关</button>` : ""}
          ${nextCh ? `<button class="btn btn-ghost btn-sm" id="btn-next-ch">下一关 →</button>` : ""}
        </div>
      </div>

      <div class="level-tabs">
        <button class="level-tab ${activeTab === 'guide' ? 'active' : ''}" data-tab="guide">📖 1. 零基础展开精讲 (${ch.guides.length})</button>
        <button class="level-tab ${activeTab === 'lab' ? 'active' : ''}" data-tab="lab">🔬 2. 交互式原理示意图 & 实验室</button>
        <button class="level-tab ${activeTab === 'quiz' ? 'active' : ''}" data-tab="quiz">⚔️ 3. 关卡实战试炼 (${ch.questions.length}题)</button>
      </div>

      <div id="tab-content"></div>
    `;

    document.getElementById("btn-back-map").onclick = () => { view = "map"; render(); };
    if (prevCh) document.getElementById("btn-prev-ch").onclick = () => { activeChId = prevCh.id; activeTab = "guide"; quizSession = null; openAccordions[prevCh.guides[0].id] = true; render(); };
    if (nextCh) document.getElementById("btn-next-ch").onclick = () => { activeChId = nextCh.id; activeTab = "guide"; quizSession = null; openAccordions[nextCh.guides[0].id] = true; render(); };

    mainEl.querySelectorAll("[data-tab]").forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.dataset.tab;
        renderLevelView();
      };
    });

    const contentEl = document.getElementById("tab-content");
    if (activeTab === "guide") renderGuideTab(contentEl, ch);
    else if (activeTab === "lab") renderLabTab(contentEl, ch);
    else if (activeTab === "quiz") renderQuizTab(contentEl, ch);
  }

  // ---------- Tab 1: Expandable Zero-Foundation Guide ----------
  function renderGuideTab(container, ch) {
    container.innerHTML = `
      <div class="guide-toolbar">
        <div style="font-size:13.5px;color:var(--text-muted);">
          💡 建议按顺序点开每一条知识点，先看【零基础类比】再记【口诀与避坑】，学完点击「标记已掌握」赚 XP！
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-ghost btn-sm" id="btn-expand-all">全部展开</button>
          <button class="btn btn-ghost btn-sm" id="btn-collapse-all">全部收起</button>
          <button class="btn btn-primary btn-sm" id="btn-goto-lab">去做交互实验 →</button>
        </div>
      </div>

      <div class="accordion-list">
        ${ch.guides.map((g, idx) => {
          const isOpen = !!openAccordions[g.id];
          const isMastered = !!state.masteredGuides[g.id];
          return `
            <div class="acc-item ${isOpen ? 'open' : ''} ${isMastered ? 'mastered' : ''}">
              <button class="acc-head" data-toggle-acc="${g.id}">
                <div class="acc-head-left">
                  <span class="acc-index">${isMastered ? '✓' : idx + 1}</span>
                  <span class="acc-title">${g.title}</span>
                  ${(g.examTypes || []).map(t => `<span class="pill">${t}</span>`).join("")}
                  ${isMastered ? `<span class="pill pill-green">已掌握</span>` : ""}
                </div>
                <span class="acc-chevron">▼</span>
              </button>
              <div class="acc-body">
                ${g.analogy ? `<div class="analogy-box"><strong>🌱 零基础生活类比：</strong>${escapeHtml(g.analogy)}</div>` : ""}
                ${g.cards ? `
                  <div class="detail-grid">
                    ${g.cards.map(c => `
                      <div class="detail-card">
                        <h4>${escapeHtml(c.h)}</h4>
                        <div style="white-space:pre-line;color:#cbd5e1;">${escapeHtml(c.p)}</div>
                      </div>
                    `).join("")}
                  </div>
                ` : ""}
                ${g.code ? `<pre class="code-block">${escapeHtml(g.code)}</pre>` : ""}
                ${g.mnemonic ? `<div class="mnemonic-box"><strong>🎵 记忆口诀：</strong><span style="white-space:pre-line;">${escapeHtml(g.mnemonic)}</span></div>` : ""}
                ${g.trap ? `<div class="trap-box"><strong>⚠️ 考试避坑提醒：</strong>${escapeHtml(g.trap)}</div>` : ""}
                <div class="acc-footer">
                  <button class="btn btn-sm ${isMastered ? 'btn-ghost' : 'btn-success'}" data-master="${g.id}">
                    ${isMastered ? '✅ 已掌握（点击取消）' : '✅ 我懂了！标记已掌握 (+20 XP)'}
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll("[data-toggle-acc]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.toggleAcc;
        openAccordions[id] = !openAccordions[id];
        renderGuideTab(container, ch);
      };
    });

    container.querySelectorAll("[data-master]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.master;
        if (state.masteredGuides[id]) {
          delete state.masteredGuides[id];
          showToast("已取消掌握标记");
        } else {
          state.masteredGuides[id] = true;
          state.xp += 20;
          showToast("🎉 知识点已掌握！XP +20");
        }
        saveState();
        renderGuideTab(container, ch);
      };
    });

    document.getElementById("btn-expand-all").onclick = () => {
      ch.guides.forEach(g => openAccordions[g.id] = true);
      renderGuideTab(container, ch);
    };
    document.getElementById("btn-collapse-all").onclick = () => {
      ch.guides.forEach(g => openAccordions[g.id] = false);
      renderGuideTab(container, ch);
    };
    document.getElementById("btn-goto-lab").onclick = () => {
      activeTab = "lab";
      renderLevelView();
    };
  }

  // ---------- Tab 2: Interactive Diagram / Lab ----------
  function renderLabTab(container, ch) {
    container.innerHTML = `
      <div id="lab-mount"></div>
      <div style="text-align:right;margin-top:16px;">
        <button class="btn btn-primary" id="btn-lab-to-quiz">原理全看懂了！进入本关实战试炼 ⚔️ →</button>
      </div>
    `;
    const mount = document.getElementById("lab-mount");
    if (labs[ch.id]) labs[ch.id](mount);
    document.getElementById("btn-lab-to-quiz").onclick = () => {
      activeTab = "quiz";
      renderLevelView();
    };
  }

  // ---------- Tab 3 & Boss: Unified Quiz Engine ----------
  function initQuizSession(questions, mode, chId, title) {
    quizSession = {
      mode, // "chapter" | "boss"
      chId,
      title,
      questions,
      index: 0,
      hearts: 3,
      correctCount: 0,
      answered: false,
      userAnswer: null,
      isCorrect: false,
      records: [], // { q, correct }
      finished: false,
      secondsLeft: mode === "boss" ? bossExam.timeLimitMinutes * 60 : null
    };
  }

  function gradeQuestion(q, userVal) {
    if (q.type === "choice") {
      return Number(userVal) === q.answer;
    }
    if (q.type === "judge") {
      return Boolean(userVal) === q.answer;
    }
    if (q.type === "fill") {
      const clean = String(userVal || "").trim().toLowerCase().replace(/\s+/g, " ");
      return q.answers.some(ans => clean === ans.trim().toLowerCase().replace(/\s+/g, " "));
    }
    if (q.type === "essay") {
      const text = String(userVal || "").toLowerCase();
      if (!text.trim()) return false;
      // Check how many keyword groups are hit (require at least 65% of groups)
      let hit = 0;
      for (const grp of q.keywords) {
        const allIn = grp.every(kw => text.includes(kw.toLowerCase()));
        if (allIn) hit++;
      }
      return hit >= Math.ceil(q.keywords.length * 0.65);
    }
    return false;
  }

  function renderQuizTab(container, ch) {
    if (!quizSession || quizSession.mode !== "chapter" || quizSession.chId !== ch.id) {
      initQuizSession(ch.questions, "chapter", ch.id, ch.title);
    }
    renderQuizArena(container);
  }

  function startBossExam() {
    initQuizSession(bossExam.questions, "boss", null, bossExam.title);
    view = "boss";
    render();
  }

  function renderBossView() {
    if (!quizSession || quizSession.mode !== "boss") {
      initQuizSession(bossExam.questions, "boss", null, bossExam.title);
    }
    mainEl.innerHTML = `
      <div class="level-header" style="border-left:4px solid #c084fc;">
        <div class="level-header-left">
          <button class="btn btn-ghost btn-sm" id="btn-boss-back">← 退出考场</button>
          <div class="level-title-group">
            <h1>${bossExam.title}</h1>
            <p>${bossExam.subtitle}</p>
          </div>
        </div>
        <div class="hud-pill" id="boss-timer-pill">⏱️ 剩余时间：<strong id="boss-timer-text">--:--</strong></div>
      </div>
      <div id="boss-arena"></div>
    `;
    document.getElementById("btn-boss-back").onclick = () => { view = "map"; render(); };
    renderQuizArena(document.getElementById("boss-arena"));

    // Start countdown
    if (!quizSession.finished) {
      updateTimerText();
      bossTimer = setInterval(() => {
        if (!quizSession || quizSession.finished) { stopBossTimer(); return; }
        quizSession.secondsLeft = Math.max(0, quizSession.secondsLeft - 1);
        updateTimerText();
        if (quizSession.secondsLeft === 0) {
          quizSession.finished = true;
          stopBossTimer();
          renderQuizArena(document.getElementById("boss-arena"));
        }
      }, 1000);
    }
  }

  function updateTimerText() {
    const el = document.getElementById("boss-timer-text");
    if (!el || !quizSession) return;
    const m = String(Math.floor(quizSession.secondsLeft / 60)).padStart(2, "0");
    const s = String(quizSession.secondsLeft % 60).padStart(2, "0");
    el.textContent = `${m}:${s}`;
  }

  function renderQuizArena(container) {
    const s = quizSession;
    if (s.finished) {
      const total = s.questions.length;
      const pct = Math.round((s.correctCount / total) * 100);
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;

      // Save progress once
      if (!s._saved) {
        s._saved = true;
        if (s.mode === "chapter") {
          state.chapterStars[s.chId] = Math.max(state.chapterStars[s.chId] || 0, stars);
          state.chapterBest[s.chId] = Math.max(state.chapterBest[s.chId] || 0, pct);
          state.xp += stars * 20;
        } else {
          state.bossBest = Math.max(state.bossBest || 0, pct);
          state.xp += pct >= 80 ? 100 : 30;
        }
        saveState();
      }

      // Per-chapter diagnosis for Boss Exam
      let diagHTML = "";
      if (s.mode === "boss") {
        const byCh = {};
        s.records.forEach(r => {
          const cid = r.q.ch || 1;
          byCh[cid] = byCh[cid] || { ok: 0, total: 0 };
          byCh[cid].total++;
          if (r.correct) byCh[cid].ok++;
        });
        diagHTML = `
          <div style="text-align:left;max-width:680px;margin:18px auto 0;">
            <h4 style="margin:0 0 8px;">📊 各章节薄弱点诊断</h4>
            <table class="data-table">
              <tr><th>章节</th><th>得分率</th><th>建议</th></tr>
              ${Object.keys(byCh).sort((a,b)=>a-b).map(cid => {
                const chObj = chapters.find(c => c.id === Number(cid));
                const d = byCh[cid];
                const cp = Math.round((d.ok / d.total) * 100);
                return `<tr>
                  <td>${chObj ? chObj.title : '第'+cid+'章'}</td>
                  <td><strong>${d.ok}/${d.total} (${cp}%)</strong></td>
                  <td>${cp === 100 ? '✅ 稳健掌握' : '⚠️ 建议回到该关重看精讲与实验'}</td>
                </tr>`;
              }).join("")}
            </table>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="quiz-arena result-panel">
          <div class="result-stars">${"⭐".repeat(stars)}${"☆".repeat(3 - stars)}</div>
          <div class="result-score">${pct} 分</div>
          <p style="color:var(--text-muted);margin:6px 0 14px;">
            答对 <strong>${s.correctCount} / ${total}</strong> 题 · 错题已自动收录进右上角「📕 错题本」
          </p>
          ${diagHTML}
          <div style="display:flex;justify-content:center;gap:10px;margin-top:20px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="btn-retry-quiz">🔄 再战一次</button>
            <button class="btn btn-ghost" id="btn-res-map">🗺️ 返回世界地图</button>
            ${s.mode === "chapter" && s.chId < chapters.length ? `<button class="btn btn-success" id="btn-res-next">前往下一关 →</button>` : ""}
          </div>
        </div>
      `;

      document.getElementById("btn-retry-quiz").onclick = () => {
        if (s.mode === "boss") startBossExam();
        else {
          const ch = chapters.find(c => c.id === s.chId);
          initQuizSession(ch.questions, "chapter", ch.id, ch.title);
          renderQuizArena(container);
        }
      };
      document.getElementById("btn-res-map").onclick = () => { view = "map"; render(); };
      const nextBtn = document.getElementById("btn-res-next");
      if (nextBtn) {
        nextBtn.onclick = () => {
          activeChId = s.chId + 1;
          activeTab = "guide";
          quizSession = null;
          openAccordions[chapters.find(c => c.id === activeChId).guides[0].id] = true;
          render();
        };
      }
      return;
    }

    const q = s.questions[s.index];
    const typeLabel = {
      choice: { text: "选择题", cls: "" },
      judge: { text: "判断题", cls: "pill-amber" },
      fill: { text: "填空题", cls: "pill-green" },
      essay: { text: "应用 / 代码大题", cls: "pill-purple" }
    }[q.type];

    let inputHTML = "";
    if (q.type === "choice") {
      const letters = ["A", "B", "C", "D"];
      inputHTML = `<div class="q-options">
        ${q.options.map((opt, i) => {
          let cls = "";
          if (s.answered) {
            if (i === q.answer) cls = "correct";
            else if (i === s.userAnswer) cls = "wrong";
          } else if (s.userAnswer === i) {
            cls = "selected";
          }
          return `<button class="opt-btn ${cls}" data-opt="${i}" ${s.answered ? "disabled" : ""}>
            <span class="opt-key">${letters[i]}.</span>
            <span>${escapeHtml(opt)}</span>
          </button>`;
        }).join("")}
      </div>`;
    } else if (q.type === "judge") {
      const opts = [{ v: true, label: "正确（✓）" }, { v: false, label: "错误（✕）" }];
      inputHTML = `<div class="q-options" style="grid-template-columns:1fr 1fr;">
        ${opts.map(o => {
          let cls = "";
          if (s.answered) {
            if (o.v === q.answer) cls = "correct";
            else if (o.v === s.userAnswer) cls = "wrong";
          } else if (s.userAnswer === o.v) {
            cls = "selected";
          }
          return `<button class="opt-btn ${cls}" data-judge="${o.v}" ${s.answered ? "disabled" : ""}>
            <span class="opt-key">${o.v ? "✓" : "✕"}</span>
            <span>${o.label}</span>
          </button>`;
        }).join("")}
      </div>`;
    } else if (q.type === "fill") {
      inputHTML = `
        <input type="text" class="fill-input" id="q-fill-input" placeholder="${escapeHtml(q.placeholder || '请输入答案...')}"
          value="${escapeHtml(s.userAnswer || '')}" ${s.answered ? "disabled" : ""} />
      `;
    } else if (q.type === "essay") {
      inputHTML = `
        <textarea class="essay-input" id="q-essay-input" placeholder="可手动输入答案，或点击下方「快捷积木块」拼装关键语句..." ${s.answered ? "disabled" : ""}>${escapeHtml(s.userAnswer || '')}</textarea>
        ${!s.answered && q.tokens ? `
          <div style="margin-top:8px;font-size:12px;color:var(--text-muted);">🧩 快捷拼装积木块（点击自动追加到答题框，方便手机/速刷）：</div>
          <div class="token-bank">
            ${q.tokens.map((tk, idx) => `<button type="button" class="token-chip" data-tok="${idx}">${escapeHtml(tk)}</button>`).join("")}
          </div>
        ` : ""}
      `;
    }

    container.innerHTML = `
      <div class="quiz-arena">
        <div class="quiz-status-bar">
          <div>
            <strong>第 ${s.index + 1} / ${s.questions.length} 题</strong>
            <span style="color:var(--text-muted);margin-left:10px;">已答对：${s.correctCount}</span>
          </div>
          <div class="hearts" title="护盾值（答错会扣1格，归零仍可继续学习不劝退）">
            ${"❤️".repeat(Math.max(0, s.hearts))}${"🖤".repeat(Math.max(0, 3 - s.hearts))}
          </div>
        </div>

        <div class="q-meta">
          <span class="pill ${typeLabel.cls}">${typeLabel.text}</span>
          <span class="pill">${escapeHtml(q.tag)}</span>
        </div>

        <div class="q-stem">${escapeHtml(q.stem)}</div>
        ${inputHTML}

        ${s.answered ? `
          <div class="feedback-box ${s.isCorrect ? 'ok' : 'bad'}">
            <div style="font-weight:800;margin-bottom:6px;">
              ${s.isCorrect ? '🎉 回答正确！+15 XP' : '💡 回答有误（已加入错题本，仔细看解析！）'}
            </div>
            ${q.type === 'fill' && !s.isCorrect ? `<div style="margin-bottom:6px;"><strong>标准答案：</strong><span class="mono" style="color:#6ee7b7;">${escapeHtml(q.answers[0])}</span></div>` : ""}
            ${q.type === 'essay' ? `<div style="margin-bottom:8px;"><strong>📋 标准参考答案：</strong><pre class="code-block" style="margin:6px 0;">${escapeHtml(q.sampleAnswer)}</pre></div>` : ""}
            <div><strong>🔍 详细解析：</strong><span style="white-space:pre-line;">${escapeHtml(q.explain)}</span></div>
          </div>
        ` : ""}

        <div class="quiz-actions">
          <div style="font-size:12.5px;color:var(--text-muted);">
            ${!s.answered ? '作答后点击「提交判定」查看详细解析' : '点击右侧进入下一题'}
          </div>
          <div style="display:flex;gap:8px;">
            ${!s.answered
              ? `<button class="btn btn-primary" id="btn-submit-q">⚔️ 提交判定</button>`
              : `<button class="btn btn-success" id="btn-next-q">${s.index + 1 < s.questions.length ? '下一题 →' : '查看本关战绩 🏆'}</button>`
            }
          </div>
        </div>
      </div>
    `;

    // Bind options
    container.querySelectorAll("[data-opt]").forEach(btn => {
      btn.onclick = () => {
        s.userAnswer = Number(btn.dataset.opt);
        renderQuizArena(container);
      };
    });
    container.querySelectorAll("[data-judge]").forEach(btn => {
      btn.onclick = () => {
        s.userAnswer = btn.dataset.judge === "true";
        renderQuizArena(container);
      };
    });
    const fillInput = document.getElementById("q-fill-input");
    if (fillInput) {
      fillInput.oninput = (e) => { s.userAnswer = e.target.value; };
      fillInput.onkeydown = (e) => { if (e.key === "Enter") document.getElementById("btn-submit-q")?.click(); };
    }
    const essayInput = document.getElementById("q-essay-input");
    if (essayInput) {
      essayInput.oninput = (e) => { s.userAnswer = e.target.value; };
      container.querySelectorAll("[data-tok]").forEach(btn => {
        btn.onclick = () => {
          const tk = q.tokens[Number(btn.dataset.tok)];
          const cur = essayInput.value;
          essayInput.value = cur ? cur + "\n" + tk : tk;
          s.userAnswer = essayInput.value;
        };
      });
    }

    const submitBtn = document.getElementById("btn-submit-q");
    if (submitBtn) {
      submitBtn.onclick = () => {
        if (s.userAnswer === null || s.userAnswer === "") {
          showToast("请先选择或填写答案！");
          return;
        }
        s.answered = true;
        s.isCorrect = gradeQuestion(q, s.userAnswer);
        s.records.push({ q, correct: s.isCorrect });
        if (s.isCorrect) {
          s.correctCount++;
          state.xp += s.mode === "boss" ? 20 : 15;
          // Remove from mistakes if previously wrong
          if (state.mistakes[q.id]) {
            delete state.mistakes[q.id];
          }
          saveState();
        } else {
          s.hearts = Math.max(0, s.hearts - 1);
          state.mistakes[q.id] = { q, chTitle: s.title };
          saveState();
        }
        renderQuizArena(container);
      };
    }

    const nextBtn = document.getElementById("btn-next-q");
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (s.index + 1 < s.questions.length) {
          s.index++;
          s.answered = false;
          s.userAnswer = null;
          s.isCorrect = false;
        } else {
          s.finished = true;
        }
        renderQuizArena(container);
      };
    }
  }

  // ---------- Modals: Mistakes & Cheat Sheet ----------
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    modalBackdrop.classList.add("hidden");
  }

  function openMistakesModal() {
    const list = Object.values(state.mistakes);
    if (!list.length) {
      openModal("📕 错题本", `<p style="color:var(--text-muted);text-align:center;padding:24px 0;">目前 0 道错题！去关卡实战试炼挑战一下，答错的题会自动收录在这里。</p>`);
      return;
    }
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span style="font-size:13px;color:var(--text-muted);">共 ${list.length} 道错题，重做答对会自动移出，也可手动移除。</span>
        <button class="btn btn-danger btn-sm" id="btn-clear-mistakes">清空错题本</button>
      </div>
      ${list.map(item => {
        const q = item.q;
        let ansStr = "";
        if (q.type === "choice") ansStr = ["A","B","C","D"][q.answer] + ". " + q.options[q.answer];
        else if (q.type === "judge") ansStr = q.answer ? "正确（✓）" : "错误（✕）";
        else if (q.type === "fill") ansStr = q.answers[0];
        else ansStr = q.sampleAnswer;
        return `
          <div class="detail-card" style="margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;">
              <span class="pill pill-rose">${escapeHtml(item.chTitle)} · ${escapeHtml(q.tag)}</span>
              <button class="btn btn-ghost btn-sm" data-rm-mistake="${q.id}">移出</button>
            </div>
            <div style="font-weight:700;margin-bottom:6px;white-space:pre-line;">${escapeHtml(q.stem)}</div>
            <div style="color:#6ee7b7;font-size:13px;white-space:pre-line;margin-bottom:4px;"><strong>答案：</strong>${escapeHtml(ansStr)}</div>
            <div style="color:#cbd5e1;font-size:13px;white-space:pre-line;"><strong>解析：</strong>${escapeHtml(q.explain)}</div>
          </div>
        `;
      }).join("")}
    `;
    openModal("📕 错题本", html);
    document.getElementById("btn-clear-mistakes").onclick = () => {
      state.mistakes = {};
      saveState();
      openMistakesModal();
    };
    modalBody.querySelectorAll("[data-rm-mistake]").forEach(btn => {
      btn.onclick = () => {
        delete state.mistakes[btn.dataset.rmMistake];
        saveState();
        openMistakesModal();
      };
    });
  }

  function openCheatSheetModal() {
    const html = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span style="font-size:13px;color:var(--text-muted);">考前 5 分钟必看口诀 & 高频坑点速查表</span>
        <button class="btn btn-ghost btn-sm" id="btn-reset-save">🗑️ 重置全部游戏进度</button>
      </div>
      ${chapters.map(ch => `
        <div class="detail-card" style="margin-bottom:10px;border-left:4px solid ${ch.color};">
          <h4>${ch.icon} ${ch.title}</h4>
          <ul style="margin:6px 0 0;padding-left:18px;font-size:13px;color:#cbd5e1;">
            ${ch.guides.map(g => `
              <li style="margin-bottom:5px;">
                <strong>${escapeHtml(g.title)}</strong>
                ${g.mnemonic ? `<br><span style="color:#e9d5ff;">🎵 ${escapeHtml(g.mnemonic.replace(/\n/g, ' | '))}</span>` : ""}
                ${g.trap ? `<br><span style="color:#fde68a;">⚠️ ${escapeHtml(g.trap)}</span>` : ""}
              </li>
            `).join("")}
          </ul>
        </div>
      `).join("")}
    `;
    openModal("🗺️ 考前 7 章黄金口诀总览", html);
    document.getElementById("btn-reset-save").onclick = () => {
      if (confirm("确定要清空所有星数、XP、已掌握标记和错题本重新开始吗？")) {
        localStorage.removeItem(SAVE_KEY);
        state = loadState();
        closeModal();
        view = "map";
        render();
        showToast("已重置全部进度");
      }
    };
  }

  // ---------- Global Events ----------
  document.getElementById("btn-home").onclick = () => { view = "map"; render(); };
  document.getElementById("btn-mistakes").onclick = openMistakesModal;
  document.getElementById("btn-cheatsheet").onclick = openCheatSheetModal;
  document.getElementById("btn-boss-exam").onclick = startBossExam;
  document.getElementById("modal-close").onclick = closeModal;
  modalBackdrop.onclick = (e) => { if (e.target === modalBackdrop) closeModal(); };

  // Boot!
  render();
})();
