const test = require("node:test");
const assert = require("node:assert");
const { translate } = require("../skills/kouyu-translator/scripts/kouyu.js");

test("遊戲口語：卡頓、穿模、沒聲音、不要動原來的", () => {
  const r = translate("那個保安走過來的時候畫面一卡一卡的，他直接穿過鐵閘了，聲音也沒了，不要動我原來的巡邏路線");
  const terms = r.hits.map((h) => h.term).join(" ");
  assert.match(terms, /幀率下降/);
  assert.match(terms, /穿模/);
  assert.match(terms, /音頻沒播放/);
  assert.ok(r.donts.some((d) => d.includes("不要動我原來的巡邏路線")));
});

test("簡體一樣聽得懂", () => {
  const r = translate("画面一卡一卡的，他直接穿过去了，没声音");
  assert.strictEqual(r.hits.length, 3);
});

test("粵語口語：冇聲、撳唔到", () => {
  const r = translate("冇聲啊，個掣撳唔到");
  const terms = r.hits.map((h) => h.term).join(" ");
  assert.match(terms, /音頻沒播放/);
  assert.match(terms, /點擊區域/);
});

test("清楚的需求不亂翻", () => {
  const r = translate("把標題改成紅色");
  assert.strictEqual(r.hits.length, 0);
  assert.strictEqual(r.donts.length, 0);
});
