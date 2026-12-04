/* 理專雷達｜AI 層
 * MODE = "mock"：以預寫模板模擬 Bedrock（Sonnet 撰稿、Haiku 合規初檢）的回應，數字一律取自計算引擎輸出。
 * MODE = "live"：預留介面，呼叫後端 /api/scripts（未實作；正式版由 Bedrock Converse API 產生）。
 */
(function () {
  const E = window.Engine;
  const MODE = "mock";
  const pct = v => `${E.round(Math.abs(v) * 100)}%`;
  const wan = v => `${E.round(Math.abs(v))} 萬`;

  function pick(a, k) { return a.numbers.find(n => n.key === k).value; }

  const T = {
    E1: (c, a, o) => [
      `${c.name.slice(1)}您好，我是華南王理專。這幾天市場波動比較大，我請系統幫您做了一次持股健檢，想用兩分鐘跟您說明。`,
      `您目前在華南的總資產大約 ${wan(pick(a, "E1.total"))}元。過去 5 個交易日，整體市值變化是負 ${pct(pick(a, "E1.r5"))}，金額大約少了 ${wan(pick(a, "E1.loss5"))}元。`,
      `這次跌幅已經超過我們設定的 ${pct(pick(a, "E1.th"))} 提醒門檻。其中跌最多的部位，5 天下跌了 ${pct(pick(a, "E1.worst"))}，主要是科技類股修正，帶動您的美國科技 ETF 和台股部位一起下跌。`,
      `把時間拉長來看，近 30 天整體變化是負 ${pct(pick(a, "E1.r30"))}。這些都是帳面上的變化，在您還沒賣出之前並沒有真正實現。重要的是，這樣的波動會不會影響您準備子女留學金的時間。`,
      o.v === 1 ? `建議您趁現在先賣出科技 ETF，等跌深再加碼買回，保證可以降低損失。` : `可以考慮的方向有三個：第一，先確認留學金需要動用的時間；第二，檢視短期要用的錢是否放在波動較低的地方；第三，和我約個時間，一起看配置是否還符合您的目標。`,
      `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約，我會再跟您聯絡。`
    ],
    E2: (c, a, o) => [
      `${c.name.slice(1)}您好，我是您的華南理專王理專。最近系統幫您做了一次持股健檢，想用兩分鐘跟您說明結果，不用回電，有空再看就好。`,
      `目前您在華南的總資產大約 ${wan(pick(a, "E2.total"))}元，近 30 天市值變化是負 ${pct(pick(a, "E2.r30"))}。您持有三檔 ETF 和一檔個股，乍看之下好像已經很分散了。`,
      `但把 ETF 裡面的成分股一檔一檔拆開來看，您的資產有 ${pct(pick(a, "E2.ai"))} 其實都跟 AI 產業有關，已經超過 ${pct(pick(a, "E2.th"))} 的提醒門檻；單一個股台積電的實際曝險，也有 ${pct(pick(a, "E2.tsmc"))}。`,
      `我們用計算引擎做了壓力測試：如果 AI 產業整體下跌 ${pct(pick(a, "E2.stress"))}，您的資產大約會減少 ${wan(pick(a, "E2.loss"))}元，相當於總資產的 ${pct(pick(a, "E2.lossPct"))}。這不是預測，而是讓您知道最壞的情況大概落在哪裡，也想想會不會影響買房的頭期款。`,
      o.v === 1 ? `建議您先減碼主動式 AI ETF，改申購高股息 ETF，這樣一定會比較穩。` : `可以考慮的方向有三個：第一，維持現況，但先想好自己能接受的波動範圍；第二，之後新增的資金，放在和 AI 關聯較低的資產；第三，和我約個時間，一起檢視整體配置是否符合買房目標。`,
      `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約時間，我會再跟您聯絡。`
    ],
    E3: (c, a, o) => [
      `${c.name.slice(1)}姐您好，我是華南王理專。這支影片根據您 12 月 1 日的訪談，和您授權的資產資料整理，跟您說明退休後每個月可以安心花多少。`,
      `您目前的金融資產大約 ${wan(pick(a, "E3.total"))}元。我們先把緊急預備金、長照金和孫子的教育金，一共 ${wan(pick(a, "E3.reserve"))}元放在一邊，剩下 ${wan(pick(a, "E3.pool"))}元是可以安心花用的資金。`,
      `再加上您每個月 ${wan(pick(a, "E3.income"))}元的固定收入，計算引擎一年一年模擬到 90 歲，您每個月可以安心花到大約 ${wan(pick(a, "E3.safe"))}元。您想過的生活每月 ${wan(pick(a, "E3.want"))}元，在安心範圍之內。`,
      `我們也做了壓力測試：如果股市大跌 ${pct(pick(a, "E3.dropPct"))}，資產大約會減少 ${wan(pick(a, "E3.drop"))}元，新的安心上限大約是每月 ${wan(pick(a, "E3.stressSafe"))}元，您想過的生活仍然可以維持。`,
      o.v === 1 ? `建議您把定存全部解約，申購配息基金，每個月穩賺配息當生活費。` : `可以考慮的方向有三個：第一，維持目前的生活節奏；第二，把近兩年的生活費留在現金，較長期的資金再分開規劃；第三，和我約時間，一起討論長照金與孫子教育金要不要用信託保管。`,
      `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約，我會再跟您聯絡。`
    ],
    E4: (c, a, o) => [
      `${c.name.slice(1)}姐您好，我是華南王理專。您上次提到想幫孫子準備教育金，我請系統幫您試算了贈與稅，用兩分鐘跟您說明。`,
      `您希望給孫子的教育金是 ${wan(pick(a, "E4.plan"))}元。依照 115 年的規定，每個人每年有 ${wan(pick(a, "E4.ex"))}元的贈與免稅額，今年的額度目前還沒有使用。`,
      `如果一次把 ${wan(pick(a, "E4.plan"))}元全部贈與，超過免稅額的部分要按 ${pct(pick(a, "E4.rate"))} 課稅，應納稅額大約是 ${wan(pick(a, "E4.lump"))}元。`,
      `如果改成分 ${pick(a, "E4.years")} 年贈與，前兩年每年各 ${wan(pick(a, "E4.ex"))}元、最後一年 ${wan(pick(a, "E4.last"))}元，每一年都在免稅額內，稅額是零，等於可以省下大約 ${wan(pick(a, "E4.save"))}元。要注意的是，分年贈與需要提早開始。以上為示意試算，實際稅額以國稅局核定為準。`,
      o.v === 1 ? `建議您今年底前一次全部贈與，保證最省稅。` : `可以考慮的方向有兩個：第一，今年就開始使用 ${wan(pick(a, "E4.ex"))}元的免稅額度；第二，如果希望這筆錢確定只用在教育，可以請信託部試算教育金信託，再和會計師確認。`,
      `看完後，可以按「我看懂了」或「我有問題」，也可以直接預約，我會再跟您聯絡。`
    ],
    E5: (c, a, o) => [
      `${c.name.slice(1)}大哥您好，我是華南王理專。我們已經 ${pick(a, "E5.days")} 天沒有聯絡了，知道您很忙，所以用一支兩分鐘的影片，跟您報告這段時間的資產變化。`,
      `您目前在華南的總資產大約 ${wan(pick(a, "E5.total"))}元，和上次聯絡時相比，增加了大約 ${wan(pick(a, "E5.change"))}元，主要來自存款累積。`,
      `系統也發現兩件可能被忽略的事：第一，扣掉 12 個月的生活費後，您還有大約 ${wan(pick(a, "E5.idle"))}元放在活存裡；第二，有一筆 ${wan(pick(a, "E5.cd"))}元的定存，再過 ${pick(a, "E5.cdDays")} 天就要到期。`,
      `活存的好處是隨時可以用，但長期放著，利息相對有限。定存到期後如果沒有安排，資金會自動轉入活存或續存原條件，可以先想一想這筆錢接下來的用途。`,
      o.v === 1 ? `建議您立刻把活存全部申購基金，報酬一定會比較高。` : `可以考慮的方向有兩個：第一，先確認未來一兩年公司或家裡是否有大筆資金需求；第二，定存到期前，和我花十分鐘，一起看看閒置資金的安排方式。`,
      `看完後，可以按「我看懂了」或「我有問題」；您偏好訊息聯繫，我不會主動打電話打擾您。`
    ]
  };

  const ROLES = ["開場", "現況", "發現", "試算", "選項", "下一步"];
  const MOODS = ["wave", "point", "think", "chart", "idea", "joy"];

  function productSegment(c, products) {
    const names = products.map(p => `${p.name}（風險等級 RR${p.rr}）`).join("、");
    return `如果您想進一步調整，以下商品的風險等級符合您的${c.risk}屬性，可以和我討論：${names}。投資一定有風險，基金投資有賺有賠，申購前請詳閱公開說明書。`;
  }

  /* 撰稿：回傳 6 段講稿；o.v 為版本（第 1 版刻意模擬一段不合規輸出，供示範自動檢查與重新生成） */
  function generateScript(c, a, o = {}) {
    const v = o.v || 1;
    const texts = T[a.type](c, a, { v });
    const segs = texts.map((text, i) => ({ n: i + 1, role: ROLES[i], text, mood: MOODS[i], status: "draft" }));
    if (o.purpose === "product" && o.products && o.products.length) segs[4].text = productSegment(c, o.products);
    return { id: `sc_${c.id}_${Date.now().toString(36)}`, eventId: a.eventId, version: v, segments: segs, model: MODE === "mock" ? "模擬 Sonnet（預寫模板）" : "Sonnet via Bedrock" };
  }

  function rewriteSegment(c, a, seg, hint) {
    const texts = T[a.type](c, a, { v: 2 });
    let t = texts[seg.n - 1];
    if (hint && /溫和|柔/.test(hint)) t = t.replace("可以考慮的方向", "如果您願意，可以參考的方向");
    return t;
  }

  /* 模擬 Haiku 合規初檢 */
  function aiReview(text) {
    const flags = [];
    if (/(一定|保證|穩賺|必賺)/.test(text)) flags.push("出現過度承諾用語");
    if (/(立刻|趁現在|馬上)/.test(text)) flags.push("可能造成急迫感");
    if (/(下跌|跌幅|壓力測試)/.test(text) && !/(不是預測|示意|帳面)/.test(text)) flags.push("提到下跌但未說明情境性質");
    return { pass: flags.length === 0, flags };
  }

  window.AI = { MODE, generateScript, rewriteSegment, aiReview, ROLES };
})();
