/* ==========================================================================
   ART.JS — HIGH-DPI PROCEDURAL BOTANICAL, ROSE & STARDUST CANVAS PAINTER
   Paints lush crimson roses, antique gold ferns, garnet berries, white floral
   sprays, rose petals, and warm floating stardust matching the luxury velvet
   aesthetic of the reference wedding invitation.
   ========================================================================== */

(function () {
  'use strict';

  // Deterministic PRNG so botanical arrangements look hand-composed & consistent
  function createRng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function setupCanvas(canvas) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || canvas.offsetWidth || 400));
    const h = Math.max(1, Math.round(rect.height || canvas.offsetHeight || 100));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  // ---- Painterly Botanical Primitives ----

  // Antique gold / dark eucalyptus feathered frond
  function drawLeaf(ctx, x, y, angle, length, width, colorA, colorB) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(0, 0, length, 0);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(length * 0.28, -width, length * 0.72, -width * 0.85, length, 0);
    ctx.bezierCurveTo(length * 0.72, width * 0.85, length * 0.28, width, 0, 0);
    ctx.fill();

    // Central vein
    ctx.strokeStyle = 'rgba(255, 232, 178, 0.28)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(length * 0.88, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Delicate fern / wheat sprig
  function drawSprig(ctx, x, y, angle, length, count, colorA, colorB) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = colorA;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.5, -length * 0.08, length, 0);
    ctx.stroke();

    for (let i = 1; i <= count; i++) {
      const t = i / (count + 0.5);
      const lx = length * t;
      const ly = -Math.sin(t * Math.PI) * length * 0.04;
      const sz = (1 - t * 0.58) * (length * 0.22);
      drawLeaf(ctx, lx, ly, -0.68, sz, sz * 0.28, colorA, colorB);
      drawLeaf(ctx, lx, ly, 0.68, sz, sz * 0.28, colorA, colorB);
    }
    ctx.restore();
  }

  // Multi-layered painterly crimson or ivory rose
  function drawRose(ctx, x, y, radius, palette, rng) {
    ctx.save();
    ctx.translate(x, y);

    // Subtle shadow halo beneath bloom
    const shadow = ctx.createRadialGradient(0, 1, radius * 0.1, 0, 1, radius * 1.25);
    shadow.addColorStop(0, 'rgba(22, 2, 6, 0.42)');
    shadow.addColorStop(1, 'rgba(22, 2, 6, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 1, radius * 1.25, 0, Math.PI * 2);
    ctx.fill();

    // 4 concentric rings of organic cupped petals
    const rings = [
      { count: 6, r: radius * 0.72, w: radius * 0.58, h: radius * 0.48, c1: palette.outer, c2: palette.mid },
      { count: 6, r: radius * 0.48, w: radius * 0.46, h: radius * 0.38, c1: palette.mid, c2: palette.highlight },
      { count: 5, r: radius * 0.28, w: radius * 0.32, h: radius * 0.26, c1: palette.inner, c2: palette.mid },
      { count: 4, r: radius * 0.12, w: radius * 0.18, h: radius * 0.15, c1: palette.core, c2: palette.inner }
    ];

    rings.forEach((ring, ri) => {
      const offset = rng() * Math.PI * 2;
      for (let i = 0; i < ring.count; i++) {
        const a = offset + (i / ring.count) * Math.PI * 2 + (rng() - 0.5) * 0.28;
        ctx.save();
        ctx.rotate(a);
        ctx.translate(ring.r * 0.56, 0);
        const pGrad = ctx.createRadialGradient(-ring.w * 0.2, 0, 0.5, 0, 0, ring.w);
        pGrad.addColorStop(0, ring.c1);
        pGrad.addColorStop(0.75, ring.c2);
        pGrad.addColorStop(1, palette.rim);
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.w * 0.62, ring.h * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fine velvet rim highlight
        if (ri <= 2) {
          ctx.strokeStyle = palette.edgeLight;
          ctx.lineWidth = 0.55;
          ctx.beginPath();
          ctx.arc(0, 0, ring.w * 0.58, -0.7, 0.7);
          ctx.stroke();
        }
        ctx.restore();
      }
    });

    // Tight velvet center spiral
    ctx.fillStyle = palette.core;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cluster of glossy garnet berries or ivory baby's breath
  function drawBerryCluster(ctx, x, y, count, radius, color, shine, rng) {
    for (let i = 0; i < count; i++) {
      const a = rng() * Math.PI * 2;
      const d = rng() * radius * 2.4;
      const bx = x + Math.cos(a) * d;
      const by = y + Math.sin(a) * d;
      const br = radius * (0.65 + rng() * 0.5);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shine;
      ctx.beginPath();
      ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Single soft fallen crimson rose petal
  function drawFallenPetal(ctx, x, y, rx, ry, angle, dark) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(-rx, -ry, rx, ry);
    grad.addColorStop(0, dark ? '#3f040f' : '#8e1128');
    grad.addColorStop(0.55, dark ? '#7d0d22' : '#bc233e');
    grad.addColorStop(1, dark ? '#a8223a' : '#e05b70');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.bezierCurveTo(-rx * 0.4, -ry * 1.2, rx * 0.65, -ry * 0.9, rx, 0);
    ctx.bezierCurveTo(rx * 0.55, ry * 0.95, -rx * 0.45, ry * 1.15, -rx, 0);
    ctx.fill();
    ctx.restore();
  }

  const CRIMSON_ROSE = {
    outer: '#4a0411',
    mid: '#840e23',
    highlight: '#b41f3a',
    inner: '#610818',
    core: '#2c0209',
    rim: '#9d1831',
    edgeLight: 'rgba(246, 178, 186, 0.36)'
  };

  const BURGUNDY_ROSE = {
    outer: '#35030c',
    mid: '#68091b',
    highlight: '#96172f',
    inner: '#4b0512',
    core: '#210107',
    rim: '#7c0f24',
    edgeLight: 'rgba(235, 165, 165, 0.28)'
  };

  const IVORY_ROSE = {
    outer: '#d9c8b4',
    mid: '#f0e5d6',
    highlight: '#fffbf4',
    inner: '#dfd0bc',
    core: '#bfa78d',
    rim: '#faf4ea',
    edgeLight: 'rgba(255, 255, 255, 0.7)'
  };

  // =========================================================================
  // 1. HORIZONTAL FLORAL GARLAND DIVIDERS (Matches Reference Video Dividers)
  // =========================================================================
  function paintFloralDivider(canvas) {
    const res = setupCanvas(canvas);
    if (!res) return;
    const { ctx, w, h } = res;
    const seed = parseInt(canvas.dataset.dividerSeed || '1', 10) * 137;
    const isDark = canvas.dataset.dividerDark === 'true';
    const rng = createRng(seed);
    const cy = h * 0.5;
    const span = w * 0.88;
    const startX = (w - span) / 2;

    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal gold stem backbone
    const stemGrad = ctx.createLinearGradient(startX, cy, startX + span, cy);
    stemGrad.addColorStop(0, 'rgba(182, 134, 62, 0)');
    stemGrad.addColorStop(0.2, isDark ? 'rgba(235, 198, 128, 0.65)' : 'rgba(155, 108, 42, 0.55)');
    stemGrad.addColorStop(0.5, isDark ? 'rgba(248, 222, 164, 0.85)' : 'rgba(128, 84, 30, 0.75)');
    stemGrad.addColorStop(0.8, isDark ? 'rgba(235, 198, 128, 0.65)' : 'rgba(155, 108, 42, 0.55)');
    stemGrad.addColorStop(1, 'rgba(182, 134, 62, 0)');
    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(startX, cy);
    ctx.lineTo(startX + span, cy);
    ctx.stroke();

    // Sweeping antique-gold & deep plum foliage sprigs tapering out from center
    for (let side of [-1, 1]) {
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const px = w * 0.5 + side * (t * span * 0.48);
        const envelope = Math.pow(1 - t, 0.72);
        const py = cy + (rng() - 0.5) * 9 * envelope;
        const len = (10 + rng() * 19) * (0.45 + envelope * 0.75);
        const baseAng = side === 1 ? 0 : Math.PI;
        const spread = (rng() - 0.5) * 1.15;

        const goldA = isDark ? '#c69948' : '#8a6427';
        const goldB = isDark ? '#f5dca0' : '#d2ab60';
        const darkLeafA = '#3b0913';
        const darkLeafB = '#6e1929';

        if (i % 3 === 0) {
          drawSprig(ctx, px, py, baseAng + spread * 0.7, len * 1.25, 4, goldA, goldB);
        } else {
          drawLeaf(ctx, px, py, baseAng + spread, len, len * 0.28, darkLeafA, darkLeafB);
          drawLeaf(ctx, px, py, baseAng - spread * 0.85, len * 0.9, len * 0.24, goldA, goldB);
        }
      }
    }

    // Lush crimson & burgundy rose clusters denser toward center
    const rosePositions = [
      { d: 0.0, r: 10.5, pal: CRIMSON_ROSE },
      { d: 0.075, r: 8.8, pal: BURGUNDY_ROSE },
      { d: 0.155, r: 7.4, pal: CRIMSON_ROSE },
      { d: 0.245, r: 6.2, pal: BURGUNDY_ROSE },
      { d: 0.34, r: 4.8, pal: CRIMSON_ROSE }
    ];

    rosePositions.forEach((rp, idx) => {
      if (rp.d === 0) {
        drawRose(ctx, w * 0.5, cy + (rng() - 0.5) * 3, rp.r, rp.pal, rng);
      } else {
        const dx = rp.d * span;
        drawRose(ctx, w * 0.5 - dx, cy + (rng() - 0.5) * 7, rp.r, rp.pal, rng);
        drawRose(ctx, w * 0.5 + dx, cy + (rng() - 0.5) * 7, rp.r, idx % 2 === 0 ? BURGUNDY_ROSE : CRIMSON_ROSE, rng);
      }
    });

    // Garnet berries & golden micro-pearls along the garland
    for (let i = 0; i < 14; i++) {
      const t = (rng() - 0.5) * 0.82;
      const bx = w * 0.5 + t * span;
      const by = cy + (rng() - 0.5) * 14 * (1 - Math.abs(t));
      drawBerryCluster(ctx, bx, by, 3, 1.8, '#5f091a', 'rgba(255,212,216,0.6)', rng);
      if (i % 2 === 0) {
        drawBerryCluster(ctx, bx + 4, by - 2, 2, 1.4, '#e7c47a', '#ffffff', rng);
      }
    }
  }

  // =========================================================================
  // 2. REF2 3D BLIND-EMBOSSED BURGUNDY FLORAL ENVELOPE SHADER (00:00 - 00:02)
  // Paints sculpted botanical heightmap (peonies, blossoms, buds, veined leaves)
  // and computes real pixel-level 3D normal-map raking light on matte burgundy.
  // =========================================================================
  function drawHeightLeaf(hctx, x, y, angle, len, wid, intensity) {
    hctx.save();
    hctx.translate(x, y);
    hctx.rotate(angle);
    const g = hctx.createLinearGradient(0, -wid, 0, wid);
    g.addColorStop(0, `rgba(255,255,255,${(intensity * 0.42).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(255,255,255,${intensity.toFixed(3)})`);
    g.addColorStop(1, `rgba(255,255,255,${(intensity * 0.35).toFixed(3)})`);
    hctx.fillStyle = g;
    hctx.beginPath();
    hctx.moveTo(0, 0);
    hctx.bezierCurveTo(len * 0.26, -wid, len * 0.72, -wid * 0.78, len, 0);
    hctx.bezierCurveTo(len * 0.72, wid * 0.78, len * 0.26, wid, 0, 0);
    hctx.fill();

    // Sculpted central vein ridge & lateral ribs
    hctx.strokeStyle = 'rgba(255,255,255,0.92)';
    hctx.lineWidth = Math.max(1, wid * 0.14);
    hctx.beginPath();
    hctx.moveTo(1, 0);
    hctx.lineTo(len * 0.88, 0);
    hctx.stroke();

    hctx.lineWidth = Math.max(0.7, wid * 0.08);
    hctx.strokeStyle = 'rgba(255,255,255,0.48)';
    for (let i = 1; i <= 4; i++) {
      const rx = len * (i * 0.18);
      hctx.beginPath();
      hctx.moveTo(rx, 0);
      hctx.lineTo(rx + len * 0.12, -wid * 0.56);
      hctx.moveTo(rx, 0);
      hctx.lineTo(rx + len * 0.12, wid * 0.56);
      hctx.stroke();
    }
    hctx.restore();
  }

  function drawHeightBranch(hctx, x, y, angle, len, pairs, scale) {
    hctx.save();
    hctx.translate(x, y);
    hctx.rotate(angle);
    hctx.strokeStyle = 'rgba(255,255,255,0.75)';
    hctx.lineWidth = 2.1 * scale;
    hctx.lineCap = 'round';
    hctx.beginPath();
    hctx.moveTo(0, 0);
    hctx.quadraticCurveTo(len * 0.5, -len * 0.1, len, 0);
    hctx.stroke();

    for (let i = 1; i <= pairs; i++) {
      const t = i / (pairs + 0.6);
      const lx = len * t;
      const ly = -Math.sin(t * Math.PI) * len * 0.05;
      const lSize = (1 - t * 0.45) * 26 * scale;
      drawHeightLeaf(hctx, lx, ly, -0.68, lSize, lSize * 0.36, 0.72);
      drawHeightLeaf(hctx, lx, ly, 0.68, lSize, lSize * 0.36, 0.72);
    }
    // Terminal leaf
    drawHeightLeaf(hctx, len * 0.96, 0, 0, 18 * scale, 6.2 * scale, 0.78);
    hctx.restore();
  }

  function drawHeightPeony(hctx, x, y, radius, rng) {
    hctx.save();
    hctx.translate(x, y);

    // Outer scalloped petals (7 large cupped petals)
    const outerCount = 7;
    const baseRot = rng() * Math.PI * 2;
    for (let i = 0; i < outerCount; i++) {
      const a = baseRot + (i / outerCount) * Math.PI * 2 + (rng() - 0.5) * 0.18;
      hctx.save();
      hctx.rotate(a);
      const pr = radius * 0.62;
      const pw = radius * 0.54;
      const g = hctx.createRadialGradient(pr * 0.45, 0, 2, pr * 0.5, 0, pr);
      g.addColorStop(0, 'rgba(130,130,130,0.45)');
      g.addColorStop(0.68, 'rgba(235,235,235,0.86)');
      g.addColorStop(0.92, 'rgba(255,255,255,0.98)');
      g.addColorStop(1, 'rgba(70,70,70,0.2)');
      hctx.fillStyle = g;
      hctx.beginPath();
      hctx.moveTo(0, 0);
      hctx.bezierCurveTo(pr * 0.3, -pw, pr * 1.35, -pw * 0.9, pr * 1.48, 0);
      hctx.bezierCurveTo(pr * 1.35, pw * 0.9, pr * 0.3, pw, 0, 0);
      hctx.fill();

      // Subtle petal furrow lines
      hctx.strokeStyle = 'rgba(255,255,255,0.34)';
      hctx.lineWidth = 1;
      hctx.beginPath();
      hctx.moveTo(pr * 0.18, 0);
      hctx.lineTo(pr * 1.25, 0);
      hctx.stroke();
      hctx.restore();
    }

    // Mid-layer cupped petals (6 petals offset)
    for (let i = 0; i < 6; i++) {
      const a = baseRot + 0.35 + (i / 6) * Math.PI * 2;
      hctx.save();
      hctx.rotate(a);
      const pr = radius * 0.42;
      const pw = radius * 0.36;
      const g = hctx.createRadialGradient(pr * 0.4, 0, 1, pr * 0.45, 0, pr * 1.15);
      g.addColorStop(0, 'rgba(155,155,155,0.6)');
      g.addColorStop(0.78, 'rgba(250,250,250,0.94)');
      g.addColorStop(1, 'rgba(90,90,90,0.25)');
      hctx.fillStyle = g;
      hctx.beginPath();
      hctx.moveTo(0, 0);
      hctx.bezierCurveTo(pr * 0.28, -pw, pr * 1.25, -pw * 0.85, pr * 1.36, 0);
      hctx.bezierCurveTo(pr * 1.25, pw * 0.85, pr * 0.28, pw, 0, 0);
      hctx.fill();
      hctx.restore();
    }

    // Sculpted stamen cushion center with embossed beads
    const cg = hctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.28);
    cg.addColorStop(0, 'rgba(90,90,90,0.95)');
    cg.addColorStop(0.7, 'rgba(215,215,215,0.95)');
    cg.addColorStop(1, 'rgba(255,255,255,0.5)');
    hctx.fillStyle = cg;
    hctx.beginPath();
    hctx.arc(0, 0, radius * 0.27, 0, Math.PI * 2);
    hctx.fill();

    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const d = radius * (0.1 + (i % 2) * 0.08);
      hctx.fillStyle = '#ffffff';
      hctx.beginPath();
      hctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(1.5, radius * 0.048), 0, Math.PI * 2);
      hctx.fill();
    }

    hctx.restore();
  }

  function drawHeightBuds(hctx, x, y, angle, count, scale) {
    hctx.save();
    hctx.translate(x, y);
    hctx.rotate(angle);
    for (let i = 0; i < count; i++) {
      const bx = i * 11 * scale;
      const by = (i % 2 === 0 ? -1 : 1) * 5.5 * scale;
      const r = (4.6 - i * 0.45) * scale;
      const g = hctx.createRadialGradient(bx - r * 0.25, by - r * 0.25, 0.5, bx, by, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.8, 'rgba(215,215,215,0.85)');
      g.addColorStop(1, 'rgba(60,60,60,0.1)');
      hctx.fillStyle = g;
      hctx.beginPath();
      hctx.arc(bx, by, Math.max(2, r), 0, Math.PI * 2);
      hctx.fill();
    }
    hctx.restore();
  }

  function paintEnvelopeFlaps() {
    const configs = [
      { id: 'flapCanvasTop',    baseRGB: [72, 17, 23],  hiRGB: [122, 42, 50], shRGB: [22, 3, 6], gradDir: 'top' },
      { id: 'flapCanvasBottom', baseRGB: [56, 12, 17],  hiRGB: [106, 34, 41], shRGB: [16, 2, 4], gradDir: 'bottom' },
      { id: 'flapCanvasLeft',   baseRGB: [84, 21, 28],  hiRGB: [142, 52, 60], shRGB: [26, 4, 7], gradDir: 'left' },
      { id: 'flapCanvasRight',  baseRGB: [62, 14, 19],  hiRGB: [112, 37, 45], shRGB: [18, 3, 5], gradDir: 'right' }
    ];

    const firstCanvas = document.getElementById('flapCanvasTop');
    if (!firstCanvas) return;
    const rect = firstCanvas.getBoundingClientRect();
    const w = Math.max(260, Math.min(440, Math.round(rect.width || 420)));
    const h = Math.max(520, Math.min(900, Math.round(rect.height || 820)));

    // Build ONE shared high-detail botanical relief heightmap matching Ref2 (00:00)
    const hCanvas = document.createElement('canvas');
    hCanvas.width = w;
    hCanvas.height = h;
    const hctx = hCanvas.getContext('2d');
    hctx.fillStyle = '#000000';
    hctx.fillRect(0, 0, w, h);

    const rng = createRng(202702);
    const s = w / 420;

    // -- LEFT FLAP: Lush cascading floral bouquet & leaves along the entire left side --
    drawHeightBranch(hctx, w * 0.02, h * 0.24, -1.08, 125 * s, 5, 1.0 * s);
    drawHeightBranch(hctx, w * 0.06, h * 0.36, -0.52, 118 * s, 5, 0.96 * s);
    drawHeightBranch(hctx, w * 0.04, h * 0.44, 0.16, 132 * s, 5, 1.05 * s);
    drawHeightBranch(hctx, w * 0.05, h * 0.56, 0.72, 128 * s, 5, 1.02 * s);
    drawHeightBranch(hctx, w * 0.02, h * 0.66, 1.18, 134 * s, 5, 1.0 * s);
    drawHeightBranch(hctx, w * 0.08, h * 0.74, 0.48, 92 * s, 4, 0.84 * s);

    drawHeightPeony(hctx, w * 0.09, h * 0.45, 42 * s, rng);
    drawHeightPeony(hctx, w * 0.06, h * 0.30, 26 * s, rng);
    drawHeightPeony(hctx, w * 0.17, h * 0.56, 25 * s, rng);
    drawHeightPeony(hctx, w * 0.07, h * 0.64, 30 * s, rng);
    drawHeightPeony(hctx, w * 0.12, h * 0.76, 19 * s, rng);
    drawHeightBuds(hctx, w * 0.15, h * 0.37, -0.45, 6, 1.05 * s);
    drawHeightBuds(hctx, w * 0.19, h * 0.48, 0.35, 6, 1.0 * s);
    drawHeightBuds(hctx, w * 0.14, h * 0.66, 0.88, 5, 0.95 * s);

    // -- TOP FLAP: Sweeping leafy floral sprays along the upper-right edge --
    drawHeightBranch(hctx, w * 0.82, h * 0.02, 2.38, 145 * s, 6, 1.0 * s);
    drawHeightBranch(hctx, w * 0.74, h * 0.05, 2.68, 118 * s, 5, 0.92 * s);
    drawHeightBranch(hctx, w * 0.90, h * 0.04, 1.98, 132 * s, 5, 0.98 * s);
    drawHeightPeony(hctx, w * 0.79, h * 0.08, 28 * s, rng);
    drawHeightPeony(hctx, w * 0.68, h * 0.15, 20 * s, rng);
    drawHeightBuds(hctx, w * 0.64, h * 0.18, 2.45, 6, 0.92 * s);
    drawHeightBuds(hctx, w * 0.58, h * 0.24, 2.22, 5, 0.85 * s);

    // -- RIGHT FLAP: Sculpted peony & trailing foliage along upper-right & mid-right --
    drawHeightBranch(hctx, w * 0.96, h * 0.18, 2.62, 135 * s, 5, 1.0 * s);
    drawHeightBranch(hctx, w * 0.96, h * 0.30, 2.24, 132 * s, 5, 1.0 * s);
    drawHeightBranch(hctx, w * 0.96, h * 0.42, 1.95, 108 * s, 4, 0.88 * s);
    drawHeightBranch(hctx, w * 0.95, h * 0.68, -2.35, 118 * s, 5, 0.95 * s);
    drawHeightPeony(hctx, w * 0.89, h * 0.26, 36 * s, rng);
    drawHeightPeony(hctx, w * 0.92, h * 0.39, 24 * s, rng);
    drawHeightPeony(hctx, w * 0.88, h * 0.65, 22 * s, rng);
    drawHeightBuds(hctx, w * 0.79, h * 0.33, 2.38, 6, 0.95 * s);

    // -- BOTTOM FLAP: Hero embossed peony & fanning foliage across bottom-right --
    drawHeightBranch(hctx, w * 0.86, h * 0.88, -2.55, 152 * s, 6, 1.06 * s);
    drawHeightBranch(hctx, w * 0.78, h * 0.94, -2.85, 148 * s, 6, 1.0 * s);
    drawHeightBranch(hctx, w * 0.94, h * 0.82, -1.96, 132 * s, 5, 0.96 * s);
    drawHeightBranch(hctx, w * 0.68, h * 0.96, -2.98, 112 * s, 4, 0.88 * s);
    drawHeightPeony(hctx, w * 0.82, h * 0.86, 40 * s, rng);
    drawHeightPeony(hctx, w * 0.66, h * 0.90, 24 * s, rng);
    drawHeightPeony(hctx, w * 0.93, h * 0.76, 24 * s, rng);
    drawHeightBuds(hctx, w * 0.56, h * 0.88, -2.72, 6, 0.95 * s);
    drawHeightBuds(hctx, w * 0.74, h * 0.79, -2.25, 5, 0.92 * s);

    // Softly blur heightmap slightly for smooth sculptural bas-relief bevels
    const blurCanvas = document.createElement('canvas');
    blurCanvas.width = w;
    blurCanvas.height = h;
    const bctx = blurCanvas.getContext('2d');
    bctx.filter = 'blur(0.9px)';
    bctx.drawImage(hCanvas, 0, 0);
    const heightData = bctx.getImageData(0, 0, w, h).data;

    // Precompute normalized directional raking light vector (upper-left studio key light)
    const lx = -0.68;
    const ly = -0.56;
    const lz = 0.47;

    // Render each flap's 3D shaded burgundy matte cardstock using normal-map lighting
    configs.forEach((cfg, cIdx) => {
      const canvas = document.getElementById(cfg.id);
      if (!canvas) return;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const out = ctx.createImageData(w, h);
      const data = out.data;
      const nRng = createRng(5501 + cIdx * 97);

      const [br, bg, bb] = cfg.baseRGB;
      const [hr, hg, hb] = cfg.hiRGB;
      const [sr, sg, sb] = cfg.shRGB;

      for (let y = 0; y < h; y++) {
        const yUp = y > 0 ? y - 1 : 0;
        const yDn = y < h - 1 ? y + 1 : h - 1;
        // Subtle macro paper studio falloff across the envelope
        const vShade = 1.08 - (y / h) * 0.24;

        for (let x = 0; x < w; x++) {
          const xLt = x > 0 ? x - 1 : 0;
          const xRt = x < w - 1 ? x + 1 : w - 1;
          const idx = (y * w + x) * 4;

          const hC = heightData[idx] / 255;
          const hL = heightData[(y * w + xLt) * 4] / 255;
          const hR = heightData[(y * w + xRt) * 4] / 255;
          const hU = heightData[(yUp * w + x) * 4] / 255;
          const hD = heightData[(yDn * w + x) * 4] / 255;

          // Surface normal from height gradient (strength = 4.6 for crisp deep blind-embossing)
          const dx = (hR - hL) * 4.6;
          const dy = (hD - hU) * 4.6;
          const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
          const nx = -dx * invLen;
          const ny = -dy * invLen;
          const nz = invLen;

          const diff = nx * lx + ny * ly + nz * lz; // ~ -0.6 to +1.0
          // Neutral paper dot = lz (~0.47)
          const delta = diff - lz;

          // Subtle horizontal studio falloff (warmer on left, richer deeper shadow on right)
          const hShade = (1.06 - (x / w) * 0.16) * vShade;
          // Raised petal height gives slight ambient lift + soft crevice AO
          const heightLift = hC * 14;
          const grain = (nRng() - 0.5) * 4.2;

          let r, g, b;
          if (delta >= 0) {
            const t = Math.min(1, delta * 2.15);
            r = br + (hr - br) * t;
            g = bg + (hg - bg) * t;
            b = bb + (hb - bb) * t;
          } else {
            const t = Math.min(1, -delta * 2.35);
            r = br + (sr - br) * t;
            g = bg + (sg - bg) * t;
            b = bb + (sb - bb) * t;
          }

          data[idx]     = Math.max(0, Math.min(255, r * hShade + heightLift + grain));
          data[idx + 1] = Math.max(0, Math.min(255, g * hShade + heightLift * 0.35 + grain * 0.6));
          data[idx + 2] = Math.max(0, Math.min(255, b * hShade + heightLift * 0.4 + grain * 0.6));
          data[idx + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
    });
  }

  // Legacy stubs kept safe if referenced
  function paintIntroVine() {}
  function paintIntroPetals() {}
  function paintStageFlorals() {}
  function paintHeroFlorals() {}

  // =========================================================================
  // 5. SCRATCH-TO-REVEAL ORNATE ROSE & CANDELABRA BORDER (00:10 - 00:14)
  // =========================================================================
  function paintScratchBorder() {
    const canvas = document.getElementById('scratchBorderCanvas');
    const res = setupCanvas(canvas);
    if (!res) return;
    const { ctx, w, h } = res;
    const rng = createRng(30227);
    ctx.clearRect(0, 0, w, h);

    // Inner rectangular perimeter path just around the 78%x70% scratch window
    const padX = w * 0.11;
    const padY = h * 0.15;
    const rw = w * 0.78;
    const rh = h * 0.70;

    // Antique gilded double border line
    ctx.strokeStyle = 'rgba(186, 138, 62, 0.75)';
    ctx.lineWidth = 2;
    ctx.strokeRect(padX - 4, padY - 4, rw + 8, rh + 8);
    ctx.strokeStyle = 'rgba(244, 214, 148, 0.85)';
    ctx.lineWidth = 1;
    ctx.strokeRect(padX - 8, padY - 8, rw + 16, rh + 16);

    // Walk around perimeter to paint lush crimson roses & gold filigree sprigs
    const perimeterPoints = [];
    const topCount = 12;
    for (let i = 0; i <= topCount; i++) {
      perimeterPoints.push({ x: padX + (i / topCount) * rw, y: padY - 8, a: -Math.PI / 2 });
      perimeterPoints.push({ x: padX + (i / topCount) * rw, y: padY + rh + 8, a: Math.PI / 2 });
    }
    const sideCount = 6;
    for (let i = 1; i < sideCount; i++) {
      perimeterPoints.push({ x: padX - 8, y: padY + (i / sideCount) * rh, a: Math.PI });
      perimeterPoints.push({ x: padX + rw + 8, y: padY + (i / sideCount) * rh, a: 0 });
    }

    // Foliage layer first
    perimeterPoints.forEach((pt) => {
      for (let k = 0; k < 2; k++) {
        const ang = pt.a + (rng() - 0.5) * 1.9;
        drawSprig(ctx, pt.x, pt.y, ang, 14 + rng() * 14, 3, '#a87d35', '#f2d692');
        drawLeaf(ctx, pt.x, pt.y, ang + 0.5, 13 + rng() * 9, 4, '#3e0610', '#7c1427');
      }
    });

    // Rose blooms hugging all 4 sides evenly
    perimeterPoints.forEach((pt, i) => {
      const isCorner = (pt.x <= padX + 10 || pt.x >= padX + rw - 10) && (pt.y <= padY + 10 || pt.y >= padY + rh - 10);
      const isTopOrBottom = pt.y <= padY || pt.y >= padY + rh;
      if (isCorner || !isTopOrBottom || i % 3 !== 1) {
        const r = isCorner ? 11.5 : (6.5 + rng() * 3.5);
        drawRose(ctx, pt.x + (rng() - 0.5) * 4, pt.y + (rng() - 0.5) * 4, r, i % 3 === 0 ? BURGUNDY_ROSE : CRIMSON_ROSE, rng);
      }
    });

    // Miniature glowing golden candle accents in bottom-left & bottom-right corners (Matches Frame 00:11!)
    function drawMiniCandle(cx, cy) {
      const glow = ctx.createRadialGradient(cx, cy - 16, 1, cx, cy - 16, 18);
      glow.addColorStop(0, 'rgba(255, 232, 165, 0.92)');
      glow.addColorStop(0.5, 'rgba(255, 178, 72, 0.34)');
      glow.addColorStop(1, 'rgba(255, 150, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy - 16, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#d4a652';
      ctx.fillRect(cx - 2, cy - 4, 4, 16);
      ctx.fillStyle = '#faf2e2';
      ctx.fillRect(cx - 2.2, cy - 15, 4.4, 12);
      ctx.fillStyle = '#ffeb9e';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 18, 2.3, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMiniCandle(padX - 2, padY + rh - 8);
    drawMiniCandle(padX + 10, padY + rh - 2);
    drawMiniCandle(padX + rw + 2, padY + rh - 8);
    drawMiniCandle(padX + rw - 10, padY + rh - 2);
  }

  // =========================================================================
  // 6. FLOATING GOLDEN STARDUST PARTICLES OVERLAY
  // =========================================================================
  function initSparkles() {
    const canvas = document.getElementById('sparkleCanvas');
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ctx, w, h;
    function resize() {
      const res = setupCanvas(canvas);
      if (!res) return;
      ctx = res.ctx;
      w = res.w;
      h = res.h;
    }
    resize();

    const particles = [];
    const count = 34;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * (w || 400),
        y: Math.random() * (h || 800),
        r: 0.7 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.15 - Math.random() * 0.34,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025
      });
    }

    function frame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        const alpha = (Math.sin(p.phase) * 0.5 + 0.5) * 0.65;
        ctx.fillStyle = `rgba(250, 224, 158, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
  }

  // Paint all static botanical canvases and re-paint cleanly on resize
  function renderAllBotanicals() {
    paintEnvelopeFlaps();
    paintScratchBorder();
    document.querySelectorAll('.floral-divider-canvas').forEach(paintFloralDivider);
  }

  window.WeddingArt = {
    renderAllBotanicals,
    initSparkles
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      renderAllBotanicals();
      initSparkles();
    });
  } else {
    renderAllBotanicals();
    initSparkles();
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderAllBotanicals, 180);
  });
})();
