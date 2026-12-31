import { site, origins, hosted } from "./config.js";
import {
  cases,
  roles,
  agents,
  tools,
  types,
  get,
  inr,
  year,
  evaluate,
  benchmark,
  ruleText,
  languages,
} from "./core.js";
import { lookup } from "./site-actions.js";
import { ActionBridgeClient } from "./runtime/action-transport.js";
import { boot } from "./runtime/index.js";
const $ = (s) => document.querySelector(s),
  el = $("#workspace"),
  modal = $("#modal"),
  key = "exception-v1",
  brand = roles[site];
document.title = brand + " · Evidence workspace";
document.body.dataset.site = site;
let db = JSON.parse(localStorage.getItem(key) || "null") || {
    rows: {},
    rule: { version: 0, active: false },
    history: [],
    offline: [],
    lang: "English",
  },
  page = "Overview",
  id = "EX-1042",
  busy = false,
  stage = "",
  query = "",
  filter = "All",
  runtime = "Starting",
  timer,
  partnerState = ["Checking", "Checking", "Checking"];
const liveEvents = [];
import {detect,labels,answer,hint} from './conversation.js'
const chats=new Map()
function caseChat(){
 const panel=document.createElement('section')
 panel.className='panel caseChat'
 panel.innerHTML='<div class="spread"><h2>Case conversation · '+id+'</h2><select aria-label="Reply language"><option value="-1">Auto detect</option>'+labels.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></div><small>'+labels.join('  ·  ')+'</small><div role="log"></div><form class="actions"><input required maxlength="320" placeholder="Ask about the difference, years, amounts or next step" aria-label="Case question"><button>Ask</button></form><small class="mode"></small>'
 const log=panel.querySelector('[role=log]'),input=panel.querySelector('input'),mode=panel.querySelector('.mode'),key=id
 if(!chats.has(key))chats.set(key,{turns:[],lang:0})
 const state=chats.get(key)
 function show(){
  log.replaceChildren()
  for(const txt of state.turns){const box=document.createElement('div');box.textContent=txt;log.append(box)}
  log.scrollTop=log.scrollHeight
 }
 show()
 mode.textContent=hosted?'Offline case guide · For open questions use the network assistant.':'Local AI · Read only · Synthetic cases'
 panel.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const q=input.value.trim()
  if(!q||input.disabled)return
  const manual=Number(panel.querySelector('select').value)
  const lang=state.lang=manual<0?detect(q,state.lang):manual
  state.turns.push(q);input.value='';input.disabled=true;show()
  let intent=hint(q)
  mode.textContent='Reading case…'
  let engine='Offline guide'
  if(!hosted)try{
   const res=await fetch('/intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q,previous:state.turns.at(-3),lang}),signal:AbortSignal.timeout(25000)})
   if(!res.ok)throw Error()
   intent=(await res.json()).intent;engine='Local AI'
  }catch{}
  state.turns.push(labels[lang]+'  ·  '+engine+'\n'+answer(lang,intent,db.rows[key]?.evidence))
  state.turns=state.turns.slice(-16);show();input.disabled=false;input.focus()
  mode.textContent='Read only · '+key
 }
 return panel
}

function expire() {
  if (db.rule.active && db.rule.expires && Date.now() >= db.rule.expires) {
    db.rule = { version: db.rule.version + 1, active: false };
    db.history.push({
      ...db.rule,
      source: "System",
      at: new Date().toISOString(),
      label: "Expired",
      detail: "Renewal requires review.",
    });
    for (const r of Object.values(db.rows))
      if (r.applied && r.status === "Ready") {
        r.status = "Review";
        r.applied = null;
      }
    localStorage.setItem(key, JSON.stringify(db));
  }
}
expire();
const save = () => localStorage.setItem(key, JSON.stringify(db)),
  row = (k = id) => (db.rows[k] ??= { status: "Open", events: [] }),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const icon = (n) => '<i data-lucide="' + n + '"></i>',
  btn = (label, act, i = "", cl = "") =>
    `<button class="${cl}" data-act="${act}">${i ? icon(i) : ""}${label}</button>`,
  pill = (v, c = "") => `<span class="pill ${c}">${v}</span>`,
  badge = (v) =>
    pill(
      v,
      {
        Resolved: "green",
        Matched: "green",
        Ready: "purple",
        Review: "amber",
        Escalated: "red",
        Rejected: "red",
      }[v],
    ),
  stamp = () => new Date().toISOString();
function log(r, label, detail = "", source = brand) {
  r.events.push({ at: stamp(), source, label, detail });
  save();
}
const pages = site
  ? {
      Overview: "layout-dashboard",
      Records: "files",
      Network: "network",
      Assistant: "sparkles",
    }
  : {
      Overview: "layout-dashboard",
      "Case inbox": "inbox",
      Investigation: "scan-search",
      Network: "network",
      Procedures: "book-open-check",
      Approvals: "list-checks",
      Analytics: "chart-no-axes-combined",
      "Replay lab": "history",
      Assistant: "sparkles",
      Settings: "settings-2",
    };
function nav() {
  $("#nav").innerHTML =
    `<div class="brand"><div class="logo">${icon("layers-3")}</div>${brand}</div><small>Workspace</small>` +
    Object.entries(pages)
      .map(([p, i]) => btn(p, "go:" + p, i, page === p ? "on" : ""))
      .join("") +
    "<small>Partner sites</small>" +
    roles
      .map((r, i) =>
        site === i
          ? ""
          : `<a target="_blank" rel="noreferrer" href="${origins[i]}">${icon("arrow-up-right")} ${r}</a>`,
      )
      .join("") +
    `<div class="me"><div class="avatar">${site ? "OP" : "SV"}</div><div>${site ? "Operations" : "Supervisor"}<em>Demo workspace</em></div></div>`;
  $("#bar").innerHTML =
    `<div class="row"><strong>${brand}</strong> ${icon("chevron-right")} ${page}</div><div class="row"><span class="subtle">${pill("Synthetic data", "purple")}</span>${btn("Ask network", "go:Assistant", "sparkles")}</div>`;
}
const title = (v, sub, right = "") =>
  `<div class="spread"><div><h1>${v}</h1><p>${sub}</p></div>${right}</div>`;
const metrics = (arr) =>
  '<div class="metrics">' +
  arr
    .map(
      ([label, val, i]) =>
        `<div class="metric"><div class="row"><b>${val}</b><div class="icon">${icon(i)}</div></div><span>${label}</span></div>`,
    )
    .join("") +
  "</div>";
const list = (xs) =>
  xs
    .map(
      (x) =>
        `<button class="entry" data-act="case:${x.id}"><div class="icon ${x.type === 0 ? "amber" : ""}">${icon(x.type === 0 ? "calendar-clock" : "file-text")}</div><div class="info">${x.name}<em>${x.id} · ${site ? year(x.period) : types[x.type]}</em></div>${site ? "<b>" + inr(site === 1 ? x.amount : lookup("verify_statement", x.id).amount) + "</b>" : badge(row(x.id).status)}${icon("chevron-right")}</button>`,
    )
    .join("") || "<p>No matching records.</p>";
function network(full = false) {
  return (
    `<div class="panel"><div class="spread"><h2>Organization network</h2>${btn("Inspect", "go:Network", "", "flat")}</div>` +
    roles
      .map(
        (r, i) =>
          `` +
          (i ? '<div class="linkline"></div>' : "") +
          `<div class="node ${stage === r ? "busy" : ""}"><div class="icon ${["purple", "green", "amber"][i]}">${icon(["layers-3", "briefcase-business", "shield-check"][i])}</div><div class="info"><b>${r}</b><em>${db.offline.includes(i) ? "Paused" : partnerState[i]} · ${agents[i].length} agent${i ? "" : "s"}</em></div>${partnerState[i] === "Online" && !db.offline.includes(i) ? '<div class="lit"></div>' : icon("circle-dashed")}</div>` +
          (full
            ? `<div class="note"><a href="${origins[i]}/agent-manifest.json" target="_blank">Manifest ↗</a> · <a href="${origins[i]}/${r.toLowerCase()}.network.json" target="_blank">Network definition ↗</a><p>${agents[i].join(" · ").replaceAll("_", " ")}</p><span class="mono">${tools[i].join(" · ")}</span></div>`
            : ""),
      )
      .join("") +
    `<div class="record">${pill(runtime, runtime === "Runtime ready" ? "green" : "amber")}<em>Official runtime · ${hosted ? "optional free router" : "local Qwen"}</em></div></div>`
  );
}
const first = () =>
  cases.find((x) => row(x.id).status === "Open") ||
  cases.find((x) => row(x.id).status === "Ready") ||
  cases[0];
function overview() {
  const x = first(),
    total = (s) => cases.filter((c) => row(c.id).status === s).length,
    r = site ? cases[0] : x;
  return (
    title(
      site
        ? site === 1
          ? "Application records"
          : "Statement registry"
        : "Operations overview",
      site
        ? "Independent evidence provider · Fictional businesses only"
        : "Underwriting operations   /   Commercial insurance",
      btn(
        site ? "Browse records" : "Open inbox",
        "go:" + (site ? "Records" : "Case inbox"),
        "arrow-up-right",
        "primary",
      ),
    ) +
    `<div class="hero"><span class="eyebrow">${site ? "Evidence desk" : "Priority case"}   /   ${r.id}</span><h2>${r.name}</h2><p>${site ? (site === 1 ? "Check the submitted declaration and prepare a clarification in the applicant’s language." : "Inspect the original statement and verify whether a replacement is available.") : r.type === 0 ? "A ₹5 lakh gap. Is it the wrong statement, or a real discrepancy? Check the dates before deciding." : "Inspect the latest evidence and decide the next step."}</p>${btn(site ? "View record" : "Investigate case", "case:" + r.id, "arrow-right")}${!site ? btn("How it works", "tour", "play") : ""}<div class="art"><div class="sheet"><small>Declared</small><b>${inr(r.amount)}</b><i></i><i></i></div><div class="sheet"><small>Statement</small><b>${inr(r.type === 2 ? null : r.amount + ([0, 1, 7].includes(r.type) ? 500000 : 0))}</b><i></i><i></i></div><strong>${types[r.type]}</strong></div></div>` +
    (site
      ? ""
      : metrics([
          ["Open cases", total("Open"), "inbox"],
          ["Needs review", total("Review") + total("Escalated"), "scan-eye"],
          ["Awaiting sign-off", total("Ready"), "signature"],
          [
            "Closed or matched",
            total("Resolved") + total("Matched"),
            "circle-check",
          ],
        ])) +
    `<div class="split"><div class="panel"><div class="spread"><h2>${site ? "Recent records" : "Case queue"}</h2>${btn("View all →", "go:" + (site ? "Records" : "Case inbox"), "", "flat")}</div>${list(cases.slice(0, 5))}</div>${network()}</div>`
  );
}
function table() {
  return list(
    cases.filter(
      (x) =>
        (x.name + x.id + types[x.type])
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (filter === "All" || filter === row(x.id).status),
    ),
  );
}
const lang = () =>
  `<select aria-label="Language" id="lang">${Object.keys(languages)
    .map((l) => `<option ${db.lang === l ? "selected" : ""}>${l}</option>`)
    .join(
      "",
    )}</select><div class="note">${languages[db.lang]} · ${year(get(id).period)} · ${id}</div>`;
const paper = (label, a) =>
  `<div class="panel"><div class="spread"><small>${label}</small>${icon("file-text")}</div><div class="figure">${inr(a.amount)}</div><p>${year(a.period)}</p><span class="mono">${a.source}</span><em>${[a.expired && "Expired", a.conflict && "Conflict", a.identityMatch === false && "Name differs", a.addressMatch === false && "Address differs", a.duplicate && "Duplicate", a.verified && "Verified"].filter(Boolean).join(" · ")}</em></div>`;
function timeline(events) {
  return (
    '<div class="timeline">' +
    events
      .map(
        (e) =>
          `<div class="step"><b>${esc(e.label)}</b><em>${esc(e.source)} · ${new Date(e.at).toLocaleTimeString()}</em><div>${esc(e.detail)}</div></div>`,
      )
      .join("") +
    "</div>"
  );
}
function investigate() {
  const x = get(id),
    r = row(),
    [a, b, c] = r.evidence || [],
    v = evaluate(a, b, c, db.rule);
  if (site)
    return (
      title(x.name, id + " · " + brand, btn("Records", "go:Records")) +
      `<div class="grid">` +
      (site === 1
        ? paper("Declaration", lookup("get_application", id)) +
          '<div class="panel"><h2>Clarification draft</h2><p>Preview only. No message is sent.</p>' +
          lang() +
          "</div>"
        : paper("Statement", lookup("verify_statement", id)) +
          paper("Replacement", lookup("verify_correction", id))) +
      "</div>" +
      btn("Inspect with agent", "go:Assistant", "sparkles")
    );
  return (
    title(x.name, id + "   /   " + types[x.type], badge(r.status)) +
    `<div class="strip">${cases
      .slice(0, 3)
      .map((k, j) =>
        btn(
          ["01   Discover", "02   Reuse", "03   Challenge"][j],
          "case:" + k.id,
          "",
          id === k.id ? "primary" : "",
        ),
      )
      .join(
        "",
      )}</div><div class="split"><section><div class="panel"><div class="spread"><h2>Evidence comparison</h2>${btn("Export", "export", "download", "flat")}</div>${a && b ? `<div class="grid">${paper("BrokerDesk", a)}${paper("VerifyLedger", b)}</div>` + (c ? paper("Replacement statement", c) : "") + `<div class="note ${v.status === "Review" ? "warn" : ""}">${v.reason} ${r.applied ? "Procedure v" + r.applied + " applied." : ""}</div>` : `<p>Request a declaration from BrokerDesk and the original statement from VerifyLedger. Only the synthetic case reference leaves this site.</p>`}
${r.error ? '<div class="note warn">' + esc(r.error) + "</div>" : ""}
<div class="actions">${busy ? pill(stage + " · working", "purple") : ["Resolved", "Rejected", "Escalated", "Matched"].includes(r.status) ? btn("Replay", "go:Replay lab", "history") : btn(a ? "Recheck" : "Investigate", "investigate", "scan-search", "primary") + (a && a.period !== b.period && !c ? btn("Request clarification", "correct", "message-square", "primary") : "") + (r.status === "Ready" ? btn("Approve resolution", "approve", "check", "primary") + btn("Reject", "reject") : "") + btn("Escalate", "escalate") + (r.status === "Review" && a ? btn("Override with reason", "override") : "")}${r.status === "Resolved" && c && !db.rule.active ? btn("Review proposed procedure", "go:Procedures", "book-open", "primary") : ""}</div>
${r.status === "Resolved" ? btn("Next example", "case:" + (id === "EX-1042" ? "EX-1043" : "EX-1044"), "arrow-right") : ""}
</div>${a ? `<div class="panel record"><div class="spread"><h2>${hosted ? "Ask about this case" : "Local model brief"}</h2>${btn(hosted ? "Ask network" : "Draft with Qwen", "brief", "sparkles")}</div><p>${esc(r.note || "Compare the finding against its sources. AI suggestions never approve a case.")}</p><small>Advisory only · never used for approval</small></div><details class="panel"><summary>Test a different outcome</summary><p>Change the evidence in a sandbox. Saved records stay unchanged.</p><div class="actions">${btn("Same year", "sim:same") + btn("Remove correction", "sim:missing") + btn("Conflict", "sim:conflict")}</div><div id="simulation"></div></details>` : ""}
<div class="panel record"><h2>Investigation history</h2>${timeline(r.events) || ""}${!r.events.length ? "<p>No evidence has been requested.</p>" : ""}${btn("Print report", "print", "printer", "flat")}</div></section><section>${network()}<div class="panel record"><h2>Period procedure</h2><p>${ruleText}</p>${pill(db.rule.active ? "Approved · v" + db.rule.version : "Manual review", db.rule.active ? "green" : "amber")} ${btn("Manage", "go:Procedures", "", "flat")}</div></section></div>`
  );
}

const source = () =>
  Object.values(db.rows).find(
    (r) => r.status === "Resolved" && r.evidence?.[2]?.verified,
  );
function other() {
  if (page === "Procedures")
    return (
      title(
        "Procedure library",
        "Versioned supervisor decisions · local to this workspace",
      ) +
      `<div class="grid"><div class="panel">${pill(db.rule.active ? "Active · v" + db.rule.version : "Inactive")}<h2 class="record">REV-PERIOD-001</h2>${db.rule.active ? "<em>Review by " + new Date(db.rule.expires).toLocaleDateString() + "</em>" : "<em>Valid for 30 days after approval</em>"}<p>${ruleText}</p>${source() ? "<p>Derived from approved case " + source().evidence[0].id + "</p>" + btn(db.rule.active ? "Suspend procedure" : "Approve procedure", "rule", "shield-check", "primary") : "Resolve EX-1042 first to unlock a proposal."} ${btn("Open case", "case:EX-1042")}</div><div class="panel"><h2>Change log</h2>${timeline(db.history)}${db.history.length > 1 ? btn("Restore previous version", "rollback") : ""}</div></div>`
    );
  if (page === "Analytics") {
    const xs = Object.values(db.rows),
      events = xs.flatMap((r) => r.events),
      tests = benchmark();
    return (
      title(
        "Operations analytics",
        "Measured in this browser · synthetic scenarios",
      ) +
      metrics([
        [
          "Cases investigated",
          xs.filter((r) => r.evidence).length,
          "scan-search",
        ],
        [
          "Procedure runs",
          events.filter((e) => e.label === "Procedure reused").length,
          "repeat",
        ],
        [
          "Partner reads",
          events.filter((e) => e.label === "Evidence received").length,
          "network",
        ],
        [
          "Human decisions",
          events.filter((e) => e.source === "Supervisor").length,
          "user-check",
        ],
      ]) +
      `<div class="grid"><div class="panel"><h2>Case outcomes</h2>${[
        "Open",
        "Review",
        "Ready",
        "Matched",
        "Escalated",
        "Resolved",
        "Rejected",
      ]
        .map((s) => {
          const n = cases.filter((x) => row(x.id).status === s).length;
          return `<div class="spread">${s}<b>${n}</b></div><div class="bar"><i style="width:${(n / 60) * 100}%"></i></div>`;
        })
        .join(
          "",
        )}</div><div class="panel"><h2>Deterministic benchmark</h2><div class="figure">${tests.filter((t) => t.pass).length} / 60</div><p>Expected evidence outcomes across nine synthetic scenarios. This measures rule behavior only.</p>${btn("Download results", "benchmark", "download")}<h3 class="record">Investigation time</h3>${xs
        .filter((r) => r.events.length)
        .map(
          (r) =>
            "<p>" +
            r.events[0].detail +
            " · " +
            Math.round(
              (Date.parse(r.events.at(-1).at) - Date.parse(r.events[0].at)) /
                1000,
            ) +
            "s between first and latest events</p>",
        )
        .join("")}</div></div>`
    );
  }
  if (page === "Settings")
    return (
      title(
        "Workspace settings",
        "Local simulation · no real policy decisions",
      ) +
      `<div class="panel"><h2>Partner availability</h2><p>Pause guided access to test missing evidence.</p>${[1, 2].map((n) => btn((db.offline.includes(n) ? "Resume " : "Pause ") + roles[n], "toggle:" + n)).join(" ")}<h2 class="record">Clarification language</h2>${lang()}${btn("Reset demo", "reset", "refresh-cw")}</div>`
    );
  if (page === "Network")
    return (
      title(
        "Agent network",
        "Each partner owns its records and exposes read-only actions.",
      ) +
      network(true) +
      '<div class="panel record"><h2>Browser runtime activity</h2><p>Latest completed assistant operations in this tab. Message contents are excluded.</p>' +
      timeline(liveEvents) +
      btn("Export runtime trace", "runtimeTrace", "download") +
      "</div>"
    );
  if (page === "Replay lab")
    return (
      title(
        "Replay lab",
        id + " · Recorded events, no model calls",
        btn("Back to case", "case:" + id),
      ) +
      `<div class="panel"><div class="actions">${btn("Play timeline", "play", "play", "primary") + btn("Download trace", "export", "download")}<label>Import trace <input type="file" id="trace" accept=".json"></label></div><div id="playback">${timeline(row().events)}</div></div>`
    );
  if (page === "Approvals")
    return (
      title("Approvals", "Only a supervisor can close a discrepancy.") +
      '<div class="panel">' +
      list(cases.filter((x) => row(x.id).status === "Ready")) +
      "</div>"
    );
  if (page === "Assistant")
    return (
      title(
        "Ask " + brand,
        "Try “" +
          ["Inspect case", "Get application", "Verify statement"][site] +
          " " +
          id +
          "”. Model output may be inaccurate. Use the evidence to verify answers.",
      ) +
      btn("Inspect current record", "case:" + id, "file-text") +
      '<div class="strip">' +
      (site === 0
        ? [
            "Inspect case",
            "Ask BrokerDesk for application",
            "Ask VerifyLedger for statement",
            "Compare evidence",
            "What policy applies to",
            "Propose a rule for",
            "Check eligibility",
          ]
        : site === 1
          ? ["Get application", "Prepare clarification for"]
          : ["Verify statement", "Verify correction"]
      )
        .map((q) => btn(q, "prompt:" + q, "", "flat"))
        .join("") +
      "</div>"
    );
  return (
    title(page, "60 fictional businesses and records") +
    `<div class="panel"><div class="actions"><input aria-label="Search" id="query" placeholder="Find a case or company" value="${esc(query)}">${site ? "" : '<select aria-label="Status" id="filter">' + ["All", "Open", "Review", "Ready", "Resolved", "Escalated", "Rejected", "Matched"].map((s) => "<option " + (s === filter ? "selected" : "") + ">" + s + "</option>").join("") + "</select>"}</div><div id="table">${table()}</div></div>`
  );
}
function render() {
  expire();
  clearInterval(timer);
  nav();
  el.innerHTML =
    page === "Overview"
      ? overview()
      : page === "Investigation"
        ? investigate()
        : other();
  if(!site && page==="Assistant") el.prepend(caseChat());
  $("#assistant").classList.toggle("visible", page === "Assistant");
  lucide.createIcons();
}
function confirmStep(label, body, confirm = "Confirm") {
  return new Promise((resolve) => {
    modal.innerHTML = `<h2>${label}</h2><div class="record">${body}</div><div class="actions">${btn("Cancel", "no") + btn(confirm, "yes", "", "primary")}</div>`;
    modal.returnValue = "";
    modal.onclose = () => resolve(modal.returnValue === "yes");
    modal.showModal();
  });
}
async function discover(n) {
  let base = origins[n];
  const load = () => fetch(base + "/agent-manifest.json", {
    signal: AbortSignal.timeout(4500),
  });
  let response;
  let mirror = false;
  try {
    response = await load();
  } catch (error) {
    // Only the hosted synthetic demo has bundled read-only evidence mirrors.
    if (!hosted || site !== 0 || !n) throw error;
    base = origins[0] + "/" + roles[n].toLowerCase();
    response = await load();
    mirror = true;
  }
  if (!response.ok) throw Error("Partner unavailable");
  const manifest = await response.json();
  if (manifest.brand !== roles[n]) throw Error("Unexpected partner");
  partnerState[n] = mirror ? "Demo mirror" : "Online";
  return { base, manifest, mirror };
}
async function read(n, name) {
  if (db.offline.includes(n)) throw Error("Partner paused");
  stage = roles[n];
  render();
  const { base, manifest, mirror } = await discover(n);
  const url = new URL(manifest.actions.bridge, base + "/");
  if (
    url.origin !== new URL(base).origin ||
    !manifest.actions.agentTools.includes(name)
  )
    throw Error("Unexpected partner");
  const client = new ActionBridgeClient(url.href, roles[n]);
  try {
    await client.connect();
    const data = await client.request("execute", {
      name,
      args: { id },
      requestId: crypto.randomUUID(),
    });
    if (data.id !== id || !data.source) throw Error("Invalid evidence");
    log(row(), mirror ? "Demo mirror evidence" : "Evidence received", data.source, roles[n]);
    return data;
  } finally {
    client.dispose();
  }
}
function apply(r) {
  const v = evaluate(...r.evidence, db.rule);
  r.status = v.status;
  r.applied = v.rule || null;
  if (v.rule) log(r, "Procedure reused", "REV-PERIOD-001 v" + v.rule);
  log(r, v.status, v.reason, "Quality reviewer");
}
function download(data, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function action(a, arg) {
  if (["yes", "no"].includes(a)) {
    modal.close(a);
    return;
  }
  if (busy || modal.open) return;
  expire();
  const r = row();
  if (a === "tour") {
    if (
      await confirmStep(
        "Three cases. One decision to test.",
        "<p><b>01 · Discover</b><br>Investigate Meridian Textiles. Compare the dates, request clarification, then approve the discrepancy and review the proposed procedure.</p><p><b>02 · Reuse</b><br>Open Cedar Works. The approved procedure requests a replacement in the same investigation.</p><p><b>03 · Challenge</b><br>Both records now cover the same year. Try to approve the discrepancy.</p><small>Fictional records · no model key required</small>",
        "Start with Meridian",
      )
    )
      return action("case", "EX-1042");
    return;
  }
  if (a === "prompt") {
    const input = $("#ns-input");
    if (input) {
      input.value = arg + " " + id;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    }
    return;
  }
  if (a === "go" || a === "case") {
    if (a === "case") id = arg;
    page = a === "case" ? "Investigation" : arg;
    window.scrollTo(0, 0);
  }
  if (a === "investigate" || a === "correct") {
    const manual = a === "correct",
      auto = db.rule.active;
    if (
      !(await confirmStep(
        manual ? "Request matching evidence?" : "Allow partner reads?",
        `<p>Share only ${id} with ${manual ? "VerifyLedger" : "BrokerDesk and VerifyLedger"} to read ${manual ? "a corrected statement" : "the declaration and financial statement" + (auto ? " plus a matching replacement when needed" : "")}. No contact details or full documents are shared.</p>` +
          (manual
            ? lang() +
              "<p>Simulated clarification. Retrieve the synthetic response without sending a message.</p>"
            : ""),
        "Allow and continue",
      ))
    ) {
      log(r, "Permission declined", id);
      render();
      return;
    }
    busy = true;
    r.error = "";
    r.note = "";
    r.applied = null;
    log(r, "Read approved", id, "Supervisor");
    try {
      if (manual) {
        log(
          r,
          "Clarification requested",
          languages[db.lang] + " " + year(get(id).period),
          "Broker workflow",
        );
        r.evidence[2] = await read(2, "verify_correction");
      } else {
        r.evidence = null;
        const d = await read(1, "get_application"),
          s = await read(2, "verify_statement");
        r.evidence = [d, s];
        if (auto && s.period !== d.period)
          r.evidence.push(await read(2, "verify_correction"));
      }
      apply(r);
    } catch (e) {
      console.warn(e);
      r.status = "Review";
      r.error = "Evidence unavailable. Check partner availability and retry.";
      log(r, "Investigation paused", r.error);
    } finally {
      stage = "";
      busy = false;
    }
  }
  if (a === "override") {
    if (
      await confirmStep(
        "Refer for senior review",
        '<p>Override the suggested next step with a manual escalation. A reason is required. This cannot clear the discrepancy.</p><textarea aria-label="Override reason" maxlength="300"></textarea>',
        "Escalate",
      )
    ) {
      const reason = modal.querySelector("textarea").value.trim();
      if (reason) {
        r.status = "Escalated";
        log(r, "Override", reason, "Supervisor");
      } else {
        r.error = "Override cancelled. A reason is required.";
      }
    }
  }
  if (["approve", "reject", "escalate"].includes(a)) {
    const result = {
      approve: "Resolved",
      reject: "Rejected",
      escalate: "Escalated",
    }[a];
    if (
      a === "approve" &&
      (r.status !== "Ready" ||
        evaluate(...r.evidence, db.rule).status !== "Ready")
    )
      return;
    if (
      await confirmStep(
        result + " · " + id,
        '<p>Record this supervisor decision for the synthetic discrepancy only. This does not approve insurance.</p><textarea maxlength="300" placeholder="Decision note" aria-label="Decision note"></textarea>',
        "Record decision",
      )
    ) {
      r.status = result;
      log(
        r,
        result,
        modal.querySelector("textarea").value || "Evidence reviewed",
        "Supervisor",
      );
    }
  }
  if ((a === "rule" || a === "rollback") && source()) {
    let active = a === "rollback" ? db.history.at(-2).active : !db.rule.active;
    if (
      await confirmStep(
        active ? "Activate procedure?" : "Suspend procedure?",
        ruleText,
      )
    ) {
      db.rule = {
        active,
        version: db.rule.version + 1,
        expires: active ? Date.now() + 30 * 86400000 : null,
      };
      db.history.push({
        ...db.rule,
        source: "Supervisor",
        at: stamp(),
        label: "v" + db.rule.version + (active ? " activated" : " suspended"),
        detail: source().evidence[0].id,
      });
      for (const rec of Object.values(db.rows))
        if (rec.status === "Ready" && rec.applied) {
          rec.status = "Review";
          rec.applied = null;
          log(rec, "Procedure changed", "Recheck required");
        }
    }
  }
  if (a === "brief" && hosted) {
    page = "Assistant";
    render();
    window.scrollTo(0, 0);
    return action("prompt", "Inspect case");
  }
  if (a === "brief") {
    busy = true;
    stage = "Qwen";
    render();
    try {
      const res = await fetch("/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          reason: evaluate(...r.evidence, db.rule).reason,
        }),
      });
      if (!res.ok) throw Error();
      const out = await res.json();
      r.note = out.note;
      log(r, "Draft generated", out.model + " · " + out.note, "Local model");
    } catch {
      r.note = "Local model unavailable. No paid fallback was attempted.";
    } finally {
      busy = false;
      stage = "";
    }
  }
  if (a === "sim") {
    const [d, s, c] = structuredClone(r.evidence);
    if (arg === "same") s.period = d.period;
    if (arg === "conflict") s.conflict = true;
    const v = evaluate(d, s, arg === "missing" ? null : c, db.rule);
    $("#simulation").textContent = v.status + " · " + v.reason;
    return;
  }
  if (a === "toggle")
    db.offline = db.offline.includes(+arg)
      ? db.offline.filter((x) => x !== +arg)
      : [...db.offline, +arg];
  if (a === "export")
    download(
      {
        id,
        applicant: get(id).name,
        ...r,
        policy: ruleText,
        ruleHistory: db.history,
      },
      id,
    );
  if (a === "runtimeTrace") download({ events: liveEvents }, "network-events");
  if (a === "benchmark") download(benchmark(), "benchmark");
  if (a === "print") {
    window.print();
    return;
  }
  if (a === "play") {
    let n = 0;
    clearInterval(timer);
    $("#playback").innerHTML = "";
    timer = setInterval(() => {
      $("#playback").innerHTML = timeline(r.events.slice(0, ++n));
      if (n >= r.events.length) clearInterval(timer);
    }, 500);
    return;
  }
  if (
    a === "reset" &&
    (await confirmStep(
      "Clear demonstration?",
      "This clears local cases, procedures and event history.",
    ))
  ) {
    localStorage.removeItem(key);
    location.reload();
    return;
  }
  save();
  render();
}
window.addEventListener("storage", (e) => {
  if (e.key === key && !busy) location.reload();
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (b) action(...b.dataset.act.split(":"));
});
document.addEventListener("input", (e) => {
  if (e.target.id === "query") {
    query = e.target.value;
    $("#table").innerHTML = table();
    lucide.createIcons();
  }
});
document.addEventListener("change", async (e) => {
  const t = e.target;
  if (t.id === "filter") {
    filter = t.value;
    render();
  }
  if (t.id === "lang") {
    db.lang = t.value;
    save();
    if (modal.open)
      modal.querySelector(".note").textContent =
        languages[db.lang] + " · " + year(get(id).period) + " · " + id;
    else render();
  }
  if (t.id === "trace") {
    try {
      const f = t.files[0];
      if (f.size > 1000000) throw Error();
      const data = JSON.parse(await f.text());
      clearInterval(timer);
      $("#playback").innerHTML =
        "<h3>Imported · unverified</h3>" + timeline(data.events.slice(0, 200));
    } catch {
      $("#playback").textContent = "Invalid trace file";
    }
  }
});
render();
Promise.all(
  origins.map(async (o, i) => {
    try {
      if (i !== site) { partnerState[i] = "On request"; return; }
      await discover(i);
    } catch {
      partnerState[i] = "Unavailable";
    }
  }),
).then(() => {
  if (page === "Overview") render();
});
try {
  const { trace } = await boot("#agent-app", {
    originUrl: new URL("./", location.href).href,
    sandboxWorkerUrl: new URL("./runtime/sandbox-worker.js", location.href)
      .href,
  });
  trace.addEventListener("event", ({ detail: e }) => {
    if (
      e.phase !== "end" ||
      ![
        "model_call",
        "tool",
        "tool_call",
        "agent",
        "remote_call",
        "remote_fetch",
        "llm",
        "action",
        "turn",
      ].includes(e.kind)
    )
      return;
    liveEvents.unshift({
      at: stamp(),
      label: e.kind.replaceAll("_", " "),
      source: e.agent || e.origin || brand,
      detail: [e.tool, e.status, Math.round(e.durationMs || 0) + " ms"]
        .filter(Boolean)
        .join(" · "),
    });
    liveEvents.length = Math.min(30, liveEvents.length);
  });
  runtime = "Runtime ready";
} catch (e) {
  runtime = "Runtime unavailable";
  console.error(e);
}
$("#health").textContent =
  runtime +
  (hosted
    ? " · The guided demo needs no key. Optional chat sends prompts and tool results to OpenRouter and its selected provider. Use synthetic data only. For private inference, run the local edition."
    : " · Local CPU only. Use synthetic data.");
if (page === "Overview") render();
