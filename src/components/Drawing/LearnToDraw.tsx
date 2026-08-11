import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DrawingLesson } from '../../types';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { 
  ArrowLeft, 
  ArrowRight, 
  Play, 
  RotateCcw, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  Volume2, 
  Award,
  Palette
} from 'lucide-react';

interface LearnToDrawProps {
  lesson: DrawingLesson;
  onBack: () => void;
  onNextLesson?: () => void;
}

const COLORS = ['#EF4444', '#F97316', '#F59E0B', '#10B981', '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899', '#78350F', '#1E293B'];

export const LearnToDraw: React.FC<LearnToDrawProps> = ({ lesson, onBack, onNextLesson }) => {
  const { markItemCompleted, addStars, saveDrawing } = useApp();

  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string>(lesson.steps[0]?.color || '#EF4444');
  const [isAnimatingDemo, setIsAnimatingDemo] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  const currentStep = lesson.steps[currentStepIdx] || lesson.steps[0];

  // Setup canvas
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
  }, []);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  // When step changes, speak step instruction
  useEffect(() => {
    if (currentStep) {
      setSelectedColor(currentStep.color || '#EF4444');
      speechService.speak(currentStep.instructionHi, 'hi');
    }
  }, [currentStepIdx, lesson.id]);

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

    ctx.beginPath();
    ctx.fillStyle = selectedColor;
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    soundEffects.playSparkle();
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
    ctx.lineWidth = 12;
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastPos.current = { x, y };
  };

  const endDrawing = () => {
    setIsDrawing(false);
    lastPos.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    soundEffects.playWhoosh();
  };

  const handleNextStep = () => {
    soundEffects.playSuccess();
    if (currentStepIdx < lesson.steps.length - 1) {
      setCurrentStepIdx(prev => prev + 1);
    } else {
      // Completed all steps!
      setIsCompleted(true);
      triggerCelebration();
      markItemCompleted('drawing-lesson', lesson.id, 3);
      
      const canvas = canvasRef.current;
      if (canvas) {
        saveDrawing(`${lesson.titleHi} चित्र`, canvas.toDataURL('image/png'));
      }

      speechService.speak(`वाह! तुम्हारा ${lesson.titleHi} तैयार है! ⭐`, 'hi');
    }
  };

  const playDemo = () => {
    setIsAnimatingDemo(true);
    soundEffects.playPop();
    speechService.speak(`देखो, ${currentStep.instructionHi}`, 'hi');
    setTimeout(() => setIsAnimatingDemo(false), 2500);
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFBEB] select-none">
      {/* Top Header */}
      <div className="bg-white border-b-2 border-amber-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>{lesson.icon} {lesson.titleHi} बनाना सीखें</span>
            </h1>
            <p className="text-xs font-bold text-amber-700">
              चरण {currentStepIdx + 1} / {lesson.steps.length}
            </p>
          </div>
        </div>

        <button
          onClick={() => speechService.speak(currentStep.instructionHi, 'hi')}
          className="p-2.5 bg-yellow-400 text-slate-900 rounded-2xl shadow-sm active:scale-95"
          title="Listen Instruction"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Step Instruction Box */}
      <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 bg-amber-500 text-white font-black rounded-full flex items-center justify-center text-xs shadow-sm">
            {currentStepIdx + 1}
          </span>
          <div>
            <h3 className="font-black text-slate-800 text-sm">{currentStep.instructionHi}</h3>
            <p className="text-xs font-semibold text-slate-500">{currentStep.instructionEn}</p>
          </div>
        </div>

        <button
          onClick={playDemo}
          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl text-xs shadow-sm flex items-center gap-1 active:scale-95"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Demo</span>
        </button>
      </div>

      {/* Drawing Canvas Area */}
      <div className="flex-1 p-3 flex items-center justify-center overflow-hidden">
        <div 
          ref={containerRef}
          className="w-full max-w-lg h-full max-h-[460px] bg-white rounded-3xl shadow-kid border-4 border-amber-200 relative overflow-hidden touch-none"
        >
          {/* Underlay SVG Stroke Outline for Current Step */}
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 w-full h-full pointer-events-none p-4 opacity-35"
          >
            {lesson.steps.slice(0, currentStepIdx + 1).map((s, idx) => (
              <path
                key={idx}
                d={s.path}
                fill="none"
                stroke={s.color || '#CBD5E1'}
                strokeWidth={idx === currentStepIdx ? "6" : "4"}
                strokeDasharray={idx === currentStepIdx ? "6,6" : "none"}
                strokeLinecap="round"
                strokeLinejoin="round"
                className={idx === currentStepIdx && isAnimatingDemo ? 'animate-pulse' : ''}
              />
            ))}
          </svg>

          {/* Interactive HTML5 Drawing Canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={startDrawing}
            onPointerMove={drawMove}
            onPointerUp={endDrawing}
            onPointerLeave={endDrawing}
            className="absolute inset-0 w-full h-full cursor-crosshair z-10"
          />

          {/* Completion Celebration Overlay */}
          {isCompleted && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-30 flex flex-col items-center justify-center p-6 text-center animate-pop">
              <span className="text-6xl animate-bounce my-2">{lesson.icon}</span>
              <h2 className="text-2xl font-black text-slate-800">
                वाह! तुम्हारा {lesson.titleHi} तैयार है! 🎨⭐
              </h2>
              <p className="text-xs font-bold text-slate-500 mt-1">
                तुमने बहुत सुंदर चित्रकारी की! चित्र गैलरी में सेव हो गया है।
              </p>
              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => { setIsCompleted(false); setCurrentStepIdx(0); clearCanvas(); }}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs flex items-center gap-1"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>फिर से बनाओ</span>
                </button>
                <button
                  onClick={onBack}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black rounded-2xl text-xs shadow-md active:scale-95"
                >
                  <span>हो गया (Done) ⭐</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Color Palette & Step Controls */}
      <div className="bg-white border-t-2 border-amber-100 px-4 py-3 shadow-lg flex flex-col gap-2.5">
        {/* Colors row */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-none pb-1">
          <div className="flex items-center gap-1.5">
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => { setSelectedColor(c); soundEffects.playPop(); }}
                style={{ backgroundColor: c }}
                className={`w-7 h-7 rounded-full transition transform active:scale-90 shadow-sm ${
                  selectedColor === c ? 'ring-4 ring-offset-2 ring-amber-400 scale-110' : 'hover:scale-105'
                }`}
              />
            ))}
          </div>

          <button
            onClick={clearCanvas}
            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl"
            title="Clear"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Next Step / Complete Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleNextStep}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white font-black rounded-2xl shadow-kid active:scale-95 transition flex items-center justify-center gap-2"
          >
            {currentStepIdx < lesson.steps.length - 1 ? (
              <>
                <span>अगला चरण (Next Step)</span>
                <ArrowRight className="w-5 h-5" />
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>चित्रकारी पूरी हुई! (Finish) ⭐</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
