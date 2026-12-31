/* 交战中文 Wiki —— 站内即时搜索（纯静态，读取 search-index.js） */
(function () {
  var idx = window.WIKI_INDEX || [];
  var PAGE = 20;
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function norm(s) { return String(s || "").toLowerCase(); }
  ready(function () {
    var side = document.querySelector(".sidebar");
    if (!side) return;
    var box = document.createElement("div");
    box.className = "box sbox";
    var title = document.createElement("div");
    title.className = "box-title";
    title.textContent = "搜索 / Search";
    var input = document.createElement("input");
    input.className = "sinput";
    input.type = "search";
    input.placeholder = "名称、国家、类型、内部 ID…";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("aria-label", "搜索 Wiki 条目");
    var res = document.createElement("div");
    res.className = "sres";
    res.hidden = true;
    res.setAttribute("aria-live", "polite");
    box.appendChild(title);
    box.appendChild(input);
    box.appendChild(res);
    side.insertBefore(box, side.firstChild);

    var rows = idx.map(function (e) {
      return { t: e[0], g: e[1] || "", u: e[2], lt: norm(e[0]), lg: norm((e[1] || "") + " " + e[2]) };
    });
    var state = { list: [], shown: 0, toks: [] };

    function search(q) {
      var toks = norm(q).split(/\s+/).filter(Boolean);
      if (!toks.length) return [];
      var out = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], ok = true;
        for (var k = 0; k < toks.length; k++) {
          if (r.lt.indexOf(toks[k]) < 0 && r.lg.indexOf(toks[k]) < 0) { ok = false; break; }
        }
        if (!ok) continue;
        var ql = toks.join(" ");
        var score = r.lt === ql ? 0 : (r.lt.indexOf(toks[0]) === 0 ? 1 : (r.lt.indexOf(toks[0]) >= 0 ? 2 : (r.lg.indexOf(toks[0]) === 0 ? 3 : 4)));
        out.push({ r: r, s: score });
      }
      out.sort(function (a, b) { return a.s - b.s || a.r.lt.localeCompare(b.r.lt); });
      return out.map(function (x) { return x.r; });
    }

    function mark(text, toks) {
      var frag = document.createDocumentFragment();
      if (!toks.length) { frag.appendChild(document.createTextNode(text)); return frag; }
      var re = new RegExp("(" + toks.slice().sort(function (a, b) { return b.length - a.length; }).map(escRe).join("|") + ")", "gi");
      var last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var mk = document.createElement("mark");
        mk.textContent = m[0];
        frag.appendChild(mk);
        last = m.index + m[0].length;
        if (!m[0].length) re.lastIndex++;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      return frag;
    }

    function render(reset) {
      if (reset) { res.textContent = ""; state.shown = 0; }
      if (!state.list.length) {
        var none = document.createElement("div");
        none.className = "snone";
        none.textContent = "无匹配条目";
        res.appendChild(none);
        res.hidden = false;
        return;
      }
      var head = res.querySelector(".scount");
      if (!head) { head = document.createElement("div"); head.className = "scount"; res.appendChild(head); }
      var oldMore = res.querySelector(".smore");
      if (oldMore) oldMore.remove();
      var start = state.shown;
      var end = Math.min(state.list.length, start + PAGE);
      for (var i = start; i < end; i++) {
        var r = state.list[i];
        var a = document.createElement("a");
        a.className = "sitem";
        a.href = r.u;
        var b = document.createElement("b");
        b.appendChild(mark(r.t, state.toks));
        a.appendChild(b);
        if (r.g) {
          var s = document.createElement("small");
          s.appendChild(mark(r.g, state.toks));
          a.appendChild(s);
        }
        res.appendChild(a);
      }
      state.shown = end;
      head.textContent = "命中 " + state.list.length + " 条 · 显示 " + state.shown + " 条";
      if (state.shown < state.list.length) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "smore";
        btn.textContent = "显示更多（还有 " + (state.list.length - state.shown) + " 条）";
        btn.addEventListener("click", function () { render(false); });
        res.appendChild(btn);
      }
      res.hidden = false;
    }

    function update() {
      var q = input.value.trim();
      if (!q) { res.hidden = true; res.textContent = ""; state.list = []; state.shown = 0; return; }
      state.toks = norm(q).split(/\s+/).filter(Boolean);
      state.list = search(q);
      render(true);
    }
    input.addEventListener("input", update);
    input.addEventListener("focus", function () { if (!input.value.trim()) return; if (!res.firstChild) update(); else res.hidden = false; });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        var first = res.querySelector("a.sitem");
        if (first) window.location.href = first.href;
      } else if (ev.key === "Escape") {
        input.value = ""; res.hidden = true; res.textContent = ""; input.blur();
      } else if (ev.key === "ArrowDown") {
        var firstA = res.querySelector("a.sitem");
        if (firstA) { ev.preventDefault(); firstA.focus(); }
      }
    });
    res.addEventListener("keydown", function (ev) {
      var a = ev.target.closest ? ev.target.closest("a.sitem") : null;
      if (!a) return;
      if (ev.key === "ArrowDown" && a.nextElementSibling && a.nextElementSibling.classList.contains("sitem")) { ev.preventDefault(); a.nextElementSibling.focus(); }
      if (ev.key === "ArrowUp") { ev.preventDefault(); var prev = a.previousElementSibling; if (prev && prev.classList.contains("sitem")) prev.focus(); else input.focus(); }
      if (ev.key === "Escape") { input.focus(); input.select(); }
    });
    document.addEventListener("click", function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains("smore")) return;
      if (!box.contains(ev.target)) res.hidden = true;
    });
    document.addEventListener("keydown", function (ev) {
      var tag = (ev.target && ev.target.tagName || "").toLowerCase();
      if (ev.key === "/" && tag !== "input" && tag !== "textarea") { ev.preventDefault(); input.focus(); input.select(); }
    });
  });
})();
