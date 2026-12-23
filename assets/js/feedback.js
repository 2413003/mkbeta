/* The feedback page. A link from a service names it: ?about=Math. The box then asks about MK Math, and its name is sent with
   the answer, so nobody has to pick it from a list. */
(function () {
  'use strict';
  var about = (/[?&]about=([A-Za-z]{2,20})(&|$)/.exec(location.search) || [])[1], box = document.querySelector('textarea');
  if (!about || !box) return;
  var name = 'MK ' + about, field = document.createElement('input');
  field.type = 'hidden'; field.name = 'about'; field.value = name; field.dataset.label = 'About';
  box.form.insertBefore(field, box.form.firstChild);
  box.placeholder = 'What would make ' + name + ' better?';
  box.setAttribute('aria-label', box.placeholder);
})();
