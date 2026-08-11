import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, RefreshCw, Star, Sparkles } from 'lucide-react';

interface CardItem {
  uid: number;
  icon: string;
  nameHi: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const ICONS = [
  { icon: '🍎', nameHi: 'सेब' },
  { icon: '🐱', nameHi: 'बिल्ली' },
  { icon: '⭐', nameHi: 'तारा' },
  { icon: '🚗', nameHi: 'कार' },
  { icon: '🐘', nameHi: 'हाथी' },
  { icon: '🍦', nameHi: 'आइसक्रीम' },
];

export const MemoryMatchGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { markItemCompleted, addStars } = useApp();

  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedCards, setSelectedCards] = useState<CardItem[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  const setupGame = () => {
    const pairs = [...ICONS, ...ICONS];
    const shuffled = pairs.sort(() => Math.random() - 0.5).map((item, idx) => ({
      uid: idx,
      icon: item.icon,
      nameHi: item.nameHi,
      isFlipped: false,
      isMatched: false,
    }));

    setCards(shuffled);
    setSelectedCards([]);
    setMoves(0);
    setIsGameOver(false);

    speechService.speak('एक जैसे कार्ड ढूंढकर जोड़ियाँ बनाओ!', 'hi');
  };

  useEffect(() => {
    setupGame();
  }, []);

  const handleCardClick = (card: CardItem) => {
    if (card.isFlipped || card.isMatched || selectedCards.length >= 2) return;

    soundEffects.playPop();
    const newCards = cards.map(c => c.uid === card.uid ? { ...c, isFlipped: true } : c);
    setCards(newCards);

    const newSelected = [...selectedCards, card];
    setSelectedCards(newSelected);

    if (newSelected.length === 2) {
      setMoves(prev => prev + 1);
      const [first, second] = newSelected;

      if (first.icon === second.icon) {
        // Matched!
        soundEffects.playCorrect();
        speechService.speak(`शाबाश! ${first.nameHi} की जोड़ी मिल गई!`, 'hi');

        setTimeout(() => {
          setCards(prev => {
            const updated = prev.map(c => c.icon === first.icon ? { ...c, isMatched: true } : c);
            const allMatched = updated.every(c => c.isMatched);
            if (allMatched) {
              setIsGameOver(true);
              triggerCelebration();
              markItemCompleted('games', 'memory_game_' + Date.now(), 3);
              speechService.speak('वाह! तुमने सारे कार्ड्स मिला दिए! ⭐⭐⭐', 'hi');
            }
            return updated;
          });
          setSelectedCards([]);
        }, 500);
      } else {
        // Not matched -> Flip back after delay
        soundEffects.playTryAgain();
        setTimeout(() => {
          setCards(prev => prev.map(c => (c.uid === first.uid || c.uid === second.uid) ? { ...c, isFlipped: false } : c));
          setSelectedCards([]);
        }, 900);
      }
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
              <span>🃏 जोड़ी मिलाओ (Memory Match)</span>
            </h1>
            <p className="text-xs font-bold text-green-600">
              चालें (Moves): {moves}
            </p>
          </div>
        </div>

        <button
          onClick={setupGame}
          className="p-2 bg-slate-100 hover:bg-slate-200 rounded-2xl"
          title="Restart"
        >
          <RefreshCw className="w-5 h-5 text-slate-700" />
        </button>
      </div>

      {/* Cards 3x4 Grid */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between items-center">
        <div className="w-full grid grid-cols-3 sm:grid-cols-4 gap-3 my-auto">
          {cards.map((c) => (
            <button
              key={c.uid}
              onClick={() => handleCardClick(c)}
              className={`aspect-square rounded-3xl border-2 font-black text-4xl shadow-kid transition-all duration-300 flex items-center justify-center cursor-pointer ${
                c.isMatched
                  ? 'bg-emerald-100 border-emerald-300 opacity-60 scale-95'
                  : c.isFlipped
                  ? 'bg-white border-emerald-400 scale-105 animate-pop'
                  : 'bg-gradient-to-br from-emerald-400 to-teal-600 border-emerald-600 hover:scale-105 active:scale-95 text-white'
              }`}
            >
              {c.isFlipped || c.isMatched ? c.icon : '❓'}
            </button>
          ))}
        </div>

        {/* Win Modal Overlay */}
        {isGameOver && (
          <div className="w-full bg-white p-5 rounded-3xl shadow-kid border-2 border-emerald-300 text-center animate-pop flex flex-col items-center gap-2">
            <span className="text-5xl">🏆</span>
            <h2 className="text-xl font-black text-slate-800">कमाल कर दिया! सभी जोड़ियाँ मिल गईं! ⭐⭐⭐</h2>
            <p className="text-xs font-bold text-slate-500">कुल चालें: {moves}</p>
            <button
              onClick={setupGame}
              className="mt-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-2xl shadow-md active:scale-95 text-xs flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>फिर से खेलो (Play Again)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
