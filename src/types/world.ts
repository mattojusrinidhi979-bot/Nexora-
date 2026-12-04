export type WorldViewId =
  | 'world'
  | 'experiences'
  | 'compare'
  | 'companion'
  | 'opportunities'
  | 'identity';

export type CareerCategoryId =
  | 'technology_engineering'
  | 'medicine_healthcare'
  | 'business_management'
  | 'finance_economics'
  | 'arts_design'
  | 'science_research'
  | 'education_teaching'
  | 'law_civil_services'
  | 'entrepreneurship'
  | 'media_communication';

export type CoreSkillId =
  | 'analytical_reasoning'
  | 'creative_problem_solving'
  | 'empathy_communication'
  | 'technical_systems'
  | 'ethics_decision_making'
  | 'scientific_research'
  | 'leadership_strategy'
  | 'numerical_literacy';

export type DomainAccent = 'teal' | 'amber' | 'sky' | 'rose' | 'indigo';

export interface CareerOption {
  id: string;
  categoryId: CareerCategoryId;
  title: string;
  summary: string;
  whatProfessionalsDo: string[];
  skillsRequired: CoreSkillId[];
  educationAndPreparation: string;
  typicalWorkEnvironments: string[];
  careerOpportunities: string[];
  challengesAndResponsibilities: string[];
  experienceId: string;
  verifiedResources: Array<{ title: string; url: string }>;
}

export interface CareerRealm {
  id: CareerCategoryId;
  name: string;
  shortName: string;
  accent: DomainAccent;
  mapX: number; // SVG 0-1000
  mapY: number; // SVG 0-620
  tagline: string;
  description: string;
  connectedRealms: CareerCategoryId[];
  featuredExperienceId: string;
}

export interface CoreSkillMeta {
  id: CoreSkillId;
  name: string;
  summary: string;
  relatedCategories: CareerCategoryId[];
}

export type ExperienceMechanic =
  | 'audit_select'
  | 'code_debug'
  | 'data_inspect'
  | 'tradeoff_sliders'
  | 'budget_allocate'
  | 'lesson_sequence';

export interface ExperienceTableRow {
  label: string;
  primaryMetric: number;
  secondaryMetric: number;
  note: string;
}

export interface ExperienceOptionCard {
  id: string;
  title: string;
  detail: string;
  isRecommended: boolean;
  explanation: string;
}

export interface ExperienceCodeLine {
  lineNumber: number;
  code: string;
  isBuggy?: boolean;
}

export interface ExperienceSlider {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  defaultValue: number;
  targetMin: number;
  targetMax: number;
}

export interface ExperienceAllocationBucket {
  id: string;
  name: string;
  context: string;
  priorityNote: string;
  recommendedMin: number;
}

export interface SequenceStep {
  id: string;
  title: string;
  phaseNote: string;
}

export interface CareerExperience {
  id: string;
  categoryId: CareerCategoryId;
  roleTitle: string;
  title: string;
  estimatedMinutes: number;
  mechanic: ExperienceMechanic;
  fictionalNotice?: string;
  scenario: string;
  instructions: string;
  skillsDemonstrated: CoreSkillId[];
  contextBoxTitle?: string;
  contextBoxBody?: string;
  optionCards?: ExperienceOptionCard[];
  codeLines?: ExperienceCodeLine[];
  codeFixOptions?: Array<{ id: string; label: string; isCorrect: boolean }>;
  dataRows?: ExperienceTableRow[];
  dataQuestion?: string;
  dataChoices?: Array<{ id: string; label: string; isCorrect: boolean }>;
  sliders?: ExperienceSlider[];
  allocationBudget?: number;
  allocationBuckets?: ExperienceAllocationBucket[];
  sequencePool?: SequenceStep[];
  idealSequenceOrder?: string[];
  expertExplanation: string;
  keyTakeaway: string;
}

export type EnjoymentRating = 'loved' | 'curious' | 'not_for_me';

export interface AIReflection {
  whatWentWell: string;
  whatWasChallenging: string;
  skillsPracticed: string[];
  whatToTryNext: string;
  relatedCareers: string[];
  generatedBy: 'gemini' | 'fallback';
}

export interface CompletedExperienceRecord {
  experienceId: string;
  categoryId: CareerCategoryId;
  roleTitle: string;
  experienceTitle: string;
  accuracyScore: number;
  enjoyment: EnjoymentRating;
  userAnswerSummary: string;
  userReflectionNote: string;
  completedAt: string;
  aiReflection: AIReflection;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  kind:
    | 'realm_explored'
    | 'experience_completed'
    | 'project_added'
    | 'interest_updated'
    | 'opportunity_saved'
    | 'roadmap_updated'
    | 'goal_updated';
  title: string;
  detail: string;
  categoryId?: CareerCategoryId;
}

export interface PersonalProject {
  id: string;
  title: string;
  categoryId: CareerCategoryId;
  summary: string;
  linkUrl?: string;
  skillsUsed: CoreSkillId[];
  createdAt: string;
}

export interface CompanionMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedExperiences?: string[];
  source?: 'gemini' | 'fallback';
  createdAt: string;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type:
    | 'Internship'
    | 'Scholarship'
    | 'Competition'
    | 'Workshop'
    | 'Research'
    | 'Open Source'
    | 'Professional Development';
  categories: CareerCategoryId[];
  academicBackgrounds: string[];
  description: string;
  officialUrl: string;
  verificationStatus: 'verified_official' | 'cycle_varies';
  statusNote: string;
}

export interface EarnedMilestone {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export type QualificationLevel =
  | 'high_school'
  | 'undergraduate'
  | 'graduate'
  | 'career_switcher';

export type LearningPathway =
  | 'structured_degree'
  | 'portfolio_practice'
  | 'research_fellowship'
  | 'certification_bridge';

export interface ScenarioRoadmapStep {
  id: string;
  phase: 'Phase 1: Foundations' | 'Phase 2: Applied Practice' | 'Phase 3: Real-World Portfolio';
  title: string;
  detail: string;
  estimatedWeeks: number;
  linkedExperienceId?: string;
}

export interface SimulatedCareerScenario {
  careerId: string;
  careerTitle: string;
  categoryId: CareerCategoryId;
  qualificationLevel: QualificationLevel;
  weeklyStudyHours: number;
  learningPathway: LearningPathway;
  totalEstimatedWeeks: number;
  demonstratedSkillsReady: CoreSkillId[];
  prioritySkillsToBuild: CoreSkillId[];
  pathwaySummary: string;
  roadmapSteps: ScenarioRoadmapStep[];
  nextSteps: string[];
  challengesAndAlternatives: string[];
}

export interface StructuredCareerRecommendation {
  careerTitle: string;
  categoryName: string;
  whyRelevant: string;
  requiredSkillsAndQualifications: string;
  nextSteps: string[];
  challengesAndAlternatives: string;
  experienceId?: string;
}

export interface AIRecommendationsBundle {
  summary: string;
  recommendations: StructuredCareerRecommendation[];
  generatedBy: 'gemini' | 'fallback';
  generatedAt: string;
}

export interface ExplorerJourneyState {
  name: string;
  academicBackground: string;
  qualificationLevel: QualificationLevel;
  careerGoal: string;
  weeklyStudyHours: number;
  targetCareerId: string;
  activeLearningPathway: LearningPathway;
  completedRoadmapStepIds: string[];
  interestedCategories: CareerCategoryId[];
  exploredCategories: CareerCategoryId[];
  selfNotedSkills: CoreSkillId[];
  completedExperiences: CompletedExperienceRecord[];
  projects: PersonalProject[];
  reflections: Array<{
    id: string;
    categoryId: CareerCategoryId;
    note: string;
    createdAt: string;
  }>;
  savedOpportunityIds: string[];
  companionHistory: CompanionMessage[];
  timeline: TimelineEvent[];
  aiRecommendations?: AIRecommendationsBundle;
  lastUpdatedAt: string;
}

