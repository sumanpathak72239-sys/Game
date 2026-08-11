import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { 
  ArrowLeft, 
  Trash2, 
  Undo2, 
  Redo2, 
  Save, 
  Eraser, 
  Pencil, 
  Sparkles, 
  Download, 
  Palette,
  Smile
} from 'lucide-react';

const COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#10B981', 
  '#06B6D4', '#3B82F6', '#8B5CF6', '#EC4899', 
  '#78350F', '#1E293B', '#FFFFFF', '#4ADE80'
];

const STICKERS = ['⭐', '💖', '🌸', '🐱', '🚀', '🚗', '🍎', '☀️', '👑', '🎈', '🍦', '🐶'];

export const FreeDrawCanvas: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { saveDrawing } = useApp();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Drawing state
  const [selectedTool, setSelectedTool] = useState<'brush' | 'rainbow' | 'glow' | 'eraser' | 'stamp'>('brush');
  const [selectedColor, setSelectedColor] = useState<string>('#3B82F6');
  const [selectedSticker, setSelectedSticker] = useState<string>('⭐');
  const [brushSize, setBrushSize] = useState<number>(12);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [redoStack, setRedoStack] = useState<ImageData[]>([]);
  const [drawingTitle, setDrawingTitle] = useState<string>('मेरी कलाकृति');
  const [showSaveToast, setShowSaveToast] = useState<boolean>(false);

  const rainbowHueRef = useRef<number>(0);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  // Setup canvas resolution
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
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, []);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  const saveHistoryState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setHistory(prev => [...prev.slice(-20), imgData]);
    setRedoStack([]);
  };

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    saveHistoryState();

    if (selectedTool === 'stamp') {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.font = `${brushSize * 3}px "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(selectedSticker, x, y);
        soundEffects.playPop();
      }
      return;
    }

    setIsDrawing(true);
    lastPos.current = { x, y };

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    if (selectedTool === 'eraser') {
      ctx.fillStyle = '#FFFFFF';
      ctx.arc(x, y, brushSize, 0, Math.PI * 2);
      ctx.fill();
    } else {
      let strokeColor = selectedColor;
      if (selectedTool === 'rainbow') {
        strokeColor = `hsl(${rainbowHueRef.current}, 100%, 50%)`;
      }
      ctx.fillStyle = strokeColor;
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    soundEffects.playSparkle(1);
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
    if (selectedTool === 'eraser') {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = brushSize * 2;
      ctx.shadowBlur = 0;
    } else if (selectedTool === 'glow') {
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = brushSize;
      ctx.shadowColor = selectedColor;
      ctx.shadowBlur = 15;
    } else if (selectedTool === 'rainbow') {
      rainbowHueRef.current = (rainbowHueRef.current + 5) % 360;
      ctx.strokeStyle = `hsl(${rainbowHueRef.current}, 100%, 50%)`;
      ctx.lineWidth = brushSize;
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = brushSize;
      ctx.shadowBlur = 0;
    }

    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastPos.current = { x, y };
  };

  const endDrawing = () => {
    setIsDrawing(false);
    lastPos.current = null;
  };

  const undo = () => {
    const canvas = canvasRef.current;
    if (!canvas || history.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentImg = ctx.getImageData(0, 0, canvas.width, canvas.height);
    setRedoStack(prev => [...prev, currentImg]);

    const newHistory = [...history];
    const previous = newHistory.pop();
    if (previous) {
      ctx.putImageData(previous, 0, 0);
    }
    setHistory(newHistory);
    soundEffects.playPop();
  };

  const redo = () => {
    const canvas = canvasRef.current;
    if (!canvas || redoStack.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newRedo = [...redoStack];
    const next = newRedo.pop();
    if (next) {
      saveHistoryState();
      ctx.putImageData(next, 0, 0);
    }
    setRedoStack(newRedo);
    soundEffects.playPop();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    saveHistoryState();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    soundEffects.playWhoosh();
  };

  const handleSaveDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    saveDrawing(drawingTitle, dataUrl);
    setShowSaveToast(true);
    triggerCelebration();
    speechService.speak('वाह! तुम्हारी चित्रकारी सेव हो गई है! ⭐', 'hi');
    setTimeout(() => setShowSaveToast(false), 3000);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = `KidsDrawing_${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    soundEffects.playPop();
  };

  return (
    <div className="flex flex-col h-full bg-[#FAF5FF] select-none">
      {/* Top Header */}
      <div className="bg-white border-b-2 border-purple-100 px-4 py-2.5 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 bg-purple-100 hover:bg-purple-200 text-purple-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <h1 className="text-lg font-black text-slate-800 flex items-center gap-1">
            <span>🎨 खुली चित्रकारी (Free Draw)</span>
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
            title="Download PNG"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={handleSaveDrawing}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black rounded-2xl shadow-md flex items-center gap-1.5 active:scale-95 text-xs"
          >
            <Save className="w-4 h-4" />
            <span>सेव करें (Save) ⭐</span>
          </button>
        </div>
      </div>

      {/* Tools & Size Controls Strip */}
      <div className="px-4 py-2 bg-purple-50/70 border-b border-purple-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Tool selectors */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl shadow-sm border border-purple-100">
          <button
            onClick={() => { setSelectedTool('brush'); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition ${
              selectedTool === 'brush' ? 'bg-purple-600 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>पेंसिल</span>
          </button>
          <button
            onClick={() => { setSelectedTool('rainbow'); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition ${
              selectedTool === 'rainbow' ? 'bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>इंद्रधनुष</span>
          </button>
          <button
            onClick={() => { setSelectedTool('glow'); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition ${
              selectedTool === 'glow' ? 'bg-amber-500 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>चमक (Glow)</span>
          </button>
          <button
            onClick={() => { setSelectedTool('eraser'); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition ${
              selectedTool === 'eraser' ? 'bg-rose-500 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>रबर</span>
          </button>
          <button
            onClick={() => { setSelectedTool('stamp'); soundEffects.playPop(); }}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition ${
              selectedTool === 'stamp' ? 'bg-pink-500 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            <span>स्टीकर</span>
          </button>
        </div>

        {/* Undo / Redo / Clear */}
        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="p-2 bg-white hover:bg-slate-100 disabled:opacity-30 rounded-xl text-slate-700 shadow-sm border border-purple-100"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={redoStack.length === 0}
            className="p-2 bg-white hover:bg-slate-100 disabled:opacity-30 rounded-xl text-slate-700 shadow-sm border border-purple-100"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={clearCanvas}
            className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl shadow-sm border border-rose-200"
            title="Clear"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Drawing Canvas Container */}
      <div className="flex-1 p-3 flex items-center justify-center overflow-hidden">
        <div 
          ref={containerRef}
          className="w-full h-full bg-white rounded-3xl shadow-kid border-4 border-purple-200 relative overflow-hidden touch-none"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={startDrawing}
            onPointerMove={drawMove}
            onPointerUp={endDrawing}
            onPointerLeave={endDrawing}
            className="w-full h-full cursor-crosshair"
          />

          {/* Toast on save */}
          {showSaveToast && (
            <div className="absolute top-4 inset-x-4 mx-auto max-w-xs bg-emerald-600 text-white px-4 py-2.5 rounded-2xl shadow-xl font-black text-xs text-center animate-bounce">
              चित्रकारी गैलरी में सेव हो गई! ⭐ +2 Stars!
            </div>
          )}
        </div>
      </div>

      {/* Bottom Color Palette / Sticker Picker Bar */}
      <div className="bg-white border-t-2 border-purple-100 px-4 py-2.5 shadow-lg flex flex-col gap-2">
        {selectedTool === 'stamp' ? (
          /* Sticker list */
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
            <span className="text-xs font-bold text-slate-400">स्टीकर:</span>
            {STICKERS.map(st => (
              <button
                key={st}
                onClick={() => { setSelectedSticker(st); soundEffects.playPop(); }}
                className={`text-2xl p-1 rounded-xl transition ${
                  selectedSticker === st ? 'bg-purple-100 scale-125' : 'hover:scale-110'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        ) : (
          /* Color palette */
          <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-none pb-1">
            <div className="flex items-center gap-1.5">
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => { setSelectedColor(c); soundEffects.playPop(); }}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full transition transform active:scale-90 border border-slate-300 shadow-sm ${
                    selectedColor === c ? 'ring-4 ring-offset-2 ring-purple-400 scale-110' : 'hover:scale-105'
                  }`}
                />
              ))}
            </div>

            {/* Brush Size selector */}
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs font-bold text-slate-400">मोटाई:</span>
              {[6, 12, 20, 32].map(sz => (
                <button
                  key={sz}
                  onClick={() => { setBrushSize(sz); soundEffects.playPop(); }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-black transition ${
                    brushSize === sz ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {sz < 10 ? 'पतली' : sz < 20 ? 'मध्यम' : sz < 30 ? 'मोटी' : 'बहुत मोटी'}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
