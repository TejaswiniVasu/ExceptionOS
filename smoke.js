import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
fs.mkdirSync("reports", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  acceptDownloads: true,
});
let errors = [],
  external = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("request", (r) => {
  if (
    !r.url().startsWith("http://127.0.0.1:487") &&
    !r.url().startsWith("data:")
  )
    external.push(r.url());
});
p.setDefaultTimeout(13000);
const click = async (...args) => {
  for (const a of args)
    await p
      .locator('[data-act="' + a + '"]:visible')
      .first()
      .click();
};
const expect = async (s) =>
  p.locator("#workspace").getByText(s, { exact: false }).first().waitFor();
const shot = async (name) =>
  p.screenshot({ path: "reports/" + name + ".png", fullPage: true });
try {
  await p.goto("http://127.0.0.1:4870/");
  await expect("Runtime ready");
  await shot("home");
  await click("case:EX-1042", "investigate", "no");
  await expect("Permission declined");
  await click("investigate", "yes");
  await expect("Request clarification");
  await click("brief");
  await expect("Draft generated");
  await click("correct");
  await p.locator("dialog select").selectOption({ index: 2 });
  await click("yes");
  await expect("Approve resolution");
  await shot("investigation");
  await click("approve", "yes", "go:Procedures", "rule", "yes");
  await expect("Active · v1");
  await click("go:Investigation", "case:EX-1043", "investigate", "yes");
  await expect("Procedure reused");
  await p.locator("summary").first().click();
  await click("sim:conflict");
  assert.match(await p.locator("#simulation").innerText(), /Review/);
  await click("go:Procedures", "rule", "yes", "go:Investigation");
  await expect("Procedure changed");
  await click(
    "go:Procedures",
    "rollback",
    "yes",
    "go:Investigation",
    "case:EX-1044",
    "investigate",
    "yes",
  );
  await expect("Same financial year");
  assert.equal(await p.locator("[data-act=approve]").count(), 0);
  await click(
    "go:Settings",
    "toggle:2",
    "go:Investigation",
    "investigate",
    "yes",
  );
  await expect("Evidence unavailable");
  await click("go:Settings", "toggle:2", "go:Analytics");
  await expect("60 / 60");
  await click("go:Replay lab", "play");
  await p.waitForTimeout(600);
  const download = p.waitForEvent("download");
  await click("export");
  assert.equal((await download).suggestedFilename(), "EX-1044.json");
  await p.setViewportSize({ width: 390, height: 844 });
  for (let i of [0, 1, 2]) {
    await p.goto("http://127.0.0.1:" + (4870 + i));
    await expect("Runtime ready");
    await shot("mobile" + i);
    assert.ok(
      await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
    );
    if (i) {
      await click("case:EX-1042");
      await expect(i === 1 ? "Declaration" : "Replacement");
    }
  }
  await p.goto("http://127.0.0.1:4870/");
  await click("go:Settings", "reset", "yes");
  await expect("Operations overview");
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(
    "PASS consent, live bridges, Qwen note, decisions, reuse, suspension, rollback, negative control, outage, 60 scenarios, trace export, mobile sites, reset, local traffic only",
  );
} finally {
  await browser.close();
}
