/* 客戶邱比特｜AI 層
 * 撰稿（Sonnet）、單段／整份依指示改寫、客製化決策、合規初檢（Haiku）。
 * MODE = "mock"：前端以規則重現模型輸出格式；MODE = "live"：改由後端 /api/scripts 呼叫 Bedrock Converse API。
 * 數字一律取自計算引擎輸出，AI 不做任何計算。
 */
(function () {
  const E = window.Engine, D = window.RADAR_DATA;
  const MODE = "mock";
  const MODEL_LABEL = "模擬 Sonnet";
  const pct = v => `${E.round(Math.abs(v) * 100)}%`;
  const sgn = v => `${v < 0 ? "-" : ""}${pct(v)}`;
  const wan = v => `${E.round(Math.abs(v)).toLocaleString()} 萬`;
  const pick = (a, k) => a.numbers.find(n => n.key === k).value;
  const honor = c => (c.profile && c.profile.call) || c.name;

  /* ---------- 客製化決策 ---------- */
  function personalize(c, a) {
    const p = c.profile || {};
    const online = c.contact === "線上";
    const senior = c.age >= 60;
    const brief = /精簡/.test(p.tone);
    const top = (p.spend || []).slice(0, 3).map(s => `${s[0]} ${s[1]}%`).join("、");
    const d = [
      { k: "style", label: "影片樣式", value: senior || /輕鬆/.test(p.tone) ? "動畫短劇版" : "專業版", why: senior ? `${c.age} 歲，動畫角色對話較容易理解` : /輕鬆/.test(p.tone) ? "常看短影音，偏好輕鬆節奏" : "偏好數據圖卡，重點清楚" },
      { k: "tone", label: "語氣", value: p.tone || "親切", why: p.life ? `近況：${p.life}` : "依過往互動紀錄" },
      { k: "length", label: "長度", value: brief ? "60 秒精簡版" : "約 2 分鐘", why: p.watch || "" },
      { k: "analogy", label: "生活化比喻", value: p.analogy ? "使用" : "不使用", why: top ? `刷卡消費前三名：${top}` : "消費資料不足" },
      { k: "risk", label: "風險屬性", value: c.risk, why: c.risk === "保守型" || c.risk === "穩健型" ? "避免提及高波動商品，強調保留與穩定" : "可說明波動，但需搭配壓力測試" },
      { k: "channel", label: "送達方式", value: online ? "線上：網銀＋LINE 通知" : "實體：面談前寄送，當會前資料", why: online ? "偏好線上接觸，不打電話打擾" : "偏好實體接觸，影片輔助面談" },
      { k: "time", label: "建議送達時間", value: p.sendAt || "—", why: p.watch || "" }
    ];
    return { decisions: d, opts: { analogy: !!p.analogy, brief, warm: /溫|慢/.test(p.tone), lively: /輕鬆/.test(p.tone), style: d[0].value === "動畫短劇版" ? "anime" : "pro" } };
  }

  /* ---------- 講稿模板（依事件＋客戶輪廓） ---------- */
  function holdingsDesc(c) {
    const etf = c.holdings.filter(h => /ETF/.test(h.name)).length, stk = c.holdings.filter(h => /^STK/.test(h.code)).length;
    return `${etf} 檔 ETF${stk ? ` 和 ${stk} 檔個股` : ""}`;
  }
  const T = {
    E1: (c, a, o) => [
      `${honor(c)}您好，我是華南王理專。這幾天市場波動比較大，我幫您做了一次持股健檢，用兩分鐘跟您說明，有空再看就好。`,
      `您目前在華南的總資產大約 ${wan(pick(a, "E1.total"))}元。過去 5 個交易日，整體市值變化是 ${sgn(pick(a, "E1.r5"))}，帳面上大約少了 ${wan(pick(a, "E1.loss5"))}元。`,
      `這次跌幅已經超過 ${pct(pick(a, "E1.th"))} 的提醒門檻。跌最多的部位 5 天下跌了 ${pct(pick(a, "E1.worst"))}，主要是科技類股修正，帶動相關部位一起下跌。`,
      `把時間拉長，近 30 天整體變化是 ${sgn(pick(a, "E1.r30"))}。這些都是帳面變化，還沒賣出前並沒有真正實現。${o.analogy ? c.profile.analogy : ""}重要的是，這樣的波動會不會影響您「${c.goal}」的時間表。`,
      o.v === 1 ? `建議您趁現在先賣出科技 ETF，等跌深再加碼買回，保證可以降低損失。` : `可以考慮的方向有三個：第一，先確認「${c.goal}」需要動用資金的時間；第二，檢視短期要用的錢是否放在波動較低的地方；第三，和我約個時間，一起看配置是否還符合您的目標。`,
      `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約，我會再跟您聯絡。`
    ],
    E2: (c, a, o) => [
      `${honor(c)}您好，我是您的華南理專王理專。最近我幫您做了一次持股健檢，想用兩分鐘跟您說明結果，不用回電，有空再看就好。`,
      `目前您在華南的總資產大約 ${wan(pick(a, "E2.total"))}元，近 30 天市值變化是 ${sgn(pick(a, "E2.r30"))}。您持有 ${holdingsDesc(c)}，乍看之下好像已經很分散了。`,
      `但把 ETF 裡面的成分股一檔一檔拆開來看，您的資產有 ${pct(pick(a, "E2.ai"))} 其實都跟 AI 產業有關，已經超過 ${pct(pick(a, "E2.th"))} 的提醒門檻${pick(a, "E2.tsmc") >= D.rules.E2.single ? `；單一個股台積電的實際曝險，也有 ${pct(pick(a, "E2.tsmc"))}` : "；單一個股的曝險則還在安全範圍內"}。`,
      `我們做了壓力測試：如果 AI 產業整體下跌 ${pct(pick(a, "E2.stress"))}，您的資產大約會減少 ${wan(pick(a, "E2.loss"))}元，相當於總資產的 ${pct(pick(a, "E2.lossPct"))}。這不是預測，而是讓您知道最壞的情況大概落在哪裡。${o.analogy ? c.profile.analogy : ""}也想想會不會影響「${c.goal}」。`,
      o.v === 1 ? `建議您先減碼主動式 AI ETF，改申購高股息 ETF，保證獲利會比較穩。` : `可以考慮的方向有三個：第一，維持現況，但先想好自己能接受的波動範圍；第二，之後新增的資金，放在和 AI 關聯較低的資產；第三，和我約個時間，一起檢視整體配置是否符合您的目標。`,
      `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約時間，我會再跟您聯絡。`
    ],
    E3: (c, a, o) => {
      const parts = ["緊急預備金", "長照金"].concat(c.edu ? ["孫子的教育金"] : []).join("、");
      return [
        `${honor(c)}您好，我是華南王理專。這支影片根據您上次的訪談，和您授權的資產資料整理，跟您說明退休後每個月可以安心花多少。`,
        `您目前的金融資產大約 ${wan(pick(a, "E3.total"))}元。先把${parts}，一共 ${wan(pick(a, "E3.reserve"))}元放在一邊，剩下 ${wan(pick(a, "E3.pool"))}元是可以安心花用的資金。`,
        `再加上每個月 ${wan(pick(a, "E3.income"))}元的固定收入，我們一年一年模擬到 ${c.endAge} 歲，您每個月可以安心花到大約 ${wan(pick(a, "E3.safe"))}元。您想過的生活每月 ${wan(pick(a, "E3.want"))}元，在安心範圍之內。`,
        `我們也做了壓力測試：如果股市大跌 ${pct(pick(a, "E3.dropPct"))}，資產大約會減少 ${wan(pick(a, "E3.drop"))}元，新的安心上限大約是每月 ${wan(pick(a, "E3.stressSafe"))}元，您想過的生活仍然可以維持。${o.analogy ? c.profile.analogy : ""}`,
        o.v === 1 ? `建議您把定存全部解約，申購配息基金，每個月穩賺配息當生活費。` : `可以考慮的方向有三個：第一，維持目前的生活節奏；第二，把近兩年的生活費留在現金，較長期的資金再分開規劃；第三，和我約時間，一起討論長照金要不要用信託保管。`,
        `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約，我會再跟您聯絡。`
      ];
    },
    E4: (c, a, o) => [
      `${honor(c)}您好，我是華南王理專。您上次提到想幫孫子準備教育金，我幫您試算了贈與稅，用兩分鐘跟您說明。`,
      `您希望給孫子的教育金是 ${wan(pick(a, "E4.plan"))}元。依照 115 年的規定，每個人每年有 ${wan(pick(a, "E4.ex"))}元的贈與免稅額，今年的額度目前還沒有使用。`,
      `如果一次把 ${wan(pick(a, "E4.plan"))}元全部贈與，超過免稅額的部分要按 ${pct(pick(a, "E4.rate"))} 課稅，應納稅額大約是 ${wan(pick(a, "E4.lump"))}元。`,
      `如果改成分 ${pick(a, "E4.years")} 年贈與，前兩年每年各 ${wan(pick(a, "E4.ex"))}元、最後一年 ${wan(pick(a, "E4.last"))}元，每一年都在免稅額內，稅額是零，等於可以省下大約 ${wan(pick(a, "E4.save"))}元。${o.analogy ? c.profile.analogy : ""}以上為示意試算，實際稅額以國稅局核定為準。`,
      o.v === 1 ? `建議您今年底前一次全部贈與，保證最省稅。` : `可以考慮的方向有兩個：第一，今年就開始使用 ${wan(pick(a, "E4.ex"))}元的免稅額度；第二，如果希望這筆錢確定只用在教育，可以請信託部試算教育金信託，再和會計師確認。`,
      `下次面談時我們可以再詳細討論，看完後也可以按「我有問題」，我會先幫您準備資料。`
    ],
    E5: (c, a, o) => [
      `${honor(c)}您好，我是華南王理專。我們已經 ${pick(a, "E5.days")} 天沒有聯絡了，知道您很忙，所以用一支短影片，跟您報告這段時間的資產變化。`,
      `您目前在華南的總資產大約 ${wan(pick(a, "E5.total"))}元，和上次聯絡時相比，增加了大約 ${wan(pick(a, "E5.change"))}元，主要來自存款累積。`,
      `我也發現兩件可能被忽略的事：第一，扣掉 12 個月的生活費後，您還有大約 ${wan(pick(a, "E5.idle"))}元放在活存裡；第二，有一筆 ${wan(pick(a, "E5.cd"))}元的定存，再過 ${pick(a, "E5.cdDays")} 天就要到期。`,
      `活存的好處是隨時可以用，但長期放著，利息相對有限。${o.analogy ? c.profile.analogy : ""}定存到期後如果沒有安排，資金會自動續存或轉入活存，可以先想一想這筆錢接下來的用途。`,
      o.v === 1 ? `建議您立刻把活存全部申購基金，報酬一定會比較高。` : `可以考慮的方向有兩個：第一，先確認未來一兩年公司或家裡是否有大筆資金需求；第二，定存到期前，和我花十分鐘，一起看看閒置資金的安排方式。`,
      `看完後按「我看懂了」或「我有問題」就可以；您偏好線上聯繫，我不會主動打電話打擾您。`
    ]
  };

  const ROLES = ["開場", "現況", "發現", "試算", "選項", "下一步"];
  const MOODS = ["wave", "point", "think", "chart", "idea", "joy"];

  /* ---------- 改寫規則（依理專指示） ---------- */
  const sentences = t => t.match(/[^。！？]+[。！？]?/g) || [t];
  const HINTS = [
    { id: "lively", label: "更熱情開朗", test: /熱情|開朗|活潑|有活力|嗨/ },
    { id: "brief", label: "精簡成 60 秒", test: /精簡|短一點|60|縮短|簡短/ },
    { id: "analogy", label: "用他的消費習慣舉例", test: /比喻|舉例|生活|消費|習慣/ },
    { id: "warm", label: "語氣更溫和", test: /溫和|溫柔|柔和|委婉|和緩/ },
    { id: "care", label: "開頭加一句關心", test: /關心|問候|近況|寒暄/ }
  ];
  function matchHint(text) { const h = HINTS.find(x => x.test.test(text || "")); return h ? h.id : text ? "rephrase" : null; }

  function applyHint(id, seg, c) {
    let t = seg.text; const p = c.profile || {};
    switch (id) {
      case "lively":
        t = t.replace(/您好，/, "您好呀！").replace(/^(.{0,8})您好/, "$1您好").replace(/想用兩分鐘/, "想花兩分鐘").replace(/可以考慮的方向有/, "好消息是，可以考慮的方向有");
        if (seg.n === 6 && !t.includes("期待聽到")) t = t.replace(/[。！]?$/, "") + "，期待聽到您的想法！";
        else t = sentences(t).map((s, i, arr) => i === arr.length - 1 ? s.replace(/。$/, "！") : s).join("");
        if (seg.n === 1 && !/^嗨/.test(t)) t = "嗨～" + t;
        return t.replace(/！！/g, "！");
      case "brief": {
        const ss = sentences(t); const keep = ss.filter((s, i) => i === 0 || /\d/.test(s)).slice(0, seg.n === 5 ? 1 : 2);
        return keep.join("");
      }
      case "analogy":
        if (!p.analogy || t.includes(p.analogy)) return t;
        return seg.n === 4 || seg.n === 3 ? t.replace(/。([^。]*)$/, `。${p.analogy}$1`) : t + p.analogy;
      case "warm":
        return t.replace(/可以考慮的方向/g, "如果您願意，可以參考的方向").replace(/已經超過/g, "稍微超過了").replace(/會減少/g, "可能會減少").replace(/^(.*?)您好，/, "$1您好，打擾您一點時間，");
      case "care":
        return seg.n === 1 && p.care && !t.includes(p.care) ? t.replace(/(您好[呀]?[，！])/, `$1${p.care}`) : t;
      default:
        return t.replace("想用兩分鐘", "花您兩分鐘").replace("乍看之下", "第一眼看起來").replace("大概落在哪裡", "大致在什麼範圍");
    }
  }

  function productSegment(c, products) {
    const names = products.map(p => `${p.name}（風險等級 RR${p.rr}）`).join("、");
    return `如果您想進一步調整，以下商品的風險等級符合您的${c.risk}屬性，可以和我討論：${names}。投資一定有風險，基金投資有賺有賠，申購前請詳閱公開說明書。`;
  }

  /* 撰稿：第 1 版會帶一段需理專留意的用語，示範自動提醒 */
  function generateScript(c, a, o = {}) {
    const v = o.v || 1;
    const per = personalize(c, a).opts;
    const opt = Object.assign({}, per, o.opts || {}, { v });
    let segs = T[a.type](c, a, opt).map((text, i) => ({ n: i + 1, role: ROLES[i], text, mood: MOODS[i], status: "draft" }));
    if (opt.brief) segs = segs.map(s => (s.n === 5 && v === 1 ? s : Object.assign(s, { text: applyHint("brief", s, c) })));
    if (opt.lively) segs = segs.map(s => (s.n === 5 && v === 1 ? s : Object.assign(s, { text: applyHint("lively", s, c) })));
    if (opt.warm) segs = segs.map(s => (s.n === 5 && v === 1 ? s : Object.assign(s, { text: applyHint("warm", s, c) })));
    if (o.purpose === "product" && o.products && o.products.length) segs[4].text = productSegment(c, o.products);
    return { id: `sc_${c.id}_${Date.now().toString(36)}`, eventId: a.eventId, version: v, segments: segs, model: MODEL_LABEL };
  }

  function rewriteSegment(c, a, seg, hint) {
    const id = matchHint(hint);
    let base = seg.text;
    if (/(保證|穩賺|必賺|一定會|減碼|加碼|申購|贖回|買進)/.test(base) && seg.n === 5) base = T[a.type](c, a, Object.assign({}, personalize(c, a).opts, { v: 2 }))[4];
    if (!id) return { text: base === seg.text ? applyHint("rephrase", seg, c) : base, hint: "改寫為合規用語" };
    return { text: applyHint(id, Object.assign({}, seg, { text: base }), c), hint: (HINTS.find(h => h.id === id) || { label: hint }).label };
  }

  /* 模擬 Haiku 合規初檢 */
  function aiReview(text) {
    const flags = [];
    if (/(一定|保證|穩賺|必賺)/.test(text)) flags.push("可能出現過度承諾用語");
    if (/(立刻|趁現在|馬上)/.test(text)) flags.push("可能造成客戶急迫感");
    if (/(下跌|跌幅|壓力測試)/.test(text) && !/(不是預測|示意|帳面|壓力測試)/.test(text)) flags.push("可能提到下跌但未說明情境性質");
    return { pass: flags.length === 0, flags };
  }

  window.AI = { MODE, MODEL_LABEL, generateScript, rewriteSegment, aiReview, personalize, HINTS, ROLES, applyHint, matchHint };
})();
