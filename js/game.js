/* =========================================================
   js/game.js — 第一人稱控制、互動系統、HUD 與遊戲主迴圈
   ========================================================= */
(function () {
  const canvas = document.getElementById('glCanvas');
  const grainCanvas = document.getElementById('fx-grain');
  const grainCtx = grainCanvas.getContext('2d');
  const jsLayer = document.getElementById('jumpscare-layer');
  const jsCanvas = document.getElementById('jumpscare-canvas');

  // UI 元素
  const hud = document.getElementById('hud');
  const hudCarCode = document.getElementById('hud-car-code');
  const hudCarName = document.getElementById('hud-car-name');
  const hudObjective = document.getElementById('hud-objective');
  const carPips = document.querySelectorAll('.car-pip');
  const stealthBadge = document.getElementById('stealth-badge');
  const stealthText = document.getElementById('stealth-text');
  const wardSeals = document.querySelectorAll('.ward-seal');
  const barBattery = document.getElementById('bar-battery');
  const barSanity = document.getElementById('bar-sanity');
  const barStamina = document.getElementById('bar-stamina');
  const barNoise = document.getElementById('bar-noise');
  const flashTag = document.getElementById('flashlight-state');
  const crosshair = document.getElementById('crosshair');
  const interactPrompt = document.getElementById('interact-prompt');
  const interactText = document.getElementById('interact-text');
  const subtitleBox = document.getElementById('subtitle-box');
  const subtitleJp = document.getElementById('subtitle-jp');
  const subtitleZh = document.getElementById('subtitle-zh');
  const fxBlood = document.getElementById('fx-blood');
  const fxSanity = document.getElementById('fx-sanity');

  const titleScreen = document.getElementById('title-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const pauseCarInfo = document.getElementById('pause-car-info');
  const deathScreen = document.getElementById('death-screen');
  const deathTitle = document.getElementById('death-title');
  const deathReason = document.getElementById('death-reason');
  const deathTip = document.getElementById('death-tip');
  const victoryScreen = document.getElementById('victory-screen');
  const victoryStats = document.getElementById('victory-stats');
  const memoModal = document.getElementById('memo-modal');
  const memoTitle = document.getElementById('memo-title');
  const memoBody = document.getElementById('memo-body');
  const bestiaryModal = document.getElementById('bestiary-modal');
  const bestiaryGrid = document.getElementById('bestiary-grid');
  const detailPortrait = document.getElementById('detail-portrait');
  const detailCar = document.getElementById('detail-car');
  const detailDanger = document.getElementById('detail-danger');
  const detailName = document.getElementById('detail-name');
  const detailJp = document.getElementById('detail-jp');
  const detailLore = document.getElementById('detail-lore');
  const detailTip = document.getElementById('detail-tip');
  const detailRackTip = document.getElementById('detail-rack-tip');
  const btnBestiary = document.getElementById('btn-bestiary');
  const btnToggleExpr = document.getElementById('btn-toggle-expr');
  const btnPlaySfx = document.getElementById('btn-play-sfx');

  const optAudio = document.getElementById('opt-audio');
  const optTouch = document.getElementById('opt-touch');
  const optSens = document.getElementById('opt-sens');
  const mobileControls = document.getElementById('mobile-controls');
  const joyZone = document.getElementById('touch-joy-zone');
  const joyBase = document.getElementById('touch-joy-base');
  const joyKnob = document.getElementById('touch-joy-knob');
  const btnMobCrouch = document.getElementById('btn-mob-crouch');
  const btnMobRack = document.getElementById('btn-mob-rack');
  const btnMobFlash = document.getElementById('btn-mob-flash');
  const btnMobInteract = document.getElementById('btn-mob-interact');
  const btnHudPause = document.getElementById('btn-hud-pause');
  const btnHudHome = document.getElementById('btn-hud-home');
  const pillSprint = document.getElementById('pill-sprint');
  const pillCrouch = document.getElementById('pill-crouch');
  const pillRack = document.getElementById('pill-rack');
  const pillFlash = document.getElementById('pill-flash');

  // 自動偵測觸控裝置（手機／平板自動開啟觸控搖桿）
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 860);
  if (optTouch) optTouch.checked = isTouchDevice;

  // 預先喚醒瀏覽器語音列表，確保日文女聲廣播就緒
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.getVoices(); } catch (_) {}
  }

  // 初始化引擎、非同步載入 Nano Banana 高解析寫實貼圖、世界與音效
  const engine = Engine3D.createEngine(canvas);
  const audio = HorrorAudio.createAudio();
  const btnStart = document.getElementById('btn-start');
  let textures = null;
  let canvases = null;
  let assetsReady = false;

  const btnStartLabel = btnStart.querySelector('.btn-label') || btnStart;
  btnStart.disabled = true;
  btnStartLabel.textContent = '載入寫實恐怖素材中……';
  btnBestiary.disabled = true;

  const BESTIARY_ENTRIES = [
    {
      id: 'hangingHead',
      name: '吊革の首',
      jp: 'つりかわのくび',
      cars: '12 號車、9 號車',
      danger: '★★☆☆☆',
      normalKey: 'hangingHead',
      altKey: 'hangingHead_snap',
      lore: '纏繞在老舊電車吊環上的慘白腐敗首級，隨車身搖晃低聲啃咬空氣。平常翻著白眼假裝死物，一旦有活人靠近就會猛然睜開血瞳張口咬來。',
      tip: '避開垂吊的那一側走道，或按【空白鍵】蹲低從正下方鑽過去。',
      rack: '置物欄杆評級：○ 可安全從旁爬行（但會與首級近距離對望）',
      sfx: () => audio.playWhisper(0),
    },
    {
      id: 'doppelganger',
      name: '鏡面替身「微笑的自己」',
      jp: 'かがみのドッペルゲンガー',
      cars: '11 號車、5 號車',
      danger: '★★★☆☆',
      normalKey: 'doppelganger',
      altKey: 'doppelganger_scream',
      lore: '雙臂異常拉長至膝下、頸部劇烈歪折的詭異人影，死白臉頰嵌滿碎鏡、漆黑空洞眼眶滲出暗紅血痕。牠會完全左右相反地模仿你的一舉一動——你蹲下牠就蹲下，連你爬上置物欄杆牠都會在對面欄杆歪頭笑著陪你爬行。',
      tip: '伴隨碎鏡聲靠近時，按【右鍵】關手電筒並貼靠側邊（或爬上欄杆）與牠錯身，別在走道中央開燈直衝。',
      rack: '置物欄杆評級：△ 可安全錯身，但牠會爬上對側欄杆同步盯著你',
      sfx: () => audio.playMirrorCrack(),
    },
    {
      id: 'slitMouth',
      name: '裂口女・口裂け乗客',
      jp: 'くちさけじょうきゃく',
      cars: '10 號車',
      danger: '★★★★☆',
      normalKey: 'slitMouth',
      altKey: 'slitMouth_scream',
      lore: '身穿破爛暗紅血衣、雙臂瘦長且斷頸歪折的極端獵奇女鬼。不只死白臉龐上有撕裂至耳後的誇張巨口與滲血黑洞雙眼，連腹部正中央都裂開一張滿是尖牙的血盆腹口，雙手更拖著一把跟身體一樣高的超巨型血鏽鐵剪在車廂走道徘徊！',
      tip: '聽到剪刀摩擦聲靠近時，立刻按【右鍵】關閉手電筒並按【空白鍵】蹲進門邊暗處，等她背對走遠再前進。',
      rack: '置物欄杆評級：◎ 極推薦！關掉手電筒爬上欄杆，她只會在你腳下徘徊',
      sfx: () => audio.playScissorScrape(0.85),
    },
    {
      id: 'payphone',
      name: '受話器怨霊「もしもし」',
      jp: 'じゅわきのおんりょう',
      cars: '9 號車、4 號車',
      danger: '★★★★☆',
      normalKey: 'payphone',
      altKey: 'payphone_scream',
      lore: '昭和老式黑電話與車廂通報機血肉融合而成的獵奇怨靈，黑色捲線從喉嚨爆出。黑暗中響起刺耳電話鈴後，牠會無聲貼在你正後方低語：「喂喂……我現在就在你正後方……」。',
      tip: '聽到電話鈴響時【絕對不要轉身回頭看】！保持面向前方走 3 秒鐘，牠就會掛斷消失。',
      rack: '置物欄杆評級：△ 就算在欄杆上也不可回頭直視身後的牠',
      sfx: () => audio.playPhoneRing(),
    },
    {
      id: 'spiderWoman',
      name: '逆さ蜘蛛女',
      jp: 'さかさくもおんな',
      cars: '8 號車',
      danger: '★★★★☆',
      normalKey: 'spiderWoman',
      altKey: 'spiderWoman_scream',
      lore: '關節反折成六條細長蜘蛛肢體、長髮垂落且生有六顆血眼的倒吊女屍。她緊貼在車廂天花板橫桿上爬行，只捕捉在血紅閃光中移動或抬頭張望的獵物。',
      tip: '車廂燈光轉為血紅色並響起骨裂聲時，立刻鬆開方向鍵【完全靜止並低頭看地板】，等綠光恢復再前行。',
      rack: '置物欄杆評級：✕ 嚴禁攀爬！她就住在天花板上，爬上去會直接撲臉嚇跌！',
      sfx: () => audio.playBoneCrack(),
    },
    {
      id: 'mother',
      name: '縫合喪母「搖籃的哭聲」',
      jp: 'ほうごうのもはは',
      cars: '7 號車、3 號車',
      danger: '★★★☆☆',
      normalKey: 'mother',
      altKey: 'mother_scream',
      lore: '斷頸劇烈側折、枯骨長指緊抱血布包的黑衣亡母，異常死白的臉上嘴唇被粗黑線縫死，漆黑空洞雙眼不斷滲流鮮血，邊搖晃懷抱邊低哼走音的日本搖籃曲。',
      tip: '聽到陰森八音盒搖籃曲與低泣聲時，經過她身邊務必按【右鍵】關手電筒並放輕腳步，切勿吵醒懷中布包。',
      rack: '置物欄杆評級：◎ 推薦！關燈安靜從頭頂欄杆爬過即可不驚動孩子',
      sfx: () => { audio.playLullabyNote(0); setTimeout(() => audio.playBabyCry(), 280); },
    },
    {
      id: 'hyakume',
      name: '百目坊主・凝視の塊',
      jp: 'ひゃくめぼうず',
      cars: '6 號車',
      danger: '★★★★☆',
      normalKey: 'hyakume',
      altKey: 'hyakumeClosed',
      lore: '從車廂地板增生而出的巨大腐肉柱，全身鑲滿二十餘顆濕潤轉動的血絲人眼與一顆泣血巨眼。任何與牠四目相交的乘客，理智都會瞬間被凝視碾碎。',
      tip: '全程將視角偏向地板或側邊車壁【切勿直視】，趁牠發出黏液眨眼聲閉眼時貼空側繞行。',
      rack: '置物欄杆評級：○ 可從空側欄杆繞過，但一樣不可直視開著的巨眼',
      sfx: () => audio.playWetBlink(),
    },
    {
      id: 'clockman',
      name: '顔面古鐘「時間喰い 0:44」',
      jp: 'じかんぐい・れいじよんじゅうよんふん',
      cars: '5 號車、2 號車',
      danger: '★★★★☆',
      normalKey: 'clockman',
      altKey: 'clockman_toll',
      lore: '身穿破敗舊站長大衣的高瘦怪人，整顆頭是裂開滲血的車站老掛鐘，指針永遠指向「0:44」。當深沉古鐘響起，整節車廂的時間會被凝滯扭曲。',
      tip: '聽到深沉鐘聲「ゴーーーン」且畫面變為金紅色時，立刻【停下腳步靜止 2 秒】即可安全度過。',
      rack: '置物欄杆評級：○ 鐘聲響起時在欄杆上同樣停住 2 秒即可',
      sfx: () => audio.playClockToll(),
    },
    {
      id: 'rokuro',
      name: '轆轤首の和服女屍',
      jp: 'ろくろくび',
      cars: '4 號車',
      danger: '★★★☆☆',
      normalKey: 'rokuroHead',
      altKey: 'rokuroHead_snap',
      lore: '端坐在長椅上塗著龜裂白粉與漆黑お歯黒（黑齒）的喪服女屍，青筋暴起的脖子能伸長至對面車壁，像巨蛇般橫掃整條走道撕咬站立的乘客。',
      tip: '全程按【空白鍵】蹲下躲避高掃長頸；遇低掃頭顱時抓準牠縮回座椅的空檔鑽過去。',
      rack: '置物欄杆評級：◎ 絕佳！直接爬上置物欄杆從她們長頸正上方俯視爬過',
      sfx: () => audio.playMonsterShriek(),
    },
    {
      id: 'faceless',
      name: '空洞畸形通勤群',
      jp: 'くうどうのつうきんぐん',
      cars: '3 號車',
      danger: '★★★☆☆',
      normalKey: 'faceless',
      altKey: 'facelessAwake',
      lore: '彷彿永遠下不了班的畸形死白上班族，細長枯爪垂過大腿、內翻瘦腿歪頭晃動，雙眼只剩滲血的漆黑空洞。一旦聽到急促腳步聲或遭碰撞，下顎便會猛然裂開撲來。',
      tip: '嚴禁奔跑！按【空白鍵】蹲下無聲慢行，從他們之間的縫隙小心穿梭。',
      rack: '置物欄杆評級：◎ 絕佳！可爬上置物欄杆俯瞰整片無面人海頭頂爬行',
      sfx: () => audio.playWhisper(-0.7),
    },
    {
      id: 'conductor',
      name: '腐敗車掌',
      jp: 'ふはいしゃしょう',
      cars: '3 號車',
      danger: '★★★★☆',
      normalKey: 'conductor',
      altKey: 'conductor_scream',
      lore: '頭戴舊式鐵道大盤帽、臉部塌陷成深不見底血腥黑洞的亡靈車掌。他在人海中不斷喀嚓按著生鏽剪票器，專獵未持車票卻發出聲響的活人乘客。',
      tip: '聽到剪票器喀嚓聲靠近時，按【右鍵】關燈並蹲進側邊暗處凹槽等他走過。',
      rack: '置物欄杆評級：◎ 極推薦！在置物欄杆上俯視車掌在腳下查票',
      sfx: () => audio.playTicketClick(0.95),
    },
    {
      id: 'amalgam',
      name: '餓鬼の肉塊',
      jp: 'がきのにくかい',
      cars: '2 號車 → 1 號車門外',
      danger: '★★★★★',
      normalKey: 'amalgam',
      altKey: 'amalgam',
      lore: '凝聚了歷代無法下車乘客怨念的巨大血肉骸骨集合體，無數尖叫骷髏與慘白手臂從暴露肋骨間狂亂伸出。牠會撞碎 2 號車後門，將你一路逼向車頭駕駛室。',
      tip: '進入 2 號車立刻按住【Shift】全力衝刺閃避翻倒座椅，衝進 1 號車駕駛室並拉下緊急煞車！',
      rack: '置物欄杆評級：△ 可用來越過傾倒座椅，但肉塊仍會持續緊追',
      sfx: () => audio.playMonsterRoar(),
    },
  ];

  let selectedBestiaryIdx = 0;
  let bestiaryAltExpr = false;
  let bestiaryBuilt = false;

  function renderBestiaryPortrait() {
    if (!canvases) return;
    const entry = BESTIARY_ENTRIES[selectedBestiaryIdx];
    const key = bestiaryAltExpr ? entry.altKey : entry.normalKey;
    const src = canvases[key] || canvases[entry.normalKey];
    const ctx = detailPortrait.getContext('2d');
    ctx.clearRect(0, 0, detailPortrait.width, detailPortrait.height);
    if (src) {
      ctx.drawImage(src, 0, 0, detailPortrait.width, detailPortrait.height);
    }
    btnToggleExpr.textContent = bestiaryAltExpr ? '切回平靜表情' : '切換狂暴表情';
  }

  function selectBestiary(idx) {
    selectedBestiaryIdx = idx;
    bestiaryAltExpr = false;
    const entry = BESTIARY_ENTRIES[idx];
    detailCar.textContent = `出沒：${entry.cars}`;
    detailDanger.textContent = `危險度：${entry.danger}`;
    detailName.textContent = entry.name;
    detailJp.textContent = entry.jp;
    detailLore.textContent = entry.lore;
    detailTip.textContent = entry.tip;
    detailRackTip.textContent = entry.rack;

    bestiaryGrid.querySelectorAll('.bestiary-card').forEach((card, cIdx) => {
      card.classList.toggle('active', cIdx === idx);
    });
    renderBestiaryPortrait();
  }

  function buildBestiaryGrid() {
    if (bestiaryBuilt || !canvases) return;
    bestiaryBuilt = true;
    bestiaryGrid.innerHTML = '';
    BESTIARY_ENTRIES.forEach((entry, idx) => {
      const card = document.createElement('div');
      card.className = 'bestiary-card';
      const thumb = document.createElement('canvas');
      thumb.className = 'bestiary-thumb';
      thumb.width = 160;
      thumb.height = 160;
      const tctx = thumb.getContext('2d');
      const src = canvases[entry.normalKey];
      if (src) tctx.drawImage(src, 0, 0, 160, 160);

      const carTag = document.createElement('div');
      carTag.className = 'bestiary-card-car';
      carTag.textContent = entry.cars.split('、')[0];

      const title = document.createElement('div');
      title.className = 'bestiary-card-name';
      title.textContent = entry.name;

      card.appendChild(thumb);
      card.appendChild(carTag);
      card.appendChild(title);
      card.addEventListener('click', () => selectBestiary(idx));
      bestiaryGrid.appendChild(card);
    });
    selectBestiary(0);
  }

  function openBestiary() {
    if (!assetsReady) return;
    audio.init();
    audio.setEnabled(optAudio.checked);
    buildBestiaryGrid();
    bestiaryModal.classList.remove('hidden');
  }

  function closeBestiary() {
    bestiaryModal.classList.add('hidden');
  }

  btnBestiary.addEventListener('click', openBestiary);
  document.getElementById('btn-close-bestiary').addEventListener('click', closeBestiary);
  btnToggleExpr.addEventListener('click', () => {
    bestiaryAltExpr = !bestiaryAltExpr;
    renderBestiaryPortrait();
  });
  btnPlaySfx.addEventListener('click', () => {
    audio.init();
    audio.setEnabled(optAudio.checked);
    const entry = BESTIARY_ENTRIES[selectedBestiaryIdx];
    if (entry && entry.sfx) entry.sfx();
  });

  TexGen.loadAll(engine).then((res) => {
    textures = res.textures;
    canvases = res.canvases;
    assetsReady = true;
    btnStart.disabled = false;
    btnStartLabel.textContent = '踏入 12 號車廂（開始遊戲）';
    btnBestiary.disabled = false;
  });

  let world = TrainWorld.createWorld();
  let monsters = MonsterSystem.createMonsters(world);

  // 遊戲狀態：title | playing | paused | memo | jumpscare | dead | victory
  let state = 'title';
  let elapsed = 0;
  let playTime = 0;
  let deathCount = 0;
  let mouseSens = 1.0;
  let windowScareDone = false;

  // 字幕計時器
  let subTimer = 0;
  function showSubtitle(jp, zh, dur = 4.2) {
    subtitleJp.textContent = jp || '';
    subtitleZh.textContent = zh || '';
    subtitleBox.classList.remove('hidden');
    subTimer = dur;
  }

  // 跳嚇資料（lethal = false 時為鎮魂御守碎裂保命驚嚇！）
  let jsData = { key: 'slitMouth', timer: 0, reason: '', tip: '', lethal: true };
  let horrorEventTimer = 6.5;
  let paTimer = 11.0;
  let paIdx = 0;

  // 禮貌服務乘客、但語氣與內容令人毛骨悚然的列車廣播小姐（對應真實女聲 WAV pa_0 ~ pa_7！）
  const PA_ANNOUNCEMENTS = [
    {
      idx: 0,
      sub: '【車內廣播小姐】各位旅客您好，歡迎搭乘深夜十二節編組、開往如月站的末班列車。本車門即將關閉，請保持微笑，切勿回頭張望，祝您有個永不結束的夜晚。',
    },
    {
      idx: 1,
      sub: '【車內廣播小姐】提醒各位貴賓，若在走道遇見與您長得一模一樣、歪著脖子微笑的乘客，請禮貌關閉手電筒從旁邊繞過，謝謝您的配合。',
    },
    {
      idx: 2,
      sub: '【車內廣播小姐】貼心服務通知：您正後方不到兩公尺處，有位忘記帶臉的貴賓正盯著您的後頸……請保持微笑往前走，千萬不要回頭喔。',
    },
    {
      idx: 3,
      sub: '【車內廣播小姐】各位旅客請留意，頂部置物欄杆可供躲避地面的不禮貌乘客，但請絕對不要在 8 號車攀爬，以免打擾天花板上的小姐休息。',
    },
    {
      idx: 4,
      sub: '【車內廣播小姐】溫馨提醒：本列車部分乘客對光線極度敏感。若聽見剪刀摩擦聲或搖籃曲，請立即關閉手電筒並放輕腳步，感謝體諒。',
    },
    {
      idx: 5,
      sub: '【車內廣播小姐】親愛的旅客您好，請隨時清點隨身物品、手指數量，以及您的「臉」是否仍在正確位置。遺失的身體部位，本公司恕不負責。',
    },
    {
      idx: 6,
      sub: '【車內廣播小姐】列車即將通過零時四十四分區間，若聽見深沉古鐘聲響起，請全車旅客配合原地靜止兩秒，以免時間被車掌吞噬。',
    },
    {
      idx: 7,
      sub: '【車內廣播小姐】列車長即將前來驗票，若您仍希望保留原本的頭顱與四肢，請關燈安靜等候。欲下車的旅客，請設法活著前往 1 號車駕駛室。',
    },
  ];

  function triggerTrainPA(customIdx = null) {
    const pickIdx = customIdx !== null ? customIdx : (1 + (paIdx++ % (PA_ANNOUNCEMENTS.length - 1)));
    const item = PA_ANNOUNCEMENTS[pickIdx % PA_ANNOUNCEMENTS.length];
    audio.playTrainAnnouncement(item.idx);
    showSubtitle('📢 車內廣播中…', item.sub, 7.8);
  }

  // 玩家狀態
  const player = {
    x: 0,
    z: -1.6,
    eyeY: 1.62,
    yaw: 0, // 0 = 面朝 -Z（車頭方向！）
    pitch: 0,
    fx: 0, fy: 0, fz: -1,
    crouching: false,
    onRack: false,
    rackSide: -1, // -1 左欄杆, +1 右欄杆
    wards: 3,
    invulnTimer: 0,
    flashOn: true,
    battery: 100,
    sanity: 100,
    stamina: 100,
    noise: 0,
    moveSpeed: 0,
    bobPhase: 0,
    stepTimer: 0,
    carIdx: 0,
    danger: 0,
  };

  function updateWardHUD() {
    wardSeals.forEach((el, idx) => {
      if (idx < player.wards) el.classList.remove('broken');
      else el.classList.add('broken');
    });
  }

  // 輸入狀態（鍵盤＋滑鼠＋手機雙指觸控搖桿與滑動轉視角）
  const keys = {};
  let mouseDownLeft = false;
  let interactHolding = false;
  let activeTarget = null;
  const touchState = {
    joyId: null,
    joyX: 0, // -1..1
    joyY: 0, // -1..1 (負=往前推)
    joyMag: 0,
    lookId: null,
    lookLastX: 0,
    lookLastY: 0,
  };

  function syncTouchUI() {
    if (!mobileControls) return;
    const show = !!(optTouch && optTouch.checked);
    mobileControls.classList.toggle('hidden', !show);
  }

  function updateJoystickVisual(nx, ny, mag) {
    const maxPx = 38;
    joyKnob.style.transform = `translate(${nx * maxPx}px, ${ny * maxPx}px)`;
    joyBase.classList.toggle('sprinting', mag >= 0.78);
  }

  if (joyZone) {
    joyZone.addEventListener('touchstart', (e) => {
      if (state !== 'playing') return;
      e.preventDefault();
      e.stopPropagation();
      const t = e.changedTouches[0];
      touchState.joyId = t.identifier;
      handleJoyMove(t);
    }, { passive: false });

    joyZone.addEventListener('touchmove', (e) => {
      if (state !== 'playing') return;
      e.preventDefault();
      e.stopPropagation();
      for (const t of e.changedTouches) {
        if (t.identifier === touchState.joyId) handleJoyMove(t);
      }
    }, { passive: false });

    const endJoy = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === touchState.joyId) {
          touchState.joyId = null;
          touchState.joyX = 0;
          touchState.joyY = 0;
          touchState.joyMag = 0;
          updateJoystickVisual(0, 0, 0);
        }
      }
    };
    joyZone.addEventListener('touchend', endJoy);
    joyZone.addEventListener('touchcancel', endJoy);
  }

  function handleJoyMove(t) {
    const rect = joyBase.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.44;
    let dx = (t.clientX - cx) / maxR;
    let dy = (t.clientY - cy) / maxR;
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    touchState.joyX = dx;
    touchState.joyY = dy;
    touchState.joyMag = Math.min(1, mag);
    updateJoystickVisual(dx, dy, touchState.joyMag);
  }

  // 右半畫面觸控滑動 360° 環顧視角
  canvas.addEventListener('touchstart', (e) => {
    if (state !== 'playing') return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (touchState.lookId === null && t.identifier !== touchState.joyId) {
        touchState.lookId = t.identifier;
        touchState.lookLastX = t.clientX;
        touchState.lookLastY = t.clientY;
        break;
      }
    }
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    if (state !== 'playing') return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === touchState.lookId) {
        const dx = t.clientX - touchState.lookLastX;
        const dy = t.clientY - touchState.lookLastY;
        player.yaw -= dx * 0.0055 * mouseSens;
        player.pitch = M3.clamp(player.pitch - dy * 0.0048 * mouseSens, -1.25, 1.25);
        touchState.lookLastX = t.clientX;
        touchState.lookLastY = t.clientY;
      }
    }
  }, { passive: false });

  const endLook = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === touchState.lookId) touchState.lookId = null;
    }
  };
  canvas.addEventListener('touchend', endLook);
  canvas.addEventListener('touchcancel', endLook);

  // 手機專屬觸控按鈕事件
  if (btnMobCrouch) {
    btnMobCrouch.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state !== 'playing') return;
      if (player.onRack) dropFromRack();
      else player.crouching = !player.crouching;
    });
  }
  if (btnMobRack) {
    btnMobRack.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state !== 'playing') return;
      toggleRackClimb();
    });
  }
  if (btnMobFlash) {
    btnMobFlash.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state !== 'playing') return;
      toggleFlashlight();
    });
  }
  if (btnMobInteract) {
    btnMobInteract.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state !== 'playing') return;
      tryTapInteract();
    });
  }
  if (btnHudPause) {
    btnHudPause.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state === 'playing') pauseGame();
    });
  }
  if (btnHudHome) {
    btnHudHome.addEventListener('click', (e) => {
      e.stopPropagation();
      returnToHome();
    });
  }

  function resetPlayerToCar(carIdx) {
    const car = world.cars[carIdx];
    player.x = 0;
    player.z = car.zStart - 1.5;
    player.eyeY = 1.62;
    player.yaw = 0;
    player.pitch = -0.02;
    player.crouching = false;
    player.onRack = false;
    player.wards = 3;
    player.invulnTimer = 0;
    player.flashOn = car.num !== 10 && car.num !== 7;
    player.battery = 100;
    player.sanity = Math.max(85, player.sanity);
    player.stamina = 100;
    player.noise = 0;
    player.carIdx = carIdx;
    player.danger = 0;
    horrorEventTimer = 6.0;
    updateWardHUD();

    // 確保先前車門已開啟、本車門恢復關閉（若非車頭）
    for (const d of world.doors) {
      if (d.carIdx < carIdx) {
        d.isOpen = true;
        d.openAmount = 1;
      } else if (d.carIdx === carIdx) {
        d.isOpen = false;
        d.openAmount = 0;
        d.progress = 0;
      }
    }
    if (car.isCab) {
      world.brake.progress = 0;
      world.brake.pulled = false;
    }

    MonsterSystem.resetCarMonsters(monsters, world, carIdx);
    // 若在 1 號車重試，讓 2 號車肉塊卡在門外撞門維持緊張氣氛
    if (car.isCab) {
      const am = monsters.find((m) => m.type === 'amalgam');
      if (am) {
        am.active = true;
        am.cabTimer = 0;
        am.z = car.zStart + 1.1;
      }
    }
    updateCarHUD(carIdx);
  }

  function fullRestart() {
    world = TrainWorld.createWorld();
    monsters = MonsterSystem.createMonsters(world);
    playTime = 0;
    deathCount = 0;
    windowScareDone = false;
    player.battery = 100;
    player.sanity = 100;
    resetPlayerToCar(0);
    player.flashOn = true;
    showSubtitle(world.cars[0].def.enterJp, world.cars[0].def.enterZh, 6.0);
  }

  function updateCarHUD(carIdx) {
    const car = world.cars[carIdx];
    hudCarCode.textContent = `${car.num}号車`;
    hudCarName.textContent = car.def.name;
    if (car.num === 1) {
      hudObjective.textContent = '緊急目標：跑向最前方控制台，按【左鍵 / E】拉下緊急煞車！';
    } else if (car.num === 2) {
      hudObjective.textContent = '緊急目標：按住 [Shift] 衝刺閃避障礙，逃進 1 號車駕駛室！';
    } else {
      hudObjective.textContent = `目標：躲避妖魔前往車頭（剩餘 ${car.num - 1} 節車廂）`;
    }

    carPips.forEach((pip) => {
      const cNum = Number(pip.dataset.car);
      pip.classList.remove('active', 'cleared');
      if (cNum === car.num) pip.classList.add('active');
      else if (cNum > car.num) pip.classList.add('cleared');
    });
  }

  /* ---------------- 輸入事件綁定 ---------------- */
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    keys[code] = true;

    if (!bestiaryModal.classList.contains('hidden')) {
      if (code === 'Escape') {
        e.preventDefault();
        closeBestiary();
      }
      return;
    }

    if (state === 'memo') {
      if (code === 'KeyE' || code === 'Space' || code === 'Escape') {
        e.preventDefault();
        closeMemo();
      }
      return;
    }

    if (state === 'playing') {
      if (code === 'KeyF') {
        toggleFlashlight();
      } else if (code === 'KeyQ') {
        toggleRackClimb();
      } else if (code === 'Space' || code === 'KeyC') {
        e.preventDefault();
        if (player.onRack) {
          dropFromRack();
        } else {
          player.crouching = !player.crouching;
        }
      } else if (code === 'Escape') {
        pauseGame();
      } else if (code === 'KeyH') {
        returnToHome();
      } else if (code === 'KeyE') {
        tryTapInteract();
      }
    } else if (state === 'paused' && code === 'Escape') {
      resumeGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyE') {
      interactHolding = false;
    }
  });

  let lastMouseX = 0, lastMouseY = 0;
  window.addEventListener('mousemove', (e) => {
    if (state !== 'playing') return;
    if (document.pointerLockElement === canvas) {
      player.yaw -= e.movementX * 0.0022 * mouseSens;
      player.pitch = M3.clamp(player.pitch - e.movementY * 0.0020 * mouseSens, -1.25, 1.25);
    } else if (mouseDownLeft) {
      // 若瀏覽器未鎖定游標，支援按住拖曳轉動視角
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      player.yaw -= dx * 0.004 * mouseSens;
      player.pitch = M3.clamp(player.pitch - dy * 0.0035 * mouseSens, -1.25, 1.25);
    }
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });

  function safeRequestPointerLock() {
    try {
      if (canvas.requestPointerLock) {
        const res = canvas.requestPointerLock();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      }
    } catch (_) {}
  }

  canvas.addEventListener('mousedown', (e) => {
    if (state !== 'playing') return;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    if (document.pointerLockElement !== canvas) {
      safeRequestPointerLock();
    }
    if (e.button === 0) {
      mouseDownLeft = true;
      interactHolding = true;
      tryTapInteract();
    } else if (e.button === 2) {
      toggleFlashlight();
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      mouseDownLeft = false;
      if (!keys['KeyE']) interactHolding = false;
    }
  });

  window.addEventListener('contextmenu', (e) => e.preventDefault());

  document.addEventListener('pointerlockchange', () => {
    if (state === 'playing' && document.pointerLockElement !== canvas) {
      // 玩家按 ESC 釋放滑鼠時自動暫停，避免被怪物偷襲
      pauseGame();
    }
  });

  function toggleFlashlight() {
    if (player.battery <= 2 && !player.flashOn) return;
    player.flashOn = !player.flashOn;
    audio.playFlashlightClick();
  }

  function canClimbRackHere() {
    const car = world.cars[player.carIdx];
    if (!car || car.isCab) return 0;
    if (player.z > car.zStart - 1.3 || player.z < car.zEnd + 1.3) return 0;
    if (player.x <= -0.58) return -1;
    if (player.x >= 0.58) return 1;
    return 0;
  }

  function toggleRackClimb() {
    if (player.onRack) {
      dropFromRack();
      return;
    }
    const side = canClimbRackHere();
    if (side !== 0) {
      player.onRack = true;
      player.rackSide = side;
      player.crouching = false;
      player.x = side * 1.40;
      audio.playRackCreak();
      showSubtitle('「ギシッ……ギシッ……」', '已爬上頂部置物欄杆！可沿欄杆爬行並俯視地面妖魔（按 Q 或空白鍵跳下）', 3.0);
    } else {
      showSubtitle('', '請靠近左側或右側座椅旁邊，再按 [Q] 爬上置物欄杆！', 2.0);
    }
  }

  function dropFromRack() {
    if (!player.onRack) return;
    player.onRack = false;
    player.x = player.rackSide * 0.85;
    audio.playFootstep(false, false);
  }

  /* ---------------- UI 按鈕事件 ---------------- */
  optAudio.addEventListener('change', () => audio.setEnabled(optAudio.checked));
  if (optTouch) optTouch.addEventListener('change', syncTouchUI);
  optSens.addEventListener('input', () => { mouseSens = parseFloat(optSens.value) || 1.0; });

  // 剛開首頁時一觸碰畫面就先歡迎播報一次，點開始遊戲更是立刻播報！
  let titleGreeted = false;
  titleScreen.addEventListener('pointerdown', (e) => {
    if (titleGreeted || state !== 'title') return;
    if (e.target && e.target.closest && e.target.closest('#btn-start, #btn-test-pa, #btn-bestiary')) return;
    titleGreeted = true;
    audio.init();
    audio.setEnabled(optAudio.checked);
    audio.playTrainAnnouncement(0);
  });

  document.getElementById('btn-start').addEventListener('click', () => {
    if (!assetsReady) return;
    titleGreeted = true;
    audio.init();
    audio.setEnabled(optAudio.checked);
    audio.unlockSpeech();
    mouseSens = parseFloat(optSens.value) || 1.0;
    fullRestart();
    titleScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    syncTouchUI();
    state = 'playing';
    paTimer = 17.5;
    // 剛踏入 12 號車廂立刻播放廣播小姐開場歡迎詞（真實女聲 WAV！）
    triggerTrainPA(0);
    if (!(optTouch && optTouch.checked)) safeRequestPointerLock();
  });

  let testPaCursor = 0;
  document.getElementById('btn-test-pa').addEventListener('click', () => {
    titleGreeted = true;
    audio.init();
    audio.setEnabled(optAudio.checked);
    audio.playTrainAnnouncement(testPaCursor++ % PA_ANNOUNCEMENTS.length);
  });

  function returnToHome() {
    audio.stopSpeech();
    if (document.pointerLockElement) document.exitPointerLock();
    state = 'title';
    interactHolding = false;
    pauseScreen.classList.add('hidden');
    deathScreen.classList.add('hidden');
    victoryScreen.classList.add('hidden');
    memoModal.classList.add('hidden');
    jsLayer.classList.add('hidden');
    hud.classList.add('hidden');
    titleScreen.classList.remove('hidden');
  }

  document.getElementById('btn-home-pause').addEventListener('click', returnToHome);
  document.getElementById('btn-home-death').addEventListener('click', returnToHome);
  document.getElementById('btn-home-victory').addEventListener('click', returnToHome);

  document.getElementById('btn-resume').addEventListener('click', resumeGame);
  document.getElementById('btn-retry-car-pause').addEventListener('click', () => {
    resetPlayerToCar(player.carIdx);
    resumeGame();
  });
  document.getElementById('btn-restart-pause').addEventListener('click', () => {
    fullRestart();
    resumeGame();
  });

  document.getElementById('btn-retry-car').addEventListener('click', () => {
    deathScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    resetPlayerToCar(player.carIdx);
    state = 'playing';
    const def = world.cars[player.carIdx].def;
    showSubtitle(def.enterJp, def.enterZh, 4.5);
    safeRequestPointerLock();
  });

  document.getElementById('btn-restart-all').addEventListener('click', () => {
    deathScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    fullRestart();
    state = 'playing';
    safeRequestPointerLock();
  });

  document.getElementById('btn-play-again').addEventListener('click', () => {
    victoryScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    fullRestart();
    state = 'playing';
    safeRequestPointerLock();
  });

  document.getElementById('btn-close-memo').addEventListener('click', closeMemo);

  function pauseGame() {
    if (state !== 'playing') return;
    state = 'paused';
    interactHolding = false;
    const car = world.cars[player.carIdx];
    pauseCarInfo.textContent = `目前位置：${car.num} 號車【${car.def.name}】`;
    pauseScreen.classList.remove('hidden');
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function resumeGame() {
    if (state !== 'paused') return;
    pauseScreen.classList.add('hidden');
    state = 'playing';
    safeRequestPointerLock();
  }

  function openMemo(memo) {
    memo.read = true;
    state = 'memo';
    interactHolding = false;
    memoTitle.textContent = memo.title;
    memoBody.textContent = memo.body;
    memoModal.classList.remove('hidden');
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function closeMemo() {
    memoModal.classList.add('hidden');
    state = 'playing';
    safeRequestPointerLock();
  }

  function handleMonsterHit(monster, monsterKey, reason, tip) {
    if (state !== 'playing' || player.invulnTimer > 0) return;

    // 鎮魂御守保命驚嚇機制：前 3 次遭撲襲會爆發極致近臉驚嚇＋震退怪物逃脫！
    if (player.wards > 0) {
      player.wards--;
      updateWardHUD();
      player.invulnTimer = 3.4;
      player.stamina = 100;
      if (monster) {
        monster.chasing = false;
        monster.aggro = 0;
        monster.alert = 0;
        monster.stunTimer = 3.2;
        if (monster.type === 'amalgam') {
          monster.z += 4.8; // 將肉塊震退拉開距離
          monster.cabTimer = Math.max(0, monster.cabTimer - 12);
        }
      }
      state = 'jumpscare';
      interactHolding = false;
      jsData = { key: monsterKey, timer: 0, reason, tip, lethal: false };
      jsLayer.classList.remove('hidden');
      audio.playWardBreak();
      return;
    }

    // 御守耗盡才真正死亡
    deathCount++;
    state = 'jumpscare';
    interactHolding = false;
    jsData = { key: monsterKey, timer: 0, reason, tip, lethal: true };
    hud.classList.add('hidden');
    jsLayer.classList.remove('hidden');
    if (document.pointerLockElement) document.exitPointerLock();
    audio.playJumpscare();
  }

  function triggerVictory() {
    state = 'victory';
    interactHolding = false;
    hud.classList.add('hidden');
    audio.playBrakeScreech();
    if (document.pointerLockElement) document.exitPointerLock();

    const mins = Math.floor(playTime / 60);
    const secs = Math.floor(playTime % 60).toString().padStart(2, '0');
    let rank = 'S';
    if (deathCount >= 4 || playTime > 360) rank = 'C';
    else if (deathCount >= 2 || playTime > 240) rank = 'B';
    else if (deathCount >= 1 || player.sanity < 65) rank = 'A';

    victoryStats.innerHTML = `
      <div class="stat-cell"><span class="val">${mins}:${secs}</span><span class="lbl">脫出總耗時</span></div>
      <div class="stat-cell"><span class="val">${rank} 級</span><span class="lbl">生還評價</span></div>
      <div class="stat-cell"><span class="val">${Math.round(player.sanity)}%</span><span class="lbl">剩餘理智值</span></div>
      <div class="stat-cell"><span class="val">${deathCount} 次</span><span class="lbl">遭遇終焉次數</span></div>
    `;
    victoryScreen.classList.remove('hidden');
  }

  /* ---------------- 互動目標偵測（筆記 / 連結門 / 緊急煞車） ---------------- */
  function findInteractTarget() {
    // 1. 檢查緊急煞車（1號車駕駛室）
    if (world.cars[player.carIdx].isCab && !world.brake.pulled) {
      const bd = Math.hypot(player.x - world.brake.x, player.z - world.brake.z);
      if (bd < 2.5) {
        return { type: 'brake', obj: world.brake, label: '拉下【緊急煞車拉桿】逃出列車' };
      }
    }

    // 2. 檢查未開啟的連結拉門
    for (const d of world.doors) {
      if (d.isOpen) continue;
      if (Math.abs(player.z - d.z) < 2.35 && Math.abs(player.x) < 1.25) {
        return { type: 'door', obj: d, label: '開啟【連結門】前往下節車廂' };
      }
    }

    // 3. 檢查牆上沾血筆記
    for (const m of world.memos) {
      if (m.carIdx !== player.carIdx) continue;
      const md = Math.hypot(player.x - m.x, player.z - m.z);
      if (md < 2.25) {
        return { type: 'memo', obj: m, label: '閱讀【沾血車內禁忌】' };
      }
    }

    // 4. 抬頭看向兩側置物欄杆時也提示可一鍵攀爬！
    if (!player.onRack && player.pitch > 0.14) {
      const side = canClimbRackHere();
      if (side !== 0) {
        return { type: 'rack', obj: { side }, label: '爬上【頂部置物欄杆】高處爬行（或按 Q）' };
      }
    }

    return null;
  }

  function tryTapInteract() {
    if (!activeTarget) return;
    if (activeTarget.type === 'memo') {
      openMemo(activeTarget.obj);
    } else if (activeTarget.type === 'rack') {
      toggleRackClimb();
    } else if (activeTarget.type === 'door') {
      const d = activeTarget.obj;
      if (!d.isOpen) {
        d.isOpen = true;
        d.opening = true;
        audio.playDoorSlide();
      }
    } else if (activeTarget.type === 'brake') {
      const b = activeTarget.obj;
      if (!b.pulled) {
        b.pulled = true;
        b.progress = 1;
        triggerVictory();
      }
    }
  }

  /* ---------------- 移動與碰撞解析 ---------------- */
  function resolvePlayerMove(nx, nz) {
    const r = 0.30;
    const carIdx = TrainWorld.getCarIndexAtZ(world, nz);
    const car = world.cars[carIdx];

    // 計算目前所在 Z 軸處的左右車廂寬度限制（車廂本體寬 3.6m，連結部走道寬 1.2m）
    let halfW = TrainWorld.CAR_W * 0.5 - r;
    if (nz < car.zEnd + 0.14 || (carIdx > 0 && nz > car.zStart - 0.14)) {
      halfW = 0.56 - r * 0.5;
    }

    // 前後端邊界
    const zMax = world.cars[0].zStart - 0.55;
    const cab = world.cars[world.cars.length - 1];
    const zMin = cab.zEnd + 1.55;
    nz = M3.clamp(nz, zMin, zMax);

    // 檢查關閉的連結拉門阻擋
    for (const d of world.doors) {
      if (!d.isOpen && d.openAmount < 0.72) {
        if (player.z > d.z && nz < d.z + r + 0.08) {
          nz = d.z + r + 0.08;
        } else if (player.z < d.z && nz > d.z - r - 0.08) {
          nz = d.z - r - 0.08;
        }
      }
    }

    // 橫向牆壁與隔板碰撞
    nx = M3.clamp(nx, -halfW, halfW);

    // 座椅與 2 號車翻倒障礙物 AABB 滑動碰撞
    for (const ob of world.obstacles) {
      if (Math.abs(ob.carIdx - carIdx) > 1) continue;
      if (nx + r > ob.minX && nx - r < ob.maxX && nz + r > ob.minZ && nz - r < ob.maxZ) {
        const overlapL = (nx + r) - ob.minX;
        const overlapR = ob.maxX - (nx - r);
        const overlapF = (nz + r) - ob.minZ;
        const overlapB = ob.maxZ - (nz - r);
        const minOv = Math.min(overlapL, overlapR, overlapF, overlapB);
        if (minOv === overlapL) nx = ob.minX - r;
        else if (minOv === overlapR) nx = ob.maxX + r;
        else if (minOv === overlapF) nz = ob.minZ - r;
        else nz = ob.maxZ + r;
      }
    }

    player.x = nx;
    player.z = nz;
  }

  /* ---------------- 底片雜訊粒子繪製 ---------------- */
  let grainFrame = 0;
  function renderFilmGrain() {
    grainFrame++;
    if (grainFrame % 3 !== 0) return;
    const gw = 160, gh = 90;
    if (grainCanvas.width !== gw || grainCanvas.height !== gh) {
      grainCanvas.width = gw;
      grainCanvas.height = gh;
    }
    const img = grainCtx.createImageData(gw, gh);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    grainCtx.putImageData(img, 0, 0);
  }

  /* ---------------- 主更新與渲染迴圈 ---------------- */
  let lastTime = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    renderFilmGrain();
    if (!assetsReady || !textures) return;

    // 跳嚇演出階段（支援御守碎裂 0.58s 保命驚嚇 或 1.15s 死亡終焉）
    if (state === 'jumpscare') {
      jsData.timer += dt;
      const dur = jsData.lethal ? 1.15 : 0.58;
      TexGen.renderJumpscare(jsCanvas, canvases, jsData.key, Math.min(1, jsData.timer / dur));
      if (jsData.timer >= dur) {
        jsLayer.classList.add('hidden');
        if (jsData.lethal) {
          state = 'dead';
          deathTitle.textContent = '你成了這班列車的新乘客';
          deathReason.textContent = jsData.reason;
          deathTip.textContent = jsData.tip;
          deathScreen.classList.remove('hidden');
        } else {
          state = 'playing';
          showSubtitle('「御守ガ砕ケタ……！」', `鎮魂御守碎裂震退了妖魔！（剩餘 ${player.wards} 枚御守，趁現在快逃！）`, 3.2);
        }
      }
      return;
    }

    // 標題畫面背景預覽旋轉列車氣氛
    if (state === 'title') {
      const cam = {
        x: Math.sin(elapsed * 0.4) * 0.3,
        y: 1.48 + Math.sin(elapsed * 1.1) * 0.04,
        z: -2.0 - (elapsed * 0.6 % 8),
        fx: Math.sin(elapsed * 0.25) * 0.14,
        fy: -0.04,
        fz: -1,
        ux: 0, uy: 1, uz: 0,
      };
      const lights = TrainWorld.collectActiveLights(world, 0, cam.z, elapsed);
      engine.beginFrame(cam, lights, {
        time: elapsed,
        fear: 0.22,
        flashPos: [cam.x, cam.y, cam.z],
        flashDir: [cam.fx, cam.fy, cam.fz],
        flashPower: 0.85,
        ambient: world.cars[0].def.ambient,
        fogColor: world.cars[0].def.fogColor,
        fogDensity: 0.065,
      });
      TrainWorld.renderWorld(engine, textures, world, 0, elapsed, Math.sin(elapsed * 1.6) * 0.02);
      MonsterSystem.render(engine, textures, monsters, { x: cam.x, z: cam.z, carIdx: 0 }, elapsed);
      return;
    }

    if (state !== 'playing') {
      return;
    }

    playTime += dt;

    // 1. 鍵盤備援視角轉向（方向鍵左右與 PageUp/PageDown 俯仰）
    const turnSpeed = 1.9;
    if (keys['ArrowLeft']) player.yaw += turnSpeed * dt;
    if (keys['ArrowRight']) player.yaw -= turnSpeed * dt;
    if (keys['PageUp']) player.pitch = M3.clamp(player.pitch + 1.4 * dt, -1.25, 1.25);
    if (keys['PageDown']) player.pitch = M3.clamp(player.pitch - 1.4 * dt, -1.25, 1.25);

    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (world.blackoutTimer > 0) world.blackoutTimer -= dt;
    if (world.lightningFlash > 0) world.lightningFlash = Math.max(0, world.lightningFlash - dt * 2.2);
    if (world.timeWarp > 0) world.timeWarp = Math.max(0, world.timeWarp - dt * 2.8);

    // 支援按住 Ctrl 蹲下（空白鍵 / C 為切換蹲下）
    const holdingCtrl = !!(keys['ControlLeft'] || keys['ControlRight']);
    const effectiveCrouch = !player.onRack && (player.crouching || holdingCtrl);

    // 2. 計算前向 / 右向向量
    const sinY = Math.sin(player.yaw);
    const cosY = Math.cos(player.yaw);
    const fwdX = -sinY, fwdZ = -cosY;
    const rightX = cosY, rightZ = -sinY;

    let moveF = 0, moveR = 0;
    if (keys['KeyW'] || keys['ArrowUp']) moveF += 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveF -= 1;
    if (keys['KeyD']) moveR += 1;
    if (keys['KeyA']) moveR -= 1;

    // 結合手機虛擬搖桿輸入（往前推超過 78% 自動衝刺！）
    if (touchState.joyMag > 0.12) {
      moveF += -touchState.joyY;
      moveR += touchState.joyX;
    }

    const inputLen = Math.hypot(moveF, moveR);
    const touchSprint = touchState.joyMag >= 0.78 && -touchState.joyY > 0.35;
    const wantsSprint = (!!(keys['ShiftLeft'] || keys['ShiftRight']) || touchSprint) && !effectiveCrouch && !player.onRack && moveF > 0 && player.stamina > 6;

    let speed = 0;
    if (player.onRack) {
      // 在置物欄杆上沿車廂前後爬行！
      const curCar = world.cars[player.carIdx];
      if (inputLen > 0) {
        moveF /= inputLen;
        moveR /= inputLen;
        speed = 2.45;
        const vz = (fwdZ * moveF + rightZ * moveR) * speed;
        const nextZ = player.z + vz * dt;
        // 爬到車廂兩端連結門附近時自動順暢落地，方便開門過車廂
        if (nextZ > curCar.zStart - 1.15 || nextZ < curCar.zEnd + 1.15) {
          dropFromRack();
          resolvePlayerMove(player.x, nextZ);
        } else {
          player.z = nextZ;
          player.x = M3.lerp(player.x, player.rackSide * 1.40, dt * 8);
        }
      }
    } else if (inputLen > 0) {
      moveF /= inputLen;
      moveR /= inputLen;
      speed = effectiveCrouch ? 1.85 : wantsSprint ? 5.35 : 3.25;
      const vx = (fwdX * moveF + rightX * moveR) * speed;
      const vz = (fwdZ * moveF + rightZ * moveR) * speed;
      resolvePlayerMove(player.x + vx * dt, player.z + vz * dt);
    }
    player.moveSpeed = speed;

    // 體力與噪音計算（回復更快更順手）
    if (wantsSprint && inputLen > 0) {
      player.stamina = Math.max(0, player.stamina - 16 * dt);
    } else {
      player.stamina = Math.min(100, player.stamina + (inputLen > 0 ? 22 : 34) * dt);
    }

    const targetNoise = inputLen === 0 ? 0 : player.onRack ? 0.22 : effectiveCrouch ? 0.14 : wantsSprint ? 1.0 : 0.45;
    player.noise = M3.lerp(player.noise, targetNoise, dt * 7);

    // 腳步聲 / 置物欄杆金屬嘎吱聲與爬行晃動
    if (speed > 0.2) {
      const stepFreq = player.onRack ? 6.4 : wantsSprint ? 11.5 : effectiveCrouch ? 5.5 : 7.8;
      player.bobPhase += dt * stepFreq;
      player.stepTimer -= dt * (wantsSprint ? 1.9 : player.onRack ? 0.95 : effectiveCrouch ? 0.72 : 1.15);
      if (player.stepTimer <= 0) {
        if (player.onRack) audio.playRackCreak();
        else audio.playFootstep(effectiveCrouch, wantsSprint);
        player.stepTimer = 0.44;
      }
    }

    // 眼高平滑過渡：地面站立 1.62m / 蹲下 0.86m / 置物欄杆爬行 2.24m（貼近壓迫感天花板！）
    const targetEye = player.onRack ? 2.24 : effectiveCrouch ? 0.86 : 1.62;
    player.eyeY = M3.lerp(player.eyeY, targetEye, dt * 9);

    // 手電筒電量（耗電大幅減慢，關閉極快回復）
    if (player.flashOn) {
      player.battery = Math.max(0, player.battery - 0.65 * dt);
      if (player.battery <= 0.1) {
        player.flashOn = false;
        audio.playFlashlightClick();
      }
    } else {
      player.battery = Math.min(100, player.battery + 14.0 * dt);
    }

    // 走近連結門自動氣壓滑開（極簡化操作，逃命不卡門！）
    for (const d of world.doors) {
      if (!d.isOpen && Math.abs(player.z - d.z) < 1.6 && Math.abs(player.x) < 1.05) {
        d.isOpen = true;
        d.opening = true;
        audio.playDoorSlide();
      }
    }
    // 1號車靠近煞車拉桿幾乎貼近時也自動拉下逃出
    if (world.cars[player.carIdx].isCab && !world.brake.pulled) {
      const bd = Math.hypot(player.x - world.brake.x, player.z - world.brake.z);
      if (bd < 1.35) {
        world.brake.pulled = true;
        world.brake.progress = 1;
        triggerVictory();
        return;
      }
    }

    // 不定時詭異列車女聲廣播（每 14~20 秒禮貌卻詭異地服務播報！）
    paTimer -= dt;
    if (paTimer <= 0 && !world.cars[player.carIdx].isCab) {
      paTimer = 14.5 + Math.random() * 6.5;
      triggerTrainPA();
    }

    // 心理恐怖導演：隨機耳邊低語、突發短暫停電＋窗外血紅閃電、窗外鬼臉猛拍！
    horrorEventTimer -= dt;
    const totalPass = Math.max(1, world.cars.length - 1);
    if (horrorEventTimer <= 0 && !world.cars[player.carIdx].isCab) {
      horrorEventTimer = Math.max(6.0, 11.5 - (player.carIdx / totalPass) * 5.0) + Math.random() * 4.5;
      const rollEvt = Math.random();
      if (rollEvt < 0.34) {
        // 耳邊立體聲低語
        const pan = Math.random() > 0.5 ? 0.92 : -0.92;
        const lines = [
          ['「……ウシロニ、イルヨ……」', '耳邊突然傳來冰冷的吐息與低語……'],
          ['「……ソコカラ、ミテルヨ……」', '彷彿有人正緊貼著你的耳朵喃喃自語……'],
          ['「……イツマデモ、オリラレナイ……」', '陰寒的低語從耳畔掠過……'],
        ];
        const pick = lines[(Math.random() * lines.length) | 0];
        audio.playWhisper(pan);
        if (subTimer <= 0.2) showSubtitle(pick[0], pick[1], 2.5);
      } else if (rollEvt < 0.66) {
        // 突發 0.62 秒停電＋窗外血紅閃電照亮異界恐怖風景！
        world.blackoutTimer = 0.62;
        world.lightningFlash = 1.0;
        audio.playBlackoutSnap();
      } else if (rollEvt < 0.88 && player.carIdx >= 1) {
        // 窗外慘白鬼臉猛然拍窗凝視！
        const side = Math.random() > 0.5 ? 1 : -1;
        world.windowFlashFace = { active: true, side, z: player.z - 2.4, timer: 1.45 };
        audio.playWindowBang();
      } else {
        // 異界淒厲亡靈汽笛
        world.lightningFlash = 0.75;
        audio.playGhostHorn();
      }
    }

    // 偵測玩家是否跨入新車廂
    const newCarIdx = TrainWorld.getCarIndexAtZ(world, player.z);
    if (newCarIdx !== player.carIdx) {
      player.carIdx = newCarIdx;
      const car = world.cars[newCarIdx];
      updateCarHUD(newCarIdx);
      if (!car.entered) {
        car.entered = true;
        player.sanity = Math.min(100, player.sanity + 16);
        audio.playStationChime();
        showSubtitle(car.def.enterJp, car.def.enterZh, 5.8);
      }
    }

    // 8號車氛圍驚嚇：走到中段時窗外猛然拍出慘白人臉！
    if (!windowScareDone && player.carIdx === 0 && player.z < -12.0) {
      windowScareDone = true;
      world.windowFlashFace = { active: true, side: -1, z: player.z - 2.6, timer: 1.35 };
      audio.playWindowBang();
      showSubtitle('「……誰カ、窓ノ外ニ……」', '窗外似乎有東西貼在玻璃上看著你……快往前走！', 3.2);
    }
    if (world.windowFlashFace.active) {
      world.windowFlashFace.timer -= dt;
      if (world.windowFlashFace.timer <= 0) world.windowFlashFace.active = false;
    }

    // 更新攝影機視線方向
    const cosP = Math.cos(player.pitch);
    player.fx = -sinY * cosP;
    player.fy = Math.sin(player.pitch);
    player.fz = -cosY * cosP;

    // 3. 互動目標提示（按一下左鍵/E 或手機互動鈕立即觸發）
    activeTarget = findInteractTarget();
    if (activeTarget) {
      crosshair.classList.add('active');
      interactPrompt.classList.remove('hidden');
      interactText.textContent = activeTarget.label;
      if (btnMobInteract) {
        btnMobInteract.classList.remove('hidden');
        btnMobInteract.textContent = activeTarget.type === 'memo' ? '讀筆記' : activeTarget.type === 'brake' ? '拉煞車！' : activeTarget.type === 'rack' ? '爬欄杆' : '開門';
      }
    } else {
      crosshair.classList.remove('active');
      interactPrompt.classList.add('hidden');
      if (btnMobInteract) btnMobInteract.classList.add('hidden');
    }

    // 同步手機按鈕與電腦版底部發光快捷鍵欄狀態
    const rackReadyNow = !player.onRack && canClimbRackHere() !== 0;
    if (btnMobCrouch) btnMobCrouch.classList.toggle('active', effectiveCrouch);
    if (btnMobFlash) btnMobFlash.classList.toggle('active', player.flashOn);
    if (btnMobRack) {
      btnMobRack.classList.toggle('active', player.onRack);
      btnMobRack.classList.toggle('rack-ready', rackReadyNow);
      btnMobRack.textContent = player.onRack ? '跳下' : '欄杆';
    }
    if (pillSprint) pillSprint.classList.toggle('active', wantsSprint);
    if (pillCrouch) pillCrouch.classList.toggle('crouch-on', effectiveCrouch);
    if (pillFlash) pillFlash.classList.toggle('active', player.flashOn);
    if (pillRack) {
      pillRack.classList.toggle('active', player.onRack);
      pillRack.classList.toggle('ready', rackReadyNow);
      pillRack.querySelector('span').textContent = player.onRack ? '跳下欄杆' : rackReadyNow ? '可爬欄杆!' : '爬欄杆';
    }

    // 門滑開動畫
    for (const d of world.doors) {
      if (d.isOpen && d.openAmount < 1) {
        d.openAmount = Math.min(1, d.openAmount + dt * 2.2);
      }
    }

    // 4. 更新妖魔鬼怪 AI 與判定
    const simPlayer = { ...player, crouching: effectiveCrouch };
    const mRes = MonsterSystem.update(monsters, world, simPlayer, dt, elapsed, audio, {
      onHit: handleMonsterHit,
      onSubtitle: showSubtitle,
      onForceDropRack: (jp, zh) => {
        dropFromRack();
        player.invulnTimer = 2.0;
        showSubtitle(jp, zh, 3.2);
      },
    });
    if (state !== 'playing') return;

    player.danger = M3.lerp(player.danger, mRes.maxDanger, dt * 6);
    if (mRes.sanityDrain > 0) {
      player.sanity = Math.max(0, player.sanity - mRes.sanityDrain);
    } else {
      player.sanity = Math.min(100, player.sanity + 2.8 * dt);
    }

    // 音效環境更新
    audio.updateAmbience(dt, player.danger);

    // 5. 更新 HUD 與恐怖視覺疊層
    barBattery.style.width = `${Math.round(player.battery)}%`;
    barSanity.style.width = `${Math.round(player.sanity)}%`;
    barStamina.style.width = `${Math.round(player.stamina)}%`;
    barNoise.style.width = `${Math.round(player.noise * 100)}%`;
    flashTag.textContent = player.flashOn ? '開' : '關';
    flashTag.className = `mini-tag ${player.flashOn ? 'on' : 'off'}`;

    stealthBadge.className = '';
    if (mRes.statusTag) {
      stealthBadge.classList.add(mRes.statusTag.cls);
      stealthText.textContent = mRes.statusTag.text;
    } else if (player.onRack) {
      stealthBadge.classList.add('state-rack');
      stealthText.textContent = player.flashOn ? '置物欄杆爬行（電筒開）' : '置物欄杆高處潛伏';
    } else if (mRes.isHidden) {
      stealthBadge.classList.add('state-hidden');
      stealthText.textContent = '暗處隱蔽中';
    } else if (effectiveCrouch) {
      stealthBadge.classList.add('state-hidden');
      stealthText.textContent = player.flashOn ? '蹲伏（電筒開啟）' : '蹲伏潛行中';
    } else {
      stealthBadge.classList.add('state-normal');
      stealthText.textContent = wantsSprint ? '全力衝刺' : '站立走動';
    }

    const lowSanity = 1 - player.sanity / 100;
    fxBlood.style.opacity = String(M3.clamp(player.danger * 0.85, 0, 0.88));
    fxSanity.style.opacity = String(M3.clamp(lowSanity * 0.9 + player.danger * 0.25, 0, 0.92));

    if (subTimer > 0) {
      subTimer -= dt;
      if (subTimer <= 0) subtitleBox.classList.add('hidden');
    }

    // 6. 3D 渲染（越靠近車頭氛圍越壓迫、停電與高處爬行具真實晃動）
    const carDread = player.carIdx / Math.max(1, world.cars.length - 1);
    const swayAngle = Math.sin(elapsed * 2.1) * (0.015 + carDread * 0.01) + Math.sin(elapsed * 5.7) * 0.006;
    const bobY = speed > 0.2 ? Math.sin(player.bobPhase) * (player.onRack ? 0.032 : effectiveCrouch ? 0.025 : 0.048) : 0;
    const rackCrawlRoll = (player.onRack && speed > 0.2) ? Math.cos(player.bobPhase * 0.5) * 0.055 : 0;
    const shakeAmp = (player.danger > 0.45 ? (player.danger - 0.45) * 0.055 : 0) + (world.blackoutTimer > 0 ? 0.025 : 0);
    const roll = swayAngle + rackCrawlRoll + lowSanity * Math.sin(elapsed * 3.1) * 0.07;

    const cam = {
      x: player.x + (Math.random() - 0.5) * shakeAmp,
      y: player.eyeY + bobY + (Math.random() - 0.5) * shakeAmp,
      z: player.z,
      fx: player.fx,
      fy: player.fy,
      fz: player.fz,
      ux: Math.sin(roll),
      uy: Math.cos(roll),
      uz: 0,
    };

    const curCar = world.cars[player.carIdx];
    const lights = TrainWorld.collectActiveLights(world, player.carIdx, player.z, elapsed);

    // 危險或停電時手電筒會詭異閃爍，增強壓迫感
    let flashPower = 0;
    if (player.flashOn) {
      flashPower = 1.0;
      if ((player.danger > 0.42 || world.blackoutTimer > 0) && Math.sin(elapsed * 47) > 0.65) {
        flashPower = 0.18;
      } else if (player.battery < 18 && Math.sin(elapsed * 29) > 0.5) {
        flashPower = 0.35;
      }
    }

    const baseAmb = world.timeWarp > 0.1
      ? [0.22, 0.13, 0.04]
      : curCar.redAlert > 0.2 ? [0.16, 0.03, 0.03] : curCar.def.ambient;
    const ambScale = world.blackoutTimer > 0 ? 0.28 : 1.0;
    engine.beginFrame(cam, lights, {
      time: elapsed,
      fear: M3.clamp(lowSanity + player.danger * 0.55 + carDread * 0.22 + world.timeWarp * 0.35, 0, 1),
      flashPos: [cam.x + rightX * 0.14, cam.y - 0.14, cam.z + rightZ * 0.14],
      flashDir: [cam.fx, cam.fy, cam.fz],
      flashPower,
      ambient: [baseAmb[0] * ambScale, baseAmb[1] * ambScale, baseAmb[2] * ambScale],
      fogColor: world.timeWarp > 0.1 ? [0.09, 0.05, 0.015] : curCar.redAlert > 0.2 ? [0.09, 0.01, 0.01] : curCar.def.fogColor,
      fogDensity: curCar.def.fogDensity + carDread * 0.008,
    });

    TrainWorld.renderWorld(engine, textures, world, player.carIdx, elapsed, swayAngle);
    MonsterSystem.render(engine, textures, monsters, simPlayer, elapsed);
  }

  requestAnimationFrame(frame);
})();
