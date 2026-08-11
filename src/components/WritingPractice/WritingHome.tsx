import React, { useState } from 'react';
import { ALL_WRITING_ITEMS } from './letterPaths';
import { WritingCanvas } from './WritingCanvas';
import { WritingItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { ArrowLeft, Sparkles, CheckCircle, Star } from 'lucide-react';

type WritingSubTab = 
  | 'english-upper' 
  | 'english-lower' 
  | 'english-words' 
  | 'hindi-swar' 
  | 'hindi-vyanjan' 
  | 'hindi-words' 
  | 'numbers';

export const WritingHome: React.FC = () => {
  const { goBack, progress } = useApp();
  const [activeTab, setActiveTab] = useState<WritingSubTab>('english-upper');
  const [selectedItem, setSelectedItem] = useState<WritingItem | null>(null);

  const filteredItems = ALL_WRITING_ITEMS.filter(item => item.category === activeTab);
  const currentIndex = selectedItem ? filteredItems.findIndex(i => i.id === selectedItem.id) : 0;

  const handleSelect = (item: WritingItem) => {
    soundEffects.playPop();
    setSelectedItem(item);
  };

  const handleNext = () => {
    if (currentIndex < filteredItems.length - 1) {
      setSelectedItem(filteredItems[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedItem(filteredItems[currentIndex - 1]);
    }
  };

  // Check if item is completed
  const isCompleted = (item: WritingItem) => {
    if (item.category === 'english-upper') return progress.englishUpperCompleted.includes(item.id);
    if (item.category === 'english-lower') return progress.englishLowerCompleted.includes(item.id);
    if (item.category === 'english-words') return progress.englishWordsCompleted.includes(item.id);
    if (item.category === 'hindi-swar') return progress.hindiSwarCompleted.includes(item.id);
    if (item.category === 'hindi-vyanjan') return progress.hindiVyanjanCompleted.includes(item.id);
    if (item.category === 'hindi-words') return progress.hindiWordsCompleted.includes(item.id);
    if (item.category === 'numbers') return progress.numbersCompleted.includes(item.id);
    return false;
  };

  // If in canvas view, render canvas
  if (selectedItem) {
    return (
      <WritingCanvas
        item={selectedItem}
        onNext={handleNext}
        onPrev={handlePrev}
        onBackToMenu={() => setSelectedItem(null)}
        itemsList={filteredItems}
        currentIndex={currentIndex}
      />
    );
  }

  const TABS = [
    { id: 'english-upper', labelHi: 'A-Z बड़ा', labelEn: 'English Capital', icon: '🔤', color: 'from-blue-400 to-indigo-500' },
    { id: 'english-lower', labelHi: 'a-z छोटा', labelEn: 'English Small', icon: '🔡', color: 'from-sky-400 to-cyan-500' },
    { id: 'english-words', labelHi: 'Words शब्द', labelEn: 'English Words', icon: '📝', color: 'from-purple-400 to-pink-500' },
    { id: 'hindi-swar', labelHi: 'अ आ इ ई', labelEn: 'Hindi Swar', icon: '🍎', color: 'from-amber-400 to-orange-500' },
    { id: 'hindi-vyanjan', labelHi: 'क ख ग घ', labelEn: 'Hindi Vyanjan', icon: '🕊️', color: 'from-rose-400 to-red-500' },
    { id: 'hindi-words', labelHi: 'हिंदी शब्द', labelEn: 'Hindi Words', icon: '📖', color: 'from-teal-400 to-emerald-500' },
    { id: 'numbers', labelHi: '1 2 3 संख्या', labelEn: 'Numbers 0-100', icon: '🔢', color: 'from-lime-400 to-green-500' },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F4F9FF] select-none">
      {/* Top Header */}
      <div className="bg-white/90 backdrop-blur-md border-b-2 border-blue-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-slate-800 flex items-center gap-1.5">
              <span>✏️ लिखना सीखें</span>
            </h1>
            <p className="text-xs font-semibold text-slate-500">
              अक्षर चुनो और लिखना शुरू करो!
            </p>
          </div>
        </div>
      </div>

      {/* Category Horizontal Selector Pills */}
      <div className="px-4 py-3 flex gap-2 overflow-x-auto scrollbar-none border-b border-blue-100 bg-white/50">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as WritingSubTab);
              soundEffects.playPop();
            }}
            className={`flex-shrink-0 px-4 py-2.5 rounded-2xl font-bold text-xs flex items-center gap-2 transition shadow-sm ${
              activeTab === tab.id
                ? 'bg-gradient-to-r text-white shadow-md scale-105 ' + tab.color
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            <div className="text-left">
              <div className="leading-tight">{tab.labelHi}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Grid of Letters / Words / Numbers Cards */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3.5 max-w-4xl mx-auto pb-10">
          {filteredItems.map(item => {
            const completed = isCompleted(item);
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className={`relative flex flex-col items-center justify-between p-3.5 bg-white rounded-3xl border-2 transition-all transform hover:-translate-y-1 active:translate-y-0.5 shadow-kid ${
                  completed
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-blue-100 hover:border-blue-300'
                }`}
              >
                {/* Completed Star Badge */}
                {completed && (
                  <div className="absolute -top-2 -right-2 bg-yellow-400 text-white rounded-full p-1 shadow-md border-2 border-white animate-pop">
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </div>
                )}

                {/* Picture Emoji */}
                <span className="text-2xl mb-1">{item.imageEmoji || '⭐'}</span>

                {/* Big Character Glyph */}
                <span className="text-3xl font-black text-slate-800 font-hindi my-1">
                  {item.char}
                </span>

                {/* Subtitle / Meaning */}
                <span className="text-[11px] font-bold text-slate-500 text-center truncate max-w-full">
                  {item.meaningHi?.split(' ')[0] || item.meaningEn || item.pronunciationHi}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
