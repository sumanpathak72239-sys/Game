import React, { useState } from 'react';
import { DAYS_OF_WEEK, MONTHS_OF_YEAR } from './realWorldData';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, Calendar as CalendarIcon, Volume2, RefreshCw, CheckCircle2, Sparkles, Star } from 'lucide-react';

interface CalendarQuiz {
  questionHi: string;
  questionEn: string;
  correctAnswer: string;
  options: string[];
}

export const CalendarLearning: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { markItemCompleted, addStars } = useApp();
  const [tab, setTab] = useState<'days' | 'months' | 'quiz' | 'calendar'>('days');

  // Quiz state
  const [currentQuiz, setCurrentQuiz] = useState<CalendarQuiz | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Generate dynamic day / yesterday / tomorrow quiz questions
  const setupNewQuiz = () => {
    const days = DAYS_OF_WEEK;
    const randIdx = Math.floor(Math.random() * days.length);
    const todayDay = days[randIdx];

    const isYesterdayQuestion = Math.random() > 0.5;

    let questionHi = '';
    let questionEn = '';
    let correctAnswer = '';

    if (isYesterdayQuestion) {
      const yesterdayIdx = (randIdx - 1 + 7) % 7;
      const yesterdayDay = days[yesterdayIdx];
      questionHi = `आज ${todayDay.nameHi} (${todayDay.nameEn}) है। कल (Yesterday) कौन सा दिन था?`;
      questionEn = `Today is ${todayDay.nameEn}. What day was yesterday?`;
      correctAnswer = yesterdayDay.nameHi;
    } else {
      const tomorrowIdx = (randIdx + 1) % 7;
      const tomorrowDay = days[tomorrowIdx];
      questionHi = `आज ${todayDay.nameHi} (${todayDay.nameEn}) है। कल (Tomorrow) कौन सा दिन होगा?`;
      questionEn = `Today is ${todayDay.nameEn}. What day will tomorrow be?`;
      correctAnswer = tomorrowDay.nameHi;
    }

    const wrongOptions = days.filter(d => d.nameHi !== correctAnswer).slice(0, 3).map(d => d.nameHi);
    const allOptions = [correctAnswer, ...wrongOptions].sort(() => Math.random() - 0.5);

    const quiz: CalendarQuiz = {
      questionHi,
      questionEn,
      correctAnswer,
      options: allOptions,
    };

    setCurrentQuiz(quiz);
    setSelectedAnswer(null);
    setFeedback(null);
    speechService.speak(questionHi, 'hi');
  };

  const handleSelectAnswer = (ans: string) => {
    if (!currentQuiz) return;
    setSelectedAnswer(ans);
    soundEffects.playPop();

    if (ans === currentQuiz.correctAnswer) {
      setFeedback('बहुत बढ़िया! बिल्कुल सही जवाब! ⭐');
      triggerCelebration();
      markItemCompleted('calendar', 'cal_quiz_' + Date.now(), 2);
      speechService.speak(`शाबाश! बिल्कुल सही जवाब! ${ans} ही सही दिन है! ⭐`, 'hi');
    } else {
      setFeedback(`गलत जवाब। सही उत्तर "${currentQuiz.correctAnswer}" है। एक बार फिर सोचो!`);
      soundEffects.playTryAgain();
      speechService.speak('गलत उत्तर। फिर से कोशिश करो!', 'hi');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#FFF5F5] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-rose-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-rose-100 hover:bg-rose-200 text-rose-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>📅 कैलेंडर और दिन-महीने</span>
            </h1>
            <p className="text-xs font-bold text-rose-700">
              सप्ताह के 7 दिन, 12 महीने और तारीखें!
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 py-2.5 bg-rose-50/70 border-b border-rose-100 flex gap-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => { setTab('days'); soundEffects.playPop(); }}
          className={`flex-1 py-2 px-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
            tab === 'days' ? 'bg-rose-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-rose-100/50'
          }`}
        >
          <span>7 दिन (Days)</span>
        </button>
        <button
          onClick={() => { setTab('months'); soundEffects.playPop(); }}
          className={`flex-1 py-2 px-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
            tab === 'months' ? 'bg-rose-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-rose-100/50'
          }`}
        >
          <span>12 महीने (Months)</span>
        </button>
        <button
          onClick={() => { setTab('quiz'); soundEffects.playPop(); setupNewQuiz(); }}
          className={`flex-1 py-2 px-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
            tab === 'quiz' ? 'bg-rose-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-rose-100/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>आज/कल प्रश्नोत्तरी</span>
        </button>
      </div>

      {/* Main Tab Views */}
      <div className="flex-1 p-4 overflow-y-auto max-w-2xl mx-auto w-full">
        {/* Days of Week Tab */}
        {tab === 'days' && (
          <div className="flex flex-col gap-3 pb-8">
            <p className="text-xs font-black text-slate-500">सप्ताह के 7 दिनों को सुनो और याद करो:</p>
            {DAYS_OF_WEEK.map((day, idx) => (
              <button
                key={day.id}
                onClick={() => {
                  soundEffects.playPop();
                  speechService.speak(`दिन ${idx + 1}: ${day.nameHi}, यानी ${day.nameEn}`, 'hi');
                }}
                className="p-4 bg-white rounded-3xl border-2 border-rose-100 shadow-kid hover:border-rose-300 flex items-center justify-between transition active:scale-98"
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl">{day.icon}</span>
                  <div className="text-left">
                    <h3 className="text-lg font-black text-slate-800">{day.nameHi}</h3>
                    <p className="text-xs font-bold text-slate-500">{day.nameEn} (Day {day.order})</p>
                  </div>
                </div>
                <div className="p-2.5 bg-rose-50 text-rose-700 rounded-2xl">
                  <Volume2 className="w-5 h-5" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Months of Year Tab */}
        {tab === 'months' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-8">
            {MONTHS_OF_YEAR.map((m, idx) => (
              <button
                key={m.id}
                onClick={() => {
                  soundEffects.playPop();
                  speechService.speak(`महीना ${idx + 1}: ${m.nameHi}, यानी ${m.nameEn}। इसमें ${m.days} दिन होते हैं। मौसम: ${m.season}`, 'hi');
                }}
                className="p-4 bg-white rounded-3xl border-2 border-rose-100 shadow-kid hover:border-rose-300 flex items-center justify-between transition active:scale-98 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{m.icon}</span>
                  <div>
                    <h3 className="text-base font-black text-slate-800">{m.nameHi} ({m.nameEn})</h3>
                    <p className="text-[11px] font-bold text-slate-500">{m.days} दिन • {m.season}</p>
                  </div>
                </div>
                <Volume2 className="w-4 h-4 text-rose-500" />
              </button>
            ))}
          </div>
        )}

        {/* Today/Yesterday/Tomorrow Quiz Tab */}
        {tab === 'quiz' && currentQuiz && (
          <div className="bg-white rounded-3xl p-5 shadow-kid border-2 border-rose-200 flex flex-col gap-4 text-center">
            <span className="text-5xl">📅</span>
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 flex items-center justify-between gap-3">
              <div className="text-left">
                <h3 className="text-lg font-black text-slate-800 leading-snug">
                  {currentQuiz.questionHi}
                </h3>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {currentQuiz.questionEn}
                </p>
              </div>
              <button
                onClick={() => speechService.speak(currentQuiz.questionHi, 'hi')}
                className="p-3 bg-yellow-400 text-slate-900 rounded-2xl active:scale-95 shadow-sm flex-shrink-0"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-black text-slate-500 text-left">सही दिन चुनो:</p>
            <div className="grid grid-cols-2 gap-3">
              {currentQuiz.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelectAnswer(opt)}
                  className={`py-4 px-3 rounded-2xl font-black text-base shadow-kid border-2 transition active:scale-95 ${
                    selectedAnswer === opt
                      ? opt === currentQuiz.correctAnswer
                        ? 'bg-emerald-500 text-white border-emerald-600'
                        : 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white text-slate-800 border-rose-200 hover:bg-rose-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`p-3 rounded-2xl text-xs font-black animate-pop ${
                feedback.includes('सही') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
              }`}>
                {feedback}
              </div>
            )}

            <button
              onClick={setupNewQuiz}
              className="mt-2 py-3.5 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95"
            >
              <RefreshCw className="w-5 h-5" />
              <span>नया प्रश्न (Next Question)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
