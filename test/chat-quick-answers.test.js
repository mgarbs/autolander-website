// The chat's instant answers state plan prices and posts per day as plain text. This fails when
// a plan card changes and the chat answer does not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('the chat plan answer states the prices and posts per day of the plan cards', () => {
  const answer = read('src/components/ChatAssistant.jsx').match(/q: 'Which plan do I need\?',\s+a: '([^']+)'/)[1];
  const cards = [...read('src/sections/DeferredLandingSections.jsx').matchAll(/name: "([^"]+)",\s+monthly: (\d+)[\s\S]*?posts: "(\d+)?/g)];
  assert.equal(cards.length, 4);
  for (const [, name, monthly, perDay] of cards) {
    const words = perDay
      ? new RegExp(`${name} (is )?\\$${monthly}( a month)? for ${perDay}\\b`)
      : new RegExp(`${name} starts at \\$${monthly} a month`);
    assert.match(answer, words, name);
  }
});
