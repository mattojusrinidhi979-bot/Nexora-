/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { JourneySettingsModal } from './components/JourneySettingsModal';
import { WorldShell } from './components/WorldShell';
import { CAREER_MAP, REALM_MAP } from './data/careerWorldData';
import { OPPORTUNITIES_DATA } from './data/opportunitiesData';
import { CareerCompanion } from './modules/CareerCompanion';
import { CareerIdentity } from './modules/CareerIdentity';
import { ComparisonLab } from './modules/ComparisonLab';
import { DiscoveryWorld } from './modules/DiscoveryWorld';
import { ExperienceStudio } from './modules/ExperienceStudio';
import { OpportunityExplorer } from './modules/OpportunityExplorer';
import type {
  AIRecommendationsBundle,
  CareerCategoryId,
  CompanionMessage,
  CompletedExperienceRecord,
  ExplorerJourneyState,
  LearningPathway,
  PersonalProject,
  QualificationLevel,
  WorldViewId,
} from './types/world';
import {
  createInitialJourney,
  createSampleJourney,
  loadExplorerJourney,
  PATHWAY_LABELS,
  saveExplorerJourney,
} from './utils/worldEngine';

export default function App() {
  const [state, setState] = useState<ExplorerJourneyState>(() => loadExplorerJourney());
  const [activeView, setActiveView] = useState<WorldViewId>('world');
  const [pendingExperienceId, setPendingExperienceId] = useState<string | null>(null);
  const [pendingCompareCareerId, setPendingCompareCareerId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    saveExplorerJourney(state);
  }, [state]);

  const updateState = useCallback(
    (updater: (prev: ExplorerJourneyState) => ExplorerJourneyState) => {
      setState((prev) => ({
        ...updater(prev),
        lastUpdatedAt: new Date().toISOString(),
      }));
    },
    []
  );

  const handleStartExperience = useCallback((experienceId: string) => {
    setPendingExperienceId(experienceId);
    setActiveView('experiences');
  }, []);

  const handleCompareCareer = useCallback((careerId: string) => {
    setPendingCompareCareerId(careerId);
    setActiveView('compare');
  }, []);

  const handleToggleExploreRealm = useCallback(
    (categoryId: CareerCategoryId) => {
      updateState((prev) => {
        const exists = prev.exploredCategories.includes(categoryId);
        const realm = REALM_MAP[categoryId];
        return {
          ...prev,
          exploredCategories: exists
            ? prev.exploredCategories.filter((id) => id !== categoryId)
            : [...prev.exploredCategories, categoryId],
          timeline: exists
            ? prev.timeline
            : [
                ...prev.timeline,
                {
                  id: `tl_${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  kind: 'realm_explored',
                  title: `Explored ${realm.name}`,
                  detail: realm.tagline,
                  categoryId,
                },
              ],
        };
      });
    },
    [updateState]
  );

  const handleToggleInterest = useCallback(
    (categoryId: CareerCategoryId) => {
      updateState((prev) => {
        const exists = prev.interestedCategories.includes(categoryId);
        const realm = REALM_MAP[categoryId];
        return {
          ...prev,
          interestedCategories: exists
            ? prev.interestedCategories.filter((id) => id !== categoryId)
            : [...prev.interestedCategories, categoryId],
          timeline: exists
            ? prev.timeline
            : [
                ...prev.timeline,
                {
                  id: `tl_int_${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  kind: 'interest_updated',
                  title: `Marked Interest: ${realm.name}`,
                  detail: 'Saved to your dynamic discovery profile',
                  categoryId,
                },
              ],
        };
      });
    },
    [updateState]
  );

  const handleSaveRecommendations = useCallback(
    (bundle: AIRecommendationsBundle) => {
      updateState((prev) => ({
        ...prev,
        aiRecommendations: bundle,
      }));
    },
    [updateState]
  );

  const handleAdoptScenario = useCallback(
    (scenario: {
      careerId: string;
      qualificationLevel: QualificationLevel;
      weeklyStudyHours: number;
      learningPathway: LearningPathway;
    }) => {
      updateState((prev) => {
        const career = CAREER_MAP[scenario.careerId];
        return {
          ...prev,
          targetCareerId: scenario.careerId,
          qualificationLevel: scenario.qualificationLevel,
          weeklyStudyHours: scenario.weeklyStudyHours,
          activeLearningPathway: scenario.learningPathway,
          timeline: [
            ...prev.timeline,
            {
              id: `tl_road_${Date.now()}`,
              timestamp: new Date().toISOString(),
              kind: 'roadmap_updated',
              title: `Adopted Roadmap: ${career?.title ?? scenario.careerId}`,
              detail: `${PATHWAY_LABELS[scenario.learningPathway]} · ${scenario.weeklyStudyHours} hrs/week`,
              categoryId: career?.categoryId,
            },
          ],
        };
      });
    },
    [updateState]
  );

  const handleToggleRoadmapStep = useCallback(
    (stepId: string, stepTitle: string) => {
      updateState((prev) => {
        const exists = prev.completedRoadmapStepIds.includes(stepId);
        return {
          ...prev,
          completedRoadmapStepIds: exists
            ? prev.completedRoadmapStepIds.filter((id) => id !== stepId)
            : [...prev.completedRoadmapStepIds, stepId],
          timeline: exists
            ? prev.timeline
            : [
                ...prev.timeline,
                {
                  id: `tl_step_${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  kind: 'roadmap_updated',
                  title: `Completed Roadmap Step: ${stepTitle}`,
                  detail: `Active target: ${CAREER_MAP[prev.targetCareerId]?.title ?? 'Career Path'}`,
                },
              ],
        };
      });
    },
    [updateState]
  );

  const handleSaveExperienceRecord = useCallback(
    (record: CompletedExperienceRecord) => {
      updateState((prev) => {
        const explored = prev.exploredCategories.includes(record.categoryId)
          ? prev.exploredCategories
          : [...prev.exploredCategories, record.categoryId];
        const label =
          record.enjoyment === 'loved'
            ? 'Loved it'
            : record.enjoyment === 'curious'
              ? 'Curious'
              : 'Not for me';
        return {
          ...prev,
          exploredCategories: explored,
          completedExperiences: [...prev.completedExperiences, record],
          timeline: [
            ...prev.timeline,
            {
              id: `tl_exp_${Date.now()}`,
              timestamp: record.completedAt,
              kind: 'experience_completed',
              title: `Completed: ${record.experienceTitle}`,
              detail: `${REALM_MAP[record.categoryId].name} · ${record.accuracyScore}% accuracy · Rated: ${label}`,
              categoryId: record.categoryId,
            },
          ],
        };
      });
    },
    [updateState]
  );

  const handleAppendCompanionMessages = useCallback(
    (msgs: CompanionMessage[]) => {
      updateState((prev) => ({
        ...prev,
        companionHistory: [...prev.companionHistory, ...msgs],
      }));
    },
    [updateState]
  );

  const handleClearCompanion = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      companionHistory: [],
    }));
  }, [updateState]);

  const handleToggleSaveOpportunity = useCallback(
    (oppId: string) => {
      updateState((prev) => {
        const exists = prev.savedOpportunityIds.includes(oppId);
        const opp = OPPORTUNITIES_DATA.find((o) => o.id === oppId);
        return {
          ...prev,
          savedOpportunityIds: exists
            ? prev.savedOpportunityIds.filter((id) => id !== oppId)
            : [...prev.savedOpportunityIds, oppId],
          timeline:
            exists || !opp
              ? prev.timeline
              : [
                  ...prev.timeline,
                  {
                    id: `tl_opp_${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    kind: 'opportunity_saved',
                    title: `Bookmarked: ${opp.title}`,
                    detail: `${opp.type} · ${opp.organization}`,
                  },
                ],
        };
      });
    },
    [updateState]
  );

  const handleAddProject = useCallback(
    (project: PersonalProject) => {
      updateState((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
        timeline: [
          ...prev.timeline,
          {
            id: `tl_proj_${Date.now()}`,
            timestamp: project.createdAt,
            kind: 'project_added',
            title: `Added Project: ${project.title}`,
            detail: REALM_MAP[project.categoryId].name,
            categoryId: project.categoryId,
          },
        ],
      }));
    },
    [updateState]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      }));
    },
    [updateState]
  );

  const handleAddReflection = useCallback(
    (categoryId: CareerCategoryId, note: string) => {
      updateState((prev) => ({
        ...prev,
        reflections: [
          {
            id: `ref_${Date.now()}`,
            categoryId,
            note,
            createdAt: new Date().toISOString(),
          },
          ...prev.reflections,
        ],
      }));
    },
    [updateState]
  );

  const handleDeleteReflection = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        reflections: prev.reflections.filter((r) => r.id !== id),
      }));
    },
    [updateState]
  );

  return (
    <WorldShell activeView={activeView} onNavigate={setActiveView}>
      {activeView === 'world' && (
        <DiscoveryWorld
          state={state}
          onStartExperience={handleStartExperience}
          onCompareCareer={handleCompareCareer}
          onToggleExploreRealm={handleToggleExploreRealm}
          onToggleInterest={handleToggleInterest}
          onSaveRecommendations={handleSaveRecommendations}
          onOpenSettings={() => setSettingsOpen(true)}
          onNavigate={setActiveView}
        />
      )}

      {activeView === 'experiences' && (
        <ExperienceStudio
          state={state}
          initialExperienceId={pendingExperienceId}
          onClearInitialExperience={() => setPendingExperienceId(null)}
          onSaveRecord={handleSaveExperienceRecord}
          onNavigate={setActiveView}
        />
      )}

      {activeView === 'compare' && (
        <ComparisonLab
          state={state}
          initialCareerId={pendingCompareCareerId}
          onClearInitialCareer={() => setPendingCompareCareerId(null)}
          onStartExperience={handleStartExperience}
          onAdoptScenario={handleAdoptScenario}
        />
      )}

      {activeView === 'companion' && (
        <CareerCompanion
          state={state}
          onAppendMessages={handleAppendCompanionMessages}
          onClearHistory={handleClearCompanion}
          onStartExperience={handleStartExperience}
        />
      )}

      {activeView === 'opportunities' && (
        <OpportunityExplorer
          state={state}
          onToggleSaveOpportunity={handleToggleSaveOpportunity}
        />
      )}

      {activeView === 'identity' && (
        <CareerIdentity
          state={state}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
          onAddReflection={handleAddReflection}
          onDeleteReflection={handleDeleteReflection}
          onToggleRoadmapStep={handleToggleRoadmapStep}
          onStartExperience={handleStartExperience}
          onNavigate={setActiveView}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      <JourneySettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={state}
        onUpdateState={updateState}
        onLoadSample={() => setState(createSampleJourney())}
        onReset={() => setState(createInitialJourney())}
      />
    </WorldShell>
  );
}
