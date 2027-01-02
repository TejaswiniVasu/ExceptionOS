import fs from "node:fs";
import { roles, agents, tools } from "./web/core.js";
const hosted = process.argv.includes("--public");
const hub = "https://tejaswinivasu.github.io/ExceptionOS";
const bases = hosted
  ? [
      hub,
      process.env.BROKER_URL || "https://exceptionos-brokerdesk-tv.pages.dev",
      process.env.VERIFY_URL || "https://exceptionos-verifyledger-tv.pages.dev",
    ]
  : null;
if (hosted && bases.some((b) => !b.startsWith("https://") || b.endsWith("/")))
  throw Error("Expected HTTPS bases without trailing slash");
export const origins =
  bases || roles.map((_, i) => "http://127.0.0.1:" + (4870 + i));
for (const [site, brand] of roles.entries()) {
  const dir = hosted
      ? ["docs/", "docs/brokerdesk/", "docs/verifyledger/"][site]
      : "dist/" + site + "/",
    name = brand.toLowerCase(),
    front_man = agents[site][0],
    names = tools[site],
    partners = site
      ? []
      : origins.slice(1).map((o, i) => o + "/" + roles[i + 1].toLowerCase());
  const write = (p, v) =>
    fs.writeFileSync(
      dir + p,
      typeof v === "string" ? v : JSON.stringify(v, null, 2),
    );
  fs.mkdirSync(dir + "bridge", { recursive: true });
  for (const [a, b] of [
    ["web", ""],
    ["vendor/runtime", "runtime"],
    ["vendor/action-bridge.html", "bridge/action-bridge.html"],
    ["node_modules/lucide/dist/umd/lucide.min.js", "icons.js"],
    [
      "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
      "font.woff2",
    ],
    ["node_modules/lucide/LICENSE", "ICON-LICENSE"],
    ["node_modules/@fontsource-variable/manrope/LICENSE", "FONT-LICENSE"],
  ])
    fs.cpSync(a, dir + b, { recursive: true });
  write(
    "config.js",
    `export const site=` +
      site +
      ",origins=" +
      JSON.stringify(origins) +
      ",hosted=" +
      hosted,
  );
  const peer = hosted && site === 0 ? "https://montbaga.github.io/agent-customs/agent_customs" : null;
  if (peer) {
    fs.copyFileSync("peer-inspector.js", dir + "peer-inspector.js");
    write("index.html", fs.readFileSync(dir + "index.html", "utf8")
      .replace("</body>", '<script type="module" src="peer-inspector.js"></script></body>'));
  }
  const description = [
      "Investigate financial evidence, compare periods and inspect approved procedures.",
      "Inspect insurance declarations and prepare clarification requests.",
      "Verify financial statements and review corrected evidence.",
    ][site],
    sample_queries = [
      ["Inspect case EX-1042", "Which policy applies to EX-1042?"],
      ["Get application EX-1042", "Prepare clarification for EX-1042"],
      ["Verify statement EX-1042", "Verify correction for EX-1042"],
    ][site],
    metadata = { description, sample_queries };
  write("agent-manifest.json", {
    brand,
    networks: [
      {
        name,
        front_man,
        hocon: "./" + name + ".network.json",
        ...metadata,
        tags: ["agentified-website"],
      },
    ],
    llm_router: hosted
      ? {
          base_url: "https://api.groq.com/openai/v1",
          byok_router: "https://api.groq.com/openai/v1",
          mock: false,
        }
      : {
          base_url: origins[site] + "/v1",
          publisher_funded: true,
          mock: false,
        },
    allowed_peers: [
      ...(peer ? [new URL(peer).origin] : []),
      ...new Set(
        (site ? [origins[0]] : origins.slice(1)).map((u) => new URL(u).origin),
      ),
    ],
    peer_policy: { mode: "closed", deny_origins: [] },
    actions: {
      version: 1,
      module: "./site-actions.js",
      bridge: "./bridge/action-bridge.html",
      agentTools: names,
    },
    theme: { primary: "#3454bf" },
  });
  write("bridge/agent-manifest.json", {
    networks: [{ name }],
    actions: { version: 1, module: "../site-actions.js" },
  });
  write("links.json", { version: 1, networks: { [name]: {} } });
  write(name + ".network.json", {
    metadata,
    llm_config: {
      model_name: hosted ? "openai/gpt-oss-120b" : "qwen2.5-0.5b-instruct",
    },
    max_steps: 9,
    link_labels: {...Object.fromEntries(partners.map((p, i) => [p, roles[i + 1]])), ...(peer ? {[peer]: "Agent Customs"} : {})},
    tools: agents[site]
      .map((agent, i) => ({
        name: agent,
        function: {
          description: i
            ? names[i].replaceAll("_", " ") + " for the requested case"
            : description,
          parameters: {
            type: "object",
            properties: {
              request: { type: "string", description: "Case and question" },
            },
            required: ["request"],
          },
        },
        instructions:
          "You are the " +
          agent +
          ". Detect the latest user language (English, Hindi, Kannada, Tamil, Telugu, Marathi or Bengali). Reply in that language and script unless explicitly asked otherwise. Preserve IDs and figures. Use context for follow-ups. Ground answers in tools. Use case EX-1042 by default. Never approve, transfer private information or change policy. Report missing evidence. Ask before contacting partners." + (peer ? " Use Agent Customs only for explicit public network inspection. Never send case details or user text. Only inspect https://tejaswinivasu.github.io/ExceptionOS/exceptionos." : ""),
        tools: i
          ? ["website_" + names[i]]
          : site
            ? names.map((n) => "website_" + n)
            : ["website_inspect_case", ...agents[0].slice(1), ...partners, ...(peer ? [peer] : [])],
      }))
      .concat(
        names.map((n) => ({ name: "website_" + n, toolbox: "website_" + n })),
      ),
  });
}

if (hosted) {
  fs.writeFileSync("docs/.nojekyll", "");
  for (const dir of ["brokerdesk", "verifyledger"])
    fs.writeFileSync(
      "docs/" + dir + "/_headers",
      "/*\n  Access-Control-Allow-Origin: *\n  Referrer-Policy: no-referrer\n",
    );
}
