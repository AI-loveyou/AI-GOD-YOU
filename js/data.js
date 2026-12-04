/* 客戶邱比特｜客戶與規則資料（人物與持股皆為虛構） */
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
    "AI-ACT": { name: "主動式 AI 科技 ETF", ai: 0.82, tsmc: 0.30, semi: 0.60 },
    "TW-CAP": { name: "台股市值型 ETF", ai: 0.58, tsmc: 0.56, semi: 0.62 },
    "TW-DIV": { name: "台股高股息 ETF", ai: 0.12, tsmc: 0.00, semi: 0.15 },
    "GL-BND": { name: "投資級債券 ETF", ai: 0.00, tsmc: 0.00, semi: 0.00 },
    "US-TEC": { name: "美國科技 ETF", ai: 0.70, tsmc: 0.04, semi: 0.30 }
  },

  products: [
    { id: "p1", name: "華南貨幣市場基金", type: "基金", rr: 1, note: "流動性高、波動低" },
    { id: "p2", name: "華南投資級債券基金", type: "基金", rr: 2, note: "以債券利息為主要收益" },
    { id: "p3", name: "華南教育金信託", type: "信託", rr: 1, note: "專款專用，指定教育用途" },
    { id: "p4", name: "華南全球平衡基金", type: "基金", rr: 3, note: "股債平衡、分散產業" },
    { id: "p5", name: "華南多重資產收益基金", type: "基金", rr: 3, note: "分散於債券、REITs 與股票" },
    { id: "p6", name: "華南全球非科技股票基金", type: "基金", rr: 4, note: "降低與 AI 產業的連動" },
    { id: "p7", name: "華南台股成長基金", type: "基金", rr: 4, note: "台股成長型企業" },
    { id: "p8", name: "華南新興市場股票基金", type: "基金", rr: 5, note: "波動較高" }
  ],

  clients: [
    {
      id: "c_wu", profile: { call: "美惠", spend: [["子女教育", 32], ["生活日用", 28], ["旅遊", 12]], watch: "通勤時段 08:00 用手機 App", sendAt: "08:10", tone: "重點清楚", life: "女兒明年出國念書", analogy: "就像女兒的留學學費要準時繳，短期一定要用的錢，最好不要放在波動大的地方。", care: "女兒出國的準備還順利嗎？" },
      name: "吳美惠", tag: "雙薪中堅族", age: 45, risk: "成長型", contact: "線上",
      lastContact: "2026-10-21", consent: { status: "有效", until: "2027-08-31" },
      goal: "子女留學金", events: ["E1"],
      holdings: [
        { name: "美國科技 ETF", code: "US-TEC", mv: 310, r5: -0.142, r30: -0.168 },
        { name: "台股市值型 ETF", code: "TW-CAP", mv: 260, r5: -0.118, r30: -0.124 },
        { name: "鴻海", code: "STK", mv: 120, r5: -0.165, r30: -0.181 },
        { name: "投資級債券 ETF", code: "GL-BND", mv: 150, r5: 0.004, r30: 0.011 },
        { name: "台幣活存", code: "CASH", mv: 80, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_chen", profile: { call: "陳大哥", spend: [["餐飲", 22], ["高爾夫", 18], ["醫療保健", 9]], watch: "偏好面談，影片當會前資料", sendAt: "面談前一天 19:00", tone: "直接", life: "今年剛退休", analogy: "期貨有槓桿，就像開車時油門踩得比較深，漲的時候快，跌的時候也會被放大。", care: "剛退休的生活還習慣嗎？" },
      name: "陳志明", tag: "新手退休族", age: 60, risk: "積極型", contact: "實體",
      lastContact: "2026-11-02", consent: { status: "有效", until: "2027-05-31" },
      goal: "退休後每月生活費", events: ["E1", "E2"],
      holdings: [
        { name: "台積電", code: "STK-TSMC", mv: 980, r5: -0.091, r30: -0.124 },
        { name: "台股市值型 ETF", code: "TW-CAP", mv: 420, r5: -0.085, r30: -0.102 },
        { name: "台指期貨保證金", code: "FUT", mv: 180, r5: -0.214, r30: -0.256 },
        { name: "台幣定存", code: "CASH", mv: 300, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_wang", profile: { call: "小明", spend: [["3C 產品", 26], ["海外旅遊", 21], ["外送餐飲", 18]], watch: "晚上 22:00 後用 App，常看短影音", sendAt: "21:30", tone: "輕鬆", life: "存買房頭期款中", analogy: "打個比方，就像你每年的日本行，如果機票、住宿和行程全都訂同一家旅行社，萬一它出狀況，整趟旅程都會受影響。", care: "最近又去日本玩了嗎？" },
      name: "王小明", tag: "年輕科技族", age: 29, risk: "積極型", contact: "線上",
      lastContact: "2026-05-02", consent: { status: "有效", until: "2027-06-30" },
      goal: "35 歲前買房頭期款", events: ["E2"],
      holdings: [
        { name: "主動式 AI 科技 ETF", code: "AI-ACT", mv: 150, r5: -0.031, r30: -0.074 },
        { name: "台股市值型 ETF", code: "TW-CAP", mv: 90, r5: -0.022, r30: -0.061 },
        { name: "台積電", code: "STK-TSMC", mv: 36, r5: -0.028, r30: -0.069 },
        { name: "台股高股息 ETF", code: "TW-DIV", mv: 60, r5: -0.006, r30: -0.018 },
        { name: "台幣活存", code: "CASH", mv: 84, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_chang", profile: { call: "淑芬姐", spend: [["旅遊", 24], ["醫療保健", 12], ["才藝課程", 10]], watch: "下午 15:00 用平板，字幕需放大", sendAt: "15:00", tone: "溫暖", life: "明年想去京都賞櫻兩次", analogy: "就像您每週的烘焙課，材料先秤好、分好份量，做起來就不會手忙腳亂；生活費也是一樣的道理。", care: "最近烘焙課有做出新口味嗎？" },
      name: "張淑芬", tag: "樂活退休族", age: 66, risk: "穩健型", contact: "線上",
      lastContact: "2026-12-01", consent: { status: "有效", until: "2027-09-30" },
      goal: "每月安心花費、保留長照金與孫子教育金", events: ["E3"],
      monthlySpend: 5.2, desiredSpend: 6.5, pension: 5.1, endAge: 90, ltc: 288, edu: 100,
      holdings: [
        { name: "台幣活存", code: "CASH", mv: 180, r5: 0, r30: 0 },
        { name: "台幣定存", code: "CASH", mv: 600, r5: 0, r30: 0 },
        { name: "台股市值型 ETF", code: "TW-CAP", mv: 300, r5: -0.012, r30: -0.021, equity: true },
        { name: "台股高股息 ETF（他券商授權）", code: "TW-DIV", mv: 250, r5: -0.006, r30: -0.015, equity: true },
        { name: "儲蓄險解約金（自述）", code: "INS", mv: 200, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_lin", profile: { call: "秀琴姐", spend: [["醫療保健", 14], ["孫子用品", 15], ["宗教捐獻", 8]], watch: "偏好面談，由家人協助看影片", sendAt: "面談前兩天 10:00", tone: "溫和慢速", life: "孫子明年上小學", analogy: "就像幫孫子準備存錢筒，每年放進一點，比一次放滿更省稅。", care: "孫子明年就要上小學了吧？" },
      name: "林秀琴", tag: "傳承規劃族", age: 67, risk: "保守型", contact: "實體",
      lastContact: "2026-08-08", consent: { status: "有效", until: "2027-04-30" },
      goal: "給孫子 600 萬教育金", events: ["E4"], giftPlan: 600, giftUsedThisYear: 0,
      holdings: [
        { name: "台幣定存", code: "CASH", mv: 1800, r5: 0, r30: 0 },
        { name: "投資級債券 ETF", code: "GL-BND", mv: 650, r5: 0.002, r30: 0.008 },
        { name: "儲蓄型保單", code: "INS", mv: 400, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_huang", profile: { call: "黃大哥", spend: [["商務差旅", 35], ["餐飲", 20], ["汽車", 9]], watch: "午休 12:30 快速瀏覽，偏好 60 秒內", sendAt: "12:30", tone: "精簡", life: "公司營運忙碌", analogy: "就像公司的週轉金，放著不動其實也是一種成本。", care: "最近公司的生意還忙嗎？" },
      name: "黃國華", tag: "忙碌經營族", age: 52, risk: "穩健型", contact: "線上",
      lastContact: "2026-05-02", consent: { status: "有效", until: "2027-03-31" },
      goal: "企業主個人資產健檢", events: ["E5"], monthlyExpense: 12, assetsThen: 1268,
      cdMaturing: { amount: 300, date: "2027-01-15" },
      holdings: [
        { name: "台幣活存", code: "CASH", mv: 760, r5: 0, r30: 0 },
        { name: "台幣定存", code: "CASH", mv: 300, r5: 0, r30: 0 },
        { name: "全球平衡基金 C", code: "FUND", mv: 280, r5: -0.006, r30: 0.004 }
      ]
    },
    {
      id: "c_liu", profile: { call: "怡君", spend: [["育兒用品", 30], ["網購", 22], ["家庭旅遊", 11]], watch: "小孩睡後 22:30 用 App", sendAt: "22:30", tone: "輕鬆", life: "雙寶媽，替孩子存教育金", analogy: "就像幫兩個孩子買保險，不會只選同一張保單；投資也一樣，雞蛋最好放在不同的籃子。", care: "兩個寶貝最近都好嗎？" },
      name: "劉怡君", tag: "雙寶家庭族", age: 38, risk: "成長型", contact: "線上",
      lastContact: "2026-09-30", consent: { status: "有效", until: "2027-09-30" },
      goal: "兩個孩子的教育金", events: ["E2"],
      holdings: [
        { name: "美國科技 ETF", code: "US-TEC", mv: 220, r5: -0.024, r30: -0.058 },
        { name: "主動式 AI 科技 ETF", code: "AI-ACT", mv: 120, r5: -0.031, r30: -0.074 },
        { name: "投資級債券 ETF", code: "GL-BND", mv: 80, r5: 0.002, r30: 0.006 },
        { name: "台幣活存", code: "CASH", mv: 60, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_cheng", profile: { call: "鄭大哥", spend: [["醫療保健", 16], ["國內旅遊", 14], ["餐飲", 18]], watch: "偏好面談，週末會和太太一起看影片", sendAt: "週六 10:00", tone: "穩重", life: "兩年後退休，想陪太太環島", analogy: "就像規劃環島行程，先把每天的油錢和住宿算好，路上才玩得安心。", care: "環島的路線規劃得怎麼樣了？" },
      name: "鄭大偉", tag: "準退休工程師", age: 63, risk: "穩健型", contact: "實體",
      lastContact: "2026-10-12", consent: { status: "有效", until: "2027-10-31" },
      goal: "退休後每月生活費與環島旅費", events: ["E3"],
      monthlySpend: 6.0, desiredSpend: 7.0, pension: 4.6, endAge: 90, ltc: 250, edu: 0,
      holdings: [
        { name: "台幣定存", code: "CASH", mv: 800, r5: 0, r30: 0 },
        { name: "台股市值型 ETF", code: "TW-CAP", mv: 420, r5: -0.012, r30: -0.021, equity: true },
        { name: "全球平衡基金 C", code: "FUND", mv: 380, r5: -0.006, r30: -0.01, equity: true },
        { name: "台幣活存", code: "CASH", mv: 150, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_li", profile: { call: "佳穎", spend: [["網購", 25], ["餐飲", 20], ["健身", 8]], watch: "晚上 21:00 用 App", sendAt: "21:00", tone: "輕鬆", life: "定期定額累積中", analogy: "", care: "" },
      name: "李佳穎", tag: "穩健小資族", age: 34, risk: "穩健型", contact: "實體",
      lastContact: "2026-11-20", consent: { status: "有效", until: "2027-11-30" },
      goal: "定期定額累積", events: [],
      holdings: [
        { name: "全球平衡基金 C", code: "FUND", mv: 120, r5: -0.004, r30: 0.006 },
        { name: "投資級債券 ETF", code: "GL-BND", mv: 60, r5: 0.002, r30: 0.007 },
        { name: "台幣活存", code: "CASH", mv: 45, r5: 0, r30: 0 }
      ]
    },
    {
      id: "c_tsai", profile: { call: "蔡大哥", spend: [], watch: "—", sendAt: "—", tone: "溫和", life: "", analogy: "", care: "" },
      name: "蔡文雄", tag: "資深客戶", age: 71, risk: "保守型", contact: "實體",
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
