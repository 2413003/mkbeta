/* MK Duo's page: choose an evening, invite the other family, then book. site.js sends the booking.
   Each booking carries one link that opens the print page already filled in, so nobody retypes anything. */
(function (M) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, form = $('join'), f = form.elements;
  function options(list) { return list.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); }
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  // ---------- evenings ----------
  var list = M.upcoming(9).filter(function (o) { return !o.cancelled; }).slice(0, 6), asked = new URLSearchParams(location.search).get('evening');
  function words(o) { return M.longDate(o.date) + ', 6pm, ' + o.session.place; }
  $('evening').innerHTML = list.map(function (o) { return '<option value="' + words(o) + '"' + (key(o.date) === asked ? ' selected' : '') + '>' + M.longDate(o.date).replace(/([A-Z]..)[a-z]+/g, '$1') + ', ' + o.session.near + '</option>'; }).join('');
  function chosen() { return list[$('evening').selectedIndex]; }

  // ---------- the invite ----------
  $('invite').onclick = function () {
    var o = chosen(), link = location.origin + location.pathname + '?evening=' + key(o.date), b = this;
    var text = 'Would you two like to do this with us? It’s a mission for two children, and we’d sit together while they do it. ' + words(o) + ', until 7.15.';
    open();
    if (navigator.share) return navigator.share({ text: text, url: link }).catch(function () { /* closed without sending */ });
    navigator.clipboard.writeText(text + ' ' + link).then(function () { b.textContent = 'Copied. Paste it to them'; }, function () { prompt('Copy this and send it to them', text + ' ' + link); });
  };
  function open() { $('book').hidden = false; $('yes').hidden = true; }
  $('yes').onclick = function () { open(); f.name0.focus(); };

  // ---------- the two children ----------
  [0, 1].forEach(function (i) { f['age' + i].innerHTML = '<option value="">Age</option>' + options([7, 8, 9, 10, 11].map(function (a) { return [a, a]; }));
    f['love' + i].innerHTML = '<option value="">What they love</option>' + options(DUO.interests.map(function (x) { return [x.id, x.name]; })); });

  /* How many evenings this pair has had, kept only on this device, so the next mission is a new one. */
  var KEEP = 'mk-duo', had = {}; try { had = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch (x) { /* counts from one */ }
  var last = null;
  form.addEventListener('submit', function (e) {
    var kids = [0, 1].map(function (i) { return [f['name' + i].value.trim().replace(/[,/]/g, ' '), f['age' + i].value, f['love' + i].value]; }), need = null, err = form.querySelector('.err');
    kids.forEach(function (k, i) { ['name', 'age', 'love'].forEach(function (n, j) { if (!need && !k[j]) need = ['Add ' + (i ? 'their friend’s ' : 'your child’s ') + ['first name.', 'age.', 'favourite thing.'][j], f[n + i]]; }); });
    var id = kids.map(function (k) { return k[0] + ' ' + k[2]; }).join(' and ').toLowerCase(), nth = (had[id] || 0) + 1;
    if (!need && nth > DUO.evenings([kids[0][2], kids[1][2]])) need = ['You’ve done all of those. Pick something new for one of them.', f.love0];
    if (need) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = need[0]; err.hidden = false; need[1].focus(); return; }
    f.children.value = kids.map(function (k) { return k[0] + ', ' + k[1]; }).join(' and ');
    f.print.value = new URL('print/#' + [key(chosen().date)].concat(kids.map(function (k) { return k.map(encodeURIComponent).join(','); }), nth).join('/'), location.href.split(/[?#]/)[0]).href;
    $('booked').textContent = $('evening').value; last = [id, nth];
  }, true);
  new MutationObserver(function () { if (!last || form.querySelector('.done').hidden) return; form.scrollIntoView({ block: 'center' }); had[last[0]] = last[1]; last = null; try { localStorage.setItem(KEEP, JSON.stringify(had)); } catch (x) { /* counts from one next time */ } })
    .observe(form.querySelector('.done'), { attributes: true, attributeFilter: ['hidden'] });

  // ---------- half each: a real one ----------
  var m = DUO.mission({ seed: 'the page', loves: ['animals', 'animals'], ages: [8, 8], evening: 1 }), cat = [m.picture, m.home].filter(function (p) { return p.name === 'cat'; })[0];
  function draw(halves) { return '<svg viewBox="-.5 -.5 11 11" aria-hidden="true">' + halves.map(function (h) { return h[0].map(function (r) { return r.squares.map(function (c) { return '<rect class="' + h[1] + '" x="' + 'ABCDEFGHIJ'.indexOf(c) + '" y="' + (r.row - 1) + '" width=".94" height=".94" rx=".16"/>'; }).join(''); }).join(''); }).join('') + '</svg>'; }
  $('halves').innerHTML = draw([[cat.halves[0], 'a']]) + '<span>+</span>' + draw([[cat.halves[1], 'b']]) + '<span>=</span>' + draw([[cat.halves[0], 'a'], [cat.halves[1], 'b']]);
})(window.MK);
