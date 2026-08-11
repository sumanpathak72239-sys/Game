import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { ArrowLeft, Trash2, Download, Eye, Sparkles, X } from 'lucide-react';
import { SavedDrawing } from '../../types';

export const SavedGallery: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { savedDrawings, deleteDrawing } = useApp();
  const [selectedDrawing, setSelectedDrawing] = useState<SavedDrawing | null>(null);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('क्या आप इस चित्र को हटाना चाहते हैं?')) {
      deleteDrawing(id);
    }
  };

  const handleDownload = (drawing: SavedDrawing, e: React.MouseEvent) => {
    e.stopPropagation();
    const a = document.createElement('a');
    a.download = `${drawing.title || 'Drawing'}.png`;
    a.href = drawing.thumbnail;
    a.click();
    soundEffects.playPop();
  };

  return (
    <div className="flex flex-col h-full bg-[#FAF5FF] select-none">
      {/* Top Header */}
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
              <span>🖼️ मेरी आर्ट गैलरी (My Gallery)</span>
            </h1>
            <p className="text-xs font-bold text-purple-600">
              कुल चित्र: {savedDrawings.length}
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Saved Drawings */}
      <div className="flex-1 p-4 overflow-y-auto max-w-4xl mx-auto w-full">
        {savedDrawings.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <span className="text-6xl mb-3 animate-bounce">🎨</span>
            <h2 className="text-xl font-black text-slate-700">अभी कोई चित्र नहीं है!</h2>
            <p className="text-xs font-bold text-slate-400 mt-1 max-w-xs">
              खुली चित्रकारी या 'चित्र बनाना सीखें' में जाकर सुंदर चित्र बनाएं और सेव करें!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pb-10">
            {savedDrawings.map(d => (
              <div
                key={d.id}
                onClick={() => { setSelectedDrawing(d); soundEffects.playPop(); }}
                className="bg-white rounded-3xl border-2 border-purple-100 p-2 shadow-kid hover:border-purple-300 transition transform hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
              >
                <div className="w-full aspect-square bg-slate-50 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-100">
                  <img
                    src={d.thumbnail}
                    alt={d.title}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="px-2 pt-2 pb-1 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800 text-xs truncate max-w-[90px]">{d.title}</h3>
                    <p className="text-[10px] text-slate-400">{new Date(d.timestamp).toLocaleDateString()}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDownload(d, e)}
                      className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl"
                      title="Download"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(d.id, e)}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full-Screen Preview Modal */}
      {selectedDrawing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 flex flex-col gap-3 shadow-2xl relative animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-800 text-lg">{selectedDrawing.title}</h3>
              <button
                onClick={() => setSelectedDrawing(null)}
                className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center">
              <img
                src={selectedDrawing.thumbnail}
                alt={selectedDrawing.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={(e) => handleDownload(selectedDrawing, e)}
                className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-2xl shadow-md flex items-center justify-center gap-1.5 text-xs active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>गैलरी में डाउनलोड करें</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
