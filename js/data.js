/* 理專雷達｜模擬資料（全部虛構，僅供黑客松展示） */
window.RADAR_DATA = {
  today: "2026-12-04",
  advisor: { id: "advisor_01", name: "王理專", branch: "華南銀行 信義分行" },

  rules: {
    version: "2026.12",
    E1: { drop5d: -0.08, singleDrop: -0.15 },
    E2: { sector: 0.40, single: 0.20, stress: -0.30 },
    E3: { yearsToRetire: 5 },
    E4: { giftExempt: 244 },
    E5: { days: 180, minAssets: 300 }
  },

  levels: {
    1: { name: "今天處理", color: "red" },
    2: { name: "本週處理", color: "orange" },
    3: { name: "適合活化", color: "blue" },
    4: { name: "狀況穩定", color: "green" },
    5: { name: "資料不足", color: "gray" }
  },

  eventMeta: {
    E1: { name: "資產大幅波動", level: 1 },
    E2: { name: "部位集中", level: 2 },
    E3: { name: "退休規劃", level: 2 },
    E4: { name: "稅務與傳承", level: 2 },
    E5: { name: "久未互動", level: 3 }
  },

  riskRank: { "保守型": 2, "穩健型": 3, "成長型": 4, "積極型": 5 },

  /* ETF 成分權重（模擬）：ai = AI 產業權重、tsmc = 台積電權重 */
  etf: {
    "AI-ACT": { name: "模擬・主動式 AI 科技 ETF", ai: 0.82, tsmc: 0.30, semi: 0.60 },
    "TW-CAP": { name: "模擬・台股市值型 ETF", ai: 0.58, tsmc: 0.56, semi: 0.62 },
    "TW-DIV": { name: "模擬・台股高股息 ETF", ai: 0.12, tsmc: 0.00, semi: 0.15 },
    "GL-BND": { name: "模擬・投資級債券 ETF", ai: 0.00, tsmc: 0.00, semi: 0.00 },
    "US-TEC": { name: "模擬・美國科技 ETF", ai: 0.70, tsmc: 0.04, semi: 0.30 }
  },

  products: [
    { id: "p1", name: "華南模擬・貨幣市場基金", type: "基金", rr: 1, note: "流動性高、波動低" },
    { id: "p2", name: "華南模擬・投資級債券基金", type: "基金", rr: 2, note: "以債券利息為主要收益" },
    { id: "p3", name: "華南模擬・教育金信託", type: "信託", rr: 1, note: "專款專用，指定教育用途" },
    { id: "p4", name: "華南模擬・全球平衡基金", type: "基金", rr: 3, note: "股債平衡、分散產業" },
    { id: "p5", name: "華南模擬・多重資產收益基金", type: "基金", rr: 3, note: "分散於債券、REITs 與股票" },
    { id: "p6", name: "華南模擬・全球非科技股票基金", type: "基金", rr: 4, note: "降低與 AI 產業的連動" },
    { id: "p7", name: "華南模擬・台股成長基金", type: "基金", rr: 4, note: "台股成長型企業" },
    { id: "p8", name: "華南模擬・新興市場股票基金", type: "基金", rr: 5, note: "波動較高" }
  ],

  clients: [
    {
      id: "c_wu", name: "吳美惠", tag: "雙薪中堅族", age: 45, risk: "成長型", contact: "只要訊息",
      lastContact: "2026-10-21", consent: { status: "有效", until: "2027-08-31" },
      goal: "子女留學金", events: ["E1"],
      holdings: [
        { name: "模擬・美國科技 ETF", code: "US-TEC", mv: 310, r5: -0.142, r30: -0.168 },
        { name: "模擬・台股市值型 ETF", code: "TW-CAP", mv: 260, r5: -0.118, r30: -0.124 },
        { name: "鴻海", code: "STK", mv: 120, r5: -0.165, r30: -0.181 },
        { name: "模擬・投資級債券 ETF", code: "GL-BND", mv: 150, r5: 0.004, r30: 0.011 },
        { name: "台幣活存", code: "CASH", mv: 80, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_chen", name: "陳志明", tag: "新手退休族", age: 60, risk: "積極型", contact: "可電話",
      lastContact: "2026-11-02", consent: { status: "有效", until: "2027-05-31" },
      goal: "退休後每月生活費", events: ["E1", "E2"],
      holdings: [
        { name: "台積電", code: "STK-TSMC", mv: 980, r5: -0.091, r30: -0.124 },
        { name: "模擬・台股市值型 ETF", code: "TW-CAP", mv: 420, r5: -0.085, r30: -0.102 },
        { name: "台指期貨保證金", code: "FUT", mv: 180, r5: -0.214, r30: -0.256 },
        { name: "台幣定存", code: "CASH", mv: 300, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_wang", name: "王小明", tag: "年輕科技族", age: 29, risk: "積極型", contact: "只要訊息",
      lastContact: "2026-05-02", consent: { status: "有效", until: "2027-06-30" },
      goal: "35 歲前買房頭期款", events: ["E2"],
      holdings: [
        { name: "模擬・主動式 AI 科技 ETF", code: "AI-ACT", mv: 150, r5: -0.031, r30: -0.074 },
        { name: "模擬・台股市值型 ETF", code: "TW-CAP", mv: 90, r5: -0.022, r30: -0.061 },
        { name: "台積電", code: "STK-TSMC", mv: 36, r5: -0.028, r30: -0.069 },
        { name: "模擬・台股高股息 ETF", code: "TW-DIV", mv: 60, r5: -0.006, r30: -0.018 },
        { name: "台幣活存", code: "CASH", mv: 84, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_chang", name: "張淑芬", tag: "樂活退休族", age: 66, risk: "穩健型", contact: "可電話",
      lastContact: "2026-12-01", consent: { status: "有效", until: "2027-09-30" },
      goal: "每月安心花費、保留長照金與孫子教育金", events: ["E3"],
      monthlySpend: 5.2, desiredSpend: 6.5, pension: 5.1, endAge: 90, ltc: 288, edu: 100,
      holdings: [
        { name: "台幣活存", code: "CASH", mv: 180, r5: 0, r30: 0 },
        { name: "台幣定存", code: "CASH", mv: 600, r5: 0, r30: 0 },
        { name: "模擬・台股市值型 ETF", code: "TW-CAP", mv: 300, r5: -0.012, r30: -0.021, equity: true },
        { name: "模擬・台股高股息 ETF（他券商授權）", code: "TW-DIV", mv: 250, r5: -0.006, r30: -0.015, equity: true },
        { name: "儲蓄險解約金（自述）", code: "INS", mv: 200, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_lin", name: "林秀琴", tag: "傳承規劃族", age: 67, risk: "保守型", contact: "不打擾",
      lastContact: "2026-08-08", consent: { status: "有效", until: "2027-04-30" },
      goal: "給孫子 600 萬教育金", events: ["E4"], giftPlan: 600, giftUsedThisYear: 0,
      holdings: [
        { name: "台幣定存", code: "CASH", mv: 1800, r5: 0, r30: 0 },
        { name: "模擬・投資級債券 ETF", code: "GL-BND", mv: 650, r5: 0.002, r30: 0.008 },
        { name: "儲蓄型保單", code: "INS", mv: 400, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_huang", name: "黃國華", tag: "忙碌經營族", age: 52, risk: "穩健型", contact: "只要訊息",
      lastContact: "2026-05-02", consent: { status: "有效", until: "2027-03-31" },
      goal: "企業主個人資產健檢", events: ["E5"], monthlyExpense: 12, assetsThen: 1268,
      cdMaturing: { amount: 300, date: "2027-01-15" },
      holdings: [
        { name: "台幣活存", code: "CASH", mv: 760, r5: 0, r30: 0 },
        { name: "台幣定存", code: "CASH", mv: 300, r5: 0, r30: 0 },
        { name: "模擬・全球平衡基金", code: "FUND", mv: 280, r5: -0.006, r30: 0.004 }
      ]
    },
    {
      id: "c_li", name: "李佳穎", tag: "穩健小資族", age: 34, risk: "穩健型", contact: "可電話",
      lastContact: "2026-11-20", consent: { status: "有效", until: "2027-11-30" },
      goal: "定期定額累積", events: [],
      holdings: [
        { name: "模擬・全球平衡基金", code: "FUND", mv: 120, r5: -0.004, r30: 0.006 },
        { name: "模擬・投資級債券 ETF", code: "GL-BND", mv: 60, r5: 0.002, r30: 0.007 },
        { name: "台幣活存", code: "CASH", mv: 45, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_tsai", name: "蔡文雄", tag: "資深客戶", age: 71, risk: "保守型", contact: "可電話",
      lastContact: "2026-06-11", consent: { status: "已過期", until: "2026-11-20" },
      goal: "—", events: [],
      holdings: []
    }
  ],

  history: {
    c_wang: [
      { date: "2026-05-02", type: "面談", summary: "開戶後首次健檢，客戶偏好訊息聯繫，不喜歡電話。", tags: ["買房", "AI 投資"] }
    ],
    c_lin: [
      { date: "2026-08-08", type: "面談", summary: "提到想幫孫子準備教育金，詢問贈與是否要繳稅。", tags: ["傳承", "子女教育"] }
    ],
    c_chang: [
      { date: "2026-09-15", type: "電話", summary: "退休第二年，擔心花太多錢會不夠用到老。", tags: ["退休"] }
    ]
  }
};
