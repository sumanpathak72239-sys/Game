import React, { useState } from 'react';
import { DRAWING_LESSONS } from './drawingLessonsData';
import { FreeDrawCanvas } from './FreeDrawCanvas';
import { LearnToDraw } from './LearnToDraw';
import { SavedGallery } from './SavedGallery';
import { DrawingLesson } from '../../types';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { ArrowLeft, Sparkles, Pencil, Images, Star, ChevronRight } from 'lucide-react';

export const DrawingHome: React.FC = () => {
  const { goBack, progress, savedDrawings } = useApp();
  const [activeView, setActiveView] = useState<'menu' | 'free' | 'lesson' | 'gallery'>('menu');
  const [selectedLesson, setSelectedLesson] = useState<DrawingLesson | null>(null);

  if (activeView === 'free') {
    return <FreeDrawCanvas onBack={() => setActiveView('menu')} />;
  }

  if (activeView === 'lesson' && selectedLesson) {
    return (
      <LearnToDraw
        lesson={selectedLesson}
        onBack={() => {
          setSelectedLesson(null);
          setActiveView('menu');
        }}
      />
    );
  }

  if (activeView === 'gallery') {
    return <SavedGallery onBack={() => setActiveView('menu')} />;
  }

  return (
    <div className="flex flex-col h-full bg-[#FFFDF7] select-none">
      {/* Top Header */}
      <div className="bg-white border-b-2 border-amber-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🎨 चित्रकारी और ड्राइंग (Drawing)</span>
            </h1>
            <p className="text-xs font-bold text-amber-700">
              रंग भरो, नए चित्र बनाना सीखो और आर्ट गैलरी सजाओ!
            </p>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 p-4 overflow-y-auto max-w-4xl mx-auto w-full flex flex-col gap-5 pb-10">
        {/* Top 2 Primary Mode Cards: Free Draw & Saved Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            onClick={() => {
              soundEffects.playPop();
              setActiveView('free');
            }}
            className="p-5 rounded-3xl bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-kid flex items-center justify-between transition transform hover:-translate-y-1 active:scale-98 text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
                🎨
              </div>
              <div>
                <h3 className="text-xl font-black">खुली चित्रकारी</h3>
                <p className="text-xs font-bold text-white/90">Free Drawing Canvas</p>
                <p className="text-[11px] text-white/80 mt-1">रंग, ब्रश और चमकते स्टीकर</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6" />
          </button>

          <button
            onClick={() => {
              soundEffects.playPop();
              setActiveView('gallery');
            }}
            className="p-5 rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-kid flex items-center justify-between transition transform hover:-translate-y-1 active:scale-98 text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
                🖼️
              </div>
              <div>
                <h3 className="text-xl font-black">मेरी आर्ट गैलरी</h3>
                <p className="text-xs font-bold text-white/90">My Saved Drawings ({savedDrawings.length})</p>
                <p className="text-[11px] text-white/80 mt-1">सेव किए गए चित्र देखें व डाउनलोड करें</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Step-by-Step Lessons Grid */}
        <div>
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-sm font-black text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>चित्र बनाना सीखें (Step-by-Step Drawing Lessons - 14)</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
            {DRAWING_LESSONS.map(lesson => {
              const isCompleted = progress.drawingLessonsCompleted.includes(lesson.id);

              return (
                <button
                  key={lesson.id}
                  onClick={() => {
                    soundEffects.playPop();
                    setSelectedLesson(lesson);
                    setActiveView('lesson');
                  }}
                  className={`p-4 bg-white rounded-3xl border-2 text-center shadow-kid flex flex-col items-center gap-2 transition transform hover:-translate-y-1 active:scale-95 relative ${
                    isCompleted ? 'border-emerald-300 bg-emerald-50/30' : 'border-amber-100 hover:border-amber-300'
                  }`}
                >
                  {isCompleted && (
                    <div className="absolute top-2.5 right-2.5 bg-yellow-400 text-white rounded-full p-1 shadow-sm">
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </div>
                  )}

                  <span className="text-5xl my-1">{lesson.icon}</span>
                  <div>
                    <h3 className="font-black text-slate-800 text-base">{lesson.titleHi}</h3>
                    <p className="text-xs font-bold text-slate-500">{lesson.steps.length} आसान चरण (Steps)</p>
                  </div>

                  <span className="mt-1 text-[11px] font-black text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                    सीखना शुरू करो ✏️
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
