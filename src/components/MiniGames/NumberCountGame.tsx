import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, RefreshCw, Star, Volume2 } from 'lucide-react';

const OBJECTS = ['🍎', '⭐', '🎈', '🚗', '🐱', '🦋', '⚽', '🍦', '🌸', '🦆'];

export const NumberCountGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { markItemCompleted, addStars } = useApp();

  const [count, setCount] = useState<number>(4);
  const [emoji, setEmoji] = useState<string>('🍎');
  const [options, setOptions] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const setupRound = () => {
    const targetCount = Math.floor(Math.random() * 8) + 1; // 1 to 8
    const randomEmoji = OBJECTS[Math.floor(Math.random() * OBJECTS.length)];

    const wrong1 = (targetCount % 8) + 1;
    const wrong2 = Math.max(1, (targetCount + 2) % 9);
    const wrong3 = Math.max(1, targetCount - 1 || 3);

    const opts = Array.from(new Set([targetCount, wrong1, wrong2, wrong3])).slice(0, 4);

    setCount(targetCount);
    setEmoji(randomEmoji);
    setOptions(opts.sort(() => Math.random() - 0.5));
    setSelectedOption(null);
    setFeedback(null);

    speechService.speak(`स्क्रीन पर कितने ${randomEmoji} हैं? गिनकर सही संख्या चुनो!`, 'hi');
  };

  useEffect(() => {
    setupRound();
  }, []);

  const handlePickOption = (opt: number) => {
    setSelectedOption(opt);
    soundEffects.playPop();

    if (opt === count) {
      setFeedback(`बिल्कुल सही! कुल ${count} हैं! ⭐`);
      triggerCelebration();
      markItemCompleted('games', 'count_game_' + Date.now(), 2);
      speechService.speak(`शाबाश! बिल्कुल सही गिना! कुल ${count} हैं! ⭐`, 'hi');
    } else {
      setFeedback(`गलत उत्तर। एक बार फिर उंगली रखकर गिनो!`);
      soundEffects.playTryAgain();
      speechService.speak('गलत उत्तर। एक बार फिर गिनो!', 'hi');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F0FDF4] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-green-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-green-100 hover:bg-green-200 text-green-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🔢 गिनो और बताओ (Count Objects)</span>
            </h1>
            <p className="text-xs font-bold text-green-600">
              चित्रों को गिनो और सही संख्या चुनो!
            </p>
          </div>
        </div>

        <button
          onClick={() => speechService.speak(`स्क्रीन पर कितने हैं? गिनो!`, 'hi')}
          className="p-2.5 bg-yellow-400 text-slate-900 rounded-2xl active:scale-95 shadow-sm"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between items-center">
        {/* Countable Objects Box */}
        <div className="w-full bg-white rounded-3xl p-6 shadow-kid border-2 border-green-200 text-center flex flex-col items-center gap-3">
          <p className="text-xs font-black text-slate-500">उंगली रखकर एक-एक करके गिनो:</p>
          <div className="flex flex-wrap gap-4 items-center justify-center min-h-[140px] p-2">
            {Array.from({ length: count }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  soundEffects.playPop(1 + idx * 0.1);
                  speechService.speak(`${idx + 1}`, 'hi');
                }}
                className="text-5xl transform hover:scale-125 transition active:scale-90 animate-pop cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Number Options */}
        <div className="w-full grid grid-cols-2 gap-3.5 my-3">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => handlePickOption(opt)}
              className={`py-4 rounded-3xl border-2 font-black text-3xl shadow-kid transition active:scale-95 ${
                selectedOption === opt
                  ? opt === count
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : 'bg-rose-500 text-white border-rose-600'
                  : 'bg-white text-slate-800 border-green-100 hover:bg-green-50'
              }`}
            >
              {opt}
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
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RefreshCw className="w-5 h-5" />
            <span>अगला सवाल (Next Question)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
