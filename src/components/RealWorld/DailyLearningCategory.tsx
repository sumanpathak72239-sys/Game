import React, { useState } from 'react';
import { DAILY_TOPICS } from './realWorldData';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, Volume2, Sparkles, CheckCircle2, RefreshCw } from 'lucide-react';
import { FlashcardItem } from '../../types';

interface DailyCategoryProps {
  topicKey: string;
  onBack: () => void;
}

export const DailyLearningCategory: React.FC<DailyCategoryProps> = ({ topicKey, onBack }) => {
  const { markItemCompleted, addStars } = useApp();
  const topic = DAILY_TOPICS[topicKey] || DAILY_TOPICS.colors;

  const [activeCard, setActiveCard] = useState<FlashcardItem | null>(null);
  const [isQuizMode, setIsQuizMode] = useState<boolean>(false);

  // Quiz state
  const [quizQuestion, setQuizQuestion] = useState<{ target: FlashcardItem; options: FlashcardItem[] } | null>(null);
  const [selectedQuizOption, setSelectedQuizOption] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const startQuiz = () => {
    setIsQuizMode(true);
    setupQuizQuestion();
  };

  const setupQuizQuestion = () => {
    const items = topic.items;
    const target = items[Math.floor(Math.random() * items.length)];
    const otherItems = items.filter(i => i.id !== target.id);
    const shuffledWrong = otherItems.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [target, ...shuffledWrong].sort(() => Math.random() - 0.5);

    setQuizQuestion({ target, options });
    setSelectedQuizOption(null);
    setQuizFeedback(null);

    const qText = `बताओ, इनमें से "${target.nameHi}" कौन सा है?`;
    speechService.speak(qText, 'hi');
  };

  const handleCardClick = (item: FlashcardItem) => {
    setActiveCard(item);
    soundEffects.playPop();
    speechService.speak(`यह ${item.nameHi} है। ${item.factHi || ''}`, 'hi');
    markItemCompleted('daily', item.id, 1);
  };

  const handleQuizAnswer = (item: FlashcardItem) => {
    if (!quizQuestion) return;
    setSelectedQuizOption(item.id);
    soundEffects.playPop();

    if (item.id === quizQuestion.target.id) {
      setQuizFeedback('शाबाश! बिल्कुल सही जवाब! ⭐');
      triggerCelebration();
      markItemCompleted('daily', 'quiz_' + item.id, 2);
      speechService.speak(`बहुत बढ़िया! यह ${item.nameHi} है!`, 'hi');
    } else {
      setQuizFeedback(`यह ${item.nameHi} है। हमें "${quizQuestion.target.nameHi}" ढूंढना है।`);
      soundEffects.playTryAgain();
      speechService.speak('गलत उत्तर। फिर से कोशिश करो!', 'hi');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F8FF] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-indigo-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-indigo-100 hover:bg-indigo-200 text-indigo-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>{topic.icon} {topic.titleHi}</span>
            </h1>
            <p className="text-xs font-bold text-indigo-600">
              {topic.titleEn} • कार्ड छुओ और सीखो!
            </p>
          </div>
        </div>

        {/* Quiz Toggle */}
        <button
          onClick={() => {
            if (isQuizMode) {
              setIsQuizMode(false);
            } else {
              startQuiz();
            }
            soundEffects.playPop();
          }}
          className={`px-3.5 py-2 rounded-2xl font-bold text-xs shadow-sm flex items-center gap-1.5 transition ${
            isQuizMode ? 'bg-slate-800 text-white' : 'bg-indigo-500 hover:bg-indigo-600 text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{isQuizMode ? 'कार्ड देखें' : 'क्विज़ खेलें'}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 overflow-y-auto max-w-3xl mx-auto w-full">
        {!isQuizMode ? (
          /* Flashcards Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pb-8">
            {topic.items.map(item => (
              <button
                key={item.id}
                onClick={() => handleCardClick(item)}
                className="p-4 bg-white rounded-3xl border-2 border-indigo-100 shadow-kid hover:border-indigo-300 flex flex-col items-center gap-2 text-center transition active:scale-95 transform hover:-translate-y-1"
              >
                <span className="text-5xl my-1">{item.icon}</span>
                <h3 className="font-black text-slate-800 text-base">{item.nameHi}</h3>
                <p className="text-xs font-bold text-slate-500">{item.nameEn}</p>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full font-bold">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>सुनो</span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          /* Interactive 4-Choice Picture Quiz */
          quizQuestion && (
            <div className="bg-white rounded-3xl p-6 shadow-kid border-2 border-indigo-200 flex flex-col gap-4 text-center max-w-xl mx-auto">
              <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 flex items-center justify-between gap-3">
                <div className="text-left">
                  <span className="text-xs font-bold text-indigo-600">प्रश्न:</span>
                  <h3 className="text-xl font-black text-slate-800">
                    "{quizQuestion.target.nameHi}" ({quizQuestion.target.nameEn}) चुनो:
                  </h3>
                </div>
                <button
                  onClick={() => speechService.speak(`इनमें से ${quizQuestion.target.nameHi} चुनो`, 'hi')}
                  className="p-3 bg-yellow-400 text-slate-900 rounded-2xl active:scale-95 shadow-sm"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                {quizQuestion.options.map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => handleQuizAnswer(opt)}
                    className={`p-4 rounded-3xl border-2 shadow-kid flex flex-col items-center gap-2 transition active:scale-95 ${
                      selectedQuizOption === opt.id
                        ? opt.id === quizQuestion.target.id
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-rose-500 text-white border-rose-600'
                        : 'bg-white text-slate-800 border-indigo-100 hover:bg-indigo-50/50'
                    }`}
                  >
                    <span className="text-5xl">{opt.icon}</span>
                    <span className="font-black text-base">{opt.nameHi}</span>
                    <span className="text-xs font-bold opacity-80">{opt.nameEn}</span>
                  </button>
                ))}
              </div>

              {quizFeedback && (
                <div className={`p-3 rounded-2xl text-xs font-black animate-pop ${
                  quizFeedback.includes('सही') || quizFeedback.includes('शाबाश') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {quizFeedback}
                </div>
              )}

              <button
                onClick={setupQuizQuestion}
                className="mt-2 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95"
              >
                <RefreshCw className="w-5 h-5" />
                <span>अगला प्रश्न (Next Question)</span>
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};
