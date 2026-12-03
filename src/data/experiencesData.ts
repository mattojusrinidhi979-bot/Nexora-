import type { CareerExperience } from '../types/world';

/**
 * 10 beginner-friendly, interactive, strictly fictional & educational professional experiences
 * spanning all 10 Career Discovery World categories.
 */
export const CAREER_EXPERIENCES: CareerExperience[] = [
  // 1. ARTS & DESIGN — UX Designer
  {
    id: 'exp_design_ux',
    categoryId: 'arts_design',
    roleTitle: 'UX / Product Designer',
    title: 'Redesign a Frustrating Clinic Check-In Screen',
    estimatedMinutes: 5,
    mechanic: 'audit_select',
    scenario:
      'Patients visiting a fictional community clinic are abandoning the digital check-in kiosk and crowding the front desk. Elderly visitors say tiny light-gray labels are unreadable, and one mistake clears their entire entry.',
    instructions: 'Select the 2 design improvements that directly fix usability and accessibility barriers.',
    skillsDemonstrated: ['creative_problem_solving', 'empathy_communication', 'ethics_decision_making'],
    contextBoxTitle: 'Observed Kiosk Audit Notes',
    contextBoxBody:
      'Contrast ratio: 2.3:1 (#9CA3AF on #FFFFFF) · Icon-only submit button (28px) · Clears all typed fields whenever phone number validation fails.',
    optionCards: [
      {
        id: 'ux_1',
        title: 'Raise contrast to >= 4.5:1, preserve typed inputs on error, and show clear field guidance',
        detail: 'Ensures older adults and tired patients can read labels and fix a typo without starting over.',
        isRecommended: true,
        explanation: 'Correct: Readable contrast and non-destructive error recovery immediately cut form abandonment.',
      },
      {
        id: 'ux_2',
        title: 'Add an animated rotating 3D medical logo behind the form inputs',
        detail: 'Makes the screen look flashier from across the lobby.',
        isRecommended: false,
        explanation: 'Not recommended: Moving backgrounds distract stressed users and worsen visual legibility.',
      },
      {
        id: 'ux_3',
        title: 'Enlarge touch buttons to >= 48px with plain text labels ("Confirm Check-In")',
        detail: 'Removes guesswork for first-time visitors and improves touch accuracy.',
        isRecommended: true,
        explanation: 'Correct: Generous labeled touch targets work across hand sizes, trembling hands, and screen readers.',
      },
      {
        id: 'ux_4',
        title: 'Remove field labels and put instructions only inside disappearing placeholders',
        detail: 'Makes the screen look more minimal.',
        isRecommended: false,
        explanation: 'Not recommended: Once a user starts typing, placeholder hints vanish and cause errors.',
      },
    ],
    expertExplanation:
      'Great UX design starts with human empathy under real stress: high text contrast (>= 4.5:1), >= 44–48px labeled buttons, persistent labels, and never erasing a patient’s typed work on a minor error.',
    keyTakeaway:
      'Designers solve human friction first—visual polish only succeeds when every person can complete the task comfortably.',
  },

  // 2. MEDICINE & HEALTHCARE — Physician Fictional Case
  {
    id: 'exp_med_doctor',
    categoryId: 'medicine_healthcare',
    roleTitle: 'Clinical Physician',
    title: 'Evaluate a Fictional Community Clinic Case',
    estimatedMinutes: 6,
    mechanic: 'data_inspect',
    fictionalNotice:
      'Educational Simulation Only: All patient details below are completely fictional and designed to illustrate clinical reasoning habits—never for real medical diagnosis.',
    scenario:
      'A fictional 19-year-old college runner visits the campus clinic after 2 days of fatigue, dizziness when standing up after outdoor summer practice, dark urine, and mild fever (37.8°C). Review her fictional intake measurements below.',
    instructions:
      'Inspect the fictional hydration & vitals log, then choose the safest, most thoughtful initial clinical reasoning step.',
    skillsDemonstrated: ['analytical_reasoning', 'empathy_communication', 'ethics_decision_making'],
    dataRows: [
      { label: 'Sitting Heart Rate', primaryMetric: 76, secondaryMetric: 118, note: 'Primary: HR (bpm) · Secondary: Systolic BP (mmHg)' },
      { label: 'Standing Heart Rate', primaryMetric: 108, secondaryMetric: 94, note: 'Noticeable pulse jump + BP drop on standing' },
      { label: 'Fluid Intake (24h)', primaryMetric: 450, secondaryMetric: 2200, note: '450 mL consumed vs ~2,200 mL typical outdoor need' },
      { label: 'Temp (°C × 10)', primaryMetric: 378, secondaryMetric: 370, note: '37.8°C mild elevation vs 37.0°C baseline' },
    ],
    dataQuestion: 'Based on this fictional case chart, which initial clinical interpretation and action makes the most sense?',
    dataChoices: [
      {
        id: 'med_1',
        label: 'Signs point strongly toward orthostatic dehydration/heat stress—prioritize oral/clinical rehydration, resting vitals re-check, and targeted labs to rule out infection.',
        isCorrect: true,
      },
      {
        id: 'med_2',
        label: 'Clear the student immediately for a 10 km evening sprint since temperature is under 39°C.',
        isCorrect: false,
      },
      {
        id: 'med_3',
        label: 'Prescribe strong sedatives without checking fluid intake or orthostatic vitals.',
        isCorrect: false,
      },
    ],
    expertExplanation:
      'The jump in heart rate (+32 bpm) alongside a drop in systolic blood pressure (118 -> 94 mmHg) upon standing, combined with only 450 mL fluid intake in hot weather, demonstrates classic orthostatic volume depletion. Responsible clinicians stabilize hydration first while still screening carefully for underlying infection.',
    keyTakeaway:
      'Clinical medicine pairs careful listening and pattern recognition across vitals with patient safety before jumping to invasive or hasty conclusions.',
  },

  // 3. ENTREPRENEURSHIP — Venture Founder
  {
    id: 'exp_ent_founder',
    categoryId: 'entrepreneurship',
    roleTitle: 'Venture Founder',
    title: 'Balance Pricing & Costs for a New Venture',
    estimatedMinutes: 6,
    mechanic: 'tradeoff_sliders',
    scenario:
      'You are piloting a fictional evening healthy-meal box for busy hostel students. Cooking ingredients cost ₹65/meal and biodegradable packaging + delivery costs ₹20/meal (₹85 variable cost). Monthly kitchen rent is ₹15,000.',
    instructions:
      'Adjust meal price, daily orders, and monthly marketing budget to achieve positive monthly net contribution while keeping prices student-accessible (aim for ₹95–₹125/meal, 60–140 orders/day, ₹2,000–₹8,000 marketing).',
    skillsDemonstrated: ['numerical_literacy', 'leadership_strategy', 'creative_problem_solving'],
    sliders: [
      {
        id: 'meal_price',
        label: 'Meal Selling Price',
        min: 75,
        max: 160,
        step: 5,
        unit: '₹/meal',
        defaultValue: 90,
        targetMin: 95,
        targetMax: 125,
      },
      {
        id: 'daily_orders',
        label: 'Daily Orders (30-day month)',
        min: 20,
        max: 180,
        step: 10,
        unit: 'orders/day',
        defaultValue: 40,
        targetMin: 60,
        targetMax: 140,
      },
      {
        id: 'marketing_budget',
        label: 'Monthly Campus Marketing Spend',
        min: 0,
        max: 25000,
        step: 1000,
        unit: '₹/month',
        defaultValue: 12000,
        targetMin: 2000,
        targetMax: 8000,
      },
    ],
    expertExplanation:
      'At ₹105–₹115/meal (earning ₹20–₹30 contribution margin per box) and 80+ daily orders, monthly gross margin comfortably covers the ₹15,000 kitchen rent plus disciplined ₹3,000–₹6,000 referral marketing—without pricing students out.',
    keyTakeaway:
      'Founders survive by mastering per-unit economics and customer affordability before scaling marketing spend.',
  },

  // 4. TECHNOLOGY & ENGINEERING — Systems / Software Engineer
  {
    id: 'exp_tech_engineer',
    categoryId: 'technology_engineering',
    roleTitle: 'Software & Systems Engineer',
    title: 'Debug a Campus Fare Discount Module',
    estimatedMinutes: 5,
    mechanic: 'code_debug',
    scenario:
      'A fictional campus transit pass app crashes whenever a student views an empty cart and accidentally charges only 20% of the fare instead of subtracting a 20% student discount!',
    instructions: 'Click the 2 buggy line(s) in the snippet below, then select the clean fix.',
    skillsDemonstrated: ['technical_systems', 'analytical_reasoning', 'creative_problem_solving'],
    codeLines: [
      { lineNumber: 1, code: 'function calculateTransitPass(items: number[], studentId: boolean): number {' },
      { lineNumber: 2, code: '  const total = items.reduce((acc, price) => acc + price, 0);' },
      { lineNumber: 3, code: '  if (items.length === 0) return items[0];', isBuggy: true },
      { lineNumber: 4, code: '  if (studentId && total >= 300) {' },
      { lineNumber: 5, code: '    return total * 0.20;', isBuggy: true },
      { lineNumber: 6, code: '  }' },
      { lineNumber: 7, code: '  return total;' },
      { lineNumber: 8, code: '}' },
    ],
    codeFixOptions: [
      {
        id: 'eng_fix_1',
        label: 'Line 3: return 0 for empty lists; Line 5: return total * 0.80 (apply 20% off, keep 80%).',
        isCorrect: true,
      },
      {
        id: 'eng_fix_2',
        label: 'Line 3: ignore empty arrays; Line 5: multiply total by 1.20.',
        isCorrect: false,
      },
      {
        id: 'eng_fix_3',
        label: 'Line 2: replace reduce() with items.length.',
        isCorrect: false,
      },
    ],
    expertExplanation:
      'Line 3 returned `items[0]` (which is `undefined` when empty), crashing downstream totals. Line 5 returned 20% of the total instead of subtracting 20% (`total * 0.80`).',
    keyTakeaway:
      'Engineers prevent subtle real-world failures by checking boundary inputs (empty lists) and verifying business math.',
  },

  // 5. SCIENCE & RESEARCH — Lab Researcher
  {
    id: 'exp_sci_researcher',
    categoryId: 'science_research',
    roleTitle: 'Environmental & Lab Researcher',
    title: 'Audit a Solar Rooftop Field Observation',
    estimatedMinutes: 5,
    mechanic: 'data_inspect',
    scenario:
      'A fictional campus sustainability lab tested whether weekly dry-brushing vs biweekly water-rinsing improves solar panel output. The draft report claims water-rinsing outperforms dry-brushing by 10 percentage points.',
    instructions: 'Examine the observation table and chart carefully, then identify the scientific flaw.',
    skillsDemonstrated: ['scientific_research', 'analytical_reasoning', 'empathy_communication'],
    dataRows: [
      { label: 'Roof A (Dry Brush)', primaryMetric: 84, secondaryMetric: 30, note: 'Recorded in June (Monsoon overcast)' },
      { label: 'Roof B (Water Rinse)', primaryMetric: 94, secondaryMetric: 30, note: 'Recorded in April (Clear peak sun)' },
      { label: 'Control (Unwashed)', primaryMetric: 78, secondaryMetric: 30, note: 'Recorded in June (Monsoon overcast)' },
    ],
    dataQuestion: 'Why is the claim "Water-rinsing beats dry-brushing by 10%" scientifically invalid here?',
    dataChoices: [
      {
        id: 'sci_1',
        label: 'Confounding variable: Roof B was measured during sunny April while Roof A & Control ran under cloudy June monsoon skies.',
        isCorrect: true,
      },
      {
        id: 'sci_2',
        label: '30 days is always impossible to measure on rooftop solar panels.',
        isCorrect: false,
      },
      {
        id: 'sci_3',
        label: 'Dry-brushing beat the unwashed control by 6% in June, proving water cannot help.',
        isCorrect: false,
      },
    ],
    expertExplanation:
      'Sunlight intensity (irradiance) differed dramatically between April and June. To compare cleaning methods fairly, all panels and the unwashed control must be measured side-by-side during the same weather window.',
    keyTakeaway:
      'Scientific rigor means spotting hidden confounding variables before trusting an exciting headline number.',
  },

  // 6. EDUCATION & TEACHING — Teacher Lesson Plan
  {
    id: 'exp_edu_teacher',
    categoryId: 'education_teaching',
    roleTitle: 'STEM & Classroom Educator',
    title: 'Design a 45-Minute Mixed-Pace Lesson Plan',
    estimatedMinutes: 5,
    mechanic: 'lesson_sequence',
    scenario:
      'You are teaching "Fractions & Ratios in Everyday Cooking" to 35 eighth-grade students—some already grasp ratios quickly, while others still feel intimidated by fractions.',
    instructions:
      'Arrange the 4 lesson stages from Opening Hook to Closing Check in the order that best builds intuition before formal rules.',
    skillsDemonstrated: ['empathy_communication', 'creative_problem_solving', 'leadership_strategy'],
    sequencePool: [
      {
        id: 'step_hook',
        title: '1. Concrete Hook: Scale a 2-person mango lassi recipe for 6 friends (5 min)',
        phaseNote: 'Sparks curiosity using relatable intuition before notation.',
      },
      {
        id: 'step_explore',
        title: '2. Guided Pair Activity: Compare visual cup diagrams & spot patterns (15 min)',
        phaseNote: 'Lets mixed-pace peers reason together visually.',
      },
      {
        id: 'step_formal',
        title: '3. Formalize Equivalent Fractions & Ratio Notation on the board (12 min)',
        phaseNote: 'Connects students’ own discoveries to standard math rules.',
      },
      {
        id: 'step_check',
        title: '4. Quick 2-Question Exit Ticket + Bonus Stretch Prompt (13 min)',
        phaseNote: 'Checks every student’s grasp privately while challenging fast finishers.',
      },
    ],
    idealSequenceOrder: ['step_hook', 'step_explore', 'step_formal', 'step_check'],
    expertExplanation:
      'Effective pedagogy follows Concrete -> Visual Exploration -> Formal Notation -> Formative Check. Starting directly with abstract formulas loses anxious learners, whereas a relatable recipe hook brings the whole class in.',
    keyTakeaway:
      'Great teaching transforms abstract rules into shared moments of discovery.',
  },

  // 7. FINANCE & ECONOMICS — Financial Analyst
  {
    id: 'exp_fin_analyst',
    categoryId: 'finance_economics',
    roleTitle: 'Financial Analyst',
    title: 'Spot Hidden Risk in a Fictional Co-op Dataset',
    estimatedMinutes: 6,
    mechanic: 'data_inspect',
    scenario:
      'A fictional regional artisanal-goods co-op celebrates doubling revenue over 4 quarters and plans to open 5 expensive retail stores next month. Inspect their quarterly financial table before approving expansion.',
    instructions: 'Examine revenue vs acquisition cost and cash reserve trends, then choose the soundest financial recommendation.',
    skillsDemonstrated: ['numerical_literacy', 'analytical_reasoning', 'ethics_decision_making'],
    dataRows: [
      { label: 'Q1', primaryMetric: 400, secondaryMetric: 60, note: 'Revenue ₹4.0L · Ad/Promo Cost ₹0.6L · Cash Reserve ₹3.5L' },
      { label: 'Q2', primaryMetric: 550, secondaryMetric: 140, note: 'Revenue ₹5.5L · Ad/Promo Cost ₹1.4L · Cash Reserve ₹3.1L' },
      { label: 'Q3', primaryMetric: 710, secondaryMetric: 280, note: 'Revenue ₹7.1L · Ad/Promo Cost ₹2.8L · Cash Reserve ₹2.2L' },
      { label: 'Q4', primaryMetric: 840, secondaryMetric: 430, note: 'Revenue ₹8.4L · Ad/Promo Cost ₹4.3L · Cash Reserve ₹0.9L' },
    ],
    dataQuestion: 'What critical financial warning appears beneath the rising revenue curve?',
    dataChoices: [
      {
        id: 'fin_1',
        label: 'Customer acquisition cost grew >7× while cash reserves fell from ₹3.5L to ₹0.9L—pause store expansion and fix unit profitability first.',
        isCorrect: true,
      },
      {
        id: 'fin_2',
        label: 'Revenue doubled from ₹4.0L to ₹8.4L, so opening 5 stores immediately carries zero risk.',
        isCorrect: false,
      },
      {
        id: 'fin_3',
        label: 'Rising promotional spend guarantees higher cash reserves next quarter.',
        isCorrect: false,
      },
    ],
    expertExplanation:
      'Headline revenue grew 2.1×, but promotional spend surged 7.1× (from ₹0.6L to ₹4.3L), draining cash reserves down to ₹0.9L. Expanding fixed rent stores right now could cause an acute liquidity crunch.',
    keyTakeaway:
      'Financial analysts look past top-line revenue growth to examine cash burn, acquisition efficiency, and balance-sheet resilience.',
  },

  // 8. LAW & CIVIL SERVICES — Civil Servant
  {
    id: 'exp_civ_policy',
    categoryId: 'law_civil_services',
    roleTitle: 'Public Policy & Civil Servant',
    title: 'Allocate Emergency District Flood Relief',
    estimatedMinutes: 6,
    mechanic: 'budget_allocate',
    scenario:
      'Unexpected monsoon flooding affected 3 wards in a fictional municipality. As the duty civic officer, allocate your 100-unit emergency relief fund across urgent clinic protection, grain distribution access, and upstream culvert clearing.',
    instructions:
      'Distribute all 100 units across the 3 wards so every ward meets its minimum critical baseline.',
    skillsDemonstrated: ['ethics_decision_making', 'leadership_strategy', 'empathy_communication'],
    allocationBudget: 100,
    allocationBuckets: [
      {
        id: 'ward_a',
        name: 'Ward A — Low-Lying Homes & Primary Clinic',
        context: '18,000 residents · Clinic backup power flooded · 420 elderly/infant households',
        priorityNote: 'Immediate health & clean water priority',
        recommendedMin: 40,
      },
      {
        id: 'ward_b',
        name: 'Ward B — Market Road & Grain Ration Depot',
        context: '25,000 residents · Supply road submerged · Essential rations delayed',
        priorityNote: 'Food supply continuity across wards',
        recommendedMin: 25,
      },
      {
        id: 'ward_c',
        name: 'Ward C — Upstream Stormwater Culvert',
        context: '12,000 residents · Clearing blockage stops backflow into Wards A & B',
        priorityNote: 'Root-cause drainage relief',
        recommendedMin: 20,
      },
    ],
    expertExplanation:
      'Balanced public administration allocates ~40–50 units to Ward A (protecting vulnerable clinic patients), ~25–30 units to Ward B (reopening essential rations), and ~20–30 units to Ward C (stopping upstream backflow).',
    keyTakeaway:
      'Civic leadership balances immediate human equity with preventive infrastructure under strict budget limits.',
  },

  // 9. BUSINESS & MANAGEMENT — Operations Strategist
  {
    id: 'exp_biz_ops',
    categoryId: 'business_management',
    roleTitle: 'Operations & Supply Chain Strategist',
    title: 'Fix a Cold-Chain Delivery Bottleneck',
    estimatedMinutes: 5,
    mechanic: 'audit_select',
    scenario:
      'A fictional rural pharmacy network loses 18% of temperature-sensitive vaccines during summer transit because vans wait 3 hours at a single central warehouse loading dock.',
    instructions: 'Choose the 2 operational improvements that solve the bottleneck without breaking costs.',
    skillsDemonstrated: ['leadership_strategy', 'technical_systems', 'numerical_literacy'],
    contextBoxTitle: 'Warehouse Dispatch Log Summary',
    contextBoxBody:
      'All 14 morning vans arrive simultaneously at 07:00 AM for 2 loading bays · Insulated boxes lack temperature alert strips · Rural clinics receive identical late deliveries.',
    optionCards: [
      {
        id: 'ops_1',
        title: 'Stagger van loading into 30-minute wave slots across 05:30–07:30 AM',
        detail: 'Eliminates the 3-hour dock queue with zero extra construction cost.',
        isRecommended: true,
        explanation: 'Correct: Staggered scheduling smooths dock utilization immediately.',
      },
      {
        id: 'ops_2',
        title: 'Tell drivers to drive faster on rural roads to make up for dock waiting time',
        detail: 'Transfers delay pressure onto road safety.',
        isRecommended: false,
        explanation: 'Not recommended: Unsafe and fails to address the loading bottleneck.',
      },
      {
        id: 'ops_3',
        title: 'Add low-cost thermal indicator tags inside crates and dispatch farthest clinics first',
        detail: 'Prioritizes longest routes while catching cold-chain breaches early.',
        isRecommended: true,
        explanation: 'Correct: Route-distance prioritization + cheap sensors safeguard quality.',
      },
      {
        id: 'ops_4',
        title: 'Stop delivering to remote clinics during summer months',
        detail: 'Reduces spoilage metrics by dropping service.',
        isRecommended: false,
        explanation: 'Not recommended: Abandons patients instead of fixing logistics.',
      },
    ],
    expertExplanation:
      'Operations excellence comes from smoothing queue bottlenecks (staggered wave dispatch) and adding simple quality telemetry + distance-first routing.',
    keyTakeaway:
      'Great operations managers redesign the workflow itself rather than pressuring frontline workers.',
  },

  // 10. MEDIA & COMMUNICATION — Investigative Journalist
  {
    id: 'exp_media_journalist',
    categoryId: 'media_communication',
    roleTitle: 'Science & Investigative Journalist',
    title: 'Verify a Viral Local Water-Quality Claim',
    estimatedMinutes: 5,
    mechanic: 'audit_select',
    scenario:
      'A viral forwarded message claims "All town tap water is toxic starting tonight!" based on an undated blurry bottle photo. You have 45 minutes before the evening campus & city bulletin goes live.',
    instructions: 'Select the 2 ethical reporting steps that uphold verification and public clarity.',
    skillsDemonstrated: ['scientific_research', 'ethics_decision_making', 'empathy_communication'],
    contextBoxTitle: 'Incoming Evidence Desk Notes',
    contextBoxBody:
      '1 blurry social post (no date/street) · Municipal lab publishes daily turbidity logs online · Residents in East Colony noticed brief brown sediment after pipe maintenance.',
    optionCards: [
      {
        id: 'medj_1',
        title: 'Check official municipal lab readings, interview East Colony residents, and confirm pipe-maintenance hours',
        detail: 'Separates localized maintenance sediment from a city-wide toxicity claim.',
        isRecommended: true,
        explanation: 'Correct: Primary records + direct witness interviews establish accurate scope.',
      },
      {
        id: 'medj_2',
        title: 'Publish "ALL CITY WATER TOXIC!" immediately so your story gets more clicks first',
        detail: 'Prioritizes viral speed over verification.',
        isRecommended: false,
        explanation: 'Not recommended: Unverified panic headlines cause real public harm.',
      },
      {
        id: 'medj_3',
        title: 'Write a precise headline naming the affected street, maintenance window, and boiling/flush guidance',
        detail: 'Informs residents clearly without exaggerating beyond verified facts.',
        isRecommended: true,
        explanation: 'Correct: Specific, actionable, verified reporting builds lasting audience trust.',
      },
      {
        id: 'medj_4',
        title: 'Delete comments from engineers explaining routine pipe flushing',
        detail: 'Keeps the narrative dramatic.',
        isRecommended: false,
        explanation: 'Not recommended: Fair journalism includes verified technical context.',
      },
    ],
    expertExplanation:
      'Responsible journalism cross-checks viral claims against primary lab data and direct interviews, then communicates exact geographic scope clearly so citizens know what action to take.',
    keyTakeaway:
      'Trust is a journalist’s scarcest asset—verification and proportion matter more than being first.',
  },
];
