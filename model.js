import { getLlama, LlamaChatSession } from "node-llama-cpp";
let ready,
  queue = Promise.resolve();
async function load() {
  const llama = await getLlama({ gpu: false, build: "never" });
  const model = await llama.loadModel({ modelPath: "models/qwen.gguf" });
  const ctx = await model.createContext({ contextSize: 2048, threads: 4 });
  return { llama, ctx };
}
export function infer(prompt, options) {
  const task = queue.then(async () => {
    const { llama, ctx } = await (ready ??= load());
    const sequence = ctx.getSequence();
    try {
      const session = new LlamaChatSession({
        contextSequence: sequence,
        systemPrompt:
          "You are a concise insurance operations assistant. Only use provided facts. Never decide coverage.",
      });
      const grammar = options
        ? await llama.createGrammarForJsonSchema({
            type: "object",
            properties: { action: { enum: options } },
            required: ["action"],
          })
        : undefined;
      const response = await session.prompt(prompt.slice(-2600), {
        grammar,
        maxTokens: options ? 65 : 84,
        temperature: 0,
        repeatPenalty: { lastTokens: 32, penalty: 1.08 },
      });
      return options ? JSON.parse(response).action : response.trim();
    } finally {
      sequence.dispose();
    }
  });
  queue = task.catch(() => {});
  return task;
}

import { inr, year } from "./web/core.js";
export async function brief(reason) {
  const safe = /matches FY/.test(reason)
    ? [
        "Compare the replacement against the original declaration before sign-off.",
        "Review the matching statement and record the supervisor decision.",
      ]
    : /Different reporting/.test(reason)
      ? [
          "Request a statement covering the declared fiscal year.",
          "Check the reporting window before comparing the two amounts.",
        ]
      : [
          "Check the source references and flag any missing evidence.",
          "Review the source records. Escalate any unresolved discrepancy.",
        ];
  return await infer(
    "Select the most useful document review note for this finding: " + reason,
    safe,
  );
}
function grounded(raw) {
  let a;
  try {
    a = JSON.parse(raw);
  } catch {
    return raw.slice(0, 1200);
  }
  const v = a?.result ?? a;
  if (typeof v?.source === "object")
    return String(
      v.text ||
        v.answer ||
        v.message?.text ||
        v.message ||
        v.content ||
        JSON.stringify(v),
    ).slice(0, 1600);
  if (typeof v?.source === "string")
    return [
      v.id + " · " + v.source,
      "Revenue: " + inr(v.amount) + " INR",
      year(v.period),
      v.expired ? "Expired" : "",
      v.conflict ? "Conflicting evidence" : "",
      v.verified ? "Verified replacement" : "",
      v.duplicate ? "Duplicate" : "",
      v.identityMatch === false ? "Name mismatch" : "",
      v.addressMatch === false ? "Address mismatch" : "",
    ]
      .filter(Boolean)
      .join("  \n");
  if (v?.name && v.id)
    return [
      v.name,
      v.id,
      v.status,
      v.evidence
        ?.filter(Boolean)
        .map(
          (x) => x.source + " · " + inr(x.amount) + " INR · " + year(x.period),
        )
        .join(" / ") ||
        "No evidence collected. Use Investigate to request partner records.",
    ].join("  \n");
  return (
    v?.reason ||
    v?.request ||
    v?.guideline ||
    v?.draft ||
    v?.response ||
    JSON.stringify(v).slice(0, 1200)
  );
}
export async function chat({ messages, tools = [] }, res) {
  const question = String(
    messages.findLast((m) => m.role === "user")?.content || "",
  ).slice(-420);
  const last = messages.at(-1),
    id = question.match(/EX-\d{4}/i)?.[0].toUpperCase() || "EX-1042";
  let delta;
  if (last.role !== "tool" && tools.length) {
    const funcs = tools
      .map((t) => t.function)
      .filter((f) => f?.name !== "render_cruse");
    const names = funcs.map((f) => f.name);
    const match = [
      [/brokerdesk|broker|application/i, "brokerdesk"],
      [/verifyledger|statement|verification/i, "verifyledger"],
      [/procedure|policy|guideline/i, "policy_specialist"],
      [/compare|discrepancy/i, "discrepancy_analyst"],
      [/propos|learn/i, "learning_agent"],
      [/eligib|quality/i, "quality_reviewer"],
      [/inspect|case|status/i, "website_inspect_case"],
      [/clarif/i, "website_request_clarification"],
      [/application/i, "website_get_application"],
      [/correct|replacement/i, "website_verify_correction"],
      [/statement/i, "website_verify_statement"],
    ].find(([re, n]) => names.includes(n) && re.test(question));
    const choices = match
      ? [match[1]]
      : names.filter((n) => !["brokerdesk", "verifyledger"].includes(n));
    const chosen = await infer(
      "Select one available action for " +
        question +
        " Options: " +
        choices.join(", "),
      choices,
    );
    const f = funcs.find((x) => x.name === chosen);
    const args = Object.fromEntries(
      Object.keys(f.parameters?.properties || {})
        .filter((k) => ["id", "request", "message", "query"].includes(k))
        .map((k) => [k, k === "id" ? id : question]),
    );
    delta = {
      tool_calls: [
        {
          index: 0,
          id: "call_" + Date.now(),
          type: "function",
          function: { name: f.name, arguments: JSON.stringify(args) },
        },
      ],
    };
  } else {
    const facts = String(last.content || "");
    delta = {
      content:
        last.role === "tool"
          ? grounded(facts)
          : "Choose a case or request a specific document.",
    };
  }
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-store",
  });
  for (const [part, finish] of [
    [delta, null],
    [{}, delta.content ? "stop" : "tool_calls"],
  ])
    res.write(
      "data: " +
        JSON.stringify({
          choices: [{ index: 0, delta: part, finish_reason: finish }],
        }) +
        "\n\n",
    );
  res.end("data: [DONE]\n\n");
}
