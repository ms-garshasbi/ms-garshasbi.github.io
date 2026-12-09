/* M. G. Herabad — site scripts (no dependencies) */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { sessionStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-toggle");
  var menu = document.querySelector(".menu");
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Footer year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Toast ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  /* ---------- Copy email / citation ---------- */
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-copy]");
    if (b) {
      ev.preventDefault();
      copy(b.getAttribute("data-copy")).then(function () { toast("Copied to clipboard"); });
      return;
    }
    var c = ev.target.closest("[data-cite]");
    if (c) {
      ev.preventDefault();
      var pub = c.closest(".pub");
      var authors = pub.querySelector(".authors").textContent.trim();
      var title = pub.querySelector("h3").textContent.trim();
      var venue = pub.querySelector(".venue").textContent.trim();
      var link = pub.querySelector("h3 a") ? pub.querySelector("h3 a").href : "";
      copy(authors + ', "' + title + '," ' + venue + "." + (link ? " " + link : ""))
        .then(function () { toast("Citation copied"); });
    }
  });

  /* ---------- Publication filters + search ---------- */
  var list = document.querySelector("[data-pubs]");
  if (list) {
    var pubs = Array.prototype.slice.call(list.querySelectorAll(".pub"));
    var groups = Array.prototype.slice.call(list.querySelectorAll(".year-group"));
    var buttons = document.querySelectorAll(".filters button");
    var input = document.querySelector(".search input");
    var empty = document.querySelector(".empty");
    var counter = document.querySelector("[data-count]");
    var type = "all";

    function apply() {
      var q = (input && input.value || "").toLowerCase().trim();
      var shown = 0;
      pubs.forEach(function (p) {
        var isFa = p.getAttribute("data-lang") === "fa";
        var isMag = p.getAttribute("data-type") === "magazine";
        var okType = type === "fa" ? isFa : (!isFa && (type === "all" || p.getAttribute("data-type") === type));
        var okQ = !q || p.textContent.toLowerCase().indexOf(q) !== -1;
        var ok = okType && okQ;
        p.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach(function (g) {
        g.hidden = !g.querySelector(".pub:not([hidden])");
      });
      var faSec = list.querySelector(".fa-section"), mainList = list.querySelector(".main-list");
      if (faSec) faSec.hidden = type !== "fa";
      if (mainList) mainList.hidden = type === "fa";
      if (empty) empty.style.display = shown ? "none" : "block";
      if (counter) counter.textContent = shown;
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        type = b.getAttribute("data-filter");
        apply();
      });
    });
    if (input) input.addEventListener("input", apply);

    var sortSel = document.querySelector(".sort select");
    var listEl = list.querySelector(".pub-list");
    function sortPubs() {
      if (!sortSel || !listEl) return;
      var mode = sortSel.value;
      pubs.sort(function (a, b) {
        var da = a.getAttribute("data-date"), db = b.getAttribute("data-date");
        if (mode === "old") return da < db ? -1 : da > db ? 1 : 0;
        if (mode === "quality") {
          var qa = +a.getAttribute("data-q"), qb = +b.getAttribute("data-q");
          if (qa !== qb) return qa - qb;
        }
        return da > db ? -1 : da < db ? 1 : 0;
      });
      pubs.forEach(function (p) { p.parentNode.appendChild(p); });
    }
    if (sortSel) sortSel.addEventListener("change", sortPubs);
    apply();
  }

  /* ---------- Hero: edge–cloud network animation ---------- */
  var canvas = document.getElementById("net");
  if (canvas && canvas.getContext && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var ctx = canvas.getContext("2d");
    var W, H, dpr, nodes = [], packets = [], raf;

    function css(v) { return getComputedStyle(root).getPropertyValue(v).trim(); }

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = [];
      // three tiers: devices (bottom), edge (middle), cloud (top)
      var tiers = [
        { n: Math.max(10, Math.round(W / 70)), y: 0.86, r: 2.2, tier: 0 },
        { n: Math.max(5, Math.round(W / 170)), y: 0.55, r: 3.6, tier: 1 },
        { n: 3, y: 0.18, r: 5.5, tier: 2 }
      ];
      tiers.forEach(function (t) {
        for (var i = 0; i < t.n; i++) {
          var x = (W * (i + 0.5)) / t.n + (Math.random() - 0.5) * (W / t.n) * 0.5;
          var yy = H * t.y + (Math.random() - 0.5) * H * 0.08;
          nodes.push({ x: x, y: yy, bx: x, by: yy, r: t.r, tier: t.tier, ph: Math.random() * 6.28 });
        }
      });
      // links: each node connects to nearest 1-2 nodes in the tier above
      nodes.forEach(function (a) {
        a.up = nodes.filter(function (b) { return b.tier === a.tier + 1; })
          .sort(function (p, q) { return Math.abs(p.x - a.x) - Math.abs(q.x - a.x); })
          .slice(0, a.tier === 0 ? 1 : 2);
      });
    }

    function spawn() {
      var src = nodes.filter(function (n) { return n.tier < 2; });
      var a = src[Math.floor(Math.random() * src.length)];
      if (!a || !a.up.length) return;
      var b = a.up[Math.floor(Math.random() * a.up.length)];
      packets.push({ a: a, b: b, t: 0, s: 0.006 + Math.random() * 0.01 });
    }

    var tick = 0;
    function frame() {
      tick++;
      var accent = css("--accent"), accent2 = css("--accent-2"), accent3 = css("--accent-3"), line = css("--border-strong");
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(function (n) {
        n.x = n.bx + Math.sin(tick * 0.01 + n.ph) * 3;
        n.y = n.by + Math.cos(tick * 0.012 + n.ph) * 2;
      });
      ctx.lineWidth = 1;
      ctx.strokeStyle = line;
      nodes.forEach(function (a) {
        a.up.forEach(function (b) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        });
      });
      nodes.forEach(function (n) {
        ctx.beginPath();
        ctx.fillStyle = n.tier === 2 ? accent2 : n.tier === 1 ? accent : accent3;
        ctx.arc(n.x, n.y, n.r, 0, 6.283);
        ctx.fill();
      });
      if (tick % 9 === 0 && packets.length < 40) spawn();
      packets = packets.filter(function (p) {
        p.t += p.s;
        if (p.t >= 1) return false;
        var x = p.a.x + (p.b.x - p.a.x) * p.t, yy = p.a.y + (p.b.y - p.a.y) * p.t;
        ctx.beginPath(); ctx.fillStyle = accent; ctx.globalAlpha = 0.9;
        ctx.arc(x, yy, 1.8, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
        return true;
      });
      raf = requestAnimationFrame(frame);
    }

    build(); frame();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 150); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf); else frame();
    });
  }
})();

/* ---------- Theses tabs ---------- */
(function () {
  var bar = document.querySelector("[data-theses]");
  if (!bar) return;
  var btns = Array.prototype.slice.call(bar.querySelectorAll("button[data-thesis]"));
  var ids = btns.map(function (b) { return b.getAttribute("data-thesis"); });
  function show(id) {
    if (ids.indexOf(id) === -1) id = "phd";
    ids.forEach(function (k) { var s = document.getElementById(k); if (s) s.hidden = k !== id; });
    btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-thesis") === id ? "true" : "false"); });
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-thesis");
      show(id);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });
  show(location.hash.slice(1));
})();

/* ---------- Talks filter ---------- */
(function () {
  var bar = document.querySelector("[data-talks]");
  if (!bar) return;
  var btns = Array.prototype.slice.call(bar.querySelectorAll("button[data-kind]"));
  var items = Array.prototype.slice.call(document.querySelectorAll(".tk"));
  function apply(kind) {
    items.forEach(function (li) {
      li.hidden = kind !== "all" && li.getAttribute("data-kind") !== kind;
    });
    btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-kind") === kind ? "true" : "false"); });
  }
  btns.forEach(function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-kind")); }); });
  var hash = location.hash.slice(1);
  var byHash = btns.filter(function (b) { return b.getAttribute("data-kind") === hash; })[0];
  var first = byHash || bar.querySelector('button[aria-pressed="true"]') || btns[0];
  apply(first.getAttribute("data-kind"));
  btns.forEach(function (b) { b.addEventListener("click", function () { if (history.replaceState) history.replaceState(null, "", "#" + b.getAttribute("data-kind")); }); });
})();
