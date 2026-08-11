import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../common/SoundEffects';
import { speechService } from '../../common/SpeechService';
import { 
  ArrowLeft, 
  Volume2, 
  VolumeX, 
  Music, 
  RotateCcw, 
  Trash2, 
  Info, 
  Sparkles, 
  User, 
  Check,
  ShieldAlert
} from 'lucide-react';

const AVATARS = ['🐯', '🐘', '🦁', '🐻', '🐰', '🐼', '🐵', '🚀', '⭐', '👧', '👦'];

export const SettingsModal: React.FC = () => {
  const { 
    goBack, 
    profile, 
    updateProfileName, 
    updateProfileAvatar, 
    settings, 
    updateSettings, 
    resetAllProgress,
    clearAllDrawings
  } = useApp();

  const [nameInput, setNameInput] = useState<string>(profile.name);
  const [selectedAvatar, setSelectedAvatar] = useState<string>(profile.avatar);
  const [showSavedToast, setShowSavedToast] = useState<boolean>(false);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear-drawings' | null>(null);

  const handleSaveProfile = () => {
    if (nameInput.trim()) {
      updateProfileName(nameInput.trim());
      updateProfileAvatar(selectedAvatar);
      setShowSavedToast(true);
      soundEffects.playSuccess();
      speechService.speak(`नाम अपडेट हो गया, ${nameInput}!`, 'hi');
      setTimeout(() => setShowSavedToast(false), 2500);
    }
  };

  const handleConfirmReset = () => {
    if (confirmAction === 'reset') {
      resetAllProgress();
      speechService.speak('प्रगति रीसेट कर दी गई है।', 'hi');
    } else if (confirmAction === 'clear-drawings') {
      clearAllDrawings();
      speechService.speak('चित्रकारी साफ़ कर दी गई है।', 'hi');
    }
    setConfirmAction(null);
  };

  return (
    <div className="flex flex-col h-full bg-[#F4F9FC] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-slate-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>होम</span>
          </button>
          <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
            <span>⚙️ सेटिंग्स (Settings)</span>
          </h1>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col gap-4 pb-12">
        {/* Child Profile Section */}
        <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-slate-100 flex flex-col gap-3">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <User className="w-4 h-4 text-blue-500" />
            <span>बच्चे का प्रोफ़ाइल (Child Profile)</span>
          </h2>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">नाम (Name):</label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="बच्चे का नाम लिखें..."
              maxLength={20}
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl font-black text-slate-800 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">अवतार चुनें (Avatar):</label>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map(av => (
                <button
                  key={av}
                  onClick={() => { setSelectedAvatar(av); soundEffects.playPop(); }}
                  className={`text-2xl p-2 rounded-2xl transition ${
                    selectedAvatar === av ? 'bg-blue-100 border-2 border-blue-500 scale-110' : 'bg-slate-50 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSaveProfile}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-xs shadow-sm flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>प्रोफ़ाइल सेव करें</span>
          </button>

          {showSavedToast && (
            <p className="text-xs font-bold text-emerald-600 text-center animate-bounce">
              ✓ जानकारी सुरक्षित हो गई!
            </p>
          )}
        </div>

        {/* Audio & Sound Settings */}
        <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-slate-100 flex flex-col gap-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Volume2 className="w-4 h-4 text-emerald-500" />
            <span>आवाज़ और ध्वनि (Voice & Audio)</span>
          </h2>

          {/* Voice ON/OFF */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">हिंदी आवाज़ निर्देश (Hindi Voice)</h3>
              <p className="text-[11px] text-slate-400">अक्षरों और प्रश्नों को बोलकर सिखाना</p>
            </div>
            <button
              onClick={() => {
                updateSettings({ voiceEnabled: !settings.voiceEnabled });
                soundEffects.playPop();
              }}
              className={`w-12 h-7 rounded-full transition-colors relative ${
                settings.voiceEnabled ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${
                settings.voiceEnabled ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Sound Effects ON/OFF */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">साउंड इफ़ेक्ट्स (Sound FX)</h3>
              <p className="text-[11px] text-slate-400">बटन, घंटी, और जश्न की धुनें</p>
            </div>
            <button
              onClick={() => {
                updateSettings({ soundFxEnabled: !settings.soundFxEnabled });
                soundEffects.playPop();
              }}
              className={`w-12 h-7 rounded-full transition-colors relative ${
                settings.soundFxEnabled ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${
                settings.soundFxEnabled ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Volume Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1">
              <span>आवाज़ की तीव्रता (Volume)</span>
              <span>{Math.round(settings.voiceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.1"
              value={settings.voiceVolume}
              onChange={(e) => updateSettings({ voiceVolume: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Danger Zone: Reset Progress & Clear Gallery */}
        <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-red-100 flex flex-col gap-3">
          <h2 className="text-xs font-black text-rose-500 uppercase tracking-wider flex items-center gap-1">
            <ShieldAlert className="w-4 h-4" />
            <span>डेटा रीसेट (Danger Zone)</span>
          </h2>

          <div className="flex items-center justify-between py-1">
            <div>
              <h3 className="font-bold text-slate-800 text-xs">सारी प्रगति रीसेट करें</h3>
              <p className="text-[10px] text-slate-400">सितारे, बैज और पूरा किया गया अभ्यास मिट जाएगा</p>
            </div>
            <button
              onClick={() => setConfirmAction('reset')}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl font-black text-xs"
            >
              रीसेट
            </button>
          </div>

          <div className="flex items-center justify-between py-1 border-t border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-xs">गैलरी के चित्र साफ़ करें</h3>
              <p className="text-[10px] text-slate-400">बनाए गए सभी आर्टवर्क हट जाएंगे</p>
            </div>
            <button
              onClick={() => setConfirmAction('clear-drawings')}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 rounded-xl font-black text-xs"
            >
              साफ़ करें
            </button>
          </div>
        </div>

        {/* About App & Download APK */}
        <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-slate-100 text-center flex flex-col items-center gap-2">
          <span className="text-3xl">🌟</span>
          <h3 className="font-black text-slate-800 text-sm">बाल गुरुकुल | Kids Learn & Write</h3>
          <p className="text-[11px] font-bold text-slate-400">संस्करण 1.0.1 (Latest Offline Android APK)</p>
          
          <a
            href="/download.html"
            target="_blank"
            rel="noreferrer"
            className="mt-2 w-full py-3.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-black rounded-2xl text-xs shadow-kid flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <span>📥 नया Android APK डाउनलोड करें (Direct Download)</span>
          </a>

          <p className="text-[10px] text-slate-400 mt-1">
            सुरक्षित, विज्ञापनों से मुक्त और बच्चों के लिए 100% निजता-युक्त शैक्षिक साथी!
          </p>
        </div>
      </div>

      {/* Confirmation Safety Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full shadow-2xl border-2 border-rose-300 text-center flex flex-col gap-3 animate-pop">
            <span className="text-4xl">⚠️</span>
            <h3 className="font-black text-slate-800 text-base">क्या आप निश्चित हैं?</h3>
            <p className="text-xs text-slate-500 font-semibold">
              {confirmAction === 'reset' 
                ? 'सारी प्रगति, बैज और सितारे रीसेट हो जाएंगे!' 
                : 'गैलरी के सभी चित्र स्थायी रूप से मिट जाएंगे!'}
            </p>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs"
              >
                रद्द करें
              </button>
              <button
                onClick={handleConfirmReset}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-2xl text-xs shadow-md"
              >
                हाँ, करें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
