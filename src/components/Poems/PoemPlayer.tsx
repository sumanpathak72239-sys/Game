import React, { useState, useEffect, useRef } from 'react';
import { Poem } from '../../types';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, Play, Pause, RotateCcw, Volume2, ArrowRight, Music, Sparkles } from 'lucide-react';

interface PoemPlayerProps {
  poem: Poem;
  onBack: () => void;
  onNext: () => void;
  onPrev: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const PoemPlayer: React.FC<PoemPlayerProps> = ({
  poem,
  onBack,
  onNext,
  onPrev,
  hasPrev,
  hasNext,
}) => {
  const { markItemCompleted, addStars } = useApp();
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentLineIndex, setCurrentLineIndex] = useState<number>(0);
  const isCancelledRef = useRef<boolean>(false);

  // Stop audio on unmount or change
  useEffect(() => {
    isCancelledRef.current = false;
    setCurrentLineIndex(0);
    setIsPlaying(false);
    speechService.stop();

    return () => {
      isCancelledRef.current = true;
      speechService.stop();
    };
  }, [poem.id]);

  const speakLine = async (lineIdx: number) => {
    if (isCancelledRef.current || lineIdx >= poem.lines.length) {
      if (lineIdx >= poem.lines.length) {
        setIsPlaying(false);
        triggerCelebration();
        markItemCompleted('poems', poem.id, 2);
        speechService.speak('वाह! बहुत सुंदर कविता! ⭐', 'hi');
      }
      return;
    }

    setCurrentLineIndex(lineIdx);
    const line = poem.lines[lineIdx];
    const textToSpeak = poem.lang === 'hi' ? line.textHi : line.textEn;

    if (!textToSpeak) return;

    await speechService.speak(textToSpeak, poem.lang);

    if (!isCancelledRef.current && isPlaying) {
      // Short friendly pause between lines
      setTimeout(() => {
        if (!isCancelledRef.current && isPlaying) {
          speakLine(lineIdx + 1);
        }
      }, 400);
    }
  };

  const handlePlayToggle = () => {
    soundEffects.playPop();
    if (isPlaying) {
      setIsPlaying(false);
      isCancelledRef.current = true;
      speechService.stop();
    } else {
      setIsPlaying(true);
      isCancelledRef.current = false;
      speakLine(currentLineIndex < poem.lines.length ? currentLineIndex : 0);
    }
  };

  const handleReplay = () => {
    soundEffects.playPop();
    speechService.stop();
    isCancelledRef.current = false;
    setCurrentLineIndex(0);
    setIsPlaying(true);
    speakLine(0);
  };

  return (
    <div className={`flex flex-col h-full bg-gradient-to-b ${poem.bgGradient} text-white select-none relative overflow-hidden`}>
      {/* Background Floating Music Notes Animation */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
        <span className="absolute top-12 left-8 text-4xl animate-float">🎵</span>
        <span className="absolute top-28 right-12 text-5xl animate-bounce-slow">🎶</span>
        <span className="absolute bottom-36 left-16 text-4xl animate-pulse">✨</span>
        <span className="absolute bottom-20 right-20 text-5xl animate-float">⭐</span>
      </div>

      {/* Top Header */}
      <div className="bg-black/20 backdrop-blur-md px-4 py-3 flex items-center justify-between z-10">
        <button
          onClick={() => {
            speechService.stop();
            onBack();
          }}
          className="p-2.5 bg-white/20 hover:bg-white/30 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>पीछे</span>
        </button>
        <div className="text-center">
          <h1 className="text-lg font-black">{poem.titleHi}</h1>
          <p className="text-xs text-white/80">{poem.title} ({poem.lang === 'hi' ? 'हिंदी कविता' : 'English Rhyme'})</p>
        </div>
        <div className="w-10" />
      </div>

      {/* Center Poem Animation & Karaoke Lyrics Card */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between items-center z-10">
        {/* Animated Hero Illustration */}
        <div className="my-2 flex flex-col items-center gap-1">
          <div className="w-28 h-28 rounded-full bg-white/20 border-4 border-white/40 shadow-2xl flex items-center justify-center text-6xl animate-bounce-slow">
            {poem.icon}
          </div>
          <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold mt-1 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{poem.descriptionHi}</span>
          </span>
        </div>

        {/* Karaoke Lines Display */}
        <div className="w-full bg-white/15 backdrop-blur-lg rounded-3xl p-5 border border-white/20 shadow-xl flex flex-col gap-3 my-2 text-center">
          {poem.lines.map((line, idx) => {
            const isCurrent = currentLineIndex === idx && isPlaying;
            const isPassed = currentLineIndex > idx;
            const lineText = poem.lang === 'hi' ? line.textHi : line.textEn;

            return (
              <div
                key={idx}
                onClick={() => {
                  setCurrentLineIndex(idx);
                  if (isPlaying) {
                    speakLine(idx);
                  }
                }}
                className={`py-2 px-3 rounded-2xl transition-all duration-300 font-hindi text-base sm:text-lg font-black cursor-pointer ${
                  isCurrent
                    ? 'bg-yellow-400 text-slate-900 shadow-lg scale-105 transform'
                    : isPassed
                    ? 'text-white/60'
                    : 'text-white/90 hover:bg-white/10'
                }`}
              >
                {lineText}
              </div>
            );
          })}
        </div>

        {/* Bottom Audio & Navigation Controls */}
        <div className="w-full bg-white/20 backdrop-blur-md rounded-3xl p-4 flex items-center justify-between gap-3 shadow-lg border border-white/20">
          <button
            onClick={() => { speechService.stop(); onPrev(); }}
            disabled={!hasPrev}
            className="p-3 bg-white/20 hover:bg-white/30 disabled:opacity-30 rounded-2xl active:scale-95 transition"
            title="Previous Poem"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleReplay}
            className="p-3 bg-white/20 hover:bg-white/30 rounded-2xl active:scale-95 transition"
            title="Replay"
          >
            <RotateCcw className="w-6 h-6" />
          </button>

          {/* Main Play / Pause Button */}
          <button
            onClick={handlePlayToggle}
            className="px-8 py-3.5 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-slate-950 font-black rounded-3xl shadow-xl flex items-center gap-2 text-lg active:scale-95 transition"
          >
            {isPlaying ? (
              <>
                <Pause className="w-6 h-6 fill-current" />
                <span>रोकें (Pause)</span>
              </>
            ) : (
              <>
                <Play className="w-6 h-6 fill-current" />
                <span>गाओ (Play) 🎵</span>
              </>
            )}
          </button>

          <button
            onClick={() => { speechService.stop(); onNext(); }}
            disabled={!hasNext}
            className="p-3 bg-white/20 hover:bg-white/30 disabled:opacity-30 rounded-2xl active:scale-95 transition"
            title="Next Poem"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
