/* GitHub পেজে google.script.run-এর বদলি: Apps Script Web App-এর doPost-এ ডাক যায় (fetch) */
(function () {
  if (window.google && window.google.script && window.google.script.run) return;
  var API = window.GAS_API, KEY = 'plUserKey';
  /* ইউজার (?shamim / ?admin): লিংকে থাকলে মনে রাখে; না থাকলে মনে রাখা নাম লিংকে বসায় */
  try {
    var q = location.search.replace(/^\?/, '');
    if (q) localStorage.setItem(KEY, q.split('&')[0]);
    else { var s = localStorage.getItem(KEY); if (s) history.replaceState(null, '', location.pathname + '?' + s + location.hash); }
  } catch (e) { }
  function call(fn, args) {
    if (!API) return Promise.reject(new Error('Web App লিংক (GAS_API) দেওয়া নেই'));
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }), redirect: 'follow', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('Server HTTP ' + r.status); return r.text(); })
      .then(function (t) {
        var j; try { j = JSON.parse(t); } catch (e) { throw new Error(/<html/i.test(t) ? 'সার্ভার উত্তর দেয়নি — Web App "Anyone" অ্যাক্সেস ও New version Deploy দেখুন' : 'সার্ভারের উত্তর বোঝা যায়নি'); }
        if (!j.ok) { var er = new Error(j.error || 'Server error'); er.name = 'ScriptError'; throw er; }
        return j.result;
      });
  }
  function runner(ok, fail, uo) {
    var base = {
      withSuccessHandler: function (f) { return runner(f, fail, uo); },
      withFailureHandler: function (f) { return runner(ok, f, uo); },
      withUserObject: function (u) { return runner(ok, fail, u); }
    };
    return new Proxy(base, {
      get: function (t, k) {
        if (k in t) return t[k];
        if (typeof k !== 'string' || k === 'then') return undefined;
        return function () {
          var args = [].slice.call(arguments);
          call(k, args).then(function (r) { if (ok) ok(r, uo); }, function (e) { if (fail) fail(e, uo); else console.error(e); });
        };
      }
    });
  }
  function loc() {
    var p = {}, pp = {}, sp = new URLSearchParams(location.search);
    sp.forEach(function (v, k) { p[k] = v; (pp[k] = pp[k] || []).push(v); });
    return { parameter: p, parameters: pp, hash: location.hash.replace(/^#/, '') };
  }
  window.google = { script: { run: runner(), url: { getLocation: function (cb) { setTimeout(function () { cb(loc()); }, 0); } }, host: { close: function () { }, setHeight: function () { }, setWidth: function () { }, origin: location.origin, editor: { focus: function () { } } } } };
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register(window.PL_SW || '../sw.js').catch(function () { }); });
})();
