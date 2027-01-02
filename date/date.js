/* MK Date: would anyone bring a single friend? One page, sent by hand, that finds out before there is an evening to sell.
   The friend answers, never the single person, and it never asks for a name. site.js sends the answer. After BY it closes itself. */
(function (M) {
  'use strict';
  var BY = '2027-03-31';   // the last day to answer. By then, whoever said yes has been told when it is, if it's on
  var LINK = 'https://mkbeta.co.uk/date/';
  var $ = function (id) { return document.getElementById(id); }, form = $('form');
  M.name = 'MK Date';

  if (new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }) > BY) { $('off').hidden = false; return; }
  $('ask').hidden = false;
  [].forEach.call(document.querySelectorAll('[data-by]'), function (n) { n.textContent = new Date(BY + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long' }); });

  // Runs before site.js sends it. The email's title says who it is, so they can be counted without opening them.
  form.addEventListener('submit', function (e) {
    var err = form.querySelector('.err'), got = {};
    var need = [['is', 'Tap who your friend is.'], ['age', 'Tap their age.'], ['meet', 'Tap who they’d like to meet.']].filter(function (x) {
      var i = form.querySelector('[name="' + x[0] + '"]:checked'); got[x[0]] = i && i.value; return !i;
    })[0];
    if (!need && !form.email.value.trim()) need = ['email', 'Add your email, so we can tell you.'];
    if (need) { e.preventDefault(); e.stopImmediatePropagation(); err.textContent = need[1]; err.hidden = false; form.querySelector('[name="' + need[0] + '"]').focus(); return; }
    form.dataset.kind = 'yes: ' + got.is + ', ' + got.age + ', to meet ' + got.meet;
    form.dataset.ask = 'I’d bring a single friend.';
  });
  form.addEventListener('input', function () { form.querySelector('.err').hidden = true; });

  // Two things to pass on: the words for asking the friend, and for someone single, this page. The phone's own sharing if it has it, or a copy.
  function pass(id, what, done) {
    $(id).addEventListener('click', function () {
      var b = this, text = what.url || what.text, said = function () { b.textContent = done; };
      if (navigator.share) { navigator.share(what).catch(function () { /* they changed their mind */ }); return; }
      var manual = function () { var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) said(); } catch (x) { /* leave the button as it was */ } t.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(said, manual); else manual();
    });
  }
  pass('askthem', { text: $('words').textContent }, 'Copied. Paste it to them');
  pass('share', { text: 'Would you bring me?', url: LINK }, 'Link copied');
})(window.MK);
