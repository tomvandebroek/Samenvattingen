// Hover/tik op een oranje nummerbolletje in een diagram = uitleg van dat nummer in een tooltip.
(function () {
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  var tip, openG = null, pinned = false;
  function getTip() {
    if (!tip) { tip = document.createElement('div'); tip.className = 'sv-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip); }
    return tip;
  }
  function clearOn() { document.querySelectorAll('.bdg.on,.hl-li').forEach(function (e) { e.classList.remove('on', 'hl-li'); }); }
  function hide() { if (tip) tip.hidden = true; clearOn(); openG = null; pinned = false; }
  function show(g, li, sticky) {
    var t = getTip();
    clearOn();
    t.innerHTML = '<span class="n">' + g.dataset.n + '</span><div>' + li.innerHTML.replace(/^(\s*(?:<[a-z]+>)?)\s*[①-⑳]\s*/, '$1') + '</div>';
    t.hidden = false;
    g.classList.add('on'); li.classList.add('hl-li');
    openG = g; pinned = !!sticky;
    var r = g.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    var y = r.top - h - 10; if (y < 8) y = r.bottom + 10;
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }
  function legendFor(svg) {
    var el = svg.closest('figure') || svg, hop = 0, map = {};
    while (el && hop < 4) {
      el = el.nextElementSibling; hop++;
      if (!el) break;
      if (el.querySelector('figure, svg')) break;
      var lis = el.querySelectorAll('li');
      for (var i = 0; i < lis.length; i++) {
        var c = (lis[i].textContent || '').trim().charAt(0), k = CIRC.indexOf(c);
        if (k >= 0 && !map[k + 1]) map[k + 1] = lis[i];
      }
      if (Object.keys(map).length) return map;
    }
    return map;
  }
  function setup(svg) {
    svg.dataset.tips = '1';
    var circles = svg.querySelectorAll('circle[fill="#f97316"], circle[fill="#fb923c"]');
    if (!circles.length) return;
    var map = legendFor(svg);
    circles.forEach(function (c) {
      var txt = c.nextElementSibling;
      if (!txt || txt.tagName.toLowerCase() !== 'text') return;
      var n = parseInt(txt.textContent, 10), li = map[n];
      if (!li) return;
      var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'bdg'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', 'Uitleg bij nummer ' + n); g.dataset.n = n;
      c.parentNode.insertBefore(g, c); g.appendChild(c); g.appendChild(txt);
      var hit = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      hit.setAttribute('cx', c.getAttribute('cx')); hit.setAttribute('cy', c.getAttribute('cy')); hit.setAttribute('r', '18');
      hit.setAttribute('fill', 'transparent'); g.insertBefore(hit, c);
      g.addEventListener('mouseenter', function () { if (!pinned) show(g, li, false); });
      g.addEventListener('mouseleave', function () { if (!pinned) hide(); });
      g.addEventListener('focus', function () { if (!pinned) show(g, li, false); });
      g.addEventListener('click', function (e) { e.stopPropagation(); if (pinned && openG === g) hide(); else show(g, li, true); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.click(); } });
      li.dataset.n = n;
      li.addEventListener('mouseenter', function () { g.classList.add('on'); li.classList.add('hl-li'); });
      li.addEventListener('mouseleave', function () { if (openG !== g) { g.classList.remove('on'); li.classList.remove('hl-li'); } });
    });
  }
  function scan() { document.querySelectorAll('#doc svg:not([data-tips])').forEach(setup); }
  document.addEventListener('click', function () { if (pinned) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', function () { if (pinned) hide(); }, true);
  var pend = 0;
  function later() { clearTimeout(pend); pend = setTimeout(scan, 80); }
  function init() {
    var d = document.getElementById('doc');
    if (!d) return setTimeout(init, 300);
    new MutationObserver(later).observe(d, { childList: true, subtree: true });
    scan();
  }
  init();
})();
