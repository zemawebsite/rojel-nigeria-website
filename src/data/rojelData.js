export const CLOUDFLARE_MEDIA_CDN = 'https://rojel-media.pages.dev';

export const assetUrl = (relPath) => {
  const cleaned = String(relPath).replace(/^\/+/, '');
  if (cleaned.startsWith('images/')) {
    return `${CLOUDFLARE_MEDIA_CDN}/${cleaned}`;
  }
  return `${import.meta.env.BASE_URL}${cleaned}`;
};

export const COMPANY = {
  shortName: 'ROJEL NIG. LTD',
  fullName: 'Rojel Nigeria Limited',
  foundedYear: '1992',
  tagline: 'Engineers • Manufacturers • Merchants',
  specialization: 'Major Construction Works and Engineering',
  primaryPhone: '08033097772',
  primaryPhoneFormatted: '+234 (0) 803 309 7772',
  primaryEmail: 'rojelnigeria@gmail.com',
  headOfficeAddress: 'KM 8 Enugu-Abakaliki Expressway, Enugu, Enugu State, Nigeria',
  leadership: [
    {
      role: 'Chairman',
      name: 'Engr. Joel Onyemelukwe',
      badge: 'BOARD CHAIRMAN',
      tag: 'Strategic Governance & Major Infrastructure',
      accent: '#F5C400',
      strap: 'gold',
      initials: 'JO',
      tenure: 'Major Construction & Industrial Leadership',
      quote:
        'Decades of engineering discipline built on enduring Nigerian infrastructure, reliable manufacturing, and total client accountability.',
    },
    {
      role: 'Managing Director',
      name: 'Engr. Nnanyelugo Onyemelukwe',
      badge: 'MANAGING DIRECTOR',
      tag: 'EPC Delivery, Civil Works & Technical Operations',
      accent: '#FFE7A5',
      strap: 'ink',
      initials: 'NO',
      tenure: 'Civil, Oil & Gas EPC & Structural Engineering',
      quote:
        'Every road, bridge, drilling pad, and steel structure we deliver carries Rojel Nigeria Limited’s pledge of engineering rigor and zero-compromise quality.',
    },
  ],
};

export const FLAGSHIP_TERRAIN_CARDS = [
  {
    id: 'civil',
    code: '01 // CIVIL & TRANSPORT',
    title: 'Roads, Bridges & Heavy Civil Works',
    subtitle: 'Arterial dual-carriageways, concrete bridges, deep foundation piling & drainage culverts.',
    stubLabel: 'ONSHORE & URBAN',
    cta: 'Scope Civil Works',
    tint: 'paper',
    cadType: 'bridge',
    imageUrl: assetUrl('images/completed-beautiful-gate-main-entrance-gate-for-nnamdi-azikiwe-university-awka.jpg'),
    imagePosition: 'center 32%',
    discipline: 'Civil works, design and Construction',
    terrain: 'Onshore',
    highlights: ['Civil Design & Construction', 'Road & Bridge Construction', 'Rigid & Flexible Pavements'],
  },
  {
    id: 'oilgas',
    code: '02 // INSTITUTIONAL & INDUSTRIAL',
    title: 'Lecture Halls, Factories & Complexes',
    subtitle: 'Turnkey university complexes, pharmaceutical facilities, high-rise offices & residential estates.',
    stubLabel: 'BUILDINGS & FACILITIES',
    cta: 'Scope Buildings',
    tint: 'butter',
    cadType: 'factory',
    imageUrl: assetUrl('images/completed-pharmacy-building-unn-by-rojel-nig-ltd.jpg'),
    imagePosition: 'center center',
    discipline: 'Facility/Factory, High-rise office and Residential Buildings',
    terrain: 'Onshore',
    highlights: ['University & Institutional Builds', 'Factories & High-Rises', 'Turnkey EPC Contract Services'],
  },
  {
    id: 'marine',
    code: '03 // FLEET, OILFIELD & EPC',
    title: 'Heavy Equipment, Drilling Pads & Steel',
    subtitle: 'Owned heavy plant fleet, swamp drilling pads, shoreline dredging, structural steel & hook-ups.',
    stubLabel: 'ONSHORE • SWAMP • OFFSHORE',
    cta: 'Scope EPC & Marine',
    tint: 'steel',
    cadType: 'marine',
    imageUrl: assetUrl('images/head-office-facility-with-equipment0003.jpg'),
    discipline: 'EPC Contract Services',
    terrain: 'Offshore / Marine',
    highlights: ['Owned Heavy Plant & Fleet', 'Swamp Drilling Pads & Dredging', 'Offshore Steel & Flow-Lines'],
  },
];

export const SERVICE_PILLARS = [
  {
    id: 'civil-transport',
    index: '01 //',
    category: 'civil',
    title: 'Civil Works & Transport Infrastructure',
    description:
      'Full-lifecycle civil engineering design and heavy construction for arterial roads, reinforced concrete bridges, and rigid & flexible pavements built for high commercial axle loads.',
    scope: 'Civil Design • Roads • Bridges • Rigid & Flexible Pavements',
    items: [1, 2, 3, 11],
  },
  {
    id: 'oil-gas-epc',
    index: '02 //',
    category: 'oilgas',
    title: 'Oil & Gas Field & EPC Contracting',
    description:
      'Turnkey land and swamp oil drilling location preparation, rigid hard-standing drilling pads, engineered waste pits, overhead storage reservoirs, and full EPC contract execution.',
    scope: 'Drilling Location Prep • Drilling Pads • Reservoirs • EPC',
    items: [10, 11, 17],
  },
  {
    id: 'marine-hydraulic',
    index: '03 //',
    category: 'marine',
    title: 'Marine, Shoreline & Hydraulic Works',
    description:
      'Deep and shallow foundation piling, marine jetty construction, shoreline protection, dredging, dams, special concrete retaining structures, oil spill bunds, culverts & irrigation channels.',
    scope: 'Piles & Jetties • Dredging • Dams • Drainage & Irrigation',
    items: [4, 6, 7, 8, 9],
  },
  {
    id: 'steel-pipelines',
    index: '04 //',
    category: 'steel',
    title: 'Structural Steel, Plant & Pipelines',
    description:
      'Precision structural steel construction and fabrication across onshore, swamp, and offshore environments, plus plant & machinery installation, flow lines, pipe fabrication, laying & hook-ups.',
    scope: 'Steel Fabrication • Plant Machinery • Flow Lines • Hook-Ups',
    items: [13, 16],
  },
  {
    id: 'industrial-buildings',
    index: '05 //',
    category: 'steel',
    title: 'Industrial & Commercial Buildings',
    description:
      'End-to-end structural engineering and construction for industrial factories, specialized facilities, high-rise office towers, and modern residential complexes.',
    scope: 'Factories • Industrial Facilities • High-Rise Offices • Residential',
    items: [5],
  },
  {
    id: 'environmental-fm',
    index: '06 //',
    category: 'environmental',
    title: 'Environmental & Facility Management',
    description:
      'Design, installation, and maintenance of industrial waste treatment plants, environmental engineering & waste management, and comprehensive project & facility management services.',
    scope: 'Waste Treatment Plants • Environmental • Project & Facility Mgmt',
    items: [12, 14, 15],
  },
];

export const ALL_17_COMPETENCES = [
  { num: '01', text: 'Civil works, design and Construction', category: 'civil' },
  { num: '02', text: 'Road Construction', category: 'civil' },
  { num: '03', text: 'Bridge Construction', category: 'civil' },
  { num: '04', text: 'Foundation works (Deep and Shallow) Piles and jetty', category: 'marine' },
  { num: '05', text: 'Facility/Factory, High-rise office and Residential Buildings', category: 'steel' },
  { num: '06', text: 'Dam and special concrete Retaining Structures and oil spill Bunds', category: 'marine' },
  { num: '07', text: 'Shoreline Protection and Dredging works', category: 'marine' },
  { num: '08', text: 'Regular Hydraulic Structures, Drainage Structures, Culverts', category: 'marine' },
  { num: '09', text: 'Irrigation Channels', category: 'marine' },
  { num: '10', text: 'Land and swamp oil Drilling Location Preparation', category: 'oilgas' },
  { num: '11', text: 'Construction of Rigid Hard-Standing Drilling Pads, Rigid & Flexible Civil Works, Pavements, Waste Pits & Overhead Storage/Reservoir', category: 'oilgas' },
  { num: '12', text: 'Design, Installation and Maintenance of Waste Treatment Plants', category: 'environmental' },
  { num: '13', text: 'Structural Steel Construction and Fabrication Works (Onshore, Swamp Areas, Offshore)', category: 'steel' },
  { num: '14', text: 'Project and Facility Management Services', category: 'environmental' },
  { num: '15', text: 'Environmental Engineering and Waste Management', category: 'environmental' },
  { num: '16', text: 'Offshore/Onshore Plant and Machinery Installation, Laying of Flow Lines, Pipe Fabrication, Laying and Hook-Ups', category: 'steel' },
  { num: '17', text: 'EPC Contract Services', category: 'oilgas' },
];

export const FILTER_TABS = [
  { id: 'all', label: 'ALL 17 COMPETENCES' },
  { id: 'civil', label: 'CIVIL & BRIDGES' },
  { id: 'oilgas', label: 'OIL & GAS EPC' },
  { id: 'marine', label: 'MARINE & HYDRAULIC' },
  { id: 'steel', label: 'STEEL & BUILDINGS' },
  { id: 'environmental', label: 'ENVIRONMENTAL & FM' },
];

export const REEL_PROJECTS = [
  {
    type: 'chapter',
    tag: 'CHAPTER 01',
    title: 'Roads & Civil Works',
    subtitle: 'Dual-carriageways & landmark gateways',
  },
  {
    type: 'card',
    id: 'reel-unizik-road',
    tilt: -1.6,
    frameColor: '#F5C400',
    cadType: 'bridge',
    imageUrl: assetUrl('images/dual-carriageway-completed-by-rojel-nig-ltf-for-unizik-awka.jpg'),
    tag: 'ROAD CONSTRUCTION // UNIZIK AWKA',
    title: 'Dual Carriageway Completed by Rojel Nig. Ltd',
    terrain: 'Anambra State • Onshore',
    specs: 'Full-width asphaltic dual carriageway, kerbs, medians, and stormwater drainage constructed for Nnamdi Azikiwe University, Awka.',
  },
  {
    type: 'card',
    id: 'reel-unizik-gate',
    tilt: 1.4,
    frameColor: '#1E1E1E',
    cadType: 'factory',
    imageUrl: assetUrl('images/completed-beautiful-gate-main-entrance-gate-for-nnamdi-azikiwe-university-awka.jpg'),
    tag: 'MONUMENTAL CIVIL // UNIZIK AWKA',
    title: 'Main Entrance Gate — Nnamdi Azikiwe University',
    terrain: 'Awka • Architectural Civil',
    specs: 'Iconic reinforced-concrete architectural gateway, security booths, paved approach lanes, and structural steel canopy.',
  },
  {
    type: 'chapter',
    tag: 'CHAPTER 02',
    title: 'Institutional Builds',
    subtitle: 'University halls, labs & complexes',
  },
  {
    type: 'card',
    id: 'reel-esut-hall',
    tilt: -1.4,
    frameColor: '#F5C400',
    cadType: 'factory',
    imageUrl: assetUrl('images/completed-lecture-hall-for-esut-by-rojel-nig-ltd.jpg'),
    tag: 'INSTITUTIONAL BUILDING // ESUT',
    title: 'Completed Lecture Hall — ESUT',
    terrain: 'Enugu State • Turnkey Build',
    specs: 'Multi-storey reinforced concrete lecture hall complex engineered and delivered end-to-end by Rojel Nigeria Limited.',
  },
  {
    type: 'card',
    id: 'reel-unn-pharmacy',
    tilt: 1.6,
    frameColor: '#1E1E1E',
    cadType: 'factory',
    imageUrl: assetUrl('images/completed-pharmacy-building-unn-by-rojel-nig-ltd.jpg'),
    tag: 'ACADEMIC FACILITY // UNN NSUKKA',
    title: 'Completed Pharmacy Building — UNN',
    terrain: 'Nsukka, Enugu State',
    specs: 'Purpose-built Faculty of Pharmaceutical Sciences facility featuring specialized laboratories, offices, and structural finishes.',
  },
  {
    type: 'card',
    id: 'reel-oko-aerial',
    tilt: -1.5,
    frameColor: '#F5C400',
    cadType: 'factory',
    imageUrl: assetUrl('images/aerial-view-of-lecture-hall-fed-poly-oko.jpg'),
    tag: 'AERIAL COMPLETION // FED POLY OKO',
    title: 'Lecture Hall & Offices — Federal Polytechnic Oko',
    terrain: 'Anambra State • Institutional',
    specs: 'Aerial view of completed lecture theatre and administrative office complex delivered with full site drainage and access paving.',
  },
  {
    type: 'card',
    id: 'reel-unn-gs',
    tilt: 1.4,
    frameColor: '#1E1E1E',
    cadType: 'factory',
    imageUrl: assetUrl('images/front-view-of-general-studies-building-unn-by-halcon-engr-asso.jpg'),
    tag: 'INSTITUTIONAL BUILD // UNN',
    title: 'General Studies Building — UNN',
    terrain: 'University of Nigeria, Nsukka',
    specs: 'Large-capacity multi-level General Studies academic complex engineered with full structural concrete framing and exterior finishes.',
  },
  {
    type: 'chapter',
    tag: 'CHAPTER 03',
    title: 'Facilities & Fleet',
    subtitle: 'Industrial stores & heavy equipment',
  },
  {
    type: 'card',
    id: 'reel-unizik-store',
    tilt: -1.5,
    frameColor: '#F5C400',
    cadType: 'factory',
    imageUrl: assetUrl('images/completed-central-store-for-unizik-awka-by-halcon-engr-asso.jpg'),
    tag: 'INDUSTRIAL FACILITY // UNIZIK AWKA',
    title: 'Completed Central Store Complex — UNIZIK',
    terrain: 'Awka • Industrial Warehouse',
    specs: 'Heavy-duty institutional central storage and logistics facility with reinforced concrete floor slab and perimeter security works.',
  },
  {
    type: 'card',
    id: 'reel-hq-fleet',
    tilt: 1.4,
    frameColor: '#1E1E1E',
    cadType: 'marine',
    imageUrl: assetUrl('images/head-office-facility-with-equipment0001.jpg'),
    tag: 'HEAD OFFICE & PLANT // ENUGU HQ',
    title: 'Head Office Facility & Heavy Equipment Fleet',
    terrain: 'KM 8 Enugu-Abakaliki Exp.',
    specs: 'Rojel Nigeria Limited’s Enugu headquarters yard housing earthmoving machinery, heavy construction plant, and mobilization equipment.',
  },
];

export const EPC_ROADMAP = [
  {
    num: '01',
    title: 'Geotechnical Survey & Civil Design',
    desc: 'Topographic mapping, soil & swamp bearing analysis, hydraulic modeling, and structural engineering blueprints.',
    badge: 'PRE-CONSTRUCTION',
    chipBg: '#F5C400',
  },
  {
    num: '02',
    title: 'Procurement, Manufacturing & Steel Fab',
    desc: 'In-house structural steel fabrication, certified material sourcing, merchant logistics, and heavy plant mobilization.',
    badge: 'FABRICATION',
    chipBg: '#FFE7A5',
  },
  {
    num: '03',
    title: 'Site Preparation & Heavy Civil Works',
    desc: 'Road & bridge construction, deep & shallow foundation piling, rigid hard-standing drilling pads, dams & spill bunds.',
    badge: 'FIELD EXECUTION',
    chipBg: '#F5C400',
  },
  {
    num: '04',
    title: 'Plant, Pipelines & Marine Hook-Ups',
    desc: 'Offshore & onshore plant machinery installation, flow lines, pipe fabrication, laying, dredging & marine hook-ups.',
    badge: 'INSTALLATION',
    chipBg: '#FFE7A5',
  },
  {
    num: '05',
    title: 'Commissioning, Waste Plants & Facility Mgmt',
    desc: 'QA/QC load & hydrostatic testing, waste treatment plant installation & maintenance, and lifecycle facility management.',
    badge: 'HANDOVER & HSE',
    chipBg: '#F5C400',
  },
];

export const REGIONAL_OFFICES = [
  {
    id: 'enugu',
    featured: true,
    tag: 'HEAD OFFICE // FLAGSHIP',
    city: 'Enugu State',
    address: 'KM 8 Enugu-Abakaliki Expressway, P.M.B. 01552, Enugu, Enugu State, Nigeria.',
    phones: ['0803 309 7772', '+234(0)806 254 3284', '+234(0)701 584 2753'],
    primaryTel: '+2348033097772',
    mapsUrl: 'https://maps.google.com/?q=Km+8+Enugu+Abakaliki+Expressway+Enugu+Nigeria',
  },
  {
    id: 'ph',
    featured: false,
    cardTheme: 'black',
    tag: 'SOUTH-SOUTH HUB',
    city: 'Port Harcourt',
    address: '234 Port Harcourt-Aba Express Way, Port Harcourt, Rivers State, Nigeria.',
    phones: ['+234(0)806 409 7045'],
    primaryTel: '+2348064097045',
    mapsUrl: 'https://maps.google.com/?q=234+Port+Harcourt+Aba+Express+Way+Port+Harcourt+Nigeria',
  },
  {
    id: 'abuja',
    featured: false,
    cardTheme: 'white',
    tag: 'FEDERAL CAPITAL HUB',
    city: 'Abuja, FCT',
    address: '28 Kitwe Street, Wuse Zone 4, Abuja, FCT, Nigeria.',
    phones: ['+234(0)803 704 4325'],
    primaryTel: '+2348037044325',
    mapsUrl: 'https://maps.google.com/?q=28+Kitwe+Street+Wuse+Zone+4+Abuja+Nigeria',
  },
];

export const TRIPARTITE_DIVISIONS = [
  {
    code: 'ROENG',
    name: 'Rojel Engineers',
    subtitle: 'Construction & Engineering Design',
    accent: '#F5C400',
    description:
      'High record of success executing Civil, Roads, Building, Mechanical, and Electrical Engineering works as Main Contractors, Sub-Contractors, or in strategic Partnership arrangements.',
    highlights: [
      'Civil, Roads & Building Works',
      'Mechanical & Electrical Engineering',
      'Main, Sub-Contractor & Partnership Delivery',
    ],
  },
  {
    code: 'ROM',
    name: 'Rojel Manufacturing',
    subtitle: 'Construction Materials Production',
    accent: '#FFE7A5',
    description:
      'Dedicated in-house manufacturing of durable construction materials—spanning the design and fabrication of structural steelworks, precast concrete units, and roofing systems.',
    highlights: [
      'Design & Production of Steel Structures',
      'Sandcrete & Precast Concrete Materials',
      'Tropical Roofing Materials',
    ],
  },
  {
    code: 'ROS',
    name: 'Rojel Merchants & Supplies',
    subtitle: 'Importation, Equipment & General Supply',
    accent: '#FFFFFF',
    description:
      'Reliable importation and nationwide supply of specialized engineering infrastructure, heavy construction plants, institutional systems, and essential operational equipment.',
    highlights: [
      'Bailey Bridges & Construction Plants/Equipment',
      'Computer Hardware, Software & Security Devices',
      'Automobiles, Office, Hospital & Household Equipment',
    ],
  },
];

export const VISION_MISSION = {
  eyebrow: 'CORPORATE PURPOSE // VISION & MISSION',
  mission: {
    code: '01 // OUR MISSION',
    title: 'Quality Delivery, Safely & Expeditiously',
    body: 'To provide quality engineering, manufacturing, and technical supply services to State and Federal Governments, multinational oil prospecting companies, private firms, and individuals efficiently and expeditiously—solving complex engineering challenges through appropriate modern technological methods while strictly upholding safe working procedures for our personnel, work environment, and ecosystem protection.',
    highlights: [
      'Efficient & expeditious quality delivery',
      'Appropriate & SAFE modern technological methods',
      'Personnel safety, work-environment & ecosystem protection',
    ],
  },
  vision: {
    code: '02 // OUR VISION',
    title: 'Nigeria’s Benchmark Indigenous Engineering Group',
    body: 'To stand as Nigeria’s premier indigenous engineering, manufacturing, and merchandising organization—empowering our qualified engineers through continuous refresher courses in safe modern innovations, sustaining nationwide board representation and cordial host-community relationships, and delivering enduring infrastructure across Civil, Roads, Building, Mechanical, Electrical, and Oil & Gas sectors.',
    highlights: [
      'Continuous engineer refresher training in safe innovations',
      'Nationwide Board & cordial host-community partnerships',
      'Unified tripartite strength across ROENG, ROM & ROS',
    ],
  },
};

export const MD_INTRODUCTION = {
  eyebrow: 'CORPORATE INTRODUCTION // ESTABLISHED 1992',
  heading: 'Over three decades of indigenous engineering excellence.',
  paragraphs: [
    'ROJEL NIGERIA LIMITED is a fully registered indigenous company that has been delivering professional services since 1992 to State and Federal Governments, multinational oil prospecting companies and industries, private firms, and individuals across Nigeria. We are structured to deliver efficient, high-impact solutions across engineering (civil, roads, building, mechanical, and electrical), manufacturing, and merchandising & supply of goods and services.',
    'In engineering, Rojel has achieved significant milestones through our commitment to solving complex technical challenges using appropriate modern technological methods. Our engineers are highly qualified and academically sound with cognate field experience across their disciplines—and undertake regular refresher courses to stay abreast of safe modern technological innovations and procedures.',
    'Our Board of Directors is represented nationwide, fostering strong and cordial relationships with every host community where we execute projects. Above all, ROJEL NIGERIA LIMITED is deeply committed to safe working practices and procedures that protect our personnel, work environment, and ecosystem while delivering quality services efficiently and expeditiously.',
  ],
  signatoryName: 'Engr. Nnanyelugo Onyemelukwe',
  signatoryRole: 'Managing Director, Rojel Nigeria Limited',
};

export const FAQS = [
  {
    q: 'What is Rojel Nigeria Limited’s core area of specialization?',
    a: 'Operating since 1992, Rojel Nigeria Limited (ROJEL NIG. LTD) is a fully registered indigenous company specializing in Major Construction Works and Engineering across a tripartite operational frame: Rojel Engineers (ROENG), Rojel Manufacturing (ROM), and Rojel Merchants & Supplies (ROS)—covering 17 core competences from civil roads, bridges, and buildings to oil & gas EPC, steel fabrication, precast concrete, and specialized equipment supply.',
  },
  {
    q: 'Which terrains and Nigerian regions can Rojel mobilize to?',
    a: 'With our Head Office at KM 8 Enugu-Abakaliki Expressway (Enugu), regional hubs in Port Harcourt (Rivers State) and Wuse Zone 4 (Abuja), and a nationwide Board of Directors supporting cordial host-community relations, we mobilize equipment and engineering crews nationwide across Onshore Urban, Swamp / Niger Delta, and Offshore / Coastal marine terrains.',
  },
  {
    q: 'Does Rojel handle both civil construction and oil & gas EPC projects?',
    a: 'Yes. Through ROENG, ROM, and ROS, we execute Civil, Roads, Building, Mechanical, and Electrical Engineering works as Main Contractors, Sub-Contractors, or in Partnership—alongside full EPC contract services covering land and swamp oil drilling pads, waste pits, overhead reservoirs, structural steel fabrication, and plant/flow-line hook-ups.',
  },
  {
    q: 'How does Rojel approach Environmental Engineering and HSE compliance?',
    a: 'Safety and ecosystem protection are core to our operations. Our engineers undergo continuous refresher courses in safe modern technological procedures, while our teams design, install, and maintain waste treatment plants, oil spill containment bunds, and strict zero-incident HSE protocols across every site.',
  },
  {
    q: 'How can we book a physical consultation or request a tender proposal?',
    a: 'Click “Book Consultation” in the top navigation bar to schedule a physical consultation at our Enugu, Port Harcourt, or Abuja offices, call our direct line on 0803 309 7772 (+234 803 309 7772), or email specifications directly to rojelnigeria@gmail.com.',
  },
];
