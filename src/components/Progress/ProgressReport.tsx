import React from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { ArrowLeft, Star, Flame, Trophy, Award, CheckCircle2, ChevronRight } from 'lucide-react';

export const ProgressReport: React.FC = () => {
  const { goBack, profile, progress, badges } = useApp();

  // Progress Calculations
  const englishUpperCount = progress.englishUpperCompleted.length;
  const englishLowerCount = progress.englishLowerCompleted.length;
  const englishWordsCount = progress.englishWordsCompleted.length;
  const englishTotal = Math.round(((englishUpperCount + englishLowerCount + englishWordsCount) / 67) * 100);

  const hindiSwarCount = progress.hindiSwarCompleted.length;
  const hindiVyanjanCount = progress.hindiVyanjanCompleted.length;
  const hindiWordsCount = progress.hindiWordsCompleted.length;
  const hindiTotal = Math.round(((hindiSwarCount + hindiVyanjanCount + hindiWordsCount) / 64) * 100);

  const numbersCount = progress.numbersCompleted.length;
  const numbersTotal = Math.round((numbersCount / 28) * 100);

  const poemsTotal = Math.round((progress.poemsListened.length / 20) * 100);
  const drawingTotal = Math.round((progress.drawingLessonsCompleted.length / 14) * 100);

  const unlockedBadgesCount = badges.filter(b => b.unlocked).length;

  const CATEGORIES = [
    { titleHi: 'अंग्रेज़ी लिखना (ABC)', score: Math.min(100, englishTotal), count: `${englishUpperCount + englishLowerCount + englishWordsCount} अक्षर/शब्द`, color: 'bg-blue-500' },
    { titleHi: 'हिंदी लिखना (अ-ज्ञ)', score: Math.min(100, hindiTotal), count: `${hindiSwarCount + hindiVyanjanCount + hindiWordsCount} अक्षर/शब्द`, color: 'bg-rose-500' },
    { titleHi: 'संख्याएँ (Numbers 0-100)', score: Math.min(100, numbersTotal), count: `${numbersCount} संख्याएँ`, color: 'bg-emerald-500' },
    { titleHi: 'घड़ी और समय (Clock)', score: Math.min(100, progress.clockScore * 25), count: `${progress.clockScore} अभ्यास`, color: 'bg-teal-500' },
    { titleHi: 'पैसे और सिक्के (Money)', score: Math.min(100, progress.moneyScore * 25), count: `${progress.moneyScore} अभ्यास`, color: 'bg-amber-500' },
    { titleHi: 'कैलेंडर (Calendar)', score: Math.min(100, progress.calendarScore * 25), count: `${progress.calendarScore} अभ्यास`, color: 'bg-pink-500' },
    { titleHi: 'बाल कविताएँ (Poems)', score: Math.min(100, poemsTotal), count: `${progress.poemsListened.length} कविताएँ`, color: 'bg-purple-500' },
    { titleHi: 'चित्रकारी (Drawing)', score: Math.min(100, drawingTotal), count: `${progress.drawingLessonsCompleted.length} पाठ पूरे`, color: 'bg-orange-500' },
  ];

  const overallAvg = Math.round(
    CATEGORIES.reduce((acc, curr) => acc + curr.score, 0) / CATEGORIES.length
  );

  return (
    <div className="flex flex-col h-full bg-[#F4F8FC] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-yellow-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🏆 मेरी प्रगति (My Progress)</span>
            </h1>
            <p className="text-xs font-bold text-yellow-700">
              {profile.name} का रिपोर्ट कार्ड और मेडल!
            </p>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 p-4 overflow-y-auto max-w-3xl mx-auto w-full flex flex-col gap-4 pb-10">
        {/* Top Summary Banner */}
        <div className="bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 rounded-3xl p-5 text-slate-900 shadow-kid flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{profile.avatar}</span>
            <div>
              <h2 className="text-2xl font-black">{profile.name}</h2>
              <p className="text-xs font-bold opacity-80">सुपर स्टार स्टूडेंट 🌟</p>
              <div className="flex items-center gap-3 mt-2">
                <span className="bg-white/40 px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{profile.totalStars} सितारे</span>
                </span>
                <span className="bg-white/40 px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-current text-red-600" />
                  <span>{profile.streak} दिन Streak</span>
                </span>
              </div>
            </div>
          </div>

          <div className="text-center bg-white/40 p-3 rounded-2xl">
            <span className="text-3xl font-black">{overallAvg}%</span>
            <p className="text-[10px] font-black uppercase">कुल प्रगति</p>
          </div>
        </div>

        {/* Category Breakdown Progress Bars */}
        <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-blue-100 flex flex-col gap-3.5">
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider">
            विषयवार प्रगति (Subject Breakdown)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CATEGORIES.map(cat => (
              <div key={cat.titleHi} className="flex flex-col gap-1.5 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-800">
                  <span>{cat.titleHi}</span>
                  <span className="text-slate-500">{cat.score}%</span>
                </div>
                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                    style={{ width: `${Math.max(5, cat.score)}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400 text-right">{cat.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Section */}
        <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-yellow-100 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span>मेरे मेडल और बैज ({unlockedBadgesCount} / {badges.length})</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {badges.map(b => (
              <div
                key={b.id}
                className={`p-3.5 rounded-3xl border-2 text-center flex flex-col items-center gap-1 transition ${
                  b.unlocked
                    ? 'bg-yellow-50/50 border-yellow-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-45'
                }`}
              >
                <span className="text-4xl my-1">{b.icon}</span>
                <h4 className="font-black text-xs text-slate-800">{b.titleHi}</h4>
                <p className="text-[10px] font-semibold text-slate-500 line-clamp-2">{b.descriptionHi}</p>
                {b.unlocked ? (
                  <span className="mt-1 text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    ✓ अनलॉक हुआ
                  </span>
                ) : (
                  <span className="mt-1 text-[9px] bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full">
                    🔒 लॉक है
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
