/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import { LandingView } from './components/LandingView';
import { QuestsView } from './components/QuestsView';
import { TopBar } from './components/TopBar';
import { TrophiesView } from './components/TrophiesView';
import { WorldsView } from './components/WorldsView';
import { QuestRunner } from './components/quests/QuestRunner';
import { ALL_QUESTS } from './data/curriculum';
import type { AppView, GradeLevel, PlayerProgress, QuestId } from './types/quests';
import {
  createInitialProgress,
  loadProgress,
  recordQuestAttempt,
  saveProgress,
} from './utils/progression';
import { playClick, stopSpeaking } from './utils/soundFx';

const MOBILE_NAV: Array<{ id: AppView; label: string }> = [
  { id: 'home', label: 'Accueil' },
  { id: 'quests', label: 'Quêtes' },
  { id: 'worlds', label: '5 Îles' },
  { id: 'trophies', label: 'Trophées' },
];

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedWorldId, setSelectedWorldId] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [activeQuestId, setActiveQuestId] = useState<QuestId | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const saved = loadProgress();
        const firstForGrade = ALL_QUESTS.find(
          (q) => q.worldId === 1 && q.grade === saved.selectedGrade
        );
        return firstForGrade?.id ?? 'ce1-bureau';
      }
    }
    return null;
  });

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.body.dataset.state = activeQuestId ? 'playing' : activeView;
  }, [activeQuestId, activeView]);

  const activeQuest = activeQuestId
    ? ALL_QUESTS.find((q) => q.id === activeQuestId) ?? null
    : null;

  const handleSelectGrade = (grade: GradeLevel) => {
    setProgress((prev) => ({
      ...prev,
      selectedGrade: grade,
    }));
  };

  const handleSelectView = (view: AppView) => {
    stopSpeaking();
    setActiveQuestId(null);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectWorld = (worldId: 1 | 2 | 3 | 4 | 5) => {
    setSelectedWorldId(worldId);
  };

  const handleStartQuest = (questId: QuestId) => {
    stopSpeaking();
    const target = ALL_QUESTS.find((q) => q.id === questId);
    if (target) {
      setProgress((prev) => ({
        ...prev,
        selectedGrade: target.grade,
      }));
      if (
        target.worldId === 1 ||
        target.worldId === 2 ||
        target.worldId === 3 ||
        target.worldId === 4 ||
        target.worldId === 5
      ) {
        setSelectedWorldId(target.worldId);
      }
    }
    setActiveQuestId(questId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleExitQuest = () => {
    stopSpeaking();
    setActiveQuestId(null);
    setActiveView('quests');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleRecordResult = (
    questId: QuestId,
    score: number,
    maxScore: number,
    difficultyRank: number
  ) => {
    const outcome = recordQuestAttempt(
      progress,
      questId,
      score,
      maxScore,
      difficultyRank
    );
    setProgress(outcome.next);
    return {
      starsEarned: outcome.starsEarned,
      xpAdded: outcome.xpAdded,
    };
  };

  const handleResetProgress = () => {
    setProgress((prev) => createInitialProgress(prev.selectedGrade));
  };

  const handleTopBarPlay = () => {
    if (activeQuest) {
      handleExitQuest();
    } else {
      const firstForSelection = ALL_QUESTS.find(
        (q) => q.worldId === selectedWorldId && q.grade === progress.selectedGrade
      );
      handleStartQuest(firstForSelection?.id ?? 'ce1-bureau');
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#0B1221]">
      <TopBar
        activeView={activeView}
        isInQuest={Boolean(activeQuest)}
        onSelectView={handleSelectView}
        onPlayClick={handleTopBarPlay}
      />

      {!activeQuest && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden bg-[#0E172A] border-b border-white/10 px-3 py-1.5 flex items-center justify-between gap-1.5"
        >
          {MOBILE_NAV.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  playClick();
                  handleSelectView(item.id);
                }}
                className={`flex-1 py-1.5 px-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap truncate ${
                  isActive
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}

      {activeQuest ? (
        <QuestRunner
          key={activeQuest.id}
          quest={activeQuest}
          onExit={handleExitQuest}
          onSelectQuest={handleStartQuest}
          onRecordResult={handleRecordResult}
        />
      ) : activeView === 'quests' ? (
        <QuestsView
          progress={progress}
          selectedWorldId={selectedWorldId}
          onSelectWorld={handleSelectWorld}
          onSelectGrade={handleSelectGrade}
          onStartQuest={handleStartQuest}
          onSelectView={handleSelectView}
        />
      ) : activeView === 'worlds' ? (
        <WorldsView
          progress={progress}
          onEnterWorld={(worldId) => {
            setSelectedWorldId(worldId);
            handleSelectView('quests');
          }}
          onSelectView={handleSelectView}
        />
      ) : activeView === 'trophies' ? (
        <TrophiesView
          progress={progress}
          onSelectGrade={handleSelectGrade}
          onSelectView={handleSelectView}
          onResetProgress={handleResetProgress}
        />
      ) : (
        <LandingView
          progress={progress}
          selectedWorldId={selectedWorldId}
          onSelectWorld={handleSelectWorld}
          onSelectGrade={handleSelectGrade}
          onStartQuest={handleStartQuest}
          onSelectView={handleSelectView}
        />
      )}
    </div>
  );
}
