/* =========================================================
   js/monsters.js — 七種獵奇日系妖魔鬼怪 AI、動畫與 3D 渲染
   ========================================================= */
window.MonsterSystem = (function () {
  function createMonsters(world) {
    const list = [];

    // -------- 12號車 (idx 0)：始發・如月終電（吊革の首 × 3） --------
    const c12 = world.cars[0];
    list.push({ type: 'hangingHead', carIdx: 0, x: -0.78, y: 1.56, z: c12.zStart - 9.2, phase: 0.4, texKey: 'hangingHead' });
    list.push({ type: 'hangingHead', carIdx: 0, x: 0.78,  y: 1.56, z: c12.zStart - 16.5, phase: 2.1, texKey: 'hangingHead' });
    list.push({ type: 'hangingHead', carIdx: 0, x: -0.78, y: 1.56, z: c12.zStart - 23.0, phase: 4.0, texKey: 'hangingHead' });

    // -------- 11號車 (idx 1)：鏡面之廊・微笑的自己（鏡面替身 × 2） --------
    const c11 = world.cars[1];
    list.push({
      type: 'doppelganger', carIdx: 1, x: 0.0, y: 1.12, z: c11.zStart - 11.5,
      scaleY: 2.28, aggro: 0, stunTimer: 0, warned: false, texKey: 'doppelganger',
    });
    list.push({
      type: 'doppelganger', carIdx: 1, x: 0.0, y: 1.12, z: c11.zStart - 22.0,
      scaleY: 2.28, aggro: 0, stunTimer: 0, warned: false, texKey: 'doppelganger',
    });

    // -------- 10號車 (idx 2)：裂口女・口裂け乗客（高攻擊性巡邏＋巨剪追殺） --------
    const c10 = world.cars[2];
    list.push({
      type: 'slitMouth', carIdx: 2, x: 0, y: 1.15, z: c10.zStart - 16.5,
      zMin: c10.zEnd + 2.8, zMax: c10.zStart - 3.8,
      dir: 1, speed: 2.15, aggro: 0, chasing: false, stunTimer: 0, soundTimer: 0, texKey: 'slitMouth',
    });

    // -------- 9號車 (idx 3)：電話異響・もしもし（受話器怨霊 ＋ 吊革の首） --------
    const c9 = world.cars[3];
    list.push({
      type: 'payphone', carIdx: 3, x: 0, y: 1.16, z: c9.zStart - 2.0,
      phaseState: 'idle', timer: 3.8, peekGauge: 0, stunTimer: 0, visible: false, texKey: 'payphone',
    });
    list.push({ type: 'hangingHead', carIdx: 3, x: -0.78, y: 1.56, z: c9.zStart - 12.0, phase: 1.2, texKey: 'hangingHead' });
    list.push({ type: 'hangingHead', carIdx: 3, x: 0.78,  y: 1.56, z: c9.zStart - 21.0, phase: 3.6, texKey: 'hangingHead' });

    // -------- 8號車 (idx 4)：逆さ蜘蛛女・天井の這いずり --------
    const c8 = world.cars[4];
    list.push({
      type: 'spiderWoman', carIdx: 4, x: 0, y: 2.38, z: c8.zStart - 11.0,
      cycleTimer: 0, state: 'safe', strikeGauge: 0, soundTimer: 0, texKey: 'spiderWoman',
    });

    // -------- 7號車 (idx 5)：喪母之搖籃・ねんねんころり（縫合喪母 × 2） --------
    const c7 = world.cars[5];
    list.push({
      type: 'mother', carIdx: 5, x: -0.78, y: 1.14, z: c7.zStart - 10.5, baseZ: c7.zStart - 10.5,
      noteTimer: 0.7, noteStep: 0, cryTimer: 3.0, wakeGauge: 0, stunTimer: 0, texKey: 'mother',
    });
    list.push({
      type: 'mother', carIdx: 5, x: 0.78, y: 1.14, z: c7.zStart - 20.8, baseZ: c7.zStart - 20.8,
      noteTimer: 1.1, noteStep: 4, cryTimer: 4.5, wakeGauge: 0, stunTimer: 0, texKey: 'mother',
    });

    // -------- 6號車 (idx 6)：百目坊主・凝視の塊（三座交錯肉眼柱） --------
    const c6 = world.cars[6];
    list.push({ type: 'hyakume', carIdx: 6, x: -0.58, y: 1.25, z: c6.zStart - 8.2,  blinkTimer: 0.5, closed: false, stareGauge: 0, texKey: 'hyakume' });
    list.push({ type: 'hyakume', carIdx: 6, x: 0.58,  y: 1.25, z: c6.zStart - 15.8, blinkTimer: 3.3, closed: true,  stareGauge: 0, texKey: 'hyakume' });
    list.push({ type: 'hyakume', carIdx: 6, x: -0.58, y: 1.25, z: c6.zStart - 22.8, blinkTimer: 1.8, closed: false, stareGauge: 0, texKey: 'hyakume' });

    // -------- 5號車 (idx 7)：零時四十四分・時間喰い（古鐘 × 2 ＋ 鏡面替身） --------
    const c5 = world.cars[7];
    list.push({
      type: 'clockman', carIdx: 7, x: -0.55, y: 1.20, z: c5.zStart - 10.5,
      tickTimer: 0.5, tollCycle: 2.5, tolling: false, snapTimer: 0, stunTimer: 0, texKey: 'clockman',
    });
    list.push({
      type: 'clockman', carIdx: 7, x: 0.55, y: 1.20, z: c5.zStart - 20.5,
      tickTimer: 0.9, tollCycle: 2.5, tolling: false, snapTimer: 0, stunTimer: 0, texKey: 'clockman',
    });
    list.push({
      type: 'doppelganger', carIdx: 7, x: 0.0, y: 1.12, z: c5.zStart - 24.5,
      scaleY: 2.28, aggro: 0, stunTimer: 0, warned: false, texKey: 'doppelganger',
    });

    // -------- 4號車 (idx 8)：轆轤首の客室（長頸女屍 × 4 ＋ 受話器怨霊） --------
    const c4 = world.cars[8];
    list.push({
      type: 'payphone', carIdx: 8, x: 0, y: 1.16, z: c4.zStart - 2.0,
      phaseState: 'idle', timer: 5.5, peekGauge: 0, stunTimer: 0, visible: false, texKey: 'payphone',
    });
    list.push({
      type: 'rokuro', carIdx: 8, side: -1, anchorX: -1.45, z: c4.zStart - 6.4,
      sweepY: 1.50, lowSweep: false, phase: 0.0, speed: 1.52,
      headX: -0.8, headY: 1.50, headZ: c4.zStart - 6.4, texKey: 'rokuroHead',
    });
    list.push({
      type: 'rokuro', carIdx: 8, side: 1, anchorX: 1.45, z: c4.zStart - 12.2,
      sweepY: 0.96, lowSweep: true, phase: 1.8, speed: 1.62,
      headX: 0.8, headY: 0.96, headZ: c4.zStart - 12.2, texKey: 'rokuroHead',
    });
    list.push({
      type: 'rokuro', carIdx: 8, side: -1, anchorX: -1.45, z: c4.zStart - 18.2,
      sweepY: 1.48, lowSweep: false, phase: 3.1, speed: 1.68,
      headX: -0.8, headY: 1.48, headZ: c4.zStart - 18.2, texKey: 'rokuroHead',
    });
    list.push({
      type: 'rokuro', carIdx: 8, side: 1, anchorX: 1.45, z: c4.zStart - 23.6,
      sweepY: 0.98, lowSweep: true, phase: 4.5, speed: 1.58,
      headX: 0.8, headY: 0.98, headZ: c4.zStart - 23.6, texKey: 'rokuroHead',
    });

    // -------- 3號車 (idx 9)：無貌の満員電車（10 名）＋ 腐敗車掌 ＋ 縫合喪母 --------
    const c3 = world.cars[9];
    const crowdCoords = [
      [-0.55, c3.zStart - 4.4],
      [0.58,  c3.zStart - 6.8],
      [-0.52, c3.zStart - 9.2],
      [0.48,  c3.zStart - 11.6],
      [-0.58, c3.zStart - 14.0],
      [0.56,  c3.zStart - 16.4],
      [-0.46, c3.zStart - 18.8],
      [0.54,  c3.zStart - 21.2],
      [-0.56, c3.zStart - 23.4],
      [0.45,  c3.zStart - 25.4],
    ];
    for (let k = 0; k < crowdCoords.length; k++) {
      list.push({
        type: 'faceless', carIdx: 9, x: crowdCoords[k][0], y: 1.05, z: crowdCoords[k][1],
        phase: k * 0.9, awake: 0, texKey: 'faceless',
      });
    }
    list.push({
      type: 'conductor', carIdx: 9, x: 0.0, y: 1.18, z: c3.zStart - 21.0,
      zMin: c3.zEnd + 3.0, zMax: c3.zStart - 3.6,
      dir: 1, speed: 1.75, alert: 0, chasing: false, stunTimer: 0, clickTimer: 0, texKey: 'conductor',
    });
    list.push({
      type: 'mother', carIdx: 9, x: 0.78, y: 1.14, z: c3.zStart - 15.2, baseZ: c3.zStart - 15.2,
      noteTimer: 0.6, noteStep: 2, cryTimer: 3.4, wakeGauge: 0, stunTimer: 0, texKey: 'mother',
    });

    // -------- 2號車 (idx 10)：餓鬼の肉塊長廊追擊 ＋ 顔面古鐘 --------
    const c2 = world.cars[10];
    list.push({
      type: 'clockman', carIdx: 10, x: -0.68, y: 1.20, z: c2.zStart - 14.5,
      tickTimer: 0.4, tollCycle: 3.0, tolling: false, snapTimer: 0, stunTimer: 0, texKey: 'clockman',
    });
    list.push({
      type: 'amalgam', carIdx: 10, x: 0, y: 1.32, z: c2.zStart + 1.4,
      active: false, bangingCab: false, cabTimer: 0, speed: 3.45, roarTimer: 0, texKey: 'amalgam',
    });

    return list;
  }

  function resetCarMonsters(monsters, world, carIdx) {
    const fresh = createMonsters(world);
    for (let i = 0; i < monsters.length; i++) {
      if (monsters[i].carIdx === carIdx) {
        Object.assign(monsters[i], fresh[i]);
      }
    }
    if (world.cars[carIdx]) {
      world.cars[carIdx].redAlert = 0;
    }
  }

  /* ---------------- 更新所有妖魔 AI 與威脅計算 ---------------- */
  function update(monsters, world, player, dt, time, audio, callbacks) {
    let maxDanger = 0; // 0..1 影響心跳、血色螢幕、音效
    let sanityDrain = 0;
    let statusTag = null; // 覆寫右上角狀態提示

    const pCar = player.carIdx;
    const isHidden = TrainWorld.isPlayerInHidingSpot(
      world, pCar, player.x, player.z, player.crouching, player.flashOn
    );
    const invuln = player.invulnTimer > 0;

    const cabIdx = world.cars.length - 1;
    for (const m of monsters) {
      // 只更新玩家所在車廂（以及 2號車追逐怪物進入 1號車門前撞門）
      const activeForCar = (m.carIdx === pCar) || (m.type === 'amalgam' && pCar === cabIdx && m.active);
      if (!activeForCar) continue;

      if (m.stunTimer > 0) {
        m.stunTimer -= dt;
        continue;
      }

      const dx = player.x - m.x;
      const dz = player.z - m.z;
      const dist = Math.hypot(dx, dz);

      /* ---------- 1. 吊革の首 (12號車 & 9號車：大幅擴大撲咬攻擊範圍！) ---------- */
      if (m.type === 'hangingHead') {
        // 靠近時腐敗人頭會猛然朝走道中央盪出撲咬！
        const targetLunge = dist < 4.5 ? (m.x < 0 ? 0.56 : -0.56) : 0;
        m.lungeX = M3.lerp(m.lungeX || 0, targetLunge, dt * 4.5);
        const curX = m.x + m.lungeX;
        const biteDist = Math.hypot(player.x - curX, player.z - m.z);

        if (biteDist < 4.2) {
          maxDanger = Math.max(maxDanger, (1 - biteDist / 4.2) * 0.82);
        }
        if (biteDist < 2.3 && !player.crouching && !player.onRack) {
          statusTag = { cls: 'state-danger', text: '人頭撲咬過來了！快按空白鍵蹲下或靠另一側！' };
        }
        if (!invuln && !player.onRack && biteDist < 1.18 && !player.crouching) {
          callbacks.onHit(
            m,
            'hangingHead',
            '垂吊在吊環上的腐敗人頭猛然盪出，張嘴咬住了你的頭！',
            '生還提示：吊革の首會主動盪向走道中央撲咬！經過時請按【空白鍵】蹲下從下方鑽過，或緊貼對面牆壁繞過！'
          );
          return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
        }
      }

      /* ---------- 2. 裂口女 (7號車) ---------- */
      else if (m.type === 'slitMouth') {
        m.soundTimer -= dt;
        const movingTowardPlayer = (m.dir > 0 && player.z > m.z) || (m.dir < 0 && player.z < m.z);

        // 爬在置物欄杆上且關燈 → 安全潛伏；若在欄杆上開手電筒照她，她仍會發現並揮舞巨剪劈上來！
        const safeOnRack = player.onRack && !player.flashOn;
        const lightExposed = player.flashOn && dist < 11.5;
        const bodyExposed = !player.onRack && !isHidden && (dist < 4.8 || (movingTowardPlayer && dist < 9.2 && !player.crouching));
        const detected = !invuln && (lightExposed || bodyExposed);

        if (m.chasing) {
          if (safeOnRack || invuln) {
            m.chasing = false;
            m.aggro = 0;
          } else {
            const step = 4.45 * dt; // 更有壓迫感的巨剪狂奔追殺！
            const len = Math.max(0.001, dist);
            m.x += (dx / len) * step * 0.72;
            m.z += (dz / len) * step;
            maxDanger = 1.0;
            statusTag = { cls: 'state-danger', text: '裂口女揮舞巨剪撲上來了！快跑或關燈上欄杆！' };
            if (dist < 0.96) {
              callbacks.onHit(
                m,
                'slitMouth',
                player.flashOn ? '裂口女循著手電筒光線揮動巨剪劈向你' : '裂口女的巨口與腹口同時咬向了你',
                '生還提示：10 號車務必按【右鍵 / 電筒鈕】關掉手電筒，再爬上置物欄杆或蹲靠暗處！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          }
        } else {
          m.z += m.dir * m.speed * dt;
          m.x = Math.sin(time * 2.5) * 0.16;
          if (m.z >= m.zMax) m.dir = -1;
          if (m.z <= m.zMin) m.dir = 1;

          if (m.soundTimer <= 0 && dist < 15.0) {
            audio.playScissorScrape(Math.max(0.25, 1 - dist / 15));
            m.soundTimer = 1.7 + Math.random() * 0.9;
          }

          if (safeOnRack && dist < 5.0) {
            maxDanger = Math.max(maxDanger, (1 - dist / 5.0) * 0.85);
            statusTag = { cls: 'state-rack', text: '欄杆潛伏中！裂口女正舉著巨剪在你腳下張望…' };
          } else if (detected) {
            m.aggro += dt * (lightExposed ? 1.25 : 0.92);
            maxDanger = Math.max(maxDanger, 0.65 + m.aggro * 0.35);
            statusTag = { cls: 'state-caution', text: '裂口女盯上你了！快關電筒躲避！' };
            if (m.aggro > 0.25 && m.aggro < 0.42) {
              callbacks.onSubtitle('「……ワタシ、キレイ……？」', '裂口女轉頭鎖定你了！立刻關手電筒並躲進暗處或爬上欄杆！', 2.2);
            }
            if (m.aggro >= 1.05) {
              m.chasing = true;
              audio.playMonsterShriek();
              callbacks.onSubtitle('「キレイッテ言エェェェ！！」', '裂口女張開巨口與腹口狂奔追來！！', 2.0);
            }
          } else {
            m.aggro = Math.max(0, m.aggro - dt * 0.85);
            if (dist < 9.0) {
              maxDanger = Math.max(maxDanger, (1 - dist / 9.0) * 0.72);
            }
          }
        }
      }

      /* ---------- 3. 逆さ蜘蛛女 ---------- */
      else if (m.type === 'spiderWoman') {
        const car = world.cars[m.carIdx];
        const targetZ = Math.max(car.zEnd + 2.5, Math.min(car.zStart - 3.5, player.z - 3.4));
        m.z = M3.lerp(m.z, targetZ, dt * 1.8);
        m.x = Math.sin(time * 3.4) * 0.45;

        // 驚悚彩蛋：如果在 6 號車爬上置物欄杆，會與天花板蜘蛛女四目交接嚇跌回地面！
        if (player.onRack && !invuln) {
          audio.playMonsterShriek();
          callbacks.onForceDropRack('「上ニ来タノ……？」', '天花板的蜘蛛女猛然撲臉！你驚慌失措跌回地板！');
          maxDanger = 1.0;
        }

        m.cycleTimer += dt;
        // 更具緊迫感：0~3.9s 綠燈安全 | 3.9~5.3s 骨裂預警 | 5.3~8.3s 紅燈急迫掃描
        if (m.cycleTimer < 3.9) {
          m.state = 'safe';
          car.redAlert = M3.lerp(car.redAlert, 0, dt * 4);
          m.y = M3.lerp(m.y, 2.42, dt * 3);
          m.strikeGauge = Math.max(0, m.strikeGauge - dt * 1.3);
        } else if (m.cycleTimer < 5.3) {
          if (m.state !== 'warn') {
            m.state = 'warn';
            audio.playBoneCrack();
            callbacks.onSubtitle('「……ギチッ、ギチギチ……上ヲ見ルナ……」', '車廂轉紅光了！立刻停步並低頭看地板！', 2.2);
          }
          car.redAlert = M3.lerp(car.redAlert, 0.82, dt * 5);
          m.y = M3.lerp(m.y, 1.94, dt * 3.5);
          statusTag = { cls: 'state-caution', text: '紅燈警告！立刻停步低頭！' };
          maxDanger = Math.max(maxDanger, 0.72);
        } else if (m.cycleTimer < 8.3) {
          m.state = 'scan';
          car.redAlert = 1.0;
          m.y = M3.lerp(m.y, 1.48, dt * 5.5);
          m.soundTimer -= dt;
          if (m.soundTimer <= 0) {
            audio.playBoneCrack();
            m.soundTimer = 0.85;
          }

          const moving = player.moveSpeed > 0.45;
          const lookingUp = player.pitch > 0.18;

          if (!invuln && (moving || lookingUp)) {
            m.strikeGauge += dt * (lookingUp ? 1.35 : 1.15);
            statusTag = {
              cls: 'state-danger',
              text: lookingUp ? '別抬頭看她！快低頭！' : '紅光中不可移動！立刻站定！',
            };
            maxDanger = Math.max(maxDanger, 0.88 + m.strikeGauge * 0.12);
          } else {
            m.strikeGauge = Math.max(0, m.strikeGauge - dt * 0.75);
            statusTag = { cls: 'state-hidden', text: '紅光屏息中（靜止低頭）' };
            maxDanger = Math.max(maxDanger, 0.68);
          }

          if (m.strikeGauge >= 1.0) {
            m.strikeGauge = 0;
            callbacks.onHit(
              m,
              'spiderWoman',
              lookingUp ? '你抬頭與倒吊在天花板的蜘蛛女對上了眼' : '你在血紅燈光下移動，驚動了天花板的蜘蛛女',
              '生還提示：6 號車燈光轉紅時鬆開移動鍵站定並低頭看地板，等綠燈恢復再往前走！'
            );
            return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
          }
        } else {
          m.cycleTimer = 0;
        }
      }

      /* ---------- 4. 百目坊主 (5號車) ---------- */
      else if (m.type === 'hyakume') {
        m.blinkTimer += dt;
        const cycle = m.blinkTimer % 5.6;
        const wasClosed = m.closed;
        m.closed = cycle >= 3.2; // 3.2s 開眼凝視，2.4s 閉眼
        if (wasClosed !== m.closed && dist < 11.5) {
          audio.playWetBlink();
        }

        if (!m.closed && dist < 10.5) {
          const toX = m.x - player.x;
          const toY = (m.y + 0.1) - player.eyeY;
          const toZ = m.z - player.z;
          const tLen = Math.hypot(toX, toY, toZ) || 1;
          const dot = (toX * player.fx + toY * player.fy + toZ * player.fz) / tLen;

          if (!invuln && dot > 0.79 && dist < 9.2) {
            m.stareGauge += dt * 0.85;
            sanityDrain += 18 * dt;
            maxDanger = Math.max(maxDanger, 0.72 + m.stareGauge * 0.28);
            statusTag = { cls: 'state-danger', text: '快把視角轉開！百目正在鎖定你！' };
            if (m.stareGauge > 1.15) {
              m.stareGauge = 0;
              callbacks.onHit(
                m,
                'hyakume',
                '你與百目坊主的無數血眼對視太久，理智徹底崩碎',
                '生還提示：5 號車請把視角看向地板或空側牆壁，趁牠閉眼時貼牆（或爬上空側置物欄杆）繞過！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          } else {
            m.stareGauge = Math.max(0, m.stareGauge - dt * 1.1);
            if (dist < 4.5) maxDanger = Math.max(maxDanger, (1 - dist / 4.5) * 0.62);
          }

          if (!invuln && !player.onRack && dist < 0.64) {
            callbacks.onHit(
              m,
              'hyakume',
              '你在百目坊主張眼時撞了上去',
              '生還提示：貼著走道空出的那一側或爬上空側置物欄杆繞過牠！'
            );
            return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
          }
        } else {
          m.stareGauge = Math.max(0, m.stareGauge - dt * 1.4);
        }
      }

      /* ---------- 5. 轆轤首 (4號車) ---------- */
      else if (m.type === 'rokuro') {
        const osc = (Math.sin(time * m.speed + m.phase) + 1) * 0.5;
        const reach = m.lowSweep ? (osc * 2.35) : (0.5 + osc * 1.95);
        m.headX = m.anchorX - m.side * reach;
        m.headY = m.sweepY + Math.sin(time * 4.5 + m.phase) * 0.08;
        m.headZ = m.z + Math.cos(time * 2.2 + m.phase) * 0.22;

        const hDist = Math.hypot(player.x - m.headX, player.z - m.headZ);
        if (hDist < 2.8) {
          maxDanger = Math.max(maxDanger, (1 - hDist / 2.8) * 0.72);
        }

        // 爬在置物欄杆上 (y=2.24) 可安全從長頸正上方俯視爬過！地面則蹲下躲高掃！
        const hitHeight = player.onRack ? false : (m.lowSweep ? true : !player.crouching);
        if (!invuln && hDist < 0.54 && hitHeight) {
          callbacks.onHit(
            m,
            'rokuroHead',
            m.lowSweep ? '低空橫掃的轆轤首一口咬住了你' : '你站立通過時被橫掃走道的長頸撞個正著',
            '生還提示：4 號車可按【空白鍵】蹲下鑽過，或直接按【Q】爬上置物欄杆從頭頂爬過！'
          );
          return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
        }
      }

      /* ---------- 6. 無貌の通勤群 (3號車) ---------- */
      else if (m.type === 'faceless') {
        if (player.onRack) {
          if (dist < 2.2) maxDanger = Math.max(maxDanger, 0.45);
          m.awake = Math.max(0, m.awake - dt);
          continue;
        }
        const loudNear = dist < 2.2 && player.noise > 0.72; // 只有貼近衝刺才會驚醒
        const bumped = dist < 0.46;
        if (!invuln && (loudNear || bumped)) {
          m.awake = Math.min(1, m.awake + dt * (bumped ? 2.2 : 1.05));
          maxDanger = Math.max(maxDanger, 0.55 + m.awake * 0.45);
          statusTag = { cls: 'state-danger', text: '無面乘客的臉皮裂開了！快遠離！' };
          if (m.awake >= 1.0) {
            m.awake = 0;
            callbacks.onHit(
              m,
              'facelessAwake',
              bumped ? '你撞到了車廂內靜止的無面乘客' : '你的奔跑聲驚醒了無面通勤者',
              '生還提示：3 號車可按【空白鍵】蹲走穿梭縫隙，或按【Q】爬上置物欄杆從人海頭頂爬過去！'
            );
            return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
          }
        } else {
          m.awake = Math.max(0, m.awake - dt * 1.1);
        }
      }

      /* ---------- 7. 腐敗車掌 (3號車) ---------- */
      else if (m.type === 'conductor') {
        m.clickTimer -= dt;
        if (m.clickTimer <= 0 && dist < 13.5) {
          audio.playTicketClick(Math.max(0.2, 1 - dist / 14));
          m.clickTimer = 1.1;
        }

        const safeOnRack = player.onRack && !player.flashOn;
        const hearPlayer = !safeOnRack && player.noise > 0.58 && dist < 8.5;
        const seePlayer = !safeOnRack && !isHidden && dist < 4.8 && (player.flashOn || !player.crouching);

        if (m.chasing) {
          if (safeOnRack || invuln) {
            m.chasing = false;
            m.alert = 0;
          } else {
            const step = 4.1 * dt;
            const len = Math.max(0.001, dist);
            m.x += (dx / len) * step * 0.7;
            m.z += (dz / len) * step;
            maxDanger = 1.0;
            statusTag = { cls: 'state-danger', text: '腐敗車掌狂追查票中！快跑或關燈上欄杆！' };
            if (dist < 0.92) {
              callbacks.onHit(
                m,
                'conductor',
                '腐敗車掌的生鏽剪票器刺穿了你的喉嚨',
                '生還提示：3 號車可直接按【Q】爬上置物欄杆從車掌頭頂爬過，或關燈蹲進側邊凹槽！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          }
        } else {
          m.z += m.dir * m.speed * dt;
          if (m.z >= m.zMax) m.dir = -1;
          if (m.z <= m.zMin) m.dir = 1;

          if (safeOnRack && dist < 4.5) {
            maxDanger = Math.max(maxDanger, (1 - dist / 4.5) * 0.75);
            statusTag = { cls: 'state-rack', text: '欄杆潛伏中！腐敗車掌正從下方走過…' };
          } else if (!invuln && (hearPlayer || seePlayer)) {
            m.alert += dt * 1.1;
            maxDanger = Math.max(maxDanger, 0.65 + m.alert * 0.35);
            statusTag = { cls: 'state-caution', text: '車掌聽見動靜了！快蹲下關燈！' };
            if (m.alert >= 1.0) {
              m.chasing = true;
              audio.playMonsterShriek();
              callbacks.onSubtitle('「無賃乗車ハ……許サナイ……」', '被腐敗車掌盯上了！', 2.0);
            }
          } else {
            m.alert = Math.max(0, m.alert - dt * 1.1);
            if (dist < 7.0) maxDanger = Math.max(maxDanger, (1 - dist / 7.0) * 0.62);
          }
        }
      }

      /* ---------- 8. 餓鬼の肉塊 (2號車追擊 → 1號車撞門) ---------- */
      else if (m.type === 'amalgam') {
        const c2 = world.cars[m.carIdx];
        const c1 = world.cars[cabIdx];
        if (!m.active && pCar === m.carIdx && player.z < c2.zStart - 1.5) {
          m.active = true;
          m.z = c2.zStart + 1.8;
          audio.playMonsterRoar();
          callbacks.onSubtitle('「グォォォォ……逃ガサナイ……！！」', '後方車門被撞碎了！按住 [Shift] 全力衝向 1 號車駕駛室（也能按 Q 爬欄杆越過障礙）！', 4.0);
        }

        if (m.active) {
          m.roarTimer -= dt;
          if (m.roarTimer <= 0) {
            audio.playMonsterRoar();
            m.roarTimer = 2.4;
          }

          if (pCar === cabIdx) {
            m.z = M3.lerp(m.z, c1.zStart + 0.95, dt * 3.5);
            m.x = Math.sin(time * 28) * 0.14;
            m.cabTimer += dt;
            maxDanger = 0.78 + Math.min(0.22, m.cabTimer / 25);
            statusTag = { cls: 'state-danger', text: '怪物正在撞門！快按左鍵/E 拉緊急煞車！' };
            if (m.cabTimer > 32.0) {
              callbacks.onHit(
                m,
                'amalgam',
                '駕駛室隔門被餓鬼肉塊徹底撞毀了',
                '生還提示：衝進 1 號車駕駛室後，立刻跑向最前方控制台右側按一下【左鍵 / E】拉下緊急煞車！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          } else {
            m.z -= m.speed * dt;
            m.x = M3.lerp(m.x, player.x * 0.45, dt * 2.5);
            maxDanger = 0.88;
            statusTag = { cls: 'state-danger', text: '餓鬼肉塊緊追在後！快衝進 1 號車！' };

            if (!invuln && Math.abs(player.z - m.z) < 1.15) {
              callbacks.onHit(
                m,
                'amalgam',
                '你被身後湧來的骸骨肉塊吞沒了',
                '生還提示：進入 2 號車按住 [Shift] 全力衝刺，到門前按一下【左鍵 / E】衝進 1 號車！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          }
        }
      }

      /* ---------- 9. 鏡面替身「微笑的自己」 (8號車 & 5號車) ---------- */
      else if (m.type === 'doppelganger') {
        // 詭異鏡像同步：完全相反左右位置、同步蹲下、甚至同步爬上對側置物欄杆！
        if (player.onRack) {
          m.x = M3.lerp(m.x, -player.rackSide * 1.40, dt * 7);
          m.y = M3.lerp(m.y, 2.02, dt * 7);
          m.scaleY = M3.lerp(m.scaleY, 1.38, dt * 7);
        } else if (player.crouching) {
          m.x = M3.lerp(m.x, -player.x, dt * 6);
          m.y = M3.lerp(m.y, 0.78, dt * 7);
          m.scaleY = M3.lerp(m.scaleY, 1.62, dt * 7);
        } else {
          m.x = M3.lerp(m.x, -player.x, dt * 6);
          m.y = M3.lerp(m.y, 1.12, dt * 7);
          m.scaleY = M3.lerp(m.scaleY, 2.28, dt * 7);
        }

        // 鏡面替身現在更具攻擊性：距離拉近時會主動緩緩朝你逼近！
        if (dist < 8.5 && m.z < player.z - 1.2) {
          m.z += 0.82 * dt;
        }
        if (dist < 7.8 && !m.warned) {
          m.warned = true;
          audio.playMirrorCrack();
          callbacks.onSubtitle('「……ソッチハ、僕ノ席ダヨ……見テ、同ジダネ……」', '鏡面替身正邊模仿你邊朝你逼近！關掉手電筒並貼側邊（或上欄杆）錯身！', 3.2);
        }

        if (dist < 6.0) {
          maxDanger = Math.max(maxDanger, (1 - dist / 6.0) * 0.78);
        }

        const centerBlinded = !player.onRack && player.flashOn && Math.abs(player.x) < 0.68 && dist < 4.4;
        const bodyTouch = !player.onRack && dist < 0.78;
        if (!invuln && (centerBlinded || bodyTouch)) {
          m.aggro += dt * (bodyTouch ? 2.6 : 1.15);
          statusTag = { cls: 'state-danger', text: '替身正裂嘴逼近！快關燈貼牆錯身！' };
          if (m.aggro >= 0.95) {
            m.aggro = 0;
            audio.playMirrorCrack();
            callbacks.onHit(
              m,
              'doppelganger',
              '鏡面替身裂開嘴角取代了你的位置',
              '生還提示：鏡面替身會左右相反模仿你！請按【右鍵】關手電筒並貼靠左右側邊（或爬置物欄杆）錯身通過！'
            );
            return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
          }
        } else {
          m.aggro = Math.max(0, m.aggro - dt * 1.1);
        }
      }

      /* ---------- 10. 受話器怨霊「もしもし（喂喂）」 (7號車 & 4號車) ---------- */
      else if (m.type === 'payphone') {
        const car = world.cars[m.carIdx];
        m.timer -= dt;

        if (m.phaseState === 'idle') {
          m.visible = false;
          if (m.timer <= 0 && player.z < car.zStart - 3.5 && player.z > car.zEnd + 3.0) {
            m.phaseState = 'ringing';
            m.timer = 1.45;
            audio.playPhoneRing();
            callbacks.onSubtitle('「ジリリリリ……モシモシ……今、君ノ真後ロニイルヨ……」', '【千萬別回頭看！】昭和黑電話響了，有東西正站在你正後方貼著耳邊說話……', 3.4);
          }
        } else if (m.phaseState === 'ringing') {
          maxDanger = Math.max(maxDanger, 0.58);
          statusTag = { cls: 'state-caution', text: '黑電話響了…千萬不要回頭往後看！' };
          if (m.timer <= 0) {
            m.phaseState = 'behind';
            m.timer = 3.5;
            m.visible = true;
            m.peekGauge = 0;
            m.x = M3.clamp(player.x * 0.55, -0.85, 0.85);
            m.z = Math.min(car.zStart - 0.8, player.z + 2.35);
            audio.playWhisper(0);
          }
        } else if (m.phaseState === 'behind') {
          m.visible = true;
          // 緊跟著玩家背後呼吸
          m.z = M3.lerp(m.z, Math.min(car.zStart - 0.8, player.z + 2.15), dt * 3.2);
          m.x = M3.lerp(m.x, player.x * 0.6, dt * 2.5);
          maxDanger = Math.max(maxDanger, 0.72);

          // 判斷玩家是否忍不住回頭盯著他看！
          const toX = m.x - player.x;
          const toZ = m.z - player.z;
          const tLen = Math.hypot(toX, toZ) || 1;
          const lookDot = (toX * player.fx + toZ * player.fz) / tLen;

          if (!invuln && lookDot > 0.62) {
            m.peekGauge += dt * 1.35;
            statusTag = { cls: 'state-danger', text: '快轉回前面！電話鬼正把話筒捅過來！' };
            maxDanger = 1.0;
            if (m.peekGauge >= 0.95) {
              m.phaseState = 'idle';
              m.timer = 8.0;
              m.visible = false;
              callbacks.onHit(
                m,
                'payphone',
                '你忍不住回頭看，被受話器怨靈把染血話筒塞進耳畔',
                '生還提示：聽到「ジリリリリ」電話鈴響說「在你正後方」時，千萬別轉身回頭！繼續看前面前進 3 秒牠就會消失！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          } else {
            m.peekGauge = Math.max(0, m.peekGauge - dt * 1.2);
            statusTag = { cls: 'state-caution', text: '牠就在你背後呼吸…繼續看前面別回頭！' };
          }

          if (m.timer <= 0) {
            m.phaseState = 'idle';
            m.visible = false;
            m.timer = 11.5 + Math.random() * 4.0;
            audio.playTicketClick(0.35);
          }
        }
      }

      /* ---------- 11. 縫合喪母「搖籃的哭聲」 (7號車 & 3號車) ---------- */
      else if (m.type === 'mother') {
        // 距離近時會抱著哭泣布包緩緩飄近你！
        if (dist < 8.5 && dist > 1.8) {
          m.baseZ = M3.lerp(m.baseZ, player.z, dt * 0.25);
        }
        m.z = m.baseZ + Math.sin(time * 0.7) * 1.9;
        m.noteTimer -= dt;
        m.cryTimer -= dt;

        if (m.noteTimer <= 0 && dist < 13.0) {
          audio.playLullabyNote(m.noteStep++);
          m.noteTimer = 0.85;
        }
        if (m.cryTimer <= 0 && dist < 9.5) {
          audio.playBabyCry();
          m.cryTimer = 4.0;
          callbacks.onSubtitle('「……ねんねんころり……光ヲ消シテ、コノ子ガ起キル……」', '縫合喪母正飄過來！立刻關手電筒並放輕腳步！', 2.8);
        }

        if (dist < 7.2) {
          maxDanger = Math.max(maxDanger, (1 - dist / 7.2) * 0.75);
        }

        const disturbingChild = dist < 6.4 && ((player.flashOn && !player.onRack) || player.noise > 0.62);
        if (!invuln && disturbingChild) {
          m.wakeGauge += dt * 1.08;
          statusTag = { cls: 'state-danger', text: '驚醒布包裡的孩子了！縫合喪母撲過來了！' };
          maxDanger = Math.max(maxDanger, 0.92);
          if (m.wakeGauge >= 1.05) {
            m.wakeGauge = 0;
            callbacks.onHit(
              m,
              'mother',
              '縫合喪母撕裂嘴上的黑線撲向了驚醒孩子的你',
              '生還提示：聽到陰森搖籃曲與嬰兒哭聲時，經過喪母旁務必按【右鍵】關掉手電筒、不要奔跑（或安靜爬上置物欄杆）！'
            );
            return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
          }
        } else {
          m.wakeGauge = Math.max(0, m.wakeGauge - dt * 1.1);
        }
      }

      /* ---------- 12. 顔面古鐘「時間喰い 0:44」 (5號車 & 2號車) ---------- */
      else if (m.type === 'clockman') {
        m.tickTimer -= dt;
        if (m.tickTimer <= 0 && dist < 13.5) {
          audio.playClockTick(Math.max(0.2, 1 - dist / 14));
          m.tickTimer = m.tolling ? 0.24 : 0.82;
        }

        m.tollCycle += dt;
        // 每 7.4 秒敲響 0:44 古鐘 2.5 秒（更緊迫的時間凍結！）
        if (m.tollCycle >= 4.9 && m.tollCycle < 7.4) {
          if (!m.tolling) {
            m.tolling = true;
            audio.playClockToll();
            callbacks.onSubtitle('「ゴーーーン……零時四十四分……時間ガ止マル……」', '古鐘敲響了！立刻【完全靜止 2 秒】切勿移動！', 2.6);
          }
          world.timeWarp = Math.max(world.timeWarp, 1.0);
          maxDanger = Math.max(maxDanger, 0.84);

          if (!invuln && player.moveSpeed > 0.42) {
            m.snapTimer += dt;
            statusTag = { cls: 'state-danger', text: '時間凍結中別移動！古鐘怪正在猛然瞬移撲來！' };
            if (m.snapTimer >= 0.28) {
              m.snapTimer = 0;
              audio.playClockTick(1.0);
              const len = Math.max(0.001, dist);
              m.x += (dx / len) * 1.15;
              m.z += (dz / len) * 2.25;
            }
            if (dist < 1.15) {
              m.tollCycle = 0;
              m.tolling = false;
              callbacks.onHit(
                m,
                'clockman',
                '你在零時四十四分的鐘聲中移動，被時間喰い吞噬了時間',
                '生還提示：聽到深沉古鐘聲「ゴーーーン」且畫面變金紅時，立刻停住不動 2 秒就能安全度過！'
              );
              return { maxDanger: 1, sanityDrain: 0, isHidden, statusTag };
            }
          } else {
            statusTag = { cls: 'state-hidden', text: '0:44 時間凝滯中（靜止安全）' };
          }
        } else if (m.tollCycle >= 7.4) {
          m.tollCycle = 0;
          m.tolling = false;
        } else {
          m.tolling = false;
          if (dist < 4.5) maxDanger = Math.max(maxDanger, (1 - dist / 4.5) * 0.55);
        }
      }
    }

    return { maxDanger, sanityDrain, isHidden, statusTag };
  }

  /* ---------------- 3D 繪製所有可見妖魔鬼怪（含骨骼肢體動畫＋即時臉部表情切換＋3D 動態器官） ---------------- */
  function render(engine, tex, monsters, player, time) {
    const P = engine.primitives;
    const draw = engine.draw;

    for (const m of monsters) {
      if (Math.abs(m.carIdx - player.carIdx) > 1) continue;

      const dx = player.x - (m.x !== undefined ? m.x : m.anchorX);
      const dz = player.z - m.z;
      const dist = Math.hypot(dx, dz);
      const faceYaw = Math.atan2(dx, dz);

      // 共用自然眨眼節奏（每 ~3.6 秒眨眼 0.18 秒）
      const blinkWave = (time + (m.phase || m.z * 0.37)) % 3.7;
      const isBlinking = blinkWave > 3.52;

      if (m.type === 'hangingHead') {
        const sway = Math.sin(time * 2.8 + m.phase) * 0.22;
        const lungeX = m.lungeX || 0;
        const nearSnap = dist < 5.2 || Math.sin(time * 3.1 + m.phase) > 0.65;
        draw(P.box, tex.white, {
          x: m.x + lungeX * 0.5, y: 2.08, z: m.z,
          rz: sway - lungeX * 0.65,
          sx: 0.032, sy: 0.84, sz: 0.032,
          tint: [0.38, 0.22, 0.22],
        });
        draw(P.riggedQuad, nearSnap ? tex.hangingHead_snap : tex.hangingHead, {
          x: m.x + lungeX + Math.sin(sway) * 0.22,
          y: m.y - Math.abs(lungeX) * 0.14,
          z: m.z,
          ry: faceYaw,
          rz: sway * 1.4,
          sx: 1.18, sy: 1.18, sz: 1,
          wobble: 0.01,
          emissive: nearSnap ? 0.28 : 0.10,
          animMode: 4,
          animPhase: time * 1.4 + m.phase,
          animAggro: nearSnap ? 0.95 : 0.35,
        });
      }

      else if (m.type === 'slitMouth') {
        const aggroVal = m.chasing ? 1.0 : Math.min(1, 0.42 + m.aggro * 0.65);
        const screaming = m.chasing || m.aggro > 0.22 || (dist < 4.5 && Math.sin(time * 4.5) > 0.2);
        const tk = screaming ? 'slitMouth_scream' : isBlinking ? 'slitMouth_blink' : 'slitMouth';
        const walkPhase = time * (m.chasing ? 5.4 : 2.6);
        const leanFwd = m.chasing ? 0.24 : 0.1;
        draw(P.riggedQuad, tex[tk], {
          x: m.x,
          y: 1.24 + Math.abs(Math.sin(walkPhase * 2.4)) * 0.09,
          z: m.z,
          rx: leanFwd,
          ry: faceYaw,
          rz: Math.sin(walkPhase * 2.4) * 0.11,
          sx: 2.58, sy: 2.58, sz: 1,
          wobble: m.chasing ? 0.022 : 0.006,
          emissive: m.chasing ? 0.36 : 0.14,
          animMode: 1,
          animPhase: walkPhase,
          animAggro: aggroVal,
        });
      }

      else if (m.type === 'spiderWoman') {
        const active = m.state === 'scan' || m.state === 'warn';
        const tk = active ? 'spiderWoman_scream' : 'spiderWoman';
        const skitterTilt = Math.sin(time * (active ? 15 : 7.5)) * (active ? 0.20 : 0.11);
        draw(P.riggedQuad, tex[tk], {
          x: m.x,
          y: m.y + Math.sin(time * 6.5) * 0.09,
          z: m.z,
          ry: faceYaw,
          rz: skitterTilt,
          sx: 2.34, sy: 2.34, sz: 1,
          wobble: 0.012,
          emissive: active ? 0.45 : 0.14,
          animMode: 2,
          animPhase: time,
          animAggro: m.state === 'scan' ? 1.0 : m.state === 'warn' ? 0.72 : 0.45,
        });
      }

      else if (m.type === 'hyakume') {
        const pulse = 1.0 + Math.sin(time * 3.8) * 0.045;
        const dart = Math.sin(time * 2.1 + m.z) > 0.35;
        const tk = m.closed ? 'hyakumeClosed' : dart ? 'hyakumeSide' : 'hyakume';
        draw(P.riggedQuad, tex[tk], {
          x: m.x,
          y: 1.24,
          z: m.z,
          ry: faceYaw,
          sx: 2.15 * pulse, sy: 2.42 * (2 - pulse), sz: 1,
          wobble: m.closed ? 0.004 : 0.012,
          emissive: m.closed ? 0.06 : 0.26,
          animMode: 3,
          animPhase: time,
          animAggro: m.closed ? 0.05 : 0.55 + m.stareGauge * 0.45,
        });
      }

      else if (m.type === 'rokuro') {
        // 1. 坐在座椅上的和服女屍軀幹（會隨頸部伸縮輕微前後晃動）
        const torsoLean = Math.sin(time * m.speed + m.phase) * 0.16;
        draw(P.box, tex.seat, {
          x: m.anchorX, y: 0.86, z: m.z,
          rz: m.side * torsoLean,
          sx: 0.46, sy: 0.92, sz: 0.42,
          tint: [0.22, 0.18, 0.25],
        });
        // 2. 9 節 3D 蒼白青筋蛇狀扭動長頸
        const segs = 9;
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs;
          const t1 = (s + 0.5) / segs;
          const sx = M3.lerp(m.anchorX, m.headX, t1);
          const sag = Math.sin(t1 * Math.PI) * 0.26 * Math.sin(time * 3.6 + m.phase + t1 * 2.0);
          const sy = M3.lerp(1.22, m.headY, t1) + sag;
          const sz = M3.lerp(m.z, m.headZ, t1) + Math.sin(t0 * 7 + time * 4.8) * 0.08;
          draw(P.cylinder, tex.fleshNeck, {
            x: sx, y: sy, z: sz,
            rz: Math.PI / 2,
            sx: 0.135, sy: Math.abs(m.headX - m.anchorX) / segs + 0.09, sz: 0.135,
            wobble: 0.008,
          });
        }
        // 3. 動態張口啃咬＋甩髮的寫實藝伎頭顱
        const headYaw = Math.atan2(player.x - m.headX, player.z - m.headZ);
        const hDist = Math.hypot(player.x - m.headX, player.z - m.headZ);
        const biting = hDist < 4.0 || Math.sin(time * 3.8 + m.phase) > 0.35;
        draw(P.riggedQuad, biting ? tex.rokuroHead_snap : tex.rokuroHead, {
          x: m.headX, y: m.headY, z: m.headZ,
          ry: headYaw,
          rz: Math.sin(time * 4.8 + m.phase) * 0.24,
          sx: 0.98, sy: 0.98, sz: 1,
          emissive: biting ? 0.28 : 0.14,
          wobble: 0.007,
          animMode: 4,
          animPhase: time + m.phase,
          animAggro: biting ? 0.9 : 0.25,
        });
      }

      else if (m.type === 'faceless') {
        const sway = Math.sin(time * 2.6 + m.phase) * 0.12;
        const tk = m.awake > 0.18 ? 'facelessAwake' : 'faceless';
        draw(P.riggedQuad, tex[tk], {
          x: m.x, y: 1.04 + Math.abs(Math.sin(time * 2.6 + m.phase)) * 0.04, z: m.z,
          ry: m.awake > 0.08 ? faceYaw : (m.x < 0 ? Math.PI * 0.35 : -Math.PI * 0.35),
          rz: sway,
          sx: 2.16, sy: 2.16, sz: 1,
          wobble: m.awake * 0.022,
          emissive: 0.08 + m.awake * 0.35,
          animMode: 1,
          animPhase: time * 1.6 + m.phase,
          animAggro: Math.max(0.32, m.awake),
        });
      }

      else if (m.type === 'conductor') {
        const aggroVal = m.chasing ? 1.0 : Math.min(1, 0.42 + m.alert * 0.65);
        const enraged = m.chasing || m.alert > 0.25 || dist < 4.5;
        const walkPhase = time * (m.chasing ? 5.2 : 2.5);
        draw(P.riggedQuad, enraged ? tex.conductor_scream : tex.conductor, {
          x: m.x,
          y: 1.16 + Math.abs(Math.sin(walkPhase * 2.4)) * 0.09,
          z: m.z,
          rx: m.chasing ? 0.22 : 0.08,
          ry: faceYaw,
          rz: Math.sin(walkPhase * 2.4) * 0.11,
          sx: 2.44, sy: 2.44, sz: 1,
          emissive: m.chasing ? 0.42 : 0.14,
          wobble: m.chasing ? 0.018 : 0.005,
          animMode: 1,
          animPhase: walkPhase,
          animAggro: aggroVal,
        });
      }

      else if (m.type === 'amalgam') {
        if (!m.active) continue;
        const scalePulse = 1 + Math.sin(time * 9) * 0.075;
        draw(P.riggedQuad, tex.amalgam, {
          x: m.x,
          y: 1.32 + Math.abs(Math.sin(time * 7.2)) * 0.12,
          z: m.z,
          ry: faceYaw,
          rz: Math.sin(time * 10) * 0.11,
          sx: 2.82 * scalePulse, sy: 2.82 * scalePulse, sz: 1,
          emissive: 0.42,
          wobble: 0.024,
          animMode: 3,
          animPhase: time * 3.0,
          animAggro: 1.0,
        });
        // 6 隻誇張狂亂揮舞前伸的 3D 血骨巨爪！
        for (let arm = 0; arm < 6; arm++) {
          const sgn = arm % 2 === 0 ? -1 : 1;
          const row = arm < 2 ? 0.62 : arm < 4 ? 0.05 : -0.45;
          const reach = 0.55 + Math.sin(time * 9.5 + arm * 1.4) * 0.48;
          draw(P.cylinder, tex.fleshNeck, {
            x: m.x + sgn * (0.98 + Math.cos(time * 6.5 + arm) * 0.34),
            y: 1.25 + row + Math.sin(time * 8.2 + arm) * 0.28,
            z: m.z - reach,
            rx: Math.PI / 2 + Math.sin(time * 7.5 + arm) * 0.45,
            rz: sgn * (0.45 + Math.cos(time * 6.5 + arm) * 0.32),
            sx: 0.12, sy: 1.35, sz: 0.12,
            tint: [0.85, 0.72, 0.7],
            emissive: 0.22,
          });
        }
      }

      else if (m.type === 'doppelganger') {
        const enraged = m.aggro > 0.2 || dist < 4.8;
        const tk = enraged ? 'doppelganger_scream' : isBlinking ? 'doppelganger_blink' : 'doppelganger';
        const mirrorWalk = player.moveSpeed > 0.2 ? time * 3.8 : time * 1.7;
        draw(P.riggedQuad, tex[tk], {
          x: m.x,
          y: m.y + Math.abs(Math.sin(mirrorWalk * 2.4)) * 0.075,
          z: m.z,
          rx: enraged ? 0.16 : 0.05,
          ry: faceYaw,
          rz: Math.sin(mirrorWalk * 2.4) * 0.11,
          sx: m.scaleY, sy: m.scaleY, sz: 1,
          emissive: enraged ? 0.36 : 0.16,
          wobble: 0.008,
          animMode: 1,
          animPhase: mirrorWalk,
          animAggro: enraged ? 0.95 : 0.48,
        });
      }

      else if (m.type === 'payphone') {
        if (!m.visible) continue;
        const ag = Math.min(1, 0.72 + m.peekGauge * 0.5);
        const screaming = m.peekGauge > 0.12;
        const jitter = (Math.random() - 0.5) * (0.10 + m.peekGauge * 0.22);
        draw(P.riggedQuad, screaming ? tex.payphone_scream : tex.payphone, {
          x: m.x,
          y: 1.16 + Math.abs(Math.sin(time * 7.0)) * 0.07,
          z: m.z,
          rx: 0.20,
          ry: faceYaw,
          rz: jitter,
          sx: 2.42, sy: 2.42, sz: 1,
          emissive: screaming ? 0.45 : 0.26,
          wobble: 0.02,
          animMode: 1,
          animPhase: time * 4.5,
          animAggro: ag,
        });
      }

      else if (m.type === 'mother') {
        const waking = m.wakeGauge > 0.15;
        const tk = waking ? 'mother_scream' : isBlinking ? 'mother_blink' : 'mother';
        const rock = Math.sin(time * (waking ? 6.8 : 2.8)) * (waking ? 0.18 : 0.13);
        draw(P.riggedQuad, tex[tk], {
          x: m.x,
          y: 1.14 + Math.abs(Math.sin(time * 2.8)) * 0.06,
          z: m.z,
          ry: faceYaw,
          rz: rock,
          sx: 2.38, sy: 2.38, sz: 1,
          emissive: waking ? 0.38 : 0.12,
          wobble: 0.008 + m.wakeGauge * 0.02,
          animMode: 5,
          animPhase: time,
          animAggro: Math.min(1, 0.35 + m.wakeGauge * 0.75),
        });
      }

      else if (m.type === 'clockman') {
        const tickSnap = m.tolling
          ? Math.round(Math.sin(time * 18)) * 0.15
          : (Math.floor(time * 1.4) % 2 === 0 ? 0.08 : -0.08);
        draw(P.riggedQuad, m.tolling ? tex.clockman_toll : tex.clockman, {
          x: m.x,
          y: 1.20 + (m.tolling ? Math.abs(Math.sin(time * 9)) * 0.08 : 0),
          z: m.z,
          ry: faceYaw,
          rz: tickSnap,
          sx: 2.48, sy: 2.48, sz: 1,
          emissive: m.tolling ? 0.52 : 0.14,
          wobble: m.tolling ? 0.02 : 0.005,
          animMode: 1,
          animPhase: m.tolling ? time * 6.0 : Math.floor(time * 1.4) * 1.1,
          animAggro: m.tolling ? 1.0 : 0.42,
        });

        // 實時轉動的 3D 金屬時鐘指針（平時逐秒喀噠跳動，0:44 敲鐘時逆轉狂轉！）
        const clockY = 2.04;
        const fwdX = Math.sin(faceYaw) * 0.08;
        const fwdZ = Math.cos(faceYaw) * 0.08;
        const secAngle = m.tolling ? (-time * 16.0) : (Math.floor(time * 1.25) * 0.52);
        const minAngle = m.tolling ? (time * 6.5) : 0.92;
        draw(P.box, tex.white, {
          x: m.x + fwdX, y: clockY, z: m.z + fwdZ,
          ry: faceYaw, rz: secAngle,
          sx: 0.022, sy: 0.36, sz: 0.022,
          tint: m.tolling ? [1.0, 0.25, 0.18] : [0.22, 0.16, 0.14],
          emissive: m.tolling ? 0.85 : 0.15,
        });
        draw(P.box, tex.white, {
          x: m.x + fwdX * 1.1, y: clockY, z: m.z + fwdZ * 1.1,
          ry: faceYaw, rz: minAngle,
          sx: 0.028, sy: 0.24, sz: 0.022,
          tint: [0.16, 0.12, 0.12],
          emissive: m.tolling ? 0.5 : 0.1,
        });
      }
    }
  }

  return { createMonsters, resetCarMonsters, update, render };
})();
