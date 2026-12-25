/* =========================================================
   js/webgl.js — 亡靈列車專用 3D WebGL 恐怖光影渲染引擎
   ========================================================= */
window.Engine3D = (function () {
  const VS_SOURCE = `
    precision mediump float;
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUV;

    uniform mat4 uModel;
    uniform mat4 uView;
    uniform mat4 uProj;
    uniform float uTime;
    uniform float uFear;
    uniform float uWobble;
    uniform float uAnimMode;   // 0=靜態, 1=人形步行/歪頭/舉臂, 2=蜘蛛六肢爬動, 3=觸手肉塊蠕動, 4=頭顱啃咬/飄髮, 5=喪母搖晃懷抱
    uniform float uAnimPhase;  // 動作相位
    uniform float uAnimAggro;  // 0=平靜巡邏, 1=警戒狂暴(大幅歪頭、伸手撲抓、劇烈喘息)

    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec2 vUV;

    void main() {
      vec3 localPos = aPos;

      // ---- 1. 人形妖魔：肩關節／髖關節／頸關節真實樞軸大幅誇張擺動！ ----
      if (uAnimMode > 0.5 && uAnimMode < 1.5) {
        float u = aUV.x;
        float v = aUV.y;
        float side = (u < 0.5) ? -1.0 : 1.0;
        float pace = uAnimPhase * 2.4;

        // 整體軀幹詭異木偶式左右劇烈晃動與前撲
        float torsoMask = smoothstep(0.28, 0.55, v);
        float bodySway = sin(pace) * (0.065 + uAnimAggro * 0.065);
        localPos.x += torsoMask * bodySway;

        // 胸腔劇烈喘息起伏
        float chestMask = smoothstep(0.38, 0.55, v) * (1.0 - smoothstep(0.68, 0.80, v));
        float breath = sin(uTime * (3.2 + uAnimAggro * 5.0) + uAnimPhase);
        localPos.z += chestMask * breath * (0.07 + uAnimAggro * 0.06);
        localPos.x *= 1.0 + chestMask * breath * 0.045;

        // 雙腳繞髖關節大幅跨步外甩與高抬跺步 (v < 0.44)
        float legMask = 1.0 - smoothstep(0.32, 0.45, v);
        float stride = sin(pace) * side;
        float legAng = stride * (0.32 + uAnimAggro * 0.24);
        vec2 hipPivot = vec2(side * 0.07, -0.04);
        vec2 lRel = localPos.xy - hipPivot;
        float cl = cos(legAng), sl = sin(legAng);
        vec2 lRot = vec2(lRel.x * cl - lRel.y * sl, lRel.x * sl + lRel.y * cl) + hipPivot;
        localPos.x = mix(localPos.x, lRot.x, legMask);
        localPos.y = mix(localPos.y, lRot.y + max(0.0, stride) * (0.09 + uAnimAggro * 0.06), legMask);
        localPos.z += legMask * stride * (0.34 + uAnimAggro * 0.26);

        // 雙臂繞肩關節大幅誇張甩動、高舉揮舞與前伸撲抓 (左右外側 + 手臂區間)
        float armOuter = smoothstep(0.09, 0.21, abs(u - 0.5));
        float armVert = smoothstep(0.08, 0.26, v) * (1.0 - smoothstep(0.70, 0.82, v));
        float armMask = armOuter * armVert;
        float armSwing = sin(pace + 3.14159) * side;
        float armTwitch = sin(uTime * 19.0 + side * 2.3) * step(0.76, sin(uTime * 4.5 + uAnimPhase));
        // 肩關節旋轉角：平時大幅前後外甩 (±30°~45°)，追擊時狂暴高舉揮砍 (±55°~70°)!
        float armAng = side * (0.18 + uAnimAggro * 0.48) + armSwing * (0.46 + uAnimAggro * 0.34) + armTwitch * 0.28;
        vec2 shPivot = vec2(side * 0.13, 0.21);
        vec2 aRel = localPos.xy - shPivot;
        float caA = cos(armAng), saA = sin(armAng);
        vec2 aRot = vec2(aRel.x * caA - aRel.y * saA, aRel.x * saA + aRel.y * caA) + shPivot;
        localPos.x = mix(localPos.x, aRot.x, armMask);
        localPos.y = mix(localPos.y, aRot.y, armMask);
        localPos.z += armMask * (armSwing * 0.32 + 0.14 + uAnimAggro * 0.48);

        // 頭部繞頸關節極度劇烈「首折れ」斷頸甩動與前探逼視 (v > 0.72)
        float headMask = smoothstep(0.71, 0.83, v);
        float snapSpasm = sin(uTime * 26.0 + uAnimPhase) * step(0.66, sin(uTime * 3.4 + uAnimPhase * 1.4));
        float headTilt = sin(uTime * 1.9 + uAnimPhase) * 0.36 + uAnimAggro * 0.45 * sin(uTime * 6.5) + snapSpasm * 0.52;
        vec2 neckPivot = vec2(0.0, 0.26);
        vec2 hRel = localPos.xy - neckPivot;
        float caH = cos(headTilt), saH = sin(headTilt);
        vec2 hRot = vec2(hRel.x * caH - hRel.y * saH, hRel.x * saH + hRel.y * caH) + neckPivot;
        localPos.x = mix(localPos.x, hRot.x, headMask);
        localPos.y = mix(localPos.y, hRot.y, headMask);
        localPos.z += headMask * (0.12 + uAnimAggro * 0.28);
      }
      // ---- 2. 逆さ蜘蛛女：六條細長蜘蛛腿誇張張牙舞爪狂舞＋倒吊頭劇烈搖晃 ----
      else if (uAnimMode > 1.5 && uAnimMode < 2.5) {
        vec2 d = aUV - vec2(0.5, 0.5);
        float rad = length(d);
        float ang = atan(d.y, d.x);
        float limbMask = smoothstep(0.15, 0.34, rad);
        float skitter = sin(uTime * (9.5 + uAnimAggro * 10.0) + ang * 6.0);
        float curl = cos(uTime * (8.5 + uAnimAggro * 8.0) + ang * 6.0);
        localPos.z += limbMask * skitter * (0.34 + uAnimAggro * 0.18);
        localPos.y += limbMask * curl * (0.14 + uAnimAggro * 0.08);
        localPos.x += limbMask * sin(uTime * 7.2 + ang * 3.0) * (0.12 + uAnimAggro * 0.08);
        float centerHead = 1.0 - smoothstep(0.12, 0.28, rad);
        localPos.z += centerHead * (0.12 + uAnimAggro * 0.32);
        localPos.x += centerHead * sin(uTime * 12.0) * (0.045 + uAnimAggro * 0.08);
      }
      // ---- 3. 肉塊 / 百目 / 骸骨手臂：誇張脈動張開與外伸撲抓 ----
      else if (uAnimMode > 2.5 && uAnimMode < 3.5) {
        vec2 d = aUV - vec2(0.5, 0.5);
        float rad = length(d);
        float ang = atan(d.y, d.x);
        float pulse = sin(uTime * (5.2 + uAnimAggro * 7.0) - rad * 9.0 + ang * 3.0);
        localPos.z += pulse * (0.14 + rad * 0.34);
        localPos.x += d.x * pulse * 0.18;
        localPos.y += d.y * pulse * 0.16;
      }
      // ---- 4. 垂吊頭顱 / 轆轤首：誇張張口咬合＋長髮狂甩 ----
      else if (uAnimMode > 3.5 && uAnimMode < 4.5) {
        float hairMask = 1.0 - smoothstep(0.14, 0.46, aUV.y);
        localPos.x += hairMask * sin(uTime * 6.5 + aUV.x * 8.0) * 0.14;
        localPos.z += hairMask * cos(uTime * 5.2 + aUV.x * 6.0) * 0.12;
        float jawMask = smoothstep(0.24, 0.42, aUV.y) * (1.0 - smoothstep(0.45, 0.58, aUV.y));
        localPos.y -= jawMask * abs(sin(uTime * (5.5 + uAnimAggro * 10.0))) * (0.08 + uAnimAggro * 0.09);
      }
      // ---- 5. 縫合喪母：大幅度左右搖晃懷中血布包＋驚醒雙臂劇烈前推 ----
      else if (uAnimMode > 4.5) {
        float u = aUV.x;
        float v = aUV.y;
        float side = (u < 0.5) ? -1.0 : 1.0;
        float rock = sin(uTime * (3.0 + uAnimAggro * 6.5));
        float upper = smoothstep(0.18, 0.72, v);
        localPos.x += upper * rock * (0.16 + uAnimAggro * 0.08);
        // 腳部拖行跨步
        float legMask = 1.0 - smoothstep(0.18, 0.34, v);
        localPos.z += legMask * sin(uTime * 3.6) * side * 0.22;
        // 懷裡嬰兒布包大幅前衝蠕動
        float bundleMask = smoothstep(0.40, 0.56, v) * (1.0 - smoothstep(0.64, 0.74, v)) * (1.0 - smoothstep(0.14, 0.34, abs(u - 0.5)));
        localPos.z += bundleMask * (0.14 + sin(uTime * 11.0) * 0.11 + uAnimAggro * 0.32);
        // 斷頸頭部大幅搖擺抽搐
        float headMask = smoothstep(0.73, 0.85, v);
        localPos.x += headMask * (rock * 0.12 + sin(uTime * 19.0) * uAnimAggro * 0.08);
        localPos.z += headMask * (0.10 + uAnimAggro * 0.30);
      }

      vec4 world = uModel * vec4(localPos, 1.0);
      // 恐懼 / 獵奇扭曲微幅呼吸感
      if (uFear > 0.05 || uWobble > 0.001) {
        float amp = uFear * 0.014 + uWobble;
        world.x += sin(world.z * 2.2 + uTime * 5.2 + world.y * 3.1) * amp;
        world.y += cos(world.z * 1.9 + uTime * 4.3) * amp * 0.65;
      }
      vWorldPos = world.xyz;
      mat3 normMat = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz);
      vWorldNorm = normalize(normMat * aNorm);
      vUV = aUV;
      gl_Position = uProj * uView * world;
    }
  `;

  const FS_SOURCE = `
    precision mediump float;

    varying vec3 vWorldPos;
    varying vec3 vWorldNorm;
    varying vec2 vUV;

    uniform sampler2D uTex;
    uniform vec3 uCamPos;
    uniform vec3 uTint;
    uniform float uAlpha;
    uniform float uEmissive;

    // 手電筒聚光燈
    uniform vec3 uFlashPos;
    uniform vec3 uFlashDir;
    uniform float uFlashPower;

    // 4 盞動態車廂點光源（螢光燈閃爍 / 紅燈警報）
    uniform vec3 uLightPos[4];
    uniform vec3 uLightColor[4];

    // 環境與濃霧
    uniform vec3 uAmbient;
    uniform vec3 uFogColor;
    uniform float uFogDensity;
    uniform float uFear;

    void main() {
      vec4 tex = texture2D(uTex, vUV);
      float finalAlpha = tex.a * uAlpha;
      if (finalAlpha < 0.14) discard;

      vec3 N = normalize(vWorldNorm);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vWorldPos);

      vec3 lit = uAmbient * 1.15;
      vec3 specTotal = vec3(0.0);

      // 車廂點光源貢獻
      for (int i = 0; i < 4; i++) {
        vec3 toL = uLightPos[i] - vWorldPos;
        float dist = length(toL);
        vec3 L = toL / max(dist, 0.001);
        float ndl = max(dot(N, L), 0.18);
        float atten = 1.0 / (1.0 + 0.14 * dist + 0.042 * dist * dist);
        lit += uLightColor[i] * ndl * atten;
      }

      // 手電筒聚光燈貢獻（含潮濕腐鏽表面微反光）
      if (uFlashPower > 0.01) {
        vec3 toF = uFlashPos - vWorldPos;
        float fDist = length(toF);
        vec3 fL = toF / max(fDist, 0.001);
        float spotCos = dot(-fL, normalize(uFlashDir));
        float cone = smoothstep(0.75, 0.96, spotCos);
        float innerHot = smoothstep(0.92, 0.992, spotCos) * 0.5;
        float fAtten = 1.0 / (1.0 + 0.07 * fDist + 0.019 * fDist * fDist);
        float ndl = max(dot(N, fL), 0.28);
        float spotTotal = (cone + innerHot) * fAtten * uFlashPower;
        lit += vec3(1.0, 0.95, 0.82) * spotTotal * ndl * 2.55;

        vec3 H = normalize(fL + V);
        float spec = pow(max(dot(N, H), 0.0), 28.0);
        specTotal += vec3(0.95, 0.92, 0.82) * spec * spotTotal * 0.26;
      }

      vec3 baseColor = tex.rgb * uTint;
      vec3 color = baseColor * lit + specTotal + baseColor * uEmissive;

      // 恐懼時輕微去飽和並偏血腥陰冷色調
      if (uFear > 0.01) {
        float lum = dot(color, vec3(0.299, 0.587, 0.114));
        vec3 cold = mix(vec3(lum * 1.08, lum * 0.86, lum * 0.88), color, 1.0 - uFear * 0.48);
        color = cold;
      }

      // 指數恐怖濃霧
      float camDist = length(uCamPos - vWorldPos);
      float fogArg = max(camDist * uFogDensity, 0.0001);
      float fogFactor = 1.0 - exp(-pow(fogArg, 1.65));
      fogFactor = clamp(fogFactor, 0.0, 1.0);
      color = mix(color, uFogColor, fogFactor);

      gl_FragColor = vec4(color, finalAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  function createEngine(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: false });
    if (!gl) {
      throw new Error('瀏覽器不支援 WebGL');
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SOURCE);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(prog));
    }
    gl.useProgram(prog);

    const loc = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aNorm: gl.getAttribLocation(prog, 'aNorm'),
      aUV: gl.getAttribLocation(prog, 'aUV'),
      uModel: gl.getUniformLocation(prog, 'uModel'),
      uView: gl.getUniformLocation(prog, 'uView'),
      uProj: gl.getUniformLocation(prog, 'uProj'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uFear: gl.getUniformLocation(prog, 'uFear'),
      uWobble: gl.getUniformLocation(prog, 'uWobble'),
      uAnimMode: gl.getUniformLocation(prog, 'uAnimMode'),
      uAnimPhase: gl.getUniformLocation(prog, 'uAnimPhase'),
      uAnimAggro: gl.getUniformLocation(prog, 'uAnimAggro'),
      uTex: gl.getUniformLocation(prog, 'uTex'),
      uCamPos: gl.getUniformLocation(prog, 'uCamPos'),
      uTint: gl.getUniformLocation(prog, 'uTint'),
      uAlpha: gl.getUniformLocation(prog, 'uAlpha'),
      uEmissive: gl.getUniformLocation(prog, 'uEmissive'),
      uFlashPos: gl.getUniformLocation(prog, 'uFlashPos'),
      uFlashDir: gl.getUniformLocation(prog, 'uFlashDir'),
      uFlashPower: gl.getUniformLocation(prog, 'uFlashPower'),
      uLightPos: gl.getUniformLocation(prog, 'uLightPos'),
      uLightColor: gl.getUniformLocation(prog, 'uLightColor'),
      uAmbient: gl.getUniformLocation(prog, 'uAmbient'),
      uFogColor: gl.getUniformLocation(prog, 'uFogColor'),
      uFogDensity: gl.getUniformLocation(prog, 'uFogDensity'),
    };

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const projMat = M3.mat4();
    const viewMat = M3.mat4();
    const modelMat = M3.mat4();

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      M3.perspective(projMat, (68 * Math.PI) / 180, canvas.width / Math.max(1, canvas.height), 0.08, 95);
    }

    function createTextureFromCanvas(cvs, repeat = true) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cvs);
      const isPOT = (v) => (v & (v - 1)) === 0;
      if (isPOT(cvs.width) && isPOT(cvs.height)) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      return tex;
    }

    function createMesh(positions, normals, uvs, indices) {
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);

      const uvBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

      const idxBuf = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

      return { posBuf, normBuf, uvBuf, idxBuf, count: indices.length };
    }

    // 幾何建構器
    function makeBox(w = 1, h = 1, d = 1, uTile = 1, vTile = 1) {
      const x = w / 2, y = h / 2, z = d / 2;
      const p = [], n = [], u = [], idx = [];
      const faces = [
        // Front (+Z)
        { pts: [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]], n: [0,0,1], uv: [uTile, vTile] },
        // Back (-Z)
        { pts: [[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]], n: [0,0,-1], uv: [uTile, vTile] },
        // Right (+X)
        { pts: [[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]], n: [1,0,0], uv: [uTile, vTile] },
        // Left (-X)
        { pts: [[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]], n: [-1,0,0], uv: [uTile, vTile] },
        // Top (+Y)
        { pts: [[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]], n: [0,1,0], uv: [uTile, vTile] },
        // Bottom (-Y)
        { pts: [[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]], n: [0,-1,0], uv: [uTile, vTile] },
      ];
      let base = 0;
      for (const f of faces) {
        for (const pt of f.pts) {
          p.push(pt[0], pt[1], pt[2]);
          n.push(f.n[0], f.n[1], f.n[2]);
        }
        u.push(0, 0, f.uv[0], 0, f.uv[0], f.uv[1], 0, f.uv[1]);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
        base += 4;
      }
      return createMesh(p, n, u, idx);
    }

    function makePlane(w = 1, h = 1, uTile = 1, vTile = 1) {
      const x = w / 2, y = h / 2;
      const p = [-x,-y,0,  x,-y,0,  x,y,0,  -x,y,0];
      const n = [0,0,1, 0,0,1, 0,0,1, 0,0,1];
      const u = [0,0, uTile,0, uTile,vTile, 0,vTile];
      const idx = [0,1,2, 0,2,3];
      return createMesh(p, n, u, idx);
    }

    function makeCylinder(r = 0.5, h = 1, segs = 10) {
      const p = [], n = [], u = [], idx = [];
      const hy = h / 2;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const uu = i / segs;
        p.push(ca * r, -hy, sa * r,  ca * r, hy, sa * r);
        n.push(ca, 0, sa,  ca, 0, sa);
        u.push(uu, 0,  uu, 1);
      }
      for (let i = 0; i < segs; i++) {
        const k = i * 2;
        idx.push(k, k + 2, k + 3, k, k + 3, k + 1);
      }
      return createMesh(p, n, u, idx);
    }

    function makeSubdividedPlane(w = 1, h = 1, cols = 10, rows = 14) {
      const p = [], n = [], u = [], idx = [];
      for (let r = 0; r <= rows; r++) {
        const vv = r / rows;
        const py = (vv - 0.5) * h;
        for (let c = 0; c <= cols; c++) {
          const uu = c / cols;
          const px = (uu - 0.5) * w;
          p.push(px, py, 0);
          n.push(0, 0, 1);
          u.push(uu, vv);
        }
      }
      const stride = cols + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = r * stride + c;
          const b = a + 1;
          const d = a + stride;
          const e = d + 1;
          idx.push(a, b, e, a, e, d);
        }
      }
      return createMesh(p, n, u, idx);
    }

    const primitives = {
      box: makeBox(1, 1, 1, 1, 1),
      plane: makePlane(1, 1, 1, 1),
      riggedQuad: makeSubdividedPlane(1, 1, 14, 18),
      planeTileZ: makePlane(1, 1, 1, 1),
      cylinder: makeCylinder(0.5, 1, 10),
      floorQuad: makePlane(1, 1, 2, 10),
      wallQuad: makePlane(1, 1, 6, 1),
      ceilQuad: makePlane(1, 1, 2, 8),
    };

    let boundMesh = null;
    let boundTex = null;

    function beginFrame(cam, lights, env) {
      resize();
      gl.clearColor(env.fogColor[0], env.fogColor[1], env.fogColor[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(prog);
      M3.lookAt(
        viewMat,
        cam.x, cam.y, cam.z,
        cam.x + cam.fx, cam.y + cam.fy, cam.z + cam.fz,
        cam.ux, cam.uy, cam.uz
      );

      gl.uniformMatrix4fv(loc.uProj, false, projMat);
      gl.uniformMatrix4fv(loc.uView, false, viewMat);
      gl.uniform3f(loc.uCamPos, cam.x, cam.y, cam.z);
      gl.uniform1f(loc.uTime, env.time);
      gl.uniform1f(loc.uFear, env.fear);

      gl.uniform3f(loc.uFlashPos, env.flashPos[0], env.flashPos[1], env.flashPos[2]);
      gl.uniform3f(loc.uFlashDir, env.flashDir[0], env.flashDir[1], env.flashDir[2]);
      gl.uniform1f(loc.uFlashPower, env.flashPower);

      const lp = new Float32Array(12);
      const lc = new Float32Array(12);
      for (let i = 0; i < 4; i++) {
        const L = lights[i];
        if (L) {
          lp[i * 3] = L.x; lp[i * 3 + 1] = L.y; lp[i * 3 + 2] = L.z;
          lc[i * 3] = L.r; lc[i * 3 + 1] = L.g; lc[i * 3 + 2] = L.b;
        }
      }
      gl.uniform3fv(loc.uLightPos, lp);
      gl.uniform3fv(loc.uLightColor, lc);

      gl.uniform3f(loc.uAmbient, env.ambient[0], env.ambient[1], env.ambient[2]);
      gl.uniform3f(loc.uFogColor, env.fogColor[0], env.fogColor[1], env.fogColor[2]);
      gl.uniform1f(loc.uFogDensity, env.fogDensity);

      boundMesh = null;
      boundTex = null;
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(loc.uTex, 0);
    }

    function draw(mesh, tex, opts) {
      if (boundMesh !== mesh) {
        boundMesh = mesh;
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
        gl.enableVertexAttribArray(loc.aPos);
        gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
        gl.enableVertexAttribArray(loc.aNorm);
        gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.uvBuf);
        gl.enableVertexAttribArray(loc.aUV);
        gl.vertexAttribPointer(loc.aUV, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idxBuf);
      }

      if (boundTex !== tex) {
        boundTex = tex;
        gl.bindTexture(gl.TEXTURE_2D, tex);
      }

      M3.composeTRS(
        modelMat,
        opts.x || 0, opts.y || 0, opts.z || 0,
        opts.rx || 0, opts.ry || 0, opts.rz || 0,
        opts.sx !== undefined ? opts.sx : 1,
        opts.sy !== undefined ? opts.sy : 1,
        opts.sz !== undefined ? opts.sz : 1
      );
      gl.uniformMatrix4fv(loc.uModel, false, modelMat);

      const tint = opts.tint || [1, 1, 1];
      gl.uniform3f(loc.uTint, tint[0], tint[1], tint[2]);
      gl.uniform1f(loc.uAlpha, opts.alpha !== undefined ? opts.alpha : 1.0);
      gl.uniform1f(loc.uEmissive, opts.emissive || 0.0);
      gl.uniform1f(loc.uWobble, opts.wobble || 0.0);
      gl.uniform1f(loc.uAnimMode, opts.animMode || 0.0);
      gl.uniform1f(loc.uAnimPhase, opts.animPhase || 0.0);
      gl.uniform1f(loc.uAnimAggro, opts.animAggro || 0.0);

      if (opts.depthWrite === false) gl.depthMask(false);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
      if (opts.depthWrite === false) gl.depthMask(true);
    }

    return {
      gl,
      primitives,
      createTextureFromCanvas,
      makeBox,
      makePlane,
      makeCylinder,
      beginFrame,
      draw,
    };
  }

  return { createEngine };
})();
