import React, { useRef, useState, useEffect, useCallback } from 'react';
import { WritingItem, WritingDifficulty } from '../../types';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration, triggerStarBurst } from '../../common/ConfettiEffect';
import { evaluateCanvasDrawing, EvaluationResult } from './WritingEvaluation';
import { 
  Volume2, 
  RotateCcw, 
  Undo2, 
  Trash2, 
  Play, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Pencil, 
  Palette, 
  Award,
  Eye
} from 'lucide-react';

interface WritingCanvasProps {
  item: WritingItem;
  onNext: () => void;
  onPrev: () => void;
  onBackToMenu: () => void;
  itemsList: WritingItem[];
  currentIndex: number;
}

const PEN_COLORS = [
  { name: 'Royal Blue', color: '#2563EB' },
  { name: 'Cherry Red', color: '#DC2626' },
  { name: 'Emerald Green', color: '#059669' },
  { name: 'Purple Star', color: '#7C3AED' },
  { name: 'Sunshine Orange', color: '#EA580C' },
  { name: 'Pink Berry', color: '#DB2777' },
  { name: 'Black Pencil', color: '#1E293B' },
];

export const WritingCanvas: React.FC<WritingCanvasProps> = ({
  item,
  onNext,
  onPrev,
  onBackToMenu,
  itemsList,
  currentIndex
}) => {
  const { addStars, markItemCompleted, settings } = useApp();
  
  // Canvas refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Flow State: 1 = Learn/Hear, 2 = Demo Animation, 3 = Dot Tracing, 4 = Blank Practice
  const [currentStep, setCurrentStep] = useState<number>(3);
  const [difficulty, setDifficulty] = useState<WritingDifficulty>(settings.defaultDifficulty || 'easy');
  const [selectedColor, setSelectedColor] = useState<string>('#2563EB');
  const [brushSize, setBrushSize] = useState<number>(14);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [isDemoAnimating, setIsDemoAnimating] = useState<boolean>(false);
  const [demoProgress, setDemoProgress] = useState<number>(0);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [showGuideLines, setShowGuideLines] = useState<boolean>(true);
  const [dotsTouched, setDotsTouched] = useState<number>(0);

  // Initialize canvas sizing
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    setHistory([]);
  }, []);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  // When item changes: speak character intro
  useEffect(() => {
    setEvalResult(null);
    setDotsTouched(0);
    clearCanvas();
    
    // Auto speak intro
    if (settings.voiceEnabled) {
      speechService.speakLetterIntro(item.char, item.category, item.meaningHi);
    }
  }, [item.id, settings.voiceEnabled]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    setHistory([]);
    setEvalResult(null);
    soundEffects.playWhoosh();
  };

  const undoLastStroke = () => {
    const canvas = canvasRef.current;
    if (!canvas || history.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newHistory = [...history];
    newHistory.pop(); // remove current
    const previous = newHistory[newHistory.length - 1];

    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    if (previous) {
      ctx.putImageData(previous, 0, 0);
    }
    setHistory(newHistory);
    soundEffects.playPop();
  };

  // Drawing Events (Touch & Pointer)
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    lastPos.current = { x, y };

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Save history snapshot before new stroke
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory(prev => [...prev.slice(-15), imgData]);

    // Draw single dot
    ctx.beginPath();
    ctx.fillStyle = selectedColor;
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();

    soundEffects.playSparkle(dotsTouched);
    setDotsTouched(prev => prev + 1);
  };

  const drawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !lastPos.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.strokeStyle = selectedColor;
    ctx.lineWidth = brushSize;
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastPos.current = { x, y };
  };

  const endDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPos.current = null;
  };

  // Demo animation
  const playDemoAnimation = () => {
    setIsDemoAnimating(true);
    setDemoProgress(0);
    soundEffects.playPop();
    speechService.speak(`देखो, ${item.char} ऐसे लिखते हैं।`, 'hi');

    let p = 0;
    const interval = setInterval(() => {
      p += 0.04;
      if (p >= 1) {
        p = 1;
        clearInterval(interval);
        setTimeout(() => setIsDemoAnimating(false), 500);
      }
      setDemoProgress(p);
    }, 40);
  };

  // Evaluate writing
  const checkMyWriting = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const res = evaluateCanvasDrawing(canvas, item.char, item.category, difficulty);
    setEvalResult(res);

    if (res.isPassed) {
      triggerCelebration();
      markItemCompleted(item.category, item.id, res.stars);
      speechService.speak(res.feedbackHi, 'hi');
    } else {
      soundEffects.playTryAgain();
      speechService.speak(res.feedbackHi, 'hi');
    }
  };

  const speakCurrent = () => {
    soundEffects.playPop();
    speechService.speakLetterIntro(item.char, item.category, item.meaningHi);
  };

  const isHindi = item.category.startsWith('hindi');

  return (
    <div className="flex flex-col h-full bg-[#F0F8FF] select-none">
      {/* Top Bar Header */}
      <div className="bg-white/90 backdrop-blur-md border-b-2 border-blue-100 px-4 py-2.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={onBackToMenu}
            className="p-2 bg-pink-100 hover:bg-pink-200 text-pink-700 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div className="flex items-center gap-1.5 ml-2">
            <span className="text-2xl">{item.imageEmoji || '⭐'}</span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-800 leading-tight">
                {item.titleHi}
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                {currentIndex + 1} / {itemsList.length} • {item.meaningHi || item.meaningEn}
              </p>
            </div>
          </div>
        </div>

        {/* Audio Pronunciation Button */}
        <button
          onClick={speakCurrent}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-white font-bold rounded-2xl shadow-kid active:translate-y-1 transition"
        >
          <Volume2 className="w-5 h-5 animate-pulse" />
          <span className="text-sm">सुनो 🔊</span>
        </button>
      </div>

      {/* Mode / Difficulty Selector Bar */}
      <div className="px-4 py-2 bg-blue-50/70 border-b border-blue-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Step Tabs */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl shadow-sm border border-blue-100">
          <button
            onClick={() => { setCurrentStep(3); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1 ${
              currentStep === 3 
                ? 'bg-blue-500 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dots Tracing</span>
          </button>
          <button
            onClick={() => { setCurrentStep(4); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1 ${
              currentStep === 4 
                ? 'bg-purple-500 text-white shadow-sm' 
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Blank Writing</span>
          </button>
        </div>

        {/* Difficulty Controls */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-2xl shadow-sm border border-blue-100">
          <button
            onClick={() => { setDifficulty('easy'); soundEffects.playPop(); }}
            className={`px-2.5 py-1 rounded-xl font-bold ${
              difficulty === 'easy' ? 'bg-emerald-500 text-white' : 'text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            🟢 Easy
          </button>
          <button
            onClick={() => { setDifficulty('medium'); soundEffects.playPop(); }}
            className={`px-2.5 py-1 rounded-xl font-bold ${
              difficulty === 'medium' ? 'bg-amber-500 text-white' : 'text-amber-700 hover:bg-amber-50'
            }`}
          >
            🟡 Medium
          </button>
          <button
            onClick={() => { setDifficulty('challenge'); soundEffects.playPop(); }}
            className={`px-2.5 py-1 rounded-xl font-bold ${
              difficulty === 'challenge' ? 'bg-rose-500 text-white' : 'text-rose-700 hover:bg-rose-50'
            }`}
          >
            🔴 Challenge
          </button>
        </div>

        {/* Demo Button */}
        <button
          onClick={playDemoAnimation}
          disabled={isDemoAnimating}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl shadow-sm active:scale-95 transition"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Demo चलाओ</span>
        </button>
      </div>

      {/* Main Canvas Workspace */}
      <div className="flex-1 relative flex items-center justify-center p-3 overflow-hidden">
        <div 
          ref={containerRef}
          className="w-full max-w-lg h-full max-h-[500px] bg-white rounded-3xl shadow-kid border-4 border-white relative overflow-hidden flex items-center justify-center touch-none select-none"
        >
          {/* Notebook Guideline Background */}
          {showGuideLines && (
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between py-10 opacity-35">
              {isHindi ? (
                // Hindi Top Shirorekha Guide
                <div className="w-full h-full flex flex-col justify-around px-4">
                  <div className="w-full border-b-2 border-red-400 border-dashed" />
                  <div className="w-full border-b-2 border-blue-400" />
                  <div className="w-full border-b-2 border-red-400 border-dashed" />
                </div>
              ) : (
                // English 4-Line Notebook Guide
                <div className="w-full h-full flex flex-col justify-around px-4">
                  <div className="w-full border-b-2 border-red-400" />
                  <div className="w-full border-b-2 border-blue-400 border-dashed" />
                  <div className="w-full border-b-2 border-blue-400 border-dashed" />
                  <div className="w-full border-b-2 border-red-400" />
                </div>
              )}
            </div>
          )}

          {/* Underlay Guide Character (Tracing Mode) */}
          {currentStep === 3 && (
            <div 
              className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${
                difficulty === 'easy' ? 'opacity-30' : difficulty === 'medium' ? 'opacity-15' : 'opacity-5'
              }`}
            >
              <span 
                className="font-bold text-slate-900 select-none tracking-widest"
                style={{ fontSize: item.char.length > 2 ? '110px' : '220px' }}
              >
                {item.char}
              </span>
            </div>
          )}

          {/* Demo Stroke Animation Overlay */}
          {isDemoAnimating && (
            <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
              <div className="relative w-full h-full flex items-center justify-center">
                <span 
                  className="font-bold text-emerald-500 animate-pulse select-none"
                  style={{ 
                    fontSize: item.char.length > 2 ? '110px' : '220px',
                    opacity: 0.85,
                    filter: 'drop-shadow(0 0 12px rgba(16, 185, 129, 0.6))'
                  }}
                >
                  {item.char}
                </span>
                <div className="absolute top-6 left-6 bg-emerald-600 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-md flex items-center gap-1.5 animate-bounce">
                  <Pencil className="w-4 h-4" />
                  <span>लिखने का तरीका देखो! ✍️</span>
                </div>
              </div>
            </div>
          )}

          {/* Interactive HTML5 Drawing Canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={startDrawing}
            onPointerMove={drawMove}
            onPointerUp={endDrawing}
            onPointerLeave={endDrawing}
            className="absolute inset-0 w-full h-full cursor-crosshair z-20"
          />

          {/* Evaluation Overlay Toast */}
          {evalResult && (
            <div className="absolute inset-x-4 bottom-4 z-30 bg-white/95 backdrop-blur-md rounded-3xl p-4 shadow-xl border-2 border-yellow-300 animate-pop flex flex-col items-center gap-2 text-center">
              <div className="flex items-center gap-1 text-2xl">
                {Array.from({ length: evalResult.stars }).map((_, i) => (
                  <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 150}ms` }}>⭐</span>
                ))}
              </div>
              <h3 className="text-xl font-black text-slate-800">
                {evalResult.feedbackHi}
              </h3>
              <p className="text-xs font-semibold text-slate-500">
                स्कोर: {evalResult.score}% • {evalResult.feedbackEn}
              </p>
              
              <div className="flex gap-3 mt-1">
                <button
                  onClick={clearCanvas}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>फिर से लिखो</span>
                </button>
                <button
                  onClick={() => { setEvalResult(null); onNext(); }}
                  className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black rounded-2xl text-xs shadow-md flex items-center gap-1 active:scale-95"
                >
                  <span>अगला अक्षर</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Floating Control Bar */}
      <div className="bg-white border-t-2 border-blue-100 px-4 py-3 shadow-lg flex flex-col gap-2.5">
        {/* Colors & Brush Size Row */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-slate-400 hidden sm:block" />
            <div className="flex items-center gap-1.5">
              {PEN_COLORS.map(c => (
                <button
                  key={c.color}
                  onClick={() => { setSelectedColor(c.color); soundEffects.playPop(); }}
                  style={{ backgroundColor: c.color }}
                  className={`w-7 h-7 rounded-full transition transform active:scale-90 shadow-sm ${
                    selectedColor === c.color ? 'ring-4 ring-offset-2 ring-blue-400 scale-110' : 'hover:scale-105'
                  }`}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex items-center gap-1.5 ml-auto">
            <button
              onClick={undoLastStroke}
              disabled={history.length === 0}
              className="p-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1"
              title="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={clearCanvas}
              className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl font-bold text-xs flex items-center gap-1"
              title="Clear Canvas"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Primary Action Buttons: Prev, Check / Submit, Next */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => { onPrev(); soundEffects.playPop(); }}
            disabled={currentIndex === 0}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 font-bold rounded-2xl text-sm flex items-center justify-center gap-1.5 transition active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>पिछला</span>
          </button>

          <button
            onClick={checkMyWriting}
            className="flex-[2] py-3 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black rounded-2xl text-sm shadow-kid active:translate-y-1 transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>जाँचो (Check) ⭐</span>
          </button>

          <button
            onClick={() => { onNext(); soundEffects.playPop(); }}
            disabled={currentIndex === itemsList.length - 1}
            className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white font-bold rounded-2xl text-sm flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
          >
            <span>अगला</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
