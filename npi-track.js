/* YouMind × GBS (Global Baseline Score, formerly NPI) · where a sign-up came from.
 *
 * Every QR code and link carries its own tag:
 *   gbs.html?src=gbs&from=flyer   (or card, guide)
 * Rule:
 *   - The first source wins. It is kept for 90 days and never overwritten by a later visit.
 *   - Typing the code GBS also counts as GBS (from = "code") when no link was saved first.
 *   - Old NPI links (src=npi) and the old code NPI, already printed, still count as GBS.
 *   - Anything else is "direct".
 * Prototype: kept in this browser only. The real build saves the same fields with the sign-up
 * (source, from, first seen) and sends them to the CRM as lead source GBS.
 */
(function () {
  var KEY = 'ym_gbs_source';
  var OLD = ['gbs', 'npi']; // npi: printed before the rename (4 Dec 2026)
  var KEEP_MS = 90 * 24 * 60 * 60 * 1000;
  var FROM = ['flyer', 'card', 'guide', 'link'];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && v.source && Date.now() - Number(v.at || 0) < KEEP_MS) return v;
    } catch (e) { /* storage blocked: nothing saved */ }
    return null;
  }
  function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }

  var params = new URLSearchParams(location.search);
  if (!read() && OLD.indexOf(String(params.get('src') || '').toLowerCase()) >= 0) {
    var from = String(params.get('from') || '').toLowerCase();
    write({ source: 'gbs', from: FROM.indexOf(from) >= 0 ? from : 'link', at: Date.now() });
  }

  window.ymNpiSource = {
    get: read,
    /* A typed code counts only when no link source was saved first. */
    fromCode: function (code) {
      if (!read() && OLD.indexOf(String(code || '').trim().toLowerCase()) >= 0) write({ source: 'gbs', from: 'code', at: Date.now() });
      return read();
    },
    /* The tag to carry on to the next page. */
    query: function () {
      var v = read();
      return '?src=gbs&from=' + encodeURIComponent(v ? v.from : 'link');
    },
    label: function () {
      var v = read();
      if (!v) return 'Direct';
      return { flyer: 'GBS flyer', card: 'GBS athlete card', guide: 'GBS parent guide', link: 'GBS link', code: 'Code GBS' }[v.from] || 'GBS';
    }
  };
})();
