/* 產生熱情開朗的預錄配音（Microsoft Edge 台灣中文神經語音）
 * 需求：Node 18+、Python 3、pip install edge-tts（需可連線 speech.platform.bing.com）
 * 用法：node tools/gen_voice.cjs
 * 產出：assets/voice/*.mp3 與 assets/voice/manifest.js；播放器會自動優先播放這些檔案，
 *       講稿被修改過的段落則自動改用瀏覽器語音。
 */
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
const ROOT = path.resolve(__dirname, "..");
const ctx = { window: {}, document: { dispatchEvent() {}, addEventListener() {} }, console, Date, Math, JSON };
ctx.window.document = ctx.document; vm.createContext(ctx);
["js/data.js", "js/engine.js", "js/ai.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx));
const { RADAR_DATA: D, Engine: E, AI } = ctx.window;

const VOICES = {
  mascot: { voice: "zh-TW-HsiaoYuNeural", rate: "+12%", pitch: "+12Hz" },   // 小華：活潑開朗
  advisor: { voice: "zh-TW-YunJheNeural", rate: "+6%", pitch: "+2Hz" }       // 理專：親切穩重
};
const vhash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); };

const texts = new Map();
const add = (sp, text) => texts.set(vhash(`${sp}|${text}`), { sp, text });
D.clients.forEach(c => {
  if (c.consent.status !== "有效") return;
  c.events.forEach(ev => {
    const a = E.analyze(c, ev);
    const variants = [AI.generateScript(c, a, { v: 1 }), AI.generateScript(c, a, { v: 2 })];
    const lively = AI.generateScript(c, a, { v: 2 }); lively.segments.forEach(s => (s.text = AI.applyHint("lively", s, c)));
    variants.push(lively);
    variants.forEach(sc => sc.segments.forEach(s => { add("mascot", s.text); if (s.n === 1 || s.n === 6) add("advisor", s.text); }));
  });
});

const OUT = path.join(ROOT, "assets/voice"); fs.mkdirSync(OUT, { recursive: true });
const manifest = {}; let n = 0;
for (const [key, { sp, text }] of texts) {
  const file = `${key}.mp3`, v = VOICES[sp];
  if (!fs.existsSync(path.join(OUT, file))) {
    execFileSync("edge-tts", ["--voice", v.voice, `--rate=${v.rate}`, `--pitch=${v.pitch}`, "--text", text, "--write-media", path.join(OUT, file)], { stdio: "inherit" });
  }
  manifest[`${key}`] = file; n++;
  process.stdout.write(`\r已產生 ${n}/${texts.size}`);
}
fs.writeFileSync(path.join(OUT, "manifest.js"), `/* 預先產生的配音檔對照表：由 tools/gen_voice.cjs 產生 */\nwindow.VOICE_MANIFEST = ${JSON.stringify(manifest, null, 0)};\n`);
console.log(`\n完成：${n} 段配音，manifest 已更新`);
