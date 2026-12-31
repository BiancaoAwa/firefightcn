/* Firefight交战 中文网站 — 单位维基 · 装备展示（已并入 Units 页面） */
(function () {
  var data = window.SHOWCASE_DATA || [];
  var grid = document.getElementById('showcaseGrid');
  if (!grid) return;

  var chipsEl = document.getElementById('scChips');
  var nationEl = document.getElementById('scNation');
  var searchEl = document.getElementById('scSearch');
  var statusEl = document.getElementById('scStatus');
  var moreEl = document.getElementById('scMore');
  var cats = ['全部', '车辆', '反坦克炮与火炮', '步兵', '飞机', '地图'];
  var state = { cat: '全部', nation: '全部', q: '', limit: 48 };

  function countCat(c) {
    if (c === '全部') return data.length;
    var n = 0;
    for (var i = 0; i < data.length; i++) if (data[i][1] === c) n++;
    return n;
  }

  cats.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sc-chip' + (c === '全部' ? ' cur' : '');
    b.setAttribute('data-cat', c);
    b.textContent = c + ' ' + countCat(c);
    b.addEventListener('click', function () {
      state.cat = c;
      state.limit = 48;
      if (c === '地图') { state.nation = '全部'; nationEl.value = '全部'; }
      updateChips();
      render();
    });
    chipsEl.appendChild(b);
  });

  function updateChips() {
    var bs = chipsEl.querySelectorAll('.sc-chip');
    for (var i = 0; i < bs.length; i++) {
      bs[i].classList.toggle('cur', bs[i].getAttribute('data-cat') === state.cat);
    }
  }

  var nationCount = {};
  data.forEach(function (e) {
    if (e[2] && e[2] !== '—') nationCount[e[2]] = (nationCount[e[2]] || 0) + 1;
  });
  Object.keys(nationCount).sort(function (a, b) { return nationCount[b] - nationCount[a]; })
    .forEach(function (n) {
      var o = document.createElement('option');
      o.value = n;
      o.textContent = n + '（' + nationCount[n] + '）';
      nationEl.appendChild(o);
    });
  nationEl.options[0].textContent = '全部国家';

  nationEl.addEventListener('change', function () {
    state.nation = nationEl.value;
    state.limit = 48;
    render();
  });

  searchEl.addEventListener('input', function () {
    state.q = searchEl.value.trim().toLowerCase();
    state.limit = 48;
    render();
  });

  function filtered() {
    return data.filter(function (e) {
      if (state.cat !== '全部' && e[1] !== state.cat) return false;
      if (state.nation !== '全部' && e[2] !== state.nation) return false;
      if (state.q) {
        var hay = (e[0] + ' ' + e[1] + ' ' + e[2] + ' ' + e[3] + ' ' + e[6]).toLowerCase();
        if (hay.indexOf(state.q) === -1) return false;
      }
      return true;
    });
  }

  function metaOf(e) {
    return e[1] === '地图'
      ? 'MAP · ' + e[6] + ' · 9 个剧本'
      : e[2] + ' · ' + e[3] + (e[6] ? ' · ' + e[6] : '');
  }

  function viewsOf(e) {
    var meta = metaOf(e);
    var arr = [];
    if (e[7]) {
      arr.push({ src: e[7], title: e[0] + ' · 俯视图', meta: meta + ' · TOP VIEW', link: e[5], pixelated: true });
      arr.push({ src: e[4], title: e[0] + ' · 侧视图', meta: meta + ' · SIDE VIEW', link: e[5], pixelated: false });
    } else {
      var isMap = e[1] === '地图';
      var isAir = e[1] === '飞机';
      arr.push({ src: e[4], title: e[0] + (isMap ? '' : (isAir ? ' · 俯视图' : ' · 侧视图')), meta: meta + (isMap ? '' : (isAir ? ' · TOP VIEW' : ' · SIDE VIEW')), link: e[5], pixelated: isAir });
    }
    return arr;
  }

  function flatViews(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) out = out.concat(viewsOf(list[i]));
    return out;
  }

  function indexOfEntry(list, entryIndex) {
    var n = 0;
    for (var i = 0; i < entryIndex; i++) n += viewsOf(list[i]).length;
    return n;
  }

  function render() {
    var list = filtered();
    var shown = list.slice(0, state.limit);
    grid.innerHTML = '';
    shown.forEach(function (e, i) {
      var card = document.createElement('article');
      card.className = 'sc-card';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sc-thumb';
      btn.setAttribute('aria-label', '查看大图：' + e[0]);
      if (e[7]) {
        var duo = document.createElement('div');
        duo.className = 'sc-duo';
        var top = document.createElement('img');
        top.className = 'sc-top';
        top.src = e[7]; top.alt = e[0] + ' 俯视图'; top.loading = 'lazy'; top.decoding = 'async';
        var side = document.createElement('img');
        side.className = 'sc-side';
        side.src = e[4]; side.alt = e[0] + ' 侧视图'; side.loading = 'lazy'; side.decoding = 'async';
        duo.appendChild(top); duo.appendChild(side);
        btn.appendChild(duo);
      } else {
        var im = document.createElement('img');
        im.src = e[4];
        im.alt = e[0];
        im.loading = 'lazy';
        im.decoding = 'async';
        if (e[1] === '飞机') im.style.imageRendering = 'pixelated';
        btn.appendChild(im);
      }
      btn.addEventListener('click', function () {
        window.FFViewer.open(flatViews(list), indexOfEntry(list, i));
      });
      var info = document.createElement('div');
      info.className = 'sc-info';
      var a = document.createElement('a');
      a.className = 'sc-title';
      a.href = e[5];
      a.textContent = e[0];
      a.title = e[0];
      var m = document.createElement('div');
      m.className = 'sc-meta';
      m.textContent = e[1] === '地图' ? 'MAP · ' + e[6] : e[2] + ' · ' + e[3] + (e[7] ? ' · 俯/侧' : '');
      info.appendChild(a);
      info.appendChild(m);
      card.appendChild(btn);
      card.appendChild(info);
      grid.appendChild(card);
    });
    statusEl.textContent = list.length
      ? '显示 ' + shown.length + ' / ' + list.length + ' 项' + (state.cat === '地图' ? '（地图无国家分组）' : '')
      : '没有匹配的条目。';
    moreEl.style.display = shown.length < list.length ? 'block' : 'none';
  }

  moreEl.addEventListener('click', function () {
    state.limit += 48;
    render();
  });

  render();
})();
