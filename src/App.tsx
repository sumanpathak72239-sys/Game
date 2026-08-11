import React from 'react';
import { useApp } from './context/AppContext';
import { Home } from './components/Home';
import { WritingHome } from './components/WritingPractice/WritingHome';
import { RealWorldHome } from './components/RealWorld/RealWorldHome';
import { PoemsHome } from './components/Poems/PoemsHome';
import { DrawingHome } from './components/Drawing/DrawingHome';
import { GamesHome } from './components/MiniGames/GamesHome';
import { ProgressReport } from './components/Progress/ProgressReport';
import { SettingsModal } from './components/Settings/SettingsModal';
import { WelcomeOnboarding } from './components/Profile/WelcomeOnboarding';
import { ExitConfirmModal } from './components/Profile/ExitConfirmModal';
import { BadgesModal } from './components/Progress/BadgesModal';

export const MainApp: React.FC = () => {
  const { currentScreen, isFirstLaunch } = useApp();

  return (
    <div className="w-full h-screen max-w-screen-md mx-auto relative overflow-hidden flex flex-col bg-white shadow-2xl">
      {/* First-Launch Welcome Onboarding */}
      {isFirstLaunch && <WelcomeOnboarding />}

      {/* Badges Unlock Modal */}
      <BadgesModal />

      {/* Exit Confirmation Dialog */}
      <ExitConfirmModal />

      {/* Main Screen Router */}
      <div className="flex-1 overflow-hidden relative">
        {currentScreen === 'home' && <Home />}
        {currentScreen === 'writing' && <WritingHome />}
        {currentScreen === 'real-world' && <RealWorldHome />}
        {currentScreen === 'poems' && <PoemsHome />}
        {currentScreen === 'drawing' && <DrawingHome />}
        {currentScreen === 'games' && <GamesHome />}
        {currentScreen === 'progress' && <ProgressReport />}
        {currentScreen === 'settings' && <SettingsModal />}
      </div>
    </div>
  );
};
