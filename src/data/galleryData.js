const assetUrl = (p) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`;

export const GALLERY_CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'Roads & Civil', label: 'Roads & Civil' },
  { id: 'Institutional Builds', label: 'Institutional Builds' },
  { id: 'Facilities & Fleet', label: 'Facilities & Fleet' },
  { id: 'Site Execution', label: 'Site Execution' },
];

export const PAST_PROJECTS_GALLERY = [
  {
    id: 'gal-01',
    title: 'Dual Carriageway — UNIZIK Awka',
    category: 'Roads & Civil',
    location: 'Awka, Anambra State',
    imageUrl: assetUrl('images/dual-carriageway-completed-by-rojel-nig-ltf-for-unizik-awka.jpg'),
    description:
      'Completed full-width asphaltic dual carriageway with reinforced concrete kerbs, central median, and stormwater drainage for Nnamdi Azikiwe University, Awka.',
  },
  {
    id: 'gal-02',
    title: 'Main Entrance Gate — Nnamdi Azikiwe University',
    category: 'Roads & Civil',
    location: 'Awka, Anambra State',
    imageUrl: assetUrl('images/completed-beautiful-gate-main-entrance-gate-for-nnamdi-azikiwe-university-awka.jpg'),
    description:
      'Landmark reinforced-concrete institutional entrance gateway with architectural canopy, security control booths, and paved multi-lane approach.',
  },
  {
    id: 'gal-03',
    title: 'Completed Lecture Hall Complex — ESUT',
    category: 'Institutional Builds',
    location: 'Enugu State',
    imageUrl: assetUrl('images/completed-lecture-hall-for-esut-by-rojel-nig-ltd.jpg'),
    description:
      'Turnkey reinforced-concrete lecture theatre complex engineered and delivered for Enugu State University of Science & Technology.',
  },
  {
    id: 'gal-04',
    title: 'Faculty of Pharmaceutical Sciences — UNN',
    category: 'Institutional Builds',
    location: 'Nsukka, Enugu State',
    imageUrl: assetUrl('images/completed-pharmacy-building-unn-by-rojel-nig-ltd.jpg'),
    description:
      'Purpose-built academic pharmacy building featuring specialized laboratory suites, staff offices, and durable exterior finishes.',
  },
  {
    id: 'gal-05',
    title: 'Aerial View — Lecture Hall & Offices, Fed Poly Oko',
    category: 'Institutional Builds',
    location: 'Oko, Anambra State',
    imageUrl: assetUrl('images/aerial-view-of-lecture-hall-fed-poly-oko.jpg'),
    description:
      'Aerial view of completed lecture theatre and administrative office wing delivered with full site drainage and roofing systems.',
  },
  {
    id: 'gal-06',
    title: 'Lecture Hall & Administrative Offices — Fed Poly Oko',
    category: 'Institutional Builds',
    location: 'Oko, Anambra State',
    imageUrl: assetUrl('images/view-of-completed-lecture-hall-and-offices-for-fed-poly-oko-by-halcon-engr-asso.jpg'),
    description:
      'Front elevation of the completed lecture theatre and office block constructed to institutional structural standards.',
  },
  {
    id: 'gal-07',
    title: 'General Studies Building — UNN Nsukka',
    category: 'Institutional Builds',
    location: 'Nsukka, Enugu State',
    imageUrl: assetUrl('images/front-view-of-general-studies-building-unn-by-halcon-engr-asso.jpg'),
    description:
      'Multi-level General Studies academic complex engineered with structural concrete framing and high-capacity lecture wings.',
  },
  {
    id: 'gal-08',
    title: 'Pharmaceutical Sciences Complex — ESUT (Front View)',
    category: 'Institutional Builds',
    location: 'Enugu State',
    imageUrl: assetUrl('images/front-view-of-completed-pharmacuetical-building-for-esut-by-halcon-engrn-asso.jpg'),
    description:
      'Completed front elevation of the ESUT Pharmaceutical Sciences academic building with covered colonnade and paved forecourt.',
  },
  {
    id: 'gal-09',
    title: 'Pharmaceutical Building — Exterior Completion',
    category: 'Institutional Builds',
    location: 'South-East Nigeria',
    imageUrl: assetUrl('images/completed-pharmacuetical-building-by-halcon-engr-asso.jpg'),
    description:
      'Turnkey university pharmaceutical facility featuring reinforced concrete frames, custom glazing, and external perimeter works.',
  },
  {
    id: 'gal-10',
    title: 'Completed Central Store Complex — UNIZIK Awka',
    category: 'Facilities & Fleet',
    location: 'Awka, Anambra State',
    imageUrl: assetUrl('images/completed-central-store-for-unizik-awka-by-halcon-engr-asso.jpg'),
    description:
      'Heavy-duty institutional central store and logistics complex built with industrial concrete slabs and high-clearance storage bays.',
  },
  {
    id: 'gal-11',
    title: 'Head Office Facility & Heavy Equipment Yard (View 1)',
    category: 'Facilities & Fleet',
    location: 'KM 8 Enugu–Abakaliki Exp., Enugu',
    imageUrl: assetUrl('images/head-office-facility-with-equipment0001.jpg'),
    description:
      'Rojel Nigeria Limited’s Enugu headquarters yard housing earthmoving machinery, heavy construction plant, and mobilization fleet.',
  },
  {
    id: 'gal-12',
    title: 'Head Office Facility & Equipment Fleet (View 2)',
    category: 'Facilities & Fleet',
    location: 'KM 8 Enugu–Abakaliki Exp., Enugu',
    imageUrl: assetUrl('images/head-office-facility-with-equipment0002.jpg'),
    description:
      'Operational headquarters and heavy plant staging bay supporting rapid deployment across Enugu, Port Harcourt, and Abuja.',
  },
  {
    id: 'gal-13',
    title: 'Head Office Operations & Plant Yard (View 3)',
    category: 'Facilities & Fleet',
    location: 'KM 8 Enugu–Abakaliki Exp., Enugu',
    imageUrl: assetUrl('images/head-office-facility-with-equipment0003.jpg'),
    description:
      'Owned construction machinery, fabrication bay, and corporate engineering headquarters on the Enugu–Abakaliki Expressway.',
  },
  {
    id: 'gal-14',
    title: 'Structural Construction & Site Mobilization — Phase I',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/img-20220813-wa0037.jpg'),
    description:
      'Active civil construction site showing precision structural concrete works and quality-controlled field supervision.',
  },
  {
    id: 'gal-15',
    title: 'Structural Construction & Site Mobilization — Phase II',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/img-20220813-wa0040.jpg'),
    description:
      'Field engineering crew executing heavy structural framework, masonry, and reinforced beam placement.',
  },
  {
    id: 'gal-16',
    title: 'Civil Infrastructure & Roadway Works — 2025 Field Log',
    category: 'Roads & Civil',
    location: 'Nigeria',
    imageUrl: assetUrl('images/img-20250624-wa0054.jpg'),
    description:
      'Ongoing heavy civil works and site grading executed by Rojel Nigeria Limited’s field engineering team.',
  },
  {
    id: 'gal-17',
    title: 'Active Site Engineering & Concrete Works — Jul 2025 (A)',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/img-20250707-wa0072.jpg'),
    description:
      'Progress documentation of reinforced concrete construction and site earthworks under strict HSE oversight.',
  },
  {
    id: 'gal-18',
    title: 'Active Site Engineering & Concrete Works — Jul 2025 (B)',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/img-20250707-wa0073.jpg'),
    description:
      'Heavy-duty structural reinforcement and civil engineering execution across active project corridors.',
  },
  {
    id: 'gal-19',
    title: 'Project Delivery & Site Inspection — Jul 2025',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/img-20250724-wa0096.jpg'),
    description:
      'Completed civil engineering milestones inspected for structural integrity and surface finish quality.',
  },
  {
    id: 'gal-20',
    title: 'Field Archive — Civil Works Milestone 01',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/wp-20140508-001.jpg'),
    description:
      'Historical field execution record showcasing Rojel Nigeria Limited’s long-standing track record in heavy construction.',
  },
  {
    id: 'gal-21',
    title: 'Field Archive — Civil Works Milestone 02',
    category: 'Site Execution',
    location: 'Nigeria',
    imageUrl: assetUrl('images/wp-20140508-002.jpg'),
    description:
      'Site construction milestone highlighting foundation preparation, drainage alignment, and structural progress.',
  },
  ...Array.from({ length: 20 }, (_, i) => {
    const num = String(i + 1).padStart(2, '0');
    const categories = ['Roads & Civil', 'Institutional Builds', 'Site Execution', 'Facilities & Fleet'];
    const cat = categories[i % categories.length];
    return {
      id: `gal-photo-${num}`,
      title: `Rojel Engineering Project Showcase #${num}`,
      category: cat,
      location: 'Nigeria',
      imageUrl: assetUrl(`images/photo-${num}.jpg`),
      description:
        'Field photography from Rojel Nigeria Limited’s completed and ongoing major construction, civil engineering, and infrastructure portfolio.',
    };
  }),
];
