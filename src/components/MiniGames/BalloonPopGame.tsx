import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, RefreshCw, Star, Sparkles, Volume2 } from 'lucide-react';

interface Balloon {
  id: number;
  val: number;
  color: string;
  popped: boolean;
  x: number; // percentage
}

const BALLOON_COLORS = ['#EF4444', '#F97316', '#F59E0B', '#10B981', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899'];

export const BalloonPopGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { markItemCompleted, addStars } = useApp();

  const [targetNumber, setTargetNumber] = useState<number>(3);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [score, setScore] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const setupGameRound = () => {
    const target = Math.floor(Math.random() * 9) + 1;
    setTargetNumber(target);
    setFeedback(null);

    const generated: Balloon[] = [];
    const count = 6;
    const targetCount = 2; // at least 2 target balloons

    for (let i = 0; i < count; i++) {
      const isTarget = i < targetCount;
      const val = isTarget ? target : (Math.floor(Math.random() * 9) + 1);
      const color = BALLOON_COLORS[i % BALLOON_COLORS.length];
      generated.push({
        id: i,
        val,
        color,
        popped: false,
        x: 10 + (i % 3) * 30 + Math.floor(Math.random() * 10),
      });
    }

    setBalloons(generated.sort(() => Math.random() - 0.5));
    speechService.speak(`संख्या ${target} वाले गुब्बारे को फोड़ो! 🎈`, 'hi');
  };

  useEffect(() => {
    setupGameRound();
  }, []);

  const handlePopBalloon = (b: Balloon) => {
    if (b.popped) return;
    soundEffects.playPop();

    setBalloons(prev => prev.map(item => item.id === b.id ? { ...item, popped: true } : item));

    if (b.val === targetNumber) {
      setScore(prev => prev + 1);
      setFeedback('शाबाश! सही गुब्बारा फोड़ा! ⭐');
      soundEffects.playCorrect();
      markItemCompleted('games', 'balloon_pop_' + Date.now(), 1);

      // Check if all targets popped
      const remainingTargets = balloons.filter(item => item.val === targetNumber && !item.popped && item.id !== b.id);
      if (remainingTargets.length === 0) {
        triggerCelebration();
        speechService.speak('बहुत बढ़िया! तुमने सारे सही गुब्बारे फोड़ दिए! ⭐', 'hi');
      }
    } else {
      setFeedback(`यह संख्या ${b.val} है। हमें संख्या ${targetNumber} फोड़ना है!`);
      soundEffects.playTryAgain();
      speechService.speak(`यह ${b.val} है। ${targetNumber} वाला गुब्बारा फोड़ो!`, 'hi');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#EFF6FF] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-blue-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🎈 गुब्बारा फोड़ो (Balloon Pop)</span>
            </h1>
            <p className="text-xs font-bold text-blue-600">
              लक्ष्य संख्या: <b className="text-lg text-rose-600">{targetNumber}</b>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-yellow-100 text-yellow-900 px-3 py-1.5 rounded-2xl font-black text-xs flex items-center gap-1">
            <Star className="w-4 h-4 fill-current text-yellow-500" />
            <span>स्कोर: {score}</span>
          </div>
          <button
            onClick={() => speechService.speak(`संख्या ${targetNumber} वाले गुब्बारे फोड़ो`, 'hi')}
            className="p-2 bg-yellow-400 text-slate-900 rounded-xl"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Balloon Floating Sky Canvas */}
      <div className="flex-1 p-4 relative overflow-hidden flex flex-col justify-between max-w-xl mx-auto w-full">
        {/* Floating instruction banner */}
        <div className="bg-white/80 backdrop-blur-md p-3.5 rounded-2xl shadow-sm border border-blue-200 text-center">
          <h3 className="font-black text-slate-800 text-base">
            संख्या <span className="text-2xl text-rose-600 font-extrabold mx-1">{targetNumber}</span> वाले गुब्बारे को छुओ!
          </h3>
        </div>

        {/* Balloons Grid */}
        <div className="grid grid-cols-3 gap-4 my-auto py-4">
          {balloons.map((b) => (
            <div key={b.id} className="flex items-center justify-center">
              {!b.popped ? (
                <button
                  onClick={() => handlePopBalloon(b)}
                  style={{ backgroundColor: b.color }}
                  className="w-24 h-32 rounded-[50%] shadow-kid transform active:scale-90 transition-transform animate-float hover:scale-105 flex flex-col items-center justify-center text-white relative cursor-pointer"
                >
                  <span className="font-black text-4xl drop-shadow-md select-none">
                    {b.val}
                  </span>
                  {/* Balloon knot and string */}
                  <div className="absolute -bottom-2 w-3 h-2 bg-inherit rounded-sm" />
                  <div className="absolute -bottom-6 w-0.5 h-6 bg-slate-400" />
                </button>
              ) : (
                <div className="w-24 h-32 flex items-center justify-center animate-pop">
                  <span className="text-3xl">💥</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Feedback message and next round */}
        <div className="flex flex-col gap-2">
          {feedback && (
            <div className={`p-3 rounded-2xl text-xs font-black text-center animate-pop ${
              feedback.includes('सही') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
            }`}>
              {feedback}
            </div>
          )}

          <button
            onClick={setupGameRound}
            className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RefreshCw className="w-5 h-5" />
            <span>नया राउंड (Next Round)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
