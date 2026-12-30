import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isElectiveSlot, mergeCourses, offersProgram, PLAN_REF, titleSlug } from '../src/lib/plan-courses.ts';

const course = (semester: number, code: string | null, title: string, credits = '3') => ({ semester, code, title, credits });
const programs = [
  { name: 'BS Computer Science', courses: [course(1, 'CS101', 'Programming'), course(2, 'CS102', 'Data Structures'), course(7, null, 'Elective-I')] },
  { name: 'BS Artificial Intelligence', courses: [course(1, 'CS101', 'Programming'), course(3, 'CS102', 'Data Structures')] },
];
const row = { id: 'r1', slug: 'programming', code: 'CS101', title: 'Programming', semester: null, credits: null, sourceUrl: null };

test('a course shared by programs is listed once, in every semester it is taught', () => {
  const list = mergeCourses(programs, []);
  assert.equal(list.length, 3);
  const data = list.find((c) => c.slug === 'data-structures')!;
  assert.deepEqual(data.semesters, [2, 3]);
  assert.deepEqual(data.programs, ['BS Computer Science', 'BS Artificial Intelligence']);
  assert.equal(data.ref, `${PLAN_REF}data-structures`);
});

test('elective places are marked, not offered for review', () => {
  assert.equal(isElectiveSlot('Elective-I'), true);
  assert.equal(isElectiveSlot('Social Sciences Electives'), true);
  assert.equal(isElectiveSlot('Elect. Engineering Drawing'), false);
  assert.equal(mergeCourses(programs, []).filter((c) => c.slot).length, 1);
});

test('a reviewed course keeps the plan semester, and an agreed correction overrides the plan', () => {
  const [plain] = mergeCourses(programs, [row]).filter((c) => c.id === 'r1');
  assert.deepEqual(plain.semesters, [1]);
  assert.equal(plain.credits, '3');
  const fixed = mergeCourses(programs, [{ ...row, title: 'Programming Fundamentals', semester: 2, credits: '4', sourceUrl: 'https://example.test/outline' }]);
  assert.equal(fixed.filter((c) => c.code === 'CS101').length, 1);
  assert.deepEqual(fixed.find((c) => c.id === 'r1')!.semesters, [2]);
  assert.equal(fixed.find((c) => c.id === 'r1')!.planSlug, 'programming');
  assert.equal(fixed.find((c) => c.id === 'r1')!.title, 'Programming Fundamentals');
  // A row nobody corrected, like the starting sample courses, does not overrule the plan.
  const [sample] = mergeCourses(programs, [{ ...row, slug: 'cs-201', code: 'CS-201' }]).filter((c) => c.id === 'r1');
  assert.equal(sample.code, 'CS101');
});

test('courses students added sit beside the plan, electives with no semester', () => {
  const list = mergeCourses(programs, [{ ...row, id: 'r2', slug: 'cs-450', code: 'CS450', title: 'Robotics' }]);
  const added = list.find((c) => c.id === 'r2')!;
  assert.deepEqual([added.semesters, added.planSlug, added.ref], [[], null, 'r2']);
});

test('a program belongs to the department its plan names, or the one with the same subject', () => {
  const dept = (name: string, school: string | null = null) => ({ name, school });
  const program = (name: string, offeredBy: string | null) => ({ name, offeredBy });
  assert.equal(offersProgram(dept('Department of Computer Science (Islamabad E-8 Campus)'), program('BS Information Technology', 'Department of Computer Science, Islamabad E-8 Campus')), true);
  assert.equal(offersProgram(dept('Department of Computer Science'), program('BS Computer Science', null)), true);
  assert.equal(offersProgram(dept('Department of Computer Science', 'School of Computing'), program('BS Computer Science', 'School of Computing, Islamabad')), true);
  assert.equal(offersProgram(dept('Department of Computer Science', 'School of Computing'), program('BS Computer Science', 'NUST Balochistan Campus')), false);
  assert.equal(offersProgram(dept('Department of AI and Data Science'), program('BS Data Science', null)), false);
  assert.equal(offersProgram(dept('Department of Physics'), program('BS Computer Science', null)), false);
});

test('course addresses come from the title', () => {
  assert.equal(titleSlug('Calculus & Analytical Geometry (I)'), 'calculus-and-analytical-geometry-i');
});

test('two spellings of one course are listed once, and both addresses still find it', () => {
  const list = mergeCourses(
    [
      { name: 'A', courses: [course(1, 'CS220', 'Database Management Systems'), course(2, 'MM101', 'Materials, Nanotech, and Sustainability')] },
      { name: 'B', courses: [course(1, 'CS220', 'Database Management System'), course(2, 'MM101, MM101L', 'Materials, Nanotechnology Sustainability')] },
    ],
    []
  );
  assert.deepEqual(list.map((c) => c.title), ['Database Management Systems', 'Materials, Nanotech, and Sustainability']);
  assert.deepEqual(list[0].aliases, ['database-management-system']);
  assert.deepEqual(list[1].aliases, ['materials-nanotechnology-sustainability']);
});

test('a lab, a second part or another course under the same number stays separate', () => {
  const titles = ['Machine Learning', 'Machine Learning Lab', 'Final Year Project I', 'Final Year Project II', 'Cloud Computing', 'Field Experience', 'GEN(NS) General Course', 'GEN(SS) General Course'];
  const list = mergeCourses([{ name: 'A', courses: titles.map((t) => course(1, 'CS401', t)) }], []);
  assert.equal(list.length, titles.length);
});
