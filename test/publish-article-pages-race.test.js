import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// #240: the 11-24 and 12-07 "Publish article" runs failed at the Pages deploy with "No artifacts
// named github-pages were found": the deploy read the run's artifact list about half a second
// after the upload finalized, before the list showed it. Nobody heard about it, so the 12-07
// article stayed a 404. The workflow now waits until the artifact is listed, and a failed run
// posts one Slack line through a secret that is read only through env.

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const yaml = readFileSync(resolve(ROOT, '.github', 'workflows', 'publish-article.yml'), 'utf8').replace(/\r\n/g, '\n');

// The publish job's steps, each as its raw YAML text (steps sit at six spaces of indent).
function steps(source) {
  const start = source.indexOf('\n    steps:\n');
  assert.ok(start >= 0, 'publish job has a steps list');
  const body = source.slice(start + '\n    steps:\n'.length);
  const out = [];
  for (const line of body.split('\n')) {
    if (/^ {6}- /.test(line)) out.push(line);
    else if (out.length && (/^ {7,}\S/.test(line) || line.trim() === '' || /^ {6}#/.test(line))) out[out.length - 1] += `\n${line}`;
    else if (/^\S/.test(line) || /^ {1,5}\S/.test(line)) break;
  }
  // A comment line belongs to the step after it, not the one before.
  return out.map((step) => step.replace(/\n {6}#[^\n]*/g, '').trimEnd());
}
const all = steps(yaml);
const index = (needle) => all.findIndex((step) => step.includes(needle));
function runOf(step) {
  const match = step.match(/\n {8}run: \|\n([\s\S]*)$/);
  assert.ok(match, 'step has a run block');
  return match[1];
}

test('the deploy waits until this run lists the github-pages artifact', () => {
  const upload = index('uses: actions/upload-pages-artifact@v3');
  const wait = index('name: Wait until the Pages artifact is listed for this run');
  const deploy = index('uses: actions/deploy-pages@v4');
  assert.ok(upload >= 0 && wait >= 0 && deploy >= 0, 'upload, wait and deploy steps exist');
  assert.equal(wait, upload + 1, 'the wait comes right after the upload');
  assert.equal(deploy, wait + 1, 'the deploy comes right after the wait');

  const step = all[wait];
  assert.match(step, /GH_TOKEN: \$\{\{ github\.token \}\}/);
  assert.match(step, /RUN_ID: \$\{\{ github\.run_id \}\}/);
  const run = runOf(step);
  // The same list the deploy reads: this run's artifacts, by name.
  assert.match(run, /gh api "repos\/\$REPO\/actions\/runs\/\$RUN_ID\/artifacts\?name=github-pages" --jq '\.total_count'/);
  assert.match(run, /for attempt in \$\(seq 1 18\)/);
  assert.match(run, /sleep 5/);
  // It never fails the job itself: the deploy result stays the visible outcome.
  assert.doesNotMatch(run, /exit 1/);
  assert.doesNotMatch(step, /continue-on-error/);
});

test('permissions add read-only actions access and keep the publish rights', () => {
  const block = yaml.match(/\npermissions:\n((?: {2}[^\n]*\n)+)/);
  assert.ok(block, 'top-level permissions block');
  const perms = Object.fromEntries(block[1].split('\n').map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#')).map((line) => line.split(/:\s*/)));
  assert.deepEqual(perms, { contents: 'write', pages: 'write', 'id-token': 'write', actions: 'read' });
});

test('a failed publish posts one Slack line; the secret is env-only and an unset secret is a warning', () => {
  const last = all[all.length - 1];
  assert.match(last, /name: Post to Slack when the publish failed/);
  assert.match(last, /\n {8}if: failure\(\)\n/);
  assert.match(last, /SLACK_WEBHOOK_URL: \$\{\{ secrets\.SLACK_OPS_WEBHOOK_URL \}\}/);
  assert.equal((yaml.match(/secrets\.SLACK_OPS_WEBHOOK_URL/g) || []).length, 1, 'the secret appears once, in this env');
  const run = runOf(last);
  assert.doesNotMatch(run, /\$\{\{/, 'no expression is interpolated into the shell');
  assert.match(run, /if \[ -z "\$SLACK_WEBHOOK_URL" \]; then\n\s+echo "::warning::[^"\n]*"\n\s+exit 0\n\s+fi/);
  assert.match(run, /jq -n --arg text "\$text" '\{text: \$text\}'/);
  assert.match(run, /curl -sS --fail -m 10 /);
  assert.match(run, /exit 0\s*$/);
  // The slug comes from the job env and is reduced to slug characters before it reaches Slack.
  assert.match(run, /slug=\$\(printf '%s' "\$ARTICLE_SLUG" \| tr -cd 'a-z0-9-' \| cut -c1-120\)/);
  assert.match(last, /DEPLOY_OUTCOME: \$\{\{ steps\.deployment\.outcome \}\}/);
  assert.match(run, /the article is not live on autolander\.ai/);
});
