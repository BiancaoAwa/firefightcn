/* Firefight交战 中文网站 — 3D 受击模型 / interactive armour hit model */
(function () {
  var labs = document.querySelectorAll('.armor-lab');
  if (!labs.length) return;
  var DATA = window.ARMOR_DATA || {};

  function fmt(n) {
    if (n === null || n === undefined) return '—';
    return (Math.round(n * 10) / 10).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  var ARMOR_MIN = 25, ARMOR_MAX = 200;
  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s /= 100; l /= 100;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return '#' + [r + m, g + m, b + m].map(function (v) {
      var n = Math.round(Math.max(0, Math.min(1, v)) * 255);
      return ('0' + n.toString(16)).slice(-2);
    }).join('');
  }
  function layerColor(t) {
    var f = Math.max(0, Math.min(1, ((Number(t) || 0) - ARMOR_MIN) / (ARMOR_MAX - ARMOR_MIN)));
    return hslToHex(120 + f * 240, 72, 44); /* pure green 120° -> blue 240° -> purple 285° -> pure red 360° */
  }
  function layerLegendHtml() {
    var grad = 'linear-gradient(90deg,' + layerColor(0) + ' 0%,' + layerColor(ARMOR_MAX * 0.25) + ' 25%,' +
      layerColor(ARMOR_MAX * 0.5) + ' 50%,' + layerColor(ARMOR_MAX * 0.75) + ' 75%,' + layerColor(ARMOR_MAX) + ' 100%)';
    return '<div class="lg-bar"><i style="background:' + grad + '"></i></div>'
      + '<div class="lg-labels"><span>25</span><span>69</span><span>113</span><span>156</span><span>200 mm</span></div>'
      + '<div class="lg-note">平滑色阶：装甲厚度（绿 → 蓝紫 → 红，25–200 mm）</div>';
  }

  function initLab(lab) {
    var page = lab.getAttribute('data-page');
    var d = DATA[page];
    if (!d) { lab.innerHTML = '<div class="armor-err">该条目暂无装甲数据。</div>'; return; }
    var zones = (d.a || []).map(function (r, i) {
      return { id: i, grp: r[0], key: r[1], short: r[2], t: r[3], ang: r[4], los: r[5] };
    });
    if (!zones.length) { lab.innerHTML = '<div class="armor-err">该条目暂无装甲数据。</div>'; return; }

    var grpName = { hull: '车体', super: '战斗室', turret: '炮塔' };
    var maxZone = zones.slice().sort(function (a, b) { return b.t - a.t; })[0];
    var dims = d.d && d.d.length === 3 ? d.d : [0, 0, 0];
    lab.innerHTML =
      '<div class="armor-stage"><canvas></canvas>'
      + '<div class="armor-tools"><button type="button" data-act="spin">自动旋转</button><button type="button" data-act="reset">重置视角</button></div>'
      + '<div class="armor-hud">拖拽旋转 · 滚轮缩放 · 点击受击面查看数据</div><div class="armor-tip"></div></div>'
      + '<aside class="armor-side">'
      + '<div class="armor-stats">'
      + '<div><span>战斗全重</span><b>' + (d.w ? fmt(d.w) + ' kg' : '—') + '</b></div>'
      + '<div><span>外形尺寸（长/宽/高）</span><b>' + (dims[0] ? fmt(dims[0]) + ' × ' + fmt(dims[1]) + ' × ' + fmt(dims[2]) : '—') + '</b></div>'
      + '<div><span>装甲部位</span><b>' + zones.length + ' 个受击面</b></div>'
      + '<div><span>最厚部位</span><b>' + grpName[maxZone.grp] + '·' + maxZone.short + ' ' + fmt(maxZone.t) + ' mm</b></div>'
      + '</div>'
      + '<div class="armor-legend">' + layerLegendHtml() + '</div>'
      + '<div class="armor-detail"><span class="ad-name">点击模型或下方部位查看受击数据</span><span class="ad-val">按装甲厚度 25–200 mm 由绿经蓝紫到红平滑设色（单位 mm）；倾角 0° 为垂直，90° 为水平，已按部件高度中线应用上下倾角。</span></div>'
      + '<ul class="armor-list"></ul>'
      + '</aside>';

    var stage = lab.querySelector('.armor-stage');
    var canvas = lab.querySelector('canvas');
    var tip = lab.querySelector('.armor-tip');
    var detail = lab.querySelector('.armor-detail');
    var listEl = lab.querySelector('.armor-list');
    var spinBtn = lab.querySelector('[data-act="spin"]');
    var resetBtn = lab.querySelector('[data-act="reset"]');

    zones.forEach(function (z, idx) {
      var li = document.createElement('li');
      li.setAttribute('data-idx', idx);
      li.innerHTML = '<span class="zn"><i class="chip" style="background:' + layerColor(z.t) + '"></i>' + grpName[z.grp] + ' · ' + z.short + '</span>'
        + '<span class="zv">' + fmt(z.t) + (z.ang ? '@' + fmt(z.ang) + '°' : '') + '</span>';
      li.addEventListener('click', function () { select(z, true); });
      listEl.appendChild(li);
    });

    function showDetail(z) {
      detail.innerHTML = '<span class="ad-name">' + grpName[z.grp] + ' · ' + z.short + '</span>'
        + '<span class="ad-val">厚度 ' + fmt(z.t) + ' mm' + (z.ang ? ' @ 倾角 ' + fmt(z.ang) + '°' : '（垂直）')
        + ' → 等效 ' + fmt(z.los) + ' mm' + (z.key ? ' · <code>' + z.key + '</code>' : '') + '</span>';
    }

    if (!window.THREE) {
      lab.querySelector('.armor-stage').innerHTML = '<div class="armor-err">当前环境未能加载 3D 组件（three.js）。</div>';
      return;
    }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) {
      lab.querySelector('.armor-stage').innerHTML = '<div class="armor-err">当前浏览器无法初始化 WebGL，无法显示 3D 模型。</div>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(44, 1, 0.1, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x66685c, 0.58));
    var key = new THREE.DirectionalLight(0xfff5e4, 0.62); key.position.set(1.0, 1.5, 1.3); scene.add(key);
    var fill = new THREE.DirectionalLight(0xc9cdd6, 0.3); fill.position.set(-1.0, 0.4, -1.0); scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffffff, 0.16); rim.position.set(0.2, 1.0, -1.4); scene.add(rim);

    var root = new THREE.Group();
    scene.add(root);

    var SCALE = 0.01;
    var L = (dims[0] || 600) * SCALE, W = (dims[1] || 260) * SCALE, H = (dims[2] || 120) * SCALE;
    var coreMat = new THREE.MeshStandardMaterial({ color: 0x565a4f, roughness: 0.9, metalness: 0.05 });
    var edgeLineMat = new THREE.LineBasicMaterial({ color: 0x1f221b, transparent: true, opacity: 0.28 });
    function addOutline(mesh) {
      if (!mesh || !mesh.geometry || mesh.geometry.attributes.position.count > 6000) return;
      var eg = new THREE.EdgesGeometry(mesh.geometry, 35);
      if (!eg.attributes.position.count) return;
      mesh.add(new THREE.LineSegments(eg, edgeLineMat));
    }
    var plateMats = {};

    function zonesFor(grp) { return zones.filter(function (z) { return z.grp === grp; }); }

    function getMat(z) {
      if (!plateMats[z.id]) {
        var mat0 = new THREE.MeshStandardMaterial({
          color: new THREE.Color(layerColor(z.t)), roughness: 0.72, metalness: 0.1,
          emissive: new THREE.Color(0x000000), side: THREE.DoubleSide
        });
        mat0.userData.baseColor = mat0.color.clone();
        plateMats[z.id] = mat0;
      }
      return plateMats[z.id];
    }

    var meshZones = {}; /* zone id -> array of meshes */
    function registerMesh(mesh, z) {
      mesh.userData.zone = z;
      if (!meshZones[z.id]) meshZones[z.id] = [];
      meshZones[z.id].push(mesh);
    }

    function pickRow(rows, keys) {
      for (var ki = 0; ki < keys.length; ki++) {
        for (var ri = 0; ri < rows.length; ri++) {
          if ((rows[ri].key || '').toLowerCase() === keys[ki]) return rows[ri];
        }
      }
      return null;
    }
    function radOf(z) { return ((z && z.ang) || 0) * Math.PI / 180; }
    function clampAbs(v, lim) { return Math.max(-lim, Math.min(lim, v)); }

    function addPolyModel(group, w, h, l, rows) {
      function withKeys(keys) { return rows.filter(function (z) { return keys.indexOf((z.key || '').toLowerCase()) >= 0; }); }
      var frontRows = withKeys(['front', 'upper_front', 'lower_front']);
      var rearRows = withKeys(['rear', 'upper_rear', 'lower_rear']);
      var sideRows = withKeys(['side', 'upper_side', 'lower_side']);
      var topRows = withKeys(['top']);
      var bottomRows = withKeys(['bottom']);
      var ssideRows = withKeys(['side_spaced']);
      var srearRows = withKeys(['rear_spaced']);
      var frontU = pickRow(rows, ['upper_front', 'front', 'lower_front']);
      var frontL = pickRow(rows, ['lower_front', 'front', 'upper_front']);
      var rearU = pickRow(rows, ['upper_rear', 'rear', 'lower_rear']);
      var rearL = pickRow(rows, ['lower_rear', 'rear', 'upper_rear']);
      var sideU = pickRow(rows, ['upper_side', 'side', 'lower_side']);
      var sideL = pickRow(rows, ['lower_side', 'side', 'upper_side']);
      var topZ = pickRow(rows, ['top']);
      var botZ = pickRow(rows, ['bottom']);

      var hh = h / 2, limZ = l * 0.42, limX = w * 0.42;
      var dFt = clampAbs(Math.tan(radOf(frontU)) * hh, limZ);
      var dFb = clampAbs(Math.tan(radOf(frontL)) * hh, limZ);
      var dRt = clampAbs(Math.tan(radOf(rearU)) * hh, limZ);
      var dRb = clampAbs(Math.tan(radOf(rearL)) * hh, limZ);
      var dSt = clampAbs(Math.tan(radOf(sideU)) * hh, limX);
      var dSb = clampAbs(Math.tan(radOf(sideL)) * hh, limX);
      var xLt = -w / 2 + dSt, xRt = w / 2 - dSt;
      var xLb = -w / 2 - dSb, xRb = w / 2 + dSb;
      var zFt = l / 2 - dFt, zRt = -l / 2 + dRt;
      var zFb = l / 2 + dFb, zRb = -l / 2 - dRb;
      var zF0 = l / 2, zR0 = -l / 2, xL0 = -w / 2, xR0 = w / 2;
      function V(x, y, z) { return new THREE.Vector3(x, y, z); }
      var tFL = V(xLt, hh, zFt), tFR = V(xRt, hh, zFt), tRR = V(xRt, hh, zRt), tRL = V(xLt, hh, zRt);
      var mFL = V(xL0, 0, zF0), mFR = V(xR0, 0, zF0), mRR = V(xR0, 0, zR0), mRL = V(xL0, 0, zR0);
      var bFL = V(xLb, -hh, zFb), bFR = V(xRb, -hh, zFb), bRR = V(xRb, -hh, zRb), bRL = V(xLb, -hh, zRb);
      var edgeMat = edgeLineMat;

      function addFace(primary, corners) {
        var mat = primary ? getMat(primary) : coreMat;
        var geo = new THREE.BufferGeometry();
        var a = corners[0].toArray(), b = corners[1].toArray(), c = corners[2].toArray(), d = corners[3].toArray();
        geo.setAttribute('position', new THREE.Float32BufferAttribute([].concat(a, b, c, a, c, d), 3));
        geo.computeVertexNormals();
        var mesh = new THREE.Mesh(geo, mat);
        if (primary) {
          mesh.userData.zone = primary;
          registerMesh(mesh, primary);
        }
        group.add(mesh);
        var lineGeo = new THREE.BufferGeometry().setFromPoints([corners[0], corners[1], corners[2], corners[3], corners[0]]);
        group.add(new THREE.Line(lineGeo, edgeMat));
      }

      /* Each face is divided at the body's vertical midline:
         upper half uses the upper angle, lower half uses the lower angle. */
      addFace(frontU, [tFL, tFR, mFR, mFL]);
      addFace(frontL, [mFL, mFR, bFR, bFL]);
      addFace(rearU, [tRR, tRL, mRL, mRR]);
      addFace(rearL, [mRL, mRR, bRR, bRL]);
      addFace(sideU, [tFR, tRR, mRR, mFR]);
      addFace(sideL, [mFR, mRR, bRR, bFR]);
      addFace(sideU, [tRL, tFL, mFL, mRL]);
      addFace(sideL, [mRL, mFL, bFL, bRL]);
      addFace(topZ, [tRL, tRR, tFR, tFL]);
      addFace(botZ, [bFL, bFR, bRR, bRL]);
      /* spaced armor shares the base face material for selection */
      if (sideU) ssideRows.forEach(function (z) {
        plateMats[z.id] = plateMats[sideU.id];
        meshZones[z.id] = meshZones[sideU.id] || [];
      });
      if (rearU) srearRows.forEach(function (z) {
        plateMats[z.id] = plateMats[rearU.id];
        meshZones[z.id] = meshZones[rearU.id] || [];
      });
    }

    function addCylinderTurret(group, radius, h, rows) {
      var core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, h * 0.9, 40), coreMat);
      group.add(core);
      function keyOf(z) { return (z.key || '').toLowerCase(); }
      var front = rows.filter(function (z) { var k = keyOf(z); return k === 'front' || k === 'upper_front' || k === 'lower_front'; });
      var rear = rows.filter(function (z) { var k = keyOf(z); return k === 'rear' || k === 'upper_rear' || k === 'lower_rear'; });
      var side = rows.filter(function (z) { var k = keyOf(z); return k === 'side' || k === 'upper_side' || k === 'lower_side'; });
      var top = rows.filter(function (z) { return keyOf(z) === 'top'; });
      var bottom = rows.filter(function (z) { return keyOf(z) === 'bottom'; });
      var mantlet = rows.filter(function (z) { return keyOf(z) === 'mantlet'; });
      var sside = rows.filter(function (z) { return keyOf(z) === 'side_spaced'; });
      var srear = rows.filter(function (z) { return keyOf(z) === 'rear_spaced'; });
      var tv = Math.max(0.025, Math.min(W, H) * 0.055);
      var rBase = radius + tv * 0.5;
      var rMin = radius * 0.35;
      function clampR(r) { return Math.max(rMin, r); }

      function info(faceRows, baseKey, upperKey, lowerKey) {
        var up = pickRow(faceRows, [upperKey]);
        var lo = pickRow(faceRows, [lowerKey]);
        var base = pickRow(faceRows, [baseKey]);
        if (up || lo) {
          var zU = up || lo || base, zL = lo || up || base;
          return { split: true, topRow: zU, lowRow: zL,
            rTop: clampR(rBase - Math.tan(radOf(zU)) * h / 2),
            rBot: clampR(rBase + Math.tan(radOf(zL)) * h / 2), rMid: rBase };
        }
        if (base) {
          var a = radOf(base);
          return { split: false, row: base, topRow: base, lowRow: base,
            rTop: clampR(rBase - Math.tan(a) * h / 2),
            rBot: clampR(rBase + Math.tan(a) * h / 2), rMid: rBase };
        }
        return { split: false, row: null, topRow: null, lowRow: null, rTop: rBase, rBot: rBase, rMid: rBase };
      }

      var Q = Math.PI / 2;
      var secs = [
        info(front, 'front', 'upper_front', 'lower_front'),
        info(side, 'side', 'upper_side', 'lower_side'),
        info(rear, 'rear', 'upper_rear', 'lower_rear'),
        info(side, 'side', 'upper_side', 'lower_side')
      ];
      var bounds = [-Q / 2, Q / 2, 3 * Q / 2, 5 * Q / 2, 7 * Q / 2];

      /* Keep the turret rotationally symmetric: average the sector slopes into one circular top/bottom ring */
      var avgTop = 0, avgBot = 0;
      secs.forEach(function (x) { avgTop += x.rTop; avgBot += x.rBot; });
      avgTop /= secs.length; avgBot /= secs.length;
      var cTop = secs.map(function () { return avgTop; });
      var cBot = secs.map(function () { return avgBot; });
      function ringRadius(theta, arr) {
        var q = theta / Q;
        var i = Math.floor(q);
        var f = q - i;
        var s = f * f * (3 - 2 * f);
        var i0 = ((i % 4) + 4) % 4, i1 = (i0 + 1) % 4;
        return arr[i0] * (1 - s) + arr[i1] * s;
      }
      function constFn(v) { return function () { return v; }; }

      function addBand(row, t0, t1, yB, yT, rBfn, rTfn, segs, matOverride) {
        if (segs === undefined) segs = Math.max(8, Math.ceil((t1 - t0) / (Math.PI * 2) * 72));
        var pos = [];
        function P(j, top) {
          var a = t0 + (t1 - t0) * (j / segs);
          var r = top ? rTfn(a) : rBfn(a);
          var y = top ? yT : yB;
          return [Math.sin(a) * r, y, Math.cos(a) * r];
        }
        for (var j = 0; j < segs; j++) {
          var b0 = P(j, false), b1 = P(j + 1, false), t0v = P(j, true), t1v = P(j + 1, true);
          pos = pos.concat(b0, b1, t1v, b0, t1v, t0v);
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        var mat = matOverride || (row ? getMat(row) : coreMat);
        mat.side = THREE.DoubleSide;
        var mesh = new THREE.Mesh(geo, mat);
        addOutline(mesh);
        if (row) registerMesh(mesh, row);
        group.add(mesh);
        return mesh;
      }

      /* Turret shell sectors */
      for (var i = 0; i < 4; i++) {
        var infoS = secs[i], t0 = bounds[i], t1 = bounds[i + 1];
        var rBotFn = function (a) { return ringRadius(a, cBot); };
        var rTopFn = function (a) { return ringRadius(a, cTop); };
        if (infoS.split) {
          addBand(infoS.topRow, t0, t1, 0, h / 2, constFn(rBase), rTopFn);
          addBand(infoS.lowRow, t0, t1, -h / 2, 0, rBotFn, constFn(rBase));
        } else {
          addBand(infoS.row, t0, t1, -h / 2, h / 2, rBotFn, rTopFn);
        }
      }

      function addCap(ring, y, thick, row, upFacing) {
        var N = 96, pos = [];
        var yFace = upFacing ? y + thick : y - thick;
        for (var j = 0; j < N; j++) {
          var a0 = -Q / 2 + Math.PI * 2 * j / N, a1 = -Q / 2 + Math.PI * 2 * (j + 1) / N;
          var r0 = ringRadius(a0, ring), r1 = ringRadius(a1, ring);
          var p0 = [Math.sin(a0) * r0, yFace, Math.cos(a0) * r0];
          var p1 = [Math.sin(a1) * r1, yFace, Math.cos(a1) * r1];
          if (upFacing) pos = pos.concat([0, yFace, 0], p1, p0);
          else pos = pos.concat([0, yFace, 0], p0, p1);
          if (thick > 0) {
            var q0 = [p0[0], y, p0[2]], q1 = [p1[0], y, p1[2]];
            if (upFacing) pos = pos.concat(q0, q1, p1, q0, p1, p0);
            else pos = pos.concat(q0, p1, q1, q0, p0, p1);
          }
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        var mat = row ? getMat(row) : coreMat;
        mat.side = THREE.DoubleSide;
        var mesh = new THREE.Mesh(geo, mat);
        addOutline(mesh);
        if (row) registerMesh(mesh, row);
        group.add(mesh);
      }
      /* flush roof/floor plates: same outline as the shell, no raised lid */
      addCap(cTop, h / 2, 0, top.length ? top[0] : null, true);
      addCap(cBot, -h / 2, 0, bottom.length ? bottom[0] : null, false);

      /* Mantlet: vertical, 22.5° arc, 1/3 turret height, centered on the front */
      function shellRAt(theta, y) {
        var f = (y + h / 2) / h;
        return ringRadius(theta, cBot) * (1 - f) + ringRadius(theta, cTop) * f;
      }
      mantlet.forEach(function (z) {
        var arc = Math.PI / 8;
        var y0 = -h / 6, y1 = h / 6, off = tv * 2.1, inset = 0.008;
        var mAng = 0; /* vertical mantlet, centered on the front shell at mid-height */
        var N = 12, pos = [];
        function outerR(a, y) { return shellRAt(a, 0) + off - Math.tan(mAng) * y; }
        function innerR(a, y) { return shellRAt(a, 0) + inset - Math.tan(mAng) * y; }
        function P(a, r, y) { return [Math.sin(a) * r, y, Math.cos(a) * r]; }
        for (var j = 0; j < N; j++) {
          var a0 = -arc / 2 + arc * j / N, a1 = -arc / 2 + arc * (j + 1) / N;
          var oB0 = P(a0, outerR(a0, y0), y0), oB1 = P(a1, outerR(a1, y0), y0);
          var oT0 = P(a0, outerR(a0, y1), y1), oT1 = P(a1, outerR(a1, y1), y1);
          var iB0 = P(a0, innerR(a0, y0), y0), iB1 = P(a1, innerR(a1, y0), y0);
          var iT0 = P(a0, innerR(a0, y1), y1), iT1 = P(a1, innerR(a1, y1), y1);
          /* outer curved face */
          pos = pos.concat(oB0, oB1, oT1, oB0, oT1, oT0);
          /* top and bottom faces */
          pos = pos.concat(iT0, oT0, oT1, iT0, oT1, iT1);
          pos = pos.concat(iB0, oB1, oB0, iB0, iB1, oB1);
          /* end walls at the first and last segment */
          if (j === 0) pos = pos.concat(oB0, iB0, iT0, oB0, iT0, oT0);
          if (j === N - 1) pos = pos.concat(oB1, oT1, iT1, oB1, iT1, iB1);
        }
        var geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        geo.computeVertexNormals();
        var mat = getMat(z);
        mat.side = THREE.DoubleSide;
        var mesh = new THREE.Mesh(geo, mat);
        addOutline(mesh);
        registerMesh(mesh, z);
        group.add(mesh);
      });
      sside.forEach(function (z) {
        var off = tv * 1.3, y0 = -h * 0.36, y1 = h * 0.36;
        var rB = rBase + off, rT = rBase + off;
        addBand(z, Q / 2, 3 * Q / 2, y0, y1, constFn(rB), constFn(rT));
        addBand(z, 5 * Q / 2, 7 * Q / 2, y0, y1, constFn(rB), constFn(rT));
      });
      srear.forEach(function (z) {
        var off = tv * 1.3, y0 = -h * 0.375, y1 = h * 0.375;
        var rB = rBase + off, rT = rBase + off;
        addBand(z, 3 * Q / 2, 5 * Q / 2, y0, y1, constFn(rB), constFn(rT));
      });
    }

    /* Hull */
    var hullRows = zonesFor('hull');
    var hullGroup = new THREE.Group();
    hullGroup.position.y = H / 2;
    addPolyModel(hullGroup, W, H, L, hullRows);
    root.add(hullGroup);

    /* Superstructure */
    var superRows = zonesFor('super');
    var superH = 0;
    if (superRows.length) {
      var sd = d.s && d.s.length === 3 ? d.s : [L / SCALE * 0.78, W / SCALE * 0.9, H / SCALE * 0.5];
      var sL = Math.min(sd[0] * SCALE, L * 1.02), sW = Math.min(sd[1] * SCALE, W * 1.02), sH = Math.max(0.12, sd[2] * SCALE);
      superH = sH;
      function hullTopOf(keys, span) {
        var r = pickRow(hullRows, keys);
        return clampAbs(Math.tan(radOf(r)) * (span / 2), span * 0.42);
      }
      function superBotOf(keys, span) {
        var r = pickRow(superRows, keys);
        return clampAbs(Math.tan(radOf(r)) * (span / 2), span * 0.42);
      }
      var hF = hullTopOf(['upper_front', 'front', 'lower_front'], H);
      var hR = hullTopOf(['upper_rear', 'rear', 'lower_rear'], H);
      var hS = hullTopOf(['upper_side', 'side', 'lower_side'], W);
      var sF = superBotOf(['lower_front', 'front', 'upper_front'], sH);
      var sR = superBotOf(['lower_rear', 'rear', 'upper_rear'], sH);
      var sS = superBotOf(['lower_side', 'side', 'upper_side'], sH);
      var hullTopHalfW = W / 2 - hS;
      sW = Math.min(sW, Math.max(0.2, hullTopHalfW * 2 - 2 * sS));
      var hullTopFront = L / 2 - hF;
      var hullTopRear = -L / 2 + hR;
      var superFrontBottom = sL / 2 + sF, superRearBottom = -sL / 2 - sR;
      var shiftZ = 0;
      if (superFrontBottom > hullTopFront) shiftZ -= superFrontBottom - hullTopFront;
      if (superRearBottom + shiftZ < hullTopRear) shiftZ += hullTopRear - (superRearBottom + shiftZ);
      var superGroup = new THREE.Group();
      superGroup.position.set(0, H + sH / 2, shiftZ);
      addPolyModel(superGroup, sW, sH, sL, superRows);
      root.add(superGroup);
    }

    /* Turret: cylindrical body, front mantlet covers a 22.5° arc and 1/3 turret height */
    var turRows = zonesFor('turret');
    if (turRows.length) {
      var tR = W * 0.31, tH = Math.max(0.16, H * 0.52);
      var turGroup = new THREE.Group();
      turGroup.position.set(0, H + superH + tH / 2, -L * 0.04);
      addCylinderTurret(turGroup, tR, tH, turRows);
      root.add(turGroup);
    }

    /* center model & fit */
    var bbox = new THREE.Box3().setFromObject(root);
    var center = bbox.getCenter(new THREE.Vector3());
    root.position.sub(center);
    var size = bbox.getSize(new THREE.Vector3());
    var radius = Math.max(size.length() * 0.5, 1.0);

    /* soft contact shadow under the model */
    (function () {
      var sc = document.createElement('canvas'); sc.width = sc.height = 128;
      var ctx = sc.getContext('2d');
      var grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      grd.addColorStop(0, 'rgba(22,24,18,0.46)');
      grd.addColorStop(0.55, 'rgba(22,24,18,0.24)');
      grd.addColorStop(1, 'rgba(22,24,18,0)');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, 128, 128);
      var tex = new THREE.CanvasTexture(sc);
      var sp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.9 }));
      var foot = Math.max(size.x, size.z) * 1.32;
      sp.scale.set(foot * 1.18, foot, 1);
      sp.rotation.x = -Math.PI / 2;
      sp.position.y = -size.y / 2 - 0.015;
      scene.add(sp);
    })();

    var target = new THREE.Vector3(0, 0, 0);
    var theta = -0.72, phi = 1.12, dist = radius * 2.9;
    var autoSpin = false, dragging = false, moved = false;
    var lastX = 0, lastY = 0;
    var selectedId = null;

    function updateCamera() {
      phi = Math.max(0.18, Math.min(Math.PI - 0.12, phi));
      dist = Math.max(radius * 1.35, Math.min(radius * 7.5, dist));
      var sp = Math.sin(phi), cp = Math.cos(phi);
      camera.position.set(
        target.x + dist * sp * Math.sin(theta),
        target.y + dist * cp,
        target.z + dist * sp * Math.cos(theta)
      );
      camera.lookAt(target);
    }

    function resize() {
      var w = stage.clientWidth || 640, h = stage.clientHeight || 400;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var raycaster = new THREE.Raycaster();
    var mouse = new THREE.Vector2();
    var allMeshes = [];
    root.traverse(function (o) { if (o.isMesh && o.userData.zone) allMeshes.push(o); });

    function hitAt(ev) {
      var r = canvas.getBoundingClientRect();
      mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      var hits = raycaster.intersectObjects(allMeshes, false);
      return hits.length ? hits[0].object.userData.zone : null;
    }

    var SEL_TINT = new THREE.Color(0xe8842e);
    function highlight(z) {
      Object.keys(plateMats).forEach(function (id) {
        var m = plateMats[id];
        if (m.userData.baseColor) m.color.copy(m.userData.baseColor);
        m.emissive.setHex(0x000000);
      });
      var lis = listEl.querySelectorAll('li');
      for (var i = 0; i < lis.length; i++) lis[i].classList.remove('cur');
      if (!z) return;
      var mat = plateMats[z.id];
      if (mat) {
        if (mat.userData.baseColor) mat.color.copy(mat.userData.baseColor).lerp(SEL_TINT, 0.42);
        else mat.color.setHex(0xe8842e);
        mat.emissive.setHex(0x26170a);
      }
      var li = listEl.querySelector('li[data-idx="' + z.id + '"]');
      if (li) li.classList.add('cur');
    }

    function select(z, scroll) {
      selectedId = z ? z.id : null;
      highlight(z);
      if (z) {
        showDetail(z);
        if (scroll) {
          var li = listEl.querySelector('li[data-idx="' + z.id + '"]');
          if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
        }
      }
    }

    canvas.addEventListener('pointerdown', function (e) {
      dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
      canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (dragging) {
        var dx = e.clientX - lastX, dy = e.clientY - lastY;
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        lastX = e.clientX; lastY = e.clientY;
        theta -= dx * 0.008;
        phi -= dy * 0.008;
        updateCamera();
      } else {
        var z = hitAt(e);
        if (z) {
          tip.textContent = grpName[z.grp] + ' · ' + z.short + ' · ' + fmt(z.t) + ' mm' + (z.ang ? ' @ ' + fmt(z.ang) + '°' : '');
          tip.style.display = 'block';
          canvas.style.cursor = 'pointer';
        } else {
          tip.style.display = 'none';
          canvas.style.cursor = 'grab';
        }
      }
    });
    function endDrag(e) {
      if (dragging && !moved) {
        var z = hitAt(e);
        if (z) select(z);
      }
      dragging = false;
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', function () { dragging = false; });
    canvas.addEventListener('pointerleave', function () { tip.style.display = 'none'; });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      dist *= Math.exp(e.deltaY * 0.0012);
      updateCamera();
    }, { passive: false });

    spinBtn.addEventListener('click', function () {
      autoSpin = !autoSpin;
      spinBtn.classList.toggle('on', autoSpin);
    });
    resetBtn.addEventListener('click', function () {
      root.rotation.y = 0;
      theta = -0.72; phi = 1.12; dist = radius * 2.9;
      updateCamera();
      select(null);
      tip.style.display = 'none';
    });

    updateCamera();
    function tick() {
      if (autoSpin && !dragging) root.rotation.y += 0.0022;
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    tick();
    /* default selection: thickest zone */
    var maxIdx = zones.indexOf(maxZone);
    if (maxIdx >= 0) select(maxZone);
  }

  for (var i = 0; i < labs.length; i++) initLab(labs[i]);
})();
