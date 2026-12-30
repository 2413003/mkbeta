/* MK Music: turns "first Thursday" into the next date, and writes the message to a friend. Without it the page still says when each one meets.
   Dates are Milton Keynes's, wherever the phone is. Nothing is sent to us or counted. */
(function () {
  'use strict';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], LINK = 'https://mkbeta.co.uk/music/';
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var here = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).forEach(function (p) { here[p.type] = p.value; });
  var today = here.year + '-' + here.month + '-' + here.day, now = here.hour + ':' + here.minute, stamp = today + 'T' + now;
  function add(k, n) { var d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function day(k) { return new Date(k + 'T12:00:00Z').getUTCDay(); }
  function say(k) { return DAYS[day(k)] + ' ' + +k.slice(8) + ' ' + MONTHS[+k.slice(5, 7) - 1]; }
  function clock(t) { var h = +t.slice(0, 2), m = t.slice(3); return (h % 12 || 12) + (m === '00' ? '' : ':' + m) + (h < 12 ? 'am' : 'pm'); }

  // The next one that hasn't finished
  function next(li) {
    var r = li.dataset.week.split(':'), nth = r[1] && r[1].split(','), over = (li.dataset.ends || '23:59') <= now;
    for (var i = over ? 1 : 0; i < 70; i++) { var k = add(today, i); if (day(k) === +r[0] && (!nth || nth.indexOf(String(Math.ceil(+k.slice(8) / 7))) >= 0)) return k; }
  }

  Array.prototype.forEach.call(document.querySelectorAll('#list li'), function (li) {
    var k = next(li), when = li.querySelector('.when'), rule = when.textContent, time = li.dataset.time ? ', ' + clock(li.dataset.time) : '', small = document.createElement('small');
    when.textContent = (k === today ? 'Today' : k === add(today, 1) ? 'Tomorrow' : say(k)) + time;
    small.textContent = rule.split(', ')[0]; when.appendChild(small);
    if (li.dataset.unsure === k) { var u = document.createElement('p'); u.className = 'unsure'; u.textContent = 'We couldn’t confirm this date. Check first.'; li.insertBefore(u, li.querySelector('.where')); }

    var b = document.createElement('button'), url = LINK, text = 'Fancy this? ' + li.querySelector('h3').textContent + ', ' + say(k) + time + ', at ' + li.dataset.at + '.';
    b.type = 'button'; b.textContent = 'Ask a friend'; li.querySelector('.do').insertBefore(b, li.querySelector('.do').firstChild);
    b.addEventListener('click', function () {
      var all = text + ' ' + url, said = function () { b.textContent = 'Message copied'; };
      if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () { /* they changed their mind */ }); return; }
      var manual = function () { var t = document.createElement('textarea'); t.value = all; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) said(); } catch (x) { /* leave the button as it was */ } t.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(all).then(said, manual); else manual();
    });
  });

  // What's said until a date, and what's said after it
  Array.prototype.forEach.call(document.querySelectorAll('[data-until]'), function (e) { e.hidden = stamp >= e.dataset.until; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-from]'), function (e) { e.hidden = stamp < e.dataset.from; });

  // Three months after anyone last checked, say so at the top
  var checked = document.getElementById('list').dataset.checked, old = document.getElementById('old');
  if (today >= add(checked, 90)) { old.textContent = 'We last checked these in ' + MONTHS[+checked.slice(5, 7) - 1] + ' ' + checked.slice(0, 4) + '. Some may have changed, so ask before you go.'; old.hidden = false; }
})();
