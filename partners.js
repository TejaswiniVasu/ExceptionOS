import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [q, token] of [
    ["Ask BrokerDesk for application EX-1042", "APP-1042"],
    ["Ask VerifyLedger for statement EX-1042", "FIN-1042"],
    ["What policy applies to EX-1042?", "Compare different fiscal years"],
    ["Compare evidence EX-1042", "missing"],
    ["Propose a rule for EX-1042", "Compare different fiscal years"],
    ["Check eligibility EX-1042", "missing"],
  ]) {
    const p = await b.newPage();
    p.setDefaultTimeout(14000);
    p.on("request", (r) => {
      if (
        r.method() === "POST" &&
        r.postDataJSON().messages?.at(-1)?.role === "tool"
      )
        console.log(
          String(r.postDataJSON().messages.at(-1).content).slice(0, 230),
        );
    });
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto("http://127.0.0.1:4870/");
    await p.locator('#nav [data-act="go:Assistant"]').click();
    await p.locator("#ns-input").fill(q);
    await p.locator("#ns-send").click();
    if (q.startsWith("Ask"))
      await p
        .getByRole("button", { name: "Allow", exact: true })
        .first()
        .click();
    try {
      await p
        .locator("#agent-app")
        .getByText(token, { exact: false })
        .first()
        .waitFor();
      console.log("OK", q);
    } catch (e) {
      console.log((await p.locator("#agent-app").innerText()).slice(-900));
      throw e;
    }
    await p.close();
  }
} finally {
  await b.close();
}
