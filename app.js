/* ==========================================================================
   電気電子工学アトラス (Electrical & Electronic Engineering Atlas)
   Application Logic: Theme, Navigation, Practical Tools, Quiz, Glossary, Search
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.EE_ATLAS_DATA;
  const SIMS = window.EE_ATLAS_SIMS;
  const THEME_KEY = "ee_atlas_theme_v1";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. Theme Toggle
     ------------------------------------------------------------------------ */
  function initTheme() {
    const btn = $("#theme-toggle");
    const icon = $("#theme-icon");
    const label = $("#theme-label");

    function applyTheme(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
      if (label) label.textContent = theme === "dark" ? "ライト" : "ダーク";
      try {
        window.localStorage.setItem(THEME_KEY, theme);
      } catch (_) {}
      if (SIMS && typeof SIMS.redrawAll === "function") {
        window.requestAnimationFrame(() => SIMS.redrawAll());
      }
    }

    let saved = null;
    try {
      saved = window.localStorage.getItem(THEME_KEY);
    } catch (_) {}
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    if (btn) {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Sticky Navigation Active Spy & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const menuBtn = $("#mobile-menu-btn");
    const drawer = $("#mobile-drawer");

    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      $$(".nav-link", drawer).forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const navLinks = $$(".main-nav .nav-link");
    const sections = navLinks
      .map((a) => document.getElementById((a.getAttribute("href") || "").replace("#", "")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length > 0) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((a) => {
                a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-22% 0px -66% 0px", threshold: 0 }
      );
      sections.forEach((sec) => obs.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     3. Practical Workbench: Resistor Color Code, dB/dBm Converter, Formulas
     ------------------------------------------------------------------------ */
  function formatOhms(ohms) {
    if (ohms >= 1e6) return `${(ohms / 1e6).toFixed(ohms % 1e6 === 0 ? 0 : 2)} MΩ`;
    if (ohms >= 1e3) return `${(ohms / 1e3).toFixed(ohms % 1e3 === 0 ? 0 : 2)} kΩ`;
    if (ohms < 1) return `${ohms.toFixed(2)} Ω`;
    return `${ohms % 1 === 0 ? ohms : ohms.toFixed(1)} Ω`;
  }

  function initResistorTool() {
    const s1 = $("#res-b1");
    const s2 = $("#res-b2");
    const sm = $("#res-mult");
    const st = $("#res-tol");
    if (!s1 || !s2 || !sm || !st) return;

    const colors = DATA.RESISTOR_COLORS;
    const digits = colors.filter((c) => c.digit !== null);
    const mults = colors.filter((c) => c.mult !== null);
    const tols = colors.filter((c) => c.tol !== null);

    digits.forEach((c, idx) => {
      if (c.digit > 0) s1.add(new Option(c.name, String(idx)));
      s2.add(new Option(c.name, String(idx)));
    });
    mults.forEach((c) => {
      const idx = colors.indexOf(c);
      const multLbl =
        c.mult >= 1e6
          ? `×${c.mult / 1e6}M`
          : c.mult >= 1e3
            ? `×${c.mult / 1e3}k`
            : `×${c.mult}`;
      sm.add(new Option(`${c.name.split(" ")[0]} (${multLbl})`, String(idx)));
    });
    tols.forEach((c) => {
      const idx = colors.indexOf(c);
      st.add(new Option(`${c.name.split(" ")[0]} (${c.tol})`, String(idx)));
    });

    // Default: 1 kΩ ±5% (茶・黒・赤・金)
    s1.value = "1";
    s2.value = "0";
    sm.value = "2";
    st.value = "10";

    function updateResistor() {
      const c1 = colors[Number(s1.value)];
      const c2 = colors[Number(s2.value)];
      const cm = colors[Number(sm.value)];
      const ct = colors[Number(st.value)];

      const val = (c1.digit * 10 + c2.digit) * cm.mult;
      const pct = parseFloat(ct.tol.replace(/[^0-9.]/g, "")) / 100;
      const lo = val * (1 - pct);
      const hi = val * (1 + pct);

      $("#res-svg-b1").setAttribute("fill", c1.hex);
      $("#res-svg-b2").setAttribute("fill", c2.hex);
      $("#res-svg-bm").setAttribute("fill", cm.hex);
      $("#res-svg-bt").setAttribute("fill", ct.hex);

      $("#res-value-out").textContent = `${formatOhms(val)} ${ct.tol}`;
      $("#res-range-out").textContent = `許容範囲: ${formatOhms(lo)} 〜 ${formatOhms(hi)}`;
    }

    [s1, s2, sm, st].forEach((el) => el.addEventListener("change", updateResistor));

    $$("[data-res-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [b1, b2, bm, bt] = btn.dataset.resPreset.split(",");
        s1.value = b1;
        s2.value = b2;
        sm.value = bm;
        st.value = bt;
        updateResistor();
      });
    });

    updateResistor();
  }

  function initDbConverter() {
    const dbInput = $("#db-input");
    const dbmInput = $("#dbm-input");
    if (!dbInput || !dbmInput) return;

    function updateDb() {
      const db = Number(dbInput.value);
      if (!Number.isFinite(db)) return;
      const pRatio = Math.pow(10, db / 10);
      const vRatio = Math.pow(10, db / 20);
      const fmt = (n) => (n >= 1000 || n < 0.01 ? n.toExponential(2) : n.toFixed(3));
      $("#db-power-ratio").textContent = `${fmt(pRatio)} 倍`;
      $("#db-volt-ratio").textContent = `${fmt(vRatio)} 倍`;
    }

    function updateDbm() {
      const dbm = Number(dbmInput.value);
      if (!Number.isFinite(dbm)) return;
      const mw = Math.pow(10, dbm / 10);
      let out;
      if (mw >= 1000) out = `${(mw / 1000).toFixed(3)} W`;
      else if (mw >= 0.01) out = `${mw.toFixed(3)} mW`;
      else out = `${(mw * 1000).toFixed(3)} μW`;
      $("#dbm-power-out").textContent = out;
    }

    dbInput.addEventListener("input", updateDb);
    dbmInput.addEventListener("input", updateDbm);
    $$("[data-db-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dbInput.value = btn.dataset.dbPreset;
        updateDb();
      });
    });

    updateDb();
    updateDbm();
  }

  function initFormulaSheet() {
    const grid = $("#formula-cards-grid");
    const filterBar = $("#formula-filter-bar");
    if (!grid || !filterBar) return;

    const cats = ["すべて", ...Array.from(new Set(DATA.FORMULAS.map((f) => f.cat)))];
    let activeCat = "すべて";

    filterBar.innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="preset-btn${c === "すべて" ? " is-active" : ""}" data-fcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    function render() {
      const list =
        activeCat === "すべて"
          ? DATA.FORMULAS
          : DATA.FORMULAS.filter((f) => f.cat === activeCat);
      grid.innerHTML = list
        .map(
          (f) => `
        <article class="formula-card">
          <div class="formula-card-top">
            <h4>${escapeHtml(f.name)}</h4>
            <span class="formula-cat-tag">${escapeHtml(f.cat)}</span>
          </div>
          <div class="formula-pill">${escapeHtml(f.eq)}</div>
          <p class="formula-card-desc">${escapeHtml(f.desc)}</p>
        </article>`
        )
        .join("");
    }

    $$("[data-fcat]", filterBar).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.fcat;
        $$("[data-fcat]", filterBar).forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     4. Chapter 8: Interactive Quiz Engine
     ------------------------------------------------------------------------ */
  function initQuiz() {
    const catBar = $("#quiz-cat-bar");
    const stage = $("#quiz-stage");
    if (!catBar || !stage) return;

    const allQ = DATA.QUIZ_QUESTIONS;
    const cats = ["すべて", ...Array.from(new Set(allQ.map((q) => q.cat)))];

    let activeCat = "すべて";
    let pool = [...allQ];
    let idx = 0;
    let score = 0;
    let wrongIds = [];
    let answered = false;

    catBar.innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="preset-btn${c === "すべて" ? " is-active" : ""}" data-qcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    function startQuiz(customPool) {
      pool = customPool || (activeCat === "すべて" ? [...allQ] : allQ.filter((q) => q.cat === activeCat));
      idx = 0;
      score = 0;
      wrongIds = [];
      answered = false;
      renderQuestion();
    }

    function renderQuestion() {
      const fill = $("#quiz-progress-fill");
      const counter = $("#quiz-counter-label");

      if (idx >= pool.length) {
        if (fill) fill.style.width = "100%";
        if (counter) counter.textContent = `完了 (${pool.length} / ${pool.length})`;
        const pct = Math.round((score / Math.max(1, pool.length)) * 100);
        const rank =
          pct >= 90
            ? "電験・電気電子マスター級"
            : pct >= 70
              ? "優秀エンジニア水準"
              : pct >= 50
                ? "基礎力定着中・あと一歩！"
                : "まずはシミュレーターで体感しながら復習しよう";

        stage.innerHTML = `
          <div style="text-align:center; padding: 12px 0;">
            <p class="chapter-eyebrow" style="margin-bottom:6px;">QUIZ RESULT</p>
            <h3 style="margin:0 0 8px; font-size:1.55rem; font-family:var(--font-display);">
              ${score} / ${pool.length} 問正解（正答率 ${pct}%）
            </h3>
            <p style="margin:0 0 20px; color:var(--text-secondary);">判定：<strong>${rank}</strong></p>
            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
              <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-btn">もう一度挑戦する</button>
              ${
                wrongIds.length > 0
                  ? `<button type="button" class="btn btn-secondary btn-sm" id="quiz-review-wrong-btn">間違えた ${wrongIds.length} 問だけ復習</button>`
                  : ""
              }
            </div>
          </div>
        `;
        $("#quiz-retry-btn")?.addEventListener("click", () => startQuiz());
        $("#quiz-review-wrong-btn")?.addEventListener("click", () => {
          const subset = allQ.filter((q) => wrongIds.includes(q.id));
          startQuiz(subset);
        });
        return;
      }

      const q = pool[idx];
      answered = false;
      if (fill) fill.style.width = `${(idx / pool.length) * 100}%`;
      if (counter) counter.textContent = `第 ${idx + 1} 問 / 全 ${pool.length} 問（現在 ${score} 正解）`;

      const keys = ["A", "B", "C", "D"];
      stage.innerHTML = `
        <div class="quiz-meta">
          <span class="quiz-badge">${escapeHtml(q.cat)}</span>
          <span class="quiz-badge">難易度：${escapeHtml(q.difficulty)}</span>
        </div>
        <h3 class="quiz-question">${escapeHtml(q.question)}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt, i) => `
            <button type="button" class="quiz-option" data-opt="${i}">
              <span class="quiz-opt-key">${keys[i]}</span>
              <span>${escapeHtml(opt)}</span>
            </button>`
            )
            .join("")}
        </div>
        <div class="quiz-explanation" id="quiz-exp" hidden></div>
        <div class="quiz-actions">
          <span style="font-size:0.82rem; color:var(--text-muted);" id="quiz-hint">選択肢をクリックして回答してください</span>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn" hidden>
            ${idx + 1 < pool.length ? "次の問題へ →" : "結果を見る →"}
          </button>
        </div>
      `;

      $$("[data-opt]", stage).forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const choice = Number(btn.dataset.opt);
          const isCorrect = choice === q.answer;
          if (isCorrect) score++;
          else wrongIds.push(q.id);

          $$("[data-opt]", stage).forEach((b) => {
            b.disabled = true;
            const i = Number(b.dataset.opt);
            if (i === q.answer) b.classList.add("is-correct");
            else if (i === choice && !isCorrect) b.classList.add("is-wrong");
          });

          const exp = $("#quiz-exp", stage);
          exp.hidden = false;
          exp.innerHTML = `<strong>${isCorrect ? "正解！" : "不正解"}</strong> ${escapeHtml(q.explanation)}`;
          $("#quiz-hint", stage).textContent = isCorrect ? "素晴らしい理解度です。" : "解説を確認して次へ進みましょう。";
          const nextBtn = $("#quiz-next-btn", stage);
          nextBtn.hidden = false;
          nextBtn.focus();
        });
      });

      $("#quiz-next-btn", stage)?.addEventListener("click", () => {
        idx++;
        renderQuestion();
      });
    }

    $$("[data-qcat]", catBar).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.qcat;
        $$("[data-qcat]", catBar).forEach((b) => b.classList.toggle("is-active", b === btn));
        startQuiz();
      });
    });

    startQuiz();
  }

  /* ------------------------------------------------------------------------
     5. Chapter 8: Searchable Glossary
     ------------------------------------------------------------------------ */
  function initGlossary() {
    const input = $("#glossary-search-input");
    const catBar = $("#glossary-cat-bar");
    const grid = $("#glossary-grid");
    const countEl = $("#glossary-count");
    if (!input || !catBar || !grid) return;

    const cats = ["すべて", ...Array.from(new Set(DATA.GLOSSARY.map((g) => g.cat)))];
    let activeCat = "すべて";

    catBar.innerHTML = cats
      .map(
        (c) =>
          `<button type="button" class="preset-btn${c === "すべて" ? " is-active" : ""}" data-gcat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join("");

    function render() {
      const q = input.value.trim().toLowerCase();
      const filtered = DATA.GLOSSARY.filter((item) => {
        const catOk = activeCat === "すべて" || item.cat === activeCat;
        if (!catOk) return false;
        if (!q) return true;
        return (
          item.term.toLowerCase().includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.desc.toLowerCase().includes(q) ||
          item.formula.toLowerCase().includes(q)
        );
      });

      if (countEl) countEl.textContent = `${filtered.length} / ${DATA.GLOSSARY.length} 語`;

      if (filtered.length === 0) {
        grid.innerHTML = `<p style="grid-column:1/-1; color:var(--text-muted); padding:16px 0;">該当する用語が見つかりませんでした。別のキーワードをお試しください。</p>`;
        return;
      }

      grid.innerHTML = filtered
        .map(
          (g) => `
        <article class="glossary-card">
          <div class="glossary-head">
            <div>
              <h4 class="glossary-term">${escapeHtml(g.term)}</h4>
              <span class="glossary-en">${escapeHtml(g.en)}</span>
            </div>
            <span class="formula-cat-tag">${escapeHtml(g.cat)}</span>
          </div>
          <p class="glossary-desc">${escapeHtml(g.desc)}</p>
          <div class="glossary-formula">${escapeHtml(g.formula)}</div>
        </article>`
        )
        .join("");
    }

    input.addEventListener("input", render);
    $$("[data-gcat]", catBar).forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.gcat;
        $$("[data-gcat]", catBar).forEach((b) => b.classList.toggle("is-active", b === btn));
        render();
      });
    });

    window.__filterGlossary = (term) => {
      activeCat = "すべて";
      $$("[data-gcat]", catBar).forEach((b) => b.classList.toggle("is-active", b.dataset.gcat === "すべて"));
      input.value = term;
      render();
      document.getElementById("glossary-block")?.scrollIntoView({ behavior: "smooth" });
    };

    render();
  }

  /* ------------------------------------------------------------------------
     6. Global Search Modal (Ctrl+K / Cmd+K / '/')
     ------------------------------------------------------------------------ */
  function initGlobalSearch() {
    const openBtn = $("#search-open-btn");
    const backdrop = $("#search-backdrop");
    const input = $("#global-search-input");
    const results = $("#global-search-results");
    const closeBtn = $("#search-close-btn");
    if (!backdrop || !input || !results) return;

    const index = [
      ...DATA.SECTIONS.map((s) => ({ type: "章", title: s.title, desc: s.desc, action: () => (location.hash = `#${s.id}`) })),
      ...DATA.FORMULAS.map((f) => ({
        type: "公式",
        title: `${f.name} — ${f.eq}`,
        desc: f.desc,
        action: () => document.getElementById("formulas-block")?.scrollIntoView({ behavior: "smooth" })
      })),
      ...DATA.GLOSSARY.map((g) => ({
        type: "用語",
        title: `${g.term} (${g.en})`,
        desc: g.desc,
        action: () => window.__filterGlossary && window.__filterGlossary(g.term)
      }))
    ];

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      const matched = (q
        ? index.filter((item) => item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q))
        : index.slice(0, 8)
      ).slice(0, 14);

      if (matched.length === 0) {
        results.innerHTML = `<p style="padding:14px; color:var(--text-muted); margin:0;">「${escapeHtml(query)}」に一致する項目はありません。</p>`;
        return;
      }

      results.innerHTML = matched
        .map(
          (item, i) => `
        <button type="button" class="search-item" data-sidx="${i}">
          <div class="search-item-title">
            <span>${escapeHtml(item.title)}</span>
            <span class="formula-cat-tag">${escapeHtml(item.type)}</span>
          </div>
          <div class="search-item-desc">${escapeHtml(item.desc)}</div>
        </button>`
        )
        .join("");

      $$("[data-sidx]", results).forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = matched[Number(btn.dataset.sidx)];
          closeModal();
          if (item && item.action) item.action();
        });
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

    openBtn?.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.hidden) openModal();
        else closeModal();
      } else if (
        e.key === "/" &&
        backdrop.hidden &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        openModal();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    if (SIMS && typeof SIMS.initAll === "function") {
      SIMS.initAll();
    }
    initResistorTool();
    initDbConverter();
    initFormulaSheet();
    initQuiz();
    initGlossary();
    initGlobalSearch();

    if (typeof window.initEEVisitorCounter === "function") {
      window.initEEVisitorCounter();
    }

    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (SIMS && typeof SIMS.redrawAll === "function") SIMS.redrawAll();
      }, 120);
    });
  });
})();
