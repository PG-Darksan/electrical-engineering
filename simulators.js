/* ==========================================================================
   電気電子工学アトラス (Electrical & Electronic Engineering Atlas)
   Interactive Canvas Simulators & Physics/Circuit Engines
   ========================================================================== */

(function () {
  "use strict";

  const redrawHooks = [];

  function registerRedraw(fn) {
    redrawHooks.push(fn);
  }

  function redrawAll() {
    for (const fn of redrawHooks) {
      try {
        fn();
      } catch (_) {
        // Ignore hidden tab sizing edge cases
      }
    }
  }

  function setupHiDPI(canvas, fallbackW, fallbackH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(Math.round(rect.width) || fallbackW, 100);
    const h = Math.max(Math.round(rect.height) || fallbackH, 100);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  const SCOPE = {
    bg: "#121820",
    grid: "rgba(220, 232, 245, 0.08)",
    axis: "rgba(220, 232, 245, 0.24)",
    text: "#d6e0ec",
    muted: "#8796a8",
    copper: "#e68a3e",
    teal: "#2dd4bf",
    cobalt: "#60a5fa",
    crimson: "#f87171",
    amber: "#fbbf24",
    emerald: "#4ade80"
  };

  function drawScopeGraticule(ctx, w, h, cols = 8, rows = 4, pad = { l: 42, r: 16, t: 18, b: 26 }) {
    ctx.fillStyle = SCOPE.bg;
    ctx.fillRect(0, 0, w, h);

    const pw = w - pad.l - pad.r;
    const ph = h - pad.t - pad.b;

    ctx.strokeStyle = SCOPE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) {
      const x = pad.l + (pw * i) / cols;
      ctx.moveTo(x, pad.t);
      ctx.lineTo(x, pad.t + ph);
    }
    for (let j = 0; j <= rows; j++) {
      const y = pad.t + (ph * j) / rows;
      ctx.moveTo(pad.l, y);
      ctx.lineTo(pad.l + pw, y);
    }
    ctx.stroke();

    // Center axis line
    ctx.strokeStyle = SCOPE.axis;
    ctx.beginPath();
    ctx.moveTo(pad.l, pad.t + ph / 2);
    ctx.lineTo(pad.l + pw, pad.t + ph / 2);
    ctx.stroke();

    return { pw, ph, pad };
  }

  /* ========================================================================
     0. Hero Live Oscilloscope (AC Voltage, Current, Phase & Instantaneous Power)
     ======================================================================== */
  function initHeroOscilloscope() {
    const canvas = document.getElementById("hero-scope-canvas");
    if (!canvas) return;

    const freqSlider = document.getElementById("hero-freq-slider");
    const phaseSlider = document.getElementById("hero-phase-slider");
    const freqVal = document.getElementById("hero-freq-val");
    const phaseVal = document.getElementById("hero-phase-val");
    const toggleBtn = document.getElementById("hero-scope-toggle");

    const vrmsEl = document.getElementById("hero-vrms");
    const irmsEl = document.getElementById("hero-irms");
    const powerEl = document.getElementById("hero-power");
    const pfEl = document.getElementById("hero-pf");

    let running = true;
    let timeOffset = 0;
    let lastTs = performance.now();

    const Vrms = 100; // V
    const Irms = 5.0; // A

    function readParams() {
      const freq = Number(freqSlider.value);
      const phiDeg = Number(phaseSlider.value);
      const phiRad = (phiDeg * Math.PI) / 180;
      const pf = Math.cos(phiRad);
      const P = Vrms * Irms * pf;

      freqVal.textContent = `${freq} Hz`;
      const leadLag =
        phiDeg === 0 ? "同相 (抵抗)" : phiDeg > 0 ? `+${phiDeg}° (遅れ電流・L性)` : `${phiDeg}° (進み電流・C性)`;
      phaseVal.textContent = leadLag;

      vrmsEl.textContent = `${Vrms.toFixed(0)} V`;
      irmsEl.textContent = `${Irms.toFixed(1)} A`;
      powerEl.textContent = `${P.toFixed(0)} W`;
      pfEl.textContent = `${(pf * 100).toFixed(0)}%`;

      return { freq, phiRad };
    }

    function drawFrame() {
      const { ctx, w, h } = setupHiDPI(canvas, 500, 245);
      const { freq, phiRad } = readParams();
      const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 8, 4, { l: 38, r: 14, t: 16, b: 22 });
      const midY = pad.t + ph / 2;
      const ampV = ph * 0.38;
      const ampI = ph * 0.28;
      const cycles = 1.5 + (freq - 50) / 160;

      // Instantaneous power p(t) = v(t)*i(t) filled area
      ctx.beginPath();
      ctx.moveTo(pad.l, midY);
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = pad.l + u * pw;
        const theta = u * cycles * Math.PI * 2 - timeOffset;
        const vNorm = Math.sin(theta);
        const iNorm = Math.sin(theta - phiRad);
        const pNorm = vNorm * iNorm;
        const y = midY - pNorm * (ph * 0.36);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(pad.l + pw, midY);
      ctx.closePath();
      ctx.fillStyle = "rgba(96, 165, 250, 0.16)";
      ctx.fill();

      // Power curve stroke
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = pad.l + u * pw;
        const theta = u * cycles * Math.PI * 2 - timeOffset;
        const pNorm = Math.sin(theta) * Math.sin(theta - phiRad);
        const y = midY - pNorm * (ph * 0.36);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(96, 165, 250, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Voltage v(t)
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = pad.l + u * pw;
        const theta = u * cycles * Math.PI * 2 - timeOffset;
        const y = midY - Math.sin(theta) * ampV;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = SCOPE.copper;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Current i(t)
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = pad.l + u * pw;
        const theta = u * cycles * Math.PI * 2 - timeOffset;
        const y = midY - Math.sin(theta - phiRad) * ampI;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = SCOPE.teal;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = SCOPE.muted;
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText("+141V", 4, pad.t + 10);
      ctx.fillText("0", 20, midY + 4);
      ctx.fillText("-141V", 4, pad.t + ph - 2);
      ctx.fillText("t [ms]", pad.l + pw - 38, h - 6);
    }

    function loop(ts) {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (running && !document.hidden) {
        const freq = Number(freqSlider.value);
        timeOffset = (timeOffset + dt * (1.8 + freq * 0.008)) % (Math.PI * 200);
        drawFrame();
      }
      requestAnimationFrame(loop);
    }

    freqSlider.addEventListener("input", drawFrame);
    phaseSlider.addEventListener("input", drawFrame);
    toggleBtn.addEventListener("click", () => {
      running = !running;
      toggleBtn.textContent = running ? "一時停止" : "再生";
      if (!running) drawFrame();
    });

    registerRedraw(drawFrame);
    drawFrame();
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     1. Chapter 1: 2D Electric Field & Equipotential Sandbox
     ======================================================================== */
  function initElectricFieldLab() {
    const canvas = document.getElementById("efield-canvas");
    if (!canvas) return;

    const showLinesCb = document.getElementById("efield-show-lines");
    const showEquipCb = document.getElementById("efield-show-equip");
    const showGridCb = document.getElementById("efield-show-grid");
    const probeEl = document.getElementById("efield-probe-readout");
    const addPosBtn = document.getElementById("efield-add-pos");
    const addNegBtn = document.getElementById("efield-add-neg");
    const presetBtns = document.querySelectorAll("[data-efield-preset]");

    // Coordinates normalized 0..1
    let charges = [];
    let draggingIdx = -1;
    let probe = { x: 0.5, y: 0.3, active: false };

    function loadPreset(name) {
      if (name === "dipole") {
        charges = [
          { x: 0.33, y: 0.5, q: 1 },
          { x: 0.67, y: 0.5, q: -1 }
        ];
      } else if (name === "repel") {
        charges = [
          { x: 0.34, y: 0.5, q: 1 },
          { x: 0.66, y: 0.5, q: 1 }
        ];
      } else if (name === "capacitor") {
        charges = [
          { x: 0.32, y: 0.25, q: 1 },
          { x: 0.32, y: 0.42, q: 1 },
          { x: 0.32, y: 0.58, q: 1 },
          { x: 0.32, y: 0.75, q: 1 },
          { x: 0.68, y: 0.25, q: -1 },
          { x: 0.68, y: 0.42, q: -1 },
          { x: 0.68, y: 0.58, q: -1 },
          { x: 0.68, y: 0.75, q: -1 }
        ];
      } else if (name === "quad") {
        charges = [
          { x: 0.35, y: 0.32, q: 1 },
          { x: 0.65, y: 0.32, q: -1 },
          { x: 0.35, y: 0.68, q: -1 },
          { x: 0.65, y: 0.68, q: 1 }
        ];
      }
      presetBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.efieldPreset === name));
      draw();
    }

    function fieldAt(nx, ny, aspect) {
      let ex = 0;
      let ey = 0;
      let v = 0;
      for (const c of charges) {
        const dx = (nx - c.x) * aspect;
        const dy = ny - c.y;
        const r2 = dx * dx + dy * dy + 0.00045;
        const r = Math.sqrt(r2);
        const r3 = r2 * r;
        ex += (c.q * dx) / r3;
        ey += (c.q * dy) / r3;
        v += c.q / r;
      }
      return { ex, ey, v, mag: Math.hypot(ex, ey) };
    }

    function draw() {
      const { ctx, w, h } = setupHiDPI(canvas, 620, 360);
      const aspect = w / h;

      ctx.fillStyle = SCOPE.bg;
      ctx.fillRect(0, 0, w, h);

      // 1. Equipotential contours (lightweight cell sampling)
      if (showEquipCb.checked) {
        const cols = 72;
        const rows = 44;
        const cw = w / cols;
        const ch = h / rows;
        const levels = [-12, -8, -5, -3, -1.6, -0.7, 0, 0.7, 1.6, 3, 5, 8, 12];
        const grid = new Float32Array((cols + 1) * (rows + 1));

        for (let j = 0; j <= rows; j++) {
          for (let i = 0; i <= cols; i++) {
            const { v } = fieldAt(i / cols, j / rows, aspect);
            grid[j * (cols + 1) + i] = v;
          }
        }

        // Subtle potential heatmap tint
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const v = grid[j * (cols + 1) + i];
            const clamped = Math.max(-1, Math.min(1, v / 9));
            if (Math.abs(clamped) > 0.04) {
              ctx.fillStyle =
                clamped > 0
                  ? `rgba(230, 138, 62, ${clamped * 0.16})`
                  : `rgba(45, 212, 191, ${-clamped * 0.16})`;
              ctx.fillRect(i * cw, j * ch, cw + 0.6, ch + 0.6);
            }
          }
        }

        // Contour zero-crossings
        ctx.lineWidth = 1;
        for (const lvl of levels) {
          ctx.strokeStyle =
            lvl === 0
              ? "rgba(255,255,255,0.28)"
              : lvl > 0
                ? "rgba(230, 138, 62, 0.25)"
                : "rgba(45, 212, 191, 0.25)";
          ctx.beginPath();
          for (let j = 0; j < rows; j++) {
            for (let i = 0; i < cols; i++) {
              const v00 = grid[j * (cols + 1) + i] - lvl;
              const v10 = grid[j * (cols + 1) + i + 1] - lvl;
              const v01 = grid[(j + 1) * (cols + 1) + i] - lvl;
              if (v00 * v10 < 0) {
                const t = v00 / (v00 - v10);
                const px = (i + t) * cw;
                const py = j * ch;
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + ch * 0.8);
              }
              if (v00 * v01 < 0) {
                const t = v00 / (v00 - v01);
                const px = i * cw;
                const py = (j + t) * ch;
                ctx.moveTo(px, py);
                ctx.lineTo(px + cw * 0.8, py);
              }
            }
          }
          ctx.stroke();
        }
      }

      // 2. Electric field vector grid
      if (showGridCb.checked) {
        const gx = 17;
        const gy = 10;
        ctx.strokeStyle = "rgba(214, 224, 236, 0.34)";
        ctx.lineWidth = 1.2;
        for (let j = 1; j < gy; j++) {
          for (let i = 1; i < gx; i++) {
            const nx = i / gx;
            const ny = j / gy;
            const { ex, ey, mag } = fieldAt(nx, ny, aspect);
            if (mag < 0.05) continue;
            const angle = Math.atan2(ey, ex);
            const len = Math.min(18, 5 + Math.log1p(mag) * 3.8);
            const px = nx * w;
            const py = ny * h;
            const tx = px + Math.cos(angle) * len;
            const ty = py + Math.sin(angle) * len;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(tx, ty);
            ctx.lineTo(tx - Math.cos(angle - 0.5) * 4, ty - Math.sin(angle - 0.5) * 4);
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx - Math.cos(angle + 0.5) * 4, ty - Math.sin(angle + 0.5) * 4);
            ctx.stroke();
          }
        }
      }

      // 3. Electric Field Streamlines (RK2 integration from charges)
      if (showLinesCb.checked) {
        const raysPerCharge = charges.length > 4 ? 8 : 14;
        const stepSize = 0.008;
        ctx.lineWidth = 1.45;

        const hasPos = charges.some((c) => c.q > 0);
        charges.forEach((c) => {
          if (hasPos && c.q < 0) return; // Trace forward from +; if only -, trace backward
          const dir = c.q > 0 ? 1 : -1;
          for (let k = 0; k < raysPerCharge; k++) {
            const theta = (k / raysPerCharge) * Math.PI * 2 + 0.17;
            let nx = c.x + (Math.cos(theta) * 0.022) / aspect;
            let ny = c.y + Math.sin(theta) * 0.022;

            ctx.beginPath();
            ctx.moveTo(nx * w, ny * h);
            ctx.strokeStyle = "rgba(230, 180, 120, 0.72)";

            let arrowDrawn = false;
            for (let s = 0; s < 170; s++) {
              const f1 = fieldAt(nx, ny, aspect);
              if (f1.mag < 1e-4) break;
              const ux1 = (dir * f1.ex) / f1.mag;
              const uy1 = (dir * f1.ey) / f1.mag;

              const mx = nx + (ux1 * stepSize * 0.5) / aspect;
              const my = ny + uy1 * stepSize * 0.5;
              const f2 = fieldAt(mx, my, aspect);
              if (f2.mag < 1e-4) break;
              const ux2 = (dir * f2.ex) / f2.mag;
              const uy2 = (dir * f2.ey) / f2.mag;

              nx += (ux2 * stepSize) / aspect;
              ny += uy2 * stepSize;
              ctx.lineTo(nx * w, ny * h);

              if (!arrowDrawn && s === 32) {
                arrowDrawn = true;
                const ang = Math.atan2(f2.ey, f2.ex);
                const ax = nx * w;
                const ay = ny * h;
                ctx.moveTo(ax, ay);
                ctx.lineTo(ax - Math.cos(ang - 0.45) * 6.5, ay - Math.sin(ang - 0.45) * 6.5);
                ctx.moveTo(ax, ay);
                ctx.lineTo(ax - Math.cos(ang + 0.45) * 6.5, ay - Math.sin(ang + 0.45) * 6.5);
                ctx.moveTo(ax, ay);
              }

              if (nx < -0.05 || nx > 1.05 || ny < -0.05 || ny > 1.05) break;
              let hitOther = false;
              for (const other of charges) {
                const dist = Math.hypot((nx - other.x) * aspect, ny - other.y);
                if (dist < 0.02) {
                  hitOther = true;
                  break;
                }
              }
              if (hitOther) break;
            }
            ctx.stroke();
          }
        });
      }

      // 4. Draw Charges
      charges.forEach((c, idx) => {
        const cx = c.x * w;
        const cy = c.y * h;
        const r = idx === draggingIdx ? 17 : 15;

        ctx.beginPath();
        ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
        ctx.fillStyle = c.q > 0 ? "rgba(230, 138, 62, 0.2)" : "rgba(45, 212, 191, 0.2)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = c.q > 0 ? "#d96b27" : "#0f8c82";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 17px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(c.q > 0 ? "+" : "−", cx, cy + 0.5);
      });
      ctx.textAlign = "start";
      ctx.textBaseline = "alphabetic";

      // 5. Probe Indicator
      if (probe.active) {
        const f = fieldAt(probe.x, probe.y, aspect);
        const px = probe.x * w;
        const py = probe.y * h;
        const ang = Math.atan2(f.ey, f.ex);
        const len = Math.min(34, 12 + Math.log1p(f.mag) * 5);

        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = SCOPE.amber;
        ctx.fill();

        ctx.strokeStyle = SCOPE.amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len);
        ctx.stroke();

        if (probeEl) {
          probeEl.textContent = `プローブ位置: 電位 V = ${(f.v * 10).toFixed(1)} V / 電界 |E| = ${(f.mag * 10).toFixed(1)} V/m`;
        }
      }
    }

    function getCanvasNorm(evt) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.max(0.03, Math.min(0.97, (evt.clientX - rect.left) / rect.width)),
        y: Math.max(0.04, Math.min(0.96, (evt.clientY - rect.top) / rect.height)),
        aspect: rect.width / Math.max(1, rect.height)
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      const pos = getCanvasNorm(e);
      let best = -1;
      let bestDist = 0.06;
      charges.forEach((c, i) => {
        const d = Math.hypot((pos.x - c.x) * pos.aspect, pos.y - c.y);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      if (best !== -1) {
        draggingIdx = best;
        canvas.setPointerCapture(e.pointerId);
        draw();
      } else {
        probe = { x: pos.x, y: pos.y, active: true };
        draw();
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      const pos = getCanvasNorm(e);
      if (draggingIdx !== -1) {
        charges[draggingIdx].x = pos.x;
        charges[draggingIdx].y = pos.y;
        draw();
      } else {
        probe = { x: pos.x, y: pos.y, active: true };
        draw();
      }
    });

    canvas.addEventListener("pointerup", () => {
      draggingIdx = -1;
    });

    canvas.addEventListener("pointerleave", () => {
      draggingIdx = -1;
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => loadPreset(btn.dataset.efieldPreset));
    });

    addPosBtn.addEventListener("click", () => {
      if (charges.length < 12) {
        charges.push({ x: 0.25 + Math.random() * 0.5, y: 0.25 + Math.random() * 0.5, q: 1 });
        draw();
      }
    });

    addNegBtn.addEventListener("click", () => {
      if (charges.length < 12) {
        charges.push({ x: 0.25 + Math.random() * 0.5, y: 0.25 + Math.random() * 0.5, q: -1 });
        draw();
      }
    });

    [showLinesCb, showEquipCb, showGridCb].forEach((el) => el.addEventListener("change", draw));
    registerRedraw(draw);
    loadPreset("dipole");
  }

  /* ========================================================================
     2. Chapter 2: DC Circuit Analyzer & RC Transient Workbench
     ======================================================================== */
  function initDcWorkbench() {
    const tabBtns = document.querySelectorAll("[data-dc-tab]");
    const panes = document.querySelectorAll("[data-dc-pane]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.dcTab;
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        panes.forEach((p) => {
          p.hidden = p.dataset.dcPane !== t;
        });
        redrawAll();
      });
    });

    // --- Tab A: DC Series / Parallel / Combo Circuit ---
    const dcCanvas = document.getElementById("dc-circuit-canvas");
    const topoBtns = document.querySelectorAll("[data-dc-topo]");
    const vSlider = document.getElementById("dc-v-slider");
    const r1Slider = document.getElementById("dc-r1-slider");
    const r2Slider = document.getElementById("dc-r2-slider");
    const r3Slider = document.getElementById("dc-r3-slider");
    const r3Row = document.getElementById("dc-r3-row");

    let dcTopo = "series";
    let animPhase = 0;
    let lastTs = performance.now();

    function solveDc() {
      const E = Number(vSlider.value);
      const R1 = Number(r1Slider.value);
      const R2 = Number(r2Slider.value);
      const R3 = Number(r3Slider.value);

      document.getElementById("dc-v-val").textContent = `${E.toFixed(1)} V`;
      document.getElementById("dc-r1-val").textContent = `${R1} Ω`;
      document.getElementById("dc-r2-val").textContent = `${R2} Ω`;
      document.getElementById("dc-r3-val").textContent = `${R3} Ω`;

      let Req, Itot, I1, I2, I3 = 0, V1, V2, V3 = 0;
      if (dcTopo === "series") {
        Req = R1 + R2;
        Itot = E / Req;
        I1 = Itot;
        I2 = Itot;
        V1 = Itot * R1;
        V2 = Itot * R2;
      } else if (dcTopo === "parallel") {
        Req = (R1 * R2) / (R1 + R2);
        Itot = E / Req;
        V1 = E;
        V2 = E;
        I1 = E / R1;
        I2 = E / R2;
      } else {
        const Rp = (R2 * R3) / (R2 + R3);
        Req = R1 + Rp;
        Itot = E / Req;
        I1 = Itot;
        V1 = Itot * R1;
        V2 = E - V1;
        V3 = V2;
        I2 = V2 / R2;
        I3 = V3 / R3;
      }

      const Ptot = E * Itot;
      document.getElementById("dc-req").textContent = `${Req.toFixed(1)} Ω`;
      document.getElementById("dc-itot").textContent = `${(Itot * 1000).toFixed(1)} mA`;
      document.getElementById("dc-ptot").textContent = `${Ptot.toFixed(2)} W`;
      document.getElementById("dc-branch-summary").textContent =
        dcTopo === "combo"
          ? `V₁=${V1.toFixed(1)}V / V₂=V₃=${V2.toFixed(1)}V`
          : `V₁=${V1.toFixed(1)}V / V₂=${V2.toFixed(1)}V`;

      return { E, R1, R2, R3, Req, Itot, I1, I2, I3, V1, V2, V3 };
    }

    function drawResistorSymbol(ctx, x, y, horizontal, label, sub, powerW) {
      ctx.save();
      ctx.translate(x, y);
      if (!horizontal) ctx.rotate(Math.PI / 2);

      // Subtle thermal glow proportional to dissipated power
      const heat = Math.min(1, powerW / 2.5);
      if (heat > 0.05) {
        ctx.fillStyle = `rgba(230, 138, 62, ${0.08 + heat * 0.28})`;
        ctx.beginPath();
        ctx.roundRect(-34, -15, 68, 30, 8);
        ctx.fill();
      }

      ctx.fillStyle = "#1d2633";
      ctx.strokeStyle = SCOPE.copper;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-28, -10, 56, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      ctx.fillStyle = SCOPE.text;
      ctx.font = "600 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      if (horizontal) {
        ctx.fillText(label, x, y - 16);
        ctx.fillStyle = SCOPE.teal;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText(sub, x, y + 24);
      } else {
        ctx.fillText(label, x + 46, y - 2);
        ctx.fillStyle = SCOPE.teal;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText(sub, x + 46, y + 13);
      }
      ctx.textAlign = "start";
    }

    function drawFlowDots(ctx, x1, y1, x2, y2, currentA, phase) {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const spacing = 26;
      const count = Math.max(1, Math.floor(dist / spacing));
      const speed = Math.min(180, 20 + currentA * 320);
      const offset = (phase * speed) % spacing;

      ctx.fillStyle = SCOPE.amber;
      for (let i = 0; i < count; i++) {
        const d = (i * spacing + offset) % dist;
        const t = d / dist;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawDcCanvas() {
      if (!dcCanvas || dcCanvas.offsetParent === null) return;
      const { ctx, w, h } = setupHiDPI(dcCanvas, 560, 290);
      const s = solveDc();

      ctx.fillStyle = SCOPE.bg;
      ctx.fillRect(0, 0, w, h);

      const leftX = 78;
      const rightX = w - 88;
      const topY = 58;
      const botY = h - 54;
      const midY = (topY + botY) / 2;

      ctx.strokeStyle = "#4d5f75";
      ctx.lineWidth = 2.4;

      if (dcTopo === "series") {
        // Outer loop
        ctx.beginPath();
        ctx.moveTo(leftX, midY - 18);
        ctx.lineTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.lineTo(rightX, botY);
        ctx.lineTo(leftX, botY);
        ctx.lineTo(leftX, midY + 18);
        ctx.stroke();

        drawFlowDots(ctx, leftX, topY, rightX, topY, s.Itot, animPhase);
        drawFlowDots(ctx, rightX, topY, rightX, botY, s.Itot, animPhase);
        drawFlowDots(ctx, rightX, botY, leftX, botY, s.Itot, animPhase);

        drawResistorSymbol(ctx, (leftX + rightX) / 2, topY, true, `R₁ = ${s.R1}Ω`, `${s.V1.toFixed(1)}V · ${(s.I1 * 1000).toFixed(0)}mA`, s.V1 * s.I1);
        drawResistorSymbol(ctx, rightX, midY, false, `R₂=${s.R2}Ω`, `${s.V2.toFixed(1)}V`, s.V2 * s.I2);
      } else if (dcTopo === "parallel") {
        const midX = (leftX + rightX) * 0.54;
        ctx.beginPath();
        ctx.moveTo(leftX, midY - 18);
        ctx.lineTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.lineTo(rightX, botY);
        ctx.lineTo(leftX, botY);
        ctx.lineTo(leftX, midY + 18);
        ctx.moveTo(midX, topY);
        ctx.lineTo(midX, botY);
        ctx.stroke();

        drawFlowDots(ctx, leftX, topY, midX, topY, s.Itot, animPhase);
        drawFlowDots(ctx, midX, topY, midX, botY, s.I1, animPhase);
        drawFlowDots(ctx, midX, topY, rightX, topY, s.I2, animPhase);
        drawFlowDots(ctx, rightX, topY, rightX, botY, s.I2, animPhase);
        drawFlowDots(ctx, midX, botY, leftX, botY, s.Itot, animPhase);

        drawResistorSymbol(ctx, midX, midY, false, `R₁=${s.R1}Ω`, `${(s.I1 * 1000).toFixed(0)}mA`, s.V1 * s.I1);
        drawResistorSymbol(ctx, rightX, midY, false, `R₂=${s.R2}Ω`, `${(s.I2 * 1000).toFixed(0)}mA`, s.V2 * s.I2);
      } else {
        const branchX = leftX + (rightX - leftX) * 0.56;
        ctx.beginPath();
        ctx.moveTo(leftX, midY - 18);
        ctx.lineTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.lineTo(rightX, botY);
        ctx.lineTo(leftX, botY);
        ctx.lineTo(leftX, midY + 18);
        ctx.moveTo(branchX, topY);
        ctx.lineTo(branchX, botY);
        ctx.stroke();

        drawFlowDots(ctx, leftX, topY, branchX, topY, s.Itot, animPhase);
        drawFlowDots(ctx, branchX, topY, branchX, botY, s.I2, animPhase);
        drawFlowDots(ctx, branchX, topY, rightX, topY, s.I3, animPhase);
        drawFlowDots(ctx, rightX, topY, rightX, botY, s.I3, animPhase);
        drawFlowDots(ctx, branchX, botY, leftX, botY, s.Itot, animPhase);

        drawResistorSymbol(ctx, (leftX + branchX) / 2, topY, true, `R₁=${s.R1}Ω`, `${s.V1.toFixed(1)}V`, s.V1 * s.I1);
        drawResistorSymbol(ctx, branchX, midY, false, `R₂=${s.R2}Ω`, `${(s.I2 * 1000).toFixed(0)}mA`, s.V2 * s.I2);
        drawResistorSymbol(ctx, rightX, midY, false, `R₃=${s.R3}Ω`, `${(s.I3 * 1000).toFixed(0)}mA`, s.V3 * s.I3);
      }

      // Draw Battery at leftX, midY
      ctx.strokeStyle = SCOPE.teal;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(leftX - 18, midY - 10);
      ctx.lineTo(leftX + 18, midY - 10);
      ctx.stroke();

      ctx.strokeStyle = SCOPE.text;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(leftX - 10, midY + 8);
      ctx.lineTo(leftX + 10, midY + 8);
      ctx.stroke();

      ctx.fillStyle = SCOPE.text;
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillText(`E = ${s.E.toFixed(1)}V`, 12, midY - 22);
      ctx.fillStyle = SCOPE.amber;
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText(`I = ${(s.Itot * 1000).toFixed(1)}mA`, 12, midY + 34);
    }

    topoBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        dcTopo = btn.dataset.dcTopo;
        topoBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        r3Row.hidden = dcTopo !== "combo";
        drawDcCanvas();
      });
    });

    [vSlider, r1Slider, r2Slider, r3Slider].forEach((el) => el.addEventListener("input", drawDcCanvas));

    function dcLoop(ts) {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      if (!document.hidden && dcCanvas && dcCanvas.offsetParent !== null) {
        animPhase += dt;
        drawDcCanvas();
      }
      requestAnimationFrame(dcLoop);
    }
    requestAnimationFrame(dcLoop);

    // --- Tab B: RC Transient Simulator ---
    const rcCanvas = document.getElementById("rc-transient-canvas");
    const rcE = document.getElementById("rc-e-slider");
    const rcR = document.getElementById("rc-r-slider");
    const rcC = document.getElementById("rc-c-slider");
    const rcT = document.getElementById("rc-t-slider");
    const rcModeBtns = document.querySelectorAll("[data-rc-mode]");
    let rcMode = "charge";

    function drawRc() {
      if (!rcCanvas || rcCanvas.offsetParent === null) return;
      const { ctx, w, h } = setupHiDPI(rcCanvas, 560, 290);
      const E = Number(rcE.value);
      const R_k = Number(rcR.value);
      const C_u = Number(rcC.value);
      const tau = R_k * 1e3 * C_u * 1e-6; // seconds
      const tNorm = Number(rcT.value); // in units of tau (0..5)
      const tSec = tNorm * tau;
      const iMaxMa = (E / (R_k * 1e3)) * 1000;

      document.getElementById("rc-e-val").textContent = `${E.toFixed(1)} V`;
      document.getElementById("rc-r-val").textContent = `${R_k} kΩ`;
      document.getElementById("rc-c-val").textContent = `${C_u} μF`;
      document.getElementById("rc-t-val").textContent = `${tNorm.toFixed(2)} τ (${tSec.toFixed(2)} s)`;

      const vcAtT = rcMode === "charge" ? E * (1 - Math.exp(-tNorm)) : E * Math.exp(-tNorm);
      const iAtT = rcMode === "charge" ? iMaxMa * Math.exp(-tNorm) : -iMaxMa * Math.exp(-tNorm);

      document.getElementById("rc-tau-out").textContent = `${tau.toFixed(3)} s`;
      document.getElementById("rc-5tau-out").textContent = `${(5 * tau).toFixed(2)} s`;
      document.getElementById("rc-vc-out").textContent = `${vcAtT.toFixed(2)} V`;
      document.getElementById("rc-ic-out").textContent = `${iAtT.toFixed(2)} mA`;

      const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 5, 4, { l: 46, r: 18, t: 22, b: 30 });
      const baseY = pad.t + ph;
      const topY = pad.t;

      // Dashed markers for 1 tau and 3 tau
      [1, 3].forEach((k) => {
        const x = pad.l + (k / 5) * pw;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.beginPath();
        ctx.moveTo(x, topY);
        ctx.lineTo(x, baseY);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText(`${k}τ`, x - 7, h - 10);
      });
      ctx.fillText("0", pad.l - 4, h - 10);
      ctx.fillText("5τ", pad.l + pw - 12, h - 10);

      // Voltage curve v_C(t)
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const u = (i / 200) * 5;
        const vRatio = rcMode === "charge" ? 1 - Math.exp(-u) : Math.exp(-u);
        const x = pad.l + (u / 5) * pw;
        const y = baseY - vRatio * ph;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = SCOPE.copper;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Current magnitude curve |i(t)|
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const u = (i / 200) * 5;
        const iRatio = Math.exp(-u);
        const x = pad.l + (u / 5) * pw;
        const y = baseY - iRatio * ph;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = SCOPE.teal;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Current time cursor
      const cx = pad.l + (tNorm / 5) * pw;
      const cvY = baseY - (vcAtT / E) * ph;
      const ciY = baseY - Math.exp(-tNorm) * ph;
      ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, baseY);
      ctx.stroke();

      ctx.fillStyle = SCOPE.copper;
      ctx.beginPath();
      ctx.arc(cx, cvY, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = SCOPE.teal;
      ctx.beginPath();
      ctx.arc(cx, ciY, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = SCOPE.muted;
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText(`${E.toFixed(0)}V`, 6, topY + 10);
      ctx.fillText("63%", 10, baseY - 0.632 * ph + 4);
      ctx.fillText("0V", 14, baseY);
    }

    rcModeBtns.forEach((b) => {
      b.addEventListener("click", () => {
        rcMode = b.dataset.rcMode;
        rcModeBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        drawRc();
      });
    });
    [rcE, rcR, rcC, rcT].forEach((el) => el.addEventListener("input", drawRc));

    registerRedraw(drawDcCanvas);
    registerRedraw(drawRc);
    drawDcCanvas();
    drawRc();
  }

  /* ========================================================================
     3. Chapter 3: RLC Series Resonance, Phasor Diagram & Bode Plot
     ======================================================================== */
  function initRlcLab() {
    const waveCanvas = document.getElementById("rlc-wave-canvas");
    const phasorCanvas = document.getElementById("rlc-phasor-canvas");
    const bodeCanvas = document.getElementById("rlc-bode-canvas");
    if (!waveCanvas || !phasorCanvas || !bodeCanvas) return;

    const rSlider = document.getElementById("rlc-r-slider");
    const lSlider = document.getElementById("rlc-l-slider");
    const cSlider = document.getElementById("rlc-c-slider");
    const fSlider = document.getElementById("rlc-f-slider");
    const tuneBtn = document.getElementById("rlc-tune-btn");

    const Vrms = 100;

    function computeRlc() {
      const R = Number(rSlider.value);
      const L_mH = Number(lSlider.value);
      const C_uF = Number(cSlider.value);
      const f = Number(fSlider.value);

      const L = L_mH * 1e-3;
      const C = C_uF * 1e-6;
      const w = 2 * Math.PI * f;
      const XL = w * L;
      const XC = 1 / (w * C);
      const X = XL - XC;
      const Z = Math.hypot(R, X);
      const phi = Math.atan2(X, R); // V leads I by phi
      const I = Vrms / Z;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const Q = (1 / R) * Math.sqrt(L / C);
      const pf = Math.cos(phi);
      const P = Vrms * I * pf;

      document.getElementById("rlc-r-val").textContent = `${R} Ω`;
      document.getElementById("rlc-l-val").textContent = `${L_mH} mH`;
      document.getElementById("rlc-c-val").textContent = `${C_uF.toFixed(1)} μF`;
      document.getElementById("rlc-f-val").textContent = `${f} Hz`;

      document.getElementById("rlc-f0-out").textContent = `${f0.toFixed(1)} Hz`;
      document.getElementById("rlc-z-out").textContent = `${Z.toFixed(1)} Ω`;
      document.getElementById("rlc-i-out").textContent = `${I.toFixed(2)} A`;
      document.getElementById("rlc-phi-out").textContent = `${((phi * 180) / Math.PI).toFixed(1)}°`;
      document.getElementById("rlc-q-out").textContent = Q.toFixed(2);
      document.getElementById("rlc-p-out").textContent = `${P.toFixed(0)} W (PF ${(pf * 100).toFixed(0)}%)`;

      const insight = document.getElementById("rlc-insight");
      const ratio = f / f0;
      if (Math.abs(ratio - 1) < 0.04) {
        insight.textContent = `共振状態 (f ≈ f₀ = ${f0.toFixed(1)} Hz)！ 誘導リアクタンス X_L (${XL.toFixed(1)}Ω) と容量リアクタンス X_C (${XC.toFixed(1)}Ω) が打ち消し合い、インピーダンスは最小 |Z| = R となって最大電流が流れています。`;
      } else if (f > f0) {
        insight.textContent = `誘導性領域 (f > f₀)：X_L = ${XL.toFixed(1)}Ω > X_C = ${XC.toFixed(1)}Ω のためコイルが支配的となり、電流の位相が電源電圧より ${((phi * 180) / Math.PI).toFixed(1)}° 遅れています。`;
      } else {
        insight.textContent = `容量性領域 (f < f₀)：X_C = ${XC.toFixed(1)}Ω > X_L = ${XL.toFixed(1)}Ω のためコンデンサが支配的となり、電流の位相が電源電圧より ${Math.abs((phi * 180) / Math.PI).toFixed(1)}° 進んでいます。`;
      }

      return { R, L, C, f, f0, XL, XC, Z, phi, I, VR: I * R, VL: I * XL, VC: I * XC };
    }

    function drawAllRlc() {
      const m = computeRlc();

      // 1. Time waveform
      {
        const { ctx, w, h } = setupHiDPI(waveCanvas, 440, 210);
        const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 8, 4, { l: 34, r: 12, t: 16, b: 20 });
        const midY = pad.t + ph / 2;
        const ampV = ph * 0.4;
        const iMaxRef = Vrms / m.R;
        const ampI = ph * 0.36 * Math.min(1, m.I / Math.max(0.001, iMaxRef));

        // Voltage v_s(t)
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const x = pad.l + u * pw;
          const y = midY - Math.sin(u * Math.PI * 4) * ampV;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = SCOPE.copper;
        ctx.lineWidth = 2.3;
        ctx.stroke();

        // Current i(t)
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const u = i / 180;
          const x = pad.l + u * pw;
          const y = midY - Math.sin(u * Math.PI * 4 - m.phi) * ampI;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = SCOPE.teal;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText("v_s(t) & i(t) 時間波形 (2周期)", pad.l + 6, 13);
      }

      // 2. Phasor Vector Diagram
      {
        const { ctx, w, h } = setupHiDPI(phasorCanvas, 320, 210);
        ctx.fillStyle = SCOPE.bg;
        ctx.fillRect(0, 0, w, h);

        const ox = w * 0.32;
        const oy = h * 0.52;
        const maxV = Math.max(Vrms, m.VR, m.VL, m.VC, 1);
        const scale = Math.min(w * 0.55, h * 0.4) / maxV;

        // Axes
        ctx.strokeStyle = SCOPE.axis;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, oy);
        ctx.lineTo(w - 16, oy);
        ctx.moveTo(ox, 16);
        ctx.lineTo(ox, h - 16);
        ctx.stroke();

        function arrow(x1, y1, x2, y2, color, label) {
          ctx.strokeStyle = color;
          ctx.fillStyle = color;
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          const ang = Math.atan2(y2 - y1, x2 - x1);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x2 - Math.cos(ang - 0.4) * 7, y2 - Math.sin(ang - 0.4) * 7);
          ctx.lineTo(x2 - Math.cos(ang + 0.4) * 7, y2 - Math.sin(ang + 0.4) * 7);
          ctx.closePath();
          ctx.fill();
          if (label) {
            ctx.font = "600 11px 'JetBrains Mono', monospace";
            ctx.fillText(label, x2 + 5, y2 + 4);
          }
        }

        // V_R along +x (reference phase of current I)
        arrow(ox, oy, ox + m.VR * scale, oy, SCOPE.teal, `V_R`);
        // V_L along +y (canvas up = -y)
        arrow(ox, oy, ox, oy - m.VL * scale, SCOPE.cobalt, `V_L`);
        // V_C along -y (canvas down = +y)
        arrow(ox, oy, ox, oy + m.VC * scale, SCOPE.amber, `V_C`);
        // Resultant V_s = V_R + j(V_L - V_C)
        const vx = ox + m.VR * scale;
        const vy = oy - (m.VL - m.VC) * scale;
        arrow(ox, oy, vx, vy, SCOPE.copper, `V_s`);

        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText("フェーザ図 (基準: 電流 I)", 12, 16);
      }

      // 3. Resonance / Frequency Response Curve
      {
        const { ctx, w, h } = setupHiDPI(bodeCanvas, 740, 175);
        const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 8, 4, { l: 48, r: 22, t: 20, b: 26 });
        const fMin = 20;
        const fMax = 2000;
        const logMin = Math.log10(fMin);
        const logMax = Math.log10(fMax);
        const iPeak = Vrms / m.R;

        // Current magnitude curve |I(f)| / I_peak
        ctx.beginPath();
        for (let i = 0; i <= 220; i++) {
          const u = i / 220;
          const freq = Math.pow(10, logMin + u * (logMax - logMin));
          const wFreq = 2 * Math.PI * freq;
          const zMag = Math.hypot(m.R, wFreq * m.L - 1 / (wFreq * m.C));
          const iNorm = (Vrms / zMag) / iPeak;
          const x = pad.l + u * pw;
          const y = pad.t + ph - iNorm * ph * 0.9;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = SCOPE.teal;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Resonant peak marker f0
        if (m.f0 >= fMin && m.f0 <= fMax) {
          const u0 = (Math.log10(m.f0) - logMin) / (logMax - logMin);
          const x0 = pad.l + u0 * pw;
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = "rgba(230, 138, 62, 0.7)";
          ctx.beginPath();
          ctx.moveTo(x0, pad.t);
          ctx.lineTo(x0, pad.t + ph);
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = SCOPE.copper;
          ctx.font = "600 11px 'JetBrains Mono', monospace";
          ctx.fillText(`f₀=${m.f0.toFixed(0)}Hz`, Math.min(w - 78, x0 + 4), pad.t + 12);
        }

        // Current operating frequency marker
        const uf = (Math.log10(Math.max(fMin, Math.min(fMax, m.f))) - logMin) / (logMax - logMin);
        const xf = pad.l + uf * pw;
        const yf = pad.t + ph - (m.I / iPeak) * ph * 0.9;
        ctx.fillStyle = SCOPE.amber;
        ctx.beginPath();
        ctx.arc(xf, yf, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Log ticks
        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        [20, 50, 100, 200, 500, 1000, 2000].forEach((tk) => {
          const ux = (Math.log10(tk) - logMin) / (logMax - logMin);
          ctx.fillText(tk >= 1000 ? `${tk / 1000}k` : `${tk}`, pad.l + ux * pw - 10, h - 8);
        });
        ctx.fillText("共振電流特性 |I(f)| (横軸: 対数周波数 Hz)", pad.l + 6, 14);
      }
    }

    tuneBtn.addEventListener("click", () => {
      const L = Number(lSlider.value) * 1e-3;
      const C = Number(cSlider.value) * 1e-6;
      const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
      fSlider.value = String(Math.round(Math.max(20, Math.min(2000, f0))));
      drawAllRlc();
    });

    [rSlider, lSlider, cSlider, fSlider].forEach((el) => el.addEventListener("input", drawAllRlc));
    registerRedraw(drawAllRlc);
    drawAllRlc();
  }

  /* ========================================================================
     4. Chapter 4: Semiconductor Diode Rectifier & Op-Amp Amplifier Lab
     ======================================================================== */
  function initSemiconductorLab() {
    const tabBtns = document.querySelectorAll("[data-semi-tab]");
    const panes = document.querySelectorAll("[data-semi-pane]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.semiTab;
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        panes.forEach((p) => {
          p.hidden = p.dataset.semiPane !== t;
        });
        redrawAll();
      });
    });

    // --- Tab A: Diode I-V & Rectifier ---
    const ivCanvas = document.getElementById("diode-iv-canvas");
    const rectCanvas = document.getElementById("rectifier-canvas");
    const diodeSelect = document.getElementById("diode-type-select");
    const rectModeBtns = document.querySelectorAll("[data-rect-mode]");
    const vmSlider = document.getElementById("rect-vm-slider");
    const capSlider = document.getElementById("rect-c-slider");

    let rectMode = "full";
    const DIODES = {
      si: { name: "シリコン (Si)", vf: 0.7, color: SCOPE.copper },
      sbd: { name: "ショットキー (SBD)", vf: 0.3, color: SCOPE.teal },
      led: { name: "青色LED (GaN)", vf: 3.0, color: SCOPE.cobalt }
    };

    function drawDiodeLab() {
      if (!ivCanvas || ivCanvas.offsetParent === null) return;
      const activeKey = diodeSelect.value;
      const dInfo = DIODES[activeKey];
      const Vm = Number(vmSlider.value);
      const C_uF = Number(capSlider.value);

      document.getElementById("rect-vm-val").textContent = `${Vm.toFixed(1)} V`;
      document.getElementById("rect-c-val").textContent = C_uF === 0 ? "0 μF (平滑なし)" : `${C_uF} μF`;

      // 1. Shockley I-V curves comparison
      {
        const { ctx, w, h } = setupHiDPI(ivCanvas, 320, 225);
        const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 5, 4, { l: 42, r: 14, t: 20, b: 26 });
        const zeroX = pad.l + pw * 0.22;
        const zeroY = pad.t + ph * 0.85;

        ctx.strokeStyle = SCOPE.axis;
        ctx.beginPath();
        ctx.moveTo(zeroX, pad.t);
        ctx.lineTo(zeroX, pad.t + ph);
        ctx.moveTo(pad.l, zeroY);
        ctx.lineTo(pad.l + pw, zeroY);
        ctx.stroke();

        Object.entries(DIODES).forEach(([k, info]) => {
          const isSel = k === activeKey;
          ctx.beginPath();
          for (let i = 0; i <= 140; i++) {
            const v = -1.0 + (i / 140) * 5.0; // -1V to +4V
            const curr = v <= 0 ? 0 : Math.min(1, 0.015 * (Math.exp((v - info.vf) * 6.5) - Math.exp(-info.vf * 6.5)));
            const x = zeroX + (v / 4.0) * (pw * 0.78);
            const y = zeroY - Math.max(0, curr) * (ph * 0.78);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = info.color;
          ctx.globalAlpha = isSel ? 1 : 0.32;
          ctx.lineWidth = isSel ? 2.8 : 1.5;
          ctx.stroke();
        });
        ctx.globalAlpha = 1;

        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText("ダイオード I-V 特性 (順方向立ち上がり)", pad.l + 4, 14);
        ctx.fillText(`V_F ≈ ${dInfo.vf.toFixed(1)}V`, zeroX + (dInfo.vf / 4) * (pw * 0.78) - 18, h - 8);
      }

      // 2. Rectifier Waveform Simulation (60 Hz AC, load R_L = 500 Ohm)
      {
        const { ctx, w, h } = setupHiDPI(rectCanvas, 420, 225);
        const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 8, 4, { l: 40, r: 14, t: 20, b: 26 });
        const midY = pad.t + ph * 0.55;
        const scaleY = (ph * 0.46) / 24;
        const drop = rectMode === "full" ? 2 * dInfo.vf : dInfo.vf;
        const RL = 500; // Ohm
        const f = 60;
        const totalT = 2.5 / f;
        const N = 360;
        const dt = totalT / N;
        const tau = RL * C_uF * 1e-6;

        // Input AC dashed
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const t = i * dt;
          const vin = Vm * Math.sin(2 * Math.PI * f * t);
          const x = pad.l + (i / N) * pw;
          const y = midY - vin * scaleY;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = "rgba(135, 150, 168, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();

        // Output DC with capacitor discharge
        let vOut = 0;
        let vMaxOut = 0;
        let vMinOut = 999;
        let vSum = 0;
        let sampleCount = 0;

        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const t = i * dt;
          const vin = Vm * Math.sin(2 * Math.PI * f * t);
          const rectRaw = rectMode === "full" ? Math.max(0, Math.abs(vin) - drop) : Math.max(0, vin - drop);

          if (C_uF === 0) {
            vOut = rectRaw;
          } else {
            const decayed = vOut * Math.exp(-dt / tau);
            vOut = Math.max(rectRaw, decayed);
          }

          if (i > N * 0.35) {
            vMaxOut = Math.max(vMaxOut, vOut);
            vMinOut = Math.min(vMinOut, vOut);
            vSum += vOut;
            sampleCount++;
          }

          const x = pad.l + (i / N) * pw;
          const y = midY - vOut * scaleY;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = SCOPE.copper;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        const vAvg = sampleCount > 0 ? vSum / sampleCount : 0;
        const ripple = sampleCount > 0 ? Math.max(0, vMaxOut - vMinOut) : 0;
        document.getElementById("rect-vdc-out").textContent = `${vAvg.toFixed(2)} V`;
        document.getElementById("rect-ripple-out").textContent = `${ripple.toFixed(2)} Vpp`;
        document.getElementById("rect-vpeak-out").textContent = `${Math.max(0, Vm - drop).toFixed(2)} V`;

        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText("整流＋平滑出力波形 (点線: 入力AC)", pad.l + 4, 14);
      }
    }

    diodeSelect.addEventListener("change", drawDiodeLab);
    rectModeBtns.forEach((b) => {
      b.addEventListener("click", () => {
        rectMode = b.dataset.rectMode;
        rectModeBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        drawDiodeLab();
      });
    });
    [vmSlider, capSlider].forEach((el) => el.addEventListener("input", drawDiodeLab));

    // --- Tab B: Op-Amp Amplifier & Clipping ---
    const opCanvas = document.getElementById("opamp-canvas");
    const opModeBtns = document.querySelectorAll("[data-opamp-mode]");
    const rinSlider = document.getElementById("op-rin-slider");
    const rfSlider = document.getElementById("op-rf-slider");
    const vinSlider = document.getElementById("op-vin-slider");
    const vccSlider = document.getElementById("op-vcc-slider");

    let opMode = "inverting";

    function drawOpAmp() {
      if (!opCanvas || opCanvas.offsetParent === null) return;
      const Rin = Number(rinSlider.value);
      const Rf = Number(rfSlider.value);
      const Vin = Number(vinSlider.value);
      const Vcc = Number(vccSlider.value);

      const gain = opMode === "inverting" ? -(Rf / Rin) : 1 + Rf / Rin;
      const gainDb = 20 * Math.log10(Math.abs(gain));
      const idealPeak = Math.abs(gain) * Vin;
      const isClipped = idealPeak > Vcc;

      document.getElementById("op-rin-val").textContent = `${Rin} kΩ`;
      document.getElementById("op-rf-val").textContent = `${Rf} kΩ`;
      document.getElementById("op-vin-val").textContent = `${Vin.toFixed(1)} V`;
      document.getElementById("op-vcc-val").textContent = `±${Vcc} V`;

      document.getElementById("op-gain-out").textContent = `${gain >= 0 ? "+" : ""}${gain.toFixed(2)} 倍 (${gainDb.toFixed(1)} dB)`;
      document.getElementById("op-vout-peak").textContent = `${Math.min(idealPeak, Vcc).toFixed(2)} V`;
      const statusEl = document.getElementById("op-clip-status");
      statusEl.textContent = isClipped ? "飽和クリッピング発生！" : "正常線形増幅";
      statusEl.className = `readout-value ${isClipped ? "warn" : "teal"}`;

      const { ctx, w, h } = setupHiDPI(opCanvas, 560, 265);
      const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 8, 4, { l: 42, r: 16, t: 20, b: 24 });
      const midY = pad.t + ph / 2;
      const scaleY = (ph * 0.45) / 16; // max ±16V range

      // Supply rail lines ±Vcc
      const railTop = midY - Vcc * scaleY;
      const railBot = midY + Vcc * scaleY;
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "rgba(248, 113, 113, 0.55)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(pad.l, railTop);
      ctx.lineTo(pad.l + pw, railTop);
      ctx.moveTo(pad.l, railBot);
      ctx.lineTo(pad.l + pw, railBot);
      ctx.stroke();
      ctx.restore();

      // Input waveform v_in(t)
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const u = i / 220;
        const x = pad.l + u * pw;
        const y = midY - Vin * Math.sin(u * Math.PI * 4) * scaleY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = SCOPE.teal;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Output waveform v_out(t) (clipped at ±Vcc)
      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const u = i / 220;
        const x = pad.l + u * pw;
        const raw = gain * Vin * Math.sin(u * Math.PI * 4);
        const clamped = Math.max(-Vcc, Math.min(Vcc, raw));
        const y = midY - clamped * scaleY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isClipped ? SCOPE.crimson : SCOPE.copper;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.fillStyle = SCOPE.muted;
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText(`+Vcc`, 4, railTop + 4);
      ctx.fillText(`-Vcc`, 4, railBot + 4);
      ctx.fillText("青緑: 入力 V_in / 銅色: 出力 V_out (赤破線: 電源レール)", pad.l + 6, 14);
    }

    opModeBtns.forEach((b) => {
      b.addEventListener("click", () => {
        opMode = b.dataset.opampMode;
        opModeBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        drawOpAmp();
      });
    });
    [rinSlider, rfSlider, vinSlider, vccSlider].forEach((el) => el.addEventListener("input", drawOpAmp));

    registerRedraw(drawDiodeLab);
    registerRedraw(drawOpAmp);
    drawDiodeLab();
    drawOpAmp();
  }

  /* ========================================================================
     5. Chapter 5: Digital Logic Gates & 4-Bit Ripple-Carry Adder
     ======================================================================== */
  function initDigitalLab() {
    const GATES = window.EE_ATLAS_DATA.LOGIC_GATES;

    const tabBtns = document.querySelectorAll("[data-dig-tab]");
    const panes = document.querySelectorAll("[data-dig-pane]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.digTab;
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        panes.forEach((p) => {
          p.hidden = p.dataset.digPane !== t;
        });
        redrawAll();
      });
    });

    // --- Tab A: Logic Gate Explorer ---
    const gateCanvas = document.getElementById("logic-gate-canvas");
    const gateBtns = document.querySelectorAll("[data-gate]");
    const btnA = document.getElementById("logic-in-a");
    const btnB = document.getElementById("logic-in-b");
    const btnC = document.getElementById("logic-in-c");
    const ttBody = document.getElementById("logic-truth-body");
    const ttHead = document.getElementById("logic-truth-head");

    let curGate = "NAND";
    let inA = 1;
    let inB = 0;
    let inC = 0;

    function updateGateUi() {
      const g = GATES[curGate];
      btnB.hidden = !g.inputs.includes("B");
      btnC.hidden = !g.inputs.includes("Cin");

      const syncBit = (el, val) => {
        el.classList.toggle("is-high", val === 1);
        el.querySelector(".bit-toggle-val").textContent = String(val);
      };
      syncBit(btnA, inA);
      syncBit(btnB, inB);
      syncBit(btnC, inC);

      document.getElementById("logic-gate-title").textContent = g.name;
      document.getElementById("logic-gate-expr").textContent = g.expr;
      document.getElementById("logic-gate-cmos").textContent = g.cmos;
      document.getElementById("logic-gate-desc").textContent = g.desc;

      // Render Truth Table
      const isFA = curGate === "FULL_ADDER";
      const isNot = curGate === "NOT";
      ttHead.innerHTML = isFA
        ? "<tr><th>A</th><th>B</th><th>C_in</th><th>和 S</th><th>桁上 C_out</th></tr>"
        : isNot
          ? "<tr><th>A</th><th>出力 Y</th></tr>"
          : "<tr><th>A</th><th>B</th><th>出力 Y</th></tr>";

      let rowsHtml = "";
      if (isNot) {
        [0, 1].forEach((a) => {
          const out = g.eval(a).Y;
          const active = a === inA ? ' class="is-highlighted"' : "";
          rowsHtml += `<tr${active}><td class="mono">${a}</td><td class="mono">${out}</td></tr>`;
        });
      } else if (!isFA) {
        [
          [0, 0],
          [0, 1],
          [1, 0],
          [1, 1]
        ].forEach(([a, b]) => {
          const out = g.eval(a, b).Y;
          const active = a === inA && b === inB ? ' class="is-highlighted"' : "";
          rowsHtml += `<tr${active}><td class="mono">${a}</td><td class="mono">${b}</td><td class="mono">${out}</td></tr>`;
        });
      } else {
        for (let a = 0; a <= 1; a++) {
          for (let b = 0; b <= 1; b++) {
            for (let c = 0; c <= 1; c++) {
              const out = g.eval(a, b, c);
              const active = a === inA && b === inB && c === inC ? ' class="is-highlighted"' : "";
              rowsHtml += `<tr${active}><td class="mono">${a}</td><td class="mono">${b}</td><td class="mono">${c}</td><td class="mono">${out.S}</td><td class="mono">${out.Cout}</td></tr>`;
            }
          }
        }
      }
      ttBody.innerHTML = rowsHtml;

      drawGateCanvas();
    }

    function drawGateCanvas() {
      if (!gateCanvas || gateCanvas.offsetParent === null) return;
      const { ctx, w, h } = setupHiDPI(gateCanvas, 460, 220);
      const g = GATES[curGate];
      const out = g.eval(inA, inB, inC);

      ctx.fillStyle = SCOPE.bg;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.48;
      const cy = h * 0.5;
      const wireColor = (bit) => (bit ? SCOPE.copper : "#475569");

      function drawWire(x1, y1, x2, y2, bit, label) {
        ctx.strokeStyle = wireColor(bit);
        ctx.lineWidth = bit ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (label) {
          ctx.fillStyle = bit ? SCOPE.copper : SCOPE.muted;
          ctx.font = "700 13px 'JetBrains Mono', monospace";
          ctx.fillText(`${label}=${bit}`, x1 - 44, y1 + 4);
        }
      }

      // Draw input wires
      if (curGate === "NOT") {
        drawWire(64, cy, cx - 42, cy, inA, "A");
      } else if (curGate === "FULL_ADDER") {
        drawWire(64, cy - 42, cx - 54, cy - 42, inA, "A");
        drawWire(64, cy, cx - 54, cy, inB, "B");
        drawWire(64, cy + 42, cx - 54, cy + 42, inC, "Cin");
      } else {
        drawWire(64, cy - 26, cx - 44, cy - 26, inA, "A");
        drawWire(64, cy + 26, cx - 44, cy + 26, inB, "B");
      }

      // Draw Gate Body
      ctx.fillStyle = "#1d2634";
      ctx.strokeStyle = SCOPE.text;
      ctx.lineWidth = 2.4;

      if (curGate === "FULL_ADDER") {
        ctx.beginPath();
        ctx.roundRect(cx - 54, cy - 62, 108, 124, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = SCOPE.text;
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("FULL", cx, cy - 6);
        ctx.fillText("ADDER", cx, cy + 12);
        ctx.textAlign = "start";

        // Outputs S & Cout
        drawWire(cx + 54, cy - 26, w - 76, cy - 26, out.S);
        drawWire(cx + 54, cy + 26, w - 76, cy + 26, out.Cout);

        [
          { y: cy - 26, bit: out.S, lbl: "S" },
          { y: cy + 26, bit: out.Cout, lbl: "Cout" }
        ].forEach((o) => {
          ctx.beginPath();
          ctx.arc(w - 60, o.y, 13, 0, Math.PI * 2);
          ctx.fillStyle = o.bit ? SCOPE.teal : "#1f2937";
          ctx.fill();
          ctx.strokeStyle = o.bit ? "#ffffff" : "#4b5563";
          ctx.stroke();
          ctx.fillStyle = o.bit ? "#0c1016" : SCOPE.muted;
          ctx.font = "700 12px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText(String(o.bit), w - 60, o.y + 4);
          ctx.fillStyle = SCOPE.text;
          ctx.fillText(o.lbl, w - 26, o.y + 4);
          ctx.textAlign = "start";
        });
      } else {
        // Gate box / ANSI stylized emblem
        ctx.beginPath();
        ctx.roundRect(cx - 44, cy - 42, 88, 84, curGate === "NOT" ? 8 : 16);
        ctx.fill();
        ctx.stroke();

        const hasBubble = ["NOT", "NAND", "NOR", "XNOR"].includes(curGate);
        if (hasBubble) {
          ctx.beginPath();
          ctx.arc(cx + 51, cy, 7, 0, Math.PI * 2);
          ctx.fillStyle = "#1d2634";
          ctx.fill();
          ctx.stroke();
        }

        ctx.fillStyle = SCOPE.text;
        ctx.font = "700 15px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(curGate, cx, cy + 5);
        ctx.textAlign = "start";

        const outStart = hasBubble ? cx + 58 : cx + 44;
        drawWire(outStart, cy, w - 82, cy, out.Y);

        // Output LED
        if (out.Y) {
          ctx.beginPath();
          ctx.arc(w - 62, cy, 24, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(45, 212, 191, 0.2)";
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(w - 62, cy, 16, 0, Math.PI * 2);
        ctx.fillStyle = out.Y ? SCOPE.teal : "#1f2937";
        ctx.fill();
        ctx.strokeStyle = out.Y ? "#ffffff" : "#4b5563";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = out.Y ? "#0c1016" : SCOPE.muted;
        ctx.font = "700 14px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(String(out.Y), w - 62, cy + 5);
        ctx.fillStyle = SCOPE.text;
        ctx.font = "600 11px 'JetBrains Mono', monospace";
        ctx.fillText("OUT Y", w - 62, cy + 32);
        ctx.textAlign = "start";
      }
    }

    gateBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        curGate = btn.dataset.gate;
        gateBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        updateGateUi();
      });
    });

    btnA.addEventListener("click", () => {
      inA = inA ? 0 : 1;
      updateGateUi();
    });
    btnB.addEventListener("click", () => {
      inB = inB ? 0 : 1;
      updateGateUi();
    });
    btnC.addEventListener("click", () => {
      inC = inC ? 0 : 1;
      updateGateUi();
    });

    // --- Tab B: 4-Bit Ripple-Carry Adder ---
    const adderCanvas = document.getElementById("adder4-canvas");
    const bitsA = [0, 1, 0, 1]; // MSB..LSB -> 5
    const bitsB = [0, 0, 1, 1]; // MSB..LSB -> 3

    function renderBitControls() {
      document.querySelectorAll("[data-add-a]").forEach((btn) => {
        const idx = Number(btn.dataset.addA);
        btn.classList.toggle("is-high", bitsA[idx] === 1);
        btn.querySelector(".bit-toggle-val").textContent = String(bitsA[idx]);
      });
      document.querySelectorAll("[data-add-b]").forEach((btn) => {
        const idx = Number(btn.dataset.addB);
        btn.classList.toggle("is-high", bitsB[idx] === 1);
        btn.querySelector(".bit-toggle-val").textContent = String(bitsB[idx]);
      });
      drawAdder4();
    }

    function drawAdder4() {
      if (!adderCanvas || adderCanvas.offsetParent === null) return;
      const { ctx, w, h } = setupHiDPI(adderCanvas, 680, 210);
      ctx.fillStyle = SCOPE.bg;
      ctx.fillRect(0, 0, w, h);

      // Compute ripple carry from LSB (idx 3) to MSB (idx 0)
      let carry = 0;
      const stages = [];
      for (let i = 3; i >= 0; i--) {
        const a = bitsA[i];
        const b = bitsB[i];
        const s = a ^ b ^ carry;
        const cout = (a & b) | (carry & (a ^ b));
        stages[i] = { bitPos: 3 - i, a, b, cin: carry, s, cout };
        carry = cout;
      }

      const valA = bitsA[0] * 8 + bitsA[1] * 4 + bitsA[2] * 2 + bitsA[3];
      const valB = bitsB[0] * 8 + bitsB[1] * 4 + bitsB[2] * 2 + bitsB[3];
      const sum = valA + valB;
      const binStr = sum.toString(2).padStart(5, "0");

      document.getElementById("adder-dec-out").textContent = `${valA} + ${valB} = ${sum}`;
      document.getElementById("adder-bin-out").textContent = `${binStr}₂ (0x${sum.toString(16).toUpperCase()})`;
      const ovEl = document.getElementById("adder-overflow-out");
      ovEl.textContent = carry ? "C_out = 1 (4bit桁あふれ)" : "C_out = 0 (4bit範囲内)";
      ovEl.className = `readout-value ${carry ? "accent" : "teal"}`;

      const boxW = Math.min(110, (w - 110) / 4 - 18);
      const boxH = 74;
      const gap = (w - 90 - boxW * 4) / 3;
      const startX = 68;
      const boxY = 66;

      stages.forEach((st, idx) => {
        const x = startX + idx * (boxW + gap);
        const midX = x + boxW / 2;

        // Input wires A and B from top
        const ax = x + boxW * 0.3;
        const bx = x + boxW * 0.7;
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = st.a ? SCOPE.copper : "#475569";
        ctx.beginPath();
        ctx.moveTo(ax, 26);
        ctx.lineTo(ax, boxY);
        ctx.stroke();

        ctx.strokeStyle = st.b ? SCOPE.cobalt : "#475569";
        ctx.beginPath();
        ctx.moveTo(bx, 26);
        ctx.lineTo(bx, boxY);
        ctx.stroke();

        ctx.font = "700 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = st.a ? SCOPE.copper : SCOPE.muted;
        ctx.fillText(`A${st.bitPos}=${st.a}`, ax, 19);
        ctx.fillStyle = st.b ? SCOPE.cobalt : SCOPE.muted;
        ctx.fillText(`B${st.bitPos}=${st.b}`, bx, 19);

        // Full Adder block
        ctx.fillStyle = "#1d2634";
        ctx.strokeStyle = SCOPE.text;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, boxY, boxW, boxH, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = SCOPE.text;
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.fillText(`FA${st.bitPos}`, midX, boxY + 33);
        ctx.fillStyle = SCOPE.muted;
        ctx.font = "10px 'JetBrains Mono', monospace";
        ctx.fillText(`Cin=${st.cin}`, midX, boxY + 52);

        // Sum wire downward
        ctx.strokeStyle = st.s ? SCOPE.teal : "#475569";
        ctx.lineWidth = st.s ? 3.2 : 2;
        ctx.beginPath();
        ctx.moveTo(midX, boxY + boxH);
        ctx.lineTo(midX, boxY + boxH + 26);
        ctx.stroke();

        ctx.fillStyle = st.s ? SCOPE.teal : SCOPE.muted;
        ctx.font = "700 13px 'JetBrains Mono', monospace";
        ctx.fillText(`S${st.bitPos} = ${st.s}`, midX, boxY + boxH + 44);

        // Carry arrow going left (from idx to idx-1)
        const cy = boxY + boxH / 2;
        ctx.strokeStyle = st.cout ? SCOPE.amber : "#475569";
        ctx.lineWidth = st.cout ? 3 : 1.8;
        ctx.beginPath();
        if (idx > 0) {
          ctx.moveTo(x, cy);
          ctx.lineTo(x - gap, cy);
        } else {
          ctx.moveTo(x, cy);
          ctx.lineTo(18, cy);
        }
        ctx.stroke();

        ctx.fillStyle = st.cout ? SCOPE.amber : SCOPE.muted;
        ctx.font = "700 10px 'JetBrains Mono', monospace";
        ctx.fillText(idx === 0 ? `Cout=${st.cout}` : `C${st.bitPos + 1}=${st.cout}`, idx === 0 ? 34 : x - gap / 2, cy - 8);
      });
      ctx.textAlign = "start";
    }

    document.querySelectorAll("[data-add-a]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.addA);
        bitsA[i] = bitsA[i] ? 0 : 1;
        renderBitControls();
      });
    });
    document.querySelectorAll("[data-add-b]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.addB);
        bitsB[i] = bitsB[i] ? 0 : 1;
        renderBitControls();
      });
    });
    document.querySelectorAll("[data-adder-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [a, b] = btn.dataset.adderPreset.split(",").map(Number);
        for (let i = 0; i < 4; i++) {
          bitsA[i] = (a >> (3 - i)) & 1;
          bitsB[i] = (b >> (3 - i)) & 1;
        }
        renderBitControls();
      });
    });

    registerRedraw(drawGateCanvas);
    registerRedraw(drawAdder4);
    updateGateUi();
    renderBitControls();
  }

  /* ========================================================================
     6. Chapter 6: Fourier Series Synthesizer & PID Control Step Response
     ======================================================================== */
  function initSignalsControlLab() {
    const tabBtns = document.querySelectorAll("[data-sig-tab]");
    const panes = document.querySelectorAll("[data-sig-pane]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.sigTab;
        tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        panes.forEach((p) => {
          p.hidden = p.dataset.sigPane !== t;
        });
        redrawAll();
      });
    });

    // --- Tab A: Fourier Series Synthesizer ---
    const fWaveCanvas = document.getElementById("fourier-wave-canvas");
    const fSpecCanvas = document.getElementById("fourier-spec-canvas");
    const waveBtns = document.querySelectorAll("[data-fourier-wave]");
    const harmSlider = document.getElementById("fourier-n-slider");
    const idealCb = document.getElementById("fourier-show-ideal");

    let waveType = "square";

    function getHarmonics(type, maxN) {
      const terms = [];
      for (let n = 1; n <= maxN; n++) {
        if (type === "square") {
          if (n % 2 === 1) terms.push({ n, amp: 4 / (Math.PI * n), fn: "sin" });
        } else if (type === "sawtooth") {
          const sign = n % 2 === 1 ? 1 : -1;
          terms.push({ n, amp: (2 * sign) / (Math.PI * n), fn: "sin" });
        } else if (type === "triangle") {
          if (n % 2 === 1) {
            const sign = ((n - 1) / 2) % 2 === 0 ? 1 : -1;
            terms.push({ n, amp: (8 * sign) / (Math.PI * Math.PI * n * n), fn: "sin" });
          }
        } else if (type === "rectified") {
          if (n % 2 === 0) {
            terms.push({ n, amp: -4 / (Math.PI * (n * n - 1)), fn: "cos" });
          }
        }
      }
      return terms;
    }

    function idealWave(type, theta) {
      const t = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      if (type === "square") return t < Math.PI ? 1 : -1;
      if (type === "sawtooth") return t < Math.PI ? t / Math.PI : t / Math.PI - 2;
      if (type === "triangle") {
        if (t < Math.PI / 2) return (2 * t) / Math.PI;
        if (t < (3 * Math.PI) / 2) return 2 - (2 * t) / Math.PI;
        return (2 * t) / Math.PI - 4;
      }
      return Math.abs(Math.sin(t)) * 1.4 - 0.9;
    }

    function drawFourier() {
      if (!fWaveCanvas || fWaveCanvas.offsetParent === null) return;
      const maxN = Number(harmSlider.value);
      document.getElementById("fourier-n-val").textContent = `最大 ${maxN} 次高調波まで合成`;

      const terms = getHarmonics(waveType, maxN);
      const dcOffset = waveType === "rectified" ? (2 / Math.PI) * 1.4 - 0.9 : 0;

      // 1. Time Domain
      {
        const { ctx, w, h } = setupHiDPI(fWaveCanvas, 420, 235);
        const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 8, 4, { l: 34, r: 12, t: 20, b: 22 });
        const midY = pad.t + ph / 2;
        const scaleY = ph * 0.36;

        if (idealCb.checked) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          for (let i = 0; i <= 260; i++) {
            const u = i / 260;
            const theta = u * Math.PI * 4;
            const val = idealWave(waveType, theta);
            const x = pad.l + u * pw;
            const y = midY - val * scaleY;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = "rgba(135, 150, 168, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }

        ctx.beginPath();
        for (let i = 0; i <= 280; i++) {
          const u = i / 280;
          const theta = u * Math.PI * 4;
          let sum = dcOffset;
          for (const tr of terms) {
            const mult = waveType === "rectified" ? 1.4 : 1;
            sum += mult * tr.amp * (tr.fn === "sin" ? Math.sin(tr.n * theta) : Math.cos(tr.n * theta));
          }
          const x = pad.l + u * pw;
          const y = midY - sum * scaleY;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = SCOPE.copper;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText(`時間領域：正弦波 ${terms.length} 本の重ね合わせ`, pad.l + 4, 14);
      }

      // 2. Frequency Spectrum Bar Chart
      {
        const { ctx, w, h } = setupHiDPI(fSpecCanvas, 320, 235);
        const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 5, 4, { l: 38, r: 12, t: 20, b: 26 });
        const baseY = pad.t + ph;
        const slots = 25;
        const barW = Math.max(4, pw / slots - 3);

        for (let n = 1; n <= slots; n++) {
          const found = terms.find((t) => t.n === n);
          const mag = found ? Math.abs(found.amp) : 0;
          const barH = Math.min(ph * 0.9, (mag / 1.35) * ph * 0.88);
          const x = pad.l + ((n - 0.5) / slots) * pw - barW / 2;
          if (barH > 0.5) {
            ctx.fillStyle = n <= maxN ? SCOPE.teal : "rgba(45, 212, 191, 0.2)";
            ctx.fillRect(x, baseY - barH, barW, barH);
          }
          if (n === 1 || n % 5 === 0) {
            ctx.fillStyle = SCOPE.muted;
            ctx.font = "10px 'JetBrains Mono', monospace";
            ctx.fillText(`${n}f`, x - 2, h - 8);
          }
        }
        ctx.fillStyle = SCOPE.muted;
        ctx.font = "11px 'JetBrains Mono', monospace";
        ctx.fillText("周波数領域：高調波スペクトル |C_n|", pad.l + 4, 14);
      }
    }

    waveBtns.forEach((b) => {
      b.addEventListener("click", () => {
        waveType = b.dataset.fourierWave;
        waveBtns.forEach((x) => x.classList.toggle("is-active", x === b));
        drawFourier();
      });
    });
    harmSlider.addEventListener("input", drawFourier);
    idealCb.addEventListener("change", drawFourier);

    // --- Tab B: PID Feedback Control Loop ---
    const pidCanvas = document.getElementById("pid-canvas");
    const kpSlider = document.getElementById("pid-kp-slider");
    const kiSlider = document.getElementById("pid-ki-slider");
    const kdSlider = document.getElementById("pid-kd-slider");
    const distCb = document.getElementById("pid-disturbance");
    const pidPresets = document.querySelectorAll("[data-pid-preset]");

    function drawPid() {
      if (!pidCanvas || pidCanvas.offsetParent === null) return;
      const kp = Number(kpSlider.value);
      const ki = Number(kiSlider.value);
      const kd = Number(kdSlider.value);
      const addDist = distCb.checked;

      document.getElementById("pid-kp-val").textContent = kp.toFixed(1);
      document.getElementById("pid-ki-val").textContent = ki.toFixed(1);
      document.getElementById("pid-kd-val").textContent = kd.toFixed(1);

      // Simulate 2nd-order plant: y'' + 1.2 y' + 1.0 y = u(t) + d(t)
      const T = 10.0;
      const dt = 0.01;
      const steps = Math.round(T / dt);
      let y = 0;
      let v = 0;
      let integral = 0;
      let prevErr = 1;
      const ys = new Float32Array(steps + 1);
      const us = new Float32Array(steps + 1);

      let peak = 0;
      let riseTime = null;
      let settleIdx = 0;

      for (let i = 0; i <= steps; i++) {
        const t = i * dt;
        const err = 1.0 - y;
        integral = Math.max(-15, Math.min(15, integral + err * dt));
        const deriv = i === 0 ? 0 : (err - prevErr) / dt;
        prevErr = err;

        const u = Math.max(-25, Math.min(25, kp * err + ki * integral + kd * deriv));
        const dist = addDist && t >= 5.0 && t <= 5.35 ? -3.2 : 0;
        const a = u + dist - 1.2 * v - 1.0 * y;

        ys[i] = y;
        us[i] = u;

        if (t < 4.9) {
          if (y > peak) peak = y;
          if (riseTime === null && y >= 0.9) riseTime = t;
          if (Math.abs(y - 1.0) > 0.02) settleIdx = i;
        }

        v += a * dt;
        y += v * dt;
      }

      const overshoot = Math.max(0, (peak - 1.0) * 100);
      const ssErr = Math.abs(1.0 - ys[steps]) * 100;

      document.getElementById("pid-rise-out").textContent = riseTime ? `${riseTime.toFixed(2)} s` : "未到達";
      document.getElementById("pid-os-out").textContent = `${overshoot.toFixed(1)} %`;
      document.getElementById("pid-settle-out").textContent = `${(settleIdx * dt).toFixed(2)} s`;
      document.getElementById("pid-err-out").textContent = `${ssErr.toFixed(1)} %`;

      const { ctx, w, h } = setupHiDPI(pidCanvas, 580, 260);
      const { pw, ph, pad } = drawScopeGraticule(ctx, w, h, 10, 4, { l: 42, r: 16, t: 20, b: 26 });
      const yMin = -0.2;
      const yMax = 1.8;
      const toY = (val) => pad.t + ph - ((val - yMin) / (yMax - yMin)) * ph;

      // Target Setpoint = 1.0
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = SCOPE.teal;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pad.l, toY(1.0));
      ctx.lineTo(pad.l + pw, toY(1.0));
      ctx.stroke();
      ctx.restore();

      // Disturbance marker at t = 5s
      if (addDist) {
        const dx = pad.l + 0.5 * pw;
        ctx.fillStyle = "rgba(248, 113, 113, 0.14)";
        ctx.fillRect(dx, pad.t, 0.035 * pw, ph);
        ctx.fillStyle = SCOPE.crimson;
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillText("外乱 t=5s", dx + 3, pad.t + 14);
      }

      // Response y(t)
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 2) {
        const x = pad.l + (i / steps) * pw;
        const py = Math.max(pad.t, Math.min(pad.t + ph, toY(ys[i])));
        if (i === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.strokeStyle = SCOPE.copper;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.fillStyle = SCOPE.muted;
      ctx.font = "11px 'JetBrains Mono', monospace";
      ctx.fillText("1.0", 12, toY(1.0) + 4);
      ctx.fillText("0.0", 12, toY(0.0) + 4);
      ctx.fillText("0s", pad.l, h - 8);
      ctx.fillText("5s", pad.l + pw * 0.5 - 6, h - 8);
      ctx.fillText("10s", pad.l + pw - 20, h - 8);
      ctx.fillText("ステップ応答 y(t) — 青緑破線: 目標値 1.0", pad.l + 6, 14);
    }

    pidPresets.forEach((btn) => {
      btn.addEventListener("click", () => {
        const [p, i, d] = btn.dataset.pidPreset.split(",");
        kpSlider.value = p;
        kiSlider.value = i;
        kdSlider.value = d;
        pidPresets.forEach((x) => x.classList.toggle("is-active", x === btn));
        drawPid();
      });
    });

    [kpSlider, kiSlider, kdSlider].forEach((el) => el.addEventListener("input", drawPid));
    distCb.addEventListener("change", drawPid);

    registerRedraw(drawFourier);
    registerRedraw(drawPid);
    drawFourier();
    drawPid();
  }

  window.EE_ATLAS_SIMS = {
    initAll() {
      initHeroOscilloscope();
      initElectricFieldLab();
      initDcWorkbench();
      initRlcLab();
      initSemiconductorLab();
      initDigitalLab();
      initSignalsControlLab();
    },
    redrawAll
  };
})();
