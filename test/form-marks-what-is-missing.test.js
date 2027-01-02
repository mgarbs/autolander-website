// A question that stops a form is marked in red, and every question that has to be answered carries the star. Until January 1, 2027
// the role and the name were not marked: the message stood only at the end of the form, and the question itself looked optional.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');

test('the free-month form names the question behind every message', () => {
  const source = read('team-free/TeamFreeForm.jsx');
  const fields = [...source.slice(source.indexOf('function problemWith'), source.indexOf('export default')).matchAll(/return \['[^']+'(?:, '(\w+)')?\]/g)].map((match) => match[1]);
  assert.deepEqual(fields, ['fullName', 'email', 'phone', 'role', 'vehicleCount', 'inventoryUrl']);
  for (const field of fields) {
    assert.match(source.match(/const NO_ERRORS = \{[^}]+\}/)[0], new RegExp(`\\b${field}: false`));
    assert.match(source, new RegExp(`aria-invalid=\\{invalid\\.${field}\\}`));
  }
});

test('the demo form marks the question before it stops', () => {
  const source = read('components/DemoApplication.jsx');
  const checks = source.slice(source.indexOf('const submit = async'), source.indexOf("setPhase('submitting')"));
  const stops = [...checks.matchAll(/setFormError\('[^']+'\);\n\s+(setInvalid\(\(v\) => \(\{ \.\.\.v, (\w+): true \}\)\);)?/g)].map((match) => match[2]);
  assert.deepEqual(stops, ['fullName', 'email', 'phone', 'role', 'vehicleCount', 'inventoryUrl']);
});

test('the role carries the star like the number of vehicles, in both forms', () => {
  for (const file of ['team-free/TeamFreeForm.jsx', 'components/DemoApplication.jsx']) {
    const source = read(file);
    for (const label of ['Your role', 'Vehicles in inventory']) assert.ok(source.includes(`${label} <span aria-hidden="true">*</span>`), `${label} in ${file}`);
  }
});
