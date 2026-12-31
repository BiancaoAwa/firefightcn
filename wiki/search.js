/* 交战中文 Wiki —— 站内即时搜索（纯静态，读取 search-index.js） */
(function () {
  var idx = window.WIKI_INDEX || [];
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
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
    box.appendChild(title);
    box.appendChild(input);
    box.appendChild(res);
    side.insertBefore(box, side.firstChild);

    var norm = function (s) { return String(s || "").toLowerCase(); };
    var rows = idx.map(function (e) { return { t: e[0], g: e[1] || "", u: e[2], lt: norm(e[0]), lg: norm((e[1] || "") + " " + e[2]) }; });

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
        var ql = norm(q).trim();
        var score = r.lt === ql ? 0 : (r.lt.indexOf(ql) === 0 ? 1 : (r.lt.indexOf(ql) >= 0 ? 2 : 3));
        out.push({ r: r, s: score });
      }
      out.sort(function (a, b) { return a.s - b.s || a.r.lt.localeCompare(b.r.lt); });
      return out;
    }

    function render(list) {
      res.textContent = "";
      if (!list.length) {
        var none = document.createElement("div");
        none.className = "snone";
        none.textContent = "无匹配条目";
        res.appendChild(none);
        res.hidden = false;
        return;
      }
      var head = document.createElement("div");
      head.className = "scount";
      head.textContent = "命中 " + list.length + " 条" + (list.length > 15 ? " · 显示前 15 条" : "");
      res.appendChild(head);
      for (var i = 0; i < list.length && i < 15; i++) {
        var r = list[i].r;
        var a = document.createElement("a");
        a.className = "sitem";
        a.href = r.u;
        var b = document.createElement("b");
        b.textContent = r.t;
        a.appendChild(b);
        if (r.g) {
          var s = document.createElement("small");
          s.textContent = r.g;
          a.appendChild(s);
        }
        res.appendChild(a);
      }
      res.hidden = false;
    }

    input.addEventListener("input", function () {
      var q = input.value.trim();
      if (!q) { res.hidden = true; res.textContent = ""; return; }
      render(search(q));
    });
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        var first = res.querySelector("a.sitem");
        if (first) window.location.href = first.href;
      } else if (ev.key === "Escape") {
        input.value = ""; res.hidden = true; input.blur();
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
    document.addEventListener("keydown", function (ev) {
      var tag = (ev.target && ev.target.tagName || "").toLowerCase();
      if (ev.key === "/" && tag !== "input" && tag !== "textarea") { ev.preventDefault(); input.focus(); input.select(); }
    });
  });
})();
