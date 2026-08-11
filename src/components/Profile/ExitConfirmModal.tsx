import React from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { DoorOpen, X } from 'lucide-react';

export const ExitConfirmModal: React.FC = () => {
  const { showExitModal, setShowExitModal, exitApp } = useApp();

  if (!showExitModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl border-4 border-pink-200 text-center flex flex-col items-center gap-3 animate-pop">
        <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center text-3xl">
          👋
        </div>

        <h3 className="text-xl font-black text-slate-800">
          क्या आप app से बाहर निकलना चाहते हैं?
        </h3>
        <p className="text-xs font-bold text-slate-500">
          Do you want to exit the app?
        </p>

        <div className="flex gap-3 w-full mt-3">
          <button
            onClick={() => {
              soundEffects.playPop();
              setShowExitModal(false);
            }}
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black rounded-2xl text-sm transition active:scale-95"
          >
            नहीं (No)
          </button>

          <button
            onClick={() => {
              soundEffects.playWhoosh();
              exitApp();
            }}
            className="flex-1 py-3 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-black rounded-2xl text-sm shadow-md transition active:scale-95"
          >
            हाँ (Yes)
          </button>
        </div>
      </div>
    </div>
  );
};
