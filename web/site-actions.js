import {
  get,
  declaration,
  statement,
  correction,
  tools,
  ruleText,
  evaluate,
} from "./core.js";
import { site, origins } from "./config.js";
export function lookup(name, id) {
  const x = get(id);
  if (!x) return { error: "Unknown case" };
  if (name === "get_application") return declaration(x);
  if (name === "verify_statement") return statement(x);
  if (name === "verify_correction") return correction(x);
  if (name === "request_clarification")
    return {
      id,
      request:
        "Request a matching financial statement for FY 2025–26. No message sent.",
    };
  const memory = JSON.parse(localStorage.getItem("exception-v1") || "{}"),
    r = memory.rows?.[id] || {};
  if (memory.rule?.expires <= Date.now() && memory.rule?.active)
    memory.rule.active = false;
  if (name === "find_policy")
    return { guideline: ruleText, approved: memory.rule?.active || false };
  if (name === "inspect_case")
    return {
      id,
      name: x.name,
      status: r.status || "Open",
      evidence: r.evidence || null,
    };
  if (name === "propose_rule")
    return { draft: ruleText, requiresSupervisor: true };
  return evaluate(
    r.evidence?.[0],
    r.evidence?.[1],
    r.evidence?.[2],
    memory.rule,
  );
}
export function registerActions(registry) {
  for (const name of tools[site])
    registry.register({
      name,
      description:
        name.replaceAll("_", " ") +
        " for one synthetic case. Use EX-1042 by default. Read only.",
      effect: "read",
      ...(location.pathname.includes("/bridge/")
        ? {
            availability: "bridge",
            callerOrigins: [new URL(origins[0]).origin],
          }
        : {}),
      inputSchema: {
        type: "object",
        properties: {
          id: { type: "string", description: "Case ID e.g. EX-1042" },
        },
        required: ["id"],
        additionalProperties: false,
      },
      execute: ({ id }) => lookup(name, id),
    });
}
