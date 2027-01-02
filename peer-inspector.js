import { ActionBridgeClient } from "./runtime/action-transport.js";

const peer = "https://montbaga.github.io/agent-customs/";
const action = "inspect_agent_network";
export function inspector(network) {
  const host = document.createElement("section");
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
  :host{display:block;margin:16px clamp(12px,3vw,44px);font:14px/1.55 system-ui;color:#eaf5ff}
  details{background:#10273a;border:1px solid #316073;border-radius:17px;padding:15px 20px}
  summary{cursor:pointer;font-weight:650} summary span{color:#74ecd0;padding-right:14px}
  p{margin:12px 0;color:#d1e2ec}code,output{overflow-wrap:anywhere}a{color:#85eada}
  button{padding:11px 17px;background:#94f4db;color:#092b35;border:none;border-radius:10px;font:inherit;font-weight:700;cursor:pointer}
  button:disabled{opacity:.65}output{display:block;margin-top:10px;white-space:pre-line}
  </style>
  <details><summary><span>Cross-team check</span> Inspect ExceptionOS with Agent Customs</summary>
  <p>Send this public network URL to <a href="${peer}" target="_blank" rel="noreferrer">Agent Customs</a>, a separate project on the <a href="https://worldwideagenticweb.org/connections-map/" target="_blank" rel="noreferrer">Connections Map</a>.</p>
  <code></code><p>Only the fixed URL and the shallow inspection setting are passed to the read-only tool. Your browser also makes a normal connection to the peer. No case, chat, or API key is included in the request. No AI credits required.</p>
  <button type="button">Allow one inspection</button>
  <output role="status">Optional. This report cannot authorize any action.</output></details>`;
  root.querySelector("code").textContent = network;
  const btn = root.querySelector("button"),
    out = root.querySelector("output");
  btn.onclick = async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    out.textContent = "Connecting to Agent Customs…";
    const client = new ActionBridgeClient(
      peer + "bridge/action-bridge.html",
      "Agent Customs",
    );
    let timer;
    try {
      const run = async () => {
        await client.connect();
        const catalog = await client.request("catalog");
        if (
          !Array.isArray(catalog) ||
          !catalog.some((x) => x.name === action && x.effect === "read")
        )
          throw Error();
        out.textContent = "Inspecting the public network…";
        return client.request("execute", {
          name: action,
          args: { url: network, deep: false },
          requestId: crypto.randomUUID(),
        });
      };
      const result = await Promise.race([
        run(),
        new Promise((_, reject) => {
          timer = setTimeout(reject, 35000);
        }),
      ]);
      const r = result?.report;
      if (
        !result?.ok ||
        r?.network !== network ||
        r.deepCheck !== false ||
        r.protocol !== "open-agentic-web" ||
        !/^\w{8,64}$/.test(r.fingerprint) ||
        typeof r.verdict !== "string" ||
        typeof r.conformance !== "string"
      )
        throw Error();
      out.textContent =
        "Agent Customs · " +
        r.verdict.slice(0, 40) +
        " · " +
        r.conformance.slice(0, 80) +
        "\nNetwork fingerprint " +
        r.fingerprint +
        " · " +
        new Date().toISOString() +
        "\nPeer report only. No approval or official certification.";
    } catch {
      out.textContent =
        "No verified report. The peer may be unavailable or the response did not match. No approval was granted.";
    } finally {
      clearTimeout(timer);
      client.dispose();
      btn.disabled = false;
    }
  };
  return host;
}

document.querySelector("#bar").after(inspector("https://tejaswinivasu.github.io/ExceptionOS/exceptionos"));
