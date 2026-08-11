import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { MoneyLearning } from './MoneyLearning';
import { ClockLearning } from './ClockLearning';
import { CalendarLearning } from './CalendarLearning';
import { DailyLearningCategory } from './DailyLearningCategory';
import { ArrowLeft, Sparkles, ChevronRight } from 'lucide-react';

export const RealWorldHome: React.FC = () => {
  const { goBack } = useApp();
  const [activeSubView, setActiveSubView] = useState<string | null>(null);

  if (activeSubView === 'money') {
    return <MoneyLearning onBack={() => setActiveSubView(null)} />;
  }
  if (activeSubView === 'clock') {
    return <ClockLearning onBack={() => setActiveSubView(null)} />;
  }
  if (activeSubView === 'calendar') {
    return <CalendarLearning onBack={() => setActiveSubView(null)} />;
  }
  if (activeSubView && activeSubView.startsWith('topic_')) {
    const topicKey = activeSubView.replace('topic_', '');
    return <DailyLearningCategory topicKey={topicKey} onBack={() => setActiveSubView(null)} />;
  }

  const PRIMARY_SECTIONS = [
    {
      id: 'money',
      titleHi: 'पैसे और सिक्के',
      titleEn: 'Money & Shopping',
      descHi: 'सिक्के, नोट, जोड़ना-घटाना और दुकान का खेल',
      icon: '💰',
      color: 'from-amber-400 to-orange-500',
    },
    {
      id: 'clock',
      titleHi: 'घड़ी और समय',
      titleEn: 'Clock & Time',
      descHi: 'एनालॉग व डिजिटल घड़ी, घंटे और मिनट',
      icon: '🕐',
      color: 'from-teal-400 to-emerald-500',
    },
    {
      id: 'calendar',
      titleHi: 'कैलेंडर और दिन',
      titleEn: 'Calendar & Months',
      descHi: '7 दिन, 12 महीने, आज, कल और बीता कल',
      icon: '📅',
      color: 'from-rose-400 to-pink-500',
    },
  ];

  const DAILY_TOPIC_CARDS = [
    { key: 'colors', nameHi: 'रंगों की दुनिया', nameEn: 'Colors', icon: '🎨', color: 'bg-red-50 text-red-700 border-red-200' },
    { key: 'shapes', nameHi: 'आकार', nameEn: 'Shapes', icon: '📐', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { key: 'animals', nameHi: 'प्यारे जानवर', nameEn: 'Animals', icon: '🦁', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { key: 'fruits', nameHi: 'स्वादिष्ट फल', nameEn: 'Fruits', icon: '🍎', color: 'bg-rose-50 text-rose-700 border-rose-200' },
    { key: 'vegetables', nameHi: 'सब्ज़ियाँ', nameEn: 'Vegetables', icon: '🥦', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { key: 'bodyparts', nameHi: 'शरीर के अंग', nameEn: 'Body Parts', icon: '👀', color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { key: 'traffic', nameHi: 'ट्रैफ़िक नियम', nameEn: 'Traffic Lights', icon: '🚦', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
    { key: 'habits', nameHi: 'अच्छी आदतें', nameEn: 'Good Habits', icon: '🌟', color: 'bg-sky-50 text-sky-700 border-sky-200' },
    { key: 'manners', nameHi: 'शिष्टाचार', nameEn: 'Manners', icon: '🤝', color: 'bg-pink-50 text-pink-700 border-pink-200' },
    { key: 'weather', nameHi: 'मौसम', nameEn: 'Weather', icon: '⛅', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { key: 'household', nameHi: 'घर की चीजें', nameEn: 'Home Items', icon: '🏠', color: 'bg-teal-50 text-teal-700 border-teal-200' },
    { key: 'school', nameHi: 'स्कूल की चीजें', nameEn: 'School Items', icon: '🎒', color: 'bg-orange-50 text-orange-700 border-orange-200' },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F4F8FC] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-blue-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🌎 दुनिया को जानें (Real World)</span>
            </h1>
            <p className="text-xs font-bold text-blue-600">
              दैनिक जीवन के उपयोगी ज्ञान और खेल!
            </p>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 p-4 overflow-y-auto max-w-4xl mx-auto w-full flex flex-col gap-5 pb-10">
        {/* Core Big Hero Cards (Money, Clock, Calendar) */}
        <div>
          <h2 className="text-sm font-black text-slate-500 uppercase tracking-wider mb-2.5 px-1">
            विशेष मुख्य अध्याय (Core Real World Concepts)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {PRIMARY_SECTIONS.map(sec => (
              <button
                key={sec.id}
                onClick={() => {
                  soundEffects.playPop();
                  setActiveSubView(sec.id);
                }}
                className={`p-5 rounded-3xl text-white shadow-kid bg-gradient-to-br transition transform hover:-translate-y-1 active:translate-y-0.5 text-left flex flex-col justify-between min-h-[140px] ${sec.color}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{sec.icon}</span>
                  <div className="bg-white/20 p-2 rounded-2xl">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black">{sec.titleHi}</h3>
                  <p className="text-xs font-semibold text-white/90">{sec.titleEn}</p>
                  <p className="text-[11px] text-white/80 mt-1 line-clamp-1">{sec.descHi}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 12 Daily Life Topics Grid */}
        <div>
          <h2 className="text-sm font-black text-slate-500 uppercase tracking-wider mb-2.5 px-1">
            दैनिक जीवन के विषय (12 Daily Life Topics)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {DAILY_TOPIC_CARDS.map(t => (
              <button
                key={t.key}
                onClick={() => {
                  soundEffects.playPop();
                  setActiveSubView(`topic_${t.key}`);
                }}
                className={`p-4 rounded-3xl border-2 shadow-kid transition transform hover:-translate-y-1 active:scale-95 flex flex-col items-center text-center gap-1.5 ${t.color}`}
              >
                <span className="text-4xl my-1">{t.icon}</span>
                <h3 className="font-black text-sm text-slate-800">{t.nameHi}</h3>
                <p className="text-[11px] font-bold opacity-75">{t.nameEn}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
