/* 历史版本对比 —— Firefight交战 中文网站 */
(function () {
  var table = document.querySelector('.versions-table');
  if (!table) return;
  var fromSel = document.getElementById('vdFrom');
  var toSel = document.getElementById('vdTo');
  var out = document.getElementById('vdResult');
  var stat = document.getElementById('vdStats');
  if (!fromSel || !toSel || !out) return;

  /* 表格自上而下为新 → 旧，这里反转为旧 → 新 */
  var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr')).reverse();
  var versions = rows.map(function (tr) {
    var td = tr.children;
    var ver = td[0].textContent.trim();
    return {
      ver: ver,
      date: td[1].textContent.trim(),
      text: td[2].textContent.trim(),
      major: /\.[0-9]+\.0$/.test(ver) || tr.classList.contains('major'),
      tr: tr
    };
  });
  function cmp(a, b) {
    var x = a.split('.').map(Number), y = b.split('.').map(Number);
    for (var i = 0; i < 3; i++) { if (x[i] !== y[i]) return x[i] - y[i]; }
    return 0;
  }
  versions.sort(function (a, b) { return cmp(a.ver, b.ver); });

  /* 填充下拉选项（新版本在上更方便选择） */
  versions.slice().reverse().forEach(function (v) {
    var a = document.createElement('option'); a.value = v.ver; a.textContent = v.ver + (v.major ? ' · 功能版' : ''); fromSel.appendChild(a);
    var b = a.cloneNode(true); toSel.appendChild(b);
  });
  function nearest(ver) {
    var best = versions[0].ver;
    versions.forEach(function (v) { if (cmp(v.ver, ver) <= 0) best = v.ver; });
    return best;
  }
  fromSel.value = nearest('11.7.0');
  toSel.value = versions[versions.length - 1].ver;

  function splitClauses(text) {
    return text.replace(/[。.]$/, '').split(/[；;]/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function isFixClause(c) {
    return /修复|崩溃|过快|不合理|不可|拦截|检查|越界|负数/.test(c) && !/新增|改进|加强|扩大|可设置|可发射|可播放|现在/.test(c);
  }
  function render() {
    var from = fromSel.value, to = toSel.value;
    rows.forEach(function (tr) { tr.classList.remove('in-range'); });
    if (cmp(from, to) > 0) {
      stat.innerHTML = '';
      out.innerHTML = '<p class="vd-empty">起始版本晚于目标版本，请交换两侧版本后再查看。</p>';
      return;
    }
    var range = versions.filter(function (v) { return cmp(v.ver, from) > 0 && cmp(v.ver, to) <= 0; });
    var fromV = versions.filter(function (v) { return v.ver === from; })[0];
    var toV = versions.filter(function (v) { return v.ver === to; })[0];
    var featureVers = [], fixVers = [], clauses = [], fixes = [];
    range.forEach(function (v) {
      v.tr.classList.add('in-range');
      var cs = splitClauses(v.text);
      var f = cs.filter(function (c) { return !isFixClause(c); });
      var x = cs.filter(isFixClause);
      if (f.length) featureVers.push(v);
      if (x.length && !f.length) fixVers.push(v);
      f.forEach(function (c) { clauses.push({ ver: v.ver, major: v.major, text: c }); });
      x.forEach(function (c) { if (!/^修复(若干)?小(问题|bug)/.test(c)) fixes.push({ ver: v.ver, text: c }); });
    });
    var days = 0;
    if (fromV && toV) days = Math.round((new Date(toV.date) - new Date(fromV.date)) / 86400000);
    if (stat) {
      stat.innerHTML =
        '<div><b>' + range.length + '</b><span>版本跨度 · Releases</span></div>' +
        '<div><b>' + featureVers.length + '</b><span>含内容更新 · Feature Releases</span></div>' +
        '<div><b>' + clauses.length + '</b><span>变化条目 · Changes</span></div>' +
        '<div><b>' + (days > 0 ? days + ' 天' : '同日') + '</b><span>时间跨度 · Interval</span></div>';
    }
    var html = '<div class="vd-range"><span class="vd-base">基准 ' + from + '</span><i>→</i><span class="vd-target">目标 ' + to + '</span>' +
      '<span class="vd-note">' + (range.length ? '共跨越 ' + range.length + ' 个版本' : '两个版本相同，没有差异') + '</span></div>';
    if (range.length) {
      html += '<h3>内容与机制变化 <em>Changes</em></h3>';
      if (!featureVers.length) html += '<p class="vd-empty">该区间没有新增内容或机制调整，仅包含修复。</p>';
      else {
        html += '<ol class="vd-list">';
        featureVers.forEach(function (v) {
          html += '<li><a class="vd-ver' + (v.major ? ' major' : '') + '" href="#v' + v.ver + '">' + v.ver + '</a><time>' + v.date + '</time><div class="vd-items">';
          splitClauses(v.text).forEach(function (c) {
            var bad = isFixClause(c);
            html += '<span class="vd-item' + (bad ? ' fix' : '') + '">' + (bad ? '修复：' : '') + c.replace(/^修复/, '') + '</span>';
          });
          html += '</div></li>';
        });
        html += '</ol>';
      }
      html += '<h3>纯修复版本 <em>Bug Fixes</em></h3>';
      html += '<p class="vd-fixvers">' + (fixVers.length ? fixVers.map(function (v) { return '<a href="#v' + v.ver + '">' + v.ver + '</a>'; }).join('') : '<span class="vd-none">无</span>') + '</p>';
      if (fixes.length) {
        html += '<ul class="vd-fixlist">';
        fixes.forEach(function (f) { html += '<li><b>' + f.ver + '</b>' + f.text + '</li>'; });
        html += '</ul>';
      }
    }
    html += '<p class="vd-tip">对比范围不含基准版本本身；版本号中的 x.y.0 为功能更新版本，其余为修复或微调版本。数据基线：13.4.1.0。</p>';
    out.innerHTML = html;
  }
  /* 给表格行补锚点，点击对比结果版本号可直接定位 */
  rows.forEach(function (tr) {
    var td = tr.children[0];
    var ver = td.textContent.trim();
    if (!td.querySelector('a')) td.innerHTML = '<a name="v' + ver + '"></a>' + ver;
  });
  fromSel.addEventListener('change', render);
  toSel.addEventListener('change', render);
  Array.prototype.forEach.call(document.querySelectorAll('.vd-presets button'), function (btn) {
    btn.addEventListener('click', function () {
      fromSel.value = btn.getAttribute('data-from');
      toSel.value = btn.getAttribute('data-to');
      render();
    });
  });
  render();
})();
