/* 自動操作客戶邱比特並錄製 Demo 影片
 * 用法：node demo/record.cjs  → 輸出 demo/out/*.webm（再用 ffmpeg 轉 mp4）
 */
const { chromium } = require("playwright");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(__dirname, "out");
const W = 1600, H = 900;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT, size: { width: W, height: H } } });
  const p = await ctx.newPage();
  await p.goto("file://" + path.join(ROOT, "index.html"));
  await p.waitForTimeout(600);

  await p.addStyleTag({ content: `
    #demo-cap{pointer-events:none;position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:9999;max-width:1100px;background:#1f2228f2;color:#fff;
      padding:14px 26px;border-radius:16px;font:600 22px/1.5 "PingFang TC","Noto Sans TC","WenQuanYi Zen Hei",sans-serif;text-align:center;box-shadow:0 14px 40px #0005;transition:opacity .3s}
    #demo-cap small{display:block;font-size:14px;color:#ffb3bb;letter-spacing:2px;font-weight:700}
    #demo-cursor{position:fixed;z-index:10000;width:26px;height:26px;border-radius:50%;background:#b3000e55;border:3px solid #b3000e;pointer-events:none;transform:translate(-50%,-50%);transition:transform .12s}
    #demo-cursor.down{transform:translate(-50%,-50%) scale(.7)}
    #demo-card{position:fixed;inset:0;z-index:10001;display:grid;place-items:center;background:linear-gradient(135deg,#fff 30%,#fde3e7);font-family:"PingFang TC","Noto Sans TC","WenQuanYi Zen Hei",sans-serif;transition:opacity .5s}
    #demo-card .in{display:flex;align-items:center;gap:48px}#demo-card svg{width:220px;height:240px}
    #demo-card small{color:#b3000e;font-weight:800;letter-spacing:3px;font-size:18px}#demo-card h1{font-size:64px;margin:8px 0;letter-spacing:-2px}#demo-card p{font-size:26px;color:#555;margin:0;line-height:1.6}` });
  await p.evaluate(() => {
    const c = document.createElement("div"); c.id = "demo-cursor"; document.body.appendChild(c);
    document.addEventListener("mousemove", e => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; });
    document.addEventListener("mousedown", () => c.classList.add("down")); document.addEventListener("mouseup", () => c.classList.remove("down"));
  });

  const wait = ms => p.waitForTimeout(ms);
  const cap = async (title, text) => p.evaluate(([t, x]) => {
    let el = document.getElementById("demo-cap"); if (!el) { el = document.createElement("div"); el.id = "demo-cap"; document.body.appendChild(el); }
    el.style.opacity = x ? 1 : 0; el.innerHTML = (t ? `<small>${t}</small>` : "") + (x || "");
  }, [title, text]);
  const card = async (small, h1, para, ms) => {
    await p.evaluate(([s, h, t]) => { const d = document.createElement("div"); d.id = "demo-card"; d.innerHTML = `<div class="in"><svg viewBox="0 0 240 260"><use href="#xiaohua"/></svg><div><small>${s}</small><h1>${h}</h1><p>${t}</p></div></div>`; document.body.appendChild(d); }, [small, h1, para]);
    await wait(ms);
    await p.evaluate(() => { const d = document.getElementById("demo-card"); d.style.opacity = 0; setTimeout(() => d.remove(), 500); });
    await wait(500);
  };
  const click = async (sel, pause = 350) => {
    const el = p.locator(sel).first(); await el.evaluate(e => { const r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 140) e.scrollIntoView({ block: "center" }); }); await wait(120); const b = await el.boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 18 }); await wait(pause); await p.mouse.down(); await p.mouse.up(); await wait(250);
  };
  const hover = async (sel, ms = 900) => { const el = p.locator(sel).first(); await el.evaluate(e => { const r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 140) e.scrollIntoView({ block: "center" }); }); await wait(120); const b = await el.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 18 }); await wait(ms); };
  const scrollTo = async y => { await p.evaluate(y => window.scrollTo({ top: y, behavior: "smooth" }), y); await wait(700); };

  /* 0:00 開場 */
  await card("華南 × NTU 黑客松・AI BANKING AGENTS", "客戶邱比特", "理專的 AI 副駕<br>算的交給引擎・說的交給 AI・決定交給理專", 4500);

  /* 0:05 客戶總覽 */
  await cap("STEP 1・客戶總覽", "每天早上，計算引擎替每位客戶算一次資產狀況，依急迫程度自動上色");
  await hover(".hero h1", 2200);
  await hover(".pipeline .pipe-step.up", 1600);
  await cap("STEP 1・客戶總覽", "接在華南既有的 AI 潛力模型之後：它找出該關心誰，我們把「說明」這一步自動化");
  await hover(".pipeline .pipe-step:nth-of-type(3)", 1400); await hover(".pipeline .pipe-step.human", 1600);
  await cap("STEP 1・客戶總覽", "紅色今天處理、橘色本週處理、藍色適合活化；授權過期的客戶不參與計算");
  await hover(".tile.lv-red", 1100); await hover(".tile.lv-orange", 1100); await hover(".tile.lv-gray", 1300);
  await click('[data-row="c_wang"] td:nth-child(2)');
  await cap("29 歲・王小明", "看起來分散的三檔 ETF，穿透成分股後 AI 產業曝險 52%，已超過 40% 門檻");
  await wait(3200);
  await click("[data-close]");

  /* 0:40 生成講稿 */
  await click('[data-handle="c_wang"]');
  await cap("STEP 2・AI 撰稿", "計算引擎先算出所有數字，AI 只負責寫成白話，不做任何計算");
  await wait(3600);
  await cap("STEP 2・自動合規檢查", "每個數字都比對引擎輸出；AI 寫出「減碼、申購、一定」等字眼，系統直接標紅、不能核准");
  await scrollTo(380); await hover('[data-seg="5"] .ban-mark', 2600);
  await hover('[data-seg="3"] mark.num-mark', 1800);
  await cap("STEP 2・理專審核", "理專給一句指示，單段重新生成 → 通過檢查");
  await click('[data-hint="5"]'); await p.keyboard.type("只說可以考慮的方向，不要下指令", { delay: 40 }); await wait(300);
  await click('[data-regen="5"]'); await wait(1800);
  await cap("STEP 2・理專審核", "6 段逐段確認、勾選聲明後才能核准；核准後版本鎖定，修改都留紀錄");
  for (let i = 1; i <= 6; i++) await click(`[data-ok="${i}"]`, 120);
  await click("#sign"); await click("#approve"); await wait(1200);

  /* 1:25 產出影片 */
  await cap("STEP 3・產出影片", "選樣式、目的與聲音：動畫短劇版由小華和理專對話，數字圖表同步動畫");
  await click('[data-style="anime"]', 500); await hover('[data-voice="rec"]', 1200);
  await click("#make"); await wait(2600);
  await p.evaluate(() => document.querySelector("#player-wrap").scrollIntoView({ block: "center" })); await wait(600);
  await p.selectOption('#player [data-c="speed"]', "2");
  await cap("", "");
  await click("#player .play-btn");
  await wait(56500);

  /* 2:15 送出與客戶端 */
  await p.evaluate(() => document.querySelector("#player [data-c='toggle']").click());
  await cap("STEP 4・送達客戶", "只送到網銀訊息匣，不發簡訊、LINE 連結，避免被詐騙集團仿冒");
  await click("#send"); await wait(900);
  await click('[data-nav="bank"]'); await wait(1600);
  await cap("STEP 4・客戶視角", "客戶有空再看，不被電話打擾；看完一鍵預約，理專端即時收到");
  await hover(".bank-warn", 1500);
  await click('[data-resp="預約理專"]'); await wait(2200);

  /* 2:35 商品建議與適合度 */
  await click('[data-nav="overview"]'); await wait(500);
  await cap("商品建議也有護欄", "67 歲保守型的林秀琴：只列出風險等級符合的商品，還要主管覆核");
  await click('[data-handle="c_lin"]'); await wait(3600);
  await click('[data-regen="5"]', 150); await wait(1300);
  for (let i = 1; i <= 6; i++) await click(`[data-ok="${i}"]`, 80);
  await click("#sign", 100); await click("#approve", 100); await wait(900);
  await click('[data-purpose="product"]'); await wait(400);
  await hover(".products", 2600);

  /* 2:50 稽核 */
  await click('[data-nav="audit"]'); await wait(400);
  await cap("法遵稽核", "生成、修改、核准、送出、客戶回覆，每一步都留下只能新增的稽核軌跡");
  await scrollTo(520); await wait(2600);
  await cap("", "");
  await card("客戶邱比特", "讓每位客戶都聽懂自己的錢", "華南的 AI 找到對的客戶，客戶邱比特幫理專把話說到客戶心裡", 4200);

  await ctx.close(); await browser.close();
  console.log("done");
})();
