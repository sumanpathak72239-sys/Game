import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { BalloonPopGame } from './BalloonPopGame';
import { LetterMatchGame } from './LetterMatchGame';
import { NumberCountGame } from './NumberCountGame';
import { WordBuilderGame } from './WordBuilderGame';
import { MemoryMatchGame } from './MemoryMatchGame';
import { ClockLearning } from '../RealWorld/ClockLearning';
import { MoneyLearning } from '../RealWorld/MoneyLearning';
import { CalendarLearning } from '../RealWorld/CalendarLearning';
import { ArrowLeft, Sparkles, Gamepad2, ChevronRight } from 'lucide-react';

export const GamesHome: React.FC = () => {
  const { goBack } = useApp();
  const [activeGame, setActiveGame] = useState<string | null>(null);

  if (activeGame === 'balloon') return <BalloonPopGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'letter_en') return <LetterMatchGame onBack={() => setActiveGame(null)} initialLang="en" />;
  if (activeGame === 'letter_hi') return <LetterMatchGame onBack={() => setActiveGame(null)} initialLang="hi" />;
  if (activeGame === 'count') return <NumberCountGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'word') return <WordBuilderGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'memory') return <MemoryMatchGame onBack={() => setActiveGame(null)} />;
  if (activeGame === 'clock') return <ClockLearning onBack={() => setActiveGame(null)} />;
  if (activeGame === 'money') return <MoneyLearning onBack={() => setActiveGame(null)} />;
  if (activeGame === 'calendar') return <CalendarLearning onBack={() => setActiveGame(null)} />;

  const GAMES_LIST = [
    { id: 'balloon', titleHi: 'गुब्बारा फोड़ो', titleEn: 'Balloon Pop Game', desc: 'सही संख्या वाला गुब्बारा छुओ', icon: '🎈', color: 'from-blue-500 to-indigo-600' },
    { id: 'letter_en', titleHi: 'English Letter Match', titleEn: 'Letter to Picture', desc: 'A-Z अक्षर देखकर चित्र पहचानो', icon: '🔤', color: 'from-orange-400 to-amber-600' },
    { id: 'letter_hi', titleHi: 'हिंदी वर्णमाला मिलान', titleEn: 'Hindi Match', desc: 'अ-ज्ञ अक्षर और चित्र मिलान', icon: '🕉️', color: 'from-rose-500 to-red-600' },
    { id: 'count', titleHi: 'गिनो और बताओ', titleEn: 'Count the Objects', desc: 'प्यारे चित्रों को गिनकर संख्या चुनो', icon: '🔢', color: 'from-emerald-500 to-teal-600' },
    { id: 'word', titleHi: 'शब्द बनाओ (Spelling)', titleEn: 'Word Builder', desc: 'अक्षरों को जोड़कर शब्द बनाओ', icon: '📝', color: 'from-purple-500 to-indigo-600' },
    { id: 'memory', titleHi: 'जोड़ी मिलाओ (Memory)', titleEn: 'Memory Flip Cards', desc: 'एक जैसे कार्ड्स ढूंढकर मिलाओ', icon: '🃏', color: 'from-teal-500 to-cyan-600' },
    { id: 'clock', titleHi: 'घड़ी का खेल', titleEn: 'Clock Game', desc: 'समय पहचानो और सुइयाँ सेट करो', icon: '🕐', color: 'from-cyan-500 to-blue-600' },
    { id: 'money', titleHi: 'दुकानदार खेल (Money)', titleEn: 'Money Cashier', desc: 'खिलौने खरीदो और रुपये वापस पाओ', icon: '💰', color: 'from-amber-500 to-yellow-600' },
    { id: 'calendar', titleHi: 'कैलेंडर क्विज़', titleEn: 'Calendar Quiz', desc: 'आज और कल के दिनों की समझ', icon: '📅', color: 'from-pink-500 to-rose-600' },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F4F9FF] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-indigo-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🎮 मज़ेदार खेल (Mini Games)</span>
            </h1>
            <p className="text-xs font-bold text-indigo-600">
              खेल-खेल में सीखो और सितारे जीतो!
            </p>
          </div>
        </div>
      </div>

      {/* Games Grid */}
      <div className="flex-1 p-4 overflow-y-auto max-w-4xl mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 pb-10">
          {GAMES_LIST.map((game) => (
            <button
              key={game.id}
              onClick={() => {
                soundEffects.playPop();
                setActiveGame(game.id);
              }}
              className={`p-5 rounded-3xl text-white shadow-kid bg-gradient-to-br transition transform hover:-translate-y-1 active:translate-y-0.5 text-left flex flex-col justify-between min-h-[140px] ${game.color}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-4xl">{game.icon}</span>
                <div className="bg-white/20 p-2 rounded-2xl">
                  <ChevronRight className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-2">
                <h3 className="text-lg font-black leading-tight">{game.titleHi}</h3>
                <p className="text-xs font-bold text-white/90">{game.titleEn}</p>
                <p className="text-[11px] text-white/80 mt-1 line-clamp-1">{game.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
