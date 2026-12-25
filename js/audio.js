/* =========================================================
   js/audio.js — 程序化 Web Audio API 日系恐怖音效與列車環境音
   ========================================================= */
window.HorrorAudio = (function () {
  function createAudio() {
    let ctx = null;
    let masterGain = null;
    let enabled = true;
    let started = false;
    let noiseBuf = null;
    let railTimer = 0;
    let railStep = 0;
    let heartTimer = 0;

    function init() {
      if (started) {
        if (ctx && ctx.state === 'suspended') ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = enabled ? 0.8 : 0.0;
      masterGain.connect(ctx.destination);

      // 建立 2 秒白噪音緩衝區
      const len = ctx.sampleRate * 2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // 持續列車低頻轟鳴底噪
      const droneSrc = ctx.createBufferSource();
      droneSrc.buffer = noiseBuf;
      droneSrc.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 115;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.26;
      droneSrc.connect(lp);
      lp.connect(droneGain);
      droneGain.connect(masterGain);
      droneSrc.start();

      // 微弱螢光燈 60Hz 陰冷嗡鳴
      const hum = ctx.createOscillator();
      hum.type = 'sawtooth';
      hum.frequency.value = 59.5;
      const humFilter = ctx.createBiquadFilter();
      humFilter.type = 'bandpass';
      humFilter.frequency.value = 120;
      const humGain = ctx.createGain();
      humGain.gain.value = 0.018;
      hum.connect(humFilter);
      humFilter.connect(humGain);
      humGain.connect(masterGain);
      hum.start();

      started = true;
    }

    function setEnabled(flag) {
      enabled = flag;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(enabled ? 0.8 : 0.0, ctx.currentTime, 0.06);
      }
    }

    function playNoiseBurst(dur, freq, q, gainVal, type = 'bandpass') {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, now);
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(f);
      f.connect(g);
      g.connect(masterGain);
      src.start(now);
      src.stop(now + dur + 0.02);
    }

    function playRailClack(accent) {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.09, accent ? 160 : 125, 1.2, accent ? 0.22 : 0.15, 'lowpass');
      playNoiseBurst(0.05, accent ? 920 : 760, 4.0, accent ? 0.045 : 0.03, 'bandpass');
    }

    function playHeartbeat(intensity) {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const beat = (delay, vol, pitch) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(pitch, now + delay);
        osc.frequency.exponentialRampToValueAtTime(28, now + delay + 0.16);
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(vol, now + delay + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + delay);
        osc.stop(now + delay + 0.24);
      };
      const v = 0.14 + intensity * 0.42;
      beat(0, v, 68);
      beat(0.18, v * 0.72, 56);
    }

    function updateAmbience(dt, danger) {
      if (!ctx || !enabled) return;
      // 鐵軌節奏「ガタン、ゴトン……ガタン、ゴトン……」
      const pattern = [0.22, 0.52, 0.22, 1.05];
      railTimer -= dt;
      if (railTimer <= 0) {
        playRailClack(railStep % 2 === 0);
        railTimer = pattern[railStep % pattern.length];
        railStep++;
      }

      // 危險度觸發心跳聲
      if (danger > 0.18) {
        heartTimer -= dt;
        if (heartTimer <= 0) {
          playHeartbeat(danger);
          heartTimer = Math.max(0.36, 1.05 - danger * 0.68);
        }
      } else {
        heartTimer = 0.2;
      }
    }

    function playFootstep(crouching, sprinting) {
      if (!ctx || !enabled) return;
      const vol = crouching ? 0.045 : sprinting ? 0.22 : 0.12;
      const freq = crouching ? 220 : sprinting ? 380 : 280;
      playNoiseBurst(0.07, freq + Math.random() * 60, 1.8, vol, 'lowpass');
    }

    function playFlashlightClick() {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.035, 2200, 3.0, 0.18, 'bandpass');
    }

    function playDoorSlide() {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.55, 620, 1.6, 0.2, 'bandpass');
      playNoiseBurst(0.14, 180, 1.0, 0.25, 'lowpass');
    }

    function playStationChime() {
      // 走音詭異的日本電車發車旋律（增四度 / 小二度不協和）
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const notes = [523.25, 493.88, 370.0, 349.23];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.28);
        osc.frequency.linearRampToValueAtTime(freq * 0.985, now + idx * 0.28 + 0.55);
        g.gain.setValueAtTime(0.001, now + idx * 0.28);
        g.gain.linearRampToValueAtTime(0.09, now + idx * 0.28 + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.28 + 0.72);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + idx * 0.28);
        osc.stop(now + idx * 0.28 + 0.75);
      });
    }

    function playScissorScrape(vol = 0.5) {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2400, now);
      osc.frequency.exponentialRampToValueAtTime(4100, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(1900, now + 0.34);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 3100;
      bp.Q.value = 8;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14 * vol, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    function playBoneCrack() {
      if (!ctx || !enabled) return;
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          playNoiseBurst(0.04, 1400 + i * 450, 4.5, 0.22, 'bandpass');
        }, i * 65);
      }
    }

    function playWetBlink() {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.18, 420, 2.2, 0.22, 'bandpass');
      // 陰森三味線不協和撥弦
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(207, now + 0.32);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.38);
    }

    function playTicketClick(vol = 0.5) {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.025, 3600, 6.0, 0.26 * vol, 'bandpass');
      setTimeout(() => playNoiseBurst(0.025, 2900, 6.0, 0.18 * vol, 'bandpass'), 110);
    }

    function playWindowBang() {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.24, 190, 1.0, 0.52, 'lowpass');
      playNoiseBurst(0.18, 1600, 2.2, 0.24, 'bandpass');
    }

    function playMonsterShriek() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      [620, 895, 1340].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 1.48, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.65);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.14, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.7);
      });
      playNoiseBurst(0.55, 1900, 1.5, 0.22, 'bandpass');
    }

    function playMonsterRoar() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.95);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      osc.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.05);
      playNoiseBurst(0.85, 420, 1.2, 0.34, 'bandpass');
    }

    function playJumpscare() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      playNoiseBurst(0.9, 1400, 0.7, 0.55, 'bandpass');
      playNoiseBurst(0.65, 120, 0.8, 0.65, 'lowpass');
      [310, 442, 785, 1190].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 1.32, now + 0.22);
        osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.95);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 1.0);
      });
    }

    function playBrakeScreech() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      [1820, 2110].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 1.8);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800;
        bp.Q.value = 6;
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
        osc.connect(bp);
        bp.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.0);
      });
      playNoiseBurst(1.6, 850, 1.0, 0.25, 'bandpass');
    }

    function playRackCreak() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      const base = 240 + Math.random() * 120;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.65, now + 0.16);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 680;
      bp.Q.value = 5;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.08, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    function playWhisper(pan = 0) {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1250 + Math.random() * 600, now);
      bp.frequency.linearRampToValueAtTime(2150, now + 0.45);
      bp.frequency.linearRampToValueAtTime(980, now + 1.15);
      bp.Q.value = 7.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.22);
      g.gain.linearRampToValueAtTime(0.07, now + 0.55);
      g.gain.linearRampToValueAtTime(0.16, now + 0.85);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

      src.connect(bp);
      bp.connect(g);
      if (ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = pan;
        g.connect(panner);
        panner.connect(masterGain);
      } else {
        g.connect(masterGain);
      }
      src.start(now);
      src.stop(now + 1.4);
    }

    function playBlackoutSnap() {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.08, 1800, 1.5, 0.35, 'bandpass');
      playNoiseBurst(0.28, 95, 1.0, 0.45, 'lowpass');
    }

    function playGhostHorn() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      [148, 156, 222].forEach((f) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 0.94, now + 1.8);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 460;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.08, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
        osc.connect(lp);
        lp.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.0);
      });
    }

    function playWardBreak() {
      if (!ctx || !enabled) return;
      // 驚嚇尖叫＋清脆鈴聲護符碎裂驅鬼
      playJumpscare();
      const now = ctx.currentTime;
      [1320, 1760, 2640].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + 0.12 + idx * 0.05);
        g.gain.setValueAtTime(0.18, now + 0.12 + idx * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now + 0.12 + idx * 0.05);
        osc.stop(now + 1.0);
      });
    }

    function playPhoneRing() {
      // 昭和黑電話刺耳雙頻震鈴「ジリリリリ…！」
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      for (let b = 0; b < 2; b++) {
        const start = now + b * 0.42;
        for (let k = 0; k < 6; k++) {
          const t = start + k * 0.048;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(k % 2 === 0 ? 1180 : 1460, t);
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1650;
          bp.Q.value = 4.0;
          g.gain.setValueAtTime(0.09, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.044);
          osc.connect(bp);
          bp.connect(g);
          g.connect(masterGain);
          osc.start(t);
          osc.stop(t + 0.046);
        }
      }
    }

    function playLullabyNote(stepIdx) {
      // 詭異走音日本五聲搖籃曲八音盒（ねんねんころりよ陰森變調）
      if (!ctx || !enabled) return;
      const scale = [523.25, 493.88, 392.0, 349.23, 392.0, 329.63, 293.66, 329.63];
      const freq = scale[stepIdx % scale.length] * (0.985 + Math.random() * 0.02);
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 0.72);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.8);
    }

    function playBabyCry() {
      // 扭曲詭異的布包低泣聲
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(580, now);
      osc.frequency.linearRampToValueAtTime(790, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.65);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 4.5;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.72);
    }

    function playClockTick(vol = 0.5) {
      if (!ctx || !enabled) return;
      playNoiseBurst(0.022, 2400, 7.0, 0.28 * vol, 'bandpass');
    }

    function playClockToll() {
      // 零時四十四分・深沉古鐘共鳴「ゴーーーン……」
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      [110, 164.8, 233.08, 329.6].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.97, now + 2.3);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.09, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 2.5);
      });
    }

    function playMirrorCrack() {
      if (!ctx || !enabled) return;
      for (let i = 0; i < 4; i++) {
        setTimeout(() => {
          playNoiseBurst(0.045, 3200 + i * 700, 3.2, 0.24, 'bandpass');
        }, i * 45);
      }
    }

    const paBuffers = new Map();
    let currentPaSource = null;

    function stopSpeech() {
      if (currentPaSource) {
        try { currentPaSource.stop(); } catch (_) {}
        currentPaSource = null;
      }
    }

    function unlockSpeech() {
      init();
      // 背景預載前兩段列車廣播音檔，點擊瞬間零延遲開播！
      preloadPA(0);
      preloadPA(1);
    }

    async function preloadPA(index) {
      if (!ctx || paBuffers.has(index)) return paBuffers.get(index) || null;
      try {
        const res = await fetch(`assets/pa_${index}.wav?v=20261225`);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        paBuffers.set(index, decoded);
        return decoded;
      } catch (_) {
        return null;
      }
    }

    /* ---------------- 詭異卻禮貌服務乘客的列車女聲廣播系統（真實女聲 WAV＋老舊車廂喇叭濾波回音） ---------------- */
    function playPAChime() {
      if (!ctx || !enabled) return;
      const now = ctx.currentTime;
      const notes = [659.25, 523.25, 587.33, 392.0];
      notes.forEach((f, i) => {
        const t = now + i * 0.18;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.linearRampToValueAtTime(f * 0.99, t + 0.36);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1150;
        bp.Q.value = 1.6;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.19, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.44);
        osc.connect(bp);
        bp.connect(g);
        g.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.48);
      });
      setTimeout(() => {
        playNoiseBurst(0.14, 1650, 2.2, 0.13, 'bandpass');
      }, 700);
    }

    async function playTrainAnnouncement(index = 0) {
      if (!enabled) return;
      init();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        try { await ctx.resume(); } catch (_) {}
      }

      stopSpeech();
      playPAChime();

      const buf = await preloadPA(index);
      if (!buf || !enabled) return;

      // 在前奏鐘聲尾聲 (0.76s) 精準接入老舊電車擴音喇叭女聲！
      setTimeout(() => {
        if (!enabled || !ctx) return;
        stopSpeech();

        // 老舊車廂擴音器微弱底噪
        playNoiseBurst(buf.duration + 0.4, 1300, 2.0, 0.024, 'bandpass');

        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = 0.96; // 微微放慢更添禮貌卻毛骨悚然的車內廣播感

        // 真實電車喇叭頻段濾波鏈：高通 360Hz -> 低通 3200Hz -> 中頻共振 1350Hz
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 360;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3200;

        const peak = ctx.createBiquadFilter();
        peak.type = 'peaking';
        peak.frequency.value = 1350;
        peak.Q.value = 1.8;
        peak.gain.value = 6.0;

        // 車廂空曠微回音（135ms 延遲回饋）
        const delay = ctx.createDelay(0.5);
        delay.delayTime.value = 0.135;
        const fb = ctx.createGain();
        fb.gain.value = 0.24;
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.34;

        const dryGain = ctx.createGain();
        dryGain.gain.value = 1.35;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(peak);

        peak.connect(dryGain);
        dryGain.connect(masterGain);

        peak.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wetGain);
        wetGain.connect(masterGain);

        currentPaSource = src;
        src.onended = () => {
          if (currentPaSource === src) currentPaSource = null;
        };
        src.start();

        // 順手預載下一則廣播
        preloadPA((index + 1) % 8);
      }, 760);
    }

    return {
      init,
      setEnabled,
      updateAmbience,
      playFootstep,
      playRackCreak,
      playWhisper,
      playBlackoutSnap,
      playGhostHorn,
      playWardBreak,
      playPhoneRing,
      playLullabyNote,
      playBabyCry,
      playClockTick,
      playClockToll,
      playMirrorCrack,
      playPAChime,
      playTrainAnnouncement,
      unlockSpeech,
      stopSpeech,
      playFlashlightClick,
      playDoorSlide,
      playStationChime,
      playScissorScrape,
      playBoneCrack,
      playWetBlink,
      playTicketClick,
      playWindowBang,
      playMonsterShriek,
      playMonsterRoar,
      playJumpscare,
      playBrakeScreech,
    };
  }

  return { createAudio };
})();
