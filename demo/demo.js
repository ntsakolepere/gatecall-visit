// Shared by the demo pages (/demo/ and /demo/gate/): talks to the Gate Call demo service
// and remembers this phone's demo registration.
window.GCDemo = (() => {
  const FN = 'https://jcksphuqrrwitmmmgzov.supabase.co/functions/v1/demo';
  const KEY = 'sb_publishable_KdYI50_eGRfM2AUhcA5CfA_bBrOB_B7';
  const STORE = 'gatecall_demo';
  let mem = null;

  async function call(body) {
    const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(body) });
    return r.json().catch(() => ({}));
  }
  function save(s) { mem = s; try { localStorage.setItem(STORE, JSON.stringify({ ...s, at: Date.now() })); } catch {} }
  function load() {
    if (mem) return mem;
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (s && s.token && Date.now() - (s.at || 0) < 24 * 3600 * 1000) return (mem = s);
    } catch {}
    return null;
  }
  function clear() { mem = null; try { localStorage.removeItem(STORE); } catch {} }

  /** Ring the registered phone. Returns the sentence to show. */
  async function ring(who) {
    try {
      const r = await call({ action: 'ring', ...who });
      switch (r.state) {
        case 'ringing': return 'Your phone (' + r.phone + ') will ring in a few seconds, from 061 711 8380. That\'s how Gate Call tells you a visitor is at your gate!';
        case 'not_ready': return 'Thanks! The demo calling line is being switched on right now. Your number is saved, and we\'ll call you to show you Gate Call.';
        case 'wait': return 'We just called ' + r.phone + '. Give it a minute before trying again.';
        case 'limit': return 'That\'s the most demo calls for today. Ready for the real thing? Tap "Get Gate Call" below.';
        case 'not_registered': return 'We couldn\'t find that number. Register it first on the demo page.';
        default: return 'The call didn\'t go through. Try again in a minute.';
      }
    } catch { return 'No connection. Check your data and try again.'; }
  }
  return { call, save, load, clear, ring };
})();
