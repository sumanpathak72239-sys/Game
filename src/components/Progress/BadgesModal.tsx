import React from 'react';
import { Badge } from '../../types';
import { useApp } from '../../context/AppContext';
import { Award, Sparkles, X } from 'lucide-react';

export const BadgesModal: React.FC = () => {
  const { recentUnlockedBadge, dismissBadgeModal } = useApp();

  if (!recentUnlockedBadge) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border-4 border-yellow-300 flex flex-col items-center text-center gap-3 animate-pop relative">
        <button
          onClick={dismissBadgeModal}
          className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 rounded-full"
        >
          <X className="w-4 h-4 text-slate-600" />
        </button>

        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center text-5xl shadow-lg animate-bounce my-2">
          {recentUnlockedBadge.icon}
        </div>

        <div className="flex items-center gap-1 text-xs font-black text-amber-600 uppercase tracking-widest">
          <Sparkles className="w-4 h-4" />
          <span>नया बैज अनलॉक हुआ!</span>
          <Sparkles className="w-4 h-4" />
        </div>

        <h2 className="text-2xl font-black text-slate-800">
          {recentUnlockedBadge.titleHi}
        </h2>
        <p className="text-xs font-bold text-slate-500">
          {recentUnlockedBadge.descriptionHi}
        </p>

        <button
          onClick={dismissBadgeModal}
          className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-black rounded-2xl shadow-kid active:scale-95 transition text-sm mt-2"
        >
          धन्यवाद! (Yay!) ⭐
        </button>
      </div>
    </div>
  );
};
