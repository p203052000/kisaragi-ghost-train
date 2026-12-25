/* =========================================================
   js/train.js — 十二節加長型連續 3D 亡靈列車場景建構與渲染
   （每節客車加長至 28.5m，全長逾 360 公尺的漫長恐怖夜行列車！）
   ========================================================= */
window.TrainWorld = (function () {
  const CAR_W = 3.6;
  const CAR_H = 2.75;
  const CAR_LEN = 28.5;
  const GANG_LEN = 2.8;
  const STRIDE = CAR_LEN + GANG_LEN; // 31.3m

  const CAR_DEFS = [
    {
      num: 12,
      name: '始發・如月終電',
      theme: 'normal',
      ambient: [0.11, 0.14, 0.12],
      lightColor: [0.68, 0.82, 0.74],
      fogColor: [0.02, 0.03, 0.025],
      fogDensity: 0.058,
      enterJp: '「……目が覚めたか。十二両編成・如月行……」',
      enterZh: '【12號車】你在漫長末班車的最後一節醒來。往車頭前行，靠近兩側座位按 [Q] 可爬上置物欄杆！',
      memoTitle: '乘務員的最後筆記（12號車）',
      memoBody:
        '這班十二節編組的列車已經偏離人間軌道。\n' +
        '想要活下去，必須從 12 號車尾一路走到最前方 1 號車駕駛室，拉下緊急煞車。\n\n' +
        '【求生技巧】\n' +
        '・靠近兩側座位按【Q】（或抬頭按左鍵）可爬上「置物欄杆」高處爬行，躲過地面妖魔！\n' +
        '・按【空白鍵】切換蹲下（在高處按空白鍵或 Q 跳回地面）\n' +
        '・按【滑鼠右鍵】開關手電筒，按【左鍵 / E】一鍵開門\n' +
        '・你身上帶著 3 枚【鎮魂御守】，被撲襲時可震退惡靈逃脫！',
    },
    {
      num: 11,
      name: '鏡面之廊・微笑的自己',
      theme: 'mirror',
      ambient: [0.10, 0.11, 0.13],
      lightColor: [0.64, 0.76, 0.82],
      fogColor: [0.022, 0.024, 0.032],
      fogDensity: 0.064,
      enterJp: '「……ソッチハ僕ノ席ダヨ……同ジダネ……」',
      enterZh: '【11號車禁忌】鏡面替身會完全鏡像模仿你的每個動作！靠側邊或關手電筒與牠錯身而過！',
      memoTitle: '碎鏡旁的血字（11號車）',
      memoBody:
        '車廂前方站著一個臉上嵌滿鏡片、嘴角裂開僵笑的人影。\n' +
        '你往左牠就往右、你蹲下牠就蹲下，連你爬上置物欄杆，牠都會爬上對面欄杆盯著你。\n\n' +
        '【生存法則】\n' +
        '1. 千萬別在走道正中央開著手電筒直直撞向牠。\n' +
        '2. 按【右鍵】關掉手電筒，貼靠一側牆壁（或爬上欄杆）與牠錯身即可安全通過。',
    },
    {
      num: 10,
      name: '裂口女・口裂け乗客',
      theme: 'dim',
      ambient: [0.08, 0.09, 0.09],
      lightColor: [0.58, 0.68, 0.62],
      fogColor: [0.025, 0.02, 0.025],
      fogDensity: 0.068,
      enterJp: '「ワタシ……キレイ……？」',
      enterZh: '【10號車禁忌】裂口女拿著生鏽剪刀在走道徘徊！按【Q】爬上置物欄杆並關燈從她頭頂爬過去！',
      memoTitle: '沾血的乘車禁忌（10號車）',
      memoBody:
        '穿著染血風衣的女人正在漫長走道來回徘徊。\n' +
        '她會撲向亮著的手電筒與走道中移動的人影。\n\n' +
        '【生存法則】\n' +
        '1. 按【右鍵】關閉手電筒！\n' +
        '2. 按【Q】爬上置物欄杆高處潛伏，或按【空白鍵】蹲進門邊暗處等她走過。',
    },
    {
      num: 9,
      name: '電話異響・もしもし',
      theme: 'phone',
      ambient: [0.08, 0.09, 0.08],
      lightColor: [0.60, 0.66, 0.56],
      fogColor: [0.022, 0.024, 0.02],
      fogDensity: 0.070,
      enterJp: '「ジリリリリ……モシモシ……真後ロニイルヨ……」',
      enterZh: '【9號車禁忌】聽到昭和舊電話鈴響說在你身後時，【千萬別回頭看！】繼續看前面前進！',
      memoTitle: '扯斷的話筒線（9號車）',
      memoBody:
        '這節車廂沒有電話，但黑暗裡卻會突然響起刺耳的黑電話鈴聲。\n' +
        '鈴響之後，受話器怨靈就會無聲貼在你正後方喘息。\n\n' +
        '【生存法則】\n' +
        '1. 無論耳邊聲音多近，【絕對不要轉身回頭看他】！\n' +
        '2. 保持面向前方走 3 秒鐘，聽到掛斷聲就安全了。',
    },
    {
      num: 8,
      name: '逆さ蜘蛛女・天井の這いずり',
      theme: 'spider',
      ambient: [0.09, 0.08, 0.09],
      lightColor: [0.62, 0.72, 0.66],
      fogColor: [0.03, 0.015, 0.02],
      fogDensity: 0.070,
      enterJp: '「上ヲ見ルナ……赤イ光デ止マレ……」',
      enterZh: '【8號車禁忌】逆さ蜘蛛女倒吊在天花板！這節別爬置物欄杆，紅光閃起時立刻停步低頭！',
      memoTitle: '抓痕血字（8號車）',
      memoBody:
        '不要抬頭看吊環上面，也不要爬上這節車廂的置物欄杆！！\n\n' +
        '【生存法則】\n' +
        '1. 當車廂燈光突然轉為「血紅色」並響起骨頭喀喀聲——\n' +
        '   立刻鬆開移動鍵「完全靜止」，並將視角「往下看地板」！\n' +
        '2. 燈光恢復青綠時，立刻往前推進！',
    },
    {
      num: 7,
      name: '喪母之搖籃・ねんねんころり',
      theme: 'lullaby',
      ambient: [0.08, 0.08, 0.10],
      lightColor: [0.56, 0.58, 0.70],
      fogColor: [0.025, 0.02, 0.032],
      fogDensity: 0.072,
      enterJp: '「……ねんねんころり……光ヲ消シテ……」',
      enterZh: '【7號車禁忌】縫合喪母哼著陰森搖籃曲抱著血布包！經過時務必按【右鍵】關手電筒、切勿奔跑！',
      memoTitle: '染血的襁褓碎布（7號車）',
      memoBody:
        '雙唇被黑線縫死的黑衣母親在車廂裡來回搖晃著懷裡的布包。\n' +
        '光線與急促的腳步聲會吵醒裡面的東西。\n\n' +
        '【生存法則】\n' +
        '1. 聽到走音搖籃曲或嬰兒低泣時，按【右鍵】關閉手電筒。\n' +
        '2. 放慢腳步安靜走過，或爬上對側置物欄杆靜靜繞過。',
    },
    {
      num: 6,
      name: '百目坊主・凝視の塊',
      theme: 'eyes',
      ambient: [0.09, 0.07, 0.10],
      lightColor: [0.68, 0.56, 0.72],
      fogColor: [0.03, 0.015, 0.035],
      fogDensity: 0.072,
      enterJp: '「見ルナ……目ヲ合ワセルナ……」',
      enterZh: '【6號車禁忌】走道長滿了巨型百目肉柱！把視角偏向地板或側壁切勿直視，趁閉眼貼空側繞過！',
      memoTitle: '被挖空的車內海報（6號車）',
      memoBody:
        '三座佈滿濕潤血眼的肉柱交錯擋在漫長走道上。\n\n' +
        '【生存法則】\n' +
        '1. 全程將視角偏向地板或側牆，切勿將準心對準開著的巨眼。\n' +
        '2. 趁牠沉重閉眼（黏液聲）時貼著空側牆壁或置物欄杆繞過！',
    },
    {
      num: 5,
      name: '零時四十四分・時間喰い',
      theme: 'clock',
      ambient: [0.10, 0.09, 0.07],
      lightColor: [0.76, 0.64, 0.46],
      fogColor: [0.035, 0.025, 0.015],
      fogDensity: 0.070,
      enterJp: '「ゴーーーン……零時四十四分……時間ガ止マル……」',
      enterZh: '【5號車禁忌】顔面古鐘敲響「ゴーーーン」讓畫面轉為金紅時，立刻停住不動 2 秒！',
      memoTitle: '停在 0:44 的懷錶（5號車）',
      memoBody:
        '穿著舊站長大衣的怪人正發出刺耳的秒針聲。\n' +
        '當古鐘敲響的瞬間，整節車廂的時間會被凝滯。\n\n' +
        '【生存法則】\n' +
        '1. 聽到鐘聲且畫面變金紅時，立刻停下所有移動 2 秒鐘。\n' +
        '2. 鐘聲一結束就快步前行，也留意車尾處再次出現的鏡面替身！',
    },
    {
      num: 4,
      name: '轆轤首の客室・伸長頸群',
      theme: 'rokuro',
      ambient: [0.09, 0.10, 0.08],
      lightColor: [0.66, 0.74, 0.58],
      fogColor: [0.025, 0.025, 0.018],
      fogDensity: 0.068,
      enterJp: '「首ガ伸ビル……低ク伏セロ……」',
      enterZh: '【4號車禁忌】四具和服女屍的長頸橫掃走道！按【空白鍵】蹲下或按【Q】爬置物欄杆從頭頂爬過！',
      memoTitle: '和紙碎條（4號車）',
      memoBody:
        '長達 28 公尺的車廂裡坐著四具伸長頸的和服女屍，同時黑暗中還藏著黑電話怨靈。\n\n' +
        '【生存法則】\n' +
        '1. 按【空白鍵】蹲下躲高掃，或直接按【Q】爬上置物欄杆從她們頭頂爬過去！\n' +
        '2. 若半途響起電話鈴聲，切記不要回頭看！',
    },
    {
      num: 3,
      name: '無貌の満員電車・腐敗車掌',
      theme: 'crowd',
      ambient: [0.08, 0.09, 0.11],
      lightColor: [0.56, 0.65, 0.72],
      fogColor: [0.02, 0.025, 0.032],
      fogDensity: 0.074,
      enterJp: '「キップヲ拝見……静カニ歩ケ……」',
      enterZh: '【3號車禁忌】擠滿無面乘客、腐敗車掌與縫合喪母！可按【空白鍵】安靜穿梭，或按【Q】從頭頂欄杆爬過！',
      memoTitle: '剪票孔染血的車票（3號車）',
      memoBody:
        '這節滿員車廂擠著十名沒有臉的上班族，腐敗車掌正喀嚓響著剪票器巡邏。\n\n' +
        '【生存法則】\n' +
        '1. 切勿奔跑製造噪音！保持蹲姿慢走穿梭，或直接爬上頂部置物欄杆俯視整片無面人海爬行！\n' +
        '2. 經過車廂中段喪母時記得關手電筒。',
    },
    {
      num: 2,
      name: '餓鬼の肉塊・血肉長廊追擊',
      theme: 'flesh',
      ambient: [0.14, 0.04, 0.05],
      lightColor: [0.95, 0.22, 0.18],
      fogColor: [0.06, 0.01, 0.012],
      fogDensity: 0.066,
      enterJp: '「逃ゲロ！！後ロカラ来ル！！」',
      enterZh: '【2號車】後方車門被撞碎了！！按住 [Shift] 全力衝刺穿越血肉長廊，衝進 1 號車駕駛室！',
      memoTitle: '撕裂的殘頁（2號車）',
      memoBody:
        '沒時間看了——骸骨肉塊就在你身後！！\n' +
        '按住 [Shift] 狂奔繞開翻倒座椅（或爬上欄杆越過障礙），直衝最前方的 1 號車駕駛室！！',
    },
    {
      num: 1,
      name: '先頭駕駛室・終着の非常煞車',
      theme: 'cab',
      ambient: [0.13, 0.09, 0.07],
      lightColor: [0.92, 0.55, 0.32],
      fogColor: [0.05, 0.015, 0.015],
      fogDensity: 0.052,
      enterJp: '「ブレーキヲ引ケ！！終点ニ着ク前ニ！！」',
      enterZh: '【1號車駕駛室】終於抵達車頭！快衝向最前方控制台，按一下【左鍵 / E】拉下緊急煞車逃出生天！',
      memoTitle: '緊急操作手冊（1號車）',
      memoBody:
        '靠近控制台右側的【緊急煞車拉桿】按一下【左鍵 / E】，徹底截停這班十二節亡靈列車！',
    },
  ];

  function createWorld() {
    const cars = [];
    const doors = [];
    const memos = [];
    const obstacles = [];

    for (let i = 0; i < CAR_DEFS.length; i++) {
      const def = CAR_DEFS[i];
      const zStart = -i * STRIDE;
      const len = def.num === 1 ? 16.5 : CAR_LEN;
      const zEnd = zStart - len;
      const isCab = def.num === 1;
      const isFlesh = def.theme === 'flesh';

      const car = {
        idx: i,
        num: def.num,
        def,
        zStart,
        zEnd,
        len,
        gangEnd: isCab ? zEnd : zEnd - GANG_LEN,
        isCab,
        isFlesh,
        lights: [],
        straps: [],
        posters: [],
        seats: [],
        hidingZones: [],
        ribs: [],
        bloodDecals: [],
        redAlert: 0,
        entered: i === 0,
      };

      // 加長型車廂：4 盞車頂螢光燈（駕駛室 2 盞）
      const lightCount = isCab ? 2 : 4;
      for (let k = 0; k < lightCount; k++) {
        const lz = zStart - (len / (lightCount + 1)) * (k + 1);
        car.lights.push({
          x: 0,
          y: CAR_H - 0.08,
          z: lz,
          phase: Math.random() * 100,
          flickerRate: 0.4 + Math.random() * 1.4,
          dead: (def.num === 10 || def.num === 9) && k === 2,
        });
      }

      if (!isCab) {
        // 加長型車廂：左右各 4 段長座椅 ＋ 3 個車門暗處躲藏凹槽！
        const seatSpans = [
          [zStart - 1.5, zStart - 6.1],
          [zStart - 8.5, zStart - 13.1],
          [zStart - 15.5, zStart - 20.1],
          [zStart - 22.5, zStart - 27.0],
        ];
        const bayCenters = [zStart - 7.3, zStart - 14.3, zStart - 21.3];
        for (const bz of bayCenters) {
          car.hidingZones.push({ zMin: bz - 1.4, zMax: bz + 1.4, xSide: -1 });
          car.hidingZones.push({ zMin: bz - 1.4, zMax: bz + 1.4, xSide: 1 });
        }

        for (const [za, zb] of seatSpans) {
          const midZ = (za + zb) * 0.5;
          const slen = Math.abs(za - zb);
          car.seats.push({ side: -1, x: -1.42, z: midZ, len: slen });
          car.seats.push({ side: 1, x: 1.42, z: midZ, len: slen });

          obstacles.push({ minX: -1.8, maxX: -1.16, minZ: zb, maxZ: za, carIdx: i });
          obstacles.push({ minX: 1.16, maxX: 1.8, minZ: zb, maxZ: za, carIdx: i });
        }

        // 2號車血肉長廊追逐戰：5 處交錯翻倒座椅障礙
        if (def.num === 2) {
          const debrisList = [
            { x: -0.44, z: zStart - 5.2, w: 0.92, d: 0.64 },
            { x: 0.46,  z: zStart - 10.2, w: 0.92, d: 0.64 },
            { x: -0.46, z: zStart - 15.2, w: 0.92, d: 0.64 },
            { x: 0.44,  z: zStart - 20.0, w: 0.92, d: 0.64 },
            { x: -0.42, z: zStart - 24.4, w: 0.92, d: 0.64 },
          ];
          car.debris = debrisList;
          for (const db of debrisList) {
            obstacles.push({
              minX: db.x - db.w * 0.5,
              maxX: db.x + db.w * 0.5,
              minZ: db.z - db.d * 0.5,
              maxZ: db.z + db.d * 0.5,
              carIdx: i,
            });
          }
          for (let rz = zStart - 2.4; rz > zEnd + 2.0; rz -= 3.2) {
            car.ribs.push(rz);
          }
        }

        // 吊環（つり革）
        for (let sz = zStart - 2.2; sz > zEnd + 2.0; sz -= 2.2) {
          car.straps.push({ x: -0.78, z: sz, phase: Math.random() * 6.28 });
          car.straps.push({ x: 0.78, z: sz, phase: Math.random() * 6.28 });
        }

        // 車壁血眼與血手異化貼花（隨 12 → 1 節越來越密集獵奇！）
        const decalCount = Math.min(12, 2 + Math.floor(i * 1.1));
        for (let d = 0; d < decalCount; d++) {
          const side = d % 2 === 0 ? -1 : 1;
          const dz = zStart - 2.6 - (d / decalCount) * (len - 5.0);
          car.bloodDecals.push({
            side,
            x: side * (CAR_W / 2 - 0.025),
            y: 0.55 + ((d * 37) % 5) * 0.08,
            z: dz,
            scale: 0.55 + ((d * 19) % 4) * 0.14,
          });
        }

        // 中吊り恐怖海報（每節加長車廂 4 張）
        const posterKeys = ['poster1', 'poster2', 'poster3', 'poster4'];
        for (let p = 0; p < 4; p++) {
          car.posters.push({
            z: zStart - 4.6 - p * 6.6,
            texKey: posterKeys[(i + p) % posterKeys.length],
            phase: p * 1.3 + i,
          });
        }
      }

      // 每節車廂入口右側牆面的沾血筆記
      memos.push({
        id: `memo_${def.num}`,
        carIdx: i,
        x: 1.76,
        y: 1.48,
        z: zStart - 1.35,
        title: def.memoTitle,
        body: def.memoBody,
        read: false,
      });

      if (!isCab) {
        doors.push({
          id: `door_${def.num}`,
          carIdx: i,
          z: zEnd,
          openAmount: 0,
          isOpen: false,
          opening: false,
          progress: 0,
          holdTime: 0.35,
          locked: false,
        });
      }

      cars.push(car);
    }

    const cab = cars[cars.length - 1];
    const brake = {
      x: 0.35,
      y: 1.15,
      z: cab.zEnd + 1.55,
      pulled: false,
      progress: 0,
      holdTime: 1.0,
    };

    const outsideProps = [];
    for (let k = 0; k < 14; k++) {
      outsideProps.push({
        zOffset: -k * 24,
        side: k % 2 === 0 ? -1 : 1,
        isFace: k % 5 === 3,
      });
    }

    return {
      CAR_W,
      CAR_H,
      CAR_LEN,
      GANG_LEN,
      STRIDE,
      cars,
      doors,
      memos,
      obstacles,
      brake,
      outsideProps,
      windowFlashFace: { active: false, side: -1, z: -12, timer: 0 },
      blackoutTimer: 0,
      lightningFlash: 0,
      timeWarp: 0,
    };
  }

  function getCarIndexAtZ(world, z) {
    for (let i = 0; i < world.cars.length; i++) {
      const c = world.cars[i];
      if (z <= c.zStart + 0.2 && z >= c.gangEnd - 0.2) {
        return i;
      }
    }
    if (z > 0) return 0;
    return world.cars.length - 1;
  }

  function isPlayerInHidingSpot(world, carIdx, px, pz, crouching, flashOn) {
    const car = world.cars[carIdx];
    if (!car || car.isCab) return false;
    if (!crouching || flashOn) return false;
    if (Math.abs(px) >= 0.84) return true;
    for (const hz of car.hidingZones) {
      if (pz >= hz.zMin && pz <= hz.zMax && Math.abs(px) >= 0.72) {
        return true;
      }
    }
    return false;
  }

  function renderWorld(engine, tex, world, playerCarIdx, time, swayAngle) {
    const P = engine.primitives;
    const draw = engine.draw;

    const minC = Math.max(0, playerCarIdx - 1);
    const maxC = Math.min(world.cars.length - 1, playerCarIdx + 1);

    for (let i = minC; i <= maxC; i++) {
      const car = world.cars[i];
      const midZ = (car.zStart + car.zEnd) * 0.5;
      const floorTex = car.num <= 6 ? tex.floorBlood : tex.floor;
      const wallTex = car.isFlesh ? tex.wallFlesh : tex.wall;
      const carTint = car.redAlert > 0.05
        ? [1.0, 1.0 - car.redAlert * 0.72, 1.0 - car.redAlert * 0.72]
        : [1, 1, 1];

      // 地板
      draw(P.floorQuad, floorTex, {
        x: 0, y: 0, z: midZ,
        rx: -Math.PI / 2,
        sx: CAR_W, sy: car.len, sz: 1,
        tint: carTint,
      });

      // 天花板
      draw(P.ceilQuad, tex.ceiling, {
        x: 0, y: CAR_H, z: midZ,
        rx: Math.PI / 2,
        sx: CAR_W, sy: car.len, sz: 1,
        tint: carTint,
      });

      // 下半部左右車壁
      draw(P.wallQuad, wallTex, {
        x: -CAR_W / 2, y: 0.52, z: midZ,
        ry: Math.PI / 2,
        sx: car.len, sy: 1.04, sz: 1,
        tint: carTint,
      });
      draw(P.wallQuad, wallTex, {
        x: CAR_W / 2, y: 0.52, z: midZ,
        ry: -Math.PI / 2,
        sx: car.len, sy: 1.04, sz: 1,
        tint: carTint,
      });

      // 上半部左右牆條
      draw(P.wallQuad, wallTex, {
        x: -CAR_W / 2, y: 2.42, z: midZ,
        ry: Math.PI / 2,
        sx: car.len, sy: 0.66, sz: 1,
        tint: carTint,
      });
      draw(P.wallQuad, wallTex, {
        x: CAR_W / 2, y: 2.42, z: midZ,
        ry: -Math.PI / 2,
        sx: car.len, sy: 0.66, sz: 1,
        tint: carTint,
      });

      // 左右窗戶與窗柱（加長客車每側 7 扇窗）
      const winCount = car.isCab ? 3 : 7;
      const winStep = car.len / winCount;
      for (let w = 0; w < winCount; w++) {
        const wz = car.zStart - (w + 0.5) * winStep;
        draw(P.plane, tex.windowFrame, {
          x: -CAR_W / 2 + 0.01, y: 1.56, z: wz,
          ry: Math.PI / 2,
          sx: winStep * 0.82, sy: 1.06, sz: 1,
          tint: carTint,
          depthWrite: false,
        });
        draw(P.plane, tex.windowFrame, {
          x: CAR_W / 2 - 0.01, y: 1.56, z: wz,
          ry: -Math.PI / 2,
          sx: winStep * 0.82, sy: 1.06, sz: 1,
          tint: carTint,
          depthWrite: false,
        });
        const pz = car.zStart - w * winStep;
        draw(P.box, wallTex, { x: -CAR_W / 2 + 0.02, y: 1.56, z: pz, sx: 0.1, sy: 1.1, sz: 0.34, tint: carTint });
        draw(P.box, wallTex, { x: CAR_W / 2 - 0.02, y: 1.56, z: pz, sx: 0.1, sy: 1.1, sz: 0.34, tint: carTint });
      }

      const drawEndBulkhead = (bz) => {
        draw(P.box, wallTex, { x: -1.2, y: CAR_H / 2, z: bz, sx: 1.2, sy: CAR_H, sz: 0.14, tint: carTint });
        draw(P.box, wallTex, { x: 1.2, y: CAR_H / 2, z: bz, sx: 1.2, sy: CAR_H, sz: 0.14, tint: carTint });
        draw(P.box, wallTex, { x: 0, y: 2.44, z: bz, sx: 1.22, sy: 0.62, sz: 0.14, tint: carTint });
      };

      if (i === 0) {
        draw(P.box, wallTex, { x: 0, y: CAR_H / 2, z: car.zStart + 0.06, sx: CAR_W, sy: CAR_H, sz: 0.14, tint: carTint });
      } else {
        drawEndBulkhead(car.zStart);
      }

      if (car.isCab) {
        draw(P.box, tex.metal, { x: 0, y: 0.55, z: car.zEnd, sx: CAR_W, sy: 1.1, sz: 0.25 });
        draw(P.box, tex.metal, { x: -1.68, y: 1.85, z: car.zEnd, sx: 0.26, sy: 1.8, sz: 0.25 });
        draw(P.box, tex.metal, { x: 1.68, y: 1.85, z: car.zEnd, sx: 0.26, sy: 1.8, sz: 0.25 });
        draw(P.box, tex.metal, { x: 0, y: 2.55, z: car.zEnd, sx: CAR_W, sy: 0.4, sz: 0.25 });
        draw(P.box, tex.brakePanel, {
          x: 0, y: 0.88, z: car.zEnd + 1.05,
          sx: 2.8, sy: 0.72, sz: 0.85,
          emissive: 0.28,
        });
        const pullAngle = -0.35 + world.brake.progress * 1.15;
        draw(P.box, tex.white, {
          x: world.brake.x, y: 1.38, z: world.brake.z - 0.2,
          rx: pullAngle,
          sx: 0.08, sy: 0.55, sz: 0.08,
          tint: [0.95, 0.16, 0.14],
          emissive: 0.55 + Math.sin(time * 7) * 0.2,
        });
        draw(P.box, tex.white, {
          x: world.brake.x, y: 1.65 - world.brake.progress * 0.15, z: world.brake.z - 0.2 + Math.sin(pullAngle) * 0.26,
          sx: 0.16, sy: 0.12, sz: 0.16,
          tint: [1.0, 0.82, 0.22],
          emissive: 0.75,
        });
        const rush = ((time * 32) % 28);
        draw(P.plane, tex.outsideStage5, {
          x: 0, y: 1.65, z: car.zEnd - 28 + rush,
          sx: 10.5, sy: 5.5, sz: 1,
          tint: [1.0, 0.35, 0.32],
          emissive: 0.85 + world.lightningFlash * 0.6,
        });
      } else {
        drawEndBulkhead(car.zEnd);
        draw(P.plane, tex.led, {
          x: 0, y: 2.38, z: car.zEnd + 0.09,
          sx: 1.15, sy: 0.22, sz: 1,
          emissive: 0.85,
        });

        const gz = car.zEnd - GANG_LEN * 0.5;
        draw(P.box, tex.floor, { x: 0, y: 0.0, z: gz, sx: 1.25, sy: 0.04, sz: GANG_LEN });
        draw(P.box, tex.gangway, { x: 0, y: 2.28, z: gz, sx: 1.28, sy: 0.08, sz: GANG_LEN });
        draw(P.box, tex.gangway, { x: -0.64, y: 1.14, z: gz, sx: 0.08, sy: 2.28, sz: GANG_LEN });
        draw(P.box, tex.gangway, { x: 0.64, y: 1.14, z: gz, sx: 0.08, sy: 2.28, sz: GANG_LEN });
      }

      // 螢光燈管
      for (const L of car.lights) {
        const flick = L.dead ? 0.05 : getLightFlicker(L, time, car, world.blackoutTimer > 0);
        const col = car.redAlert > 0.15 ? [1.0, 0.12, 0.1] : car.def.lightColor;
        draw(P.box, tex.white, {
          x: L.x, y: CAR_H - 0.04, z: L.z,
          sx: 0.14, sy: 0.06, sz: 1.8,
          tint: col,
          emissive: flick * 1.1,
        });
      }

      // 座椅與扶手桿
      for (const s of car.seats) {
        draw(P.box, tex.seat, { x: s.x, y: 0.44, z: s.z, sx: 0.56, sy: 0.16, sz: s.len, tint: carTint });
        draw(P.box, tex.seat, { x: s.x + s.side * 0.24, y: 0.82, z: s.z, sx: 0.12, sy: 0.62, sz: s.len, tint: carTint });
        draw(P.box, tex.metal, { x: s.x, y: 0.2, z: s.z, sx: 0.48, sy: 0.36, sz: s.len - 0.12, tint: [0.65, 0.68, 0.65] });
        draw(P.cylinder, tex.metal, { x: s.side * 1.14, y: 1.38, z: s.z - s.len * 0.48, sx: 0.055, sy: 2.7, sz: 0.055 });
        draw(P.cylinder, tex.metal, { x: s.side * 1.14, y: 1.38, z: s.z + s.len * 0.48, sx: 0.055, sy: 2.7, sz: 0.055 });
      }

      if (car.debris) {
        for (const db of car.debris) {
          draw(P.box, tex.seat, {
            x: db.x, y: 0.42, z: db.z,
            rx: 0.22, ry: 0.4, rz: 0.55,
            sx: db.w, sy: 0.72, sz: db.d,
            tint: [0.75, 0.42, 0.42],
          });
        }
      }
      if (car.ribs.length > 0) {
        for (const rz of car.ribs) {
          draw(P.box, tex.white, { x: -1.48, y: 1.85, z: rz, rz: -0.45, sx: 0.14, sy: 1.55, sz: 0.16, tint: [0.65, 0.52, 0.48] });
          draw(P.box, tex.white, { x: 1.48, y: 1.85, z: rz, rz: 0.45, sx: 0.14, sy: 1.55, sz: 0.16, tint: [0.65, 0.52, 0.48] });
        }
      }

      if (!car.isCab) {
        draw(P.box, tex.metal, { x: -0.78, y: 2.24, z: midZ, sx: 0.035, sy: 0.035, sz: car.len - 2.0 });
        draw(P.box, tex.metal, { x: 0.78, y: 2.24, z: midZ, sx: 0.035, sy: 0.035, sz: car.len - 2.0 });

        const rackLen = car.len - 2.2;
        for (const side of [-1, 1]) {
          draw(P.floorQuad, tex.rackGrate, {
            x: side * 1.46, y: 1.94, z: midZ,
            rx: -Math.PI / 2,
            sx: 0.66, sy: rackLen, sz: 1,
            tint: carTint,
          });
          draw(P.box, tex.metal, {
            x: side * 1.13, y: 1.97, z: midZ,
            sx: 0.045, sy: 0.065, sz: rackLen,
            tint: [0.85, 0.88, 0.84],
          });
          for (let bz = car.zStart - 2.2; bz > car.zEnd + 2.0; bz -= 3.4) {
            draw(P.box, tex.metal, {
              x: side * 1.46, y: 1.90, z: bz,
              sx: 0.68, sy: 0.04, sz: 0.045,
            });
            draw(P.box, tex.metal, {
              x: side * 1.66, y: 1.82, z: bz,
              rz: side * 0.65,
              sx: 0.28, sy: 0.035, sz: 0.035,
            });
          }
        }

        for (const dc of car.bloodDecals) {
          draw(P.plane, tex.creepDecal, {
            x: dc.x, y: dc.y, z: dc.z,
            ry: dc.side < 0 ? Math.PI / 2 : -Math.PI / 2,
            sx: dc.scale, sy: dc.scale, sz: 1,
            wobble: i >= 5 ? 0.008 : 0.0,
          });
        }

        for (const st of car.straps) {
          const swing = Math.sin(time * 2.6 + st.phase) * 0.16 + swayAngle * 2.5;
          draw(P.box, tex.white, {
            x: st.x + Math.sin(swing) * 0.14,
            y: 2.05,
            z: st.z,
            rz: swing,
            sx: 0.025, sy: 0.34, sz: 0.025,
            tint: [0.78, 0.76, 0.7],
          });
          draw(P.box, tex.white, {
            x: st.x + Math.sin(swing) * 0.28,
            y: 1.86,
            z: st.z,
            rz: swing,
            sx: 0.11, sy: 0.11, sz: 0.025,
            tint: [0.85, 0.83, 0.75],
          });
        }

        for (const p of car.posters) {
          const swing = Math.sin(time * 1.9 + p.phase) * 0.08;
          draw(P.plane, tex[p.texKey], {
            x: 0, y: 2.34, z: p.z,
            rx: swing,
            sx: 0.62, sy: 0.44, sz: 1,
            tint: carTint,
          });
        }
      }

      const door = world.doors.find((d) => d.carIdx === i);
      if (door) {
        const slideX = door.openAmount * 1.05;
        draw(P.box, tex.door, {
          x: slideX, y: 1.1, z: door.z,
          sx: 1.18, sy: 2.18, sz: 0.08,
          tint: carTint,
        });
      }

      const memo = world.memos.find((m) => m.carIdx === i);
      if (memo) {
        draw(P.plane, tex.memo, {
          x: memo.x, y: memo.y, z: memo.z,
          ry: -Math.PI / 2,
          sx: 0.34, sy: 0.42, sz: 1,
          emissive: memo.read ? 0.12 : 0.32 + Math.sin(time * 4) * 0.1,
        });
      }
    }

    // 12 節車廂五階段漸進詭異異界窗外景色（越往車頭越獵奇恐怖！）
    const curCar = world.cars[playerCarIdx];
    const baseZ = curCar ? (curCar.zStart + curCar.zEnd) * 0.5 : -14;
    const stageKeys = [
      'outsideStage1', // 12號車：深夜無人荒野與「きさらぎ」月台
      'outsideStage1', // 11號車：濃霧無人荒野
      'outsideStage2', // 10號車：血霧朱紅鳥居與青綠鬼火
      'outsideStage2', // 9號車：血霧鳥居加深
      'outsideStage2', // 8號車：血紅鳥居高速掠過
      'outsideStage3', // 7號車：巨眼凝視與慘白千手枯林
      'outsideStage3', // 6號車：血眼千手林逼近
      'outsideStage3', // 5號車：紫紅靈霧巨眼凝視
      'outsideStage4', // 4號車：成排倒吊人影林與浮動鬼臉
      'outsideStage4', // 3號車：倒吊屍海貼窗滑行
      'outsideStage5', // 2號車：活體血肉白骨深淵隧道＋鮮血雷暴
      'outsideStage5', // 1號車：終末血肉地獄與咆哮巨影
    ];
    const outTex = tex[stageKeys[playerCarIdx] || 'outsideStage2'];
    const progress = playerCarIdx / Math.max(1, world.cars.length - 1);
    const scrollSpd = 24 + progress * 34;
    const speedScroll = (time * scrollSpd) % 44;
    const pulseEm = 0.56 + progress * 0.34 + Math.sin(time * (2.2 + progress * 6)) * 0.1 + world.lightningFlash * 0.85;
    const outTint = progress >= 0.65
      ? [1.0, 0.74 - (progress - 0.65) * 0.6, 0.74 - (progress - 0.65) * 0.6]
      : [1.0, 0.92, 0.92];

    for (let k = -2; k <= 2; k++) {
      const pz = baseZ + k * 22 + speedScroll - 22;
      draw(P.plane, outTex, {
        x: -3.85, y: 1.62, z: pz,
        ry: Math.PI / 2,
        sx: 14.0, sy: 5.2, sz: 1,
        tint: outTint,
        emissive: pulseEm,
        wobble: progress >= 0.45 ? 0.018 : 0.0,
      });
      draw(P.plane, outTex, {
        x: 3.85, y: 1.62, z: pz - 11,
        ry: -Math.PI / 2,
        sx: 14.0, sy: 5.2, sz: 1,
        tint: outTint,
        emissive: pulseEm,
        wobble: progress >= 0.45 ? 0.018 : 0.0,
      });
    }

    if (world.windowFlashFace.active) {
      const wf = world.windowFlashFace;
      draw(P.plane, tex.outsideFace, {
        x: wf.side * (CAR_W / 2 + 0.14),
        y: 1.58 + Math.sin(time * 9) * 0.05,
        z: wf.z,
        ry: wf.side < 0 ? Math.PI / 2 : -Math.PI / 2,
        sx: 1.08, sy: 1.08, sz: 1,
        emissive: 1.0,
        wobble: 0.016,
      });
    }
  }

  function getLightFlicker(L, time, car, blackout) {
    if (blackout) return 0.02;
    if (L.dead) return 0.05;
    if (car.redAlert > 0.15) {
      return 0.75 + Math.sin(time * 18 + L.phase) * 0.25;
    }
    const wave = Math.sin(time * (4.5 * L.flickerRate) + L.phase) * Math.sin(time * 13.7 + L.phase * 2.1);
    if (wave > 0.82) return 0.16;
    if (wave < -0.88) return 0.32;
    return 0.88 + Math.sin(time * 2.2 + L.phase) * 0.1;
  }

  function collectActiveLights(world, playerCarIdx, playerZ, time) {
    const candidates = [];
    const blackout = world.blackoutTimer > 0;
    const minC = Math.max(0, playerCarIdx - 1);
    const maxC = Math.min(world.cars.length - 1, playerCarIdx + 1);
    for (let i = minC; i <= maxC; i++) {
      const car = world.cars[i];
      for (const L of car.lights) {
        const power = getLightFlicker(L, time, car, blackout);
        const col = car.redAlert > 0.15 ? [1.18, 0.14, 0.12] : car.def.lightColor;
        candidates.push({
          x: L.x,
          y: L.y - 0.25,
          z: L.z,
          r: col[0] * power * 1.15,
          g: col[1] * power * 1.15,
          b: col[2] * power * 1.15,
          dist: Math.abs(L.z - playerZ),
        });
      }
    }
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates.slice(0, 4);
  }

  return {
    CAR_W,
    CAR_H,
    CAR_LEN,
    GANG_LEN,
    STRIDE,
    CAR_DEFS,
    createWorld,
    getCarIndexAtZ,
    isPlayerInHidingSpot,
    renderWorld,
    collectActiveLights,
  };
})();
