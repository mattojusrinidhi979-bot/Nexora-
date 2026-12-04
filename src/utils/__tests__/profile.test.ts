import assert from 'node:assert/strict';
import test from 'node:test';
import { RecommendationsBundleSchema } from '../../../prompts/recommendationsSchemas.ts';
import { CAREER_OPTIONS, CAREER_REALMS, CORE_SKILLS } from '../../data/careerWorldData.ts';
import { CAREER_EXPERIENCES } from '../../data/experiencesData.ts';
import { OPPORTUNITIES_DATA } from '../../data/opportunitiesData.ts';
import {
  buildHistorySummaryForAI,
  computeDemonstratedSkills,
  computeInterestSuggestions,
  createInitialJourney,
  createSampleJourney,
  escapeHtml,
  evaluateMilestones,
  isSafeHttpUrl,
  scoreExperienceAttempt,
  simulateCareerScenario,
} from '../worldEngine.ts';

test('career world spans all 10 categories, 20 career options, 10 experiences, and verified HTTPS URLs', () => {
  assert.equal(CAREER_REALMS.length, 10);
  assert.equal(CAREER_OPTIONS.length, 20);
  assert.equal(CAREER_EXPERIENCES.length, 10);
  assert.equal(CORE_SKILLS.length, 8);

  for (const realm of CAREER_REALMS) {
    const roles = CAREER_OPTIONS.filter((c) => c.categoryId === realm.id);
    assert.equal(roles.length, 2, `${realm.id} should include 2 career options`);
  }

  for (const career of CAREER_OPTIONS) {
    assert.ok(career.verifiedResources.length >= 2);
    for (const res of career.verifiedResources) {
      assert.equal(isSafeHttpUrl(res.url), true, `Invalid resource URL: ${res.url}`);
    }
  }

  for (const opp of OPPORTUNITIES_DATA) {
    assert.equal(isSafeHttpUrl(opp.officialUrl), true, `Invalid opportunity URL: ${opp.officialUrl}`);
  }
});

test('fresh explorer starts with zero demonstrated skills and locked milestones', () => {
  const journey = createInitialJourney();
  const skills = computeDemonstratedSkills(journey);
  const milestones = evaluateMilestones(journey);

  assert.ok(skills.every((s) => s.demonstratedScore === 0));
  assert.ok(milestones.every((m) => m.unlocked === false));
});

test('self-noted strengths stay isolated from demonstrated experience scores', () => {
  const journey = createInitialJourney();
  journey.selfNotedSkills = ['empathy_communication', 'numerical_literacy'];
  const skills = computeDemonstratedSkills(journey);
  const empathy = skills.find((s) => s.skillId === 'empathy_communication')!;
  assert.equal(empathy.selfNoted, true);
  assert.equal(empathy.demonstratedScore, 0);
});

test('experience grading handles medical data_inspect, teacher lesson_sequence, civil budget_allocate, and design audit_select', () => {
  const med = CAREER_EXPERIENCES.find((e) => e.id === 'exp_med_doctor')!;
  assert.equal(
    scoreExperienceAttempt(med, { selectedOptionId: 'med_1' }).accuracyScore,
    100
  );

  const teacher = CAREER_EXPERIENCES.find((e) => e.id === 'exp_edu_teacher')!;
  assert.equal(
    scoreExperienceAttempt(teacher, {
      sequenceOrder: ['step_hook', 'step_explore', 'step_formal', 'step_check'],
    }).accuracyScore,
    100
  );

  const civil = CAREER_EXPERIENCES.find((e) => e.id === 'exp_civ_policy')!;
  assert.equal(
    scoreExperienceAttempt(civil, {
      allocations: { ward_a: 45, ward_b: 30, ward_c: 25 },
    }).accuracyScore,
    100
  );

  const ux = CAREER_EXPERIENCES.find((e) => e.id === 'exp_design_ux')!;
  assert.equal(
    scoreExperienceAttempt(ux, { selectedIds: ['ux_1', 'ux_3'] }).accuracyScore,
    100
  );
});

test('dynamic interest discovery prioritizes loved realms, careerGoal, and sample journey unlocks roadmap milestone', () => {
  const sample = createSampleJourney();
  const suggestions = computeInterestSuggestions(sample);
  const topIds = suggestions.slice(0, 4).map((s) => s.career.categoryId);

  assert.ok(
    topIds.includes('medicine_healthcare') && topIds.includes('arts_design'),
    'Loved categories should rank at the top of interest suggestions'
  );

  const milestones = evaluateMilestones(sample);
  const unlocked = milestones.filter((m) => m.unlocked).map((m) => m.id);
  assert.ok(unlocked.includes('ms_first_exp'));
  assert.ok(unlocked.includes('ms_spark_found'));
  assert.ok(unlocked.includes('ms_roadmap_mover'));
  assert.ok(unlocked.includes('ms_project_creator'));

  const fresh = createInitialJourney();
  fresh.careerGoal = 'Financial Analyst researching market valuation';
  fresh.targetCareerId = 'career_fin_analyst';
  const freshTop = computeInterestSuggestions(fresh)[0];
  assert.equal(freshTop.career.id, 'career_fin_analyst');
});

test('What-If simulator adapts timeline weeks, skills ready, and pathway steps to study hours and demonstrated skills', () => {
  const fresh = createInitialJourney();
  const slowPortfolio = simulateCareerScenario({
    careerId: 'career_ux_designer',
    qualificationLevel: 'high_school',
    weeklyStudyHours: 4,
    learningPathway: 'portfolio_practice',
    state: fresh,
  });
  const fastDegree = simulateCareerScenario({
    careerId: 'career_ux_designer',
    qualificationLevel: 'graduate',
    weeklyStudyHours: 20,
    learningPathway: 'structured_degree',
    state: fresh,
  });

  assert.ok(
    slowPortfolio.totalEstimatedWeeks > fastDegree.totalEstimatedWeeks,
    'Lower weekly hours at high school stage should estimate more weeks than 20 hrs/wk'
  );
  assert.equal(slowPortfolio.roadmapSteps.length, 4);
  assert.equal(slowPortfolio.demonstratedSkillsReady.length, 0);

  const sample = createSampleJourney();
  const sampleSim = simulateCareerScenario({
    careerId: 'career_ux_designer',
    qualificationLevel: sample.qualificationLevel,
    weeklyStudyHours: sample.weeklyStudyHours,
    learningPathway: 'portfolio_practice',
    state: sample,
  });
  assert.ok(
    sampleSim.demonstratedSkillsReady.length >= 1,
    'Completed experiences should reduce priority skill gaps in What-If simulation'
  );

  const summary = buildHistorySummaryForAI(sample);
  assert.ok(summary.includes('Weekly Study Time Budget: 8 hours/week'));
});

test('RecommendationsBundleSchema validates structured 4-part AI career recommendations', () => {
  const valid = RecommendationsBundleSchema.safeParse({
    summary: 'Tailored exploratory options aligned with your healthcare and design curiosity.',
    recommendations: [
      {
        careerTitle: 'UX / Product Designer',
        categoryName: 'Arts & Design',
        whyRelevant: 'Matches your Clinic Check-In UX project and enjoyment rating.',
        requiredSkillsAndQualifications: 'Requires Creative Problem Solving and Empathy & Communication.',
        nextSteps: ['Complete 1 usability critique at 6 hrs/week', 'Document wireframes in Identity'],
        challengesAndAlternatives: 'Iterative stakeholder reviews; adjacent option: Instructional Designer.',
        experienceId: 'exp_design_ux',
      },
      {
        careerTitle: 'Public Health Specialist',
        categoryName: 'Medicine & Healthcare',
        whyRelevant: 'Combines community clinic empathy with systems thinking.',
        requiredSkillsAndQualifications: 'Analytical Reasoning and Judgment & Ethics.',
        nextSteps: ['Explore OpenWHO foundational epidemiology module', 'Review policy trade-offs'],
        challengesAndAlternatives: 'Longer public sector cycles; adjacent option: Science Journalist.',
      },
    ],
  });
  assert.equal(valid.success, true);

  const missingPart = RecommendationsBundleSchema.safeParse({
    summary: 'Missing challenges field.',
    recommendations: [
      {
        careerTitle: 'UX / Product Designer',
        categoryName: 'Arts & Design',
        whyRelevant: 'Relevant.',
        requiredSkillsAndQualifications: 'Skills needed.',
        nextSteps: ['Step 1', 'Step 2'],
      },
    ],
  });
  assert.equal(missingPart.success, false);
});

test('HTML sanitizer escapes script markup and blocks javascript URLs', () => {
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('https://nptel.ac.in/courses'), true);
  assert.equal(
    escapeHtml('<img src=x onerror="alert(1)">'),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'
  );
});
