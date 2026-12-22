/* The list of challenges on MK Adventure's front page, built from challenges.js. */
(function () {
  'use strict';
  var list = document.getElementById('ch'), pick = document.getElementById('pick'), done = [];
  try { done = JSON.parse(localStorage.getItem('mk-adventure-done')) || []; } catch (x) { /* nothing remembered */ }
  var KINDS = [['All', function () { return true; }], ['Under an hour', function (c) { return c.mins < 60; }], ['After dark', function (c) { return c.good.indexOf('dark') >= 0; }], ['Rainy day', function (c) { return c.good.indexOf('rain') >= 0; }]];
  function show(test) {
    list.textContent = '';
    window.CHALLENGES.filter(test).forEach(function (c) {
      var li = document.createElement('li'), a = document.createElement('a'), n = document.createElement('strong'), l = document.createElement('span'), t = document.createElement('small');
      a.href = 'go/#' + c.id; n.textContent = c.name; l.textContent = c.line;
      t.textContent = (c.mins < 60 ? c.mins + ' minutes' : c.mins === 60 ? '1 hour' : '1½ hours') + (done.indexOf(c.id) >= 0 ? ' · Done' : '');
      a.appendChild(n); a.appendChild(l); a.appendChild(t); li.appendChild(a); list.appendChild(li);
    });
  }
  KINDS.forEach(function (k, i) {
    var label = document.createElement('label'), input = document.createElement('input'), span = document.createElement('span');
    label.className = 'chip'; input.type = 'radio'; input.name = 'kind'; input.checked = !i; span.textContent = k[0];
    input.addEventListener('change', function () { show(k[1]); });
    label.appendChild(input); label.appendChild(span); pick.appendChild(label);
  });
  show(KINDS[0][1]);
})();
