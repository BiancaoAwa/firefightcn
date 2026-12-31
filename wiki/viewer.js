/* Firefight交战 中文网站 — 通用图片查看器 / universal image viewer */
(function () {
  var overlay, imgEl, titleEl, metaEl, linkEl, prevBtn, nextBtn;
  var list = [], cur = -1;

  function ensure() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'ffv-overlay';
    overlay.innerHTML = '<button type="button" class="ffv-close" aria-label="关闭">×</button>'
      + '<div class="ffv-stage">'
      + '<button type="button" class="ffv-btn ffv-prev" aria-label="上一张">‹</button>'
      + '<img class="ffv-img" alt="">'
      + '<button type="button" class="ffv-btn ffv-next" aria-label="下一张">›</button>'
      + '<div class="ffv-cap"><b class="ffv-title"></b><span class="ffv-meta"></span><a class="ffv-link" target="_self">打开条目 →</a></div>'
      + '</div>';
    document.body.appendChild(overlay);
    imgEl = overlay.querySelector('.ffv-img');
    titleEl = overlay.querySelector('.ffv-title');
    metaEl = overlay.querySelector('.ffv-meta');
    linkEl = overlay.querySelector('.ffv-link');
    prevBtn = overlay.querySelector('.ffv-prev');
    nextBtn = overlay.querySelector('.ffv-next');
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay || e.target.closest('.ffv-close')) hide();
    });
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('on')) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
  }

  function show() {
    var it = list[cur];
    if (!it) return;
    imgEl.src = it.src;
    imgEl.alt = it.title || '';
    imgEl.style.imageRendering = it.pixelated ? 'pixelated' : 'auto';
    titleEl.textContent = it.title || '';
    metaEl.textContent = it.meta || '';
    if (it.link) {
      linkEl.href = it.link;
      linkEl.style.display = 'inline-block';
    } else {
      linkEl.style.display = 'none';
    }
    var multi = list.length > 1;
    prevBtn.style.display = nextBtn.style.display = multi ? 'block' : 'none';
  }

  function step(d) {
    if (list.length < 2) return;
    cur = (cur + d + list.length) % list.length;
    show();
  }

  function hide() {
    if (overlay) overlay.classList.remove('on');
    document.documentElement.style.overflow = '';
  }

  function open(items, idx) {
    ensure();
    list = items || [];
    cur = typeof idx === 'number' ? idx : 0;
    show();
    overlay.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
  }

  window.FFViewer = { open: open, close: hide };

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    /* 单位条目：俯视图 / 侧视图成组预览 */
    var shot = e.target.closest('.pv-shot');
    if (shot) {
      var wrap = shot.closest('.unit-preview');
      var imgs = wrap ? Array.prototype.slice.call(wrap.querySelectorAll('img')) : [shot.querySelector('img')];
      var items = imgs.map(function (im) {
        return {
          src: im.getAttribute('src'),
          title: im.getAttribute('alt') || '',
          meta: im.getAttribute('data-meta') || '',
          link: '',
          pixelated: im.getAttribute('src').indexOf('images/top/') === 0
        };
      });
      open(items, Math.max(0, imgs.indexOf(shot.querySelector('img'))));
      e.preventDefault();
      return;
    }
    var img = e.target.closest('.main img');
    if (!img || img.closest('.sc-thumb') || img.closest('.unit-preview') || img.closest('.ffv-overlay')) return;
    var a = img.closest('a');
    var href = a ? a.getAttribute('href') : '';
    var cap = img.getAttribute('alt') || (a ? a.textContent.trim() : '');
    if (a) e.preventDefault();
    open([{ src: img.getAttribute('src'), title: cap, meta: '', link: href }], 0);
  });
})();
