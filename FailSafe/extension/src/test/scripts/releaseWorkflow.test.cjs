"use strict";
// FX974: release.yml and the rehearsal keep the safety properties the release
// artifact change depends on. Parsed with js-yaml, so the assertions follow the
// job graph and step order, not text that happens to appear in the file.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const yaml = require("js-yaml");

const REPO = path.resolve(__dirname, "..", "..", "..", "..", "..");
const { PUBLISH_STEP } = require(path.resolve(__dirname, "..", "..", "..", "scripts", "release-github.cjs"));
const load = (f) => yaml.load(fs.readFileSync(path.join(REPO, ".github", "workflows", f), "utf8"));
const wf = load("release.yml");
const qual = load("native-vsix-qualification.yml");
const jobs = wf.jobs;
const steps = (job, w = wf) => w.jobs[job].steps;
const runOf = (s) => String(s.run ?? "");
const indexOf = (job, pred, w = wf) => steps(job, w).findIndex(pred);
const usesCheckout = (s) => String(s.uses ?? "").startsWith("actions/checkout@");
const downloadsSet = (s) => String(s.uses ?? "").startsWith("actions/download-artifact@") && s.with?.name === "vsix-targets";
const argAfter = (run, flag) => (new RegExp(`${flag} "([^"]+)"`).exec(run) ?? [])[1];
const unconditional = (s) => s.if === undefined && s["continue-on-error"] === undefined;

test("both publish jobs keep the production gate, their pinned --skip-duplicate commands and the shared step name", () => {
  for (const [job, cmd] of [["publish-vscode", "@vscode/vsce@3.9.2 publish --skip-duplicate --packagePath"], ["publish-openvsx", "ovsx@1.2.0 publish --skip-duplicate"]]) {
    assert.equal(jobs[job].environment, "production", job);
    const publish = steps(job).find((s) => s.name === PUBLISH_STEP);
    assert.ok(publish, `${job} names its publish step "${PUBLISH_STEP}"`);
    assert.ok(runOf(publish).includes(cmd), job);
    assert.ok(!steps(job).some((s) => String(s.uses ?? "").startsWith("actions/setup-node@")), `${job} adds no setup-node`);
  }
});

test("each publish job checks out, downloads, checks the remote tag and verifies the set, in that order, before publishing", () => {
  for (const job of ["publish-vscode", "publish-openvsx"]) {
    const order = [usesCheckout, downloadsSet, (s) => runOf(s).includes("release-artifacts.cjs check-tag"), (s) => runOf(s).includes("release-artifacts.cjs verify-set"), (s) => s.name === PUBLISH_STEP]
      .map((pred) => indexOf(job, pred));
    assert.ok(order.every((i) => i >= 0), `${job}: ${order}`);
    assert.deepEqual([...order].sort((a, b) => a - b), order, `${job} step order ${order}`);
    assert.ok(steps(job).filter((s) => runOf(s).includes("release-artifacts.cjs")).every(unconditional), job);
  }
});

test("every job that downloads the set verifies it before publishing or attaching", () => {
  const consumers = Object.keys(jobs).filter((j) => (jobs[j].steps ?? []).some(downloadsSet));
  assert.deepEqual(consumers.sort(), ["github-release", "publish-openvsx", "publish-vscode"]);
  for (const job of consumers) {
    const verify = indexOf(job, (s) => runOf(s).includes("release-artifacts.cjs verify-set"));
    const act = indexOf(job, (s) => s.name === PUBLISH_STEP || runOf(s).includes("publish-release"));
    assert.ok(verify >= 0 && act > verify, `${job}: verify-set (${verify}) runs before publishing (${act})`);
  }
});

test("the GitHub Release job runs after both marketplaces, waits for their bytes, and never clobbers", () => {
  const job = jobs["github-release"];
  assert.deepEqual([...job.needs].sort(), ["publish-openvsx", "publish-vscode"]);
  assert.equal(job.concurrency["cancel-in-progress"], false);
  const wait = indexOf("github-release", (s) => runOf(s).includes("verify-release-provenance.cjs") && runOf(s).includes("--vscode") && runOf(s).includes("--openvsx") && runOf(s).includes("--wait"));
  const attach = indexOf("github-release", (s) => runOf(s).includes("release-artifacts.cjs publish-release"));
  assert.ok(wait >= 0 && attach > wait);
  assert.ok(!fs.readFileSync(path.join(REPO, ".github", "workflows", "release.yml"), "utf8").includes("--clobber"));
});

test("checkouts in jobs that hold a secret, contents write or the guard token do not persist credentials", () => {
  for (const job of ["build", "publish-vscode", "publish-openvsx", "github-release"]) {
    for (const s of steps(job).filter(usesCheckout)) assert.equal(s.with?.["persist-credentials"], false, job);
  }
});

test("only the build job packages; its guard runs first, unconditionally, naming itself; the set is kept 90 days", () => {
  const packagers = Object.keys(jobs).filter((j) => (jobs[j].steps ?? []).some((s) => runOf(s).includes("package-all-targets.cjs")));
  assert.deepEqual(packagers, ["build"]);
  const guardAt = indexOf("build", (s) => runOf(s).includes("release-artifacts.cjs already-published"));
  const pack = indexOf("build", (s) => runOf(s).includes("package-all-targets.cjs"));
  assert.ok(guardAt >= 0 && guardAt < pack);
  const guard = steps("build")[guardAt];
  assert.ok(unconditional(guard) && jobs.build["continue-on-error"] === undefined, "guard has no if:/continue-on-error");
  assert.ok(guard.name && !guard.name.includes("${{"), "the guard step has a static name");
  assert.equal(argAfter(runOf(guard), "--self-step"), guard.name, "self-presence names the guard step itself");
  assert.deepEqual(jobs.build.permissions, { contents: "read", actions: "read" });
  const upload = steps("build").find((s) => String(s.uses ?? "").startsWith("actions/upload-artifact@") && s.with?.name === "vsix-targets");
  assert.equal(upload.with["retention-days"], 90);
});

test("runs for the same tag are serialized, never cancelled", () => {
  assert.equal(wf.concurrency?.["cancel-in-progress"], false);
  assert.match(String(wf.concurrency?.group), /github\.ref/);
});

test("the rehearsal proves the guard's lookups on real data before any tag exists", () => {
  const job = qual.jobs["package-all"];
  assert.deepEqual(job.permissions, { contents: "read", actions: "read" });
  const history = steps("package-all", qual).find((s) => runOf(s).includes("release-artifacts.cjs history-check"));
  assert.ok(history && unconditional(history));
  assert.equal(argAfter(runOf(history), "--workflow"), "native-vsix-qualification.yml");
  assert.equal(argAfter(runOf(history), "--self-step"), history.name);
  assert.match(runOf(history), /--ref "\$\{GITHUB_REF_NAME\}"/);
  const lookups = steps("package-all", qual).find((s) => runOf(s).includes("release-artifacts.cjs already-published"));
  assert.ok(lookups && lookups["continue-on-error"] === undefined, "the published lookup is conditional only through LD19 (T1.25)");
  assert.equal(argAfter(runOf(lookups), "--checks"), "vscode,openvsx,release");
});

test("#616 release workflow builds PDF after VSIX packaging and gates publishing on the full artifact set", () => {
  const pack = indexOf("build", (s) => runOf(s).includes("package-all-targets.cjs"));
  const pdf = indexOf("build", (s) => runOf(s).includes("build-release-notes-pdf.cjs"));
  const verify = indexOf("build", (s) => runOf(s).includes("release-artifacts.cjs verify-set"));
  const upload = indexOf("build", (s) => String(s.uses ?? "").startsWith("actions/upload-artifact@") && s.with?.name === "vsix-targets");
  assert.ok(pack >= 0 && pack < pdf && pdf < verify && verify < upload, "release set must be fully built and checked before uploading");
  const render = steps("build")[pdf];
  assert.ok(unconditional(render), "mandatory PDF rendering cannot be skipped or ignored");
  assert.match(runOf(render), /--version/);
  for (const job of ["publish-vscode", "publish-openvsx"]) {
    const pub = steps(job).find((s) => s.name === PUBLISH_STEP);
    assert.ok(pub);
    assert.ok(runOf(pub).includes("awk '$2 ~ /\\.vsix$/ { print $2 }'"), job + " must publish only VSIX lines, never PDF");
    assert.ok(indexOf(job, (s) => runOf(s).includes("release-artifacts.cjs verify-set")) < indexOf(job, (s) => s.name === PUBLISH_STEP));
  }
});

test("#616 native release rehearsal includes mandatory PDF before verify/rehearse for v6.0.12+", () => {
  const pkg = steps("package-all", qual);
  const render = pkg.findIndex((s) => runOf(s).includes("build-release-notes-pdf.cjs"));
  const testSet = pkg.findIndex((s) => runOf(s).includes("release-artifacts.cjs verify-set"));
  const rehearsal = pkg.findIndex((s) => runOf(s).includes("release-artifacts.cjs rehearse"));
  assert.ok(render >= 0 && render < testSet && testSet <= rehearsal);
  assert.ok(runOf(pkg[render]).includes("pdfRequired"));
  assert.ok(runOf(pkg[render]).includes("playwright install"));
  assert.ok(pkg[render].if === undefined && pkg[render]["continue-on-error"] === undefined);
});

test("#463 PR-1: every job that uploads, publishes or attaches refuses a set with the embedded runtime first", () => {
  const block = (s) => runOf(s).includes("release-artifacts.cjs runtime-release-block");
  const verify = (s) => runOf(s).includes("release-artifacts.cjs verify-set");
  const upload = indexOf("build", (s) => String(s.uses ?? "").startsWith("actions/upload-artifact@") && s.with?.name === "vsix-targets");
  const b = indexOf("build", block);
  assert.ok(b > indexOf("build", verify) && b < upload && unconditional(steps("build")[b]), `build: block ${b}, upload ${upload}`);
  for (const job of ["publish-vscode", "publish-openvsx", "github-release"]) {
    const i = indexOf(job, block);
    const act = indexOf(job, (s) => s.name === PUBLISH_STEP || runOf(s).includes("publish-release"));
    assert.ok(i > indexOf(job, verify) && i < act && unconditional(steps(job)[i]), `${job}: block ${i}, act ${act}`);
  }
});

test("#463 PR-1: the qualification workflow probes the embedded runtime on all 8 targets", () => {
  const legs = qual.jobs.smoke.strategy.matrix.include.map((l) => l.target).sort();
  assert.deepEqual(legs, ["alpine-arm64", "alpine-x64", "darwin-arm64", "darwin-x64", "linux-arm64", "linux-x64", "win32-arm64", "win32-x64"]);
  const probe = steps("smoke", qual).find((s) => runOf(s).includes("embedded-runtime/probe-runtime.cjs"));
  assert.ok(probe && unconditional(probe), "an unconditional probe-runtime step");
});

// T1.25 (#463 PR-1, LD19, owner decision 12): a qualification_only dispatch
// skips only the rehearsal's published lookup; nothing else in either workflow
// depends on it, so it cannot make a run release evidence.
const LOOKUP_IF = "${{ github.event_name != 'workflow_dispatch' || !inputs.qualification_only }}";
const SCOPE_IF = "${{ github.event_name == 'workflow_dispatch' && inputs.qualification_only }}";
// Evaluates the two LD19 conditions, which use only ==, !=, ||, && and ! over
// github.event_name and inputs.qualification_only, as the Actions runner would.
const evaluate = (expr, github, inputs) => {
  const body = /^\$\{\{ (.+) \}\}$/.exec(expr)?.[1];
  assert.ok(body && /^[\w.!=|&' ]+$/.test(body), `unexpected expression ${expr}`);
  return Boolean(new Function("github", "inputs", `return (${body});`)(github, inputs));
};
const CASES = [
  ["push", { event_name: "push" }, {}],
  ["dispatch default", { event_name: "workflow_dispatch" }, { qualification_only: false }],
  ["dispatch qualification_only", { event_name: "workflow_dispatch" }, { qualification_only: true }],
];

test("T1.25 qualification_only skips only the published lookup and never reaches the release workflow", () => {
  assert.deepEqual(qual.on.workflow_dispatch.inputs.qualification_only, {
    description: qual.on.workflow_dispatch.inputs.qualification_only.description,
    type: "boolean", required: false, default: false,
  });
  assert.deepEqual(qual.on.push.branches, ["release/v*-rc*"]);
  const pkg = steps("package-all", qual);
  const lookup = pkg.find((s) => runOf(s).includes("release-artifacts.cjs already-published"));
  const scope = pkg.find((s) => s.name === "Record the qualification-only scope");
  assert.equal(lookup.if, LOOKUP_IF);
  assert.equal(scope.if, SCOPE_IF);
  assert.deepEqual(CASES.map(([, g, i]) => evaluate(lookup.if, g, i)), [true, true, false]);
  assert.deepEqual(CASES.map(([, g, i]) => evaluate(scope.if, g, i)), [false, false, true]);
  assert.deepEqual(pkg.filter((s) => s.if !== undefined), [lookup, scope], "no other package-all step is conditional");
  assert.ok(!/already-published|gh |curl /.test(runOf(scope)), "the scope step only reports");
  assert.ok(!JSON.stringify(qual.jobs.smoke).includes("qualification_only"));
  assert.ok(!fs.readFileSync(path.join(REPO, ".github", "workflows", "release.yml"), "utf8").includes("qualification_only"));
  const guard = steps("build").find((s) => runOf(s).includes("release-artifacts.cjs already-published"));
  assert.ok(guard && unconditional(guard) && !runOf(guard).includes("--checks"));
});
