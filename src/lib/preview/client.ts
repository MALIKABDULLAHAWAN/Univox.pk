// Preview branch only: answers the few read queries the screens make.
import { universities } from './starting-data';

const rows = universities.map((u) => ({
  id: u.slug,
  slug: u.slug,
  name: u.name,
  city: u.city,
  province: u.province,
  description: u.description,
  emailDomains: u.emailDomains,
  websiteUrl: u.websiteUrl,
  fees: u.fees
    .map((f, i) => ({ id: `${u.slug}-fee-${i}`, programName: f.program, amount: f.amount, sourceUrl: f.source, lastVerified: null }))
    .sort((a, b) => a.programName.localeCompare(b.programName)),
  scholarships: u.scholarships.map((s, i) => ({ id: `${u.slug}-s-${i}`, title: s.title, coverage: s.coverage })),
  departments: u.depts.map((d) => ({
    id: `${u.slug}-${d.slug}`,
    slug: d.slug,
    name: d.name,
    _count: { reviews: 0 },
    courses: d.slug === 'seecs' || d.slug === 'cs' ? [{ id: `${u.slug}-${d.slug}-cs-201`, slug: 'cs-201', code: 'CS-201', title: 'Data Structures & Algorithms', _count: { reviews: 0 } }] : [],
    instructors: [] as { id: string; name: string; designation: string }[],
  })),
  reviews: [] as never[],
}));

type Where = { id?: string; slug?: string };
const find = (where: Where) => rows.find((u) => u.id === where.id || u.slug === where.slug) ?? null;

const client = {
  university: {
    findMany: async () => [...rows].sort((a, b) => a.name.localeCompare(b.name)),
    findUnique: async ({ where }: { where: Where }) => find(where),
    findUniqueOrThrow: async ({ where }: { where: Where }) => find(where)!,
  },
  department: {
    findFirst: async ({ where }: { where: { slug: string; university: { slug: string } } }) => {
      const university = find(where.university);
      const department = university?.departments.find((d) => d.slug === where.slug);
      return department ? { ...department, university } : null;
    },
  },
  course: {
    findFirst: async ({ where }: { where: { slug: string; department: { slug: string; university: { slug: string } } } }) => {
      const university = find(where.department.university);
      const department = university?.departments.find((d) => d.slug === where.department.slug);
      const course = department?.courses.find((c) => c.slug === where.slug);
      return course ? { ...course, departmentId: department!.id, department: { ...department, university } } : null;
    },
  },
  review: { findMany: async () => [] },
  savedUniversity: { findMany: async () => [], findUnique: async () => null },
  // So the review form itself can be seen. Submitting it fails: there is nowhere to write.
  affiliation: { findUnique: async () => ({ status: 'VERIFIED' }) },
};

export default client;
