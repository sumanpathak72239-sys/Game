import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { Sparkles, ArrowRight } from 'lucide-react';

const AVATARS = ['🐯', '🐘', '🦁', '🐻', '🐰', '🐼', '🚀', '⭐', '👧', '👦'];

export const WelcomeOnboarding: React.FC = () => {
  const { completeOnboarding } = useApp();
  const [name, setName] = useState<string>('');
  const [avatar, setAvatar] = useState<string>('🐯');
  const [submitted, setSubmitted] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || 'प्यारे दोस्त';
    setSubmitted(true);
    soundEffects.playSuccess();
    speechService.speak(`नमस्ते ${finalName}! चलो खेलें और सीखें!`, 'hi');

    setTimeout(() => {
      completeOnboarding(finalName, avatar);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-sky-400 via-pink-300 to-amber-200 flex items-center justify-center p-4 select-none">
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl border-4 border-white text-center flex flex-col items-center gap-4 animate-pop">
        {!submitted ? (
          <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center text-4xl shadow-lg animate-bounce">
              {avatar}
            </div>

            <div>
              <h1 className="text-2xl font-black text-slate-800">👋 Welcome!</h1>
              <p className="text-base font-extrabold text-pink-600 mt-0.5">आपका नाम क्या है?</p>
              <p className="text-xs font-semibold text-slate-500">What is your name?</p>
            </div>

            {/* Name input */}
            <div className="w-full">
              <input
                type="text"
                autoFocus
                placeholder="यहाँ अपना नाम लिखें..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={18}
                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-pink-300 rounded-2xl font-black text-center text-slate-800 text-lg focus:border-pink-500 focus:outline-none shadow-inner"
              />
            </div>

            {/* Avatar picker */}
            <div className="w-full">
              <p className="text-xs font-bold text-slate-500 mb-1.5">अपना मनपसंद अवतार चुनो:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {AVATARS.map(av => (
                  <button
                    type="button"
                    key={av}
                    onClick={() => { setAvatar(av); soundEffects.playPop(); }}
                    className={`text-2xl p-1.5 rounded-2xl transition transform ${
                      avatar === av ? 'bg-pink-100 border-2 border-pink-500 scale-125' : 'hover:scale-110'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-600 hover:to-amber-600 text-white font-black rounded-2xl shadow-kid active:scale-95 transition flex items-center justify-center gap-2 text-base"
            >
              <span>चलो शुरू करें! (Start)</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        ) : (
          /* Greeting Animation Screen */
          <div className="py-8 flex flex-col items-center gap-3 animate-pop">
            <span className="text-6xl animate-bounce">🌟</span>
            <h2 className="text-2xl font-black text-slate-800">
              Hello, {name || 'दोस्त'}!
            </h2>
            <p className="text-sm font-black text-pink-600">
              🌟 Let's Learn & Play!
            </p>
            <p className="text-xs font-bold text-slate-500">
              चलो मिलकर लिखना और पढ़ना सीखें!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
