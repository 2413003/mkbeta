/* MK Music: turns "first Thursday" into the next date, writes the message to a friend, and shows only what suits what you play. Without it the page still says when each one meets.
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

  // School holidays, with a few days each side. Groups that stop for them don't all stop on the same day, so near one we say to check
  var BREAKS = [['2026-12-19', '2027-01-10'], ['2027-02-13', '2027-02-21'], ['2027-03-25', '2027-04-18'], ['2027-05-29', '2027-06-06'], ['2027-07-17', '2027-09-12']];
  function resting(k) { return BREAKS.some(function (b) { return k >= b[0] && k <= b[1]; }); }

  // The next one that hasn't finished
  function next(li) {
    var one = li.dataset.date;
    if (one) return one > today || (one === today && li.dataset.ends > now) ? one : '';
    var r = li.dataset.week.split(':'), nth = r[1] && r[1].split(','), over = (li.dataset.ends || '23:59') <= now;
    for (var i = over ? 1 : 0; i < 70; i++) { var k = add(today, i); if (day(k) === +r[0] && (!nth || nth.indexOf(String(Math.ceil(+k.slice(8) / 7))) >= 0)) return k; }
  }

  Array.prototype.forEach.call(document.querySelectorAll('#list li'), function (li) {
    var k = next(li); if (!k) { li.remove(); return; }
    var when = li.querySelector('.when'), rule = when.textContent, time = li.dataset.time ? ', ' + clock(li.dataset.time) : '', small = document.createElement('small');
    when.textContent = (k === today ? 'Today' : k === add(today, 1) ? 'Tomorrow' : say(k)) + time;
    if (!li.dataset.date) { small.textContent = rule.split(', ')[0]; when.appendChild(small); }
    var unsure = li.dataset.unsure === k ? 'We couldn’t confirm this date. Check first.' : 'breaks' in li.dataset && resting(k) ? 'They may be on a break. Check first.' : '';
    if (unsure) { var u = document.createElement('p'); u.className = 'unsure'; u.textContent = unsure; li.insertBefore(u, li.querySelector('.where')); }

    var b = document.createElement('button'), url = LINK, text = 'Fancy this? ' + li.querySelector('h3').textContent + ', ' + say(k) + time + ', at ' + li.dataset.at + '.' + (unsure ? ' We’d need to check it’s on.' : '');
    b.type = 'button'; b.textContent = 'Ask a friend'; li.querySelector('.do').insertBefore(b, li.querySelector('.do').firstChild);
    b.addEventListener('click', function () {
      var all = text + ' ' + url, said = function () { b.textContent = 'Message copied'; };
      if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () { /* they changed their mind */ }); return; }
      var manual = function () { var t = document.createElement('textarea'); t.value = all; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) said(); } catch (x) { /* leave the button as it was */ } t.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(all).then(said, manual); else manual();
    });
  });

  // Only what suits what they play. Nothing ticked, or everything unticked, shows the lot
  var play = document.getElementById('play'); play.hidden = false;
  function choose() {
    var mine = Array.prototype.map.call(play.querySelectorAll(':checked'), function (i) { return i.value; });
    Array.prototype.forEach.call(document.querySelectorAll('#list li'), function (li) { li.hidden = mine.length > 0 && !li.dataset.for.split(' ').some(function (f) { return mine.indexOf(f) >= 0; }); });
    Array.prototype.forEach.call(document.querySelectorAll('#list ul'), function (ul) { ul.parentNode.hidden = !ul.querySelector('li:not([hidden])'); });
  }
  play.addEventListener('change', choose); choose();

  // What's said until a date, and what's said after it
  Array.prototype.forEach.call(document.querySelectorAll('[data-until]'), function (e) { e.hidden = stamp >= e.dataset.until; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-from]'), function (e) { e.hidden = stamp < e.dataset.from; });

  // Three months after anyone last checked, say so at the top
  var checked = document.getElementById('list').dataset.checked, old = document.getElementById('old');
  if (today >= add(checked, 90)) { old.textContent = 'We last checked these in ' + MONTHS[+checked.slice(5, 7) - 1] + ' ' + checked.slice(0, 4) + '. Some may have changed, so ask before you go.'; old.hidden = false; }
})();
