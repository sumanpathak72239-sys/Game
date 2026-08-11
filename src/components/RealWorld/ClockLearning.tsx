import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { speechService } from '../../common/SpeechService';
import { soundEffects } from '../../common/SoundEffects';
import { triggerCelebration } from '../../common/ConfettiEffect';
import { ArrowLeft, Volume2, RefreshCw, CheckCircle2, Clock as ClockIcon, Award, Play } from 'lucide-react';

export const ClockLearning: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { markItemCompleted, addStars } = useApp();

  // Mode: 'learn' | 'challenge' | 'quiz'
  const [mode, setMode] = useState<'challenge' | 'learn' | 'quiz'>('challenge');

  // Clock current state
  const [hour, setHour] = useState<number>(4);
  const [minute, setMinute] = useState<number>(0);

  // Challenge target state
  const [targetHour, setTargetHour] = useState<number>(4);
  const [targetMinute, setTargetMinute] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Quiz state
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [selectedQuizOption, setSelectedQuizOption] = useState<string | null>(null);

  const clockRef = useRef<SVGSVGElement | null>(null);

  // Format time helper
  const formatDigital = (h: number, m: number) => {
    const formattedH = h === 0 ? 12 : h;
    const formattedM = m < 10 ? `0${m}` : `${m}`;
    return `${formattedH}:${formattedM}`;
  };

  const getHindiTimeDescription = (h: number, m: number) => {
    if (m === 0) return `${h} बजे हैं`;
    if (m === 15) return `सवा ${h} (सवा पांच/सवा ${h})`;
    if (m === 30) return `साढ़े ${h} (${h}:30)`;
    if (m === 45) return `पौने ${h + 1 === 13 ? 1 : h + 1}`;
    return `${h} बजकर ${m} मिनट`;
  };

  // Generate new challenge
  const setupNewChallenge = () => {
    const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const minutes = [0, 15, 30, 45]; // easy kid-friendly 15-min intervals
    const newH = hours[Math.floor(Math.random() * hours.length)];
    const newM = minutes[Math.floor(Math.random() * minutes.length)];

    setTargetHour(newH);
    setTargetMinute(newM);
    setHour(12);
    setMinute(0);
    setFeedback(null);

    const question = `घड़ी में ${newH}:${newM < 10 ? '0' + newM : newM} का समय बनाओ।`;
    speechService.speak(question, 'hi');
  };

  // Generate new Quiz
  const setupNewQuiz = () => {
    const hours = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const minutes = [0, 15, 30, 45];
    const newH = hours[Math.floor(Math.random() * hours.length)];
    const newM = minutes[Math.floor(Math.random() * minutes.length)];

    setHour(newH);
    setMinute(newM);
    setSelectedQuizOption(null);
    setFeedback(null);

    const correctStr = formatDigital(newH, newM);
    const wrong1 = formatDigital((newH % 12) + 1, newM);
    const wrong2 = formatDigital(newH, (newM + 15) % 60);
    const wrong3 = formatDigital(newH > 1 ? newH - 1 : 12, newM);

    const options = Array.from(new Set([correctStr, wrong1, wrong2, wrong3])).slice(0, 4);
    setQuizOptions(options.sort(() => Math.random() - 0.5));

    speechService.speak('घड़ी देखो और बताओ कितना समय हुआ है?', 'hi');
  };

  useEffect(() => {
    if (mode === 'challenge') setupNewChallenge();
    else if (mode === 'quiz') setupNewQuiz();
  }, [mode]);

  // Adjust hands
  const changeHour = (delta: number) => {
    soundEffects.playTick();
    setHour(prev => {
      let next = prev + delta;
      if (next > 12) next = 1;
      if (next < 1) next = 12;
      return next;
    });
  };

  const changeMinute = (delta: number) => {
    soundEffects.playTick();
    setMinute(prev => {
      let next = prev + delta;
      if (next >= 60) next = 0;
      if (next < 0) next = 45;
      return next;
    });
  };

  // Verify challenge
  const checkChallenge = () => {
    if (hour === targetHour && minute === targetMinute) {
      setFeedback('बहुत बढ़िया! बिल्कुल सही समय बनाया है! ⭐⭐⭐');
      triggerCelebration();
      markItemCompleted('clock', 'clock_challenge_' + Date.now(), 2);
      speechService.speak('शाबाश! बहुत बढ़िया! बिल्कुल सही समय बनाया है। एक star तुम्हारा हुआ! ⭐', 'hi');
    } else {
      setFeedback(`अभी समय ${hour}:${minute < 10 ? '0' + minute : minute} है। हमें ${targetHour}:${targetMinute < 10 ? '0' + targetMinute : targetMinute} बनाना है।`);
      soundEffects.playTryAgain();
      speechService.speak('एक बार फिर कोशिश करो! सुइयों को सही जगह लाओ।', 'hi');
    }
  };

  // Handle quiz selection
  const handleQuizAnswer = (opt: string) => {
    setSelectedQuizOption(opt);
    const correct = formatDigital(hour, minute);

    if (opt === correct) {
      setFeedback('अरे वाह! बिल्कुल सही उत्तर! ⭐');
      triggerCelebration();
      markItemCompleted('clock', 'clock_quiz_' + Date.now(), 2);
      speechService.speak(`शाबाश! घड़ी में ठीक ${hour} बजकर ${minute} मिनट हुए हैं!`, 'hi');
    } else {
      setFeedback('गलत उत्तर। छोटी सुई घंटे की और बड़ी सुई मिनट की है। फिर चुनो!');
      soundEffects.playTryAgain();
      speechService.speak('गलत उत्तर। एक बार फिर ध्यान से देखो।', 'hi');
    }
  };

  // Calculate hand angles
  // Minute hand: 360 deg in 60 mins -> 6 deg per min
  const minuteAngle = minute * 6;
  // Hour hand: 360 deg in 12 hours -> 30 deg per hour + 0.5 deg per min
  const hourAngle = (hour % 12) * 30 + minute * 0.5;

  return (
    <div className="flex flex-col h-full bg-[#F0FDFA] select-none">
      {/* Header */}
      <div className="bg-white border-b-2 border-teal-100 px-4 py-3 flex items-center justify-between shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2.5 bg-teal-100 hover:bg-teal-200 text-teal-900 rounded-2xl transition active:scale-95 flex items-center gap-1 font-bold text-sm"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>पीछे</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-1.5">
              <span>🕐 घड़ी और समय (Clock & Time)</span>
            </h1>
            <p className="text-xs font-bold text-teal-700">
              घंटे, मिनट और समय देखना सीखो!
            </p>
          </div>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="px-4 py-2.5 bg-teal-50/70 border-b border-teal-100 flex gap-2">
        <button
          onClick={() => { setMode('challenge'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            mode === 'challenge' ? 'bg-teal-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-teal-100/50'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>समय बनाओ (Challenge)</span>
        </button>
        <button
          onClick={() => { setMode('quiz'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            mode === 'quiz' ? 'bg-teal-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-teal-100/50'
          }`}
        >
          <ClockIcon className="w-4 h-4" />
          <span>समय पहचानो (Quiz)</span>
        </button>
        <button
          onClick={() => { setMode('learn'); soundEffects.playPop(); }}
          className={`flex-1 py-2 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
            mode === 'learn' ? 'bg-teal-500 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-teal-100/50'
          }`}
        >
          <span>घड़ी सीखें</span>
        </button>
      </div>

      {/* Main Workspace */}
      <div className="flex-1 p-4 overflow-y-auto max-w-xl mx-auto w-full flex flex-col justify-between items-center">
        {/* Target Header Prompt in Challenge mode */}
        {mode === 'challenge' && (
          <div className="w-full bg-white p-4 rounded-3xl shadow-kid border-2 border-teal-200 text-center flex items-center justify-between gap-3 mb-3">
            <div className="text-left">
              <span className="text-xs font-bold text-teal-600">लक्ष्य समय (Target):</span>
              <h3 className="text-2xl font-black text-slate-800">
                घड़ी में {formatDigital(targetHour, targetMinute)} बनाओ
              </h3>
            </div>
            <button
              onClick={() => speechService.speak(`घड़ी में ${targetHour} बजकर ${targetMinute} मिनट का समय बनाओ।`, 'hi')}
              className="p-3 bg-yellow-400 text-slate-900 rounded-2xl shadow-sm active:scale-95"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* SVG Interactive Analog Clock */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-2 bg-white rounded-full p-4 shadow-xl border-8 border-teal-300 flex items-center justify-center">
          <svg
            ref={clockRef}
            viewBox="0 0 200 200"
            className="w-full h-full overflow-visible"
          >
            {/* Clock Face Background */}
            <circle cx="100" cy="100" r="95" fill="#FAFAFA" stroke="#E2E8F0" strokeWidth="3" />

            {/* 12 Hour Numbers */}
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num => {
              const angle = (num * 30 - 90) * (Math.PI / 180);
              const x = 100 + 72 * Math.cos(angle);
              const y = 100 + 72 * Math.sin(angle);
              return (
                <text
                  key={num}
                  x={x}
                  y={y + 6}
                  textAnchor="middle"
                  className="font-black text-slate-700 text-lg select-none"
                  fill="#1E293B"
                  fontSize="16"
                  fontWeight="bold"
                >
                  {num}
                </text>
              );
            })}

            {/* Hour Hand (Red / Thick / Short) */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="45"
              stroke="#EF4444"
              strokeWidth="7"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 100 100)`}
              className="transition-transform duration-300 ease-out"
            />

            {/* Minute Hand (Blue / Thinner / Long) */}
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="25"
              stroke="#3B82F6"
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${minuteAngle} 100 100)`}
              className="transition-transform duration-300 ease-out"
            />

            {/* Center Cap Nut */}
            <circle cx="100" cy="100" r="7" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        </div>

        {/* Digital Time Indicator Card */}
        <div className="flex items-center gap-3 my-2">
          <div className="bg-slate-900 text-emerald-400 font-mono text-3xl px-6 py-2 rounded-2xl font-black shadow-inner border-2 border-slate-700 tracking-wider">
            {formatDigital(hour, minute)}
          </div>
          <button
            onClick={() => speechService.speak(`घड़ी में ${getHindiTimeDescription(hour, minute)}`, 'hi')}
            className="p-2.5 bg-yellow-400 text-slate-900 rounded-2xl shadow-sm active:scale-95"
            title="Listen Time"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Challenge & Learn Hand Controls */}
        {mode !== 'quiz' && (
          <div className="w-full bg-white p-4 rounded-3xl shadow-kid border-2 border-teal-200 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              {/* Hour Control */}
              <div className="flex-1 bg-rose-50 p-2.5 rounded-2xl border border-rose-200 text-center">
                <span className="text-xs font-black text-rose-700 block mb-1">लाल सुई (घंटा)</span>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => changeHour(-1)}
                    className="w-8 h-8 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-xl active:scale-95 shadow-sm text-sm"
                  >
                    -
                  </button>
                  <span className="font-black text-slate-800 text-base">{hour}</span>
                  <button
                    onClick={() => changeHour(1)}
                    className="w-8 h-8 bg-rose-500 hover:bg-rose-600 text-white font-black rounded-xl active:scale-95 shadow-sm text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Minute Control */}
              <div className="flex-1 bg-blue-50 p-2.5 rounded-2xl border border-blue-200 text-center">
                <span className="text-xs font-black text-blue-700 block mb-1">नीली सुई (मिनट)</span>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => changeMinute(-15)}
                    className="w-8 h-8 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-xl active:scale-95 shadow-sm text-sm"
                  >
                    -
                  </button>
                  <span className="font-black text-slate-800 text-base">{minute}</span>
                  <button
                    onClick={() => changeMinute(15)}
                    className="w-8 h-8 bg-blue-500 hover:bg-blue-600 text-white font-black rounded-xl active:scale-95 shadow-sm text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {mode === 'challenge' && (
              <div className="flex gap-2 mt-1">
                <button
                  onClick={checkChallenge}
                  className="flex-[2] py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black rounded-2xl shadow-kid active:scale-95 flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>जाँचो (Submit) ⭐</span>
                </button>
                <button
                  onClick={setupNewChallenge}
                  className="flex-1 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl flex items-center justify-center gap-1 active:scale-95 text-xs"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>नया सवाल</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Quiz Answer Options */}
        {mode === 'quiz' && (
          <div className="w-full bg-white p-4 rounded-3xl shadow-kid border-2 border-teal-200 flex flex-col gap-3">
            <p className="text-xs font-black text-slate-500 text-center">घड़ी देखकर सही समय चुनो:</p>
            <div className="grid grid-cols-2 gap-3">
              {quizOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleQuizAnswer(opt)}
                  className={`py-3.5 px-4 rounded-2xl font-black text-lg shadow-kid border-2 transition active:scale-95 ${
                    selectedQuizOption === opt
                      ? opt === formatDigital(hour, minute)
                        ? 'bg-emerald-500 text-white border-emerald-600'
                        : 'bg-rose-500 text-white border-rose-600'
                      : 'bg-white text-slate-800 border-teal-200 hover:bg-teal-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              onClick={setupNewQuiz}
              className="mt-2 py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white font-black rounded-2xl shadow-kid flex items-center justify-center gap-2 active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>अगला सवाल (Next Question)</span>
            </button>
          </div>
        )}

        {/* Feedback message */}
        {feedback && (
          <div className={`mt-3 p-3.5 rounded-2xl text-xs font-black w-full text-center animate-pop ${
            feedback.includes('सही') || feedback.includes('बढ़िया') ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
          }`}>
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
};
