import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  adminReason,
  canWriteIn,
  codeKey,
  courseSlug,
  findDuplicate,
  goesLive,
  titleKey,
} from '../src/lib/contribution-rules.ts';

test('students write only in their own department, or about the university as a whole', () => {
  assert.equal(canWriteIn('cs', 'cs'), true);
  assert.equal(canWriteIn('ai', 'cs'), false);
  assert.equal(canWriteIn(null, 'cs'), false);
  assert.equal(canWriteIn(null, null), true);
  assert.equal(canWriteIn('cs', null), true);
});

test('five agreements publish, and one disagreement stops it', () => {
  const item = { agree: 5, disagree: 0, needsAdmin: false };
  assert.equal(goesLive(item), true);
  assert.equal(goesLive({ ...item, agree: 4 }), false);
  assert.equal(goesLive({ ...item, agree: 50, disagree: 1 }), false);
  assert.equal(goesLive({ ...item, needsAdmin: true }), false);
});

test('the admin is asked about disagreements, held text and items open for two weeks', () => {
  const now = new Date('2027-01-20T00:00:00Z');
  const item = { disagree: 0, needsAdmin: false, createdAt: new Date('2027-01-10T00:00:00Z') };
  assert.equal(adminReason(item, now), null);
  assert.equal(adminReason({ ...item, disagree: 1 }, now), 'A classmate disagreed');
  assert.equal(adminReason({ ...item, needsAdmin: true }, now), 'Held by the text filter');
  assert.equal(adminReason({ ...item, createdAt: new Date('2027-01-06T00:00:00Z') }, now), 'Open for two weeks');
});

test('the same course written differently is found, except the one being corrected', () => {
  const listed = [{ id: 'a', code: 'CS-101', title: 'Programming & Problem Solving' }];
  assert.equal(codeKey('cs 101'), 'CS101');
  assert.equal(titleKey('  Programming and  Problem-Solving '), 'programming and problem solving');
  assert.equal(findDuplicate(listed, { code: 'cs101', title: 'Anything' })?.id, 'a');
  assert.equal(findDuplicate(listed, { code: 'CS999', title: 'programming and problem solving' })?.id, 'a');
  assert.equal(findDuplicate(listed, { code: 'CS101', title: 'Programming & Problem Solving' }, 'a'), undefined);
  assert.equal(findDuplicate(listed, { code: 'CS102', title: 'Data Structures' }), undefined);
});

test('course addresses are clean and never repeat', () => {
  assert.equal(courseSlug('CS 101', new Set()), 'cs-101');
  assert.equal(courseSlug('CS-101', new Set(['cs-101', 'cs-101-2'])), 'cs-101-3');
});
