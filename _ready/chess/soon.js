/* The page people see after joining: their next three hosted evenings, with the place. The dates come from sessions.js, the
   site's one schedule, so a cancelled evening never shows. */
(function () {
  'use strict';
  var C = window.MKC, boxes = document.querySelectorAll('.mk-soon');
  if (!C || !boxes.length) return;
  var next = C.upcoming({ keys: ['learn', 'bletchley', 'badminton'], count: 3, includeCancelled: false });
  if (!next.length) return;
  function add(box, href, bold, text) {
    var a = document.createElement('a'), b = document.createElement('b');
    a.href = href; b.textContent = bold; a.appendChild(b); a.appendChild(document.createTextNode(text)); box.appendChild(a);
  }
  boxes.forEach(function (box) {
    next.forEach(function (o) {
      var s = o.session, d = o.date;
      add(box, s.page, C.DAYS_LONG[d.getDay()] + ' ' + d.getDate() + ' ' + C.MONTHS[d.getMonth()], C.timeRange(s) + ', ' + s.venue.name + ', ' + s.venue.postcode);
    });
    var all = document.createElement('a');
    all.className = 'all'; all.href = '#calendar'; all.textContent = 'Add them to your calendar';
    box.appendChild(all); box.hidden = false;
  });
})();
