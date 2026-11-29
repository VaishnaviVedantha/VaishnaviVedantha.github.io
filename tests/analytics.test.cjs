const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

function load(file) {
  const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} };
  const localRequire = (name) => name === "@/data/projects" ? { projects: [{ id: "getdo" }, { id: "taskgor" }] } : require(name);
  vm.runInNewContext("(function(require,module,exports){" + js + "})", { URL })(localRequire, module, module.exports);
  return module.exports;
}

const { validateEvent, dedupeKey } = load("src/lib/analytics/events.ts");
const { parseDateRange } = load("src/lib/analytics/date-range.ts");
const { classifyAdmin } = load("src/lib/analytics/authorization.ts");
const visitorId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const base = { visitorId, sessionId, source: "Direct", consent: true };

test("event validation accepts known IDs and rejects malformed or non-consented events", () => {
  assert.equal(validateEvent({ ...base, type: "project_open", projectId: "getdo" }).projectId, "getdo");
  assert.equal(validateEvent({ ...base, type: "section_view", sectionId: "about" }).sectionId, "about");
  assert.equal(validateEvent({ ...base, type: "project_open", projectId: "unknown" }), null);
  assert.equal(validateEvent({ ...base, type: "page_view", projectId: "getdo" }), null);
  assert.equal(validateEvent({ ...base, type: "page_view", consent: false }), null);
  assert.equal(validateEvent({ ...base, type: "page_view", visitorId: "not-a-uuid" }), null);
});

test("event sources normalize to report categories and prefer UTM source", () => {
  assert.equal(validateEvent({ ...base, type: "page_view", source: "linkedin" }).source, "social");
  assert.equal(validateEvent({ ...base, type: "page_view", source: "social" }).source, "social");
  assert.equal(validateEvent({ ...base, type: "page_view", source: "Direct", utmSource: "linkedin" }).source, "social");
  assert.equal(validateEvent({ ...base, type: "project_open", source: "github", projectId: "getdo" }).source, "referral");
});

test("UTM values are bounded and traffic source prefers recognized UTM source", () => {
  const { classifyTraffic, validateCampaign } = load("src/lib/analytics/events.ts");
  assert.equal(validateEvent({ ...base, type: "page_view", utmSource: "LinkedIn", utmMedium: "social", utmCampaign: "launch" }).utmCampaign, "launch");
  assert.equal(validateCampaign("x".repeat(101)), null);
  assert.equal(classifyTraffic("github", "https://google.com"), "referral");
  assert.equal(classifyTraffic("linkedin", "https://google.com"), "social");
  assert.equal(classifyTraffic("google", "https://linkedin.com"), "search");
  assert.equal(classifyTraffic("chatgpt", null), "referral");
  assert.equal(classifyTraffic(null, "https://chatgpt.com"), "referral");
  assert.equal(classifyTraffic(null, ""), "direct");
});

test("event traffic sources match the canonical database categories", () => {
  assert.deepEqual(["direct", "search", "social", "referral", "internal"].map((source) => validateEvent({ ...base, type: "page_view", source }).source), ["direct", "search", "social", "referral", "internal"]);
  assert.equal(validateEvent({ ...base, type: "page_view", source: "chatgpt.com" }).source, "referral");
  assert.equal(validateEvent({ ...base, type: "page_view", source: "unknown" }).source, "referral");
  assert.equal(validateEvent({ ...base, type: "page_view", source: "Direct", utmSource: "linkedin", utmMedium: "social", utmCampaign: "test" }).utmSource, "linkedin");
});

test("page, section, project and resume dedupe keys are stable per session", () => {
  const page = validateEvent({ ...base, type: "page_view" });
  const project = validateEvent({ ...base, type: "project_open", projectId: "getdo" });
  const resume = validateEvent({ ...base, type: "resume_download" });
  assert.equal(dedupeKey(page, 1000), dedupeKey(page, 9000));
  assert.equal(dedupeKey(project, 1000), dedupeKey(project, 6000));
  assert.equal(dedupeKey(resume, 1000), dedupeKey(resume, 9000));
});

test("date filters use UTC boundaries and reject invalid custom ranges", () => {
  const now = new Date("2026-11-10T12:00:00Z");
  assert.equal(parseDateRange(new URLSearchParams("range=today"), now).from, "2026-11-10T00:00:00.000Z");
  assert.equal(parseDateRange(new URLSearchParams("range=7d"), now).from, "2026-11-04T00:00:00.000Z");
  assert.equal(parseDateRange(new URLSearchParams("range=custom&from=2026-11-01&to=2026-11-03"), now).to, "2026-11-04T00:00:00.000Z");
  assert.equal(parseDateRange(new URLSearchParams("range=custom&from=2026-02-30&to=2026-11-03"), now), null);
  assert.equal(parseDateRange(new URLSearchParams("range=custom&from=2026-11-11&to=2026-11-12"), now), null);
});

test("admin access distinguishes setup, anonymous, non-owner, and owner", () => {
  assert.equal(classifyAdmin(false, null, undefined), "setup");
  assert.equal(classifyAdmin(true, null, visitorId), "unauthenticated");
  assert.equal(classifyAdmin(true, sessionId, visitorId), "forbidden");
  assert.equal(classifyAdmin(true, visitorId, visitorId), "authorized");
});
