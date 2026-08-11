import React, { useState } from 'react';
import { ALL_POEMS } from './poemsData';
import { PoemPlayer } from './PoemPlayer';
import { Poem } from '../../types';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { ArrowLeft, Music, Play, Star, Sparkles } from 'lucide-react';

export const PoemsHome: React.FC = () => {
  const { goBack, progress } = useApp();
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(null);
  const [filterLang, setFilterLang] = useState<'all' | 'hi' | 'en'>('all');

  const filteredPoems = ALL_POEMS.filter(p => {
    if (filterLang === 'all') return true;
    return p.lang === filterLang;
  });

  const currentIndex = selectedPoem ? filteredPoems.findIndex(p => p.id === selectedPoem.id) : 0;

  const handleNext = () => {
    if (currentIndex < filteredPoems.length - 1) {
      setSelectedPoem(filteredPoems[currentIndex + 1]);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedPoem(filteredPoems[currentIndex - 1]);
    }
  };

  if (selectedPoem) {
    return (
      <PoemPlayer
        poem={selectedPoem}
        onBack={() => setSelectedPoem(null)}
        onNext={handleNext}
        onPrev={handlePrev}
        hasPrev={currentIndex > 0}
        hasNext={currentIndex < filteredPoems.length - 1}
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#FCF8FF] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-purple-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🎵 बाल कविताएँ व गीत (Poems)</span>
            </h1>
            <p className="text-xs font-bold text-purple-600">
              गीत सुनो, शब्दों को पहचानो और साथ में गाओ!
            </p>
          </div>
        </div>
      </div>

      {/* Language Filter Pills */}
      <div className="px-4 py-2.5 bg-purple-50/70 border-b border-purple-100 flex gap-2">
        <button
          onClick={() => { setFilterLang('all'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            filterLang === 'all' ? 'bg-purple-600 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-purple-100/50'
          }`}
        >
          <span>सभी (All {ALL_POEMS.length})</span>
        </button>
        <button
          onClick={() => { setFilterLang('hi'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            filterLang === 'hi' ? 'bg-purple-600 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-purple-100/50'
          }`}
        >
          <span>🇮🇳 हिंदी कविताएँ (10)</span>
        </button>
        <button
          onClick={() => { setFilterLang('en'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            filterLang === 'en' ? 'bg-purple-600 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-purple-100/50'
          }`}
        >
          <span>🇬🇧 English Rhymes (10)</span>
        </button>
      </div>

      {/* Poems Cards Grid */}
      <div className="flex-1 p-4 overflow-y-auto max-w-4xl mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pb-10">
          {filteredPoems.map(poem => {
            const isCompleted = progress.poemsListened.includes(poem.id);

            return (
              <button
                key={poem.id}
                onClick={() => {
                  soundEffects.playPop();
                  setSelectedPoem(poem);
                }}
                className={`p-4 rounded-3xl border-2 text-left shadow-kid flex flex-col justify-between min-h-[140px] transition transform hover:-translate-y-1 active:translate-y-0.5 relative overflow-hidden bg-white ${
                  isCompleted ? 'border-emerald-300 bg-emerald-50/30' : 'border-purple-100 hover:border-purple-300'
                }`}
              >
                {/* Completed Star badge */}
                {isCompleted && (
                  <div className="absolute top-3 right-3 bg-yellow-400 text-white rounded-full p-1 shadow-md animate-pop">
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center text-3xl shadow-sm flex-shrink-0">
                    {poem.icon}
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-base leading-snug">
                      {poem.titleHi}
                    </h3>
                    <p className="text-xs font-bold text-slate-500">
                      {poem.title}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-bold text-slate-400">
                    {poem.lines.length} पंक्तियाँ (Lines)
                  </span>
                  <div className="flex items-center gap-1 text-xs font-black text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full">
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>सुनो</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
