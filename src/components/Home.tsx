import React from 'react';
import { useApp } from '../context/AppContext';
import { soundEffects } from '../common/SoundEffects';
import { speechService } from '../common/SpeechService';
import { 
  Star, 
  Flame, 
  Target, 
  Play, 
  ChevronRight, 
  Volume2,
  Sparkles,
  Trophy,
  Settings as SettingsIcon
} from 'lucide-react';

export const Home: React.FC = () => {
  const { profile, navigateTo } = useApp();

  const handleContinueLearning = () => {
    soundEffects.playPop();
    speechService.speak('चलो लिखना शुरू करते हैं!', 'hi');
    navigateTo('writing');
  };

  const SECTIONS = [
    {
      id: 'writing',
      titleHi: 'लिखना सीखें',
      titleEn: 'Writing Practice',
      desc: 'A-Z, हिंदी वर्णमाला अ-ज्ञ, और 1-100 संख्याएँ',
      icon: '✏️',
      color: 'from-blue-500 via-indigo-500 to-blue-600',
      badge: 'सबसे लोकप्रिय',
    },
    {
      id: 'real-world',
      titleHi: 'दुनिया को जानें',
      titleEn: 'Real World Learning',
      desc: 'पैसे, घड़ी, कैलेंडर, रंग, आकार, और जानवर',
      icon: '🌎',
      color: 'from-emerald-500 via-teal-500 to-emerald-600',
      badge: 'रोचक ज्ञान',
    },
    {
      id: 'poems',
      titleHi: 'बाल कविताएँ व गीत',
      titleEn: 'Poems & Rhymes',
      desc: '20 हिंदी और अंग्रेज़ी बाल कविताएँ',
      icon: '🎵',
      color: 'from-purple-500 via-pink-500 to-rose-500',
      badge: 'गाओ और झूमो',
    },
    {
      id: 'drawing',
      titleHi: 'चित्रकारी और कला',
      titleEn: 'Drawing & Art',
      desc: 'खुली ड्राइंग और 14 चरण-दर-चरण चित्र',
      icon: '🎨',
      color: 'from-amber-500 via-orange-500 to-amber-600',
      badge: 'रंग भरो',
    },
    {
      id: 'games',
      titleHi: 'मज़ेदार खेल',
      titleEn: 'Mini Games',
      desc: 'गुब्बारा फोड़ो, अक्षर मिलान, स्पेलिंग और मेमोरी गेम',
      icon: '🎮',
      color: 'from-cyan-500 via-sky-500 to-blue-600',
      badge: 'खेलो और जीतो',
    },
    {
      id: 'progress',
      titleHi: 'मेरी प्रगति व मेडल',
      titleEn: 'My Progress & Badges',
      desc: 'सितारे, रिपोर्ट कार्ड और 12 चमकीले मेडल',
      icon: '🏆',
      color: 'from-yellow-400 via-amber-500 to-orange-500',
      badge: 'उपलब्धियां',
    },
  ];

  return (
    <div className="flex flex-col h-full bg-[#EFF6FC] select-none">
      {/* Top Child Header */}
      <div className="bg-white/95 backdrop-blur-md border-b-2 border-blue-100 px-4 py-3 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          {/* Child greeting */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigateTo('settings')}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-300 to-yellow-300 flex items-center justify-center text-3xl shadow-sm border-2 border-white transform active:scale-95 transition"
            >
              {profile.avatar}
            </button>
            <div>
              <h1 className="text-lg font-black text-slate-800 flex items-center gap-1.5 leading-tight">
                <span>नमस्ते, {profile.name || 'दोस्त'}! 🌟</span>
              </h1>
              <p className="text-xs font-bold text-slate-400">
                चलो आज कुछ नया सीखें!
              </p>
            </div>
          </div>

          {/* Stats Badges: Stars, Streak & Settings */}
          <div className="flex items-center gap-2">
            {/* Download APK Link */}
            <a
              href="/KidsLearn-Latest.apk"
              download="KidsLearn-Latest.apk"
              className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 border border-emerald-300 px-2.5 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1 shadow-sm transition active:scale-95"
              title="Download Android APK (Latest v1.0.1)"
            >
              <span>📥 APK</span>
            </a>

            {/* Stars */}
            <div className="bg-amber-100 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1 shadow-sm">
              <Star className="w-4 h-4 fill-current text-yellow-500 animate-pulse" />
              <span>{profile.totalStars}</span>
            </div>

            {/* Streak */}
            <div className="bg-orange-100 text-orange-900 border border-orange-200 px-2.5 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1 shadow-sm">
              <Flame className="w-4 h-4 fill-current text-red-500" />
              <span>{profile.streak}d</span>
            </div>

            {/* Settings button */}
            <button
              onClick={() => navigateTo('settings')}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl transition active:scale-95"
              title="Settings"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-4 overflow-y-auto max-w-4xl mx-auto w-full flex flex-col gap-4 pb-12">
        {/* Continue Learning Banner */}
        <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 rounded-3xl p-5 text-white shadow-kid flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
          <div className="flex items-center gap-4 z-10 text-center sm:text-left">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl shadow-inner flex-shrink-0 animate-bounce-slow">
              ✏️
            </div>
            <div>
              <div className="inline-block bg-white/30 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full mb-1 uppercase tracking-wider">
                दैनिक अभ्यास (Daily Practice)
              </div>
              <h2 className="text-xl sm:text-2xl font-black leading-tight">
                अक्षर और संख्या लिखना जारी रखें!
              </h2>
              <p className="text-xs font-semibold text-white/90 mt-0.5">
                आज का लक्ष्य: {profile.todayActivitiesDone} / {profile.dailyGoal} गतिविधियाँ पूरी हुईं 🎯
              </p>
            </div>
          </div>

          <button
            onClick={handleContinueLearning}
            className="px-6 py-3.5 bg-white text-rose-600 hover:bg-rose-50 font-black rounded-2xl shadow-lg flex items-center gap-2 text-sm active:scale-95 transition z-10 flex-shrink-0"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>सीखना जारी रखें (Continue)</span>
          </button>
        </div>

        {/* Section Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 mt-1">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              onClick={() => {
                soundEffects.playPop();
                navigateTo(sec.id as any);
              }}
              className={`p-5 rounded-3xl text-white shadow-kid bg-gradient-to-br transition transform hover:-translate-y-1 active:translate-y-0.5 text-left flex flex-col justify-between min-h-[160px] relative overflow-hidden group ${sec.color}`}
            >
              <div className="flex items-start justify-between">
                <span className="text-5xl my-1 group-hover:scale-110 transition-transform">
                  {sec.icon}
                </span>
                <span className="bg-white/20 backdrop-blur-sm text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {sec.badge}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="text-xl font-black leading-tight flex items-center justify-between">
                  <span>{sec.titleHi}</span>
                  <ChevronRight className="w-5 h-5 opacity-70 group-hover:translate-x-1 transition-transform" />
                </h3>
                <p className="text-xs font-bold text-white/90">{sec.titleEn}</p>
                <p className="text-[11px] text-white/80 mt-1 line-clamp-1">{sec.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
