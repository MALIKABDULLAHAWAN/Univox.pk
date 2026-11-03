import { PrismaClient, BudgetTier, Role, ReviewStatus } from '@prisma/client';
import { createHash } from 'crypto';

const prisma = new PrismaClient();

function generateReviewHash(comment: string, userId: string) {
  return createHash('sha256').update(comment + userId + Date.now().toString()).digest('hex');
}

async function main() {
  console.log('Seeding UniVox PK verified data...');

  // 1. Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@univox.pk' },
    update: {},
    create: {
      email: 'admin@univox.pk',
      name: 'UniVox Admin',
      role: Role.ADMIN,
      credibility: 100,
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: 'student1@seecs.edu.pk' },
    update: {},
    create: {
      email: 'student1@seecs.edu.pk',
      name: 'CyberKnight',
      role: Role.STUDENT,
      credibility: 85,
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: 'student2@lums.edu.pk' },
    update: {},
    create: {
      email: 'student2@lums.edu.pk',
      name: 'LahoreScholar',
      role: Role.STUDENT,
      credibility: 90,
    },
  });

  const student3 = await prisma.user.upsert({
    where: { email: 'student3@nu.edu.pk' },
    update: {},
    create: {
      email: 'student3@nu.edu.pk',
      name: 'KernelCoder',
      role: Role.STUDENT,
      credibility: 75,
    },
  });

  // 2. Real Pakistani Universities
  const universities = [
    {
      name: 'LUMS - Lahore University of Management Sciences',
      slug: 'lums-lahore',
      city: 'Lahore',
      province: 'Punjab',
      budgetTier: BudgetTier.PREMIUM,
      feeRange: 'PKR 1,200,000 / year',
      score: 94.0,
      description: 'Pakistan’s leading private research university renowned for business, humanities, and computer science.',
      websiteUrl: 'https://lums.edu.pk',
      fees: [
        { program: 'BS Computer Science', amount: 1200000, source: 'https://lums.edu.pk/admissions/undergraduate-fees' },
        { program: 'BSc (Hons) Accounting and Finance', amount: 1250000, source: 'https://lums.edu.pk/admissions/undergraduate-fees' },
      ],
      scholarships: [
        { title: 'National Outreach Programme (NOP)', coverage: '100% full-ride tuition, hostel & stipend' },
        { title: 'Merit Scholarship', coverage: 'Up to 100% tuition for top 100 admitted applicants' },
      ],
      depts: [
        { name: 'Syed Babar Ali School of Science and Engineering (SBASSE)', slug: 'sbasse' },
        { name: 'Suleman Dawood School of Business (SDSB)', slug: 'sdsb' },
      ],
    },
    {
      name: 'National University of Sciences & Technology (NUST)',
      slug: 'nust-islamabad',
      city: 'Islamabad',
      province: 'Federal',
      budgetTier: BudgetTier.MID_RANGE,
      feeRange: 'PKR 420,000 / year',
      score: 92.0,
      description: 'Premier national science and engineering research institution ranked among Asia’s top universities.',
      websiteUrl: 'https://nust.edu.pk',
      fees: [
        { program: 'BS Computer Science', amount: 420000, source: 'https://nust.edu.pk/admissions/fee-structure' },
        { program: 'BS Electrical Engineering', amount: 420000, source: 'https://nust.edu.pk/admissions/fee-structure' },
      ],
      scholarships: [
        { title: 'HEC Need Based Scholarship', coverage: '100% tuition coverage for deserving families' },
        { title: 'NUST Internal Need Trust', coverage: 'Interest-free deferred payment and fee waivers' },
      ],
      depts: [
        { name: 'School of Electrical Engineering & Computer Science (SEECS)', slug: 'seecs' },
        { name: 'NUST Business School (NBS)', slug: 'nbs' },
      ],
    },
    {
      name: 'GIKI - Ghulam Ishaq Khan Institute',
      slug: 'giki-topi',
      city: 'Topi, Swabi',
      province: 'Khyber Pakhtunkhwa',
      budgetTier: BudgetTier.PREMIUM,
      feeRange: 'PKR 850,000 / year',
      score: 88.0,
      description: 'Dedicated residential engineering and computing institute known for high-caliber alumni and intensive campus culture.',
      websiteUrl: 'https://giki.edu.pk',
      fees: [
        { program: 'BS Artificial Intelligence', amount: 850000, source: 'https://giki.edu.pk/admissions' },
        { program: 'BS Mechanical Engineering', amount: 850000, source: 'https://giki.edu.pk/admissions' },
      ],
      scholarships: [
        { title: 'Khyber Pakhtunkhwa Chief Minister Scholarship', coverage: 'Full financial aid for provincial residents' },
        { title: 'GIKI Alumni Need-based Aid', coverage: '50% to 100% tuition support' },
      ],
      depts: [
        { name: 'Faculty of Computer Science and Engineering', slug: 'fcse' },
        { name: 'Faculty of Mechanical Engineering', slug: 'fme' },
      ],
    },
    {
      name: 'FAST-NUCES',
      slug: 'fast-nuces',
      city: 'Lahore / Islamabad',
      province: 'Punjab',
      budgetTier: BudgetTier.MID_RANGE,
      feeRange: 'PKR 380,000 / year',
      score: 85.0,
      description: 'Pioneering computer science and software engineering university famous for producing top industry engineers.',
      websiteUrl: 'https://nu.edu.pk',
      fees: [
        { program: 'BS Software Engineering', amount: 380000, source: 'https://nu.edu.pk/admissions/fees' },
        { program: 'BS Data Science', amount: 380000, source: 'https://nu.edu.pk/admissions/fees' },
      ],
      scholarships: [
        { title: 'FAST Financial Assistance Program', coverage: 'Need-based concession up to 75%' },
        { title: 'Merit Concession', coverage: 'Full semester waiver for batch top rankers' },
      ],
      depts: [
        { name: 'Department of Computer Science', slug: 'cs' },
        { name: 'Department of Software Engineering', slug: 'se' },
      ],
    },
    {
      name: 'COMSATS University Islamabad',
      slug: 'comsats-islamabad',
      city: 'Islamabad',
      province: 'Federal',
      budgetTier: BudgetTier.BUDGET_FRIENDLY,
      feeRange: 'PKR 180,000 / year',
      score: 79.0,
      description: 'Public research university with multiple regional campuses offering affordable high-volume computing and sciences.',
      websiteUrl: 'https://comsats.edu.pk',
      fees: [
        { program: 'BS Computer Science', amount: 180000, source: 'https://comsats.edu.pk/admissions' },
        { program: 'BS Electrical Engineering', amount: 180000, source: 'https://comsats.edu.pk/admissions' },
      ],
      scholarships: [
        { title: 'Ehsaas Undergraduate Scholarship', coverage: '100% tuition + monthly stipend' },
        { title: 'Qarz-e-Hasna Scheme', coverage: 'Interest-free student loans' },
      ],
      depts: [
        { name: 'Department of Computer Science', slug: 'cs' },
      ],
    },
    {
      name: 'IBA - Institute of Business Administration',
      slug: 'iba-karachi',
      city: 'Karachi',
      province: 'Sindh',
      budgetTier: BudgetTier.PREMIUM,
      feeRange: 'PKR 750,000 / year',
      score: 91.0,
      description: 'One of the oldest and most respected business and social science colleges in South Asia.',
      websiteUrl: 'https://iba.edu.pk',
      fees: [
        { program: 'BBA', amount: 750000, source: 'https://iba.edu.pk/financial-aid' },
      ],
      scholarships: [
        { title: 'National Talent Hunt Program (NTHP)', coverage: 'Full sponsorship for talented underprivileged students' },
      ],
      depts: [
        { name: 'School of Business Studies', slug: 'sbs' },
      ],
    },
    {
      name: 'UET Lahore - University of Engineering & Technology',
      slug: 'uet-lahore',
      city: 'Lahore',
      province: 'Punjab',
      budgetTier: BudgetTier.BUDGET_FRIENDLY,
      feeRange: 'PKR 95,000 / year',
      score: 76.0,
      description: 'Historic public engineering university established in 1921 with extensive provincial alumni presence.',
      websiteUrl: 'https://uet.edu.pk',
      fees: [
        { program: 'BSc Civil Engineering', amount: 95000, source: 'https://uet.edu.pk' },
      ],
      scholarships: [
        { title: 'Punjab Educational Endowment Fund (PEEF)', coverage: 'Provincial merit-based stipend' },
      ],
      depts: [
        { name: 'Faculty of Civil Engineering', slug: 'civil' },
      ],
    },
  ];

  for (const u of universities) {
    const uni = await prisma.university.upsert({
      where: { slug: u.slug },
      update: {
        score: u.score,
        feeRange: u.feeRange,
      },
      create: {
        name: u.name,
        slug: u.slug,
        city: u.city,
        province: u.province,
        budgetTier: u.budgetTier,
        feeRange: u.feeRange,
        description: u.description,
        score: u.score,
        websiteUrl: u.websiteUrl,
      },
    });

    // Create Departments
    for (const d of u.depts) {
      const dept = await prisma.department.upsert({
        where: { universityId_slug: { universityId: uni.id, slug: d.slug } },
        update: {},
        create: {
          name: d.name,
          slug: d.slug,
          universityId: uni.id,
          score: u.score,
        },
      });

      // Add a course if CS or SE
      if (d.slug === 'seecs' || d.slug === 'cs') {
        const course = await prisma.course.upsert({
          where: { departmentId_slug: { departmentId: dept.id, slug: 'cs-201' } },
          update: {},
          create: {
            code: 'CS-201',
            title: 'Data Structures & Algorithms',
            slug: 'cs-201',
            departmentId: dept.id,
          },
        });
      }
    }

    // Add Fees
    for (const f of u.fees) {
      const existingFee = await prisma.fee.findFirst({
        where: { universityId: uni.id, programName: f.program },
      });
      if (!existingFee) {
        await prisma.fee.create({
          data: {
            universityId: uni.id,
            programName: f.program,
            amount: f.amount,
            period: 'YEAR',
            sourceUrl: f.source,
          },
        });
      }
    }

    // Add Scholarships
    for (const s of u.scholarships) {
      const existingScholarship = await prisma.scholarship.findFirst({
        where: { universityId: uni.id, title: s.title },
      });
      if (!existingScholarship) {
        await prisma.scholarship.create({
          data: {
            universityId: uni.id,
            title: s.title,
            coverage: s.coverage,
            description: `Official financial assistance program for ${uni.name}.`,
          },
        });
      }
    }
  }

  // Create Sample Verified Reviews
  const nustUni = await prisma.university.findUnique({ where: { slug: 'nust-islamabad' } });
  if (nustUni) {
    const revComment = 'SEECS labs at NUST are world-class. The high-performance compute cluster helped tremendously during my final year deep learning thesis. Career office support is genuinely proactive.';
    await prisma.review.create({
      data: {
        userId: student1.id,
        universityId: nustUni.id,
        program: 'BS Computer Science',
        enrollmentYear: 2022,
        overallRating: 5,
        curriculum: 5,
        facilities: 5,
        teaching: 4,
        affordability: 4,
        comment: revComment,
        status: ReviewStatus.PUBLISHED,
        hash: generateReviewHash(revComment, student1.id),
        isAnonymous: true,
      },
    });
  }

  console.log('Seed data successfully seeded with verified Pakistani universities!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
