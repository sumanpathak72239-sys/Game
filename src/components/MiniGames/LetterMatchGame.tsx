import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, RefreshCw, Star, Volume2 } from 'lucide-react';

interface LetterPair {
  char: string;
  wordEn: string;
  wordHi: string;
  emoji: string;
  lang: 'en' | 'hi';
}

const PAIRS_DATA: LetterPair[] = [
  { char: 'A', wordEn: 'Apple', wordHi: 'सेब', emoji: '🍎', lang: 'en' },
  { char: 'B', wordEn: 'Ball', wordHi: 'गेंद', emoji: '⚽', lang: 'en' },
  { char: 'C', wordEn: 'Cat', wordHi: 'बिल्ली', emoji: '🐱', lang: 'en' },
  { char: 'D', wordEn: 'Dog', wordHi: 'कुत्ता', emoji: '🐶', lang: 'en' },
  { char: 'E', wordEn: 'Elephant', wordHi: 'हाथी', emoji: '🐘', lang: 'en' },
  { char: 'F', wordEn: 'Fish', wordHi: 'मछली', emoji: '🐟', lang: 'en' },
  { char: 'G', wordEn: 'Grapes', wordHi: 'अंगूर', emoji: '🍇', lang: 'en' },
  { char: 'अ', wordEn: 'Pomegranate', wordHi: 'अनार', emoji: '🍎', lang: 'hi' },
  { char: 'आ', wordEn: 'Mango', wordHi: 'आम', emoji: '🥭', lang: 'hi' },
  { char: 'इ', wordEn: 'Tamarind', wordHi: 'इमली', emoji: '🫘', lang: 'hi' },
  { char: 'क', wordEn: 'Pigeon', wordHi: 'कबूतर', emoji: '🕊️', lang: 'hi' },
  { char: 'ख', wordEn: 'Rabbit', wordHi: 'खरगोश', emoji: '🐇', lang: 'hi' },
  { char: 'ग', wordEn: 'Flower Pot', wordHi: 'गमला', emoji: '🪴', lang: 'hi' },
  { char: 'घ', wordEn: 'Home', wordHi: 'घर', emoji: '🏠', lang: 'hi' },
  { char: 'म', wordEn: 'Fish', wordHi: 'मछली', emoji: '🐟', lang: 'hi' },
  { char: 'प', wordEn: 'Kite', wordHi: 'पतंग', emoji: '🪁', lang: 'hi' },
];

export const LetterMatchGame: React.FC<{ onBack: () => void; initialLang?: 'en' | 'hi' }> = ({ onBack, initialLang = 'en' }) => {
  const { markItemCompleted, addStars } = useApp();

  const [lang, setLang] = useState<'en' | 'hi'>(initialLang);
  const [targetPair, setTargetPair] = useState<LetterPair>(PAIRS_DATA[0]);
  const [options, setOptions] = useState<LetterPair[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const setupRound = () => {
    const pool = PAIRS_DATA.filter(p => p.lang === lang);
    const target = pool[Math.floor(Math.random() * pool.length)];
    const others = pool.filter(p => p.char !== target.char).sort(() => Math.random() - 0.5).slice(0, 3);
    const opts = [target, ...others].sort(() => Math.random() - 0.5);

    setTargetPair(target);
    setOptions(opts);
    setSelectedOption(null);
    setFeedback(null);

    const question = `अक्षर "${target.char}" से क्या होता है? सही चित्र चुनो!`;
    speechService.speak(question, 'hi');
  };

  useEffect(() => {
    setupRound();
  }, [lang]);

  const handlePickOption = (opt: LetterPair) => {
    setSelectedOption(opt.char);
    soundEffects.playPop();

    if (opt.char === targetPair.char) {
      setFeedback(`बिल्कुल सही! ${targetPair.char} से ${targetPair.wordHi} (${targetPair.wordEn})! ⭐`);
      triggerCelebration();
      markItemCompleted('games', 'letter_match_' + Date.now(), 2);
      speechService.speak(`शाबाश! ${targetPair.char} से ${targetPair.wordHi}! बहुत बढ़िया! ⭐`, 'hi');
    } else {
      setFeedback(`गलत जवाब। यह ${opt.wordHi} है। हमें "${targetPair.char}" का चित्र चाहिए!`);
      soundEffects.playTryAgain();
      speechService.speak('एक बार फिर कोशिश करो!', 'hi');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF8F0] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-orange-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-orange-100 hover:bg-orange-200 text-orange-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🎯 अक्षर और चित्र मिलान (Match)</span>
            </h1>
            <p className="text-xs font-bold text-orange-600">
              अक्षर देखो और सही चित्र चुनो!
            </p>
          </div>
        </div>
      </div>

      {/* Language Switch */}
      <div className="px-4 py-2 bg-orange-50/70 border-b border-orange-100 flex gap-2">
        <button
          onClick={() => { setLang('en'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs transition ${
            lang === 'en' ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-slate-700'
          }`}
        >
          English Letters (A-Z)
        </button>
        <button
          onClick={() => { setLang('hi'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs transition ${
            lang === 'hi' ? 'bg-orange-500 text-white shadow-md' : 'bg-white text-slate-700'
          }`}
        >
          हिंदी वर्णमाला (अ-ज्ञ)
        </button>
      </div>

      {/* Center Target Character Display */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between items-center">
        <div className="w-full bg-white rounded-3xl p-5 shadow-kid border-2 border-orange-200 text-center flex flex-col items-center gap-2">
          <span className="text-xs font-bold text-orange-600">इस अक्षर का चित्र चुनो:</span>
          <div className="w-24 h-24 rounded-3xl bg-orange-500 text-white flex items-center justify-center text-5xl font-black shadow-lg font-hindi my-1">
            {targetPair.char}
          </div>
          <button
            onClick={() => speechService.speak(`अक्षर ${targetPair.char} से क्या होता है?`, 'hi')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-400 text-slate-900 rounded-xl font-bold text-xs active:scale-95 shadow-sm"
          >
            <Volume2 className="w-4 h-4" />
            <span>अक्षर सुनो</span>
          </button>
        </div>

        {/* 4 Picture Choices Grid */}
        <div className="w-full grid grid-cols-2 gap-3.5 my-3">
          {options.map((opt) => (
            <button
              key={opt.char}
              onClick={() => handlePickOption(opt)}
              className={`p-4 rounded-3xl border-2 shadow-kid flex flex-col items-center gap-1.5 transition active:scale-95 transform hover:-translate-y-1 ${
                selectedOption === opt.char
                  ? opt.char === targetPair.char
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : 'bg-rose-500 text-white border-rose-600'
                  : 'bg-white text-slate-800 border-orange-100 hover:bg-orange-50/50'
              }`}
            >
              <span className="text-5xl">{opt.emoji}</span>
              <span className="font-black text-base mt-1">{opt.wordHi}</span>
              <span className="text-xs font-bold opacity-75">{opt.wordEn}</span>
            </button>
          ))}
        </div>

        {/* Feedback & Next */}
        <div className="w-full flex flex-col gap-2">
          {feedback && (
            <div className={`p-3 rounded-2xl text-xs font-black text-center animate-pop ${
              feedback.includes('सही') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {feedback}
            </div>
          )}

          <button
            onClick={setupRound}
            className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RefreshCw className="w-5 h-5" />
            <span>अगला सवाल (Next)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
