const test = require('node:test');
const assert = require('node:assert');
const { check, mailto } = require('../../assets/form.js');

const ok = { name: 'Aida', email: 'aida@mail.kz', message: 'Hello, I want to talk about an internship.' };

test('valid input has no errors', () => assert.deepStrictEqual(check(ok), {}));
test('empty / spaces-only name is rejected', () => assert.strictEqual(check({ ...ok, name: '   ' }).name, 'name'));
test('bad emails are rejected', () => {
  for (const e of ['', 'aida', 'aida@', 'aida@mail', 'a b@mail.kz']) assert.strictEqual(check({ ...ok, email: e }).email, 'email', e);
});
test('message boundaries: 9 short, 10 ok, 800 ok, 801 long (spaces trimmed)', () => {
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(9) }).message, 'short');
  assert.strictEqual(check({ ...ok, message: '  ' + 'x'.repeat(9) + '  ' }).message, 'short');
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(10) }).message, undefined);
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(800) }, 800).message, undefined);
  assert.strictEqual(check({ ...ok, message: 'x'.repeat(801) }, 800).message, 'long');
});

test('mailto for the longest allowed Kazakh message stays under ~5000 chars', () => {
  const url = mailto('me@x.kz', 'Хабарлама', { ...ok, message: 'ә'.repeat(800) });
  assert.ok(url.length < 5000, String(url.length));
});
test('mailto encodes Kazakh text and special characters exactly', () => {
  const v = { name: 'Айгүл', email: 'a@b.kz', message: 'Сәлем & <b>hi</b>?' };
  const url = mailto('me@x.kz', 'Сайттан хабарлама', v);
  const expected = 'mailto:me@x.kz?subject=' + encodeURIComponent('Сайттан хабарлама: Айгүл') +
    '&body=' + encodeURIComponent('Сәлем & <b>hi</b>?\n\n— Айгүл <a@b.kz>');
  assert.strictEqual(url, expected);
  assert.ok(!/[<> ]/.test(url), 'raw special chars must be encoded');
});
