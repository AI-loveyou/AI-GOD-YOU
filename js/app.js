/* 客戶邱比特｜介面與流程 */
(function () {
  const D = window.RADAR_DATA, E = window.Engine, A = window.AI, C = window.Checks, V = window.Video;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const now = () => new Date().toTimeString().slice(0, 5);
  const fmtV = (v, unit) => unit === "%" ? `${v < 0 ? "-" : ""}${E.round(Math.abs(v) * 100)}%` : `${(+v).toLocaleString()} ${unit}`;
  const fmtN = n => fmtV(n.value, n.unit);
  const inText = (v, unit) => unit === "%" ? `${E.round(Math.abs(v) * 100)}%` : `${E.round(Math.abs(v)).toLocaleString()} 萬`;
  const client = id => D.clients.find(c => c.id === id);
  const LV = { 1: "red", 2: "orange", 3: "blue", 4: "green", 5: "gray" };
  const PROG = ["待處理", "講稿待審", "已傳送", "已觀看", "已回覆"];
  const PROG_IC = ["○", "✎", "➤", "◉", "✓"];

  const NAV = [
    ["overview", "客戶總覽", '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    ["studio", "講稿與影片", '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>'],
    ["records", "互動紀錄", '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>']
  ];

  const seedContacts = () => {
    const h = JSON.parse(JSON.stringify(D.history));
    D.clients.forEach(c => { if (!h[c.id]) h[c.id] = []; if (!h[c.id].some(x => x.date === c.lastContact)) h[c.id].unshift({ date: c.lastContact, type: c.contact === "實體" ? "面談" : "網銀訊息", summary: c.contact === "實體" ? "分行面談，更新財務目標與 KYC。" : "網銀訊息往來，客戶確認近期目標。", tags: [] }); });
    return h;
  };
  const S0 = () => ({ page: "overview", filter: null, q: "", clientId: null, ev: null, script: null, approved: false, rec: "timeline",
    video: null, sent: {}, progress: {}, audit: [], contacts: seedContacts(), cases: {}, todos: {}, per: null, perOpts: null, recClient: null, auditAll: false });
  let S = S0();
  let player = null, previewPlayer = null;

  /* ---------- 稽核 ---------- */
  function hash(o) { let h = 2166136261; const s = JSON.stringify(o || ""); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); }
  function audit(action, target, before, after, who, clientId) {
    S.audit.push({ t: now(), who: who || "王理專", action, target, clientId: clientId || S.clientId, h1: before ? hash(before) : "—", h2: after ? hash(after) : "—" });
  }
  function toast(msg) { const t = $("#toast"); t.innerHTML = msg; t.hidden = false; clearTimeout(t._t); t._t = setTimeout(() => (t.hidden = true), 2800); }
  function setProgress(id, k) { S.progress[id] = Math.max(S.progress[id] || 0, k); }
  const stChip = k => `<span class="st s${k}"><i>${PROG_IC[k]}</i>${PROG[k]}</span>`;
  const contactChip = c => `<span class="ct ${c.contact === "線上" ? "on" : "off"}">${c.contact === "線上" ? "線上接觸" : "實體接觸"}</span>`;

  /* ---------- 導覽 ---------- */
  function nav() {
    $("#nav").innerHTML = NAV.map(([k, n, ic]) => `<button data-nav="${k}" class="${S.page === k ? "active" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${ic}</svg>${n}</button>`).join("");
    $("#crumb").textContent = NAV.find(n => n[0] === S.page)[1];
  }
  function go(p) { stopPlayers(); S.page = p; closeDrawer(); closePop(); render(); window.scrollTo(0, 0); }
  function stopPlayers() { if (player) player.stop(); if (previewPlayer) previewPlayer.stop(); }

  function nextAction(c, o) {
    if (o.level === 5) return "請客戶重新授權";
    if (!o.events.length) return "維持定期關心";
    const per = A.personalize(c, E.analyze(c, c.events[0]));
    return c.contact === "線上" ? `傳送影片・${per.decisions[2].value === "60 秒精簡版" ? "60 秒" : "2 分鐘"}` : "安排面談，影片作會前資料";
  }

  /* ---------- 客戶總覽 ---------- */
  function overview() {
    const rows = D.clients.map(c => ({ c, o: E.overview(c) }));
    const counts = [1, 2, 3, 4, 5].map(l => rows.filter(r => r.o.level === l).length);
    let list = rows.filter(r => (!S.filter || r.o.level === S.filter) && (!S.q || (r.c.name + r.c.tag).includes(S.q)));
    list.sort((x, y) => x.o.level - y.o.level || (x.c.contact === "線上" ? 0 : 1) - (y.c.contact === "線上" ? 0 : 1) || y.o.total - x.o.total);
    const need = counts[0] + counts[1] + counts[2];
    const onlineNeed = rows.filter(r => r.o.level <= 3 && r.c.contact === "線上").length;
    return `<section class="hero">
      <div><p class="eyebrow">AI GOD YOU・${D.today}</p><h1>早安，王理專。今天有 <span class="red">${need} 位客戶</span>需要你關心。</h1>
      <p class="muted">其中 ${onlineNeed} 位偏好線上接觸，AI 已依他們的投資部位、風險屬性與消費習慣備好影片講稿。</p></div>
      ${V.mascot("pose-wave hero-xh")}
    </section>
    <section class="tiles">${[1, 2, 3, 4, 5].map((l, i) => `<button class="tile lv-${LV[l]} ${S.filter === l ? "on" : ""}" data-filter="${l}"><b>${counts[i]}</b><span>${D.levels[l].name}</span><small>${["資產大幅波動", "集中・退休・稅務", "久未互動", "無事件", "授權過期"][i]}</small></button>`).join("")}</section>
    <section class="card table-card">
      <div class="table-tools"><h2>客戶清單 <small class="muted">依急迫程度排序；同等級中，偏好線上接觸的客戶優先</small></h2><input id="q" placeholder="搜尋客戶或客群" value="${esc(S.q)}">${S.filter ? `<button class="ghost" data-filter="0">清除篩選</button>` : ""}</div>
      <div class="table-wrap"><table class="clients"><thead><tr><th>客戶</th><th>年齡</th><th>風險屬性</th><th class="n">總資產</th><th class="n">近 30 日</th><th>事件</th><th>接觸偏好</th><th>AI 建議下一步</th><th>進度</th><th></th></tr></thead><tbody>
      ${list.map(({ c, o }) => `<tr class="lv-${LV[o.level]}" data-row="${c.id}">
        <td><b class="nowrap">${esc(c.name)}</b><small class="nowrap">${esc(c.tag)}</small></td><td>${c.age}</td><td class="nowrap">${c.risk}</td>
        <td class="n nowrap">${o.level === 5 ? "—" : Math.round(o.total).toLocaleString() + " 萬"}</td>
        <td class="n nowrap ${o.r30 < 0 ? "neg" : ""}">${o.level === 5 ? "—" : (o.r30 < 0 ? "-" : "+") + E.round(Math.abs(o.r30) * 100) + "%"}</td>
        <td>${o.level === 5 ? '<span class="chip gray">授權已過期</span>' : o.events.map(e => `<span class="chip ${LV[e.level]}">${e.type} ${esc(e.title)}</span>`).join("") || '<span class="muted small">—</span>'}</td>
        <td>${contactChip(c)}</td>
        <td class="ai-next"><span>✦</span>${esc(nextAction(c, o))}</td>
        <td>${stChip(S.progress[c.id] || 0)}</td>
        <td>${o.level <= 3 ? `<button class="btn sm pri" data-handle="${c.id}">處理</button>` : o.level === 5 ? `<button class="btn sm" data-reauth="${c.id}">請求授權</button>` : ""}</td></tr>`).join("")}
      </tbody></table></div>
    </section>`;
  }

  function profileHTML(c) {
    const p = c.profile || {}; const max = Math.max(...(p.spend || [[0, 1]]).map(s => s[1]));
    return `<div class="profile"><h3>✦ AI 客戶輪廓</h3>
      <div class="spend">${(p.spend || []).map(s => `<div><span>${esc(s[0])}</span><i style="width:${s[1] / max * 100}%"></i><b>${s[1]}%</b></div>`).join("") || '<p class="muted small">資料不足</p>'}</div>
      <p class="small"><b>觀看習慣</b>　${esc(p.watch || "—")}</p>${p.life ? `<p class="small"><b>近況</b>　${esc(p.life)}</p>` : ""}</div>`;
  }

  function drawer(id) {
    const c = client(id), o = E.overview(c);
    const top = c.holdings.slice().sort((x, y) => y.mv - x.mv).slice(0, 5);
    const d = $("#drawer");
    d.innerHTML = `<div class="drawer-in"><button class="icon-btn" data-close>×</button>
      <p class="eyebrow">${D.levels[o.level].name}</p><h2>${esc(c.name)}・${c.age} 歲</h2><p class="muted">${esc(c.tag)}｜${c.risk}｜目標：${esc(c.goal)}</p><div>${contactChip(c)}</div>
      ${o.level === 5 ? `<div class="notice">資料授權已於 ${c.consent.until} 到期，計算引擎暫停使用此客戶資料。可在網銀發送重新授權請求。</div>` : `
      ${o.events.length ? `<h3>事件</h3>${o.events.map(e => `<div class="ev-line lv-${LV[e.level]}"><b>${e.type}・${e.name}</b><span>${esc(e.title)}</span></div>`).join("")}` : '<p class="muted">目前沒有事件，狀況穩定。</p>'}
      ${profileHTML(c)}
      <h3>持股前 5 名</h3><table class="mini">${top.map(h => `<tr><td>${esc(h.name)}</td><td class="n">${h.mv} 萬</td><td class="n ${h.r30 < 0 ? "neg" : ""}">${h.r30 ? (h.r30 < 0 ? "-" : "+") + E.round(Math.abs(h.r30) * 100) + "%" : "—"}</td></tr>`).join("")}</table>
      ${o.events.length ? `<button class="btn pri block" data-handle="${c.id}">${c.contact === "線上" ? "準備說明影片 →" : "準備面談資料與影片 →"}</button>` : ""}`}</div>`;
    d.hidden = false;
  }
  function closeDrawer() { $("#drawer").hidden = true; }

  /* ---------- 講稿與影片 ---------- */
  function startCase(id, ev) {
    const c = client(id);
    S.clientId = id; S.ev = ev || c.events[0]; S.script = null; S.approved = false; S.video = null; S.genStage = 0; S.overrides = {};
    setProgress(id, 1);
    go("studio");
    runGeneration();
  }

  function runGeneration(v) {
    const c = client(S.clientId);
    const stages = ["讀取授權資料：存款、證券、信託、信用卡消費", `計算引擎：${S.ev} ${D.eventMeta[S.ev].name}`, "AI 分析客戶輪廓：風險屬性、消費習慣、觀看習慣", `${A.MODEL_LABEL} 撰寫 6 段講稿`, "自動檢查：用語、數字比對、字數、AI 初檢"];
    S.genStage = 0; S.script = null; render();
    const step = () => {
      S.genStage++;
      if (S.genStage > stages.length) {
        const a = E.analyze(c, S.ev);
        S.analysis = a; S.overrides = {};
        const per = A.personalize(c, a); S.per = per; S.perOpts = Object.assign({}, per.opts);
        S.script = A.generateScript(c, a, { v: v || 1, opts: S.perOpts });
        S.checks = C.run(S.script, a);
        audit("生成講稿", S.script.id, null, S.script);
        S.genStage = -1; render();
        const flagged = S.checks.segs.filter(s => s.notes.length).length;
        if (flagged) toast(`✦ AI 標出 ${flagged} 段需要留意的用語，請確認`);
        return;
      }
      const el = $("#gen"); if (el) el.innerHTML = genHTML(stages);
      setTimeout(step, 560);
    };
    S._stages = stages; setTimeout(step, 250);
  }
  function genHTML(stages) {
    return `<div class="gen card"><div class="gen-head">${V.mascot("pose-think")}<div><h2>AI 正在準備講稿…</h2><p class="muted small">所有數字都來自計算引擎；AI 依客戶輪廓決定語氣、比喻與影片形式。</p></div></div>
      <ol class="gen-steps">${stages.map((s, i) => `<li class="${i < S.genStage ? "done" : i === S.genStage ? "now" : ""}"><i>${i < S.genStage ? "✓" : i + 1}</i>${esc(s)}</li>`).join("")}</ol></div>`;
  }

  function perPanel(c) {
    if (!S.per) return "";
    const o = S.perOpts;
    return `<section class="card per"><div class="per-head"><h3>✦ AI 客製化決策 <small class="muted">依 ${esc(c.name)} 的風險屬性、消費與觀看習慣</small></h3>
      <div class="toggles"><label><input type="checkbox" data-opt="analogy" ${o.analogy ? "checked" : ""} ${S.approved ? "disabled" : ""}> 生活化比喻</label><label><input type="checkbox" data-opt="brief" ${o.brief ? "checked" : ""} ${S.approved ? "disabled" : ""}> 精簡 60 秒</label><label><input type="checkbox" data-opt="lively" ${o.lively ? "checked" : ""} ${S.approved ? "disabled" : ""}> 熱情語氣</label><label><input type="checkbox" data-opt="warm" ${o.warm ? "checked" : ""} ${S.approved ? "disabled" : ""}> 溫和語氣</label></div></div>
      <div class="decisions">${S.per.decisions.map(d => `<div class="dec"><span>${esc(d.label)}</span><b>${esc(d.value)}</b><small>${esc(d.why)}</small></div>`).join("")}</div></section>`;
  }

  function studio() {
    if (!S.clientId) return `<section class="empty card">${V.mascot("pose-think")}<div><h2>先從客戶總覽選一位客戶</h2><p class="muted">點「處理」後，AI 會依事件與客戶輪廓寫好講稿，等你審核。</p><button class="btn pri" data-nav="overview">前往客戶總覽</button></div></section>`;
    const c = client(S.clientId), o = E.overview(c);
    const head = `<section class="case-head card lv-${LV[o.level]}"><div><p class="eyebrow">案件 ${S.script ? S.script.id : ""}</p><h1>${esc(c.name)} <small>${c.age} 歲・${esc(c.tag)}</small></h1>
      <p class="muted">${c.risk}｜${c.contact === "線上" ? "線上接觸" : "實體接觸"}｜授權有效至 ${c.consent.until}｜目標：${esc(c.goal)}</p></div>
      <div class="ev-tabs">${c.events.map(e => `<button class="${e === S.ev ? "on" : ""}" data-ev="${e}">${e}・${D.eventMeta[e].name}</button>`).join("")}</div></section>`;
    if (S.genStage >= 0 && !S.script) return head + `<div id="gen">${genHTML(S._stages || [])}</div>`;
    const a = S.analysis, ck = S.checks;
    const key = a.numbers.filter(n => n.kind !== "param").slice(0, 7);
    const segs = S.script.segments.map((s, i) => {
      const r = ck.segs[i]; const hi = r.notes.some(x => x.lv === "high"), mid = r.notes.some(x => x.lv !== "low" && x.lv !== "high");
      return `<div class="seg ${hi ? "flag-high" : mid ? "flag-mid" : ""} ${s.status === "ok" ? "ok" : ""} ${s.streaming ? "streaming" : ""}" data-seg="${s.n}">
        <div class="seg-head"><span class="seg-n">${s.n}</span><b>${s.role}</b><small>${s.text.length} 字</small>
          ${s.lastHint ? `<span class="ai-tag">✦ 已依指示改寫：${esc(s.lastHint)}</span>` : ""}
          ${s.status === "ok" ? '<span class="done-tag">✓ 已確認</span>' : ""}</div>
        ${s.editing ? `<textarea class="seg-edit" data-edit="${s.n}">${esc(s.text)}</textarea>` : `<p class="seg-text" id="segtext-${s.n}">${s.streaming ? "" : C.markup(s.text, a)}</p>`}
        ${r.notes.length && !s.streaming ? `<ul class="notes">${r.notes.map(x => `<li class="${x.lv}">${esc(x.text)}</li>`).join("")}</ul>` : ""}
        ${S.approved || s.streaming ? "" : `<div class="seg-actions">${s.editing ? `<button class="btn sm pri" data-save="${s.n}">儲存</button>` : `<button class="btn sm ${s.status === "ok" ? "" : "pri"}" data-ok="${s.n}">${s.status === "ok" ? "取消確認" : r.notes.some(x => x.lv !== "low") ? "確認（已閱提醒）" : "確認"}</button><button class="btn sm" data-editbtn="${s.n}">編輯</button>
          <div class="hint-wrap"><input class="hint" data-hint="${s.n}" placeholder="給 AI 一句指示，例如：語氣再熱情一點"><button class="btn sm ai" data-regen="${s.n}">✦ AI 改寫</button></div>`}</div>`}
      </div>`;
    }).join("");
    const allOk = S.script.segments.every(s => s.status === "ok");
    const line = (state, name, desc) => `<li class="${state}"><i>${state === "pass" ? "✓" : "!"}</i><div><b>${name}</b><span>${desc}</span></div></li>`;
    return head + perPanel(c) + `<section class="studio">
      <aside class="card col-left"><h3>引擎算出的關鍵數字</h3><p class="small muted">點數字看算式；理專可修改數值</p>
        ${key.map(n => `<button class="kn ${n.override ? "ovr" : ""}" data-pop="${n.key}"><span>${esc(n.label)}</span><b>${fmtN(n)}</b><code>${n.override ? "理專修改" : n.key}</code></button>`).join("")}
      </aside>
      <div class="col-mid"><div class="card">
        <div class="mid-head"><h2>AI 講稿 <small class="muted">v${S.script.version}・${esc(S.script.model)}</small></h2>${S.approved ? `<span class="lock-tag">🔒 已核准・版本鎖定</span>` : `<span class="muted small">逐段確認，6 段都確認後即可核准</span>`}</div>
        ${S.approved ? "" : `<div class="global-hint"><span class="gh-label">✦ 對整份講稿下指示</span><input id="ghint" placeholder="例如：整體再熱情開朗一點、用他的消費習慣舉例"><button class="btn sm ai" id="gapply">套用</button>
          <div class="presets">${A.HINTS.map(h => `<button class="preset" data-preset="${esc(h.label)}">${esc(h.label)}</button>`).join("")}</div></div>`}
        ${segs}</div></div>
      <aside class="card col-right"><h3>合規檢查</h3><ul class="checks">
        ${line(ck.extreme ? "warn high" : "pass", "極端承諾用語", ck.extreme ? `${ck.extreme} 處，請確認或改寫` : "未出現保證獲利、穩賺等字眼")}
        ${line(ck.trade ? "warn" : "pass", "交易指示用語", ck.trade ? `${ck.trade} 處（買進、申購等），請確認` : "未出現交易指示")}
        ${line(ck.numbers ? "warn" : "pass", "數字比對", ck.numbers ? `${ck.numbers} 個數字與引擎不符` : ck.overrides ? `全部對得上（含 ${ck.overrides} 處理專修改）` : "每個數字都對得上計算引擎")}
        ${line(ck.lengthOk ? "pass" : "warn", "長度", `全文 ${ck.length} 字・約 ${Math.round(ck.length / 4)} 秒`)}
        ${line(ck.aiFlags ? "warn" : "pass", "AI 合規初檢", ck.aiFlags ? `${ck.aiFlags} 段可能有疑慮，請理專判斷` : "未發現可能的誤導或過度承諾")}</ul>
        <div class="approve">${S.approved ? `<p class="ok-line">✓ 已由王理專核准<br><small>${S.approvedAt}・版本 v${S.script.version}</small></p><button class="btn sm" data-unlock>解鎖修改（留下紀錄）</button>` :
        `<label class="sign"><input type="checkbox" id="sign" ${allOk ? "" : "disabled"}> 我已審閱內容，內容符合客戶狀況</label>
        <button class="btn pri block" id="approve" disabled>核准講稿</button><p class="small muted">${allOk ? "勾選聲明後即可核准" : `尚有 ${S.script.segments.filter(s => s.status !== "ok").length} 段未確認`}</p>`}</div>
        <div class="guard"><b>護欄</b><span>數字由計算引擎產生，修改留紀錄</span><span>理專核准才送出</span><span>系統無下單、轉帳權限</span></div>
      </aside></section>
      ${calcNotes(c)}
      ${S.approved ? produceHTML(c) : ""}`;
  }

  function calcNotes(c) {
    const a = S.analysis;
    return `<details class="card calc-notes"><summary>計算附註：${a.type} ${D.eventMeta[a.type].name}的完整算式與參數（rules ${a.rulesVersion}）</summary>
      <table class="calc"><thead><tr><th>算式代號</th><th>項目</th><th>白話公式</th><th>輸入值</th><th class="n">結果</th></tr></thead><tbody>${a.numbers.map(n => `<tr><td><code>${n.key}</code></td><td>${esc(n.label)}${n.kind === "param" ? ' <span class="tag">參數</span>' : ""}${n.override ? ' <span class="tag ovr">理專修改</span>' : ""}</td><td>${esc(n.formula)}</td><td class="small">${Object.entries(n.inputs).map(([k, v]) => `${esc(k)}：${esc(v)}`).join("<br>") || "—"}</td><td class="n"><b>${fmtN(n)}</b>${n.override ? `<br><small class="muted">引擎 ${fmtV(n.engine, n.unit)}</small>` : ""}</td></tr>`).join("")}</tbody></table>
      ${a.table && a.type === "E3" ? `<details><summary>逐年模擬表</summary><table class="calc"><tr><th>年齡</th><th class="n">年初資金</th><th class="n">當年支出</th><th class="n">報酬</th><th class="n">年底資金</th></tr>${a.table.map(r => `<tr><td>${r.age}</td><td class="n">${r.start}</td><td class="n">${r.spend}</td><td class="n">${r.ret}</td><td class="n">${r.end}</td></tr>`).join("")}</table></details>` : ""}
      ${a.type === "E4" ? `<p class="small muted">以上為示意試算，實際稅額以國稅局核定為準，建議洽詢會計師。</p>` : ""}</details>`;
  }

  /* ---------- 數字浮動框 ---------- */
  function openPop(key, anchor) {
    const n = S.analysis.numbers.find(x => x.key === key); if (!n) return;
    const pop = $("#pop"); const r = anchor.getBoundingClientRect();
    const disp = n.unit === "%" ? E.round(n.value * 100) : n.value;
    pop.innerHTML = `<button class="icon-btn" data-popclose>×</button><p class="eyebrow">${n.key}</p><h3>${esc(n.label)}</h3>
      <div class="pop-val">${fmtN(n)}${n.override ? `<small>引擎原值 ${fmtV(n.engine, n.unit)}</small>` : ""}</div>
      <p class="small"><b>算法</b>　${esc(n.formula)}</p>
      ${Object.keys(n.inputs).length ? `<p class="small"><b>輸入值</b><br>${Object.entries(n.inputs).map(([k, v]) => `${esc(k)}：${esc(v)}`).join("<br>")}</p>` : ""}
      ${S.approved ? "" : `<div class="pop-edit"><label>修改數值<input id="pop-in" type="number" step="0.1" value="${disp}"><span>${n.unit}</span></label><button class="btn sm pri" data-popapply="${n.key}">套用到講稿</button>${n.override ? `<button class="btn sm" data-popreset="${n.key}">還原</button>` : ""}</div><p class="small muted">修改後講稿中的數字會同步更新，並寫入稽核軌跡。</p>`}`;
    pop.hidden = false;
    const W = 320; let left = r.right + 10; if (left + W > innerWidth - 10) left = Math.max(10, r.left - W - 10);
    pop.style.left = left + "px"; pop.style.top = Math.min(innerHeight - pop.offsetHeight - 10, Math.max(70, r.top - 20)) + "px";
  }
  function closePop() { const p = $("#pop"); if (p) p.hidden = true; }
  function overrideNumber(key, val, reset) {
    const n = S.analysis.numbers.find(x => x.key === key);
    const oldTxt = inText(n.value, n.unit);
    const before = n.value;
    if (reset) { n.value = n.engine; delete n.override; delete n.engine; }
    else { if (!n.override) n.engine = n.value; n.value = n.unit === "%" ? (n.value < 0 ? -1 : 1) * Math.abs(val) / 100 : val; n.override = true; }
    const newTxt = inText(n.value, n.unit);
    S.script.segments.forEach(s => { if (s.text.includes(oldTxt)) { s.text = s.text.split(oldTxt).join(newTxt); s.status = "draft"; } });
    if (key === "E2.ai" && S.analysis.viz) S.analysis.viz.value = n.value;
    S.checks = C.run(S.script, S.analysis);
    audit(reset ? "還原引擎數字" : "理專修改數字", `${S.script.id}:${key}`, { v: before }, { v: n.value });
    closePop(); render(); toast(reset ? "已還原為引擎數值" : `已將 ${n.label} 改為 ${fmtN(n)}，講稿同步更新`);
  }

  /* ---------- AI 改寫（逐字生成） ---------- */
  function streamSeg(n, newText, label, done) {
    const s = S.script.segments[n - 1];
    s.streaming = true; render();
    const el = $(`#segtext-${n}`); let k = 0;
    const tick = () => {
      k = Math.min(newText.length, k + 3);
      if (el && el.isConnected) el.innerHTML = esc(newText.slice(0, k)) + '<span class="caret"></span>';
      if (k < newText.length) return setTimeout(tick, 18);
      const before = s.text; s.text = newText; s.streaming = false; s.status = "draft"; s.lastHint = label;
      S.script.version = Math.max(S.script.version, 2);
      audit("AI 依指示改寫", `${S.script.id}#${n}`, before, newText);
      if (done) done(); else { S.checks = C.run(S.script, S.analysis); render(); }
    };
    setTimeout(tick, 380);
  }
  function rewriteAll(hint) {
    const c = client(S.clientId); const segs = S.script.segments.map(s => s.n);
    const label = (A.HINTS.find(h => h.id === A.matchHint(hint)) || { label: hint }).label;
    audit("整份講稿指示", S.script.id, null, { hint });
    const next = () => {
      const n = segs.shift(); if (!n) { S.checks = C.run(S.script, S.analysis); render(); toast(`✦ 已依「${esc(label)}」改寫整份講稿`); return; }
      const s = S.script.segments[n - 1]; const r = A.rewriteSegment(c, S.analysis, s, hint);
      if (r.text === s.text) return next();
      streamSeg(n, r.text, r.hint, next);
    };
    next();
  }

  /* ---------- 產出影片與傳送 ---------- */
  function produceHTML(c) {
    const per = S.per ? S.per.opts : {};
    const v = S.video || (S.video = { style: per.style || "pro", purpose: "reactivate", voice: "lively", voiceName: "", products: [], fit: false, sup: false, made: false, files: [], channel: c.contact === "線上" ? "bank" : "bank", when: "ai" });
    const allow = D.products.filter(p => p.rr <= D.riskRank[c.risk]);
    const deny = D.products.length - allow.length;
    const canMake = v.purpose === "reactivate" || (v.products.length && v.fit && v.sup);
    const vs = V.voices();
    return `<section class="card produce" id="produce"><div class="mid-head"><h2>產出影片</h2><span class="muted small">✦ 預設值由 AI 依客戶輪廓帶入</span></div>
      <div class="produce-grid">
        <div><h4>樣式</h4><div class="seg-pick">
          <button class="${v.style === "pro" ? "on" : ""}" data-style="pro"><b>專業版</b><span>數據圖卡＋旁白</span></button>
          <button class="${v.style === "anime" ? "on" : ""}" data-style="anime"><b>動畫短劇版</b><span>小華 × 理專 對話短劇</span></button></div>
          <h4>聲音</h4><div class="seg-pick">
          <button class="${v.voice === "lively" ? "on" : ""}" data-voice="lively"><b>熱情開朗</b><span>小華活潑、語速輕快</span></button>
          <button class="${v.voice === "calm" ? "on" : ""}" data-voice="calm"><b>沉穩專業</b><span>語速放慢、語調平穩</span></button>
          <button class="${v.voice === "rec" ? "on" : ""}" data-voice="rec"><b>理專本人錄音</b><span>上傳 mp3（依段落 1–6）</span></button>
          <button class="${v.voice === "mute" ? "on" : ""}" data-voice="mute"><b>字幕靜音</b><span>適合通勤時觀看</span></button></div>
          ${v.voice === "rec" ? `<label class="upload">選擇錄音檔<input type="file" id="mp3" accept="audio/*" multiple></label><small class="muted">${v.files.length ? `已載入 ${v.files.length} 段錄音` : ""}</small>` : ""}
          ${(v.voice === "lively" || v.voice === "calm") && vs.length ? `<label class="voice-sel">小華音色 <select id="voiceName"><option value="">自動挑選最自然的語音</option>${vs.map(x => `<option ${x.name === v.voiceName ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : ""}</div>
        <div><h4>目的</h4><div class="seg-pick">
          <button class="${v.purpose === "reactivate" ? "on" : ""}" data-purpose="reactivate"><b>活化說明</b><span>只說明現況，不提商品</span></button>
          <button class="${v.purpose === "product" ? "on" : ""}" data-purpose="product"><b>商品建議</b><span>加入符合風險屬性的商品</span></button></div>
          ${v.purpose === "product" ? `<div class="products"><p class="small muted">客戶風險屬性：<b>${c.risk}</b>（可選 RR${D.riskRank[c.risk]} 以下）；已自動排除 ${deny} 項不適合的商品</p>
            ${allow.map(p => `<label class="prod"><input type="checkbox" data-prod="${p.id}" ${v.products.includes(p.id) ? "checked" : ""}><span><b>${p.name}</b><small>${p.type}・RR${p.rr}・${p.note}</small></span></label>`).join("")}
            <label class="sign"><input type="checkbox" id="fit" ${v.fit ? "checked" : ""}> 本商品適合此客戶</label>
            <button class="btn sm ${v.sup ? "" : "pri"}" id="sup" ${v.products.length && v.fit && !v.sup ? "" : "disabled"}>${v.sup ? "✓ 主管已覆核（陳經理）" : "送主管覆核"}</button></div>` : ""}</div>
        <div class="make"><button class="btn pri block big" id="make" ${canMake ? "" : "disabled"}>🎬 產出影片</button><p class="small muted">輸出：動態影片、字幕 srt、縮圖；畫面固定標示「AI 輔助生成・經理專審核」</p><div id="render"></div></div>
      </div>
      <div id="player-wrap" class="${v.made ? "" : "hide"}"><div class="pw-grid"><div id="player"></div>
        <div class="send-box"><h3>傳送給客戶</h3>
          <h4>管道</h4><div class="seg-pick v">
            <button class="${v.channel === "bank" ? "on" : ""}" data-channel="bank"><b>網銀訊息匣</b><span>登入後觀看</span></button>
            <button class="${v.channel === "line" ? "on" : ""}" data-channel="line"><b>LINE 官方帳號</b><span>認證帳號推播，點開在 App 內觀看</span></button></div>
          <h4>時間</h4><div class="seg-pick v">
            <button class="${v.when === "ai" ? "on" : ""}" data-when="ai"><b>✦ AI 建議：${esc(c.profile.sendAt)}</b><span>${esc(c.profile.watch)}</span></button>
            <button class="${v.when === "now" ? "on" : ""}" data-when="now"><b>立即傳送</b><span>現在送出</span></button></div>
          <button class="btn pri block" id="send">${S.sent[c.id] ? "再傳送一次" : "傳送給客戶"}</button>
          <button class="btn block" id="srt">⬇ 下載字幕 srt</button>
        </div></div>
        <div id="preview"></div></div>
    </section>`;
  }

  function scriptForVideo(c) {
    const v = S.video; const prods = D.products.filter(p => v.products.includes(p.id));
    const s = JSON.parse(JSON.stringify(S.script));
    if (v.purpose === "product" && prods.length) s.segments[4].text = A.generateScript(c, S.analysis, { v: 2, purpose: "product", products: prods, opts: S.perOpts }).segments[4].text;
    return s;
  }
  function mkPlayer(el, c, sc, an, v, onEnd) {
    return new V.Player(el, { script: sc, analysis: an, client: c, style: v.style, voice: v.voice, voiceName: v.voiceName, voiceFiles: v.files, advisorName: "王理專", onEnd });
  }

  function makeVideo() {
    const c = client(S.clientId), v = S.video;
    const steps = ["合成配音", "渲染動畫與圖表", "產生字幕 srt", "產生縮圖"]; let k = 0;
    const r = $("#render");
    const tick = () => {
      r.innerHTML = `<div class="render">${steps.map((s, i) => `<span class="${i < k ? "done" : i === k ? "now" : ""}">${i < k ? "✓" : "…"} ${s}</span>`).join("")}<div class="rbar"><i style="width:${k / steps.length * 100}%"></i></div></div>`;
      if (k++ < steps.length) return setTimeout(tick, 380);
      v.made = true; v.final = scriptForVideo(c);
      audit("產出影片", `vd_${c.id}`, null, { style: v.style, purpose: v.purpose, products: v.products, voice: v.voice });
      $("#player-wrap").classList.remove("hide");
      stopPlayers();
      player = mkPlayer($("#player"), c, v.final, S.analysis, v);
      $("#player-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    tick();
  }

  function previewHTML(c) {
    const sv = S.sent[c.id]; if (!sv) return "";
    const line = sv.channel === "line";
    return `<div class="preview"><div class="pv-side"><p class="eyebrow">客戶端預覽</p><h2>${esc(c.name)} 在${line ? " LINE" : "網銀"}看到的畫面</h2>
      <p class="muted">${sv.when === "ai" ? `已排程於 ${esc(c.profile.sendAt)} 送達（AI 建議時段）` : `已於 ${sv.t} 送達`}。${line ? "訊息來自認證的官方帳號，不含外部網址，點開後在 App 內觀看。" : "客戶登入網銀即可觀看。"}</p>
      <ul class="pv-points"><li>標示 AI 輔助生成・經理專審核</li><li>不含外部網址，降低詐騙仿冒風險</li><li>看完一鍵回覆，理專端即時收到</li></ul></div>
      <div class="phone ${line ? "line" : ""}"><div class="phone-in">
        ${line ? `<div class="line-top"><b>華南銀行</b><span class="badge-ok">✓ 認證官方帳號</span></div>
          <div class="line-chat"><div class="bubble-in"><b>王理專為您準備了一支 ${S.per && S.perOpts.brief ? "60 秒" : "2 分鐘"}說明影片</b><span>點下方按鈕，在華南 App 內安全觀看。</span><div class="line-btn">在 App 內觀看</div></div><small class="ts">${sv.when === "ai" ? esc(c.profile.sendAt) : now()}</small></div>`
        : `<div class="phone-top"><b>網路銀行</b><small>訊息匣</small></div><div class="inbox-item"><span class="dot"></span><div><b>王理專為您準備了一支說明影片</b><small>${sv.t}・AI 輔助生成、經理專審核</small></div></div>`}
        <div id="pv-player" class="pv-player"></div>
        <div class="resp">${sv.resp ? `<p class="ok-line">✓ 已回覆：${sv.resp}</p>` : `<button class="btn" data-resp="我看懂了">我看懂了</button><button class="btn" data-resp="我有問題">我有問題</button><button class="btn pri" data-resp="預約理專">預約理專</button>`}</div>
      </div></div></div>`;
  }
  function mountPreview(c) {
    const pv = $("#preview"); if (!pv) return;
    pv.innerHTML = previewHTML(c);
    const sv = S.sent[c.id]; if (!sv || !$("#pv-player")) return;
    if (previewPlayer) previewPlayer.stop();
    previewPlayer = mkPlayer($("#pv-player"), c, sv.script, sv.analysis, sv, () => { if (!sv.watched) { sv.watched = true; setProgress(c.id, 3); addContact(c.id, "影片", "客戶完整看完說明影片", ["已觀看"]); audit("客戶觀看完畢", `vd_${c.id}`, null, { full: true }, `客戶 ${c.name}`, c.id); } });
  }

  function srt(script) {
    let t = 0; const f = s => { const h = String(Math.floor(s / 3600)).padStart(2, "0"), m = String(Math.floor(s / 60) % 60).padStart(2, "0"), x = (s % 60).toFixed(3).padStart(6, "0").replace(".", ","); return `${h}:${m}:${x}`; };
    return script.segments.map((s, i) => { const d = Math.max(3.5, s.text.length / 4); const out = `${i + 1}\n${f(t)} --> ${f(t + d)}\n${s.text}\n`; t += d; return out; }).join("\n");
  }
  function addContact(id, type, summary, tags) { (S.contacts[id] = S.contacts[id] || []).push({ date: D.today, time: now(), type, summary, tags: tags || [] }); }

  /* ---------- 互動紀錄 ---------- */
  function records() {
    const id = S.recClient || S.clientId || "c_wang"; const c = client(id);
    const tabs = [["timeline", "互動時間軸"], ["todo", "待辦"], ["consent", "資料授權"], ["trail", "稽核軌跡"]];
    const cs = (S.contacts[id] || []).slice();
    const todos = S.todos[id] || [];
    const sv = S.sent[id];
    let body = "";
    if (S.rec === "timeline") {
      const items = cs.map(k => ({ ...k })).reverse();
      body = `<ol class="timeline">${items.map(k => `<li><i class="tl-ic">${{ 面談: "🤝", 電話: "📞", 網銀訊息: "💬", 影片: "🎬", LINE: "💬" }[k.type] || "•"}</i><div><div class="tl-head"><b>${esc(k.type)}</b><span class="muted small">${k.date.replace(/-/g, "/")}${k.time ? " " + k.time : ""}</span>${(k.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div><p>${esc(k.summary)}</p></div></li>`).join("") || '<li class="muted">尚無紀錄</li>'}</ol>
        <form class="contact-form" id="cform"><select name="type"><option>電話</option><option>面談</option><option>網銀訊息</option><option>LINE</option></select><input name="summary" placeholder="3 行以內摘要（可由 AI 依口述預填，理專確認後才存）" required><button class="btn pri sm">新增互動紀錄</button></form>`;
    } else if (S.rec === "todo") {
      body = todos.length ? `<ul class="todos">${todos.map((t, i) => `<li class="${t.done ? "done" : ""}"><label><input type="checkbox" data-todo="${i}" ${t.done ? "checked" : ""}> ${esc(t.text)}</label><span class="muted small">期限 ${t.due}</span></li>`).join("")}</ul>` : '<p class="muted">目前沒有待辦。客戶按「我有問題」或「預約理專」後，會自動建立待辦。</p>';
    } else if (S.rec === "consent") {
      const st = c.consent.status;
      const src = [["華南銀行存款", st], ["華南永昌證券", st], ["信託帳戶", st], ["信用卡消費（客戶輪廓用）", st], ["授權他行（開放金融）", st === "有效" ? "30 天內到期" : st]];
      body = `<table class="calc"><tr><th>來源</th><th>資料時間</th><th>授權狀態</th><th>到期日</th></tr>${src.map(r => `<tr class="${r[1] === "已過期" ? "dim" : ""}"><td>${r[0]}</td><td>2026/12/03 23:00</td><td><span class="tag ${r[1] === "有效" ? "" : "warn"}">${r[1]}</span></td><td>${c.consent.until}</td></tr>`).join("")}</table>`;
    } else {
      const rows = S.auditAll ? S.audit : S.audit.filter(r => r.clientId === id);
      body = `<div class="trail-tools"><label class="small"><input type="checkbox" id="auditAll" ${S.auditAll ? "checked" : ""}> 顯示所有客戶（主管／法遵檢視）</label></div>${trailTable(rows)}
        <details class="risk-map"><summary>代理 AI 風險分級對照</summary><table class="calc"><tr><th>動作</th><th>風險</th><th>客戶邱比特的設計</th></tr>
        <tr><td>計算指標、標出客戶</td><td>低</td><td>計算引擎自動執行，只有唯讀權限</td></tr>
        <tr><td>生成講稿與影片草稿</td><td>低～中</td><td>數字引用引擎；用語與數字異常醒目提示，理專逐段確認</td></tr>
        <tr><td>送達客戶</td><td>中高（若無人覆核）</td><td>理專核准才可送出；商品建議另需主管覆核</td></tr>
        <tr><td>下單、轉帳</td><td>高</td><td>系統沒有這個權限</td></tr></table></details>`;
    }
    const last = cs[cs.length - 1];
    return recOverview() + `<section class="rec-detail" id="rec-detail"><div class="sec-title"><h2>客戶詳細紀錄</h2><span class="muted small">選擇客戶查看完整互動、待辦、授權與稽核軌跡</span></div>
      <section class="card rec-head"><div><p class="eyebrow">客戶</p><h1>${esc(c.name)} <small>${c.risk}・${c.contact === "線上" ? "線上接觸" : "實體接觸"}</small></h1></div>
      <label class="rec-filter">篩選客戶 <select id="rec-client">${D.clients.map(x => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${x.name}・${x.tag}</option>`).join("")}</select></label></section>
      <section class="sum"><div class="card"><span>上次互動</span><b>${last ? last.date.replace(/-/g, "/") : "—"}</b><small>${last ? esc(last.type) : ""}</small></div>
        <div class="card"><span>說明影片</span><b>${sv ? (sv.watched ? "已看完" : "已傳送") : "—"}</b><small>${sv ? (sv.channel === "line" ? "LINE 官方帳號" : "網銀訊息匣") : "尚未傳送"}</small></div>
        <div class="card"><span>客戶回覆</span><b>${sv && sv.resp ? esc(sv.resp) : "—"}</b><small>${sv && sv.resp ? "已建立待辦" : ""}</small></div>
        <div class="card"><span>待辦</span><b>${todos.filter(t => !t.done).length}</b><small>未完成</small></div></section>
      <div class="subtabs">${tabs.map(([k, n]) => `<button class="${S.rec === k ? "on" : ""}" data-rec="${k}">${n}</button>`).join("")}</div>
      <section class="card">${body}</section></section>`;
  }

  /* 互動紀錄總覽：所有客戶 */
  function recOverview() {
    const all = []; D.clients.forEach(c => (S.contacts[c.id] || []).forEach((k, i) => all.push({ c, k, i })));
    all.sort((x, y) => (y.k.date + (y.k.time || "")).localeCompare(x.k.date + (x.k.time || "")) || y.i - x.i);
    const sent = Object.keys(S.sent), watched = sent.filter(id => S.sent[id].watched).length, replied = sent.filter(id => S.sent[id].resp).length;
    const openTodos = Object.values(S.todos).flat().filter(t => !t.done).length;
    const days = d => Math.round((new Date(D.today) - new Date(d)) / 86400000);
    const lastOf = c => { const cs = S.contacts[c.id] || []; return cs.length ? cs.reduce((m, k) => (k.date > m.date ? k : m)) : null; };
    const rows = D.clients.map(c => ({ c, l: lastOf(c) })).sort((x, y) => (x.l ? x.l.date : "").localeCompare(y.l ? y.l.date : ""));
    return `<section class="rec-over"><div class="sec-title"><h2>互動總覽</h2><span class="muted small">所有客戶，資料日 ${D.today}</span></div>
      <section class="sum five"><div class="card"><span>今日傳送影片</span><b>${sent.length}</b><small>網銀＋LINE</small></div>
        <div class="card"><span>已看完</span><b>${watched}</b><small>${sent.length ? Math.round(watched / sent.length * 100) + "% 完成率" : "—"}</small></div>
        <div class="card"><span>客戶回覆</span><b>${replied}</b><small>看懂／提問／預約</small></div>
        <div class="card"><span>待辦未完成</span><b>${openTodos}</b><small>由客戶回覆自動建立</small></div>
        <div class="card"><span>超過 180 天未互動</span><b>${rows.filter(r => r.l && days(r.l.date) >= 180).length}</b><small>位客戶</small></div></section>
      <div class="over-grid">
        <section class="card"><h3>近期互動</h3><ol class="feed">${all.slice(0, 8).map(({ c, k }) => `<li data-pick="${c.id}"><b>${esc(c.name)}</b><span class="tag">${esc(k.type)}</span><p>${esc(k.summary)}</p><small class="muted">${k.date.replace(/-/g, "/")}${k.time ? " " + k.time : ""}</small></li>`).join("")}</ol></section>
        <section class="card"><h3>客戶互動狀態 <small class="muted">依上次互動由舊到新</small></h3><table class="calc status-tbl"><tr><th>客戶</th><th>接觸偏好</th><th>上次互動</th><th>說明影片</th><th class="n">待辦</th></tr>
          ${rows.map(({ c, l }) => { const sv = S.sent[c.id]; const td = (S.todos[c.id] || []).filter(t => !t.done).length; return `<tr data-pick="${c.id}"><td><b>${esc(c.name)}</b></td><td>${contactChip(c)}</td><td>${l ? `${l.date.replace(/-/g, "/")}<small class="muted">　${days(l.date)} 天前</small>` : "—"}</td><td>${sv ? (sv.resp ? `已回覆「${esc(sv.resp)}」` : sv.watched ? "已看完" : "已傳送") : '<span class="muted">—</span>'}</td><td class="n">${td || "—"}</td></tr>`; }).join("")}</table></section>
      </div></section>`;
  }
  function trailTable(rows) {
    return `<table class="calc trail"><tr><th>時間</th><th>人員</th><th>動作</th><th>對象</th><th>修改前雜湊</th><th>修改後雜湊</th></tr>${rows.slice().reverse().map(r => `<tr><td>${r.t}</td><td>${esc(r.who)}</td><td><span class="tag">${r.action}</span></td><td><code>${esc(r.target)}</code></td><td><code>${r.h1}</code></td><td><code>${r.h2}</code></td></tr>`).join("") || '<tr><td colspan="6" class="muted">尚無紀錄</td></tr>'}</table><p class="small muted">只能新增、不能修改或刪除。</p>`;
  }

  /* ---------- 渲染與事件 ---------- */
  function render() {
    nav();
    $("#today").textContent = `資料日 ${D.today}`;
    const m = $("#main");
    m.innerHTML = { overview, studio, records }[S.page]();
    if (S.page === "studio" && S.video && S.video.made && S.approved) {
      const c = client(S.clientId);
      player = mkPlayer($("#player"), c, S.video.final, S.analysis, S.video);
      mountPreview(c);
    }
  }
  function recheck() { S.checks = C.run(S.script, S.analysis); }

  document.addEventListener("click", e => {
    if (!e.target.closest("#pop") && !e.target.closest("[data-pop]") && !e.target.closest("mark.num-mark")) closePop();
    const pk = e.target.closest("[data-pick]");
    if (pk && !e.target.closest("button")) { S.recClient = pk.dataset.pick; render(); const el = $("#rec-detail"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const t = e.target.closest("button, [data-row], mark.num-mark"); if (!t) return;
    const d = t.dataset;
    if (d.nav) return go(d.nav);
    if (d.filter !== undefined) { S.filter = +d.filter === S.filter || +d.filter === 0 ? null : +d.filter; return render(); }
    if (d.handle) { e.stopPropagation(); return startCase(d.handle); }
    if (d.reauth) { e.stopPropagation(); audit("發送重新授權請求", d.reauth, null, null, null, d.reauth); return toast("已在網銀發送重新授權請求"); }
    if (d.close !== undefined) return closeDrawer();
    if (d.row) return drawer(d.row);
    if (d.ev) { S.ev = d.ev; S.approved = false; S.video = null; return runGeneration(); }
    if (d.pop) return openPop(d.pop, t);
    if (t.matches("mark.num-mark") && d.key) return openPop(d.key, t);
    if (d.popclose !== undefined) return closePop();
    if (d.popapply) { const v = parseFloat($("#pop-in").value); if (!isNaN(v)) overrideNumber(d.popapply, v); return; }
    if (d.popreset) return overrideNumber(d.popreset, 0, true);
    if (d.rec) { S.rec = d.rec; return render(); }
    if (d.ok) { const s = S.script.segments[d.ok - 1]; const r = S.checks.segs[d.ok - 1]; s.status = s.status === "ok" ? "draft" : "ok"; audit(s.status === "ok" ? (r.notes.some(x => x.lv !== "low") ? "確認段落（已閱提醒）" : "確認段落") : "取消確認", `${S.script.id}#${d.ok}`); return render(); }
    if (d.editbtn) { S.script.segments[d.editbtn - 1].editing = true; return render(); }
    if (d.save) { const s = S.script.segments[d.save - 1]; const before = s.text; s.text = $(`[data-edit="${d.save}"]`).value; s.editing = false; s.status = "draft"; s.lastHint = null; recheck(); audit("理專編輯段落", `${S.script.id}#${d.save}`, before, s.text); return render(); }
    if (d.regen) {
      const n = +d.regen, s = S.script.segments[n - 1], hint = ($(`[data-hint="${n}"]`) || {}).value;
      const r = A.rewriteSegment(client(S.clientId), S.analysis, s, hint);
      return streamSeg(n, r.text, r.hint);
    }
    if (d.preset) { const g = $("#ghint"); if (g) g.value = d.preset; return rewriteAll(d.preset); }
    if (t.id === "gapply") { const g = $("#ghint"); if (g && g.value.trim()) rewriteAll(g.value.trim()); return; }
    if (t.id === "approve") { S.approved = true; S.approvedAt = new Date().toLocaleString("zh-TW", { hour12: false }); audit("核准講稿", S.script.id, null, S.script); toast("✓ 講稿已核准並鎖定版本"); render(); setTimeout(() => $("#produce") && $("#produce").scrollIntoView({ behavior: "smooth" }), 80); return; }
    if (d.unlock !== undefined) { S.approved = false; S.video = null; S.script.segments.forEach(s => (s.status = "draft")); audit("解鎖修改", S.script.id); return render(); }
    if (d.style) { S.video.style = d.style; S.video.made = false; return render(); }
    if (d.voice) { S.video.voice = d.voice; S.video.made = false; return render(); }
    if (d.purpose) { S.video.purpose = d.purpose; S.video.made = false; return render(); }
    if (d.channel) { S.video.channel = d.channel; return render(); }
    if (d.when) { S.video.when = d.when; return render(); }
    if (t.id === "sup") { S.video.sup = true; audit("主管覆核商品建議", S.script.id, null, S.video.products, "陳經理"); return render(); }
    if (t.id === "make") return makeVideo();
    if (t.id === "srt") { const b = new Blob([srt(S.video.final)], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${S.script.id}.srt`; a.click(); return; }
    if (t.id === "send") {
      const c = client(S.clientId), v = S.video;
      if (player) player.stop();
      S.sent[c.id] = { t: new Date().toLocaleString("zh-TW", { hour12: false }), script: v.final, analysis: S.analysis, style: v.style, voice: v.voice, voiceName: v.voiceName, files: v.files, channel: v.channel, when: v.when };
      setProgress(c.id, 2);
      (S.cases[c.id] = S.cases[c.id] || []).push({ t: now(), ev: S.ev, v: S.script.version });
      addContact(c.id, v.channel === "line" ? "LINE" : "影片", `傳送${v.style === "anime" ? "動畫短劇" : "專業"}版說明影片（${D.eventMeta[S.ev].name}），${v.channel === "line" ? "LINE 官方帳號" : "網銀訊息匣"}${v.when === "ai" ? `，排程 ${c.profile.sendAt}` : ""}`, [D.eventMeta[S.ev].name]);
      audit("傳送影片", `vd_${c.id}`, null, { channel: v.channel, when: v.when });
      toast(`✓ 已${v.when === "ai" ? "排程" : ""}傳送給 ${c.name}（${v.channel === "line" ? "LINE 官方帳號" : "網銀訊息匣"}）`);
      mountPreview(c); setTimeout(() => $("#preview").scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      return;
    }
    if (d.resp) {
      const c = client(S.clientId); const sv = S.sent[c.id];
      sv.resp = d.resp; setProgress(c.id, d.resp === "我看懂了" ? 3 : 4);
      addContact(c.id, sv.channel === "line" ? "LINE" : "網銀訊息", `客戶看完影片後按「${d.resp}」`, ["影片回覆"]);
      if (d.resp !== "我看懂了") (S.todos[c.id] = S.todos[c.id] || []).push({ text: d.resp === "預約理專" ? `與 ${c.name} 確認面談時間（${D.eventMeta[S.ev].name}）` : `回覆 ${c.name} 的影片提問`, due: "3 天內", done: false });
      audit("客戶回覆", `vd_${c.id}`, null, { resp: d.resp }, `客戶 ${c.name}`, c.id);
      toast(`🔔 王理專已收到通知：${c.name}「${d.resp}」`); mountPreview(c); return;
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "q") { S.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $("#q"); q.focus(); q.setSelectionRange(pos, pos); }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeDrawer(); closePop(); }
    if (e.key === "Enter" && e.target.matches("[data-hint]")) { e.preventDefault(); const b = document.querySelector(`[data-regen="${e.target.dataset.hint}"]`); if (b) b.click(); }
    if (e.key === "Enter" && e.target.id === "ghint") { e.preventDefault(); $("#gapply").click(); }
    if (e.key === "Enter" && e.target.id === "pop-in") { e.preventDefault(); document.querySelector("[data-popapply]").click(); }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "sign") $("#approve").disabled = !t.checked;
    if (t.dataset.opt) {
      S.perOpts[t.dataset.opt] = t.checked;
      if (t.dataset.opt === "lively" && t.checked) S.perOpts.warm = false;
      if (t.dataset.opt === "warm" && t.checked) S.perOpts.lively = false;
      const c = client(S.clientId); const old = S.script;
      const ns = A.generateScript(c, S.analysis, { v: Math.max(2, old.version), opts: Object.assign({}, S.perOpts, { lively: false }) });
      if (S.perOpts.lively) ns.segments.forEach(s => (s.text = A.applyHint("lively", s, c)));
      audit("調整 AI 客製化", S.script.id, null, S.perOpts);
      ns.id = old.id; S.script = ns; S.script.segments.forEach(s => { s.status = "draft"; s.lastHint = "客製化：" + ({ analogy: "生活化比喻", brief: "精簡 60 秒", lively: "熱情語氣", warm: "溫和語氣" }[t.dataset.opt]) + (t.checked ? "" : "（關閉）"); });
      recheck(); render(); toast("✦ AI 已依客製化設定重寫講稿");
    }
    if (t.dataset.prod) { const v = S.video; v.products = t.checked ? [...v.products, t.dataset.prod].slice(-2) : v.products.filter(x => x !== t.dataset.prod); v.sup = false; render(); }
    if (t.id === "fit") { S.video.fit = t.checked; render(); }
    if (t.id === "voiceName") { S.video.voiceName = t.value; if (player) player.o.voiceName = t.value; }
    if (t.id === "mp3") { S.video.files = [...t.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).map(f => URL.createObjectURL(f)); S.video.made = false; render(); }
    if (t.id === "rec-client") { S.recClient = t.value; render(); const el = $("#rec-detail"); if (el) el.scrollIntoView({ block: "start" }); }
    if (t.id === "auditAll") { S.auditAll = t.checked; render(); }
    if (t.dataset.todo) { const id = S.recClient || S.clientId; S.todos[id][+t.dataset.todo].done = t.checked; render(); }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "cform") { e.preventDefault(); const f = new FormData(e.target); const id = S.recClient || S.clientId || "c_wang"; addContact(id, f.get("type"), f.get("summary")); audit("新增互動紀錄", id, null, null, null, id); render(); }
  });
  $("#reset").onclick = () => { stopPlayers(); S = S0(); render(); toast("已重設"); };

  window.RadarApp = { go, startCase, state: () => S };
  render();
})();
