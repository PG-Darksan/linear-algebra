/* ==========================================================================
   線形代数アトラス (Linear Algebra Atlas) — Interactive Visual Laboratories
   Hero Live Stage + 5 Real-Time Mathematical Canvas/DOM Labs
   ========================================================================== */

(function (global) {
  "use strict";

  const E = global.LA_ENGINE;
  const $ = (sel, root = document) => root.querySelector(sel);

  function getThemeColors() {
    const cs = getComputedStyle(document.documentElement);
    const read = (v, fb) => (cs.getPropertyValue(v) || "").trim() || fb;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      bg: read("--bg-canvas", isDark ? "#141920" : "#fcfbf8"),
      gridMajor: isDark ? "rgba(148, 163, 184, 0.16)" : "rgba(30, 41, 59, 0.11)",
      gridMinor: isDark ? "rgba(148, 163, 184, 0.08)" : "rgba(30, 41, 59, 0.055)",
      axis: isDark ? "rgba(226, 232, 240, 0.45)" : "rgba(30, 41, 59, 0.42)",
      text: read("--text-primary", isDark ? "#edf0f5" : "#1a1d21"),
      muted: read("--text-muted", isDark ? "#8b95a5" : "#6c727f"),
      primary: read("--accent-primary", isDark ? "#60a5fa" : "#1d4ed8"),
      warm: read("--accent-warm", isDark ? "#fb923c" : "#c2410c"),
      emerald: read("--accent-emerald", isDark ? "#2dd4bf" : "#0f766e"),
      ochre: read("--accent-ochre", isDark ? "#f59e0b" : "#b45309"),
      danger: read("--accent-danger", isDark ? "#f87171" : "#dc2626"),
      transformedGrid: isDark ? "rgba(96, 165, 250, 0.25)" : "rgba(29, 78, 216, 0.2)"
    };
  }

  function setupHiDPICanvas(canvas, cssW, cssH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(100, Math.floor(cssW));
    const h = Math.max(100, Math.floor(cssH));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width = 2.6, headLen = 10) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const angle = Math.atan2(dy, dx);
    const hl = Math.min(headLen, len * 0.45);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(angle) * (hl * 0.65), y2 - Math.sin(angle) * (hl * 0.65));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(angle - Math.PI / 6.5), y2 - hl * Math.sin(angle - Math.PI / 6.5));
    ctx.lineTo(x2 - hl * Math.cos(angle + Math.PI / 6.5), y2 - hl * Math.sin(angle + Math.PI / 6.5));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     Shared 2D Transformation Renderer (Used in Hero & Lab 1)
     ------------------------------------------------------------------------ */
  function drawLinearTransform2D(canvas, state, options = {}) {
    const rect = canvas.getBoundingClientRect();
    const cssW = rect.width || options.fallbackW || 560;
    const cssH = rect.height || options.fallbackH || 380;
    const { ctx, w, h } = setupHiDPICanvas(canvas, cssW, cssH);
    const C = getThemeColors();

    const range = options.range || 4.2;
    const scale = Math.min(w, h) / (range * 2);
    const cx = w / 2;
    const cy = h / 2;
    const toPx = (x, y) => [cx + x * scale, cy - y * scale];

    // Interpolated matrix M(t) = (1 - t) I + t A
    const t = state.t;
    const a = 1 - t + t * state.a;
    const b = t * state.b;
    const c = t * state.c;
    const d = 1 - t + t * state.d;
    const applyM = (x, y) => [a * x + b * y, c * x + d * y];

    // Background
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, w, h);

    // Original faint reference grid
    const gridN = Math.ceil(range) + 3;
    ctx.lineWidth = 1;
    ctx.strokeStyle = C.gridMinor;
    for (let i = -gridN; i <= gridN; i++) {
      const [x1, y1] = toPx(i, -gridN);
      const [x2, y2] = toPx(i, gridN);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const [hx1, hy1] = toPx(-gridN, i);
      const [hx2, hy2] = toPx(gridN, i);
      ctx.beginPath(); ctx.moveTo(hx1, hy1); ctx.lineTo(hx2, hy2); ctx.stroke();
    }

    // Transformed coordinate grid
    ctx.strokeStyle = C.transformedGrid;
    ctx.lineWidth = 1.1;
    const tg = 6;
    for (let i = -tg; i <= tg; i++) {
      const p1 = applyM(i, -tg);
      const p2 = applyM(i, tg);
      const [sx1, sy1] = toPx(p1[0], p1[1]);
      const [sx2, sy2] = toPx(p2[0], p2[1]);
      ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();

      const q1 = applyM(-tg, i);
      const q2 = applyM(tg, i);
      const [tx1, ty1] = toPx(q1[0], q1[1]);
      const [tx2, ty2] = toPx(q2[0], q2[1]);
      ctx.beginPath(); ctx.moveTo(tx1, ty1); ctx.lineTo(tx2, ty2); ctx.stroke();
    }

    // Standard axes
    ctx.strokeStyle = C.axis;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h); ctx.stroke();

    // Unit square -> Transformed parallelogram (Determinant visualization)
    const detNow = a * d - b * c;
    if (options.showSquare !== false) {
      const o = toPx(0, 0);
      const e1 = toPx(a, c);
      const e2 = toPx(b, d);
      const sum = toPx(a + b, c + d);

      // Original unit square dashed outline
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1;
      const u1 = toPx(1, 0), u2 = toPx(1, 1), u3 = toPx(0, 1);
      ctx.beginPath();
      ctx.moveTo(o[0], o[1]); ctx.lineTo(u1[0], u1[1]);
      ctx.lineTo(u2[0], u2[1]); ctx.lineTo(u3[0], u3[1]);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Transformed parallelogram
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(o[0], o[1]); ctx.lineTo(e1[0], e1[1]);
      ctx.lineTo(sum[0], sum[1]); ctx.lineTo(e2[0], e2[1]);
      ctx.closePath();
      if (Math.abs(detNow) < 1e-4) {
        ctx.fillStyle = "rgba(220, 38, 38, 0.2)";
        ctx.strokeStyle = C.danger;
      } else if (detNow > 0) {
        ctx.fillStyle = C.isDark ? "rgba(45, 212, 191, 0.18)" : "rgba(15, 118, 110, 0.14)";
        ctx.strokeStyle = C.emerald;
      } else {
        ctx.fillStyle = C.isDark ? "rgba(251, 146, 60, 0.2)" : "rgba(194, 65, 12, 0.16)";
        ctx.strokeStyle = C.warm;
      }
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // SVD: Unit circle -> Ellipse & singular axes
    if (options.showSVD) {
      // Original unit circle (dashed)
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Transformed ellipse
      ctx.save();
      ctx.strokeStyle = C.ochre;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const steps = 72;
      for (let i = 0; i <= steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        const p = applyM(Math.cos(ang), Math.sin(ang));
        const [px, py] = toPx(p[0], p[1]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Singular semi-axes sigma_1 u_1 and sigma_2 u_2
      const svdNow = E.computeSVD2x2(a, b, c, d);
      const o = toPx(0, 0);
      for (let i = 0; i < 2; i++) {
        const sig = svdNow.s[i];
        if (sig < 1e-4) continue;
        const tip = toPx(sig * svdNow.u[i][0], sig * svdNow.u[i][1]);
        drawArrow(ctx, o[0], o[1], tip[0], tip[1], C.ochre, 2.1, 8);
        ctx.fillStyle = C.ochre;
        ctx.font = "600 11px 'JetBrains Mono', monospace";
        ctx.fillText(`σ${i + 1}u${i + 1}`, tip[0] + 6, tip[1] - 4);
      }
      ctx.restore();
    }

    // Real Eigenvectors of target matrix A (drawn as infinite invariant lines)
    if (options.showEigen) {
      const info = E.analyze2x2(state.a, state.b, state.c, state.d);
      if (info.eigenType !== "complex" && info.eigenvectors.length > 0) {
        ctx.save();
        info.eigenvectors.forEach((ev, idx) => {
          const col = idx === 0 ? C.emerald : C.ochre;
          const p1 = toPx(-ev[0] * range * 1.6, -ev[1] * range * 1.6);
          const p2 = toPx(ev[0] * range * 1.6, ev[1] * range * 1.6);
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p1[0], p1[1]);
          ctx.lineTo(p2[0], p2[1]);
          ctx.stroke();

          // Eigenvalue scaled arrow
          ctx.setLineDash([]);
          const lam = info.eigenvalues[idx] ? info.eigenvalues[idx].re : info.eigenvalues[0].re;
          const o = toPx(0, 0);
          const scaledTip = toPx(ev[0] * lam, ev[1] * lam);
          if (Math.abs(lam) > 0.05) {
            drawArrow(ctx, o[0], o[1], scaledTip[0], scaledTip[1], col, 2.2, 8);
          }
          const lbl = toPx(ev[0] * 2.1, ev[1] * 2.1);
          ctx.fillStyle = col;
          ctx.font = "700 11px 'JetBrains Mono', monospace";
          ctx.fillText(`λ${idx + 1}=${E.fmtNum(lam, 2)}`, lbl[0] + 5, lbl[1] - 5);
        });
        ctx.restore();
      }
    }

    // Sample test vector x = (1, 1) -> M(t)x
    if (options.showTestVec) {
      const o = toPx(0, 0);
      const tx = applyM(1, 1);
      const tip = toPx(tx[0], tx[1]);
      drawArrow(ctx, o[0], o[1], tip[0], tip[1], C.text, 2.1, 9);
      ctx.fillStyle = C.text;
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      ctx.fillText(`Ax=(${E.fmtNum(tx[0], 1)},${E.fmtNum(tx[1], 1)})`, tip[0] + 6, tip[1] + 4);
    }

    // Basis vectors A e1 (cobalt) and A e2 (vermilion)
    const origin = toPx(0, 0);
    const e1Px = toPx(a, c);
    const e2Px = toPx(b, d);
    drawArrow(ctx, origin[0], origin[1], e1Px[0], e1Px[1], C.primary, 3.2, 11);
    drawArrow(ctx, origin[0], origin[1], e2Px[0], e2Px[1], C.warm, 3.2, 11);

    // Draggable handles if interactive
    if (options.draggable) {
      [
        { pt: e1Px, vx: a, vy: c, col: C.primary, label: `Ae₁(${E.fmtNum(a, 1)}, ${E.fmtNum(c, 1)})` },
        { pt: e2Px, vx: b, vy: d, col: C.warm, label: `Ae₂(${E.fmtNum(b, 1)}, ${E.fmtNum(d, 1)})` }
      ].forEach(({ pt, vx, vy, col, label }) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 6.5, 0, Math.PI * 2);
        ctx.fillStyle = C.bg;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = col;
        ctx.stroke();

        ctx.font = "700 11.5px 'JetBrains Mono', monospace";
        ctx.fillStyle = col;
        const placeLeft = vx < -0.15;
        ctx.textAlign = placeLeft ? "right" : "left";
        const offsetX = placeLeft ? -11 : 11;
        const offsetY = vy < -0.15 ? 16 : -9;
        ctx.fillText(label, pt[0] + offsetX, pt[1] + offsetY);
        ctx.restore();
      });
    } else {
      ctx.font = "700 11.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = C.primary;
      ctx.fillText(`Ae₁`, e1Px[0] + 8, e1Px[1] - 6);
      ctx.fillStyle = C.warm;
      ctx.fillText(`Ae₂`, e2Px[0] + 8, e2Px[1] - 6);
    }

    // Origin dot
    ctx.beginPath();
    ctx.arc(origin[0], origin[1], 3.5, 0, Math.PI * 2);
    ctx.fillStyle = C.text;
    ctx.fill();

    return { cx, cy, scale, e1Px, e2Px };
  }

  /* ------------------------------------------------------------------------
     0. Hero Live Geometric Stage
     ------------------------------------------------------------------------ */
  function initHeroStage(registerRedraw) {
    const canvas = $("#hero-canvas");
    const detBadge = $("#hero-det-badge");
    const presetBtns = Array.from(document.querySelectorAll("[data-hero-preset]"));
    if (!canvas) return;

    const presets = {
      stretch: { a: 1.6, b: 0.4, c: 0.4, d: 1.2, label: "対称伸縮" },
      rotate: { a: 0.5, b: -0.866, c: 0.866, d: 0.5, label: "60° 回転" },
      shear: { a: 1.0, b: 1.2, c: 0.0, d: 1.0, label: "せん断" },
      reflect: { a: 0.6, b: 0.8, c: 0.8, d: -0.6, label: "鏡映 (反転)" },
      singular: { a: 1.2, b: 0.6, c: 0.8, d: 0.4, label: "特異変換 (det=0)" }
    };

    const current = { a: 1.6, b: 0.4, c: 0.4, d: 1.2, t: 1 };
    let target = { ...presets.stretch };
    let animId = 0;

    function render() {
      drawLinearTransform2D(canvas, current, {
        range: 3.1,
        showSquare: true,
        showSVD: true,
        showEigen: false,
        draggable: false
      });
      if (detBadge) {
        const det = current.a * current.d - current.b * current.c;
        detBadge.textContent = `det(A) = ${E.fmtNum(det, 2)}`;
        detBadge.style.color =
          Math.abs(det) < 0.01 ? "var(--accent-danger)" : det > 0 ? "var(--accent-emerald)" : "var(--accent-warm)";
      }
    }

    function animateTo(next) {
      target = { ...next };
      const start = { a: current.a, b: current.b, c: current.c, d: current.d };
      const t0 = performance.now();
      const duration = 520;
      if (animId) cancelAnimationFrame(animId);

      function step(now) {
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        current.a = start.a + (target.a - start.a) * ease;
        current.b = start.b + (target.b - start.b) * ease;
        current.c = start.c + (target.c - start.c) * ease;
        current.d = start.d + (target.d - start.d) * ease;
        render();
        if (p < 1) animId = requestAnimationFrame(step);
      }
      animId = requestAnimationFrame(step);
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-hero-preset");
        if (!presets[key]) return;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        animateTo(presets[key]);
      });
    });

    render();
    registerRedraw(render);
  }

  /* ------------------------------------------------------------------------
     Lab 1: 2D Linear Transformation, Eigenvalues & SVD Studio
     ------------------------------------------------------------------------ */
  function initLab2D(registerRedraw) {
    const canvas = $("#lab2d-canvas");
    if (!canvas) return;

    const inA = $("#m2-a"), inB = $("#m2-b"), inC = $("#m2-c"), inD = $("#m2-d");
    const tSlider = $("#lab2d-t"), tVal = $("#lab2d-t-val"), animBtn = $("#lab2d-anim-btn");
    const chkSq = $("#lab2d-chk-sq"), chkEig = $("#lab2d-chk-eig"), chkSvd = $("#lab2d-chk-svd"), chkVec = $("#lab2d-chk-vec");

    const state = { a: 1.5, b: 0.6, c: 0.4, d: 1.1, t: 1 };
    let geo = null;
    let dragging = null;
    let playId = 0;

    const presets = {
      symmetric: [1.8, 0.6, 0.6, 1.0],
      rotation: [0.707, -0.707, 0.707, 0.707],
      shear: [1.0, 1.3, 0.0, 1.0],
      reflection: [0.6, 0.8, 0.8, -0.6],
      projection: [0.8, 0.4, 0.4, 0.2],
      spiral: [1.1, -0.9, 0.9, 1.1],
      jordan: [1.5, 1.0, 0.0, 1.5]
    };

    function syncInputs() {
      inA.value = E.fmtNum(state.a, 2);
      inB.value = E.fmtNum(state.b, 2);
      inC.value = E.fmtNum(state.c, 2);
      inD.value = E.fmtNum(state.d, 2);
      tSlider.value = String(state.t);
      tVal.textContent = `${Math.round(state.t * 100)}%`;
    }

    function updateReadouts() {
      const info = E.analyze2x2(state.a, state.b, state.c, state.d);
      const detEl = $("#lab2d-det");
      const trEl = $("#lab2d-trace");
      const rankEl = $("#lab2d-rank");
      const eigEl = $("#lab2d-eigen");
      const svdEl = $("#lab2d-svd");
      const invEl = $("#lab2d-inv");

      detEl.textContent = E.fmtNum(info.det, 3);
      detEl.className = "readout-val " + (Math.abs(info.det) < 1e-4 ? "is-zero" : info.det > 0 ? "is-positive" : "is-negative");
      trEl.textContent = E.fmtNum(info.trace, 3);
      rankEl.textContent = `${info.rank} / 2` + (info.rank < 2 ? " (特異)" : " (正則)");
      eigEl.textContent = info.eigenvalues.map((v) => E.fmtComplex(v, 2)).join(" , ");
      svdEl.textContent = `σ₁=${E.fmtNum(info.svd.s[0], 2)}, σ₂=${E.fmtNum(info.svd.s[1], 2)}`;
      invEl.textContent = info.inverse
        ? `[${E.fmtNum(info.inverse[0][0], 2)}, ${E.fmtNum(info.inverse[0][1], 2)} ; ${E.fmtNum(info.inverse[1][0], 2)}, ${E.fmtNum(info.inverse[1][1], 2)}]`
        : "存在しない (det = 0)";
    }

    function render() {
      geo = drawLinearTransform2D(canvas, state, {
        range: 4.0,
        fallbackW: 600,
        fallbackH: 430,
        showSquare: chkSq.checked,
        showEigen: chkEig.checked,
        showSVD: chkSvd.checked,
        showTestVec: chkVec.checked,
        draggable: true
      });
      updateReadouts();
    }

    [inA, inB, inC, inD].forEach((inp) => {
      inp.addEventListener("input", () => {
        const vA = parseFloat(inA.value);
        const vB = parseFloat(inB.value);
        const vC = parseFloat(inC.value);
        const vD = parseFloat(inD.value);
        if (Number.isFinite(vA)) state.a = vA;
        if (Number.isFinite(vB)) state.b = vB;
        if (Number.isFinite(vC)) state.c = vC;
        if (Number.isFinite(vD)) state.d = vD;
        state.t = 1;
        tSlider.value = "1";
        tVal.textContent = "100%";
        render();
      });
    });

    tSlider.addEventListener("input", () => {
      state.t = parseFloat(tSlider.value);
      tVal.textContent = `${Math.round(state.t * 100)}%`;
      render();
    });

    [chkSq, chkEig, chkSvd, chkVec].forEach((chk) => chk.addEventListener("change", render));

    animBtn.addEventListener("click", () => {
      if (playId) cancelAnimationFrame(playId);
      const t0 = performance.now();
      const dur = 1100;
      function frame(now) {
        const p = Math.min(1, (now - t0) / dur);
        state.t = 0.5 - 0.5 * Math.cos(Math.PI * p);
        tSlider.value = state.t.toFixed(3);
        tVal.textContent = `${Math.round(state.t * 100)}%`;
        render();
        if (p < 1) playId = requestAnimationFrame(frame);
      }
      playId = requestAnimationFrame(frame);
    });

    document.querySelectorAll("[data-lab2d-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-lab2d-preset")];
        if (!p) return;
        [state.a, state.b, state.c, state.d] = p;
        state.t = 1;
        syncInputs();
        render();
      });
    });

    // Pointer drag interaction for Ae1 and Ae2 handles
    function getPointerCoords(evt) {
      const rect = canvas.getBoundingClientRect();
      return [evt.clientX - rect.left, evt.clientY - rect.top];
    }

    canvas.addEventListener("pointerdown", (evt) => {
      if (!geo) return;
      const [px, py] = getPointerCoords(evt);
      const d1 = Math.hypot(px - geo.e1Px[0], py - geo.e1Px[1]);
      const d2 = Math.hypot(px - geo.e2Px[0], py - geo.e2Px[1]);
      if (d1 < 22 || d2 < 22) {
        dragging = d1 <= d2 ? "e1" : "e2";
        state.t = 1;
        canvas.setPointerCapture(evt.pointerId);
      }
    });

    canvas.addEventListener("pointermove", (evt) => {
      if (!geo) return;
      const [px, py] = getPointerCoords(evt);
      if (!dragging) {
        const near =
          Math.hypot(px - geo.e1Px[0], py - geo.e1Px[1]) < 20 ||
          Math.hypot(px - geo.e2Px[0], py - geo.e2Px[1]) < 20;
        canvas.style.cursor = near ? "grab" : "default";
        return;
      }
      canvas.style.cursor = "grabbing";
      let mx = (px - geo.cx) / geo.scale;
      let my = (geo.cy - py) / geo.scale;
      // Snap lightly to 0.1 increments
      mx = Math.round(Math.max(-3.8, Math.min(3.8, mx)) * 10) / 10;
      my = Math.round(Math.max(-3.8, Math.min(3.8, my)) * 10) / 10;
      if (dragging === "e1") {
        state.a = mx;
        state.c = my;
      } else {
        state.b = mx;
        state.d = my;
      }
      syncInputs();
      render();
    });

    const endDrag = () => {
      dragging = null;
      canvas.style.cursor = "default";
    };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    syncInputs();
    render();
    registerRedraw(render);
  }

  /* ------------------------------------------------------------------------
     Lab 2: Step-by-Step Gauss-Jordan Elimination (Exact Rational RREF)
     ------------------------------------------------------------------------ */
  function initLabRREF() {
    const inputGrid = $("#rref-input-grid");
    const stageDisplay = $("#rref-stage-matrix");
    const opBadge = $("#rref-op-badge");
    const opDetail = $("#rref-op-detail");
    const stepCounter = $("#rref-step-counter");
    const stepLog = $("#rref-step-log");
    const solBox = $("#rref-solution-box");
    const rankReadout = $("#rref-rank-readout");
    if (!inputGrid) return;

    const presets = {
      unique: {
        rows: 3, cols: 4,
        data: [
          ["2", "1", "-1", "8"],
          ["-3", "-1", "2", "-11"],
          ["-2", "1", "2", "-3"]
        ]
      },
      infinite: {
        rows: 3, cols: 4,
        data: [
          ["1", "2", "1", "4"],
          ["2", "4", "2", "8"],
          ["1", "2", "2", "6"]
        ]
      },
      inconsistent: {
        rows: 3, cols: 4,
        data: [
          ["1", "1", "1", "3"],
          ["2", "2", "2", "6"],
          ["1", "1", "1", "5"]
        ]
      },
      fractions: {
        rows: 3, cols: 4,
        data: [
          ["3", "2", "1", "7"],
          ["1", "4", "-1", "2"],
          ["2", "-1", "3", "5"]
        ]
      }
    };

    let currentMat = presets.unique.data.map((r) => r.slice());
    let result = null;
    let stepIdx = 0;

    function buildInputGrid() {
      const cols = currentMat[0].length;
      inputGrid.className = `matrix-bracket cols-${cols}`;
      inputGrid.innerHTML = "";
      currentMat.forEach((row, r) => {
        row.forEach((val, c) => {
          const inp = document.createElement("input");
          inp.type = "text";
          inp.className = "mat-cell" + (c === cols - 1 ? " col-aug" : "");
          inp.value = val;
          inp.setAttribute("aria-label", `行${r + 1}列${c + 1}`);
          inp.addEventListener("change", () => {
            currentMat[r][c] = inp.value.trim() || "0";
            runCalculation();
          });
          inputGrid.appendChild(inp);
        });
      });
    }

    function renderStep() {
      if (!result) return;
      const st = result.steps[stepIdx];
      const cols = st.matrix[0].length;
      const pivotSet = new Set(st.pivots.map(([r, c]) => `${r},${c}`));
      const activeSet = new Set(st.activeRows);

      stageDisplay.innerHTML = "";
      const matEl = document.createElement("div");
      matEl.className = "pretty-matrix";
      matEl.style.gridTemplateColumns = `repeat(${cols}, auto)`;

      st.matrix.forEach((row, r) => {
        row.forEach((frac, c) => {
          const cell = document.createElement("span");
          cell.className = "pm-cell";
          if (c === cols - 1) cell.classList.add("is-aug-col");
          if (activeSet.has(r)) cell.classList.add("is-active-row");
          if (pivotSet.has(`${r},${c}`)) cell.classList.add("is-pivot");
          cell.textContent = frac.toString();
          matEl.appendChild(cell);
        });
      });
      stageDisplay.appendChild(matEl);

      opBadge.textContent = st.op;
      opDetail.textContent = st.detail;
      stepCounter.textContent = `ステップ ${stepIdx} / ${result.steps.length - 1}`;

      // Highlight active step log item
      Array.from(stepLog.children).forEach((btn, idx) => {
        btn.classList.toggle("is-current", idx === stepIdx);
      });
    }

    function runCalculation() {
      result = E.computeRREFSteps(currentMat, true);
      stepIdx = 0;

      // Render clickable log
      stepLog.innerHTML = "";
      result.steps.forEach((st, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "step-log-item";
        btn.innerHTML = `<span class="mono" style="opacity:0.65;">#${idx}</span> <span class="mono">${st.op}</span>`;
        btn.addEventListener("click", () => {
          stepIdx = idx;
          renderStep();
        });
        stepLog.appendChild(btn);
      });

      // Rank & Solution Summary
      rankReadout.innerHTML =
        `rank(A) = <strong>${result.rankA}</strong>　/　rank([A|b]) = <strong>${result.rankAug}</strong>　/　dim ker(A) = <strong>${result.nullity}</strong>`;

      solBox.innerHTML = result.solutionLines
        .map((line, i) => `<div class="${i > 0 ? "mono" : ""}" style="margin-top:${i > 0 ? "6px" : "0"};">${line}</div>`)
        .join("");

      renderStep();
    }

    $("#rref-first-btn").addEventListener("click", () => { stepIdx = 0; renderStep(); });
    $("#rref-prev-btn").addEventListener("click", () => { if (stepIdx > 0) { stepIdx--; renderStep(); } });
    $("#rref-next-btn").addEventListener("click", () => { if (result && stepIdx < result.steps.length - 1) { stepIdx++; renderStep(); } });
    $("#rref-last-btn").addEventListener("click", () => { if (result) { stepIdx = result.steps.length - 1; renderStep(); } });

    document.querySelectorAll("[data-rref-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-rref-preset")];
        if (!p) return;
        currentMat = p.data.map((r) => r.slice());
        buildInputGrid();
        runCalculation();
      });
    });

    buildInputGrid();
    runCalculation();
  }

  /* ------------------------------------------------------------------------
     Lab 3: 3x3 Matrix Analyzer & Decomposition Calculator
     ------------------------------------------------------------------------ */
  function initLabCalc3() {
    const grid = $("#calc3-input-grid");
    if (!grid) return;

    const presets = {
      spd: [[4, 1, 1], [1, 3, 0], [1, 0, 2]],
      indef: [[1, 2, 0], [2, 1, 2], [0, 2, -1]],
      rot3d: [[0.5, -0.866, 0], [0.866, 0.5, 0], [0, 0, 1]],
      singular: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
      markov: [[0.7, 0.2, 0.1], [0.2, 0.6, 0.3], [0.1, 0.2, 0.6]],
      upper: [[3, 2, -1], [0, 5, 4], [0, 0, -2]]
    };

    let mat = presets.spd.map((r) => r.slice());

    function buildInputs() {
      grid.innerHTML = "";
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const inp = document.createElement("input");
          inp.type = "number";
          inp.step = "0.1";
          inp.className = "mat-cell";
          inp.value = E.fmtNum(mat[r][c], 3);
          inp.setAttribute("aria-label", `A[${r + 1},${c + 1}]`);
          inp.addEventListener("input", () => {
            const v = parseFloat(inp.value);
            if (Number.isFinite(v)) {
              mat[r][c] = v;
              computeAndRender();
            }
          });
          grid.appendChild(inp);
        }
      }
    }

    function computeAndRender() {
      const res = E.analyze3x3(mat);
      $("#calc3-det").textContent = E.fmtNum(res.det, 4);
      $("#calc3-trace").textContent = E.fmtNum(res.trace, 4);
      $("#calc3-rank").textContent = `${res.rank} / 3 (nullity=${res.nullity})`;
      $("#calc3-norm").textContent = E.fmtNum(res.normF, 4);
      $("#calc3-def").textContent = res.definiteness;

      // Characteristic polynomial text
      const { c2, c1, c0 } = res.charPoly;
      const term = (coef, sym) => {
        if (Math.abs(coef) < 1e-8) return "";
        const sign = coef >= 0 ? " + " : " - ";
        return `${sign}${E.fmtNum(Math.abs(coef), 3)}${sym}`;
      };
      $("#calc3-charpoly").textContent = `p(λ) = λ³${term(-c2, "λ²")}${term(c1, "λ")}${term(-c0, "")} = 0`;

      // Eigenvalues & Eigenvectors
      const eigLines = res.eigenvalues.map((ev, idx) => {
        let s = `λ${idx + 1} = ${E.fmtComplex(ev, 4)}`;
        if (res.eigenvectors && res.eigenvectors[idx]) {
          const v = res.eigenvectors[idx].map((x) => E.fmtNum(x, 3)).join(", ");
          s += `   v${idx + 1} = (${v})ᵀ`;
        }
        return s;
      });
      if (!res.isSymmetric) {
        eigLines.push("※ 非対称行列のため3次特性方程式の厳密解\n  （実根／共役複素根）を表示しています");
      }
      $("#calc3-eigen-pre").textContent = eigLines.join("\n");

      // Inverse
      $("#calc3-inv-pre").textContent = res.inverse
        ? E.formatMatrixText(res.inverse, 4)
        : "det(A) = 0 のため逆行列 A⁻¹ は存在しません（特異行列）。";

      // QR decomposition
      $("#calc3-q-pre").textContent =
        E.formatMatrixText(res.qr.Q, 4) +
        `\n\n直交性検証 ‖QᵀQ - I‖_F = ${res.qr.orthoError.toExponential(2)}`;
      $("#calc3-r-pre").textContent = E.formatMatrixText(res.qr.R, 4);
    }

    document.querySelectorAll("[data-calc3-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-calc3-preset")];
        if (!p) return;
        mat = p.map((r) => r.slice());
        buildInputs();
        computeAndRender();
      });
    });

    buildInputs();
    computeAndRender();
  }

  /* ------------------------------------------------------------------------
     Lab 4: Least Squares Regression & 2D PCA Interactive Canvas
     ------------------------------------------------------------------------ */
  function initLabLSPCA(registerRedraw) {
    const canvas = $("#lspca-canvas");
    if (!canvas) return;

    const modeBtns = Array.from(document.querySelectorAll("[data-lspca-mode]"));
    const degWrap = $("#lspca-deg-wrap");
    const pcaWrap = $("#lspca-pca-wrap");
    const degSel = $("#lspca-deg");
    const projChk = $("#lspca-proj-pc1");
    const readoutBox = $("#lspca-readout");

    const presets = {
      linear: [
        { x: -3.2, y: -2.1 }, { x: -2.5, y: -1.4 }, { x: -1.8, y: -1.5 },
        { x: -1.0, y: -0.3 }, { x: -0.3, y: 0.2 }, { x: 0.5, y: 0.6 },
        { x: 1.2, y: 1.5 }, { x: 2.0, y: 1.6 }, { x: 2.8, y: 2.5 }, { x: 3.4, y: 2.8 }
      ],
      ellipse: [
        { x: -2.8, y: -1.4 }, { x: -2.1, y: -1.9 }, { x: -1.5, y: -0.6 },
        { x: -0.9, y: -1.1 }, { x: -0.4, y: 0.5 }, { x: 0.2, y: -0.4 },
        { x: 0.7, y: 1.1 }, { x: 1.3, y: 0.2 }, { x: 1.9, y: 1.7 },
        { x: 2.4, y: 0.9 }, { x: 3.0, y: 2.2 }, { x: -1.2, y: 0.1 }
      ],
      outlier: [
        { x: -3.0, y: -2.2 }, { x: -2.0, y: -1.5 }, { x: -1.0, y: -0.8 },
        { x: 0.0, y: 0.1 }, { x: 1.0, y: 0.9 }, { x: 2.0, y: 1.6 },
        { x: 3.0, y: 2.4 }, { x: 2.5, y: -2.8 }
      ],
      parabola: [
        { x: -3.2, y: 2.9 }, { x: -2.4, y: 1.4 }, { x: -1.6, y: 0.2 },
        { x: -0.8, y: -0.7 }, { x: 0.0, y: -1.1 }, { x: 0.8, y: -0.8 },
        { x: 1.6, y: 0.3 }, { x: 2.4, y: 1.6 }, { x: 3.2, y: 3.1 }
      ]
    };

    let points = presets.linear.map((p) => ({ ...p }));
    let mode = "ls"; // "ls" | "pca"
    const RANGE = 4.2;

    function getTransform(w, h) {
      const scale = Math.min(w, h) / (RANGE * 2);
      const cx = w / 2;
      const cy = h / 2;
      return {
        scale, cx, cy,
        toPx: (x, y) => [cx + x * scale, cy - y * scale],
        toMath: (px, py) => [(px - cx) / scale, (cy - py) / scale]
      };
    }

    function render() {
      const rect = canvas.getBoundingClientRect();
      const { ctx, w, h } = setupHiDPICanvas(canvas, rect.width || 600, rect.height || 410);
      const C = getThemeColors();
      const T = getTransform(w, h);

      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);

      // Grid
      ctx.strokeStyle = C.gridMinor;
      ctx.lineWidth = 1;
      for (let i = -4; i <= 4; i++) {
        const [x1, y1] = T.toPx(i, -RANGE);
        const [x2, y2] = T.toPx(i, RANGE);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        const [hx1, hy1] = T.toPx(-RANGE, i);
        const [hx2, hy2] = T.toPx(RANGE, i);
        ctx.beginPath(); ctx.moveTo(hx1, hy1); ctx.lineTo(hx2, hy2); ctx.stroke();
      }
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, T.cy); ctx.lineTo(w, T.cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(T.cx, 0); ctx.lineTo(T.cx, h); ctx.stroke();

      if (mode === "ls") {
        const deg = parseInt(degSel.value, 10) || 1;
        const fit = E.fitLeastSquares(points, deg);
        if (fit) {
          // Draw fitted curve
          ctx.save();
          ctx.strokeStyle = C.primary;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let i = 0; i <= 120; i++) {
            const x = -RANGE + (i / 120) * RANGE * 2;
            let y = fit.beta[0] + fit.beta[1] * x;
            if (deg === 2) y += fit.beta[2] * x * x;
            const [px, py] = T.toPx(x, y);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          // Draw vertical residuals
          ctx.strokeStyle = C.warm;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 3]);
          for (const pr of fit.preds) {
            const [x1, y1] = T.toPx(pr.x, pr.y);
            const [x2, y2] = T.toPx(pr.x, pr.yHat);
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          }
          ctx.restore();

          const eq =
            deg === 1
              ? `ŷ = ${E.fmtNum(fit.beta[0], 3)} ${fit.beta[1] >= 0 ? "+" : "-"} ${E.fmtNum(Math.abs(fit.beta[1]), 3)}x`
              : `ŷ = ${E.fmtNum(fit.beta[0], 3)} ${fit.beta[1] >= 0 ? "+" : "-"} ${E.fmtNum(Math.abs(fit.beta[1]), 3)}x ${fit.beta[2] >= 0 ? "+" : "-"} ${E.fmtNum(Math.abs(fit.beta[2]), 3)}x²`;
          readoutBox.innerHTML = `
            <div class="readout-box"><div class="readout-label">最小二乗近似式 (XᵀX)⁻¹Xᵀy</div><div class="readout-val">${eq}</div></div>
            <div class="readout-box"><div class="readout-label">決定係数 R² / 残差平方和 ‖e‖²</div><div class="readout-val is-positive">R² = ${E.fmtNum(fit.r2, 4)} / SSE = ${E.fmtNum(fit.sse, 3)}</div></div>
            <div class="readout-box"><div class="readout-label">データ点数 n</div><div class="readout-val">${points.length} 点（クリックで追加・点クリックで削除）</div></div>
            <div class="readout-box"><div class="readout-label">直交射影条件 Xᵀe = 0</div><div class="readout-val">残差 e は計画行列 X の列空間と直交</div></div>
          `;
        }
      } else {
        const pca = E.computePCA2D(points);
        if (pca) {
          const [mx, my] = pca.mean;
          const [l1, l2] = pca.eigenvalues;
          const [v1, v2] = pca.eigenvectors;
          const mPx = T.toPx(mx, my);

          // Draw 1.8-sigma covariance ellipse
          ctx.save();
          ctx.strokeStyle = C.ochre;
          ctx.fillStyle = C.isDark ? "rgba(245, 158, 11, 0.08)" : "rgba(180, 83, 9, 0.07)";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          const s1 = Math.sqrt(Math.max(0.001, l1)) * 1.8;
          const s2 = Math.sqrt(Math.max(0.001, l2)) * 1.8;
          for (let i = 0; i <= 72; i++) {
            const ang = (i / 72) * Math.PI * 2;
            const ex = mx + Math.cos(ang) * s1 * v1[0] + Math.sin(ang) * s2 * v2[0];
            const ey = my + Math.cos(ang) * s1 * v1[1] + Math.sin(ang) * s2 * v2[1];
            const [px, py] = T.toPx(ex, ey);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // PC1 infinite axis line
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = C.primary;
          ctx.lineWidth = 1.2;
          const pA = T.toPx(mx - v1[0] * 6, my - v1[1] * 6);
          const pB = T.toPx(mx + v1[0] * 6, my + v1[1] * 6);
          ctx.beginPath(); ctx.moveTo(pA[0], pA[1]); ctx.lineTo(pB[0], pB[1]); ctx.stroke();
          ctx.setLineDash([]);

          // Projection onto PC1 if checked
          if (projChk.checked) {
            ctx.strokeStyle = C.emerald;
            ctx.lineWidth = 1.3;
            points.forEach((pt, idx) => {
              const pr = pca.projected[idx];
              const [x1, y1] = T.toPx(pt.x, pt.y);
              const [x2, y2] = T.toPx(pr.x, pr.y);
              ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
              ctx.beginPath();
              ctx.arc(x2, y2, 3.8, 0, Math.PI * 2);
              ctx.fillStyle = C.emerald;
              ctx.fill();
            });
          }

          // Principal component arrows (scaled by 1.5*sqrt(lambda))
          const tip1 = T.toPx(mx + v1[0] * Math.sqrt(l1) * 1.6, my + v1[1] * Math.sqrt(l1) * 1.6);
          const tip2 = T.toPx(mx + v2[0] * Math.sqrt(l2) * 1.6, my + v2[1] * Math.sqrt(l2) * 1.6);
          drawArrow(ctx, mPx[0], mPx[1], tip1[0], tip1[1], C.primary, 3, 10);
          drawArrow(ctx, mPx[0], mPx[1], tip2[0], tip2[1], C.warm, 2.6, 9);

          ctx.font = "700 11.5px 'JetBrains Mono', monospace";
          ctx.fillStyle = C.primary;
          ctx.fillText(`PC1 (${(pca.ratios[0] * 100).toFixed(1)}%)`, tip1[0] + 6, tip1[1] - 5);
          ctx.fillStyle = C.warm;
          ctx.fillText(`PC2 (${(pca.ratios[1] * 100).toFixed(1)}%)`, tip2[0] + 6, tip2[1] - 5);
          ctx.restore();

          readoutBox.innerHTML = `
            <div class="readout-box"><div class="readout-label">第1主成分 固有値 λ₁ / 寄与率</div><div class="readout-val is-positive">λ₁ = ${E.fmtNum(l1, 3)} (${(pca.ratios[0] * 100).toFixed(1)}%)</div></div>
            <div class="readout-box"><div class="readout-label">第2主成分 固有値 λ₂ / 寄与率</div><div class="readout-val">λ₂ = ${E.fmtNum(l2, 3)} (${(pca.ratios[1] * 100).toFixed(1)}%)</div></div>
            <div class="readout-box"><div class="readout-label">主成分ベクトル v₁ (直交 v₁·v₂ = 0)</div><div class="readout-val">(${E.fmtNum(v1[0], 3)}, ${E.fmtNum(v1[1], 3)})ᵀ</div></div>
            <div class="readout-box"><div class="readout-label">標本共分散行列 Σ</div><div class="readout-val">[${E.fmtNum(pca.cov[0][0], 2)}, ${E.fmtNum(pca.cov[0][1], 2)} ; ${E.fmtNum(pca.cov[1][0], 2)}, ${E.fmtNum(pca.cov[1][1], 2)}]</div></div>
          `;
        }
      }

      // Draw Data Points
      for (const pt of points) {
        const [px, py] = T.toPx(pt.x, pt.y);
        ctx.beginPath();
        ctx.arc(px, py, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = C.text;
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = C.bg;
        ctx.stroke();
      }
    }

    canvas.addEventListener("pointerdown", (evt) => {
      const rect = canvas.getBoundingClientRect();
      const T = getTransform(rect.width, rect.height);
      const px = evt.clientX - rect.left;
      const py = evt.clientY - rect.top;

      // If clicked near an existing point (and more than 3 points remain), remove it
      let nearIdx = -1;
      points.forEach((pt, idx) => {
        const [x, y] = T.toPx(pt.x, pt.y);
        if (Math.hypot(px - x, py - y) < 12) nearIdx = idx;
      });
      if (nearIdx !== -1 && points.length > 3) {
        points.splice(nearIdx, 1);
      } else {
        const [mx, my] = T.toMath(px, py);
        if (Math.abs(mx) <= RANGE && Math.abs(my) <= RANGE) {
          points.push({ x: Math.round(mx * 20) / 20, y: Math.round(my * 20) / 20 });
        }
      }
      render();
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-lspca-mode");
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        degWrap.hidden = mode !== "ls";
        pcaWrap.hidden = mode !== "pca";
        render();
      });
    });

    degSel.addEventListener("change", render);
    projChk.addEventListener("change", render);

    document.querySelectorAll("[data-lspca-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-lspca-preset");
        if (!presets[key]) return;
        points = presets[key].map((p) => ({ ...p }));
        if (key === "parabola") {
          degSel.value = "2";
        } else if (key === "linear") {
          degSel.value = "1";
        }
        render();
      });
    });

    $("#lspca-undo-btn").addEventListener("click", () => {
      if (points.length > 3) {
        points.pop();
        render();
      }
    });

    render();
    registerRedraw(render);
  }

  /* ------------------------------------------------------------------------
     Lab 5: SVD Low-Rank Approximation & 32x32 Image Compression Simulator
     ------------------------------------------------------------------------ */
  function initLabSVD(registerRedraw) {
    const origCanvas = $("#svd-orig-canvas");
    const approxCanvas = $("#svd-approx-canvas");
    const errCanvas = $("#svd-err-canvas");
    const specCanvas = $("#svd-spectrum-canvas");
    const rankSlider = $("#svd-rank-slider");
    const rankLabel = $("#svd-rank-val");
    if (!origCanvas) return;

    const N = 32;
    let matrix = makePattern("letterA");
    let svd = E.computeSVD(matrix);
    let rankK = 4;
    let painting = false;
    let paintVal = 1;

    function makePattern(name) {
      const M = Array.from({ length: N }, () => new Array(N).fill(0));
      if (name === "letterA") {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const bg = 0.08 * (r / N);
            let v = bg;
            // Clean geometric letter 'A' + border frame
            if (r === 2 || r === 29 || c === 2 || c === 29) v = 0.45;
            if (r >= 6 && r <= 26) {
              const leftX = 16 - (r - 6) * 0.48;
              const rightX = 16 + (r - 6) * 0.48;
              if (Math.abs(c - leftX) < 1.65 || Math.abs(c - rightX) < 1.65) v = 1.0;
              if (r >= 17 && r <= 19 && c >= leftX && c <= rightX) v = 0.95;
            }
            M[r][c] = Math.min(1, v);
          }
        }
      } else if (name === "ripples") {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const dist = Math.hypot(r - 15.5, c - 15.5);
            M[r][c] = 0.5 + 0.5 * Math.cos(dist * 0.72) * Math.exp(-dist * 0.045);
          }
        }
      } else if (name === "checker") {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const blk = (Math.floor(r / 4) + Math.floor(c / 4)) % 2 === 0 ? 0.85 : 0.12;
            const diag = Math.abs(r - c) <= 2 ? 0.25 : 0;
            M[r][c] = Math.min(1, blk * (0.55 + 0.45 * (c / N)) + diag);
          }
        }
      } else if (name === "blocks") {
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            let v = 0.06;
            if (r >= 3 && r <= 13 && c >= 3 && c <= 15) v = 0.92;
            if (r >= 17 && r <= 28 && c >= 14 && c <= 28) v = 0.78;
            if (r >= 6 && r <= 24 && c >= 20 && c <= 24) v = 0.55;
            if (r >= 20 && r <= 24 && c >= 5 && c <= 11) v = 0.96;
            M[r][c] = v;
          }
        }
      } else if (name === "blank") {
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) M[r][c] = 0.05;
      }
      return M;
    }

    function drawMatrixCanvas(canvas, mat, isError = false) {
      canvas.width = N;
      canvas.height = N;
      const ctx = canvas.getContext("2d");
      const img = ctx.createImageData(N, N);
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const idx = (r * N + c) * 4;
          const v = Math.max(0, Math.min(1, mat[r][c]));
          if (isError) {
            // Warm vermilion heatmap for error
            const e = Math.min(1, v * 2.2);
            if (isDark) {
              img.data[idx] = Math.round(24 + e * 226);
              img.data[idx + 1] = Math.round(30 + e * 85);
              img.data[idx + 2] = Math.round(38 + e * 24);
            } else {
              img.data[idx] = Math.round(250 - e * 48);
              img.data[idx + 1] = Math.round(248 - e * 185);
              img.data[idx + 2] = Math.round(244 - e * 212);
            }
          } else {
            // Crisp blueprint / ink grayscale
            if (isDark) {
              img.data[idx] = Math.round(18 + v * 110);
              img.data[idx + 1] = Math.round(24 + v * 165);
              img.data[idx + 2] = Math.round(34 + v * 215);
            } else {
              img.data[idx] = Math.round(250 - v * 222);
              img.data[idx + 1] = Math.round(248 - v * 185);
              img.data[idx + 2] = Math.round(244 - v * 92);
            }
          }
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    function drawSpectrum() {
      const rect = specCanvas.getBoundingClientRect();
      const { ctx, w, h } = setupHiDPICanvas(specCanvas, rect.width || 620, rect.height || 170);
      const C = getThemeColors();
      const padL = 42, padR = 42, padT = 18, padB = 26;
      const pw = w - padL - padR;
      const ph = h - padT - padB;

      ctx.fillStyle = C.bg;
      ctx.fillRect(0, 0, w, h);

      // Axes
      ctx.strokeStyle = C.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, h - padB);
      ctx.lineTo(w - padR, h - padB);
      ctx.stroke();

      const maxS = Math.max(0.001, svd.s[0]);
      const barW = Math.max(4, pw / N - 3);
      let cumE = 0;

      // Bars for singular values
      for (let i = 0; i < N; i++) {
        const x = padL + (i + 0.15) * (pw / N);
        const bh = (svd.s[i] / maxS) * ph;
        ctx.fillStyle = i < rankK ? C.primary : C.gridMajor;
        ctx.fillRect(x, h - padB - bh, barW, bh);
      }

      // Cumulative energy line
      ctx.strokeStyle = C.emerald;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        cumE += svd.s[i] * svd.s[i];
        const ratio = svd.totalEnergy > 1e-12 ? cumE / svd.totalEnergy : 1;
        const x = padL + (i + 0.5) * (pw / N);
        const y = h - padB - ratio * ph;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Cutoff marker at k
      const cutX = padL + rankK * (pw / N);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = C.warm;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cutX, padT); ctx.lineTo(cutX, h - padB); ctx.stroke();
      ctx.restore();

      ctx.fillStyle = C.muted;
      ctx.font = "600 10.5px 'JetBrains Mono', monospace";
      ctx.fillText("σ₁", 12, padT + 8);
      ctx.fillText("0", 24, h - padB);
      ctx.fillText("1", padL, h - 8);
      ctx.fillText(`k=${rankK}`, Math.min(w - padR - 26, Math.max(padL, cutX - 10)), padT - 4);
      ctx.fillText("32", w - padR - 14, h - 8);
      ctx.fillStyle = C.emerald;
      ctx.fillText("100%", w - padR + 4, padT + 8);
    }

    function render() {
      const rec = E.reconstructSVD(svd, rankK);
      const errMat = Array.from({ length: N }, (_, r) =>
        Array.from({ length: N }, (_, c) => Math.abs(matrix[r][c] - rec.matrix[r][c]))
      );
      drawMatrixCanvas(origCanvas, matrix, false);
      drawMatrixCanvas(approxCanvas, rec.matrix, false);
      drawMatrixCanvas(errCanvas, errMat, true);
      drawSpectrum();

      rankLabel.textContent = `ランク k = ${rankK} / ${N}`;
      $("#svd-energy").textContent = `${(rec.energyRatio * 100).toFixed(2)}%`;
      $("#svd-params").textContent = `${rec.storedParams} / ${rec.originalParams} 数値`;
      $("#svd-ratio").textContent = `${(rec.compressionRatio * 100).toFixed(1)}%`;
      $("#svd-sigma-k").textContent = `σ_${rankK} = ${E.fmtNum(svd.s[rankK - 1], 3)}`;
    }

    rankSlider.addEventListener("input", () => {
      rankK = parseInt(rankSlider.value, 10) || 1;
      render();
    });

    document.querySelectorAll("[data-svd-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-svd-preset");
        matrix = makePattern(key);
        svd = E.computeSVD(matrix);
        render();
      });
    });

    // Interactive paint directly on the Original 32x32 matrix!
    function paintAt(evt) {
      const rect = origCanvas.getBoundingClientRect();
      const c = Math.floor(((evt.clientX - rect.left) / rect.width) * N);
      const r = Math.floor(((evt.clientY - rect.top) / rect.height) * N);
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < N && nc >= 0 && nc < N) {
            matrix[nr][nc] = paintVal;
          }
        }
      }
      svd = E.computeSVD(matrix);
      render();
    }

    origCanvas.addEventListener("pointerdown", (evt) => {
      painting = true;
      paintVal = evt.shiftKey ? 0.05 : 1.0;
      origCanvas.setPointerCapture(evt.pointerId);
      paintAt(evt);
    });
    origCanvas.addEventListener("pointermove", (evt) => {
      if (painting) paintAt(evt);
    });
    origCanvas.addEventListener("pointerup", () => { painting = false; });
    origCanvas.addEventListener("pointercancel", () => { painting = false; });

    render();
    registerRedraw(render);
  }

  global.LA_LABS = {
    initHeroStage,
    initLab2D,
    initLabRREF,
    initLabCalc3,
    initLabLSPCA,
    initLabSVD
  };
})(window);
