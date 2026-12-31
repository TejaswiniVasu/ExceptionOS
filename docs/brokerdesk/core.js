export const types = [
  "Period mismatch",
  "Revenue mismatch",
  "Missing evidence",
  "Expired statement",
  "Name mismatch",
  "Duplicate application",
  "Address mismatch",
  "Conflicting records",
  "Matched",
];
const names = [
  "Meridian Textiles",
  "Cedar Works",
  "Vale Industries",
  "Indigo Paper",
  "Kaveri Trading",
  "Orchid Foods",
  "Nova Systems",
  "Juniper Freight",
  "Coral Glass",
  "Summit Steel",
  "Willow Labs",
  "Aspen Retail",
];
const categories = [
  0,
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  ...[8, 9, 7, 4, 4, 3, 3, 3, 9].flatMap((n, j) => Array(n).fill(j)),
];
export const cases = categories.map((type, i) => ({
  id: "EX-" + (1042 + i),
  type,
  name: names[i % 12] + (i >= 12 ? " · Unit " + (1 + Math.floor(i / 12)) : ""),
  amount: 5000000 + i * 250000,
  period: 2026,
}));
export const get = (id) => cases.find((x) => x.id === id);
export const inr = (n) =>
  n == null ? "Unavailable" : "₹" + n.toLocaleString("en-IN");
export const year = (y) => "FY " + (y - 1) + "–" + String(y).slice(-2);
export function declaration(x) {
  return {
    id: x.id,
    source: "APP-" + x.id.slice(3),
    amount: x.amount,
    period: x.period,
    duplicate: x.type === 5,
  };
}
export function statement(x) {
  return {
    id: x.id,
    source: "FIN-" + x.id.slice(3),
    amount:
      x.type === 2
        ? null
        : x.amount + ([0, 1, 7].includes(x.type) ? 500000 : 0),
    period: x.type === 0 ? 2025 : 2026,
    expired: x.type === 3,
    identityMatch: x.type !== 4,
    addressMatch: x.type !== 6,
    conflict: x.type === 7,
  };
}
export function correction(x) {
  return {
    id: x.id,
    source: "REV-" + x.id.slice(3),
    period: x.period,
    amount: x.type === 0 ? x.amount : null,
    verified: x.type === 0,
  };
}
export function evaluate(a, b, c, rule) {
  const hold = (reason) => ({ status: "Review", reason });
  if (
    !a ||
    !b ||
    a.id !== b.id ||
    !Number.isSafeInteger(a.amount) ||
    !Number.isSafeInteger(b.amount) ||
    !a.period ||
    !b.period
  )
    return hold("A verified statement for this case is missing.");
  if (a.duplicate !== false)
    return hold("Duplicate application requires review.");
  if (b.expired !== false)
    return hold("The statement is outside its validity window.");
  if (!b.identityMatch || !b.addressMatch)
    return hold("Business identity or address does not match.");
  if (b.conflict !== false)
    return hold("Conflicting evidence requires independent review.");
  if (a.period === b.period)
    return a.amount === b.amount
      ? { status: "Matched", reason: "Both records agree for the same year." }
      : hold(
          "Same financial year, different amounts. The period procedure cannot apply.",
        );
  if (
    c?.verified !== true ||
    c.id !== a.id ||
    c.period !== a.period ||
    c.amount !== a.amount
  )
    return hold(
      "Different reporting periods. Obtain a verified statement for " +
        year(a.period) +
        ".",
    );
  return {
    status: "Ready",
    rule: rule?.active ? rule.version : null,
    reason:
      "Verified replacement " +
      c.source +
      " matches " +
      year(a.period) +
      " and " +
      inr(a.amount) +
      ". Only the discrepancy can be closed.",
  };
}
export function benchmark() {
  return cases.map((x) => {
    let actual = evaluate(declaration(x), statement(x), correction(x), {
      active: true,
      version: 1,
    }).status;
    return {
      id: x.id,
      actual,
      pass:
        actual ===
        (x.type === 0 ? "Ready" : x.type === 8 ? "Matched" : "Review"),
    };
  });
}
export const roles = ["ExceptionOS", "BrokerDesk", "VerifyLedger"];
export const tools = [
  [
    "inspect_case",
    "compare_evidence",
    "find_policy",
    "propose_rule",
    "check_eligibility",
  ],
  ["get_application", "request_clarification"],
  ["verify_statement", "verify_correction"],
];
export const agents = [
  [
    "coordinator",
    "discrepancy_analyst",
    "policy_specialist",
    "learning_agent",
    "quality_reviewer",
  ],
  ["broker_agent"],
  ["verification_agent"],
];
export const ruleText =
  "Compare different fiscal years only after a verified replacement matches case, year and amount. Block duplicates, conflicts, stale documents and identity mismatches. Supervisor sign-off is required.";
export const languages = {
  English: "Please provide a statement for the requested financial year.",
  हिन्दी: "कृपया अनुरोधित वित्तीय वर्ष का विवरण दें।",
  ಕನ್ನಡ: "ದಯವಿಟ್ಟು ಕೇಳಿದ ಹಣಕಾಸು ವರ್ಷದ ವಿವರ ನೀಡಿ.",
  தமிழ்: "கோரப்பட்ட நிதியாண்டின் அறிக்கையை வழங்கவும்.",
  తెలుగు: "దయచేసి కోరిన ఆర్థిక సంవత్సరపు నివేదిక ఇవ్వండి.",
  मराठी: "कृपया मागितलेल्या आर्थिक वर्षाचे विवरण द्या.",
  বাংলা: "অনুগ্রহ করে অনুরোধ করা অর্থবছরের বিবরণ দিন।",
};
