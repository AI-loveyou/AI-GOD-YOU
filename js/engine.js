/* 客戶邱比特｜計算引擎：所有數字由程式計算，AI 只能引用這裡的輸出 */
(function () {
  const D = window.RADAR_DATA;
  const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

  const TAX = {
    year: 115,
    giftExempt: 244, // 萬元，贈與稅年度免稅額
    giftBrackets: [ { upTo: 2811, rate: 0.10, diff: 0 }, { upTo: 5621, rate: 0.15, diff: 140.55 }, { upTo: Infinity, rate: 0.20, diff: 421.6 } ],
    source: "財政部 115 年贈與稅免稅額與稅率（詳見規格文件來源）"
  };
  const ASSUME = { realReturn: 0.025, endAge: 95, emergencyMonths: 6, ltcReserve: 300, factor: a => (a < 75 ? 1 : a < 85 ? 0.85 : 0.75) };

  function exposure(h) {
    if (h.code === "STK-TSMC") return { ai: 1, tsmc: 1 };
    if (h.code === "STK") return { ai: 0.5, tsmc: 0 };
    if (h.code === "FUT") return { ai: D.etf["TW-CAP"].ai, tsmc: D.etf["TW-CAP"].tsmc };
    const e = D.etf[h.code];
    return e ? { ai: e.ai, tsmc: e.tsmc } : { ai: 0, tsmc: 0 };
  }

  function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }

  function base(c) {
    const total = sum(c.holdings, h => h.mv);
    const r5 = total ? sum(c.holdings, h => h.mv * h.r5) / total : 0;
    const r30 = total ? sum(c.holdings, h => h.mv * h.r30) / total : 0;
    return { total, r5, r30, days: daysBetween(c.lastContact, D.today) };
  }

  function N(key, label, value, unit, formula, inputs, kind) {
    return { key, label, value, unit, formula, inputs: inputs || {}, kind: kind || "result" };
  }

  function simulate(pool, startAge, monthly, pension, endAge) {
    const rows = []; let p = pool; let outAge = null;
    for (let a = startAge; a <= (endAge || ASSUME.endAge); a++) {
      const spend = Math.max(0, monthly * ASSUME.factor(a) - pension) * 12;
      const start = p; const ret = (p - spend) * ASSUME.realReturn; p = p - spend + ret;
      rows.push({ age: a, start: round(start), spend: round(spend), ret: round(ret), end: round(p) });
      if (p < 0 && outAge === null) outAge = a;
    }
    return { rows, outAge, end: p };
  }
  function safeMonthly(pool, age, pension, endAge) {
    let lo = 0, hi = 100;
    for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; simulate(pool, age, m, pension, endAge).end >= 0 ? (lo = m) : (hi = m); }
    return lo;
  }
  function giftTax(net) {
    if (net <= 0) return 0;
    const b = TAX.giftBrackets.find(x => net <= x.upTo);
    return net * b.rate - b.diff;
  }

  const calc = {
    E1(c, b) {
      const loss5 = sum(c.holdings, h => h.mv * h.r5);
      const losers = c.holdings.filter(h => h.r5 < 0).sort((x, y) => x.r5 - y.r5).slice(0, 3);
      return {
        numbers: [
          N("E1.total", "目前總資產", round(b.total), "萬", "Σ 各部位市值", { 部位數: c.holdings.length }),
          N("E1.r5", "近 5 日總市值變化", round(b.r5, 3), "%", "Σ(市值 × 近5日報酬) ÷ 總資產", { 總資產: round(b.total) }),
          N("E1.loss5", "近 5 日損益金額", round(loss5), "萬", "Σ(市值 × 近5日報酬)", {}),
          N("E1.r30", "近 30 日總市值變化", round(b.r30, 3), "%", "Σ(市值 × 近30日報酬) ÷ 總資產", {}),
          N("E1.worst", "跌幅最大部位", round(losers[0].r5, 3), "%", "近 5 日報酬最低者：" + losers[0].name, {}),
          N("E1.th", "提醒門檻", D.rules.E1.drop5d, "%", "rules.json：近 5 日跌幅門檻", {}, "param")
        ],
        viz: { type: "bars", title: "近 5 日跌幅最大的部位", items: losers.map(h => ({ label: h.name.replace("模擬・", ""), value: h.r5 })) }
      };
    },
    E2(c, b) {
      const ai = sum(c.holdings, h => h.mv * exposure(h).ai);
      const ts = sum(c.holdings, h => h.mv * exposure(h).tsmc);
      const aiPct = ai / b.total, tsPct = ts / b.total;
      const loss = ai * -D.rules.E2.stress;
      return {
        numbers: [
          N("E2.total", "目前總資產", round(b.total), "萬", "Σ 各部位市值", { 部位數: c.holdings.length }),
          N("E2.r30", "近 30 日總市值變化", round(b.r30, 3), "%", "Σ(市值 × 近30日報酬) ÷ 總資產", {}),
          N("E2.ai", "穿透後 AI 產業曝險", round(aiPct, 3), "%", "Σ(持有市值 × ETF 內 AI 產業權重) ÷ 總資產", Object.fromEntries(c.holdings.map(h => [h.name.replace("模擬・", ""), `${h.mv} 萬 × ${exposure(h).ai}`]))),
          N("E2.aiAmt", "AI 產業曝險金額", round(ai), "萬", "Σ(持有市值 × AI 權重)", {}),
          N("E2.tsmc", "穿透後台積電曝險", round(tsPct, 3), "%", "Σ(持有市值 × ETF 內台積電權重) ÷ 總資產", {}),
          N("E2.loss", "AI 產業下跌 30% 的影響", round(loss), "萬", "AI 產業曝險金額 × 30%", { 曝險金額: round(ai) }),
          N("E2.lossPct", "占總資產比例", round(loss / b.total, 3), "%", "壓力測試損失 ÷ 總資產", {}),
          N("E2.th", "產業集中門檻", D.rules.E2.sector, "%", "rules.json：單一產業門檻", {}, "param"),
          N("E2.stress", "壓力情境", -D.rules.E2.stress, "%", "rules.json：產業下跌幅度", {}, "param")
        ],
        viz: { type: "donut", title: "穿透後的產業曝險", value: aiPct, label: "AI 產業", threshold: D.rules.E2.sector,
          stress: { before: round(b.total), after: round(b.total - loss) } }
      };
    },
    E3(c, b) {
      const end = c.endAge || ASSUME.endAge;
      const emergency = c.desiredSpend * ASSUME.emergencyMonths;
      const reserve = emergency + c.ltc + c.edu;
      const pool = b.total - reserve;
      const safe = safeMonthly(pool, c.age, c.pension, end);
      const equity = sum(c.holdings.filter(h => h.equity), h => h.mv);
      const drop = equity * 0.4;
      const stressSafe = safeMonthly(pool - drop, c.age, c.pension, end);
      const sim = simulate(pool, c.age, safe, c.pension, end);
      const want = simulate(pool, c.age, c.desiredSpend, c.pension, end);
      return {
        numbers: [
          N("E3.total", "金融資產（含授權他行）", round(b.total), "萬", "Σ 各部位市值", {}),
          N("E3.reserve", "預留金（緊急＋長照＋教育金）", round(reserve), "萬", "想過的月花費 × 6 個月 ＋ 長照金 ＋ 孫子教育金", { 緊急預備金: round(emergency), 長照金: c.ltc, 教育金: c.edu }),
          N("E3.pool", "可安心花用資金", round(pool), "萬", "金融資產 − 預留金", {}),
          N("E3.safe", "每月可安心花", round(safe), "萬", `逐年模擬至 ${end} 歲，二分搜尋資金不見底的最高月支出（含固定收入）`, { 實質報酬: "2.5%", 每月固定收入: c.pension }),
          N("E3.want", "想過的生活每月花費", c.desiredSpend, "萬", "語音訪談整理", {}),
          N("E3.income", "每月固定收入", c.pension, "萬", "勞保年金＋勞退月領", {}),
          N("E3.drop", "股市大跌 4 成資產減少", round(drop), "萬", "股票類部位 × 40%", { 股票類部位: equity }),
          N("E3.stressSafe", "大跌後的新安心上限", round(stressSafe), "萬", "可花用資金扣除跌幅後重新試算", {}),
          N("E3.ret", "實質報酬假設", ASSUME.realReturn, "%", "assumptions.json", {}, "param"),
          N("E3.dropPct", "壓力情境", 0.4, "%", "assumptions.json", {}, "param")
        ],
        viz: { type: "line", title: "資金池逐年變化（安心花費）", rows: sim.rows, compare: want.rows, safe: round(safe), cur: c.desiredSpend },
        table: sim.rows
      };
    },
    E4(c, b) {
      const plan = c.giftPlan, ex = TAX.giftExempt;
      const lump = giftTax(plan - ex);
      const years = Math.ceil(plan / ex);
      const split = []; let left = plan; for (let i = 0; i < years; i++) { const g = Math.min(ex, left); split.push(g); left -= g; }
      return {
        numbers: [
          N("E4.total", "目前總資產", round(b.total), "萬", "Σ 各部位市值", {}),
          N("E4.plan", "預計贈與金額", plan, "萬", "客戶目標", {}),
          N("E4.ex", "每年贈與免稅額", ex, "萬", "tax_rules.json（115 年）", {}, "param"),
          N("E4.lump", "一次贈與應納稅額", round(lump), "萬", "(贈與金額 − 免稅額) × 10%", { 贈與金額: plan, 免稅額: ex }),
          N("E4.years", "分年贈與所需年數", years, "年", "⌈贈與金額 ÷ 免稅額⌉", {}),
          N("E4.last", "最後一年贈與金額", round(split[split.length - 1]), "萬", "贈與金額 − 免稅額 × (年數 − 1)", {}),
          N("E4.save", "分年贈與可省下", round(lump), "萬", "一次贈與稅額 − 分年贈與稅額（0）", {}),
          N("E4.rate", "適用稅率", 0.10, "%", "淨額 2,811 萬以下", {}, "param")
        ],
        viz: { type: "compare", title: "一次贈與 vs. 分年贈與", items: [ { label: "一次贈與", value: round(lump) }, { label: `分 ${years} 年贈與`, value: 0 } ], split },
        table: split.map((g, i) => ({ year: 2026 + i, gift: g, tax: 0 }))
      };
    },
    E5(c, b) {
      const cash = sum(c.holdings.filter(h => h.name.includes("活存")), h => h.mv);
      const idle = cash - c.monthlyExpense * 12;
      const cdDays = daysBetween(D.today, c.cdMaturing.date);
      return {
        numbers: [
          N("E5.total", "目前總資產", round(b.total), "萬", "Σ 各部位市值", {}),
          N("E5.days", "距上次接觸", b.days, "天", "今天 − 上次接觸日", {}),
          N("E5.change", "這段期間資產變化", round(b.total - c.assetsThen), "萬", "目前總資產 − 上次接觸時總資產", { 上次: c.assetsThen }),
          N("E5.idle", "閒置活存", round(idle), "萬", "活存 − 12 個月生活費", { 活存: cash, 每月生活費: c.monthlyExpense }),
          N("E5.cd", "即將到期定存", c.cdMaturing.amount, "萬", "60 天內到期", { 到期日: c.cdMaturing.date }),
          N("E5.cdDays", "距定存到期", cdDays, "天", "到期日 − 今天", {})
        ],
        viz: { type: "timeline", title: "這段時間你的錢發生了什麼", items: [
          { label: "上次聯繫", date: c.lastContact, value: c.assetsThen }, { label: "今天", date: D.today, value: round(b.total) }, { label: "定存到期", date: c.cdMaturing.date, value: c.cdMaturing.amount } ] }
      };
    }
  };

  function levelOf(c) {
    if (c.consent.status !== "有效") return 5;
    if (!c.events.length) return 4;
    return Math.min(...c.events.map(e => D.eventMeta[e].level));
  }

  function eventTitle(c, ev, a) {
    const g = k => a.numbers.find(n => n.key === k);
    const pct = n => `${round(n.value * 100)}%`;
    switch (ev) {
      case "E1": return `近 5 日 ${pct(g("E1.r5"))}`;
      case "E2": return `AI 產業 ${pct(g("E2.ai"))}`;
      case "E3": return `安心花費 ${g("E3.safe").value} 萬`;
      case "E4": return `贈與免稅額未用`;
      case "E5": return `${g("E5.days").value} 天未接觸`;
    }
  }

  function analyze(c, ev) {
    const b = base(c);
    const out = calc[ev](c, b);
    return { eventId: `ev_${c.id}_${ev}`, clientId: c.id, type: ev, rulesVersion: D.rules.version, computedAt: D.today, ...out };
  }

  function overview(c) {
    const b = base(c);
    const lv = levelOf(c);
    const evs = lv === 5 ? [] : c.events.map(e => ({ type: e, ...D.eventMeta[e], title: eventTitle(c, e, analyze(c, e)) }));
    return { ...b, level: lv, events: evs };
  }

  window.Engine = { analyze, overview, levelOf, round, TAX, ASSUME, exposure };
})();
