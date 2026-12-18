#!/usr/bin/env node
// 口語翻譯機離線版：中文口語 -> 清楚需求。
// 純詞表 + 同義詞匹配，零依賴。真正的語義理解在 skill 層（大模型），
// 這個 CLI 是快速預覽：你說的哪句會被翻成什麼術語。
// 下一版規劃：用小型中文 embedding 模型（bge-small-zh-v1.5）做語義匹配，
// 不用把每種說法都寫進詞表。

const GLOSSARY = [
{ say: ["一卡一卡", "一頓一頓", "一顿一顿", "卡死了", "卡到爆", "很卡", "好卡", "一格格", "咁窒", "窒下窒下"], term: "幀率下降 frame drops", explain: "畫面不流暢，先查性能瓶頸", word: "幀率——一秒畫多少張畫面，低了就一卡一卡"},
{ say: ["閃一下", "闪一下", "一閃一閃", "一闪一闪", "閃爍", "闪烁"], term: "畫面閃爍 flicker", explain: "查渲染或資源加載時機", word: "閃爍 flicker——畫面快速明暗交替"},
{ say: ["穿過去了", "穿过去了", "穿牆", "穿墙", "穿模", "直接穿過", "直接穿过", "穿過道", "穿过道", "直情穿過"], term: "穿模，碰撞體沒生效", explain: "補上或修好碰撞體 collision", word: "穿模——模型直接穿過牆或門，碰撞沒生效"},
{ say: ["點不到", "点不到", "按了沒反應", "按了没反应", "點了沒用", "点了没用", "撳唔到"], term: "點擊區域太小或 pointer events 被擋", explain: "放大點擊區域，查有沒有透明層擋住", word: "點擊區域 hit area——手指真正能點到的範圍"},
{ say: ["沒聲音", "没声音", "完全沒聲音", "完全没声音", "冇聲", "无声", "無聲", "聲音沒了", "声音没了", "聲音也沒", "声音也没", "沒聲了", "没声了", "冇埋", "連聲都冇", "连声都没"], term: "音頻沒播放", explain: "不是音量小，是根本沒播：查加載和自動播放限制", word: "自動播放限制——瀏覽器不讓網頁沒經用戶點擊就出聲"},
{ say: ["走太快", "太飄", "太飘", "滑來滑去", "滑来滑去"], term: "移動速度/加速度過高", explain: "降速，加慣性和阻尼", word: "阻尼 damping——讓移動慢慢停下而不是滑出去"},
{ say: ["打他沒感覺", "打他没感觉", "打擊感", "打击感", "沒手感", "没手感"], term: "缺打擊反饋", explain: "加頓幀 hit-stop、震屏、音效、受擊動畫", word: "頓幀 hit-stop——打中瞬間畫面停幾幀，手感就出來了"},
{ say: ["越來越多", "越来越多", "刷不完", "一直刷"], term: "生成速率遞增 spawn rate scaling", explain: "隨時間提高生成數量或頻率", word: "生成速率 spawn rate——敵人或物件出現的快慢"},
{ say: ["跳來跳去", "跳来跳去", "版面跳", "頁面跳", "页面跳"], term: "佈局偏移 layout shift (CLS)", explain: "給圖片和字體預留空間", word: "佈局偏移 CLS——頁面載入時東西跳來跳去的程度"},
{ say: ["一直轉圈", "一直转圈", "轉不停", "转不停", "加載不出來", "加载不出来"], term: "請求掛起，缺超時處理", explain: "加 timeout 和錯誤提示", word: "超時 timeout——等太久就放棄並告訴用戶"},
{ say: ["重新登錄", "重新登录", "老是讓我登", "老是让我登", "被踢下線", "被踢下线"], term: "會話過期 session expiry", explain: "延長會話或靜默刷新令牌", word: "會話 session——網站記得你登錄著的那段時間"},
{ say: ["手機上看著怪", "手机上看着怪", "手機版怪", "手机版怪", "擠在一起", "挤在一起"], term: "響應式佈局問題", explain: "先看小屏幕寬度下的排版", word: "響應式 responsive——版面跟著屏幕大小變"},
{ say: ["記住結果", "记住结果", "每次都重新算", "每次都重新算"], term: "緩存 caching", explain: "把算好的結果存起來重用", word: "緩存 cache——把結果先存好，下次直接拿"},
{ say: ["每天自動", "每天自动", "定時弄", "定时弄", "半夜自己跑"], term: "定時任務 cron", explain: "排程自動執行", word: "定時任務 cron——到點自己跑的任務"},
{ say: ["只有管理員", "只有管理员", "別人不能看", "别人不能看", "唔好俾人睇"], term: "權限控制 role-based access control", explain: "按角色決定誰能看什麼", word: "權限控制——誰能看、誰能改的規則"},
{ say: ["我這邊好好的", "我这边好好的", "線上不行", "线上不行", "上線就壞", "上线就坏"], term: "環境不一致 dev vs prod", explain: "查本地和線上的配置差異", word: "環境 environment——本地和線上是兩個不同的地方"},
{ say: ["亂編", "乱编", "胡說八道", "胡说八道", "瞎編", "瞎编"], term: "幻覺 hallucination", explain: "讓 AI 基於來源回答並引用出處", word: "幻覺——AI 一本正經編不存在的東西"},
{ say: ["忘了前面", "忘記前面", "忘记前面", "唔記得之前"], term: "上下文窗口 / 對話記憶問題", explain: "把重要信息寫進持久文件", word: "上下文窗口——AI 一次能記住的對話長度"},
{ say: ["每次都要重新說", "每次都要重新说", "每次都要重新講", "每次都要重新讲"], term: "需要持久指令", explain: "寫進記憶文件或項目說明，不用每次重講", word: "持久指令——寫一次，以後每次自動生效的說明"},
{ say: ["嚇人一點", "吓人一点", "恐怖一點", "恐怖一点", "唔夠恐怖"], term: "恐怖氛圍加強（先確認嚇法）", explain: "音效、光線、節奏、出現時機，不要亂加跳臉", word: "跳臉 jumpscare——突然一張臉彈出來嚇人"},
{ say: ["高級一點", "高级一点", "唔好咁土"], term: "視覺層級與留白（這是猜的）", explain: "字體、間距、配色克制，先確認方向", word: "視覺層級——眼睛先看哪裡、後看哪裡的安排"},
];

const FILLER = ["那個", "那个", "就是", "反正", "兄弟們", "兄弟们", "你懂吧", "然後然後", "然后然后", "啊這", "啊这"];
const NEGATION = /(不要|別|别|唔好|不准|禁止)([^，。,.！!？?]*)/g;

function translate(text) {
const input = String(text || "").trim();
const hits = [];
for (const entry of GLOSSARY) {
const matched = entry.say.find((phrase) => input.includes(phrase));
if (matched) hits.push({ matched, term: entry.term, explain: entry.explain, word: entry.word});
}
const donts = [];
for (const m of input.matchAll(NEGATION)) {
const clause = (m[1] + m[2]).trim();
if (clause.length > 2) donts.push(clause);
}
const fillerCount = FILLER.reduce((n, f) => n + input.split(f).length - 1, 0);
return { input, hits, donts, fillerCount};
}

function render(result) {
const lines = [""];
if (result.hits.length === 0 && result.donts.length === 0) {
lines.push("詞表裡沒匹配到——這句要靠大模型語義理解，裝上 skill 讓 agent 翻。");
return lines.join("\n");
}
if (result.hits.length) {
lines.push("要做：");
for (const h of result.hits) lines.push(`- 「${h.matched}」→ ${h.term}：${h.explain}`);
}
if (result.donts.length) {
lines.push("不要：");
for (const d of result.donts) lines.push(`- ${d}`);
}
if (result.fillerCount) lines.push(`（填充詞 ${result.fillerCount} 個，已扔掉，需求一條沒丟）`);
if (result.hits.length) lines.push(`今天學一個詞：${result.hits[0].word}`);
return lines.join("\n");
}

function glossaryMarkdown() {
const rows = GLOSSARY.map((e) => `| ${e.say[0]} | ${e.term} | ${e.explain} |`).join("\n");
return `# 中文口語詞表\n\n| 用戶說 | 你聽到的 | 怎麼做 |\n|---|---|---|\n${rows}\n`;
}

if (require.main === module) {
const args = process.argv.slice(2);
if (args.includes("--glossary")) {
process.stdout.write(glossaryMarkdown());
} else {
const text = args.filter((a) => a!== "--json").join(" ");
const read = (input) => {
const result = translate(input);
process.stdout.write((args.includes("--json")? JSON.stringify(result, null, 2): render(result)) + "\n");
};
if (text) read(text);
else {
let buf = "";
process.stdin.on("data", (d) => (buf += d));
process.stdin.on("end", () => read(buf));
}
}
}

module.exports = { translate, render, glossaryMarkdown, GLOSSARY};
