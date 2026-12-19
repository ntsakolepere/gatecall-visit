(function () {
  var $ = function (id) { return document.getElementById(id); };
  // mobile menu
  var b = document.querySelector('.burger'), nav = document.querySelector('.nav');
  if (b) b.onclick = function () { nav.classList.toggle('open'); b.textContent = nav.classList.contains('open') ? 'Close' : 'Menu'; };
  document.querySelectorAll('.drop > button').forEach(function (x) { x.onclick = function () { x.parentNode.classList.toggle('open'); }; });

  // sector tabs (home page)
  document.querySelectorAll('.tabs button').forEach(function (t) {
    t.onclick = function () {
      document.querySelectorAll('.tabs button').forEach(function (x) { x.classList.toggle('on', x === t); });
      document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('on', p.id === t.dataset.p); });
    };
  });

  // forms -> Gate Call leads (same backend as the order and security pages)
  var SUPABASE_URL = 'https://jcksphuqrrwitmmmgzov.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_KdYI50_eGRfM2AUhcA5CfA_bBrOB_B7';   // public key: safe to show
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function callerId() {
    try { var k = localStorage.getItem('gc_caller'); if (!k) { k = 'web' + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('gc_caller', k); } return k; }
    catch (e) { return 'web' + Math.random().toString(36).slice(2) + Date.now().toString(36); }
  }
  function val(id) { var e = $(id); return e ? e.value.trim() : ''; }
  function okPhone(p) { return (p.length === 10 && p[0] === '0') || (p.length === 11 && p.slice(0, 2) === '27'); }
  function send(form, body, btnText, done) {
    var err = form.querySelector('.err'), btn = form.querySelector('button[type=submit]');
    err.hidden = true; btn.disabled = true; btn.textContent = 'Sending…';
    body.action = 'lead'; body.callerId = callerId();
    fetch(SUPABASE_URL + '/functions/v1/visit', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r || !r.ok) throw new Error(r && r.error === 'busy' ? 'We are very busy right now. Please try again in a few minutes.' : 'Something went wrong. Please try again, or call 087 551 1739.');
        form.outerHTML = '<div class="ok">' + done + '</div>';
      })
      .catch(function (x) { err.textContent = x.message === 'Failed to fetch' ? 'No connection. Check your internet and try again.' : x.message; err.hidden = false; btn.disabled = false; btn.textContent = btnText; });
  }
  function fail(form, msg) { var err = form.querySelector('.err'); err.textContent = msg; err.hidden = false; }

  // Book a demo
  var demo = $('demoForm');
  if (demo) {
    var forSel = $('dfor'), q = new URLSearchParams(location.search).get('for');
    if (q && forSel.querySelector('option[value="' + q + '"]')) forSel.value = q;
    var orgWrap = $('orgWrap'), orgLbl = $('orgLbl');
    var ORG = { home: '', complex: 'Complex or estate name', business: 'Business name', officepark: 'Office park name', school: 'School name', security: 'Security company name' };
    function syncFor() { var v = forSel.value; orgWrap.hidden = !ORG[v]; orgLbl.firstChild.nodeValue = (ORG[v] || 'Name') + ' '; }
    forSel.onchange = syncFor; syncFor();
    var addrWrap = $('addrWrap');
    function syncType() { addrWrap.hidden = !document.querySelector('input[name=dtype][value^=Visit]').checked; }
    document.querySelectorAll('input[name=dtype]').forEach(function (r) { r.onchange = syncType; }); syncType();
    demo.onsubmit = function (e) {
      e.preventDefault();
      var kind = forSel.value, name = val('dname'), phone = val('dphone').replace(/\D/g, ''), email = val('demail'), org = val('dorg');
      if (!name || !okPhone(phone)) return fail(demo, 'Please fill in your name and a 10-digit cellphone number.');
      if (ORG[kind] && !org) return fail(demo, 'Please fill in the ' + ORG[kind].toLowerCase() + '.');
      if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail(demo, 'Check the email address.');
      var dt = (document.querySelector('input[name=dtype]:checked') || {}).value || '-';
      var note = ['BOOK A DEMO (website)', 'Demo: ' + dt, org && 'Name: ' + org, dt.indexOf('Visit') === 0 ? 'Address: ' + (val('daddr') || '-') : '', 'Best time: ' + (val('dwhen') || '-'), val('dmsg') && 'Message: ' + val('dmsg')].filter(Boolean).join(' | ');
      var body = kind === 'security'
        ? { from: 'security', company: org, name: name, phone: phone, email: email, note: note }
        : { from: 'order', kind: kind, name: name, phone: phone, email: email, suburb: val('dsuburb'), note: note };
      send(demo, body, 'Book my demo', '<b>Thank you, ' + esc(name.split(' ')[0]) + '!</b><p>We will call you on ' + esc(phone) + ' soon to confirm your ' + (dt.indexOf('Online') === 0 ? 'online demo' : 'demo visit') + '.</p>');
    };
  }

  // Contact
  var contact = $('contactForm');
  if (contact) contact.onsubmit = function (e) {
    e.preventDefault();
    var name = val('cname'), phone = val('cphone').replace(/\D/g, ''), email = val('cemail'), msg = val('cmsg');
    if (!name || !okPhone(phone)) return fail(contact, 'Please fill in your name and a 10-digit cellphone number.');
    if (email && !/^\S+@\S+\.\S+$/.test(email)) return fail(contact, 'Check the email address.');
    if (!msg) return fail(contact, 'Please type your message.');
    send(contact, { from: 'order', kind: val('ckind'), name: name, phone: phone, email: email, suburb: val('csuburb'), note: 'CONTACT FORM (website): ' + msg }, 'Send message',
      '<b>Thanks, ' + esc(name.split(' ')[0]) + '!</b><p>We have your message and will get back to you soon on ' + esc(phone) + '.</p>');
  };

  // year
  document.querySelectorAll('.yr').forEach(function (y) { y.textContent = new Date().getFullYear(); });
})();
