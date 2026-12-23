// Preview branch only: a copy of the seed data, so the preview needs no database.
export const universities = [
    {
      name: 'LUMS - Lahore University of Management Sciences',
      slug: 'lums-lahore',
      emailDomains: ['lums.edu.pk'],
      city: 'Lahore',
      province: 'Punjab',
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
      emailDomains: ['nust.edu.pk',  'seecs.edu.pk'],
      city: 'Islamabad',
      province: 'Federal',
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
      emailDomains: ['giki.edu.pk'],
      city: 'Topi, Swabi',
      province: 'Khyber Pakhtunkhwa',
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
      emailDomains: ['nu.edu.pk'],
      city: 'Lahore / Islamabad',
      province: 'Punjab',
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
      emailDomains: ['comsats.edu.pk'],
      city: 'Islamabad',
      province: 'Federal',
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
      emailDomains: ['iba.edu.pk'],
      city: 'Karachi',
      province: 'Sindh',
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
      emailDomains: ['uet.edu.pk'],
      city: 'Lahore',
      province: 'Punjab',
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
