import React, { useState } from 'react';
import { INDIAN_CURRENCIES, CurrencyItem } from './realWorldData';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, Plus, RefreshCw, ShoppingCart, Coins, CheckCircle, Volume2, Star } from 'lucide-react';

interface ToyShopItem {
  id: string;
  name: string;
  nameHi: string;
  price: number;
  emoji: string;
}

const TOY_ITEMS: ToyShopItem[] = [
  { id: 'toy_car', name: 'Toy Car', nameHi: 'खिलौना कार', price: 7, emoji: '🚗' },
  { id: 'icecream', name: 'Ice Cream', nameHi: 'आइसक्रीम', price: 10, emoji: '🍦' },
  { id: 'teddy', name: 'Teddy Bear', nameHi: 'टेडी बियर', price: 15, emoji: '🧸' },
  { id: 'balloon', name: 'Balloon', nameHi: 'गुब्बारा', price: 5, emoji: '🎈' },
  { id: 'book', name: 'Story Book', nameHi: 'कहानी की किताब', price: 20, emoji: '📚' },
  { id: 'ball', name: 'Football', nameHi: 'फुटबॉल', price: 12, emoji: '⚽' },
];

export const MoneyLearning: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { addStars, markItemCompleted } = useApp();
  const [activeTab, setActiveTab] = useState<'explore' | 'piggy' | 'shop'>('shop');

  // Piggy Bank State
  const [piggyCoins, setPiggyCoins] = useState<{ id: string; val: number; type: string }[]>([]);

  // Shop Game State
  const [currentShopItem, setCurrentShopItem] = useState<ToyShopItem>(TOY_ITEMS[0]);
  const [paidAmount, setPaidAmount] = useState<number>(10);
  const [selectedChange, setSelectedChange] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const totalPiggy = piggyCoins.reduce((sum, item) => sum + item.val, 0);

  const addCoinToPiggy = (cur: CurrencyItem) => {
    soundEffects.playCoin();
    setPiggyCoins(prev => [...prev, { id: 'c_' + Date.now() + Math.random(), val: cur.value, type: cur.type }]);
    speechService.speak(`${cur.nameHi} गुल्लक में डाला। अब कुल ₹${totalPiggy + cur.value} हैं।`, 'hi');
  };

  const clearPiggy = () => {
    soundEffects.playWhoosh();
    setPiggyCoins([]);
  };

  // Shop Question Setup
  const setupNewShopQuestion = () => {
    const randomItem = TOY_ITEMS[Math.floor(Math.random() * TOY_ITEMS.length)];
    // Paid amount will be higher than price
    const possiblePaid = [10, 20, 50, 100].filter(p => p > randomItem.price);
    const paid = possiblePaid[Math.floor(Math.random() * possiblePaid.length)] || randomItem.price + 5;

    setCurrentShopItem(randomItem);
    setPaidAmount(paid);
    setSelectedChange(0);
    setFeedback(null);

    const questionHi = `एक ${randomItem.nameHi} की कीमत ₹${randomItem.price} है। तुमने ₹${paid} दिए। कितने रुपये वापस मिलेंगे?`;
    speechService.speak(questionHi, 'hi');
  };

  const correctChange = paidAmount - currentShopItem.price;

  const handlePayChange = (changeAmount: number) => {
    setSelectedChange(changeAmount);
    soundEffects.playPop();

    if (changeAmount === correctChange) {
      setFeedback(`बिल्कुल सही! ₹${paidAmount} - ₹${currentShopItem.price} = ₹${correctChange} वापस मिलेंगे! ⭐`);
      triggerCelebration();
      markItemCompleted('money', 'money_shop_' + Date.now(), 2);
      speechService.speak(`शाबाश! बहुत बढ़िया! ₹${correctChange} वापस मिलेंगे। एक star तुम्हारा हुआ! ⭐`, 'hi');
    } else {
      setFeedback(`गलत जवाब। ₹${paidAmount} में से ₹${currentShopItem.price} घटाओ। फिर कोशिश करो!`);
      soundEffects.playTryAgain();
      speechService.speak(`फिर सोचो! ₹${paidAmount} में से ₹${currentShopItem.price} घटाने पर क्या आएगा?`, 'hi');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FFFDF5] select-none">
      {/* Header */}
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
              <span>💰 पैसे और सिक्के (Money)</span>
            </h1>
            <p className="text-xs font-bold text-amber-700">
              भारतीय रुपये, गुल्लक और बाज़ार का खेल!
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 py-2.5 bg-amber-50/70 border-b border-amber-100 flex gap-2">
        <button
          onClick={() => { setActiveTab('shop'); soundEffects.playPop(); setupNewShopQuestion(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            activeTab === 'shop' ? 'bg-amber-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-amber-100/50'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>दुकानदार खेल (Shop)</span>
        </button>
        <button
          onClick={() => { setActiveTab('piggy'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            activeTab === 'piggy' ? 'bg-amber-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-amber-100/50'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>मेरी गुल्लक (Piggy Bank)</span>
        </button>
        <button
          onClick={() => { setActiveTab('explore'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            activeTab === 'explore' ? 'bg-amber-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-amber-100/50'
          }`}
        >
          <span>सिक्के व नोट पहचानें</span>
        </button>
      </div>

      {/* Tab 1: Shopkeeper Buying Game */}
      {activeTab === 'shop' && (
        <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between">
          <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-amber-200 flex flex-col items-center text-center gap-3">
            <span className="text-6xl animate-bounce">{currentShopItem.emoji}</span>
            <h2 className="text-2xl font-black text-slate-800">
              {currentShopItem.nameHi} ({currentShopItem.name})
            </h2>
            <div className="flex items-center gap-3 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-200 font-bold text-slate-700 text-sm">
              <span>कीमत: <b className="text-emerald-600 text-lg">₹{currentShopItem.price}</b></span>
              <span>•</span>
              <span>तुमने दिए: <b className="text-blue-600 text-lg">₹{paidAmount}</b></span>
            </div>

            {/* Spoken Question Box */}
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 w-full flex items-center justify-between gap-3">
              <p className="text-slate-800 font-extrabold text-sm text-left">
                "एक खिलौने की कीमत ₹{currentShopItem.price} है। तुमने ₹{paidAmount} दिए। कितने रुपये वापस मिलेंगे?"
              </p>
              <button
                onClick={() => speechService.speak(`एक ${currentShopItem.nameHi} की कीमत ₹${currentShopItem.price} है। तुमने ₹${paidAmount} दिए। कितने रुपये वापस मिलेंगे?`, 'hi')}
                className="p-2.5 bg-yellow-400 text-slate-900 rounded-xl active:scale-95 shadow-sm"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            {/* Answer Options */}
            <div className="w-full mt-2">
              <p className="text-xs font-black text-slate-500 mb-2">सही रुपये (Change) चुनो:</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  correctChange,
                  correctChange + 2,
                  Math.max(1, correctChange - 3),
                  correctChange + 5,
                ].sort(() => Math.random() - 0.5).map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handlePayChange(opt)}
                    className={`py-3.5 px-4 rounded-2xl font-black text-lg shadow-kid border-2 transition active:scale-95 ${
                      selectedChange === opt
                        ? opt === correctChange
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-rose-500 text-white border-rose-600'
                        : 'bg-white text-slate-800 border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    ₹{opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback message */}
            {feedback && (
              <div className={`mt-2 p-3 rounded-2xl text-xs font-black w-full animate-pop ${
                feedback.includes('सही') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {feedback}
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              onClick={setupNewShopQuestion}
              className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <RefreshCw className="w-5 h-5" />
              <span>नया सवाल पूछो (Next Item)</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Piggy Bank */}
      {activeTab === 'piggy' && (
        <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between">
          <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-amber-200 flex flex-col items-center text-center gap-3">
            <span className="text-6xl">🐷</span>
            <h2 className="text-xl font-black text-slate-800">मेरी जादुई गुल्लक (Piggy Bank)</h2>
            <div className="text-3xl font-black text-emerald-600 bg-emerald-50 px-6 py-2 rounded-2xl border-2 border-emerald-200 shadow-inner">
              कुल बचत: ₹{totalPiggy}
            </div>

            {/* Render Coins Inside Piggy Bank */}
            <div className="w-full min-h-[100px] max-h-[140px] overflow-y-auto bg-amber-50/50 p-3 rounded-2xl border border-amber-200 flex flex-wrap gap-2 items-center justify-center">
              {piggyCoins.length === 0 ? (
                <p className="text-xs font-bold text-slate-400">नीचे से सिक्के या नोट दबाकर गुल्लक में डालो!</p>
              ) : (
                piggyCoins.map((item, idx) => (
                  <span key={item.id} className="animate-pop text-sm font-black px-2.5 py-1 bg-amber-400 text-amber-950 rounded-full shadow-sm">
                    {item.type === 'coin' ? `🪙 ₹${item.val}` : `💵 ₹${item.val}`}
                  </span>
                ))
              )}
            </div>

            <button
              onClick={clearPiggy}
              className="text-xs font-bold text-red-500 underline active:scale-95"
            >
              गुल्लक खाली करें (Clear)
            </button>
          </div>

          {/* Quick Coin Tap Strip */}
          <div className="mt-4 bg-white p-4 rounded-3xl shadow-kid border-2 border-amber-200">
            <p className="text-xs font-black text-slate-600 mb-2">सिक्का या नोट दबाकर गुल्लक में जोड़ो:</p>
            <div className="grid grid-cols-4 gap-2">
              {INDIAN_CURRENCIES.slice(0, 8).map(cur => (
                <button
                  key={cur.id}
                  onClick={() => addCoinToPiggy(cur)}
                  className="p-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-2xl font-black text-sm text-slate-800 flex flex-col items-center gap-1 active:scale-95 transition shadow-sm"
                >
                  <span className="text-lg">{cur.type === 'coin' ? '🪙' : '💵'}</span>
                  <span>₹{cur.value}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Explore All Coins & Notes */}
      {activeTab === 'explore' && (
        <div className="flex-1 p-4 overflow-y-auto max-w-2xl mx-auto w-full">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pb-8">
            {INDIAN_CURRENCIES.map(cur => (
              <button
                key={cur.id}
                onClick={() => {
                  soundEffects.playCoin();
                  speechService.speak(`यह ${cur.nameHi} है। इसका मूल्य ${cur.value} रुपये है।`, 'hi');
                }}
                className="p-4 bg-white rounded-3xl border-2 border-amber-200 shadow-kid hover:border-amber-400 flex flex-col items-center gap-2 text-center transition active:scale-95"
              >
                <div 
                  className={`w-16 h-16 rounded-full flex items-center justify-center font-black text-xl shadow-md border-4 border-white ${
                    cur.type === 'coin' ? 'bg-gradient-to-br from-amber-200 to-amber-400 text-amber-900 rounded-full' : 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white rounded-2xl w-24 h-14'
                  }`}
                >
                  ₹{cur.value}
                </div>
                <div className="font-extrabold text-slate-800 text-sm">
                  {cur.nameHi}
                </div>
                <div className="text-[11px] font-bold text-slate-500">
                  {cur.nameEn}
                </div>
                <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                  🔊 टैप करके सुनो
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
