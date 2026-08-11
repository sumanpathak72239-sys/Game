import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile, AppSettings, Badge, ProgressData, SavedDrawing, ScreenType } from '../types';
import { soundEffects } from '../common/SoundEffects';
import { speechService } from '../common/SpeechService';
import { triggerCelebration } from '../common/ConfettiEffect';

interface AppContextType {
  // Navigation
  currentScreen: ScreenType;
  navigateTo: (screen: ScreenType) => void;
  goBack: () => void;
  canGoBack: boolean;
  screenHistory: ScreenType[];
  
  // Profile
  profile: UserProfile;
  updateProfileName: (name: string) => void;
  updateProfileAvatar: (avatar: string) => void;
  isFirstLaunch: boolean;
  completeOnboarding: (name: string, avatar: string) => void;

  // Stars & Rewards
  addStars: (count: number, reason?: string) => void;
  badges: Badge[];
  recentUnlockedBadge: Badge | null;
  dismissBadgeModal: () => void;

  // Settings
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;

  // Progress
  progress: ProgressData;
  markItemCompleted: (category: string, id: string, starsEarned?: number) => void;
  resetAllProgress: () => void;

  // Drawings
  savedDrawings: SavedDrawing[];
  saveDrawing: (title: string, thumbnail: string) => void;
  deleteDrawing: (id: string) => void;
  clearAllDrawings: () => void;

  // Exit Modal
  showExitModal: boolean;
  setShowExitModal: (show: boolean) => void;
  exitApp: () => void;
}

const DEFAULT_BADGES: Badge[] = [
  {
    id: 'first-writing',
    title: 'First Tracing',
    titleHi: 'पहला अक्षर',
    icon: '🌟',
    description: 'Traced your very first letter!',
    descriptionHi: 'आपने अपना पहला अक्षर लिखना सीखा!',
    unlocked: false,
  },
  {
    id: 'abc-master',
    title: 'ABC Master',
    titleHi: 'ABC मास्टर',
    icon: '🔤',
    description: 'Completed English letters practice',
    descriptionHi: 'अंग्रेज़ी वर्णमाला का अभ्यास पूरा किया',
    unlocked: false,
  },
  {
    id: 'hindi-scholar',
    title: 'Hindi Star',
    titleHi: 'हिंदी विद्वान',
    icon: '🕉️',
    description: 'Learned Hindi Swar and Vyanjan',
    descriptionHi: 'हिंदी स्वर और व्यंजन लिखना सीखा',
    unlocked: false,
  },
  {
    id: 'number-explorer',
    title: 'Number Genius',
    titleHi: 'संख्या ज्ञानी',
    icon: '🔢',
    description: 'Mastered counting and numbers',
    descriptionHi: 'गिनती और संख्याएँ सीखीं',
    unlocked: false,
  },
  {
    id: 'time-learner',
    title: 'Time Learner',
    titleHi: 'समय का उस्ताद',
    icon: '🕐',
    description: 'Learned how to read the clock',
    descriptionHi: 'घड़ी में समय देखना और सेट करना सीखा',
    unlocked: false,
  },
  {
    id: 'money-genius',
    title: 'Money Whiz',
    titleHi: 'पैसे और सिक्के',
    icon: '💰',
    description: 'Practiced Indian Rupees and change',
    descriptionHi: 'रुपये-पैसे और खरीदारी की समझ पाई',
    unlocked: false,
  },
  {
    id: 'calendar-star',
    title: 'Calendar Explorer',
    titleHi: 'कैलेंडर साथी',
    icon: '📅',
    description: 'Learned days and months',
    descriptionHi: 'दिन और महीनों के नाम सीखे',
    unlocked: false,
  },
  {
    id: 'little-artist',
    title: 'Little Artist',
    titleHi: 'छोटा चित्रकार',
    icon: '🎨',
    description: 'Drew and saved artworks',
    descriptionHi: 'अपनी कल्पना से सुंदर चित्र बनाए',
    unlocked: false,
  },
  {
    id: 'drawing-master',
    title: 'Drawing Teacher',
    titleHi: 'ड्राइंग गुरु',
    icon: '🖌️',
    description: 'Completed step-by-step drawing lessons',
    descriptionHi: 'चरण-दर-चरण चित्र बनाना पूरा किया',
    unlocked: false,
  },
  {
    id: 'poetry-star',
    title: 'Poetry Star',
    titleHi: 'कविता प्रेमी',
    icon: '🎵',
    description: 'Enjoyed singing children rhymes',
    descriptionHi: 'सुंदर बाल कविताएँ सुनीं और गाईं',
    unlocked: false,
  },
  {
    id: 'game-champion',
    title: 'Game Champion',
    titleHi: 'खेल विजेता',
    icon: '🎮',
    description: 'Won educational mini games',
    descriptionHi: 'मज़ेदार शैक्षिक खेल जीते',
    unlocked: false,
  },
  {
    id: 'streak-hero',
    title: 'Streak Hero',
    titleHi: 'नियमित अभ्यासी',
    icon: '⚡',
    description: 'Maintained 3-day practice streak',
    descriptionHi: 'लगातार 3 दिन पढ़ाई का अभ्यास किया',
    unlocked: false,
  },
  {
    id: 'super-star',
    title: '50 Stars Super Hero',
    titleHi: 'सुपर स्टार',
    icon: '🏆',
    description: 'Earned 50 shining stars!',
    descriptionHi: '50 चमकीले सितारे हासिल किए!',
    unlocked: false,
  }
];

const DEFAULT_PROGRESS: ProgressData = {
  englishUpperCompleted: [],
  englishLowerCompleted: [],
  englishWordsCompleted: [],
  hindiSwarCompleted: [],
  hindiVyanjanCompleted: [],
  hindiWordsCompleted: [],
  numbersCompleted: [],
  moneyScore: 0,
  clockScore: 0,
  calendarScore: 0,
  dailyTopicsRead: [],
  poemsListened: [],
  drawingsMadeCount: 0,
  drawingLessonsCompleted: [],
  gamesPlayedCount: 0,
  categoryStars: {},
};

const DEFAULT_SETTINGS: AppSettings = {
  voiceEnabled: true,
  voiceVolume: 1.0,
  voiceRate: 0.95,
  soundFxEnabled: true,
  animationsEnabled: true,
  language: 'hi',
  defaultDifficulty: 'easy',
};

const STORAGE_KEYS = {
  PROFILE: 'kids_learn_profile',
  SETTINGS: 'kids_learn_settings',
  PROGRESS: 'kids_learn_progress',
  BADGES: 'kids_learn_badges',
  DRAWINGS: 'kids_learn_drawings',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [screenHistory, setScreenHistory] = useState<ScreenType[]>(['home']);
  const currentScreen = screenHistory[screenHistory.length - 1];

  const [showExitModal, setShowExitModal] = useState<boolean>(false);
  const [recentUnlockedBadge, setRecentUnlockedBadge] = useState<Badge | null>(null);

  // Profile State
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean>(() => {
    return !localStorage.getItem(STORAGE_KEYS.PROFILE);
  });

  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse profile', e);
      }
    }
    const today = new Date().toISOString().split('T')[0];
    return {
      name: '',
      avatar: '🐯',
      joinedDate: today,
      totalStars: 0,
      streak: 1,
      lastActiveDate: today,
      dailyGoal: 5,
      todayActivitiesDone: 0,
    };
  });

  // Settings State
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to parse settings', e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  // Progress State
  const [progress, setProgress] = useState<ProgressData>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (saved) {
      try {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(saved) };
      } catch (e) {
        console.error('Failed to parse progress', e);
      }
    }
    return DEFAULT_PROGRESS;
  });

  // Badges State
  const [badges, setBadges] = useState<Badge[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BADGES);
    if (saved) {
      try {
        const savedBadges: Badge[] = JSON.parse(saved);
        return DEFAULT_BADGES.map(b => {
          const match = savedBadges.find(sb => sb.id === b.id);
          return match ? { ...b, unlocked: match.unlocked, unlockedAt: match.unlockedAt } : b;
        });
      } catch (e) {
        console.error('Failed to parse badges', e);
      }
    }
    return DEFAULT_BADGES;
  });

  // Saved Drawings State
  const [savedDrawings, setSavedDrawings] = useState<SavedDrawing[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DRAWINGS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse drawings', e);
      }
    }
    return [];
  });

  // Sync settings with audio engines
  useEffect(() => {
    soundEffects.enabled = settings.soundFxEnabled;
    soundEffects.volume = settings.voiceVolume;
    speechService.enabled = settings.voiceEnabled;
    speechService.volume = settings.voiceVolume;
    speechService.rate = settings.voiceRate;
  }, [settings]);

  // Persist Profile
  useEffect(() => {
    if (profile.name) {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    }
  }, [profile]);

  // Persist Settings
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  // Persist Progress
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  }, [progress]);

  // Persist Badges
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
  }, [badges]);

  // Persist Drawings
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DRAWINGS, JSON.stringify(savedDrawings));
  }, [savedDrawings]);

  // Daily Streak and Reset daily activity tracker
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (profile.lastActiveDate !== today) {
      const lastDate = new Date(profile.lastActiveDate);
      const currentDate = new Date(today);
      const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let newStreak = profile.streak;
      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1;
      }

      setProfile(prev => ({
        ...prev,
        streak: newStreak,
        lastActiveDate: today,
        todayActivitiesDone: 0,
      }));
    }
  }, [profile.lastActiveDate, profile.streak]);

  // Navigation handlers
  const navigateTo = useCallback((screen: ScreenType) => {
    soundEffects.playPop();
    speechService.stop();
    setScreenHistory(prev => [...prev, screen]);
    window.history.pushState({ screen }, '', '');
  }, []);

  const goBack = useCallback(() => {
    soundEffects.playWhoosh();
    speechService.stop();
    if (screenHistory.length > 1) {
      setScreenHistory(prev => prev.slice(0, prev.length - 1));
    } else {
      setShowExitModal(true);
    }
  }, [screenHistory.length]);

  // Handle Android Hardware / Browser Back Button
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (screenHistory.length > 1) {
        setScreenHistory(prev => prev.slice(0, prev.length - 1));
      } else {
        setShowExitModal(true);
        // Push state again so next back doesn't immediately close tab
        window.history.pushState(null, '', window.location.href);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [screenHistory]);

  const updateProfileName = (name: string) => {
    setProfile(prev => ({ ...prev, name }));
  };

  const updateProfileAvatar = (avatar: string) => {
    setProfile(prev => ({ ...prev, avatar }));
  };

  const completeOnboarding = (name: string, avatar: string) => {
    const today = new Date().toISOString().split('T')[0];
    const newProfile: UserProfile = {
      name: name.trim() || 'दोस्त',
      avatar: avatar || '🐯',
      joinedDate: today,
      totalStars: 5, // Welcome bonus stars!
      streak: 1,
      lastActiveDate: today,
      dailyGoal: 5,
      todayActivitiesDone: 1,
    };
    setProfile(newProfile);
    setIsFirstLaunch(false);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
    triggerCelebration();
    soundEffects.playFanfare();
    speechService.speak(`नमस्ते ${newProfile.name}! चलो खेलें और सीखें!`, 'hi');
  };

  // Check Badge conditions
  const checkBadgeUnlocks = useCallback((updatedProgress: ProgressData, currentTotalStars: number, streak: number) => {
    const badgesToUnlock: string[] = [];

    const totalWritten = updatedProgress.englishUpperCompleted.length + 
      updatedProgress.englishLowerCompleted.length + 
      updatedProgress.hindiSwarCompleted.length + 
      updatedProgress.hindiVyanjanCompleted.length + 
      updatedProgress.numbersCompleted.length;

    if (totalWritten >= 1) badgesToUnlock.push('first-writing');
    if (updatedProgress.englishUpperCompleted.length >= 10 || updatedProgress.englishLowerCompleted.length >= 10) badgesToUnlock.push('abc-master');
    if (updatedProgress.hindiSwarCompleted.length >= 5 || updatedProgress.hindiVyanjanCompleted.length >= 10) badgesToUnlock.push('hindi-scholar');
    if (updatedProgress.numbersCompleted.length >= 10) badgesToUnlock.push('number-explorer');
    if (updatedProgress.clockScore >= 3) badgesToUnlock.push('time-learner');
    if (updatedProgress.moneyScore >= 3) badgesToUnlock.push('money-genius');
    if (updatedProgress.calendarScore >= 3) badgesToUnlock.push('calendar-star');
    if (updatedProgress.drawingsMadeCount >= 2) badgesToUnlock.push('little-artist');
    if (updatedProgress.drawingLessonsCompleted.length >= 2) badgesToUnlock.push('drawing-master');
    if (updatedProgress.poemsListened.length >= 3) badgesToUnlock.push('poetry-star');
    if (updatedProgress.gamesPlayedCount >= 3) badgesToUnlock.push('game-champion');
    if (streak >= 3) badgesToUnlock.push('streak-hero');
    if (currentTotalStars >= 50) badgesToUnlock.push('super-star');

    setBadges(prev => {
      let newlyUnlocked: Badge | null = null;
      const next = prev.map(b => {
        if (!b.unlocked && badgesToUnlock.includes(b.id)) {
          const unlockedBadge = { ...b, unlocked: true, unlockedAt: new Date().toLocaleDateString() };
          newlyUnlocked = unlockedBadge;
          return unlockedBadge;
        }
        return b;
      });

      if (newlyUnlocked) {
        setRecentUnlockedBadge(newlyUnlocked);
        triggerCelebration();
        soundEffects.playFanfare();
        speechService.speak(`बधाई हो! आपको ${(newlyUnlocked as Badge).titleHi} बैज मिला!`, 'hi');
      }

      return next;
    });
  }, []);

  const addStars = useCallback((count: number, reason?: string) => {
    setProfile(prev => {
      const newTotal = prev.totalStars + count;
      const newDone = prev.todayActivitiesDone + 1;
      const nextProfile = {
        ...prev,
        totalStars: newTotal,
        todayActivitiesDone: newDone,
      };

      // Check badges
      checkBadgeUnlocks(progress, newTotal, prev.streak);
      return nextProfile;
    });
  }, [progress, checkBadgeUnlocks]);

  const markItemCompleted = useCallback((category: string, id: string, starsEarned = 1) => {
    setProgress(prev => {
      const updated = { ...prev };
      const catMap: Record<string, keyof ProgressData> = {
        'english-upper': 'englishUpperCompleted',
        'english-lower': 'englishLowerCompleted',
        'english-words': 'englishWordsCompleted',
        'hindi-swar': 'hindiSwarCompleted',
        'hindi-vyanjan': 'hindiVyanjanCompleted',
        'hindi-words': 'hindiWordsCompleted',
        'numbers': 'numbersCompleted',
        'drawing-lesson': 'drawingLessonsCompleted',
        'poems': 'poemsListened',
        'daily': 'dailyTopicsRead',
      };

      const listKey = catMap[category];
      if (listKey && Array.isArray(updated[listKey])) {
        const arr = updated[listKey] as string[];
        if (!arr.includes(id)) {
          (updated[listKey] as string[]) = [...arr, id];
        }
      }

      // Add to category stars
      const currentCatStars = updated.categoryStars[category] || 0;
      updated.categoryStars = {
        ...updated.categoryStars,
        [category]: currentCatStars + starsEarned
      };

      if (category === 'clock') updated.clockScore += 1;
      if (category === 'money') updated.moneyScore += 1;
      if (category === 'calendar') updated.calendarScore += 1;
      if (category === 'games') updated.gamesPlayedCount += 1;

      return updated;
    });

    addStars(starsEarned);
  }, [addStars]);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...partial }));
  };

  const resetAllProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    setBadges(DEFAULT_BADGES);
    setProfile(prev => ({
      ...prev,
      totalStars: 0,
      todayActivitiesDone: 0,
    }));
    localStorage.removeItem(STORAGE_KEYS.PROGRESS);
    localStorage.removeItem(STORAGE_KEYS.BADGES);
    soundEffects.playWhoosh();
  };

  const saveDrawing = (title: string, thumbnail: string) => {
    const newDrawing: SavedDrawing = {
      id: 'draw_' + Date.now(),
      title: title || 'कलाकृति',
      timestamp: Date.now(),
      thumbnail,
    };
    setSavedDrawings(prev => [newDrawing, ...prev]);
    setProgress(prev => ({ ...prev, drawingsMadeCount: prev.drawingsMadeCount + 1 }));
    addStars(2);
    soundEffects.playSuccess();
  };

  const deleteDrawing = (id: string) => {
    setSavedDrawings(prev => prev.filter(d => d.id !== id));
    soundEffects.playWhoosh();
  };

  const clearAllDrawings = () => {
    setSavedDrawings([]);
    localStorage.removeItem(STORAGE_KEYS.DRAWINGS);
    soundEffects.playWhoosh();
  };

  const dismissBadgeModal = () => {
    setRecentUnlockedBadge(null);
  };

  const exitApp = () => {
    setShowExitModal(false);
    // In browser / webview try closing or navigating
    try {
      window.close();
    } catch (e) {
      // Fallback
    }
    // For PWA or web, show a friendly goodbye toast/message
    speechService.speak('अलविदा! फिर मिलेंगे!', 'hi');
  };

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        navigateTo,
        goBack,
        canGoBack: screenHistory.length > 1,
        screenHistory,
        profile,
        updateProfileName,
        updateProfileAvatar,
        isFirstLaunch,
        completeOnboarding,
        addStars,
        badges,
        recentUnlockedBadge,
        dismissBadgeModal,
        settings,
        updateSettings,
        progress,
        markItemCompleted,
        resetAllProgress,
        savedDrawings,
        saveDrawing,
        deleteDrawing,
        clearAllDrawings,
        showExitModal,
        setShowExitModal,
        exitApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
