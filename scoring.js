/* NEDC · RISE pilot — the one scoring module. Every screen, the deck, the AI context and the tests use these functions.
   Ported unchanged from the mockup (tgt, ach, band, calc, total, forecast, risks). ctx = { kpis, bands, data }:
   kpis and bands come from the server tables, data = { KPI code: [approved year-to-date actual per month] }. */
(function (root) {
  function tgt(k, i) { return k.type === 'cum' ? k.annual * (i + 1) / 12 : k.annual; }
  function ach(k, a, t) { if (a == null) return null; let x = k.higher ? (t === 0 ? 100 : a / t * 100) : (a === 0 ? 150 : t / a * 100); return Math.max(0, Math.min(150, x)); }
  function band(ctx, x) { return ctx.bands.find(b => x >= b.min); }
  function status(score) { return score == null ? ['s-na', 'No data'] : score >= 120 ? ['s-exc', 'Exceptional'] : score >= 100 ? ['s-on', 'On track'] : score >= 50 ? ['s-watch', 'Watch'] : ['s-off', 'Off track']; }
  function latest(ctx) { return Math.min(...ctx.kpis.map(k => ctx.data[k.id].length)) - 1; }
  function calc(ctx, k, i) {
    const a = ctx.data[k.id][i], t = tgt(k, i), x = ach(k, a, t); if (x == null) return { a: null, t, ach: null, score: null, st: status(null) };
    const b = band(ctx, x); return { a, t, ach: x, score: b.score, band: b, st: status(b.score) };
  }
  function total(ctx, list, i) { let w = 0, s = 0; list.forEach(k => { const c = calc(ctx, k, i); if (c.score != null) { w += k.w; s += k.w * c.score; } }); return w ? s / w : null; }
  function forecast(ctx, k) {
    const L = latest(ctx), a = ctx.data[k.id], n = Math.min(3, L); const slope = n ? (a[L] - a[L - n]) / n : 0;
    const ye = k.type === 'cum' ? a[L] + slope * (11 - L) : a[L] + slope * (11 - L) * 0.5; const x = ach(k, ye, k.annual); const b = band(ctx, x);
    return { ye, ach: x, score: b.score, st: status(b.score), now: calc(ctx, k, L) };
  }
  function risks(ctx) { return ctx.kpis.map(k => ({ k, f: forecast(ctx, k) })).filter(r => r.f.score < 100 || r.f.now.score < 100).sort((x, y) => (x.f.ach - y.f.ach)); }
  const api = { tgt, ach, band, status, latest, calc, total, forecast, risks };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NedcScoring = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
