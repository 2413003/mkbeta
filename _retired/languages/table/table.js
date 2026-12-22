/* The language table: two people, one phone, half the time in each language. The questions are in cards.js. */
(function (R) {
  'use strict';
  var main = document.getElementById('main'), stop = document.getElementById('stop'), el = R.el, KEY = 'mk-languages-table', OTHER = 'other';
  var set = R.load(KEY, { a: 'en', b: 'es', level: 'easy', mins: 10 }), timer = null;
  function lang(id) { return window.LANGS.filter(function (l) { return l[0] === id; })[0]; }
  function name(id) { return id === OTHER ? 'your other language' : lang(id)[1]; }
  function clear() { if (timer) { timer.stop(); timer = null; } main.textContent = ''; window.scrollTo(0, 0); }
  function foot(list) { var f = el('div', 'r-foot'); list.forEach(function (b) { var x = el('button', 'btn' + (b[2] ? ' quiet' : ''), b[0]); x.type = 'button'; x.addEventListener('click', b[1]); f.appendChild(x); }); main.appendChild(f); return f; }
  function focus() { var h = main.querySelector('h1, h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }

  function setup() {
    clear(); stop.hidden = true; R.awake(false);
    var body = el('div', 'r-body'), form = el('div', 'set'), err = el('p', 'err'); err.hidden = true; err.setAttribute('role', 'alert');
    body.appendChild(el('h1', '', 'Sit down and talk.')); body.appendChild(el('p', '', 'Put the phone between you. You’ll spend half the time in each language.'));
    function choose(label, key) {
      var f = el('label', 'field'), s = el('select'); f.appendChild(el('span', '', label));
      window.LANGS.forEach(function (l) { var o = el('option', '', l[1]); o.value = l[0]; s.appendChild(o); });
      var o = el('option', '', 'Another language'); o.value = OTHER; s.appendChild(o);
      s.value = set[key]; s.addEventListener('change', function () { set[key] = s.value; err.hidden = true; }); f.appendChild(s); form.appendChild(f);
    }
    function chips(label, key, list) {
      var f = el('fieldset'), box = el('div', 'chips'); f.appendChild(el('legend', 'legend', label));
      list.forEach(function (x) { var l = el('label', 'chip'), i = el('input'); i.type = 'radio'; i.name = key; i.checked = set[key] === x[0]; i.addEventListener('change', function () { set[key] = x[0]; }); l.appendChild(i); l.appendChild(el('span', '', x[1])); box.appendChild(l); });
      f.appendChild(box); form.appendChild(f);
    }
    choose('First language', 'a'); choose('Second language', 'b');
    chips('How much can you say?', 'level', [['easy', 'The basics'], ['chat', 'Quite a lot']]);
    chips('Time in each language', 'mins', [[5, '5 minutes'], [10, '10 minutes'], [20, '20 minutes']]);
    body.appendChild(form); body.appendChild(err); main.appendChild(body);
    foot([['Start talking', function () {
      if (set.a === set.b) { err.textContent = 'Choose two different languages.'; err.hidden = false; return; }
      R.save(KEY, set); R.ready(); R.awake(true); half(0, shuffle(window.CARDS[set.level]));
    }]]);
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // Each half starts from a different end of the pack, so nobody gets the same question twice.
  function half(n, pack) {
    clear(); stop.hidden = false;
    var id = n ? set.b : set.a, help = n ? set.a : set.b, at = n ? Math.floor(pack.length / 2) : 0, body = el('div', 'r-body');
    if (id !== 'en' && help !== 'en') help = 'en';
    var now = el('div', 'now' + (n ? ' b' : '')), left = el('output', '', R.clock(set.mins * 60)); now.appendChild(el('strong', '', id === OTHER ? 'Your other language' : 'Now: ' + lang(id)[1])); now.appendChild(left); body.appendChild(now);
    var say = el('h2', 'say'), also = el('p', 'also'); say.setAttribute('aria-live', 'polite'); body.appendChild(say); body.appendChild(also);
    function show() {
      var c = pack[at % pack.length], main = id === OTHER ? 'en' : id;
      say.textContent = c[main]; say.lang = main;
      if (id === OTHER) { also.textContent = 'Say it, and answer it, in your other language.'; also.lang = 'en'; }
      else { var h = help === OTHER ? 'en' : help; also.hidden = h === main; also.textContent = c[h]; also.lang = h; }
    }
    if (id !== OTHER) {
      var d = el('details', 'stuck'), ul = el('ul'); d.appendChild(el('summary', '', 'Stuck? Say this'));
      window.HELP[id].forEach(function (p, i) { var li = el('li'), b = el('b', '', p); b.lang = id; li.appendChild(b); if (id !== 'en') li.appendChild(el('span', '', window.HELP.en[i])); ul.appendChild(li); });
      d.appendChild(ul); body.appendChild(d);
    }
    show(); main.appendChild(body);
    foot([['Next question', function () { at++; show(); window.scrollTo(0, 0); }]]);
    timer = R.countdown(set.mins * 60, function (s) { left.textContent = R.clock(s); }, function () { R.chime(); if (n) finish(); else swap(pack); });
    timer.start(); focus();
  }
  function swap(pack) {
    clear();
    var body = el('div', 'r-body'); body.appendChild(el('h1', '', 'Time to swap.')); body.appendChild(el('p', '', 'Finish your sentence, then change to ' + name(set.b) + '.')); main.appendChild(body);
    foot([['Start the second half', function () { half(1, pack); }]]); focus();
  }
  function finish() {
    clear(); stop.hidden = true; R.awake(false);
    var body = el('div', 'r-body'); body.appendChild(el('h1', '', 'Good talking.')); body.appendChild(el('p', '', 'Before you go: each say one new word you learned, and agree when you’ll do it again.'));
    R.verdict(body, 'Language table: ' + name(set.a) + ' and ' + name(set.b)); main.appendChild(body);
    foot([['Go again', setup]]); focus();
  }
  stop.addEventListener('click', finish);
  setup();
})(window.RUN);
