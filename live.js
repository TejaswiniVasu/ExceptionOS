import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const i of [0, 1, 2]) {
    const p = await b.newPage();
    p.on("pageerror", (e) => console.error(e.message));
    let calls = 0;
    p.on("request", (r) => {
      if (r.method() === "POST") {
        const x = r.postDataJSON();
        console.log(
          i,
          ++calls,
          x.tools?.map((t) => t.function.name).join(","),
          x.messages?.at(-1)?.role,
          String(x.messages?.at(-1)?.content).slice(0, 165),
        );
      }
    });
    await p.goto("http://127.0.0.1:" + (4870 + i));
    await p.locator('aside [data-act="go:Assistant"]').click();
    await p
      .locator("#ns-input")
      .fill(
        [
          "Inspect case EX-1042",
          "Get application EX-1042",
          "Verify statement EX-1042",
        ][i],
      );
    await p.locator("#ns-send").click();
    await p.waitForTimeout(5500);
    console.log((await p.locator("#agent-app").innerText()).slice(-330));
    await p.screenshot({ path: "reports/agent" + i + ".png", fullPage: true });
    await p.close();
  }
} finally {
  await b.close();
}
