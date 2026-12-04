/* 客戶邱比特｜影片播放器：網頁即時播放的動態影片（專業版／動畫短劇版） */
(function () {
  const E = () => window.Engine;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const mascot = (cls = "") => `<svg class="xh ${cls}" viewBox="0 0 240 260" aria-hidden="true"><use href="#xiaohua"/></svg>`;
  const advisor = (cls = "") => `<svg class="adv ${cls}" viewBox="0 0 120 140" aria-hidden="true"><ellipse cx="60" cy="132" rx="38" ry="6" fill="#00000012"/><path d="M18 130q4-40 42-40t42 40z" fill="#1f2a44"/><path d="M52 92l8 22 8-22z" fill="#fff"/><path d="M58 96l2 18 2-18z" fill="#b3000e"/><circle cx="60" cy="58" r="30" fill="#f6d7c3"/><path d="M30 54q2-30 30-30t30 28q-10-14-30-14t-30 16z" fill="#2b2420"/><ellipse cx="49" cy="60" rx="3.2" ry="4" fill="#2b2420"/><ellipse cx="71" cy="60" rx="3.2" ry="4" fill="#2b2420"/><path d="M51 73q9 7 18 0" stroke="#a0524a" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="69" rx="5" ry="3" fill="#f0a9a0" opacity=".6"/><ellipse cx="78" cy="69" rx="5" ry="3" fill="#f0a9a0" opacity=".6"/></svg>`;
  const pctTxt = v => `${E().round(Math.abs(v) * 100)}%`;

  /* ---------- 圖表 ---------- */
  function donut(v, th, label) {
    const r = 70, C = 2 * Math.PI * r, d = C * Math.min(v, 1), t = C * th;
    return `<div class="viz-donut"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${r}" class="track"/><circle cx="100" cy="100" r="${r}" class="arc" style="--c:${C};--d:${d}" stroke-dasharray="0 ${C}"/>
      <line x1="100" y1="12" x2="100" y2="42" class="th" transform="rotate(${th * 360} 100 100)"/></svg>
      <div class="donut-label"><b class="count" data-to="${E().round(v * 100)}" data-suffix="%">0%</b><span>${esc(label)}</span><small>門檻 ${E().round(th * 100)}%</small></div></div>`;
  }
  function bars(items) {
    const max = Math.max(...items.map(i => Math.abs(i.value)));
    return `<div class="viz-bars">${items.map((i, k) => `<div class="bar-row"><span>${esc(i.label)}</span><div class="bar"><i style="--w:${Math.abs(i.value) / max * 100}%;--delay:${k * .25}s"></i></div><b>${i.value < 0 ? "-" : ""}${pctTxt(i.value)}</b></div>`).join("")}</div>`;
  }
  function stress(b, a) {
    const h = v => v / b * 100;
    return `<div class="viz-stress"><div class="col"><div class="pillar" style="--hh:${h(b) * 0.075}em"><b>${b} 萬</b></div><span>目前</span></div><div class="arrow">→</div><div class="col"><div class="pillar warn" style="--hh:${h(a) * 0.075}em;--delay:.5s"><b>${E().round(a)} 萬</b></div><span>AI 產業跌 30%</span></div></div>`;
  }
  function line(rows, cmp) {
    const W = 520, H = 220, P = 30;
    const all = rows.concat(cmp || []); const max = Math.max(...all.map(r => r.start)) * 1.05;
    const x = i => P + i / (rows.length - 1) * (W - 2 * P), y = v => H - P - Math.max(v, 0) / max * (H - 2 * P);
    const path = rs => rs.map((r, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(r.end).toFixed(1)}`).join("");
    return `<svg class="viz-line" viewBox="0 0 ${W} ${H}"><line x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}" class="axis"/>
      ${cmp ? `<path d="${path(cmp)}" class="l2"/>` : ""}<path d="${path(rows)}" class="l1"/>
      <text x="${P}" y="${H - 8}">${rows[0].age} 歲</text><text x="${W - P}" y="${H - 8}" text-anchor="end">${rows[rows.length - 1].age} 歲</text>
      <text x="${W - P}" y="20" text-anchor="end" class="lg1">── 每月安心花上限</text>${cmp ? `<text x="${W - P}" y="38" text-anchor="end" class="lg2">── 想過的生活</text>` : ""}</svg>`;
  }
  function compare(items) {
    const max = Math.max(...items.map(i => i.value), 1);
    return `<div class="viz-compare">${items.map((i, k) => `<div class="col"><div class="pillar ${k ? "good" : "warn"}" style="--hh:${Math.max(i.value / max * 100, 3) * 0.075}em;--delay:${k * .5}s"><b>${i.value ? i.value + " 萬" : "0 元"}</b></div><span>${esc(i.label)}</span></div>`).join("")}</div>`;
  }
  function timeline(items) {
    return `<div class="viz-timeline">${items.map((i, k) => `<div class="node" style="--delay:${k * .4}s"><i></i><b>${esc(i.label)}</b><span>${i.date}</span><em>${i.value} 萬</em></div>`).join('<div class="link"></div>')}</div>`;
  }
  function bigNumber(v, label, sub) {
    return `<div class="viz-big"><b class="count" data-to="${v}" data-suffix=" 萬">0 萬</b><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  }
  function options(text) {
    const parts = text.split(/第[一二三]，/).slice(1).map(s => s.replace(/[；。].*$/, ""));
    if (!parts.length) return `<div class="viz-options single"><div class="opt" style="--delay:0s">${esc(text.slice(0, 80))}…</div></div>`;
    return `<div class="viz-options">${parts.map((p, i) => `<div class="opt" style="--delay:${i * .5}s"><b>${i + 1}</b>${esc(p)}</div>`).join("")}</div>`;
  }

  function visual(seg, a, c) {
    const g = k => (a.numbers.find(n => n.key === k) || {}).value;
    const t = a.type;
    switch (seg.role) {
      case "開場": return `<div class="viz-title"><small>給 ${esc(c.name)} 的專屬說明</small><b>${esc({ E1: "這幾天，你的資產怎麼了？", E2: "你的 ETF 裡，到底買了什麼？", E3: "退休後，每月可以安心花多少？", E4: "教育金怎麼給，最省稅？", E5: "這段時間，你的錢發生了什麼？" }[t])}</b></div>`;
      case "現況": return bigNumber(g(t + ".total"), t === "E3" ? "金融資產（含授權他行）" : "目前總資產", t === "E1" ? `近 5 日 -${pctTxt(g("E1.r5"))}` : t === "E2" ? `近 30 日 -${pctTxt(g("E2.r30"))}` : t === "E5" ? `比上次聯繫多 ${g("E5.change")} 萬` : "");
      case "發現":
        if (t === "E2") return donut(a.viz.value, a.viz.threshold, a.viz.label);
        if (t === "E1") return bars(a.viz.items);
        if (t === "E3") return bigNumber(g("E3.safe"), "每月可安心花", `想過的生活 ${g("E3.want")} 萬／月 ✓`);
        if (t === "E4") return bigNumber(g("E4.lump"), "一次贈與要繳的稅", `贈與 ${g("E4.plan")} 萬・免稅額 ${g("E4.ex")} 萬`);
        return timeline(a.viz.items);
      case "試算":
        if (t === "E2") return stress(a.viz.stress.before, a.viz.stress.after);
        if (t === "E3") return line(a.viz.rows, a.viz.compare);
        if (t === "E4") return compare(a.viz.items);
        if (t === "E1") return bigNumber(g("E1.r30") * -100 > 0 ? E().round(Math.abs(g("E1.loss5"))) : 0, "近 5 日帳面變化（未實現）", `近 30 日 -${pctTxt(g("E1.r30"))}`);
        return bigNumber(g("E5.idle"), "閒置活存", `${g("E5.cd")} 萬定存 ${g("E5.cdDays")} 天後到期`);
      case "選項": return options(seg.text);
      default: return `<div class="viz-next"><button>我看懂了</button><button>我有問題</button><button class="pri">預約理專</button></div>`;
    }
  }

  /* ---------- 音效（瀏覽器即時合成） ---------- */
  let actx;
  function sfx(kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(); o.connect(g); g.connect(actx.destination);
      const n = actx.currentTime, f = { ding: [880, 1320], pop: [520, 780], alarm: [660, 440], chime: [784, 1046], whoosh: [300, 120] }[kind] || [600, 900];
      o.type = kind === "alarm" ? "square" : "sine";
      o.frequency.setValueAtTime(f[0], n); o.frequency.exponentialRampToValueAtTime(f[1], n + .18);
      g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.12, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + .35);
      o.start(n); o.stop(n + .4);
    } catch (e) { /* 無音效環境 */ }
  }

  /* ---------- 播放器 ---------- */
  const ACTS = ["第一幕｜收到一支影片", "第二幕｜先看看現況", "第三幕｜系統發現了什麼", "第四幕｜如果最壞的情況發生", "第五幕｜可以怎麼做", "終幕｜下一步"];
  const BG = ["dawn", "bright", "alarm", "storm", "idea", "sunset"];
  const SFX = ["chime", "pop", "alarm", "whoosh", "ding", "chime"];

  class Player {
    constructor(el, o) {
      this.el = el; this.o = Object.assign({ style: "pro", speed: 1, voice: "tts" }, o); this.i = -1; this.timer = null; this.playing = false; this.audio = null;
      this.render();
    }
    render() {
      const { style, client } = this.o;
      this.el.classList.add("vhost");
      this.el.innerHTML = `<div class="stage ${style}"><div class="scene" data-bg="dawn"></div>
        <div class="badge-ai">AI 輔助生成・經理專審核</div>
        <div class="prog">${this.o.script.segments.map(() => "<i><b></b></i>").join("")}</div>
        <div class="cover"><div class="cover-in">${mascot("pose-wave big")}<div><small>華南銀行・${esc(this.o.advisorName || "王理專")}</small><h3>給 ${esc(client.name)} 的 2 分鐘說明</h3><button class="play-btn">▶ 播放</button></div></div></div></div>
        <div class="ctrl"><button data-c="toggle">▶ 播放</button><button data-c="restart">⟲ 重播</button><span class="ctrl-time">0 / ${this.o.script.segments.length}</span>
        <label>速度 <select data-c="speed"><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option><option value="3">3×</option></select></label></div>`;
      this.stage = this.el.querySelector(".stage");
      this.el.querySelector(".play-btn").onclick = () => this.play();
      this.el.querySelector('[data-c="toggle"]').onclick = () => (this.playing ? this.pause() : this.play());
      this.el.querySelector('[data-c="restart"]').onclick = () => { this.stop(); this.i = -1; this.play(); };
      const sp = this.el.querySelector('[data-c="speed"]'); sp.value = String(this.o.speed); sp.onchange = () => (this.o.speed = +sp.value);
    }
    play() {
      if (this.playing) return; this.playing = true;
      const cover = this.el.querySelector(".cover"); if (cover) cover.remove();
      this.el.querySelector('[data-c="toggle"]').textContent = "❚❚ 暫停";
      this.next();
    }
    pause() { this.playing = false; clearTimeout(this.timer); if (window.speechSynthesis) speechSynthesis.cancel(); if (this.audio) this.audio.pause(); this.el.querySelector('[data-c="toggle"]').textContent = "▶ 繼續"; this.i--; }
    stop() { this.playing = false; clearTimeout(this.timer); if (window.speechSynthesis) speechSynthesis.cancel(); if (this.audio) this.audio.pause(); }
    next() {
      if (!this.playing) return;
      this.i++;
      const segs = this.o.script.segments;
      if (this.i >= segs.length) return this.end();
      this.show(this.i);
      const seg = segs[this.i];
      const dur = Math.max(3500, seg.text.length / 4 * 1000) / this.o.speed;
      this.speak(seg, this.i);
      this.timer = setTimeout(() => this.next(), dur);
    }
    speakerOf(i) { return this.o.style === "anime" ? (i === 0 || i === 5 ? "advisor" : "mascot") : "narrator"; }
    speak(seg, i) {
      const v = this.o.voice, sp = this.speakerOf(i);
      const files = this.o.voiceFiles || [];
      const man = window.VOICE_MANIFEST || {};
      const key = vhash((sp === "advisor" ? "advisor|" : "mascot|") + seg.text);
      const src = files[i] || (v !== "mute" && man[key] ? "assets/voice/" + man[key] : null);
      if (src) { this.audio = new Audio(src); this.audio.playbackRate = this.o.speed; this.audio.play().catch(() => this.tts(seg, sp)); return; }
      if (v === "mute") return;
      this.tts(seg, sp);
    }
    tts(seg, sp) {
      if (!window.speechSynthesis) return;
      try {
        speechSynthesis.cancel();
        const lively = this.o.voice !== "calm";
        const text = lively && sp !== "advisor" ? seg.text.replace(/。/g, "！") : seg.text;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "zh-TW";
        u.rate = Math.min(2, (lively ? 1.12 : 0.98) * this.o.speed);
        u.pitch = sp === "advisor" ? 1.0 : lively ? 1.35 : 1.05;
        const voice = Video.pickVoice(sp, this.o.voiceName);
        if (voice) u.voice = voice;
        speechSynthesis.speak(u);
      } catch (e) { /* 無語音 */ }
    }
    show(i) {
      const { script, analysis, client, style } = this.o; const seg = script.segments[i];
      const sp = this.speakerOf(i);
      [...this.el.querySelectorAll(".prog i")].forEach((p, k) => { p.className = k < i ? "done" : k === i ? "now" : ""; p.querySelector("b").style.animationDuration = `${Math.max(3500, seg.text.length / 4 * 1000) / this.o.speed}ms`; });
      this.el.querySelector(".ctrl-time").textContent = `${i + 1} / ${script.segments.length}`;
      const sc = this.el.querySelector(".scene");
      sc.dataset.bg = style === "anime" ? BG[i] : "pro";
      if (style === "anime") {
        sfx(SFX[i]);
        sc.innerHTML = `<div class="act">${ACTS[i]}</div>
          <div class="cast"><div class="actor ${sp === "advisor" ? "on" : ""}">${advisor(sp === "advisor" ? "talk" : "")}<span>王理專</span></div>
          <div class="viz-card">${visual(seg, analysis, client)}</div>
          <div class="actor ${sp === "mascot" ? "on" : ""}">${mascot(`pose-${seg.mood}`)}<span>小華</span></div></div>
          <div class="bubble ${sp}"><b>${sp === "advisor" ? "王理專" : "小華"}</b><p class="typed"></p></div>${i === 3 ? '<div class="flash"></div>' : ""}`;
        if (i === 2 || i === 3) this.stage.classList.add("shake"), setTimeout(() => this.stage.classList.remove("shake"), 600);
      } else {
        sc.innerHTML = `<div class="pro-head"><span>${seg.n} / 6</span><b>${esc(seg.role)}</b></div>
          <div class="pro-body"><div class="viz-card">${visual(seg, analysis, client)}</div>${mascot(`pose-${seg.mood} side`)}</div>
          <div class="caption"><p class="typed"></p></div>`;
      }
      this.type(sc.querySelector(".typed"), seg.text);
      sc.querySelectorAll(".count").forEach(n => this.count(n));
      requestAnimationFrame(() => sc.querySelectorAll(".arc").forEach(a => a.setAttribute("stroke-dasharray", `${a.style.getPropertyValue("--d")} ${a.style.getPropertyValue("--c")}`)));
    }
    type(el, text) {
      let k = 0; const step = Math.max(1, Math.round(this.o.speed * 1.2));
      const tick = () => { if (!el.isConnected) return; k = Math.min(text.length, k + step); el.textContent = text.slice(0, k); if (k < text.length) setTimeout(tick, 230 / 4); };
      tick();
    }
    count(n) {
      const to = parseFloat(n.dataset.to), suf = n.dataset.suffix || ""; const t0 = performance.now(), D = 1100;
      const f = t => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); n.textContent = `${(to * e).toFixed(to % 1 ? 1 : 0)}${suf}`; if (p < 1 && n.isConnected) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }
    end() {
      this.playing = false; [...this.el.querySelectorAll(".prog i")].forEach(p => (p.className = "done"));
      this.el.querySelector(".scene").innerHTML = `<div class="endcard">${mascot("pose-joy big")}<div><b>謝謝收看</b><p>有任何問題，按下方按鈕就能找到 ${esc(this.o.advisorName || "王理專")}</p><small>本影片由 AI 輔助生成，內容經理專審核；數字由計算引擎產生，為示意試算，不構成投資建議。</small></div></div>`;
      this.el.querySelector('[data-c="toggle"]').textContent = "▶ 播放";
      this.i = -1; sfx("chime");
      if (this.o.onEnd) this.o.onEnd();
    }
  }

  function vhash(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); }

  /* 自動挑選最自然的中文語音：Edge 的 Natural／Online 語音優先 */
  function voices() { return window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^zh/i.test(v.lang)) : []; }
  function score(v, sp) {
    let s = 0; const n = v.name;
    if (/zh[-_]TW/i.test(v.lang)) s += 30; else if (/zh[-_]HK/i.test(v.lang)) s += 5; else s += 10;
    if (/Natural|Online|Neural/i.test(n)) s += 40;
    if (sp === "advisor") { if (/YunJhe|Yunxi|Yunyang|Zhiwei|男/i.test(n)) s += 25; }
    else { if (/HsiaoYu|HsiaoChen|Xiaoxiao|Xiaoyi|Meijia|美佳|曉/i.test(n)) s += 25; if (/HsiaoYu|Xiaoyi/i.test(n)) s += 8; }
    if (/Google/i.test(n)) s += 12;
    return s;
  }
  function pickVoice(sp, forced) {
    const vs = voices(); if (!vs.length) return null;
    if (forced && sp !== "advisor") { const f = vs.find(v => v.name === forced); if (f) return f; }
    return vs.slice().sort((a, b) => score(b, sp) - score(a, sp))[0];
  }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => document.dispatchEvent(new Event("voices-ready"));

  window.Video = { Player, mascot, advisor, voices, pickVoice, vhash };
})();
