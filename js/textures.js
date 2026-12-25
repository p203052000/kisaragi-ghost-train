/* =========================================================
   js/textures.js — Nano Banana 寫實日系獵奇貼圖載入、
   綠幕精細去背 (Chroma-Key + Despill) 與複合寫實貼圖生成
   ========================================================= */
window.TexGen = (function () {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /* ---------------- 精細綠幕去背＋邊緣綠光溢色抑制 ---------------- */
  function chromaKeyToCanvas(img, size = 1024, cropAspect = null) {
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    // 保持原始比例置中繪入 1024×1024 畫布，絕不變形壓扁
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const scale = Math.min(size / iw, size / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (size - dw) * 0.5;
    const dy = (size - dh) * 0.5;
    ctx.drawImage(img, dx, dy, dw, dh);

    try {
      const imgData = ctx.getImageData(0, 0, size, size);
      const d = imgData.data;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const a = d[i + 3];
        if (a === 0) continue;

        const maxRB = r > b ? r : b;
        const greenDiff = g - maxRB;

        // 針對純亮綠幕 (#00FF00) 進行柔邊去背與毛髮溢色消除
        if (greenDiff > 42 && g > 80) {
          d[i + 3] = 0;
        } else if (greenDiff > 14 && g > 55) {
          const t = (greenDiff - 14) / 28; // 0..1 柔邊過渡
          d[i + 3] = Math.round(a * (1 - t));
          // 消除綠幕反光溢色，保留黑髮與慘白膚色質感
          d[i + 1] = Math.min(g, Math.round(maxRB * 0.96 + 4));
        } else if (greenDiff > 4) {
          // 輕微邊緣去綠溢色
          d[i + 1] = Math.round(g - greenDiff * 0.65);
        }
      }
      ctx.putImageData(imgData, 0, 0);
    } catch (e) {
      // 若在嚴格 file:// 環境無法讀取像素則保留原圖
      console.warn('Chroma-key pixel access skipped:', e.message);
    }
    return c;
  }

  function photoToCanvas(img, w = 1024, h = 1024) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return c;
  }

  /* ---------------- 寫實合成輔助（血漬、陰影、寫實眼球） ---------------- */
  function addGrime(ctx, w, h, count, alphaMax = 0.25) {
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 6 + Math.random() * 55;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(14, 12, 10, ${Math.random() * alphaMax})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function addBloodSplatter(ctx, x, y, scale = 1, drips = 8) {
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * 34 * scale;
      const r = (2 + Math.random() * 18) * scale;
      ctx.fillStyle = `rgba(${58 + Math.random() * 48}, 3, 5, ${0.55 + Math.random() * 0.38})`;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < drips; i++) {
      const dx = x + (Math.random() - 0.5) * 52 * scale;
      const len = (28 + Math.random() * 115) * scale;
      const rw = (1.5 + Math.random() * 4.2) * scale;
      ctx.fillStyle = 'rgba(72, 4, 6, 0.82)';
      ctx.fillRect(dx, y, rw, len);
      ctx.beginPath();
      ctx.arc(dx + rw * 0.5, y + len, rw * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHandprint(ctx, cx, cy, scale, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 10, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    const fingers = [
      [-17, -10, -0.35, 22],
      [-8, -22, -0.1, 30],
      [2, -25, 0.04, 32],
      [12, -20, 0.16, 27],
      [21, 0, 0.65, 20],
    ];
    for (const [fx, fy, ang, len] of fingers) {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, -len * 0.35, 4.2, len * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 超寫實濕潤血絲眼球（用於融合真實腐肉材質的百目坊主）
  function drawRealisticEye(ctx, cx, cy, rx, ry, closed = false) {
    ctx.save();
    // 凹陷腐肉眼瞼外陰影
    const socket = ctx.createRadialGradient(cx, cy, rx * 0.5, cx, cy, rx * 1.55);
    socket.addColorStop(0, 'rgba(18, 3, 5, 0.96)');
    socket.addColorStop(0.68, 'rgba(54, 14, 16, 0.78)');
    socket.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = socket;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.55, ry * 1.65, 0, 0, Math.PI * 2);
    ctx.fill();

    if (closed) {
      // 緊閉的腫脹暗紅眼皮縫
      const lid = ctx.createRadialGradient(cx, cy - ry * 0.2, 2, cx, cy, rx * 1.15);
      lid.addColorStop(0, '#6e4542');
      lid.addColorStop(1, '#2a1213');
      ctx.fillStyle = lid;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 1.05, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#120304';
      ctx.lineWidth = Math.max(2.5, rx * 0.11);
      ctx.beginPath();
      ctx.moveTo(cx - rx * 1.02, cy);
      ctx.quadraticCurveTo(cx, cy + ry * 0.42, cx + rx * 1.02, cy);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 球體立體感眼白
    const sclera = ctx.createRadialGradient(cx - rx * 0.18, cy - ry * 0.18, rx * 0.1, cx, cy, rx * 1.08);
    sclera.addColorStop(0, '#ebe4d2');
    sclera.addColorStop(0.62, '#c9baa6');
    sclera.addColorStop(0.88, '#8a4c48');
    sclera.addColorStop(1, '#3b0f12');
    ctx.fillStyle = sclera;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // 細密毛細血管血絲
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      ctx.strokeStyle = `rgba(155, 10, 14, ${0.42 + Math.random() * 0.42})`;
      ctx.lineWidth = Math.max(0.9, rx * 0.032);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rx * 1.02, cy + Math.sin(a) * ry * 1.02);
      ctx.quadraticCurveTo(
        cx + Math.cos(a + 0.14) * rx * 0.68,
        cy + Math.sin(a - 0.14) * ry * 0.68,
        cx + Math.cos(a) * rx * 0.44,
        cy + Math.sin(a) * ry * 0.44
      );
      ctx.stroke();
    }

    // 深紅褐層次虹膜
    const pr = Math.min(rx, ry) * 0.62;
    const iris = ctx.createRadialGradient(cx, cy, pr * 0.18, cx, cy, pr);
    iris.addColorStop(0, '#090202');
    iris.addColorStop(0.45, '#591010');
    iris.addColorStop(0.8, '#2b0708');
    iris.addColorStop(1, '#0c0203');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, Math.PI * 2);
    ctx.fill();

    // 針孔狀凝視黑瞳
    ctx.fillStyle = '#020102';
    ctx.beginPath();
    ctx.arc(cx, cy, pr * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // 濕潤角膜高光點（雙重反光）
    ctx.fillStyle = 'rgba(255, 250, 240, 0.88)';
    ctx.beginPath();
    ctx.ellipse(cx - pr * 0.28, cy - pr * 0.3, Math.max(2, pr * 0.2), Math.max(1.4, pr * 0.12), -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 210, 0.45)';
    ctx.beginPath();
    ctx.arc(cx + pr * 0.26, cy + pr * 0.24, Math.max(1, pr * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 上下濕潤血肉眼瞼緣
    ctx.strokeStyle = '#240507';
    ctx.lineWidth = Math.max(2, rx * 0.09);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------------- 統一強化死白臉龐、漆黑空洞雙眼與雙頰滲血（讓全列車妖魔風格一致深沉獵奇） ---------------- */
  function enhanceHollowBleed(baseCanvas, opts) {
    const size = baseCanvas.width;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    ctx.drawImage(baseCanvas, 0, 0);

    // 1. 臉部區域異常死白蒼白化
    if (opts.paleFace) {
      const [fx, fy, fr] = opts.paleFace;
      try {
        const imgData = ctx.getImageData(0, 0, size, size);
        const d = imgData.data;
        const cx = fx * size, cy = fy * size, rad = fr * size;
        const r2 = rad * rad;
        for (let y = Math.max(0, (cy - rad) | 0); y < Math.min(size, (cy + rad) | 0); y++) {
          for (let x = Math.max(0, (cx - rad) | 0); x < Math.min(size, (cx + rad) | 0); x++) {
            const dx = x - cx, dy = y - cy;
            const d2 = dx * dx + dy * dy;
            if (d2 > r2) continue;
            const idx = (y * size + x) * 4;
            if (d[idx + 3] < 40) continue;
            const t = (1 - Math.sqrt(d2) / rad) * 0.65;
            const lum = d[idx] * 0.3 + d[idx + 1] * 0.59 + d[idx + 2] * 0.11;
            const pale = Math.min(242, lum * 1.18 + 26);
            d[idx]     = d[idx] * (1 - t) + pale * t;
            d[idx + 1] = d[idx + 1] * (1 - t) + (pale * 0.99) * t;
            d[idx + 2] = d[idx + 2] * (1 - t) + (pale * 0.96) * t;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      } catch (_) {}
    }

    // 2. 深邃漆黑空洞眼窩＋雙頰鮮血滲流
    if (opts.hollowEyes) {
      ctx.save();
      for (const [ex, ey, rx, ry] of opts.hollowEyes) {
        const x = ex * size, y = ey * size, rw = rx * size, rh = ry * size;
        // 眼窩深沉黑暈
        const sh = ctx.createRadialGradient(x, y, rw * 0.25, x, y, rw * 1.7);
        sh.addColorStop(0, 'rgba(3, 1, 2, 0.98)');
        sh.addColorStop(0.58, 'rgba(18, 3, 5, 0.92)');
        sh.addColorStop(0.84, 'rgba(98, 6, 10, 0.55)');
        sh.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh;
        ctx.beginPath();
        ctx.ellipse(x, y, rw * 1.7, rh * 1.75, 0, 0, Math.PI * 2);
        ctx.fill();

        // 絕對漆黑空洞眼眶
        ctx.fillStyle = '#020001';
        ctx.beginPath();
        ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();

        // 自空洞眼眶滲出的暗紅血淚流痕
        for (let s = 0; s < 4; s++) {
          const sx = x + (s - 1.5) * rw * 0.48;
          const len = rh * (3.2 + (s % 2) * 2.2 + Math.random() * 1.8);
          const sw = Math.max(2, rw * (0.14 + (s === 1 ? 0.08 : 0)));
          const bg = ctx.createLinearGradient(sx, y + rh * 0.4, sx, y + rh * 0.4 + len);
          bg.addColorStop(0, 'rgba(115, 4, 8, 0.94)');
          bg.addColorStop(0.65, 'rgba(85, 3, 6, 0.78)');
          bg.addColorStop(1, 'rgba(65, 2, 4, 0.0)');
          ctx.fillStyle = bg;
          ctx.fillRect(sx - sw * 0.5, y + rh * 0.35, sw, len);
        }
      }
      ctx.restore();
    }

    // 3. 可選：頭部扭轉歪折（為舊圖增添不自然斷頸傾斜感）
    if (opts.tiltHeadRad) {
      const out = makeCanvas(size, size);
      const octx = out.getContext('2d');
      const splitY = Math.round(size * (opts.neckY || 0.24));
      // 先繪製頸部以下身體
      octx.drawImage(c, 0, splitY, size, size - splitY, 0, splitY, size, size - splitY);
      // 再將頸部以上頭部劇烈歪折繪回
      octx.save();
      octx.translate(size * 0.5, splitY);
      octx.rotate(opts.tiltHeadRad);
      octx.drawImage(c, 0, 0, size, splitY + 18, -size * 0.5, -splitY, size, splitY + 18);
      octx.restore();
      return out;
    }

    return c;
  }

  /* ---------------- 寫實妖魔多段動態表情合成（空洞眼爆血 / 裂口尖叫 / 血瞳怒視 / 縫線撕裂） ---------------- */
  function buildExpressionVariant(baseCanvas, cfg) {
    const size = baseCanvas.width;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    ctx.drawImage(baseCanvas, 0, 0);

    ctx.save();
    // 0. 空洞黑眼滲血加劇（警戒時眼眶更黑更深，鮮血大股湧流！）
    if (cfg.bleedHollow) {
      for (const [ex, ey, rx, ry] of cfg.bleedHollow) {
        const x = ex * size, y = ey * size, rw = rx * size, rh = ry * size;
        ctx.fillStyle = '#020001';
        ctx.beginPath();
        ctx.ellipse(x, y, rw * 1.15, rh * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        for (let k = 0; k < 5; k++) {
          const sx = x + (k - 2) * rw * 0.42;
          const len = rh * (4.0 + k * 0.9);
          ctx.fillStyle = 'rgba(130, 5, 10, 0.88)';
          ctx.fillRect(sx - 2, y + rh * 0.3, 4, len);
        }
      }
    }

    // 1. 眨眼 / 翻白眼（覆蓋柔邊陰影眼皮）
    if (cfg.blinkEyes) {
      for (const [ex, ey, rx, ry] of cfg.blinkEyes) {
        const x = ex * size, y = ey * size, rw = rx * size, rh = ry * size;
        const g = ctx.createRadialGradient(x, y, rw * 0.1, x, y, rw * 1.15);
        g.addColorStop(0, cfg.eyelidColor || '#9e978b');
        g.addColorStop(0.75, 'rgba(65, 58, 54, 0.92)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y, rw * 1.15, rh * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(20, 10, 10, 0.85)';
        ctx.lineWidth = Math.max(2, size * 0.0035);
        ctx.beginPath();
        ctx.moveTo(x - rw, y);
        ctx.quadraticCurveTo(x, y + rh * 0.5, x + rw, y);
        ctx.stroke();
      }
    }

    // 2. 狂暴睜大血瞳 / 幽光鎖定眼神
    if (cfg.glowEyes) {
      for (const [ex, ey, r] of cfg.glowEyes) {
        const x = ex * size, y = ey * size, rr = r * size;
        const glow = ctx.createRadialGradient(x, y, rr * 0.1, x, y, rr * 1.9);
        glow.addColorStop(0, cfg.eyeCore || '#fff6e0');
        glow.addColorStop(0.32, cfg.eyeMid || 'rgba(255, 28, 22, 0.95)');
        glow.addColorStop(0.72, 'rgba(130, 4, 8, 0.45)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, rr * 1.9, 0, Math.PI * 2);
        ctx.fill();
        if (cfg.pinPupil) {
          ctx.fillStyle = '#050102';
          ctx.beginPath();
          ctx.arc(x, y, rr * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. 裂嘴尖叫 / 縫線撕裂張開黑洞大口
    if (cfg.screamMouth) {
      const [mx, my, mw, mh] = cfg.screamMouth;
      const x = mx * size, y = my * size, rw = mw * size, rh = mh * size;
      // 血肉撕裂邊緣
      const rim = ctx.createRadialGradient(x, y, rw * 0.35, x, y, rw * 1.45);
      rim.addColorStop(0, '#040001');
      rim.addColorStop(0.62, '#220204');
      rim.addColorStop(0.84, 'rgba(145, 8, 12, 0.9)');
      rim.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.ellipse(x, y, rw * 1.35, rh * 1.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // 深黑嘶吼口腔
      ctx.fillStyle = '#030001';
      ctx.beginPath();
      ctx.ellipse(x, y, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();

      // 上下參差尖牙
      if (cfg.teeth !== false) {
        ctx.fillStyle = '#d4cab0';
        const teethCount = 8;
        for (let i = 0; i < teethCount; i++) {
          const t = (i + 0.5) / teethCount;
          const tx = x - rw * 0.78 + t * rw * 1.56;
          const tw = (rw * 1.4) / teethCount * 0.55;
          ctx.beginPath();
          ctx.moveTo(tx - tw, y - rh * 0.82);
          ctx.lineTo(tx, y - rh * 0.42);
          ctx.lineTo(tx + tw, y - rh * 0.82);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(tx - tw, y + rh * 0.84);
          ctx.lineTo(tx, y + rh * 0.46);
          ctx.lineTo(tx + tw, y + rh * 0.84);
          ctx.fill();
        }
      }

      // 撕裂嘴角滴血
      addBloodSplatter(ctx, x, y + rh * 0.75, 0.75, 5);
    }

    // 4. 古鐘 0:44 染血金紅發光鐘面
    if (cfg.clockGlow) {
      const x = 0.5 * size, y = 0.145 * size, rr = 0.115 * size;
      const g = ctx.createRadialGradient(x, y, rr * 0.1, x, y, rr * 1.35);
      g.addColorStop(0, 'rgba(255, 70, 28, 0.52)');
      g.addColorStop(0.65, 'rgba(185, 28, 12, 0.34)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rr * 1.35, 0, Math.PI * 2);
      ctx.fill();
      addBloodSplatter(ctx, x, y + rr * 0.4, 0.9, 6);
    }

    ctx.restore();
    return c;
  }

  /* ---------------- 利用 Nano Banana 真實腐肉圖合成超寫實「百目坊主」 ---------------- */
  function buildPhotorealHyakume(fleshImg, mode = 'open') {
    const closed = mode === 'closed';
    const dartSide = mode === 'side';
    const size = 1024;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(270, 1005);
    ctx.bezierCurveTo(155, 760, 165, 320, 275, 130);
    ctx.bezierCurveTo(370, 28, 654, 28, 749, 130);
    ctx.bezierCurveTo(859, 320, 869, 760, 754, 1005);
    ctx.closePath();
    ctx.clip();

    if (fleshImg) {
      ctx.drawImage(fleshImg, 80, 0, 864, 1024);
    } else {
      ctx.fillStyle = '#4e2426';
      ctx.fillRect(0, 0, size, size);
    }

    const cyl = ctx.createLinearGradient(170, 0, 850, 0);
    cyl.addColorStop(0, 'rgba(6, 2, 3, 0.88)');
    cyl.addColorStop(0.24, 'rgba(40, 10, 12, 0.25)');
    cyl.addColorStop(0.5, 'rgba(200, 145, 135, 0.14)');
    cyl.addColorStop(0.76, 'rgba(40, 10, 12, 0.3)');
    cyl.addColorStop(1, 'rgba(6, 2, 3, 0.9)');
    ctx.fillStyle = cyl;
    ctx.fillRect(0, 0, size, size);

    const vert = ctx.createLinearGradient(0, 0, 0, size);
    vert.addColorStop(0, 'rgba(8, 2, 3, 0.72)');
    vert.addColorStop(0.2, 'rgba(0,0,0,0)');
    vert.addColorStop(0.85, 'rgba(0,0,0,0)');
    vert.addColorStop(1, 'rgba(8, 2, 3, 0.92)');
    ctx.fillStyle = vert;
    ctx.fillRect(0, 0, size, size);

    const eyes = [
      [385, 225, 44, 28], [635, 225, 44, 28], [512, 160, 50, 32],
      [315, 360, 48, 30], [705, 360, 48, 30],
      [290, 540, 52, 33], [734, 540, 52, 33],
      [355, 695, 56, 35], [669, 695, 56, 35],
      [512, 765, 60, 38], [415, 868, 42, 26], [609, 868, 42, 26],
      [428, 328, 34, 22], [596, 328, 34, 22],
      [392, 588, 36, 24], [632, 588, 36, 24],
    ];
    for (let idx = 0; idx < eyes.length; idx++) {
      const [ex, ey, rx, ry] = eyes[idx];
      const shiftX = dartSide ? (idx % 2 === 0 ? 11 : -11) : 0;
      const eyeClosed = closed || (dartSide && idx % 4 === 0);
      drawRealisticEye(ctx, ex + shiftX, ey, rx, ry, eyeClosed);
    }

    drawRealisticEye(ctx, 512 + (dartSide ? 24 : 0), 470, 146, 94, closed);
    if (!closed) {
      addBloodSplatter(ctx, 512, 575, 2.2, 10);
    }
    ctx.restore();
    return c;
  }

  /* ---------------- 利用真實無貌通勤者合成「臉皮撕裂覺醒態」 ---------------- */
  function buildPhotorealFacelessAwake(facelessCanvas) {
    const size = facelessCanvas.width;
    const c = makeCanvas(size, size);
    const ctx = c.getContext('2d');
    ctx.drawImage(facelessCanvas, 0, 0);

    // 在無面頭臉部中央撕開無底血肉黑洞與細牙
    const cx = size * 0.5;
    const cy = size * 0.165;
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 72);
    glow.addColorStop(0, '#020001');
    glow.addColorStop(0.55, '#1c0204');
    glow.addColorStop(0.85, 'rgba(130, 8, 12, 0.85)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 68, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#030001';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 28, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    addBloodSplatter(ctx, cx, cy + 46, 0.9, 6);
    ctx.restore();
    return c;
  }

  /* ---------------- 寫實門貼圖：保留門體與血手印，微透暗窗 ---------------- */
  function buildPhotorealDoor(doorImg) {
    const c = makeCanvas(1024, 1024);
    const ctx = c.getContext('2d');
    ctx.drawImage(doorImg, 0, 0, 1024, 1024);
    return c;
  }

  /* ---------------- 其他精緻環境貼圖 ---------------- */
  function buildFloorBlood(floorImg) {
    const c = makeCanvas(1024, 1024);
    const ctx = c.getContext('2d');
    if (floorImg) {
      ctx.drawImage(floorImg, 0, 0, 1024, 1024);
    } else {
      ctx.fillStyle = '#2d2724';
      ctx.fillRect(0, 0, 1024, 1024);
    }
    // 疊加深層暗紅血跡與拖痕
    ctx.fillStyle = 'rgba(42, 6, 8, 0.24)';
    ctx.fillRect(0, 0, 1024, 1024);
    addBloodSplatter(ctx, 490, 340, 3.8, 14);
    addBloodSplatter(ctx, 380, 740, 3.2, 10);
    drawHandprint(ctx, 560, 620, 2.3, 'rgba(78, 4, 6, 0.78)');
    return c;
  }

  function buildCeiling(wallImg) {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext('2d');
    if (wallImg) {
      ctx.globalAlpha = 0.75;
      ctx.drawImage(wallImg, 0, 0, 512, 512);
      ctx.globalAlpha = 1.0;
    } else {
      ctx.fillStyle = '#3f423b';
      ctx.fillRect(0, 0, 512, 512);
    }
    ctx.fillStyle = 'rgba(18, 21, 18, 0.45)';
    ctx.fillRect(0, 0, 512, 512);
    // 空調格柵
    ctx.fillStyle = '#141714';
    ctx.fillRect(190, 0, 132, 512);
    ctx.strokeStyle = '#313630';
    ctx.lineWidth = 4;
    for (let y = 0; y < 512; y += 14) {
      ctx.beginPath(); ctx.moveTo(196, y); ctx.lineTo(316, y); ctx.stroke();
    }
    addGrime(ctx, 512, 512, 70, 0.35);
    return c;
  }

  function createSeatTex() {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, '#5a1b22');
    g.addColorStop(0.5, '#47141a');
    g.addColorStop(1, '#360d12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    // 細緻絨布纖維噪點
    for (let i = 0; i < 9000; i++) {
      const a = Math.random() * 0.14;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,180,180,${a})` : `rgba(0,0,0,${a + 0.08})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    for (let x = 0; x < 512; x += 128) {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(x, 0, 6, 512);
    }
    addGrime(ctx, 512, 512, 65, 0.38);
    return c;
  }

  function createMetalTex() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#525753';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const a = Math.random() * 0.14;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      ctx.fillRect(0, y, 256, 1);
    }
    addGrime(ctx, 256, 256, 40, 0.34);
    return c;
  }

  function createGangwayTex() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#181a19';
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 28) {
      const g = ctx.createLinearGradient(x, 0, x + 28, 0);
      g.addColorStop(0, '#0a0b0a');
      g.addColorStop(0.5, '#2f322f');
      g.addColorStop(1, '#0a0b0a');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 28, 256);
    }
    return c;
  }

  function createWindowFrameTex() {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 256);
    const wg = ctx.createRadialGradient(256, 128, 70, 256, 128, 260);
    wg.addColorStop(0, 'rgba(10, 14, 15, 0.0)');
    wg.addColorStop(1, 'rgba(12, 16, 16, 0.58)');
    ctx.fillStyle = wg;
    ctx.fillRect(14, 14, 484, 228);
    ctx.strokeStyle = '#2d302c';
    ctx.lineWidth = 22;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.fillStyle = '#343833';
    ctx.fillRect(12, 118, 488, 12);
    drawHandprint(ctx, 130, 170, 0.95, 'rgba(180, 185, 175, 0.24)');
    return c;
  }

  function createPosterTex(title, sub, accent, faceImg) {
    const c = makeCanvas(256, 384);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#bfb49a';
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = '#2c251e';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 240, 368);

    ctx.fillStyle = accent;
    ctx.fillRect(16, 18, 224, 54);
    ctx.fillStyle = '#f2ead8';
    ctx.font = 'bold 26px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 128, 54);

    // 貼上泛黃詭異人影剪影照片
    ctx.save();
    ctx.fillStyle = '#141110';
    ctx.fillRect(46, 92, 164, 172);
    if (faceImg) {
      ctx.globalAlpha = 0.72;
      ctx.drawImage(faceImg, 0, 0, faceImg.width, faceImg.height * 0.52, 46, 92, 164, 172);
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(60, 42, 24, 0.45)';
      ctx.fillRect(46, 92, 164, 172);
    }
    ctx.restore();

    // 血跡劃掉雙眼
    ctx.strokeStyle = 'rgba(130, 8, 10, 0.88)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(56, 118); ctx.lineTo(200, 245);
    ctx.moveTo(200, 118); ctx.lineTo(56, 245);
    ctx.stroke();

    ctx.fillStyle = '#211612';
    ctx.font = 'bold 20px "Noto Serif TC", serif';
    ctx.fillText(sub, 128, 305);
    ctx.font = '15px "Noto Serif TC", serif';
    ctx.fillText('終電・如月鉄道', 128, 348);

    addGrime(ctx, 256, 384, 38, 0.32);
    return c;
  }

  function createMemoTex() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d4c49c';
    ctx.fillRect(18, 14, 220, 228);
    ctx.strokeStyle = '#5a4430';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 14, 220, 228);
    ctx.fillStyle = '#7e0f0f';
    ctx.font = 'bold 28px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('忌 諱', 128, 72);
    ctx.fillStyle = '#2b1c15';
    for (let y = 104; y < 210; y += 24) {
      ctx.fillRect(42, y, 172 - (y % 40), 5);
    }
    addBloodSplatter(ctx, 185, 188, 0.9, 4);
    return c;
  }

  function createLEDTex(text) {
    const c = makeCanvas(512, 96);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#070707';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 506, 90);
    ctx.fillStyle = '#ff5420';
    ctx.shadowColor = '#ff280c';
    ctx.shadowBlur = 12;
    ctx.font = 'bold 38px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, 256, 62);
    return c;
  }

  function createBrakePanelTex() {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#202422';
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 3; i++) {
      const cx = 95 + i * 115;
      ctx.fillStyle = '#0e110f';
      ctx.beginPath(); ctx.arc(cx, 105, 42, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7c857d';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = '#ff3526';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, 105); ctx.lineTo(cx + 28, 86); ctx.stroke();
    }
    ctx.fillStyle = '#a31414';
    ctx.fillRect(340, 42, 152, 170);
    ctx.strokeStyle = '#ffcf4d';
    ctx.lineWidth = 5;
    ctx.strokeRect(344, 46, 144, 162);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 26px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('緊急', 416, 102);
    ctx.fillText('煞車', 416, 138);
    ctx.font = 'bold 16px monospace';
    ctx.fillStyle = '#ffdf70';
    ctx.fillText('HOLD [E]', 416, 184);
    addGrime(ctx, 512, 256, 35, 0.3);
    return c;
  }

  function createFleshNeckTex(fleshImg) {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#bfb4a2';
    ctx.fillRect(0, 0, 256, 256);
    if (fleshImg) {
      ctx.globalAlpha = 0.42;
      ctx.drawImage(fleshImg, 0, 0, 256, 256);
      ctx.globalAlpha = 1.0;
    }
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = 'rgba(70, 35, 38, 0.34)';
      ctx.fillRect(0, y, 256, 7);
    }
    return c;
  }

  function buildOutsideFace(headCanvas) {
    const c = makeCanvas(512, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#020203';
    ctx.fillRect(0, 0, 512, 512);
    if (headCanvas) {
      ctx.drawImage(headCanvas, 120, 40, 780, 780, 0, 0, 512, 512);
    }
    return c;
  }

  /* ---------------- 五階段漸進詭異窗外異界風景 ---------------- */
  // 階段 1（8號車）：深夜荒野、閃爍孤燈與詭異無人月台「きさらぎ」
  function buildOutsideStage1() {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#030406';
    ctx.fillRect(0, 0, 1024, 512);
    // 幽冷藍灰夜霧
    const mist = ctx.createLinearGradient(0, 180, 0, 512);
    mist.addColorStop(0, 'rgba(18, 28, 34, 0)');
    mist.addColorStop(1, 'rgba(26, 36, 38, 0.55)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 180, 1024, 332);

    // 荒廢月台剪影與孤立路燈
    ctx.fillStyle = '#0c0f10';
    ctx.fillRect(0, 390, 1024, 122);
    for (const lx of [190, 760]) {
      ctx.fillStyle = '#1b1f20';
      ctx.fillRect(lx, 110, 10, 290);
      const glow = ctx.createRadialGradient(lx + 5, 118, 4, lx + 5, 118, 125);
      glow.addColorStop(0, 'rgba(190, 230, 210, 0.85)');
      glow.addColorStop(0.3, 'rgba(95, 155, 130, 0.25)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx + 5, 118, 125, 0, Math.PI * 2); ctx.fill();
    }
    // 斑駁日本無人站牌「きさらぎ（如月）」
    ctx.fillStyle = '#c8c4b4';
    ctx.fillRect(390, 210, 240, 96);
    ctx.fillStyle = '#1d2224';
    ctx.fillRect(390, 274, 240, 18);
    ctx.fillStyle = '#111';
    ctx.font = 'bold 38px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('きさらぎ', 510, 260);
    ctx.fillStyle = '#d4d0c2';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('KISARAGI  ←  終点', 510, 288);
    // 遠處站著一抹不動黑影
    ctx.fillStyle = '#060708';
    ctx.beginPath(); ctx.ellipse(690, 290, 16, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(672, 312, 36, 95);
    addGrime(ctx, 1024, 512, 45, 0.28);
    return c;
  }

  // 階段 3（5~4號車）：漆黑虛空中巨大凝視血眼與伸向車窗的千手枯林
  function buildOutsideStage3(fleshImg) {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#050106';
    ctx.fillRect(0, 0, 1024, 512);
    // 紫紅詭異靈霧背景
    const bg = ctx.createRadialGradient(512, 220, 30, 512, 240, 480);
    bg.addColorStop(0, 'rgba(128, 12, 42, 0.42)');
    bg.addColorStop(1, 'rgba(4, 1, 6, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    // 兩顆懸浮在暗空中的巨大血絲眼球俯視列車
    drawRealisticEye(ctx, 290, 195, 118, 72, false);
    drawRealisticEye(ctx, 745, 175, 134, 82, false);
    drawRealisticEye(ctx, 520, 110, 62, 38, false);

    // 下方成排朝上抓取的慘白巨大枯手林
    for (let i = 0; i < 14; i++) {
      const hx = 40 + i * 74 + (Math.random() - 0.5) * 20;
      const hy = 310 + Math.random() * 120;
      ctx.fillStyle = 'rgba(182, 172, 160, 0.72)';
      ctx.fillRect(hx - 10, hy, 20, 220);
      drawHandprint(ctx, hx, hy, 1.35 + Math.random() * 0.45, 'rgba(198, 188, 176, 0.82)');
    }
    if (fleshImg) {
      ctx.globalAlpha = 0.14;
      ctx.drawImage(fleshImg, 0, 0, 1024, 512);
      ctx.globalAlpha = 1.0;
    }
    return c;
  }

  // 階段 4（3號車）：倒吊死屍林與無數浮動慘白無面臉孔貼近車外
  function buildOutsideStage4(headCanvas, facelessCanvas) {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#030306';
    ctx.fillRect(0, 0, 1024, 512);
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, 'rgba(20, 26, 40, 0.65)');
    bg.addColorStop(1, 'rgba(60, 8, 12, 0.35)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    // 成排從天際垂吊而下的蒼白人影
    for (let i = 0; i < 9; i++) {
      const x = 65 + i * 112;
      const len = 130 + (i % 3) * 58;
      ctx.strokeStyle = 'rgba(145, 138, 130, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, len); ctx.stroke();

      ctx.fillStyle = 'rgba(15, 14, 18, 0.9)';
      ctx.fillRect(x - 22, len, 44, 135);
      ctx.fillStyle = 'rgba(210, 206, 195, 0.78)';
      ctx.beginPath(); ctx.ellipse(x, len + 150, 20, 28, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 貼近窗外漂浮的寫實鬼臉幻影
    if (headCanvas) {
      ctx.globalAlpha = 0.65;
      ctx.drawImage(headCanvas, 160, 100, 700, 700, 180, 160, 220, 220);
      ctx.drawImage(headCanvas, 160, 100, 700, 700, 640, 190, 240, 240);
      ctx.globalAlpha = 1.0;
    }
    if (facelessCanvas) {
      ctx.globalAlpha = 0.52;
      ctx.drawImage(facelessCanvas, 200, 0, 624, 624, 410, 120, 230, 260);
      ctx.globalAlpha = 1.0;
    }
    return c;
  }

  // 階段 5（2~1號車）：血肉深淵隧道、巨大白骨肋拱與鮮血雷暴
  function buildOutsideStage5(fleshImg, amalgamCanvas) {
    const c = makeCanvas(1024, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#180204';
    ctx.fillRect(0, 0, 1024, 512);
    if (fleshImg) {
      ctx.globalAlpha = 0.85;
      ctx.drawImage(fleshImg, 0, 0, 1024, 512);
      ctx.globalAlpha = 1.0;
    }
    // 猩紅高反差血光
    const red = ctx.createRadialGradient(512, 256, 40, 512, 256, 520);
    red.addColorStop(0, 'rgba(220, 18, 18, 0.42)');
    red.addColorStop(1, 'rgba(18, 0, 2, 0.85)');
    ctx.fillStyle = red;
    ctx.fillRect(0, 0, 1024, 512);

    // 巨大白骨肋骨橫柵與尖叫骷髏殘影
    ctx.strokeStyle = 'rgba(218, 204, 184, 0.68)';
    ctx.lineWidth = 22;
    for (let x = 90; x < 1024; x += 210) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + 48, 256, x - 18, 512);
      ctx.stroke();
    }
    if (amalgamCanvas) {
      ctx.globalAlpha = 0.58;
      ctx.drawImage(amalgamCanvas, 320, 60, 390, 390);
      ctx.globalAlpha = 1.0;
    }
    // 鮮血暴雨斜線
    ctx.strokeStyle = 'rgba(255, 45, 45, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 95; i++) {
      const rx = Math.random() * 1024;
      const ry = Math.random() * 512;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 42, ry + 55); ctx.stroke();
    }
    return c;
  }

  // 置物網棚（金屬欄杆格網，半透明可往下偷看車廂內的妖魔！）
  function createRackGrateTex() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    // 金屬橫管與鏽蝕縱向鐵條，保留縫隙讓玩家趴在上面可以俯視底下走道！
    ctx.fillStyle = '#5c625e';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 238, 256, 18);
    for (let x = 0; x < 256; x += 28) {
      ctx.fillStyle = '#484e4a';
      ctx.fillRect(x, 0, 7, 256);
    }
    for (let y = 44; y < 230; y += 44) {
      ctx.fillStyle = '#525753';
      ctx.fillRect(0, y, 256, 9);
    }
    addBloodSplatter(ctx, 128, 128, 0.65, 3);
    return c;
  }

  // 地板／牆面血跡與詭異肉眼裝飾貼圖
  function createCreepDecalTex() {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 256);
    addBloodSplatter(ctx, 128, 128, 1.8, 10);
    drawHandprint(ctx, 115, 118, 1.45, 'rgba(92, 6, 8, 0.85)');
    drawRealisticEye(ctx, 152, 140, 26, 16, false);
    return c;
  }

  function createWhiteTex() {
    const c = makeCanvas(16, 16);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 16, 16);
    return c;
  }

  /* ---------------- 非同步載入全部 Nano Banana 高解析寫實素材 ---------------- */
  async function loadAll(engine) {
    const v = '?v=20261225b';
    const [
      imgWall,
      imgFloor,
      imgFlesh,
      imgDoor,
      imgTorii,
      imgHanging,
      imgSlit,
      imgSpider,
      imgRokuro,
      imgFaceless,
      imgConductor,
      imgAmalgam,
      imgDoppelganger,
      imgPayphone,
      imgMother,
      imgClockman,
    ] = await Promise.all([
      loadImage('assets/wall_train.jpg'),
      loadImage('assets/floor_train.jpg'),
      loadImage('assets/wall_flesh.jpg'),
      loadImage('assets/door_train.jpg'),
      loadImage('assets/outside_torii.jpg'),
      loadImage('assets/monster_hanging_head.jpg' + v),
      loadImage('assets/monster_slit_mouth.jpg' + v),
      loadImage('assets/monster_spider_woman.jpg' + v),
      loadImage('assets/monster_rokuro_head.jpg' + v),
      loadImage('assets/monster_faceless.jpg' + v),
      loadImage('assets/monster_conductor.jpg' + v),
      loadImage('assets/monster_amalgam.jpg' + v),
      loadImage('assets/monster_doppelganger.jpg' + v),
      loadImage('assets/monster_payphone.jpg' + v),
      loadImage('assets/monster_mother.jpg' + v),
      loadImage('assets/monster_clockman.jpg' + v),
    ]);

    const rawHanging = imgHanging ? chromaKeyToCanvas(imgHanging, 1024) : makeCanvas(512, 512);
    const slitCvs = imgSlit ? chromaKeyToCanvas(imgSlit, 1024) : makeCanvas(512, 512);
    const rawSpider = imgSpider ? chromaKeyToCanvas(imgSpider, 1024) : makeCanvas(512, 512);
    const rawRokuro = imgRokuro ? chromaKeyToCanvas(imgRokuro, 1024) : makeCanvas(512, 512);
    const facelessCvs = imgFaceless ? chromaKeyToCanvas(imgFaceless, 1024) : makeCanvas(512, 512);
    const rawConductor = imgConductor ? chromaKeyToCanvas(imgConductor, 1024) : makeCanvas(512, 512);
    const amalgamCvs = imgAmalgam ? chromaKeyToCanvas(imgAmalgam, 1024) : makeCanvas(512, 512);
    const doppelCvs = imgDoppelganger ? chromaKeyToCanvas(imgDoppelganger, 1024) : makeCanvas(512, 512);
    const payphoneCvs = imgPayphone ? chromaKeyToCanvas(imgPayphone, 1024) : makeCanvas(512, 512);
    const motherCvs = imgMother ? chromaKeyToCanvas(imgMother, 1024) : makeCanvas(512, 512);
    const clockmanCvs = imgClockman ? chromaKeyToCanvas(imgClockman, 1024) : makeCanvas(512, 512);

    // 讓所有舊款人型／頭顱怪也統一強化「異常死白臉龐＋漆黑空洞滲血雙眼＋歪折斷頸」！
    const hangingCvs = enhanceHollowBleed(rawHanging, {
      paleFace: [0.50, 0.47, 0.22],
      hollowEyes: [[0.43, 0.44, 0.032, 0.025], [0.57, 0.44, 0.032, 0.025]],
    });
    const rokuroCvs = enhanceHollowBleed(rawRokuro, {
      paleFace: [0.50, 0.44, 0.24],
      hollowEyes: [[0.415, 0.39, 0.034, 0.026], [0.585, 0.39, 0.034, 0.026]],
    });
    const spiderCvs = enhanceHollowBleed(rawSpider, {
      paleFace: [0.50, 0.62, 0.14],
      hollowEyes: [
        [0.455, 0.615, 0.022, 0.017], [0.545, 0.615, 0.022, 0.017],
        [0.468, 0.652, 0.018, 0.014], [0.532, 0.652, 0.018, 0.014],
      ],
    });
    const conductorCvs = enhanceHollowBleed(rawConductor, {
      paleFace: [0.47, 0.15, 0.09],
      hollowEyes: [[0.442, 0.138, 0.018, 0.015], [0.495, 0.128, 0.018, 0.015]],
      tiltHeadRad: -0.48,
      neckY: 0.215,
    });

    const canvases = {
      floor: imgFloor ? photoToCanvas(imgFloor, 1024, 1024) : buildFloorBlood(null),
      floorBlood: buildFloorBlood(imgFloor),
      wall: imgWall ? photoToCanvas(imgWall, 1024, 1024) : makeCanvas(512, 512),
      wallFlesh: imgFlesh ? photoToCanvas(imgFlesh, 1024, 1024) : makeCanvas(512, 512),
      ceiling: buildCeiling(imgWall),
      seat: createSeatTex(),
      metal: createMetalTex(),
      door: imgDoor ? buildPhotorealDoor(imgDoor) : makeCanvas(512, 512),
      gangway: createGangwayTex(),
      windowFrame: createWindowFrameTex(),
      outsideTorii: imgTorii ? photoToCanvas(imgTorii, 1024, 512) : makeCanvas(512, 256),
      outsideStage1: buildOutsideStage1(),
      outsideStage2: imgTorii ? photoToCanvas(imgTorii, 1024, 512) : makeCanvas(512, 256),
      outsideStage3: buildOutsideStage3(imgFlesh),
      outsideStage4: buildOutsideStage4(hangingCvs, facelessCvs),
      outsideStage5: buildOutsideStage5(imgFlesh, amalgamCvs),
      rackGrate: createRackGrateTex(),
      creepDecal: createCreepDecalTex(),
      outsideFace: buildOutsideFace(hangingCvs),
      poster1: createPosterTex('車内禁忌', '見ルナ・話スナ', '#780e0e', slitCvs),
      poster2: createPosterTex('行方不明', '如月駅・最終便', '#25211e', facelessCvs),
      poster3: createPosterTex('赤灯厳禁', '光ガ赤イ時動クナ', '#860c0c', spiderCvs),
      poster4: createPosterTex('消灯推奨', '光ニ寄ルモノ有リ', '#392216', conductorCvs),
      memo: createMemoTex(),
      led: createLEDTex('次ハ 如月駅  終点'),
      brakePanel: createBrakePanelTex(),
      white: createWhiteTex(),
      // 全 12 種寫實獵奇妖魔 ＋ 動態表情變體（精準對位新版斷頸歪頭與漆黑空洞滲血雙眼！）
      hangingHead: hangingCvs,
      hangingHead_snap: buildExpressionVariant(hangingCvs, {
        bleedHollow: [[0.43, 0.44, 0.036, 0.028], [0.57, 0.44, 0.036, 0.028]],
        screamMouth: [0.50, 0.58, 0.082, 0.09],
      }),
      slitMouth: slitCvs,
      slitMouth_blink: buildExpressionVariant(slitCvs, {
        bleedHollow: [[0.387, 0.145, 0.016, 0.014], [0.420, 0.115, 0.016, 0.014]],
      }),
      slitMouth_scream: buildExpressionVariant(slitCvs, {
        bleedHollow: [[0.387, 0.145, 0.020, 0.018], [0.420, 0.115, 0.020, 0.018]],
        screamMouth: [0.500, 0.448, 0.056, 0.054],
      }),
      spiderWoman: spiderCvs,
      spiderWoman_scream: buildExpressionVariant(spiderCvs, {
        bleedHollow: [
          [0.455, 0.615, 0.024, 0.019], [0.545, 0.615, 0.024, 0.019],
          [0.468, 0.652, 0.020, 0.016], [0.532, 0.652, 0.020, 0.016],
        ],
        screamMouth: [0.50, 0.555, 0.048, 0.052],
      }),
      hyakume: buildPhotorealHyakume(imgFlesh, 'open'),
      hyakumeSide: buildPhotorealHyakume(imgFlesh, 'side'),
      hyakumeClosed: buildPhotorealHyakume(imgFlesh, 'closed'),
      rokuroHead: rokuroCvs,
      rokuroHead_snap: buildExpressionVariant(rokuroCvs, {
        bleedHollow: [[0.415, 0.39, 0.036, 0.028], [0.585, 0.39, 0.036, 0.028]],
        screamMouth: [0.50, 0.57, 0.085, 0.096],
      }),
      fleshNeck: createFleshNeckTex(imgFlesh),
      faceless: facelessCvs,
      facelessAwake: buildExpressionVariant(facelessCvs, {
        bleedHollow: [[0.43, 0.132, 0.020, 0.017], [0.472, 0.114, 0.020, 0.017]],
        screamMouth: [0.47, 0.165, 0.034, 0.045],
      }),
      conductor: conductorCvs,
      conductor_scream: buildExpressionVariant(conductorCvs, {
        bleedHollow: [[0.405, 0.165, 0.020, 0.017], [0.445, 0.135, 0.020, 0.017]],
        screamMouth: [0.448, 0.185, 0.038, 0.044],
        teeth: false,
      }),
      amalgam: amalgamCvs,
      doppelganger: doppelCvs,
      doppelganger_blink: buildExpressionVariant(doppelCvs, {
        bleedHollow: [[0.56, 0.115, 0.018, 0.015], [0.605, 0.148, 0.018, 0.015]],
      }),
      doppelganger_scream: buildExpressionVariant(doppelCvs, {
        bleedHollow: [[0.56, 0.115, 0.022, 0.018], [0.605, 0.148, 0.022, 0.018]],
        screamMouth: [0.556, 0.155, 0.046, 0.034],
      }),
      payphone: payphoneCvs,
      payphone_scream: buildExpressionVariant(payphoneCvs, {
        glowEyes: [[0.515, 0.115, 0.018], [0.585, 0.115, 0.016]],
        eyeCore: '#ffdfaa', eyeMid: 'rgba(255, 32, 18, 0.95)',
        screamMouth: [0.505, 0.185, 0.042, 0.045],
      }),
      mother: motherCvs,
      mother_blink: buildExpressionVariant(motherCvs, {
        bleedHollow: [[0.405, 0.156, 0.018, 0.015], [0.445, 0.125, 0.018, 0.015]],
      }),
      mother_scream: buildExpressionVariant(motherCvs, {
        bleedHollow: [[0.405, 0.156, 0.022, 0.019], [0.445, 0.125, 0.022, 0.019]],
        screamMouth: [0.445, 0.168, 0.044, 0.038],
      }),
      clockman: clockmanCvs,
      clockman_toll: buildExpressionVariant(clockmanCvs, {
        clockGlow: true,
      }),
    };

    const textures = {};
    const clampSet = new Set([
      'door', 'windowFrame', 'poster1', 'poster2', 'poster3', 'poster4', 'memo', 'led', 'brakePanel',
      'hangingHead', 'hangingHead_snap',
      'slitMouth', 'slitMouth_blink', 'slitMouth_scream',
      'spiderWoman', 'spiderWoman_scream',
      'hyakume', 'hyakumeSide', 'hyakumeClosed',
      'rokuroHead', 'rokuroHead_snap',
      'faceless', 'facelessAwake',
      'conductor', 'conductor_scream',
      'amalgam',
      'doppelganger', 'doppelganger_blink', 'doppelganger_scream',
      'payphone', 'payphone_scream',
      'mother', 'mother_blink', 'mother_scream',
      'clockman', 'clockman_toll',
      'outsideFace', 'outsideTorii',
      'outsideStage1', 'outsideStage2', 'outsideStage3', 'outsideStage4', 'outsideStage5', 'creepDecal',
    ]);

    for (const key in canvases) {
      textures[key] = engine.createTextureFromCanvas(canvases[key], !clampSet.has(key));
    }

    return { textures, canvases };
  }

  /* ---------------- 寫實臉部特寫全螢幕跳嚇（依妖魔構圖鎖定臉部焦點） ---------------- */
  const FACE_FOCUS = {
    slitMouth:    { cx: 0.42, cy: 0.15, zoom: 2.35 },
    conductor:    { cx: 0.45, cy: 0.16, zoom: 2.45 },
    facelessAwake:{ cx: 0.45, cy: 0.13, zoom: 2.5 },
    spiderWoman:  { cx: 0.50, cy: 0.62, zoom: 1.85 },
    rokuroHead:   { cx: 0.50, cy: 0.44, zoom: 1.45 },
    hangingHead:  { cx: 0.50, cy: 0.48, zoom: 1.45 },
    hyakume:      { cx: 0.50, cy: 0.46, zoom: 1.55 },
    amalgam:      { cx: 0.50, cy: 0.48, zoom: 1.4 },
    doppelganger: { cx: 0.58, cy: 0.14, zoom: 2.45 },
    payphone:     { cx: 0.50, cy: 0.18, zoom: 2.35 },
    mother:       { cx: 0.43, cy: 0.14, zoom: 2.45 },
    clockman:     { cx: 0.50, cy: 0.16, zoom: 2.35 },
  };

  function renderJumpscare(canvas, canvases, monsterKey, t) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;

    ctx.fillStyle = Math.sin(t * 75) > 0 ? '#140203' : '#000000';
    ctx.fillRect(0, 0, w, h);

    const src = canvases[monsterKey] || canvases.slitMouth;
    const focus = FACE_FOCUS[monsterKey] || { cx: 0.5, cy: 0.35, zoom: 1.7 };
    const baseScale = (Math.max(w, h) / src.width) * focus.zoom * (0.72 + t * 0.68);
    const jx = (Math.random() - 0.5) * 56;
    const jy = (Math.random() - 0.5) * 56;

    ctx.save();
    ctx.translate(w * 0.5 + jx, h * 0.5 + jy);
    ctx.rotate((Math.random() - 0.5) * 0.16);
    ctx.scale(baseScale, baseScale);
    ctx.drawImage(src, -src.width * focus.cx, -src.height * focus.cy);
    ctx.restore();

    // 血紅雜訊撕裂條紋
    for (let i = 0; i < 20; i++) {
      ctx.fillStyle = `rgba(${185 + Math.random() * 70}, 8, 10, ${0.15 + Math.random() * 0.35})`;
      ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 14);
    }
  }

  return { loadAll, renderJumpscare };
})();
