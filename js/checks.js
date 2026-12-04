/* 理專雷達｜講稿自動檢查：禁用字、數字比對、字數、AI 合規初檢 */
(function () {
  const BANNED = /(買進|賣出|加碼|減碼|申購(?!前)|贖回|保證|穩賺|一定會漲|必賺|一定會比較)/g;
  const NUM = /(\d+(?:,\d{3})*(?:\.\d+)?)\s*(%|萬)/g;
  const E = window.Engine;

  function allowed(a) {
    const set = [];
    a.numbers.forEach(n => {
      if (n.unit === "%") set.push({ v: E.round(Math.abs(n.value) * 100), u: "%", key: n.key, label: n.label });
      if (n.unit === "萬") set.push({ v: E.round(Math.abs(n.value)), u: "萬", key: n.key, label: n.label });
    });
    return set;
  }

  function numbersIn(text, a) {
    const ok = allowed(a); const out = [];
    let m; NUM.lastIndex = 0;
    while ((m = NUM.exec(text))) {
      const v = parseFloat(m[1].replace(/,/g, "")), u = m[2];
      const same = ok.filter(x => x.u === u);
      const hit = same.find(x => Math.abs(x.v - v) < 0.051);
      const near = same.slice().sort((x, y) => Math.abs(x.v - v) - Math.abs(y.v - v))[0];
      out.push({ raw: m[0], index: m.index, value: v, unit: u, ok: !!hit, key: hit ? hit.key : null, label: hit ? hit.label : null, nearest: near ? `${near.v}${u === "萬" ? " 萬" : "%"}（${near.label}）` : null });
    }
    return out;
  }

  function banned(text) { BANNED.lastIndex = 0; return [...text.matchAll(BANNED)].map(m => m[0]); }

  function run(script, a) {
    const segs = script.segments.map(s => {
      const b = banned(s.text); const nums = numbersIn(s.text, a); const r = window.AI.aiReview(s.text);
      return { n: s.n, banned: b, nums, badNums: nums.filter(x => !x.ok), review: r, len: s.text.length };
    });
    const len = script.segments.reduce((t, s) => t + s.text.length, 0);
    const res = {
      banned: segs.every(s => !s.banned.length),
      numbers: segs.every(s => !s.badNums.length),
      length: len, lengthOk: len >= 360 && len <= 560,
      aiReview: segs.every(s => s.review.pass),
      segs
    };
    res.blocking = !res.banned || !res.numbers;
    return res;
  }

  /* 把講稿文字轉為帶標示的 HTML：數字（可點）、禁用字（紅） */
  function markup(text, a) {
    const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const marks = [];
    numbersIn(text, a).forEach(n => marks.push({ i: n.index, len: n.raw.length, html: `<mark class="num-mark ${n.ok ? "" : "bad"}" data-key="${n.key || ""}" title="${n.ok ? "算式代號 " + n.key + "｜" + n.label : "引擎沒有這個數字，最接近：" + n.nearest}">${esc(n.raw)}</mark>` }));
    BANNED.lastIndex = 0; let m;
    while ((m = BANNED.exec(text))) marks.push({ i: m.index, len: m[0].length, html: `<mark class="ban-mark" title="禁用字：不得出現買賣指示或保證用語">${esc(m[0])}</mark>` });
    marks.sort((x, y) => x.i - y.i);
    let out = "", p = 0;
    marks.forEach(k => { if (k.i < p) return; out += esc(text.slice(p, k.i)) + k.html; p = k.i + k.len; });
    return out + esc(text.slice(p));
  }

  window.Checks = { run, markup, numbersIn, banned };
})();
