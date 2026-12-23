/* MK Beta page only. Both jobs read the page's own list of services, so a service added there is picked up by itself. */
(function () {
  'use strict';
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // ---------- the nine dots under the headline ----------
  // Each service on the page lights one dot in its own colour (the --c on its tile or row), new services first.
  // The colours switch on one after another, once the dots have arrived.
  var dots = all('.dots i');
  all('#services .svc, #more .app').slice(0, dots.length).forEach(function (a, i) {
    var colour = a.style.getPropertyValue('--c');
    if (!colour) return;
    dots[i].style.setProperty('--c', colour);
    dots[i].style.setProperty('--t', (1 + i * 0.13).toFixed(2) + 's');
    dots[i].classList.add('on');
  });

  // ---------- feedback about one service ----------
  // A Feedback link on a service's page arrives as ?about=<its folder name>. The box then asks about that service,
  // and its name is sent with the answer, so nobody has to pick it from a list.
  var want = (/[?&]about=([\w-]+)/.exec(location.search) || [])[1], box = document.querySelector('#feedback textarea');
  if (!want || !box) return;
  all('#services .svc').forEach(function (a) {
    if (a.getAttribute('href').replace(/\/$/, '').split('/').pop() !== want) return;
    var name = a.querySelector('strong').textContent.trim(), about = document.createElement('input');
    about.type = 'hidden'; about.name = 'about'; about.value = name; about.dataset.label = 'About';
    box.form.insertBefore(about, box.form.firstChild);
    box.placeholder = 'What would make ' + name + ' better?';
    box.setAttribute('aria-label', box.placeholder);
  });
})();
