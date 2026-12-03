import type {
  CareerCategoryId,
  CareerOption,
  CareerRealm,
  CoreSkillId,
  CoreSkillMeta,
} from '../types/world';

export const CORE_SKILLS: CoreSkillMeta[] = [
  {
    id: 'analytical_reasoning',
    name: 'Analytical Reasoning',
    summary: 'Examining patterns, separating signal from noise, and spotting logical flaws.',
    relatedCategories: ['technology_engineering', 'finance_economics', 'science_research', 'medicine_healthcare'],
  },
  {
    id: 'creative_problem_solving',
    name: 'Creative Problem Solving',
    summary: 'Framing human problems cleanly and generating original, practical solutions.',
    relatedCategories: ['arts_design', 'entrepreneurship', 'media_communication', 'education_teaching'],
  },
  {
    id: 'empathy_communication',
    name: 'Empathy & Communication',
    summary: 'Listening closely to diverse people and explaining complex ideas clearly.',
    relatedCategories: ['medicine_healthcare', 'education_teaching', 'arts_design', 'media_communication'],
  },
  {
    id: 'technical_systems',
    name: 'Systems & Technical Thinking',
    summary: 'Understanding how software, workflows, infrastructure, and tools fit together.',
    relatedCategories: ['technology_engineering', 'business_management', 'science_research'],
  },
  {
    id: 'ethics_decision_making',
    name: 'Judgment & Ethics',
    summary: 'Balancing competing human needs, fairness, risk, and accountability.',
    relatedCategories: ['law_civil_services', 'medicine_healthcare', 'media_communication', 'business_management'],
  },
  {
    id: 'scientific_research',
    name: 'Inquiry & Evidence',
    summary: 'Designing fair observations, checking sources, and testing hypotheses carefully.',
    relatedCategories: ['science_research', 'medicine_healthcare', 'media_communication', 'law_civil_services'],
  },
  {
    id: 'leadership_strategy',
    name: 'Strategy & Coordination',
    summary: 'Prioritizing under constraints, aligning teams, and guiding ideas from zero to launch.',
    relatedCategories: ['business_management', 'entrepreneurship', 'law_civil_services', 'education_teaching'],
  },
  {
    id: 'numerical_literacy',
    name: 'Financial & Quantitative Sense',
    summary: 'Reading ratios, costs, unit economics, and trade-offs accurately.',
    relatedCategories: ['finance_economics', 'entrepreneurship', 'business_management', 'technology_engineering'],
  },
];

export const CAREER_REALMS: CareerRealm[] = [
  {
    id: 'technology_engineering',
    name: 'Technology & Engineering',
    shortName: 'Tech & Engineering',
    accent: 'teal',
    mapX: 210,
    mapY: 135,
    tagline: 'Design reliable software, infrastructure, and sustainable physical systems.',
    description:
      'From web applications and embedded devices to clean energy grids, engineers turn scientific principles into dependable tools.',
    connectedRealms: ['science_research', 'arts_design', 'business_management'],
    featuredExperienceId: 'exp_tech_engineer',
  },
  {
    id: 'medicine_healthcare',
    name: 'Medicine & Healthcare',
    shortName: 'Medicine & Health',
    accent: 'rose',
    mapX: 500,
    mapY: 90,
    tagline: 'Diagnose thoughtfully, care for patients, and strengthen public health.',
    description:
      'Combine biological knowledge, clinical reasoning, and calm human empathy to improve individual and community well-being.',
    connectedRealms: ['science_research', 'education_teaching', 'law_civil_services'],
    featuredExperienceId: 'exp_med_doctor',
  },
  {
    id: 'science_research',
    name: 'Science & Research',
    shortName: 'Science & Research',
    accent: 'sky',
    mapX: 790,
    mapY: 135,
    tagline: 'Ask rigorous questions, run controlled experiments, and advance knowledge.',
    description:
      'Investigate natural, biological, and technological phenomena through careful observation, data auditing, and peer review.',
    connectedRealms: ['technology_engineering', 'medicine_healthcare', 'education_teaching'],
    featuredExperienceId: 'exp_sci_researcher',
  },
  {
    id: 'arts_design',
    name: 'Arts & Design',
    shortName: 'Arts & Design',
    accent: 'amber',
    mapX: 120,
    mapY: 310,
    tagline: 'Shape accessible interfaces, physical spaces, and meaningful human experiences.',
    description:
      'Bridge visual craft, ergonomics, and user research so everyday products, services, and spaces feel intuitive and welcoming.',
    connectedRealms: ['technology_engineering', 'media_communication', 'entrepreneurship'],
    featuredExperienceId: 'exp_design_ux',
  },
  {
    id: 'business_management',
    name: 'Business & Management',
    shortName: 'Business & Ops',
    accent: 'indigo',
    mapX: 350,
    mapY: 280,
    tagline: 'Coordinate people, operations, and strategy so organizations deliver reliably.',
    description:
      'Solve operational bottlenecks, align teams around shared goals, and balance quality, timing, and customer trust.',
    connectedRealms: ['finance_economics', 'entrepreneurship', 'technology_engineering'],
    featuredExperienceId: 'exp_biz_ops',
  },
  {
    id: 'finance_economics',
    name: 'Finance & Economics',
    shortName: 'Finance & Econ',
    accent: 'teal',
    mapX: 650,
    mapY: 280,
    tagline: 'Interpret capital flows, household trends, and financial health with clarity.',
    description:
      'Analyze datasets, evaluate risk and sustainability, and advise institutions or communities on sound resource decisions.',
    connectedRealms: ['business_management', 'entrepreneurship', 'law_civil_services'],
    featuredExperienceId: 'exp_fin_analyst',
  },
  {
    id: 'education_teaching',
    name: 'Education & Teaching',
    shortName: 'Education',
    accent: 'amber',
    mapX: 880,
    mapY: 310,
    tagline: 'Design memorable lessons, spark curiosity, and empower diverse learners.',
    description:
      'Translate intimidating concepts into hands-on learning journeys and mentor students across classrooms and digital platforms.',
    connectedRealms: ['science_research', 'medicine_healthcare', 'media_communication'],
    featuredExperienceId: 'exp_edu_teacher',
  },
  {
    id: 'entrepreneurship',
    name: 'Entrepreneurship',
    shortName: 'Entrepreneurship',
    accent: 'rose',
    mapX: 220,
    mapY: 485,
    tagline: 'Spot real unmet needs, test ideas rapidly, and build sustainable ventures.',
    description:
      'Navigate uncertainty, talk directly with customers, manage tight budgets, and turn small prototypes into lasting enterprises.',
    connectedRealms: ['arts_design', 'business_management', 'finance_economics'],
    featuredExperienceId: 'exp_ent_founder',
  },
  {
    id: 'law_civil_services',
    name: 'Law & Civil Services',
    shortName: 'Law & Public Policy',
    accent: 'indigo',
    mapX: 500,
    mapY: 525,
    tagline: 'Uphold justice, design public systems, and steward civic resources fairly.',
    description:
      'Interpret legal frameworks, evaluate municipal trade-offs, and serve communities through transparent governance and advocacy.',
    connectedRealms: ['finance_economics', 'medicine_healthcare', 'media_communication'],
    featuredExperienceId: 'exp_civ_policy',
  },
  {
    id: 'media_communication',
    name: 'Media & Communication',
    shortName: 'Media & Storytelling',
    accent: 'sky',
    mapX: 780,
    mapY: 485,
    tagline: 'Verify facts, craft compelling stories, and inform public conversation.',
    description:
      'Investigate primary sources, distill complex topics for everyday audiences, and communicate ethically across journalism and digital media.',
    connectedRealms: ['arts_design', 'education_teaching', 'law_civil_services'],
    featuredExperienceId: 'exp_media_journalist',
  },
];

export const CAREER_OPTIONS: CareerOption[] = [
  // 1. Technology & Engineering
  {
    id: 'career_swe',
    categoryId: 'technology_engineering',
    title: 'Software & Systems Engineer',
    summary: 'Architects applications, fixes edge-case bugs, and keeps digital services reliable.',
    whatProfessionalsDo: [
      'Break ambiguous user needs into modular APIs and clean interfaces',
      'Debug failing code paths and write automated tests',
      'Review peer changes for reliability, accessibility, and speed',
    ],
    skillsRequired: ['technical_systems', 'analytical_reasoning', 'creative_problem_solving'],
    educationAndPreparation:
      'Computer Science / Engineering coursework or self-taught coding portfolio covering version control, data structures, and testing.',
    typicalWorkEnvironments: ['Product engineering teams', 'Remote-friendly tech labs', 'Civic or health-tech startups'],
    careerOpportunities: ['Junior Software Developer', 'Full-Stack / Backend Engineer', 'Systems Architect'],
    challengesAndResponsibilities: [
      'Preventing silent edge-case bugs from affecting real users',
      'Balancing quick delivery with long-term maintainability',
    ],
    experienceId: 'exp_tech_engineer',
    verifiedResources: [
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/' },
      { title: 'NPTEL Computer Science Courses', url: 'https://nptel.ac.in/courses' },
    ],
  },
  {
    id: 'career_renewable_eng',
    categoryId: 'technology_engineering',
    title: 'Renewable & Energy Systems Engineer',
    summary: 'Designs solar, battery, and grid efficiency systems for sustainable communities.',
    whatProfessionalsDo: [
      'Model energy load, weather variance, and storage capacity',
      'Audit equipment layouts and safety tolerances',
      'Collaborate with urban planners and field technicians',
    ],
    skillsRequired: ['technical_systems', 'analytical_reasoning', 'numerical_literacy'],
    educationAndPreparation:
      'Electrical, Mechanical, or Energy Engineering foundation plus applied simulation and grid coursework.',
    typicalWorkEnvironments: ['Clean-tech engineering firms', 'Solar field sites', 'Energy R&D institutes'],
    careerOpportunities: ['Grid Simulation Analyst', 'Solar Systems Engineer', 'Energy Storage Specialist'],
    challengesAndResponsibilities: [
      'Ensuring uninterrupted reliability during monsoon or peak heat waves',
      'Managing capital cost vs long-term durability',
    ],
    experienceId: 'exp_tech_engineer',
    verifiedResources: [
      { title: 'NPTEL Energy & Engineering', url: 'https://nptel.ac.in/courses' },
      { title: 'MIT OpenCourseWare Engineering', url: 'https://ocw.mit.edu/' },
    ],
  },

  // 2. Medicine & Healthcare
  {
    id: 'career_physician',
    categoryId: 'medicine_healthcare',
    title: 'Clinical Physician',
    summary: 'Listens to patients, interprets symptoms and lab evidence, and guides safe treatment.',
    whatProfessionalsDo: [
      'Take structured patient histories and observe vital trends',
      'Compare differential diagnoses before ordering targeted tests',
      'Communicate care plans empathetically with patients and families',
    ],
    skillsRequired: ['empathy_communication', 'analytical_reasoning', 'ethics_decision_making'],
    educationAndPreparation:
      'Pre-medical biology/chemistry, MBBS or medical school, supervised clinical rotations, and residency training.',
    typicalWorkEnvironments: ['Hospitals & primary clinics', 'Community health centers', 'Telehealth teams'],
    careerOpportunities: ['General Practitioner', 'Specialist Physician', 'Clinical Educator'],
    challengesAndResponsibilities: [
      'Making calm, accurate decisions under time pressure and incomplete symptoms',
      'Continuous learning as clinical guidelines evolve',
    ],
    experienceId: 'exp_med_doctor',
    verifiedResources: [
      { title: 'WHO Health Topics & Guides', url: 'https://www.who.int/health-topics' },
      { title: 'Khan Academy Health & Medicine', url: 'https://www.khanacademy.org/science/health-and-medicine' },
    ],
  },
  {
    id: 'career_public_health',
    categoryId: 'medicine_healthcare',
    title: 'Public Health & Epidemiology Specialist',
    summary: 'Tracks community health trends, designs prevention campaigns, and strengthens clinics.',
    whatProfessionalsDo: [
      'Analyze regional symptom and vaccination data for early outbreaks',
      'Partner with schools and municipalities on sanitation and nutrition',
      'Evaluate whether health interventions reach vulnerable neighborhoods',
    ],
    skillsRequired: ['scientific_research', 'empathy_communication', 'ethics_decision_making'],
    educationAndPreparation:
      'Life sciences, medicine, nursing, or social sciences background followed by Master of Public Health (MPH) training.',
    typicalWorkEnvironments: ['Public health agencies', 'Non-profits & hospitals', 'Research institutes'],
    careerOpportunities: ['Field Epidemiologist', 'Community Health Coordinator', 'Health Policy Analyst'],
    challengesAndResponsibilities: [
      'Translating medical evidence into culturally trusted local action',
      'Allocating limited clinic resources fairly',
    ],
    experienceId: 'exp_med_doctor',
    verifiedResources: [
      { title: 'ICMR Research & Public Health', url: 'https://www.icmr.gov.in/' },
      { title: 'WHO Open Courses (OpenWHO)', url: 'https://openwho.org/' },
    ],
  },

  // 3. Business & Management
  {
    id: 'career_ops_manager',
    categoryId: 'business_management',
    title: 'Operations & Supply Chain Strategist',
    summary: 'Keeps products, services, and essential deliveries flowing smoothly from source to customer.',
    whatProfessionalsDo: [
      'Map end-to-end workflows to spot bottlenecks and delays',
      'Balance inventory buffers against spoilage or storage costs',
      'Coordinate suppliers, logistics partners, and frontline teams',
    ],
    skillsRequired: ['leadership_strategy', 'technical_systems', 'numerical_literacy'],
    educationAndPreparation:
      'Business, engineering, economics, or operations coursework plus real project coordination experience.',
    typicalWorkEnvironments: ['Distribution hubs', 'Healthcare & retail operations', 'Global logistics firms'],
    careerOpportunities: ['Operations Analyst', 'Supply Chain Planner', 'Program Manager'],
    challengesAndResponsibilities: [
      'Handling unexpected weather or vendor disruptions calmly',
      'Keeping frontline teams safe while improving speed',
    ],
    experienceId: 'exp_biz_ops',
    verifiedResources: [
      { title: 'NPTEL Operations Management', url: 'https://nptel.ac.in/courses' },
      { title: 'Saylor Academy Business Admin', url: 'https://learn.saylor.org/' },
    ],
  },
  {
    id: 'career_product_mgr',
    categoryId: 'business_management',
    title: 'Product & Strategy Manager',
    summary: 'Aligns user research, business viability, and engineering/design execution.',
    whatProfessionalsDo: [
      'Interview users to understand which problem matters most',
      'Prioritize team roadmaps under limited time and budget',
      'Measure outcomes honestly after launch and iterate',
    ],
    skillsRequired: ['leadership_strategy', 'empathy_communication', 'analytical_reasoning'],
    educationAndPreparation:
      'Any undergraduate degree combined with cross-functional project leadership and analytical habits.',
    typicalWorkEnvironments: ['Software & consumer companies', 'EdTech & FinTech teams', 'Social impact orgs'],
    careerOpportunities: ['Associate Product Manager', 'Strategy Lead', 'Head of Product'],
    challengesAndResponsibilities: [
      'Saying no to popular requests that distract from user value',
      'Bridging technical, design, and business perspectives',
    ],
    experienceId: 'exp_biz_ops',
    verifiedResources: [
      { title: 'Y Combinator Library', url: 'https://www.ycombinator.com/library' },
      { title: 'Atlassian Agile & Product Guides', url: 'https://www.atlassian.com/agile' },
    ],
  },

  // 4. Finance & Economics
  {
    id: 'career_fin_analyst',
    categoryId: 'finance_economics',
    title: 'Financial Analyst',
    summary: 'Evaluates cash flow, costs, and long-term financial sustainability from real numbers.',
    whatProfessionalsDo: [
      'Inspect revenue, customer acquisition costs, and cash reserves',
      'Spot hidden risks behind optimistic headline growth numbers',
      'Prepare clear memos helping leadership allocate capital wisely',
    ],
    skillsRequired: ['numerical_literacy', 'analytical_reasoning', 'ethics_decision_making'],
    educationAndPreparation:
      'Commerce, economics, math, or engineering degree plus spreadsheet modeling and accounting fundamentals.',
    typicalWorkEnvironments: ['Corporate finance teams', 'Advisory firms', 'Non-profit & cooperative treasuries'],
    careerOpportunities: ['Junior Financial Analyst', 'Corporate FP&A Lead', 'Investment Researcher'],
    challengesAndResponsibilities: [
      'Remaining objective when stakeholders want overly rosy forecasts',
      'Distinguishing temporary cash crunches from structural losses',
    ],
    experienceId: 'exp_fin_analyst',
    verifiedResources: [
      { title: 'Khan Academy Finance & Capital Markets', url: 'https://www.khanacademy.org/economics-finance-domain/core-finance' },
      { title: 'NSE Investor & Market Education', url: 'https://www.nseindia.com/learn' },
    ],
  },
  {
    id: 'career_dev_economist',
    categoryId: 'finance_economics',
    title: 'Development Economist',
    summary: 'Studies how credit, pricing, jobs, and public programs affect everyday households.',
    whatProfessionalsDo: [
      'Analyze household survey data on wages, savings, and education',
      'Test whether subsidies or micro-loans genuinely raise living standards',
      'Advise municipalities and development organizations',
    ],
    skillsRequired: ['numerical_literacy', 'scientific_research', 'ethics_decision_making'],
    educationAndPreparation:
      'Economics, statistics, or public policy degree with strong quantitative and field-survey literacy.',
    typicalWorkEnvironments: ['Policy think tanks', 'Central banks & ministries', 'University research centers'],
    careerOpportunities: ['Economic Research Associate', 'Policy Economist', 'Impact Evaluator'],
    challengesAndResponsibilities: [
      'Avoiding misleading averages that hide rural/urban inequality',
      'Communicating statistical nuance clearly to lawmakers',
    ],
    experienceId: 'exp_fin_analyst',
    verifiedResources: [
      { title: 'NCERT Economics Textbooks', url: 'https://ncert.nic.in/textbook.php' },
      { title: 'World Bank Open Learning', url: 'https://olc.worldbank.org/' },
    ],
  },

  // 5. Arts & Design
  {
    id: 'career_ux_designer',
    categoryId: 'arts_design',
    title: 'UX / Product Designer',
    summary: 'Reduces confusion and makes digital tools accessible for people of every ability.',
    whatProfessionalsDo: [
      'Observe where users hesitate, misclick, or abandon a task',
      'Design clear flows with readable contrast and accessible labels',
      'Test prototypes with real users before final engineering',
    ],
    skillsRequired: ['creative_problem_solving', 'empathy_communication', 'ethics_decision_making'],
    educationAndPreparation:
      'Design degree or self-built UX case-study portfolio focusing on usability, accessibility, and iteration.',
    typicalWorkEnvironments: ['Design studios', 'Healthcare & civic tech teams', 'Consumer product companies'],
    careerOpportunities: ['UX Researcher', 'Product Designer', 'Accessibility Specialist'],
    challengesAndResponsibilities: [
      'Advocating for simplicity and accessibility over visual clutter',
      'Designing for stressed, distracted, or first-time users',
    ],
    experienceId: 'exp_design_ux',
    verifiedResources: [
      { title: 'W3C Web Accessibility Initiative', url: 'https://www.w3.org/WAI/fundamentals/' },
      { title: 'MDN Accessibility Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility' },
    ],
  },
  {
    id: 'career_spatial_designer',
    categoryId: 'arts_design',
    title: 'Architectural & Spatial Designer',
    summary: 'Shapes physical buildings, civic plazas, and interiors for light, safety, and flow.',
    whatProfessionalsDo: [
      'Study sunlight, ventilation, accessibility ramps, and foot traffic',
      'Balance aesthetic warmth with structural durability and material cost',
      'Collaborate closely with civil engineers and local communities',
    ],
    skillsRequired: ['creative_problem_solving', 'technical_systems', 'empathy_communication'],
    educationAndPreparation:
      'Architecture / Interior / Industrial Design training plus physical modeling and spatial ergonomics.',
    typicalWorkEnvironments: ['Architecture practices', 'Urban design studios', 'Museum & exhibition teams'],
    careerOpportunities: ['Junior Architect', 'Sustainable Space Planner', 'Exhibition Designer'],
    challengesAndResponsibilities: [
      'Meeting building codes and wheelchair accessibility standards gracefully',
      'Managing tight material and energy constraints',
    ],
    experienceId: 'exp_design_ux',
    verifiedResources: [
      { title: 'NPTEL Architecture & Design', url: 'https://nptel.ac.in/courses' },
      { title: 'MIT OCW Architecture', url: 'https://ocw.mit.edu/' },
    ],
  },

  // 6. Science & Research
  {
    id: 'career_climate_researcher',
    categoryId: 'science_research',
    title: 'Environmental & Climate Researcher',
    summary: 'Measures ecosystems, tests clean interventions, and isolates confounding variables.',
    whatProfessionalsDo: [
      'Collect field measurements across weather, soil, water, or energy sensors',
      'Design matched control groups so seasonal changes do not skew results',
      'Publish transparent findings for scientists and city planners',
    ],
    skillsRequired: ['scientific_research', 'analytical_reasoning', 'empathy_communication'],
    educationAndPreparation:
      'Physics, chemistry, environmental science, or engineering degree plus experimental design training.',
    typicalWorkEnvironments: ['University labs & field stations', 'Climate institutes', 'Environmental agencies'],
    careerOpportunities: ['Field Research Fellow', 'Climate Data Scientist', 'Lab Principal Investigator'],
    challengesAndResponsibilities: [
      'Reporting null or negative findings honestly without cherry-picking',
      'Maintaining calibrated sensors in harsh outdoor conditions',
    ],
    experienceId: 'exp_sci_researcher',
    verifiedResources: [
      { title: 'arXiv Open Research Archive', url: 'https://arxiv.org/' },
      { title: 'Kaggle Open Science Datasets', url: 'https://www.kaggle.com/datasets' },
    ],
  },
  {
    id: 'career_bio_researcher',
    categoryId: 'science_research',
    title: 'Molecular & Life Sciences Researcher',
    summary: 'Investigates cellular mechanisms, diagnostics, and biological therapies rigorously.',
    whatProfessionalsDo: [
      'Design reproducible lab assays with proper negative and positive controls',
      'Critique sample sizes and bias in published studies',
      'Document protocols carefully so other labs can replicate results',
    ],
    skillsRequired: ['scientific_research', 'analytical_reasoning', 'ethics_decision_making'],
    educationAndPreparation:
      'Biology, biotechnology, biochemistry, or pharmacy undergraduate + research internships and graduate study.',
    typicalWorkEnvironments: ['Academic biology labs', 'Biotech R&D centers', 'Medical research institutes'],
    careerOpportunities: ['Lab Research Associate', 'Biotech Scientist', 'Clinical Trial Methodologist'],
    challengesAndResponsibilities: [
      'Patience through repeated failed experiments before a clear breakthrough',
      'Upholding strict bio-safety and data integrity',
    ],
    experienceId: 'exp_sci_researcher',
    verifiedResources: [
      { title: 'Khan Academy Biology', url: 'https://www.khanacademy.org/science/biology' },
      { title: 'NPTEL Biotechnology & Life Sciences', url: 'https://nptel.ac.in/courses' },
    ],
  },

  // 7. Education & Teaching
  {
    id: 'career_stem_teacher',
    categoryId: 'education_teaching',
    title: 'Classroom & STEM Educator',
    summary: 'Builds curiosity, scaffolds tough ideas, and supports every pace of learner.',
    whatProfessionalsDo: [
      'Design 45-minute lessons starting with concrete hooks before abstract rules',
      'Use quick formative checks to spot misconceptions before exams',
      'Adapt explanations for visual, hands-on, and verbal learners',
    ],
    skillsRequired: ['empathy_communication', 'creative_problem_solving', 'leadership_strategy'],
    educationAndPreparation:
      'Subject degree plus B.Ed. / teaching fellowship, classroom observation, and curriculum workshops.',
    typicalWorkEnvironments: ['Schools & colleges', 'Community learning labs', 'Teacher training institutes'],
    careerOpportunities: ['Subject Teacher', 'Curriculum Lead', 'Education Fellowship Mentor'],
    challengesAndResponsibilities: [
      'Keeping both struggling and fast-moving learners engaged in the same room',
      'Preventing rote memorization from replacing true understanding',
    ],
    experienceId: 'exp_edu_teacher',
    verifiedResources: [
      { title: 'NCERT Teacher & Student Portal', url: 'https://ncert.nic.in/' },
      { title: 'Khan Academy Educator Resources', url: 'https://www.khanacademy.org/' },
    ],
  },
  {
    id: 'career_learning_designer',
    categoryId: 'education_teaching',
    title: 'Instructional & Curriculum Designer',
    summary: 'Crafts interactive courses, simulations, and accessible study pathways.',
    whatProfessionalsDo: [
      'Break complex skills into progressive, testable learning milestones',
      'Test lesson clarity with real students and revise confusing prompts',
      'Collaborate with subject experts, illustrators, and developers',
    ],
    skillsRequired: ['creative_problem_solving', 'empathy_communication', 'analytical_reasoning'],
    educationAndPreparation:
      'Education, psychology, design, or any STEM/humanities degree paired with hands-on tutoring.',
    typicalWorkEnvironments: ['Universities', 'EdTech curriculum teams', 'Non-profit literacy orgs'],
    careerOpportunities: ['Curriculum Designer', 'Learning Experience Specialist', 'Assessment Architect'],
    challengesAndResponsibilities: [
      'Making lessons engaging without sacrificing conceptual accuracy',
      'Ensuring content works on low-bandwidth devices',
    ],
    experienceId: 'exp_edu_teacher',
    verifiedResources: [
      { title: 'SWAYAM National Learning Portal', url: 'https://swayam.gov.in/' },
      { title: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/' },
    ],
  },

  // 8. Law & Civil Services
  {
    id: 'career_civil_servant',
    categoryId: 'law_civil_services',
    title: 'Public Policy & Civil Servant',
    summary: 'Stewards municipal relief, public infrastructure, and equitable citizen access.',
    whatProfessionalsDo: [
      'Allocate scarce civic budgets fairly across competing urgent needs',
      'Visit neighborhoods and listen to frontline workers before issuing directives',
      'Build transparent grievance tracking so services stay accountable',
    ],
    skillsRequired: ['ethics_decision_making', 'leadership_strategy', 'empathy_communication'],
    educationAndPreparation:
      'Any recognized Bachelor’s degree plus public administration preparation (e.g. UPSC CSE / State PSC) or MPP fellowships.',
    typicalWorkEnvironments: ['District offices', 'Public ministries & civic agencies', 'Policy research bodies'],
    careerOpportunities: ['Administrative Officer', 'Municipal Policy Lead', 'Public Program Director'],
    challengesAndResponsibilities: [
      'Making fair decisions when every stakeholder faces genuine urgency',
      'Resisting pressure while maintaining empathy and legal rigor',
    ],
    experienceId: 'exp_civ_policy',
    verifiedResources: [
      { title: 'PRS Legislative Research', url: 'https://prsindia.org/' },
      { title: 'NCERT Polity & Governance', url: 'https://ncert.nic.in/textbook.php' },
    ],
  },
  {
    id: 'career_legal_advocate',
    categoryId: 'law_civil_services',
    title: 'Legal & Constitutional Advocate',
    summary: 'Interprets statutes, protects citizen rights, and drafts clear, fair agreements.',
    whatProfessionalsDo: [
      'Read primary statutes and case precedents for subtle distinctions',
      'Spot conflicts of interest, privacy gaps, or unfair contract clauses',
      'Present structured arguments grounded in evidence and law',
    ],
    skillsRequired: ['ethics_decision_making', 'scientific_research', 'empathy_communication'],
    educationAndPreparation:
      '5-year integrated LL.B. or 3-year LL.B. after graduation plus bar exam and legal clerkships.',
    typicalWorkEnvironments: ['Courts & legal aid clinics', 'Public interest organizations', 'Regulatory teams'],
    careerOpportunities: ['Litigation Counsel', 'Public Interest Lawyer', 'Technology & Privacy Counsel'],
    challengesAndResponsibilities: [
      'Ensuring legal precision without losing sight of human impact',
      'Explaining rights clearly to non-lawyers',
    ],
    experienceId: 'exp_civ_policy',
    verifiedResources: [
      { title: 'PRS India Parliamentary Briefs', url: 'https://prsindia.org/' },
      { title: 'Department of Justice India', url: 'https://doj.gov.in/' },
    ],
  },

  // 9. Entrepreneurship
  {
    id: 'career_venture_founder',
    categoryId: 'entrepreneurship',
    title: 'Venture Founder',
    summary: 'Turns overlooked problems into viable products through customer discovery and unit economics.',
    whatProfessionalsDo: [
      'Test whether customers actually want a solution before overbuilding',
      'Calculate per-unit costs, pricing, and cash runway honestly',
      'Recruit early teammates and adapt quickly from real feedback',
    ],
    skillsRequired: ['leadership_strategy', 'numerical_literacy', 'creative_problem_solving'],
    educationAndPreparation:
      'No fixed degree required—built through small real-world pilots, customer interviews, and financial discipline.',
    typicalWorkEnvironments: ['Campus incubators', 'Early-stage workshops', 'Field visits with customers'],
    careerOpportunities: ['Startup Founder', 'Founding Product Lead', 'Small Business Owner'],
    challengesAndResponsibilities: [
      'Managing uncertainty and learning calmly from early setbacks',
      'Avoiding vanity metrics while focusing on sustainable value',
    ],
    experienceId: 'exp_ent_founder',
    verifiedResources: [
      { title: 'Y Combinator Startup Library', url: 'https://www.ycombinator.com/library' },
      { title: 'Startup India Learning Portal', url: 'https://www.startupindia.gov.in/' },
    ],
  },
  {
    id: 'career_social_entrepreneur',
    categoryId: 'entrepreneurship',
    title: 'Social Enterprise Builder',
    summary: 'Combines self-sustaining revenue models with measurable community impact.',
    whatProfessionalsDo: [
      'Co-design affordable services with rural or underserved communities',
      'Keep operations financially viable without relying solely on grants',
      'Track genuine social outcomes alongside unit economics',
    ],
    skillsRequired: ['leadership_strategy', 'empathy_communication', 'numerical_literacy'],
    educationAndPreparation:
      'Any field of study combined with grassroots volunteering, financial literacy, and community pilots.',
    typicalWorkEnvironments: ['Community enterprises', 'Clean water / agri-tech hubs', 'Impact incubators'],
    careerOpportunities: ['Social Venture Founder', 'Impact Operations Lead', 'Cooperative Director'],
    challengesAndResponsibilities: [
      'Keeping prices affordable while covering real operating costs',
      'Earning long-term local trust',
    ],
    experienceId: 'exp_ent_founder',
    verifiedResources: [
      { title: 'Startup India Social Impact Resources', url: 'https://www.startupindia.gov.in/' },
      { title: 'Acumen Academy Free Courses', url: 'https://acumenacademy.org/' },
    ],
  },

  // 10. Media & Communication
  {
    id: 'career_journalist',
    categoryId: 'media_communication',
    title: 'Science & Investigative Journalist',
    summary: 'Verifies primary evidence, interviews diverse sources, and writes accurate public stories.',
    whatProfessionalsDo: [
      'Cross-check viral claims against primary documents and field data',
      'Spot missing context, unverified screenshots, and hidden bias',
      'Write crisp, fair headlines that inform rather than sensationalize',
    ],
    skillsRequired: ['scientific_research', 'empathy_communication', 'ethics_decision_making'],
    educationAndPreparation:
      'Journalism, humanities, science, or any degree paired with campus reporting, fact-checking, and portfolio writing.',
    typicalWorkEnvironments: ['Newsrooms & independent magazines', 'Science podcasts', 'Public broadcast desks'],
    careerOpportunities: ['Science Reporter', 'Fact-Check Editor', 'Documentary Producer'],
    challengesAndResponsibilities: [
      'Resisting clickbait pressure when accuracy requires nuance',
      'Protecting vulnerable sources ethically',
    ],
    experienceId: 'exp_media_journalist',
    verifiedResources: [
      { title: 'Reuters Institute Digital Reports', url: 'https://reutersinstitute.politics.ox.ac.uk/' },
      { title: 'Poynter Media Literacy Resources', url: 'https://www.poynter.org/' },
    ],
  },
  {
    id: 'career_interactive_storyteller',
    categoryId: 'media_communication',
    title: 'Interactive Storyteller & Media Producer',
    summary: 'Blends visual narrative, audio, and data journalism so audiences truly understand complex topics.',
    whatProfessionalsDo: [
      'Structure documentary scripts, visual explainers, and interactive essays',
      'Interview domain specialists and translate jargon into human stories',
      'Ensure captions, transcripts, and clear pacing for broad access',
    ],
    skillsRequired: ['creative_problem_solving', 'empathy_communication', 'technical_systems'],
    educationAndPreparation:
      'Communication, film, design, or liberal arts study plus hands-on video/audio/interactive storytelling projects.',
    typicalWorkEnvironments: ['Digital media studios', 'Museum media teams', 'Educational video channels'],
    careerOpportunities: ['Documentary Editor', 'Visual Journalist', 'Audio & Podcast Producer'],
    challengesAndResponsibilities: [
      'Keeping stories emotionally engaging without distorting facts',
      'Respecting copyright and contributor attribution',
    ],
    experienceId: 'exp_media_journalist',
    verifiedResources: [
      { title: 'Knight Center Journalism Courses', url: 'https://journalismcourses.org/' },
      { title: 'W3C Media Accessibility', url: 'https://www.w3.org/WAI/media/av/' },
    ],
  },
];

export const REALM_MAP: Record<CareerCategoryId, CareerRealm> = CAREER_REALMS.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<CareerCategoryId, CareerRealm>
);

export const SKILL_MAP: Record<CoreSkillId, CoreSkillMeta> = CORE_SKILLS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<CoreSkillId, CoreSkillMeta>
);

export const CAREER_MAP: Record<string, CareerOption> = CAREER_OPTIONS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, CareerOption>
);
