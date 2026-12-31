import test from "node:test";
import assert from "node:assert/strict";
import {
  cases,
  evaluate,
  declaration,
  statement,
  correction,
  benchmark,
} from "./web/core.js";
const x = cases[0],
  a = declaration(x),
  b = statement(x),
  c = correction(x),
  rule = { active: true, version: 2 };
test("60 independent case IDs and expected evidence outcomes", () => {
  assert.equal(new Set(cases.map((x) => x.id)).size, 60);
  assert.ok(benchmark().every((t) => t.pass));
});
test("verified correction allows review only", () => {
  assert.equal(evaluate(a, b, c, rule).status, "Ready");
  assert.equal(evaluate(a, b, c, rule).rule, 2);
  assert.ok(!evaluate(a, b, c, { active: false }).rule);
});
for (const [why, change] of Object.entries({
  conflict: { conflict: true },
  expired: { expired: true },
  name: { identityMatch: false },
  address: { addressMatch: false },
  missing: { amount: null },
  sameYear: { period: 2026 },
  wrongCase: { id: "EX-1043" },
}))
  test(why, () =>
    assert.equal(evaluate(a, { ...b, ...change }, c, rule).status, "Review"),
  );
for (const change of [
  { amount: 1 },
  { period: 2019 },
  { verified: false },
  { id: "EX-1050" },
])
  test("invalid correction " + JSON.stringify(change), () =>
    assert.equal(evaluate(a, b, { ...c, ...change }, rule).status, "Review"),
  );

import {detect,answer,hint} from './web/conversation.js'
test('language switching retains the case and uses native replies',()=>{
 const samples=['What is wrong?','क्या अंतर है?','ಸಮಸ್ಯೆ ಏನು?','என்ன பிரச்சனை?','ఏంటి సమస్య?','फरक काय आहे?','সমস্যা কি?']
 for(const [i,q] of samples.entries()){
   assert.equal(detect(q),i)
   const reply=answer(i,hint(q),[a,b])
   assert.match(reply,/2025/)
   assert.match(reply,/2024/)
   assert.equal(detect(reply,i),i)
   assert.doesNotMatch(answer(i,'compare',null),/2025/)
 }
 assert.equal(detect('अब आगे क्या करें?',2),1)
 assert.equal(detect('EX-1042?',5),5)
 assert.equal(detect('Which year?',5),0)
 assert.match(answer(0,'next',[a,b,c]),/supervisor/)
 const other=cases[2]
 assert.match(answer(0,'next',[declaration(other),statement(other)]),/Escalate/)
})
