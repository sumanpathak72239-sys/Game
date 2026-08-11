import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, RefreshCw, Star, Volume2, Sparkles, CheckCircle2 } from 'lucide-react';

interface WordPuzzle {
  word: string;
  wordHi: string;
  emoji: string;
}

const WORDS: WordPuzzle[] = [
  { word: 'CAT', wordHi: 'बिल्ली', emoji: '🐱' },
  { word: 'DOG', wordHi: 'कुत्ता', emoji: '🐶' },
  { word: 'SUN', wordHi: 'सूरज', emoji: '☀️' },
  { word: 'CAR', wordHi: 'कार', emoji: '🚗' },
  { word: 'CUP', wordHi: 'कप', emoji: '☕' },
  { word: 'BALL', wordHi: 'गेंद', emoji: '⚽' },
  { word: 'FISH', wordHi: 'मछली', emoji: '🐟' },
  { word: 'STAR', wordHi: 'तारा', emoji: '⭐' },
  { word: 'TREE', wordHi: 'पेड़', emoji: '🌳' },
  { word: 'BOOK', wordHi: 'किताब', emoji: '📖' },
];

export const WordBuilderGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { markItemCompleted, addStars } = useApp();

  const [puzzle, setPuzzle] = useState<WordPuzzle>(WORDS[0]);
  const [selectedLetters, setSelectedLetters] = useState<string[]>([]);
  const [scrambledLetters, setScrambledLetters] = useState<{ id: number; char: string; used: boolean }[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const setupRound = () => {
    const randomP = WORDS[Math.floor(Math.random() * WORDS.length)];
    setPuzzle(randomP);
    setSelectedLetters([]);
    setFeedback(null);

    const chars = randomP.word.split('').map((c, i) => ({ id: i, char: c, used: false }));
    setScrambledLetters(chars.sort(() => Math.random() - 0.5));

    speechService.speak(`अक्षरों को सही क्रम में लगाकर "${randomP.word}" लिखो!`, 'hi');
  };

  useEffect(() => {
    setupRound();
  }, []);

  const handlePickLetter = (item: { id: number; char: string; used: boolean }) => {
    if (item.used) return;
    soundEffects.playPop();

    const newSelected = [...selectedLetters, item.char];
    setSelectedLetters(newSelected);

    setScrambledLetters(prev => prev.map(s => s.id === item.id ? { ...s, used: true } : s));

    // If word is complete
    if (newSelected.length === puzzle.word.length) {
      const builtWord = newSelected.join('');
      if (builtWord === puzzle.word) {
        setFeedback(`बहुत बढ़िया! बिल्कुल सही स्पेलिंग "${puzzle.word}"! ⭐`);
        triggerCelebration();
        markItemCompleted('games', 'word_builder_' + Date.now(), 2);
        speechService.speak(`शाबाश! बिल्कुल सही स्पेलिंग! ${puzzle.word}! ⭐`, 'hi');
      } else {
        setFeedback(`गलत स्पेलिंग। फिर से सही क्रम में लगाओ!`);
        soundEffects.playTryAgain();
        speechService.speak('गलत स्पेलिंग। फिर से कोशिश करो!', 'hi');
      }
    }
  };

  const handleResetLetters = () => {
    soundEffects.playWhoosh();
    setSelectedLetters([]);
    setScrambledLetters(prev => prev.map(s => ({ ...s, used: false })));
    setFeedback(null);
  };

  return (
    <div className="flex flex-col h-full bg-[#FAF5FF] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-purple-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🔤 शब्द बनाओ (Word Builder)</span>
            </h1>
            <p className="text-xs font-bold text-purple-600">
              अक्षर जोड़कर सही शब्द बनाओ!
            </p>
          </div>
        </div>

        <button
          onClick={() => speechService.speak(`${puzzle.word} की सही स्पेलिंग बनाओ`, 'hi')}
          className="p-2.5 bg-yellow-400 text-slate-900 rounded-2xl active:scale-95 shadow-sm"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between items-center">
        {/* Target Picture Box */}
        <div className="w-full bg-white rounded-3xl p-6 shadow-kid border-2 border-purple-200 text-center flex flex-col items-center gap-2">
          <span className="text-6xl animate-bounce my-1">{puzzle.emoji}</span>
          <h2 className="text-2xl font-black text-slate-800">{puzzle.wordHi}</h2>

          {/* Letter Slots */}
          <div className="flex gap-2.5 my-3">
            {puzzle.word.split('').map((_, idx) => (
              <div
                key={idx}
                className="w-14 h-16 rounded-2xl border-2 border-purple-300 bg-purple-50 flex items-center justify-center text-3xl font-black text-purple-800 shadow-inner"
              >
                {selectedLetters[idx] || '_'}
              </div>
            ))}
          </div>

          <button
            onClick={handleResetLetters}
            className="text-xs font-bold text-red-500 underline active:scale-95"
          >
            अक्षर साफ़ करें (Reset)
          </button>
        </div>

        {/* Scrambled Letter Tiles to Tap */}
        <div className="w-full my-3">
          <p className="text-xs font-black text-slate-500 text-center mb-2">अक्षरों को क्रम से छूकर जोड़ो:</p>
          <div className="flex flex-wrap gap-3 items-center justify-center">
            {scrambledLetters.map((item) => (
              <button
                key={item.id}
                onClick={() => handlePickLetter(item)}
                disabled={item.used}
                className={`w-16 h-16 rounded-2xl font-black text-3xl shadow-kid border-2 transition transform active:scale-90 ${
                  item.used
                    ? 'opacity-30 bg-slate-200 border-slate-300 cursor-not-allowed'
                    : 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white border-purple-600 hover:scale-105'
                }`}
              >
                {item.char}
              </button>
            ))}
          </div>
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
            className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RefreshCw className="w-5 h-5" />
            <span>अगला शब्द (Next Word)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
