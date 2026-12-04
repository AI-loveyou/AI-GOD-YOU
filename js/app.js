/* 理專雷達｜介面與流程 */
(function () {
  const D = window.RADAR_DATA, E = window.Engine, A = window.AI, C = window.Checks, V = window.Video;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const now = () => new Date().toTimeString().slice(0, 8);
  const fmtN = n => n.unit === "%" ? `${n.value < 0 ? "−" : ""}${E.round(Math.abs(n.value) * 100)}%` : `${n.value.toLocaleString()} ${n.unit}`;
  const client = id => D.clients.find(c => c.id === id);
  const LV = { 1: "red", 2: "orange", 3: "blue", 4: "green", 5: "gray" };
  const PROG = ["待處理", "講稿待審", "已送出", "已觀看", "已回覆／已預約"];

  const NAV = [
    ["overview", "客戶總覽", '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    ["studio", "講稿與影片", '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>'],
    ["records", "計算與紀錄", '<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h8M8 18h5"/>'],
    ["bank", "客戶網銀預覽", '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'],
    ["audit", "法遵稽核", '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>']
  ];

  const S0 = () => ({ page: "overview", filter: null, q: "", clientId: null, ev: null, script: null, approved: false, rec: "calc",
    video: null, sent: {}, progress: {}, audit: [], contacts: JSON.parse(JSON.stringify(D.history)), cases: {}, bankClient: null });
  let S = S0();
  let player = null;

  /* ---------- 稽核 ---------- */
  function hash(o) { let h = 2166136261; const s = JSON.stringify(o || ""); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); }
  function audit(action, target, before, after, who) {
    S.audit.push({ t: now(), who: who || "王理專（advisor_01）", action, target, h1: before ? hash(before) : "—", h2: after ? hash(after) : "—" });
  }
  function toast(msg) { const t = $("#toast"); t.innerHTML = msg; t.hidden = false; clearTimeout(t._t); t._t = setTimeout(() => (t.hidden = true), 2600); }
  function setProgress(id, k) { S.progress[id] = Math.max(S.progress[id] || 0, k); }

  /* ---------- 導覽 ---------- */
  function nav() {
    $("#nav").innerHTML = NAV.map(([k, n, ic]) => `<button data-nav="${k}" class="${S.page === k ? "active" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">${ic}</svg>${n}${k === "bank" && Object.keys(S.sent).length ? '<i class="nav-dot"></i>' : ""}</button>`).join("");
    $("#crumb").textContent = NAV.find(n => n[0] === S.page)[1];
  }
  function go(p) { if (player) player.stop(); S.page = p; closeDrawer(); render(); window.scrollTo(0, 0); }

  /* ---------- 分頁一：客戶總覽 ---------- */
  function overview() {
    const rows = D.clients.map(c => ({ c, o: E.overview(c) }));
    const counts = [1, 2, 3, 4, 5].map(l => rows.filter(r => r.o.level === l).length);
    let list = rows.filter(r => (!S.filter || r.o.level === S.filter) && (!S.q || (r.c.name + r.c.tag).includes(S.q)));
    list.sort((x, y) => x.o.level - y.o.level || y.o.total - x.o.total);
    const need = counts[0] + counts[1] + counts[2];
    return `<section class="hero">
      <div><p class="eyebrow">AI RADAR・${D.today}</p><h1>早安，王理專。今天有 <span class="red">${need} 位客戶</span>需要你關心。</h1>
      <p class="muted">計算引擎每天替每位客戶算一次資產狀況並標出事件；AI 只把結果寫成白話，最後由你決定要不要送出。</p></div>
      ${V.mascot("pose-wave hero-xh")}
    </section>
    <section class="pipeline card">
      <div class="pipe-step up"><small>華南既有</small><b>AI 潛力預測模型</b><span>找出該關心誰</span></div><i>▸</i>
      <div class="pipe-step"><small>理專雷達</small><b>計算引擎</b><span>穿透、壓力測試、稅務</span></div><i>▸</i>
      <div class="pipe-step"><small>理專雷達</small><b>AI 講稿</b><span>只引用引擎數字</span></div><i>▸</i>
      <div class="pipe-step"><small>理專雷達</small><b>自動合規檢查</b><span>禁用字・數字比對</span></div><i>▸</i>
      <div class="pipe-step human"><small>人</small><b>理專審核</b><span>核准才送出</span></div><i>▸</i>
      <div class="pipe-step"><small>只在網銀</small><b>小華說明影片</b><span>客戶有空再看</span></div>
    </section>
    <section class="tiles">${[1, 2, 3, 4, 5].map((l, i) => `<button class="tile lv-${LV[l]} ${S.filter === l ? "on" : ""}" data-filter="${l}"><b>${counts[i]}</b><span>${D.levels[l].name}</span><small>${["資產大幅波動", "集中・退休・稅務", "久未互動", "無事件", "授權過期"][i]}</small></button>`).join("")}</section>
    <section class="card table-card">
      <div class="table-tools"><h2>客戶清單 <small class="muted">依急迫程度排序，由上往下處理即可</small></h2><input id="q" placeholder="搜尋客戶或客群" value="${esc(S.q)}">${S.filter ? `<button class="ghost" data-filter="0">清除篩選</button>` : ""}</div>
      <div class="table-wrap"><table class="clients"><thead><tr><th>客戶</th><th>年齡</th><th>風險屬性</th><th class="n">總資產</th><th class="n">近 30 日</th><th>事件</th><th>接觸偏好</th><th>上次接觸</th><th>進度</th><th></th></tr></thead><tbody>
      ${list.map(({ c, o }) => `<tr class="lv-${LV[o.level]}" data-row="${c.id}">
        <td><b>${esc(c.name)}</b><small>${esc(c.tag)}</small></td><td>${c.age}</td><td>${c.risk}</td>
        <td class="n">${o.level === 5 ? "—" : Math.round(o.total).toLocaleString() + " 萬"}</td>
        <td class="n ${o.r30 < 0 ? "neg" : ""}">${o.level === 5 ? "—" : (o.r30 < 0 ? "−" : "+") + E.round(Math.abs(o.r30) * 100) + "%"}</td>
        <td>${o.level === 5 ? '<span class="chip gray">授權已過期</span>' : o.events.map(e => `<span class="chip ${LV[e.level]}">${e.type} ${esc(e.title)}</span>`).join("") || '<span class="muted small">—</span>'}</td>
        <td>${c.contact === "不打擾" ? "🔕 " : c.contact === "只要訊息" ? "💬 " : "📞 "}${c.contact}</td>
        <td>${c.lastContact.replace(/-/g, "/")}<small>${o.days} 天</small></td>
        <td><span class="prog-chip p${S.progress[c.id] || 0}">${PROG[S.progress[c.id] || 0]}</span></td>
        <td>${o.level <= 3 ? `<button class="btn sm pri" data-handle="${c.id}">處理</button>` : o.level === 5 ? `<button class="btn sm" data-reauth="${c.id}">請客戶重新授權</button>` : ""}</td></tr>`).join("")}
      </tbody></table></div>
    </section>`;
  }

  function drawer(id) {
    const c = client(id), o = E.overview(c);
    const top = c.holdings.slice().sort((x, y) => y.mv - x.mv).slice(0, 5);
    const d = $("#drawer");
    d.innerHTML = `<div class="drawer-in"><button class="icon-btn" data-close>×</button>
      <p class="eyebrow">${D.levels[o.level].name}</p><h2>${esc(c.name)}・${c.age} 歲</h2><p class="muted">${esc(c.tag)}｜${c.risk}｜${c.contact}｜目標：${esc(c.goal)}</p>
      ${o.level === 5 ? `<div class="notice gray">資料授權已於 ${c.consent.until} 過期，計算引擎不使用此客戶資料。</div>` : `
      <h3>事件</h3>${o.events.map(e => `<div class="ev-line lv-${LV[e.level]}"><b>${e.type}・${e.name}</b><span>${esc(e.title)}</span></div>`).join("") || '<p class="muted">目前沒有事件，狀況穩定。</p>'}
      <h3>持股前 5 名</h3><table class="mini">${top.map(h => `<tr><td>${esc(h.name)}</td><td class="n">${h.mv} 萬</td><td class="n ${h.r30 < 0 ? "neg" : ""}">${h.r30 ? (h.r30 < 0 ? "−" : "+") + E.round(Math.abs(h.r30) * 100) + "%" : "—"}</td></tr>`).join("")}</table>
      ${o.events.length ? `<button class="btn pri block" data-handle="${c.id}">處理這位客戶 →</button>` : ""}
      ${c.contact === "不打擾" ? '<p class="small muted">客戶偏好「不打擾」：僅開放影片，不顯示撥電話。</p>' : o.events.length ? `<button class="btn block">📞 撥電話</button>` : ""}`}</div>`;
    d.hidden = false;
  }
  function closeDrawer() { $("#drawer").hidden = true; }

  /* ---------- 分頁二：講稿與影片 ---------- */
  function startCase(id, ev) {
    const c = client(id);
    S.clientId = id; S.ev = ev || c.events[0]; S.script = null; S.approved = false; S.video = null; S.genStage = 0;
    setProgress(id, 1);
    go("studio");
    runGeneration();
  }

  function runGeneration(v) {
    const c = client(S.clientId);
    const stages = ["讀取授權資料（華南銀行、華南永昌證券、授權他行）", `計算引擎：${S.ev} ${D.eventMeta[S.ev].name}`, `${A.MODE === "mock" ? "模擬 " : ""}Sonnet 5.5 撰寫 6 段講稿`, "自動檢查：禁用字・數字比對・字數・模擬 Haiku 初檢"];
    S.genStage = 0; render();
    const step = () => {
      S.genStage++;
      if (S.genStage > stages.length) {
        const a = E.analyze(c, S.ev);
        S.analysis = a;
        S.script = A.generateScript(c, a, { v: v || 1 });
        S.checks = C.run(S.script, a);
        audit("生成講稿", S.script.id, null, S.script);
        S.genStage = -1; render();
        if (S.checks.blocking) toast("⚠️ 自動檢查發現 1 段不合規，已標紅交給理專");
        return;
      }
      const el = $("#gen"); if (el) el.innerHTML = genHTML(stages);
      setTimeout(step, 650);
    };
    S._stages = stages; setTimeout(step, 300);
  }
  function genHTML(stages) {
    return `<div class="gen card"><div class="gen-head">${V.mascot("pose-think")}<div><h2>AI 正在準備講稿…</h2><p class="muted small">所有數字都來自計算引擎；模型只負責改寫成白話。${A.MODE === "mock" ? "（MVP 以預寫模板模擬 Bedrock 回應）" : ""}</p></div></div>
      <ol class="gen-steps">${stages.map((s, i) => `<li class="${i < S.genStage ? "done" : i === S.genStage ? "now" : ""}"><i>${i < S.genStage ? "✓" : i + 1}</i>${esc(s)}</li>`).join("")}</ol></div>`;
  }

  function studio() {
    if (!S.clientId) return `<section class="empty card">${V.mascot("pose-think")}<div><h2>先從客戶總覽選一位客戶</h2><p class="muted">點「處理」後，AI 會依事件寫好講稿，等你審核。</p><button class="btn pri" data-nav="overview">前往客戶總覽</button></div></section>`;
    const c = client(S.clientId), o = E.overview(c);
    const head = `<section class="case-head card lv-${LV[o.level]}"><div><p class="eyebrow">案件・${S.script ? S.script.id : "生成中"}</p><h1>${esc(c.name)} <small>${c.age} 歲・${esc(c.tag)}</small></h1>
      <p class="muted">${c.risk}｜接觸偏好：${c.contact}｜授權有效至 ${c.consent.until}｜目標：${esc(c.goal)}</p></div>
      <div class="ev-tabs">${c.events.map(e => `<button class="${e === S.ev ? "on" : ""}" data-ev="${e}">${e}・${D.eventMeta[e].name}</button>`).join("")}</div></section>`;
    if (S.genStage >= 0 && !S.script) return head + `<div id="gen">${genHTML(S._stages || [])}</div>`;
    const a = S.analysis, ck = S.checks;
    const key = a.numbers.filter(n => n.kind !== "param").slice(0, 6);
    const segs = S.script.segments.map((s, i) => {
      const r = ck.segs[i]; const bad = r.banned.length || r.badNums.length;
      return `<div class="seg ${bad ? "bad" : ""} ${s.status === "ok" ? "ok" : ""}" data-seg="${s.n}">
        <div class="seg-head"><span class="seg-n">${s.n}</span><b>${s.role}</b><small>${s.text.length} 字</small>
          ${bad ? `<span class="flag red">${r.banned.length ? "禁用字：" + r.banned.join("、") : ""}${r.badNums.length ? " 數字不符" : ""}</span>` : r.review.pass ? "" : `<span class="flag amber">AI 初檢：${r.review.flags.join("、")}</span>`}
          ${s.status === "ok" ? '<span class="flag green">已確認</span>' : ""}</div>
        ${s.editing ? `<textarea class="seg-edit" data-edit="${s.n}">${esc(s.text)}</textarea>` : `<p class="seg-text">${C.markup(s.text, a)}</p>`}
        ${S.approved ? "" : `<div class="seg-actions">${s.editing ? `<button class="btn sm pri" data-save="${s.n}">儲存</button>` : `<button class="btn sm ${s.status === "ok" ? "" : "pri"}" data-ok="${s.n}" ${bad ? "disabled" : ""}>確認</button><button class="btn sm" data-editbtn="${s.n}">編輯</button><button class="btn sm" data-regen="${s.n}">↻ 重新生成</button><input class="hint" data-hint="${s.n}" placeholder="給 AI 一句指示（選填），例如：語氣再溫和一點">`}</div>`}
      </div>`;
    }).join("");
    const allOk = S.script.segments.every(s => s.status === "ok");
    const chk = (ok, name, desc, warn) => `<li class="${ok ? "pass" : warn ? "warn" : "fail"}"><i>${ok ? "✓" : warn ? "!" : "✕"}</i><div><b>${name}</b><span>${desc}</span></div></li>`;
    return head + `<section class="studio">
      <aside class="card col-left"><h3>引擎算出的關鍵數字</h3><p class="small muted">點數字可查看算式與輸入值</p>
        ${key.map(n => `<button class="kn" data-calc="${n.key}"><span>${esc(n.label)}</span><b>${fmtN(n)}</b><code>${n.key}</code></button>`).join("")}
        <div class="viz-mini">${a.type === "E2" ? `<div class="mini-bar"><span>AI 產業曝險</span><div><i style="width:${a.viz.value * 100}%"></i><em style="left:${a.viz.threshold * 100}%"></em></div><small>紅線為 ${a.viz.threshold * 100}% 門檻</small></div>` : ""}</div>
      </aside>
      <div class="col-mid"><div class="card"><div class="mid-head"><h2>AI 講稿 <small class="muted">v${S.script.version}・${esc(S.script.model)}</small></h2>${S.approved ? `<span class="flag green">🔒 已核准・版本鎖定</span>` : `<span class="muted small">逐段確認，6 段全部確認後才能核准</span>`}</div>${segs}</div></div>
      <aside class="card col-right"><h3>合規檢查</h3><ul class="checks">
        ${chk(ck.banned, "禁用字", ck.banned ? "未出現買賣指示或保證用語" : "出現禁用字，不能核准")}
        ${chk(ck.numbers, "數字比對", ck.numbers ? "每個數字都對得上計算引擎" : "有引擎沒有的數字，不能核准")}
        ${chk(ck.lengthOk, "字數", `全文 ${ck.length} 字（約 1.5～2 分鐘，建議 360～560）`, true)}
        ${chk(ck.aiReview, "AI 合規初檢", ck.aiReview ? "未發現誤導或過度承諾" : "有提醒，請理專判斷", true)}</ul>
        <div class="approve">${S.approved ? `<p class="ok-line">✓ 已由王理專核准<br><small>${S.approvedAt}・版本 v${S.script.version}</small></p><button class="btn sm" data-unlock>解鎖修改（留下紀錄）</button>` :
        `<label class="sign"><input type="checkbox" id="sign" ${allOk && !ck.blocking ? "" : "disabled"}> 我已審閱內容，內容符合客戶狀況</label>
        <button class="btn pri block" id="approve" disabled>核准講稿</button><p class="small muted">${ck.blocking ? "先處理標紅的段落" : allOk ? "勾選聲明後即可核准" : `尚有 ${S.script.segments.filter(s => s.status !== "ok").length} 段未確認`}</p>`}</div>
        <div class="guard"><b>護欄</b><span>數字只由計算引擎產生</span><span>理專必審才送出</span><span>只在網銀內送達</span><span>系統無下單、轉帳權限</span></div>
      </aside></section>
      ${S.approved ? produceHTML(c) : ""}`;
  }

  function produceHTML(c) {
    const v = S.video || (S.video = { style: c.age >= 60 ? "anime" : "pro", purpose: "reactivate", voice: "tts", products: [], fit: false, sup: false, made: false, files: [] });
    const allow = D.products.filter(p => p.rr <= D.riskRank[c.risk]);
    const deny = D.products.length - allow.length;
    const canMake = v.purpose === "reactivate" || (v.products.length && v.fit && v.sup);
    return `<section class="card produce" id="produce"><div class="mid-head"><h2>產出影片</h2><span class="muted small">預設值依客戶接觸偏好與事件自動帶入</span></div>
      <div class="produce-grid">
        <div><h4>樣式</h4><div class="seg-pick">
          <button class="${v.style === "pro" ? "on" : ""}" data-style="pro"><b>專業版</b><span>數據圖卡＋旁白</span></button>
          <button class="${v.style === "anime" ? "on" : ""}" data-style="anime"><b>動畫短劇版</b><span>小華 × 理專 對話短劇</span></button></div>
          <h4>聲音</h4><div class="seg-pick v">
          <button class="${v.voice === "tts" ? "on" : ""}" data-voice="tts"><b>AI 配音</b><span>小華活潑音色・理專沉穩音色</span></button>
          <button class="${v.voice === "rec" ? "on" : ""}" data-voice="rec"><b>理專本人錄音</b><span>上傳 mp3（依段落 1–6）</span></button>
          <button class="${v.voice === "mute" ? "on" : ""}" data-voice="mute"><b>字幕靜音</b><span>適合通勤時觀看</span></button></div>
          ${v.voice === "rec" ? `<label class="upload">選擇錄音檔<input type="file" id="mp3" accept="audio/*" multiple></label><small class="muted">${v.files.length ? `已載入 ${v.files.length} 段錄音` : "錄音只存在你的瀏覽器"}</small>` : ""}</div>
        <div><h4>目的</h4><div class="seg-pick">
          <button class="${v.purpose === "reactivate" ? "on" : ""}" data-purpose="reactivate"><b>活化說明</b><span>只說明現況，不提商品</span></button>
          <button class="${v.purpose === "product" ? "on" : ""}" data-purpose="product"><b>商品建議</b><span>加入符合風險屬性的商品</span></button></div>
          ${v.purpose === "product" ? `<div class="products"><p class="small muted">客戶風險屬性：<b>${c.risk}</b>（可選 RR${D.riskRank[c.risk]} 以下）；已自動排除 ${deny} 項不適合的商品</p>
            ${allow.map(p => `<label class="prod"><input type="checkbox" data-prod="${p.id}" ${v.products.includes(p.id) ? "checked" : ""}><span><b>${p.name}</b><small>${p.type}・RR${p.rr}・${p.note}</small></span></label>`).join("")}
            <label class="sign"><input type="checkbox" id="fit" ${v.fit ? "checked" : ""}> 本商品適合此客戶</label>
            <button class="btn sm ${v.sup ? "" : "pri"}" id="sup" ${v.products.length && v.fit && !v.sup ? "" : "disabled"}>${v.sup ? "✓ 主管已覆核（陳經理）" : "送主管覆核"}</button></div>` : c.contact === "不打擾" ? '<p class="small muted">客戶偏好「不打擾」，預設為活化說明。</p>' : ""}</div>
        <div class="make"><button class="btn pri block big" id="make" ${canMake ? "" : "disabled"}>🎬 產出影片</button><p class="small muted">輸出：網頁動態影片、字幕 srt、縮圖；畫面固定標示「AI 輔助生成・經理專審核」</p><div id="render"></div></div>
      </div>
      <div id="player-wrap" class="${v.made ? "" : "hide"}"><div id="player"></div>
        <div class="send-row"><button class="btn" id="srt">⬇ 下載字幕 srt</button><button class="btn pri" id="send" ${S.sent[c.id] ? "disabled" : ""}>${S.sent[c.id] ? "✓ 已送到網銀訊息匣" : "送到客戶網銀訊息匣"}</button><span class="small muted">不寄送外部連結，避免被詐騙集團仿冒</span></div></div>
    </section>`;
  }

  function scriptForVideo(c) {
    const v = S.video; const prods = D.products.filter(p => v.products.includes(p.id));
    const s = JSON.parse(JSON.stringify(S.script));
    if (v.purpose === "product" && prods.length) s.segments[4].text = A.generateScript(c, S.analysis, { v: 2, purpose: "product", products: prods }).segments[4].text;
    return s;
  }

  function makeVideo() {
    const c = client(S.clientId), v = S.video;
    const steps = ["合成配音", "渲染動畫與圖表", "產生字幕 srt", "產生縮圖"]; let k = 0;
    const r = $("#render");
    const tick = () => {
      r.innerHTML = `<div class="render">${steps.map((s, i) => `<span class="${i < k ? "done" : i === k ? "now" : ""}">${i < k ? "✓" : "…"} ${s}</span>`).join("")}<div class="rbar"><i style="width:${k / steps.length * 100}%"></i></div></div>`;
      if (k++ < steps.length) return setTimeout(tick, 420);
      v.made = true; v.final = scriptForVideo(c);
      audit("產出影片", `vd_${c.id}`, null, { style: v.style, purpose: v.purpose, products: v.products });
      $("#player-wrap").classList.remove("hide");
      if (player) player.stop();
      player = new V.Player($("#player"), { script: v.final, analysis: S.analysis, client: c, style: v.style, voice: v.voice, voiceFiles: v.files, advisorName: "王理專" });
      $("#player-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    tick();
  }

  function srt(script) {
    let t = 0; const f = s => { const h = String(Math.floor(s / 3600)).padStart(2, "0"), m = String(Math.floor(s / 60) % 60).padStart(2, "0"), x = (s % 60).toFixed(3).padStart(6, "0").replace(".", ","); return `${h}:${m}:${x}`; };
    return script.segments.map((s, i) => { const d = Math.max(3.5, s.text.length / 4); const out = `${i + 1}\n${f(t)} --> ${f(t + d)}\n${s.text}\n`; t += d; return out; }).join("\n");
  }

  /* ---------- 分頁三：計算與紀錄 ---------- */
  function records() {
    const id = S.clientId || "c_wang"; const c = client(id); const o = E.overview(c);
    const tabs = [["calc", "計算明細"], ["src", "資料來源"], ["cases", "歷史案件"], ["contacts", "接觸紀錄"], ["trail", "稽核軌跡"]];
    let body = "";
    if (S.rec === "calc") {
      body = o.level === 5 ? '<p class="muted">授權過期，未進行計算。</p>' : c.events.map(ev => { const a = E.analyze(c, ev); return `<h3>${ev}・${D.eventMeta[ev].name} <small class="muted">rules ${a.rulesVersion}</small></h3>
        <table class="calc"><thead><tr><th>算式代號</th><th>項目</th><th>白話公式</th><th>輸入值</th><th class="n">結果</th></tr></thead><tbody>${a.numbers.map(n => `<tr id="calc-${n.key.replace(".", "-")}" class="${S.hl === n.key ? "hl" : ""}"><td><code>${n.key}</code></td><td>${esc(n.label)}${n.kind === "param" ? ' <span class="chip gray">參數</span>' : ""}</td><td>${esc(n.formula)}</td><td class="small">${Object.entries(n.inputs).map(([k, v]) => `${esc(k)}：${esc(v)}`).join("<br>") || "—"}</td><td class="n"><b>${fmtN(n)}</b></td></tr>`).join("")}</tbody></table>
        ${a.table && ev === "E3" ? `<details><summary>逐年模擬表（${a.table.length} 年）</summary><table class="calc"><tr><th>年齡</th><th class="n">年初資金</th><th class="n">當年支出</th><th class="n">報酬</th><th class="n">年底資金</th></tr>${a.table.map(r => `<tr><td>${r.age}</td><td class="n">${r.start}</td><td class="n">${r.spend}</td><td class="n">${r.ret}</td><td class="n">${r.end}</td></tr>`).join("")}</table></details>` : ""}
        ${a.table && ev === "E4" ? `<table class="calc"><tr><th>方案</th><th class="n">贈與</th><th class="n">稅額</th></tr><tr><td>一次贈與</td><td class="n">${c.giftPlan} 萬</td><td class="n">${a.viz.items[0].value} 萬</td></tr>${a.table.map(r => `<tr><td>${r.year} 年</td><td class="n">${r.gift} 萬</td><td class="n">0</td></tr>`).join("")}</table><p class="small muted">以上為示意試算，實際稅額以國稅局核定為準，建議洽詢會計師。</p>` : ""}`; }).join("") || '<p class="muted">目前沒有事件。</p>';
    } else if (S.rec === "src") {
      const src = [["華南銀行存款", "2026/12/03 23:00", c.consent.status, c.consent.until], ["華南永昌證券", "2026/12/03 23:00", c.consent.status, c.consent.until], ["信託帳戶", "2026/12/03 23:00", c.consent.status, c.consent.until], ["授權他行（Open Finance）", "2026/12/03 21:00", c.consent.status === "有效" ? "即將到期" : "已過期", c.consent.until]];
      body = `<table class="calc"><tr><th>來源</th><th>資料時間</th><th>授權狀態</th><th>到期日</th></tr>${src.map(r => `<tr class="${r[2] === "已過期" ? "dim" : ""}"><td>${r[0]}</td><td>${r[1]}</td><td><span class="chip ${r[2] === "有效" ? "green" : r[2] === "已過期" ? "gray" : "orange"}">${r[2]}</span></td><td>${r[3]}</td></tr>`).join("")}</table>`;
    } else if (S.rec === "cases") {
      const cs = S.cases[id] || [];
      body = cs.length ? `<table class="calc"><tr><th>時間</th><th>事件</th><th>講稿版本</th><th>樣式／目的</th><th>狀態</th><th>客戶回應</th></tr>${cs.map(k => `<tr><td>${k.t}</td><td>${k.ev}</td><td>v${k.v}</td><td>${k.style === "anime" ? "動畫短劇" : "專業"}／${k.purpose === "product" ? "商品建議" : "活化說明"}</td><td>${k.status}</td><td>${k.resp || "—"}</td></tr>`).join("")}</table>` : '<p class="muted">尚無案件。完成一次送出後會出現在這裡。</p>';
    } else if (S.rec === "contacts") {
      const cs = S.contacts[id] || [];
      body = `<table class="calc"><tr><th>日期</th><th>管道</th><th>摘要</th><th>關心的事</th></tr>${cs.slice().reverse().map(k => `<tr><td>${k.date}</td><td>${k.type}</td><td>${esc(k.summary)}</td><td>${(k.tags || []).map(t => `<span class="chip blue">${t}</span>`).join("")}</td></tr>`).join("") || '<tr><td colspan="4" class="muted">尚無紀錄</td></tr>'}</table>
        <form class="contact-form" id="cform"><select name="type"><option>電話</option><option>面談</option><option>網銀訊息</option></select><input name="summary" placeholder="3 行以內摘要（可由 AI 依口述預填，理專確認後才存）" required><button class="btn pri sm">新增接觸紀錄</button></form>`;
    } else body = trailTable(S.audit.filter(r => r.target.includes(id.replace("c_", "")) || r.target.includes(id)));
    return `<section class="card rec-head"><div><p class="eyebrow">客戶完整檔案</p><h1>${esc(c.name)} <small>${c.risk}</small></h1></div>
      <select id="rec-client">${D.clients.map(x => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${x.name}</option>`).join("")}</select></section>
      <div class="subtabs">${tabs.map(([k, n]) => `<button class="${S.rec === k ? "on" : ""}" data-rec="${k}">${n}</button>`).join("")}</div>
      <section class="card">${body}</section>`;
  }
  function trailTable(rows) {
    return `<table class="calc trail"><tr><th>時間</th><th>人員</th><th>動作</th><th>對象</th><th>修改前雜湊</th><th>修改後雜湊</th></tr>${rows.slice().reverse().map(r => `<tr><td>${r.t}</td><td>${esc(r.who)}</td><td><span class="chip ${/核准|送出/.test(r.action) ? "green" : /解鎖|退回/.test(r.action) ? "orange" : "blue"}">${r.action}</span></td><td><code>${esc(r.target)}</code></td><td><code>${r.h1}</code></td><td><code>${r.h2}</code></td></tr>`).join("") || '<tr><td colspan="6" class="muted">尚無紀錄</td></tr>'}</table><p class="small muted">只能新增、不能修改或刪除。</p>`;
  }

  /* ---------- 分頁四：客戶網銀預覽 ---------- */
  function bank() {
    const ids = Object.keys(S.sent);
    if (!ids.length) return `<section class="empty card">${V.mascot("pose-think")}<div><h2>還沒有送出的影片</h2><p class="muted">在「講稿與影片」核准並送出後，這裡會顯示客戶在網銀看到的畫面。</p></div></section>`;
    const id = S.bankClient && S.sent[S.bankClient] ? S.bankClient : ids[ids.length - 1]; const c = client(id); const sv = S.sent[id];
    return `<section class="bank-wrap"><div class="bank-side"><p class="eyebrow">客戶視角</p><h1>${esc(c.name)} 打開網銀</h1><p class="muted">影片只放在登入後的網銀訊息匣；不透過簡訊、LINE 或 Email 傳送連結。客戶有空再看，不被電話打擾。</p>
      ${ids.length > 1 ? `<select id="bank-client">${ids.map(x => `<option value="${x}" ${x === id ? "selected" : ""}>${client(x).name}</option>`).join("")}</select>` : ""}
      <ul class="bank-points"><li>🔒 登入後才看得到</li><li>🏷️ 標示 AI 輔助生成・經理專審核</li><li>📊 數字皆可對回計算明細</li><li>🙋 一鍵回覆，理專端即時收到</li></ul></div>
      <div class="phone"><div class="phone-in"><div class="phone-top"><b>網路銀行</b><small>模擬畫面</small></div>
        <div class="inbox-item"><span class="dot"></span><div><b>王理專為您準備了一支 2 分鐘說明影片</b><small>${sv.t}・AI 輔助生成、經理專審核</small></div></div>
        <div id="bank-player" class="bank-player"></div>
        <div class="bank-warn">本行不會以簡訊、LINE 或電子郵件傳送影片連結，收到類似連結請勿點擊。</div>
        <div class="resp">${sv.resp ? `<p class="ok-line">✓ 已回覆：${sv.resp}</p>` : `<button class="btn" data-resp="我看懂了">我看懂了</button><button class="btn" data-resp="我有問題">我有問題</button><button class="btn pri" data-resp="預約理專">預約理專</button>`}</div>
      </div></div></section>`;
  }

  /* ---------- 分頁五：法遵稽核 ---------- */
  function auditPage() {
    const sent = Object.keys(S.sent).length;
    return `<section class="hero small"><div><p class="eyebrow">主管／法遵唯讀</p><h1>每一次生成、修改、核准與送出，都留下紀錄。</h1><p class="muted">對應金管會「金融業運用代理 AI」諮詢文件的風險分級思維：AI 只做分析與草稿，直接對客戶的動作必須經人核准。</p></div></section>
      <section class="tiles three"><div class="tile lv-blue"><b>${S.audit.length}</b><span>稽核紀錄</span></div><div class="tile lv-green"><b>${S.audit.filter(a => a.action === "核准講稿").length}</b><span>理專核准</span></div><div class="tile lv-orange"><b>${sent}</b><span>已送出影片</span></div></section>
      <section class="card"><h3>風險分級對照</h3><table class="calc"><tr><th>動作</th><th>風險</th><th>理專雷達的設計</th></tr>
        <tr><td>計算指標、標出客戶</td><td><span class="chip green">低</span></td><td>計算引擎自動執行，只有唯讀權限</td></tr>
        <tr><td>生成講稿與影片草稿</td><td><span class="chip blue">低～中</span></td><td>數字只引用引擎；禁用字與數字比對未通過不能核准</td></tr>
        <tr><td>送達客戶</td><td><span class="chip orange">中高（若無人覆核）</span></td><td>理專逐段確認並核准；商品建議另需主管覆核</td></tr>
        <tr><td>下單、轉帳</td><td><span class="chip red">高</span></td><td>系統沒有這個權限</td></tr></table></section>
      <section class="card"><h3>稽核軌跡</h3>${trailTable(S.audit)}</section>`;
  }

  /* ---------- 渲染與事件 ---------- */
  function render() {
    nav();
    $("#today").textContent = `資料日 ${D.today}`;
    $("#mode-pill").textContent = A.MODE === "mock" ? "AI：模擬模式" : "AI：Bedrock";
    const m = $("#main");
    m.innerHTML = { overview, studio, records, bank, audit: auditPage }[S.page]();
    if (S.page === "studio" && S.video && S.video.made && S.approved) {
      const c = client(S.clientId);
      player = new V.Player($("#player"), { script: S.video.final, analysis: S.analysis, client: c, style: S.video.style, voice: S.video.voice, voiceFiles: S.video.files, advisorName: "王理專" });
    }
    if (S.page === "bank" && Object.keys(S.sent).length) {
      const ids = Object.keys(S.sent); const id = S.bankClient && S.sent[S.bankClient] ? S.bankClient : ids[ids.length - 1]; const sv = S.sent[id];
      player = new V.Player($("#bank-player"), { script: sv.script, analysis: sv.analysis, client: client(id), style: sv.style, voice: sv.voice, voiceFiles: sv.files, advisorName: "王理專",
        onEnd: () => { if (!sv.watched) { sv.watched = true; setProgress(id, 3); audit("客戶觀看", `vd_${id}`, null, { full: true }, `客戶 ${client(id).name}`); } } });
    }
    if (S.page === "records" && S.hl) { const el = $(`#calc-${S.hl.replace(".", "-")}`); if (el) el.scrollIntoView({ block: "center" }); setTimeout(() => { S.hl = null; }, 50); }
  }

  function recheck() { S.checks = C.run(S.script, S.analysis); }

  document.addEventListener("click", e => {
    const t = e.target.closest("button, [data-row], mark.num-mark"); if (!t) return;
    const d = t.dataset;
    if (d.nav) return go(d.nav);
    if (d.filter !== undefined) { S.filter = +d.filter === S.filter || +d.filter === 0 ? null : +d.filter; return render(); }
    if (d.handle) { e.stopPropagation(); return startCase(d.handle); }
    if (d.reauth) { e.stopPropagation(); audit("發送重新授權通知", d.reauth); return toast("已在網銀發送重新授權通知（模擬）"); }
    if (d.close !== undefined) return closeDrawer();
    if (d.row) return drawer(d.row);
    if (d.ev) { S.ev = d.ev; S.script = null; S.approved = false; S.video = null; return runGeneration(); }
    if (d.calc || (t.matches("mark.num-mark") && d.key)) { S.rec = "calc"; S.hl = d.calc || d.key; return go("records"); }
    if (d.rec) { S.rec = d.rec; return render(); }
    if (d.ok) { const s = S.script.segments[d.ok - 1]; s.status = s.status === "ok" ? "draft" : "ok"; audit(s.status === "ok" ? "確認段落" : "取消確認", `${S.script.id}#${d.ok}`); return render(); }
    if (d.editbtn) { S.script.segments[d.editbtn - 1].editing = true; return render(); }
    if (d.save) { const s = S.script.segments[d.save - 1]; const before = s.text; s.text = $(`[data-edit="${d.save}"]`).value; s.editing = false; s.status = "draft"; recheck(); audit("編輯段落", `${S.script.id}#${d.save}`, before, s.text); return render(); }
    if (d.regen) {
      const n = +d.regen, s = S.script.segments[n - 1], hint = ($(`[data-hint="${n}"]`) || {}).value;
      const segEl = t.closest(".seg"); segEl.classList.add("regen");
      return setTimeout(() => { const before = s.text; s.text = A.rewriteSegment(client(S.clientId), S.analysis, s, hint); s.status = "draft"; S.script.version = Math.max(S.script.version, 2); recheck(); audit("單段重新生成", `${S.script.id}#${n}`, before, s.text); render(); toast(S.checks.blocking ? "仍有段落未通過" : "✓ 重新生成後通過自動檢查"); }, 900);
    }
    if (t.id === "approve") { S.approved = true; S.approvedAt = new Date().toLocaleString("zh-TW", { hour12: false }); audit("核准講稿", S.script.id, null, S.script); toast("✓ 講稿已核准並鎖定版本"); render(); setTimeout(() => $("#produce") && $("#produce").scrollIntoView({ behavior: "smooth" }), 80); return; }
    if (d.unlock !== undefined) { S.approved = false; S.video = null; S.script.segments.forEach(s => (s.status = "draft")); audit("解鎖修改", S.script.id); return render(); }
    if (d.style) { S.video.style = d.style; S.video.made = false; return render(); }
    if (d.voice) { S.video.voice = d.voice; S.video.made = false; return render(); }
    if (d.purpose) { S.video.purpose = d.purpose; S.video.made = false; return render(); }
    if (t.id === "sup") { S.video.sup = true; audit("主管覆核商品建議", S.script.id, null, S.video.products, "陳經理（supervisor_01）"); return render(); }
    if (t.id === "make") return makeVideo();
    if (t.id === "srt") { const b = new Blob([srt(S.video.final)], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${S.script.id}.srt`; a.click(); return; }
    if (t.id === "send") {
      const c = client(S.clientId), v = S.video;
      S.sent[c.id] = { t: new Date().toLocaleString("zh-TW", { hour12: false }), script: v.final, analysis: S.analysis, style: v.style, voice: v.voice, files: v.files };
      S.bankClient = c.id; setProgress(c.id, 2);
      (S.cases[c.id] = S.cases[c.id] || []).push({ t: now(), ev: S.ev, v: S.script.version, style: v.style, purpose: v.purpose, status: "已送出" });
      (S.contacts[c.id] = S.contacts[c.id] || []).push({ date: D.today, type: "影片", summary: `送出${v.style === "anime" ? "動畫短劇" : "專業"}版說明影片（${D.eventMeta[S.ev].name}）`, tags: [D.eventMeta[S.ev].name] });
      audit("送出影片至網銀", `vd_${c.id}`, null, { to: "網銀訊息匣" });
      toast(`✓ 已送到 ${c.name} 的網銀訊息匣`); return render();
    }
    if (d.resp) {
      const ids = Object.keys(S.sent); const id = S.bankClient && S.sent[S.bankClient] ? S.bankClient : ids[ids.length - 1]; const sv = S.sent[id];
      sv.resp = d.resp; setProgress(id, d.resp === "我看懂了" ? 3 : 4);
      const cs = S.cases[id]; if (cs && cs.length) cs[cs.length - 1].resp = d.resp;
      (S.contacts[id] = S.contacts[id] || []).push({ date: D.today, type: "網銀訊息", summary: `客戶看完影片後按「${d.resp}」${d.resp !== "我看懂了" ? "，系統已建立待辦：3 天內回覆" : ""}`, tags: ["影片回覆"] });
      audit("客戶回覆", `vd_${id}`, null, { resp: d.resp }, `客戶 ${client(id).name}`);
      toast(`🔔 王理專已收到通知：${client(id).name}「${d.resp}」`); return render();
    }
  });

  document.addEventListener("input", e => {
    if (e.target.id === "q") { S.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $("#q"); q.focus(); q.setSelectionRange(pos, pos); }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "sign") $("#approve").disabled = !t.checked;
    if (t.dataset.prod) { const v = S.video; v.products = t.checked ? [...v.products, t.dataset.prod].slice(-2) : v.products.filter(x => x !== t.dataset.prod); v.sup = false; render(); }
    if (t.id === "fit") { S.video.fit = t.checked; render(); }
    if (t.id === "mp3") { S.video.files = [...t.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).map(f => URL.createObjectURL(f)); S.video.made = false; render(); }
    if (t.id === "rec-client") { S.clientId = t.value; render(); }
    if (t.id === "bank-client") { S.bankClient = t.value; render(); }
  });
  document.addEventListener("submit", e => {
    if (e.target.id === "cform") { e.preventDefault(); const f = new FormData(e.target); const id = S.clientId || "c_wang"; (S.contacts[id] = S.contacts[id] || []).push({ date: D.today, type: f.get("type"), summary: f.get("summary"), tags: [] }); audit("新增接觸紀錄", id); render(); }
  });
  $("#reset").onclick = () => { if (player) player.stop(); S = S0(); render(); toast("已重設展示資料"); };
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

  window.RadarApp = { go, startCase, state: () => S };
  render();
})();
