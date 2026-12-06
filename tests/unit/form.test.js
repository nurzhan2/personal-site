const test = require('node:test');
const assert = require('node:assert');
const { check, mailto } = require('../../assets/form.js');

const ok = { name: 'Aida', email: 'aida@mail.kz', message: 'Hello, I want to talk about an internship.' };

test('valid input has no errors', () => assert.deepStrictEqual(check(ok), {}));
test('empty / spaces-only name is rejected', () => assert.strictEqual(check({ ...ok, name: '   ' }).name, 'name'));
test('bad emails are rejected', () => {
  for (const e of ['', 'aida', 'aida@', 'aida@mail', 'a b@mail.kz']) assert.strictEqual(check({ ...ok, email: e }).email, 'email', e);
});
test('message boundaries: 9 short, 10 ok, 1000 ok, 1001 long', () => {
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(9) }).message, 'short');
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(10) }).message, undefined);
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(1000) }).message, undefined);
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(1001) }).message, 'long');
});
test('mailto encodes Kazakh text and special characters', () => {
  const url = mailto('me@x.kz', 'Сайттан хабарлама', { ...ok, message: 'Сәлем & <b>hi</b>?' });
  assert.ok(url.startsWith('mailto:me@x.kz?subject='));
  assert.ok(!/[<>&]b/.test(url.split('?')[1].replace(/&body=/, '')), 'raw special chars must be encoded');
  assert.ok(decodeURIComponent(url.split('&body=')[1]).includes('Сәлем & <b>hi</b>?'));
});
