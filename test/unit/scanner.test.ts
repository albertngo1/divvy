// Scanner plumbing, against a fake `claude` on PATH. No network, no real model, no real repo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "divvy-scanner-"));

function script(file: string, body: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body, { mode: 0o755 });
}

// Run a line of JS that uses lib.mjs, with `fake` standing in for the claude CLI.
function withClaude(fake: string, js: string, env: Record<string, string> = {}) {
  const dir = tmp();
  script(path.join(dir, "claude"), `#!/bin/bash\ncd ${JSON.stringify(dir)}\n${fake}\n`);
  const r = spawnSync(process.execPath, ["--input-type=module", "-e",
    `import * as lib from ${JSON.stringify(path.join(ROOT, "scanner/lib.mjs"))};\n${js}`],
    { encoding: "utf8", env: { PATH: `${dir}:/usr/bin:/bin`, ...env } });
  const read = (f: string) => fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), "utf8") : "";
  return { ...r, read };
}

const RECORD = `printf '%s\\n' "$@" > args; echo "$CLAUDE_CODE_EFFORT_LEVEL" > effort; echo '[]'`;

test("claude runs on Opus 5.5 at max effort, even if the environment asks for less", () => {
  const r = withClaude(RECORD, `await lib.callClaude("hi")`, { CLAUDE_CODE_EFFORT_LEVEL: "low" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.read("args"), /--model\nclaude-opus-5-5\n--effort\nmax\n/);
  assert.equal(r.read("effort").trim(), "max");
});

test("DIVVY_EFFORT and DIVVY_MODEL override the pins", () => {
  const r = withClaude(RECORD, `await lib.callClaude("hi")`, { DIVVY_EFFORT: "high", DIVVY_MODEL: "m" });
  assert.match(r.read("args"), /--model\nm\n--effort\nhigh\n/);
});

test("unparseable JSON is asked for once more", () => {
  const r = withClaude(`echo x >> calls; if [ $(wc -l < calls) -eq 1 ]; then echo '[{"a":"b"c"}]'; else echo '[{"a":1}]'; fi`,
    `console.log(JSON.stringify(await lib.askForIdeas("hi")))`);
  assert.equal(r.stdout.trim(), '[{"a":1}]', r.stderr);
  assert.equal(r.read("calls"), "x\nx\n");
});

test("a second bad reply and a failing claude both reject, without looping", () => {
  const js = `await lib.askForIdeas("hi").catch((e) => console.log(e.message))`;
  const bad = withClaude(`echo x >> calls; echo sorry`, js);
  assert.match(bad.stdout, /no JSON array/);
  assert.equal(bad.read("calls"), "x\nx\n");
  const down = withClaude(`echo x >> calls; exit 1`, js);
  assert.match(down.stdout, /claude exited 1/);
  assert.equal(down.read("calls"), "x\n");
});

test("a character cut in half between two pieces of the reply survives", () => {
  const r = withClaude(`printf '["caf\\303'; sleep 0.3; printf '\\251"]'`, `console.log(await lib.askForIdeas("hi"))`);
  assert.match(r.stdout, /café/, r.stdout + r.stderr);
});

test("a claude that runs past the timeout is reported as timed out", () => {
  const js = `await lib.callClaude("hi").catch((e) => console.log(e.message))`;
  const killed = withClaude(`exec sleep 30`, js, { DIVVY_TIMEOUT_MS: "500" });
  assert.match(killed.stdout, /500 ms timeout/);
  // the real CLI traps SIGTERM and exits 143 (this hid two dropped news batches)
  const trapped = withClaude(`exit 143`, js);
  assert.match(trapped.stdout, /timeout/);
});

// run.sh in a throwaway repo with a local bare remote; `node` is faked so no generator runs.
function runSh(env: Record<string, string>, staged = "") {
  const dir = tmp(), home = path.join(dir, "home"), repo = path.join(dir, "repo"), remote = path.join(dir, "remote.git");
  fs.mkdirSync(path.join(home, ".config/claude"), { recursive: true });
  fs.writeFileSync(path.join(home, ".config/claude/claude-token.txt"), "fake\n");
  fs.writeFileSync(path.join(home, ".gitconfig"), "[user]\n name = t\n email = t@example.com\n[init]\n defaultBranch = main\n");
  script(path.join(home, ".local/bin/node"), `#!/bin/bash\ncase "$1" in *scan.mjs) echo new >> public/data/ideas.json;; esac\n`);
  fs.mkdirSync(path.join(repo, "public/data"), { recursive: true });
  fs.mkdirSync(path.join(repo, "scanner"));
  fs.copyFileSync(path.join(ROOT, "scanner/run.sh"), path.join(repo, "scanner/run.sh"));
  fs.writeFileSync(path.join(repo, "public/data/ideas.json"), "old\n");
  const e = { HOME: home, PATH: "/usr/bin:/bin" };
  const git = (...a: string[]) => {
    const r = spawnSync("git", a, { cwd: repo, encoding: "utf8", env: e });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  spawnSync("git", ["init", "-q", "--bare", remote], { env: e });
  git("init", "-q"); git("add", "."); git("commit", "-qm", "start");
  git("remote", "add", "origin", remote); git("push", "-qu", "origin", "HEAD");
  if (staged) { fs.writeFileSync(path.join(repo, staged), "half done\n"); git("add", staged); }
  const r = spawnSync("bash", ["scanner/run.sh"], { cwd: repo, encoding: "utf8", env: { ...e, ...env } });
  assert.equal(r.status, 0, r.stderr);
  if (staged) return git("show", "--name-only", "--format=", "HEAD");
  return git("rev-list", "--count", "@{u}..HEAD") + " " + git("rev-list", "--count", "HEAD");
}

test("run.sh with DIVVY_NO_PUSH=1 commits but leaves the remote alone", () => {
  assert.equal(runSh({ DIVVY_NO_PUSH: "1" }), "1 2"); // one commit ahead, two in total
});

test("run.sh still pushes by default", () => {
  assert.equal(runSh({}), "0 2");
});

test("run.sh never publishes other work that happens to be staged", () => {
  assert.equal(runSh({}, "draft.txt"), "public/data/ideas.json");
});
