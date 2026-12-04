/* 客戶邱比特｜講稿自動檢查：用語提醒、數字比對、字數、AI 合規初檢
 * 檢查結果只做醒目提示；理專逐段確認後即可核准，所有確認都寫入稽核軌跡。
 */
(function () {
  const EXTREME = /(保證獲利|保證|穩賺不賠|穩賺|必賺|一定會漲|零風險|保本保息)/g;   // 極端承諾用語：紅色
  const TRADE = /(買進|加碼|減碼|申購(?!前)|贖回)/g;                                  // 交易指示用語：琥珀色
  const NUM = /([-−]?\d+(?:,\d{3})*(?:\.\d+)?)\s*(%|萬)/g;
  const E = window.Engine;

  function allowed(a) {
    const set = [];
    a.numbers.forEach(n => {
      const tag = n.override ? "理專修改" : "引擎";
      if (n.unit === "%") set.push({ v: E.round(Math.abs(n.value) * 100), u: "%", key: n.key, label: n.label, tag, override: !!n.override });
      if (n.unit === "萬") set.push({ v: E.round(Math.abs(n.value)), u: "萬", key: n.key, label: n.label, tag, override: !!n.override });
    });
    return set;
  }

  function numbersIn(text, a) {
    const ok = allowed(a); const out = [];
    let m; NUM.lastIndex = 0;
    while ((m = NUM.exec(text))) {
      const v = Math.abs(parseFloat(m[1].replace(/,/g, "").replace("−", "-"))), u = m[2];
      const same = ok.filter(x => x.u === u);
      const hit = same.find(x => Math.abs(x.v - v) < 0.051);
      const near = same.slice().sort((x, y) => Math.abs(x.v - v) - Math.abs(y.v - v))[0];
      out.push({ raw: m[0], index: m.index, value: v, unit: u, ok: !!hit, override: hit ? hit.override : false, key: hit ? hit.key : near ? near.key : null, label: hit ? hit.label : null, nearest: near ? `${near.v}${u === "萬" ? " 萬" : "%"}（${near.label}）` : null });
    }
    return out;
  }

  function terms(text) {
    EXTREME.lastIndex = 0; TRADE.lastIndex = 0;
    return { extreme: [...text.matchAll(EXTREME)].map(m => m[0]), trade: [...text.matchAll(TRADE)].map(m => m[0]) };
  }

  function run(script, a) {
    const segs = script.segments.map(s => {
      const t = terms(s.text); const nums = numbersIn(s.text, a); const r = window.AI.aiReview(s.text);
      const notes = [];
      if (t.extreme.length) notes.push({ lv: "high", text: `極端承諾用語：${t.extreme.join("、")}` });
      if (t.trade.length) notes.push({ lv: "mid", text: `交易指示用語：${t.trade.join("、")}` });
      const bad = nums.filter(x => !x.ok);
      if (bad.length) notes.push({ lv: "mid", text: `數字與引擎不符：${bad.map(x => x.raw).join("、")}` });
      if (!r.pass) notes.push({ lv: "low", text: `AI 初檢（僅供參考）：${r.flags.join("、")}` });
      return { n: s.n, terms: t, nums, badNums: bad, review: r, notes, len: s.text.length };
    });
    const len = script.segments.reduce((t, s) => t + s.text.length, 0);
    return {
      extreme: segs.reduce((k, s) => k + s.terms.extreme.length, 0),
      trade: segs.reduce((k, s) => k + s.terms.trade.length, 0),
      numbers: segs.reduce((k, s) => k + s.badNums.length, 0),
      overrides: segs.reduce((k, s) => k + s.nums.filter(x => x.override).length, 0),
      aiFlags: segs.filter(s => !s.review.pass).length,
      length: len, lengthOk: len >= 180 && len <= 560,
      segs
    };
  }

  /* 講稿文字轉 HTML：數字（可點開算式）、需留意用語（醒目） */
  function markup(text, a) {
    const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const marks = [];
    numbersIn(text, a).forEach(n => marks.push({ i: n.index, len: n.raw.length, html: `<mark class="num-mark ${n.ok ? (n.override ? "ovr" : "") : "bad"}" data-key="${n.key || ""}">${esc(n.raw)}</mark>` }));
    EXTREME.lastIndex = 0; let m;
    while ((m = EXTREME.exec(text))) marks.push({ i: m.index, len: m[0].length, html: `<mark class="term-mark high" title="極端承諾用語，請理專確認">${esc(m[0])}</mark>` });
    TRADE.lastIndex = 0;
    while ((m = TRADE.exec(text))) marks.push({ i: m.index, len: m[0].length, html: `<mark class="term-mark mid" title="交易指示用語，請理專確認">${esc(m[0])}</mark>` });
    marks.sort((x, y) => x.i - y.i);
    let out = "", p = 0;
    marks.forEach(k => { if (k.i < p) return; out += esc(text.slice(p, k.i)) + k.html; p = k.i + k.len; });
    return out + esc(text.slice(p));
  }

  window.Checks = { run, markup, numbersIn, terms };
})();
