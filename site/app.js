// リール1本の演出。JS がなくても一覧は読める（ここは飾りと「どれで遊ぶか」の提案だけ）。
(function () {
  'use strict';
  var data;
  try { data = JSON.parse(document.getElementById('games-data').textContent); } catch (e) { return; }
  var games = data.games.filter(function (g) { return g.listed; });
  var strip = document.getElementById('reel-strip');
  var reel = strip && strip.parentNode;
  var result = document.getElementById('reel-result');
  var button = document.getElementById('spin');
  if (!strip || !games.length) return;

  var LOOPS = 6;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var spinning = false;

  strip.textContent = '';
  for (var l = 0; l < LOOPS; l++) {
    games.forEach(function (g) {
      var s = document.createElement('span');
      s.textContent = g.kanji;
      strip.appendChild(s);
    });
  }

  function cellHeight() { return strip.firstChild.getBoundingClientRect().height; }

  function show(g) {
    result.textContent = '';
    var p = document.createElement('p');
    if (g.status === 'published' && g.pagesPath) {
      var a = document.createElement('a');
      a.className = 'play';
      a.href = g.pagesPath;
      a.textContent = g.name + 'で遊ぶ';
      p.appendChild(a);
    } else {
      p.textContent = g.name + 'はいま作っています。';
    }
    result.appendChild(p);
    document.querySelectorAll('.game').forEach(function (el) {
      el.classList.toggle('pick', el.getAttribute('data-slug') === g.slug);
    });
  }

  function spin(prefer) {
    if (spinning) return;
    spinning = true;
    reel.classList.remove('stopped');
    var pool = prefer ? games.filter(prefer) : games;
    if (!pool.length) pool = games;
    var g = pool[Math.floor(Math.random() * pool.length)];
    var target = (LOOPS - 1) * games.length + games.indexOf(g);
    var h = cellHeight();
    strip.style.transition = 'none';
    strip.style.transform = 'translateY(0)';
    void strip.offsetHeight;
    strip.style.transition = reduce ? 'none' : 'transform 1.6s cubic-bezier(.15,.7,.25,1.08)';
    strip.style.transform = 'translateY(' + (-target * h) + 'px)';
    var done = function () {
      spinning = false;
      reel.classList.add('stopped');
      show(g);
    };
    if (reduce) done(); else setTimeout(done, 1650);
  }

  button.hidden = false;
  button.addEventListener('click', function () { spin(); });
  // 初めの1回は、公開中のゲームに止める
  spin(function (g) { return g.status === 'published'; });
})();
