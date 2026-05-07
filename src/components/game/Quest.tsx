import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, ArrowRight, Sparkles, MessageCircleCode } from 'lucide-react';
import { getQuestHint } from '../../lib/gemini';
import { supabase } from '../../lib/supabase';
import type { UserStats } from '../../App';
import { cn } from '../../lib/utils';
import { generateQuestionSet } from '../../services/mathService';
import { WORLDS } from '../../data/worlds';
import { useLanguage } from '../../lib/i18n';

interface QuestProps {
  levelId: string;
  stats: UserStats;
  onExit: () => void;
}

export function Quest({ levelId, stats, onExit }: QuestProps) {
  const { t, language } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong', message: string } | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Generate questions based on level and world
  const questions = useMemo(() => {
    return generateQuestionSet(levelId, stats.currentWorldId, 5, language);
  }, [levelId, stats.currentWorldId, language]);

  const currentQuestion = questions[currentStep];
  const progress = (currentStep / questions.length) * 100;

  const handleCheck = async () => {
    if (!selectedAnswer) return;

    if (selectedAnswer === currentQuestion.answer) {
      setFeedback({ type: 'correct', message: language === 'kk' ? "Керемет! Сіз шындықты таптыңыз, Батыр." : "Glorious! You found the truth, Brave Knight." });
      
      // Award 10 XP per correct answer immediately
      try {
        const { error } = await supabase
          .from('user_stats')
          .update({
            xp: stats.xp + 10
          })
          .eq('id', stats.uid);
        if (error) throw error;
      } catch (e) {
        console.error("XP update failed:", e);
      }
    } else {
      setAiLoading(true);
      try {
        await supabase.from('mistakes').insert({
          user_id: stats.uid,
          level_id: levelId,
          world_id: stats.currentWorldId,
          question_id: currentQuestion.id,
          user_answer: selectedAnswer,
          correct_answer: currentQuestion.answer,
          type: currentQuestion.type,
          created_at: new Date().toISOString()
        });
      } catch (e) { console.error("Mistake logging error:", e); }

      const hint = await getQuestHint({
        question: currentQuestion.text,
        userAnswer: selectedAnswer
      });
      setAiLoading(false);
      setFeedback({ type: 'wrong', message: hint });

      try {
        const { error } = await supabase
          .from('user_stats')
          .update({
            mana: stats.mana - 1
          })
          .eq('id', stats.uid);
        if (error) throw error;
      } catch (e) {
        console.error("Mana update failed:", e);
      }
    }
  };

  const handleNext = async () => {
    if (feedback?.type === 'correct') {
      if (currentStep < questions.length - 1) {
        setCurrentStep(s => s + 1);
        setSelectedAnswer(null);
        setFeedback(null);
      } else {
        // Quest Complete!
        setIsFinished(true);
        try {
          const currentWorld = WORLDS.find(w => w.id === stats.currentWorldId);
          const levelIndex = currentWorld?.levels.findIndex(l => l.id === levelId) ?? -1;
          const isCurrentProgression = levelId === stats.currentLevelId;

          let nextLevelId = stats.currentLevelId;
          let nextWorldId = stats.currentWorldId;

          const totalXpAfterBonus = stats.xp + 50;

          if (isCurrentProgression && currentWorld && levelIndex !== -1) {
            // Standard progression (current level completed)
            if (levelIndex < currentWorld.levels.length - 1) {
              nextLevelId = currentWorld.levels[levelIndex + 1].id;
            } else {
              const worldIndex = WORLDS.findIndex(w => w.id === stats.currentWorldId);
              if (worldIndex < WORLDS.length - 1) {
                const nextWorld = WORLDS[worldIndex + 1];
                nextWorldId = nextWorld.id;
                nextLevelId = nextWorld.levels[0].id;
              }
            }
          }

          // XP-based override: If total XP >= 150, ensure next level is at least l4 (minXp 150)
          // or just generally allow the next level to be unlocked if requirements are met.
          // The current logic handles sequential unlocking. 
          // If the user wants 150 XP for "next level", they might mean a specific one.
          // In WORLDS data, l4 is minXp 150.

          const { error } = await supabase
            .from('user_stats')
            .update({
              xp: totalXpAfterBonus,
              coins: stats.coins + 25,
              current_level_id: nextLevelId,
              current_world_id: nextWorldId,
              streak: stats.streak + 1
            })
            .eq('id', stats.uid);

          if (error) throw error;

          // Log to Supabase
          try {
            await supabase.from('completed_quests').insert({
              user_id: stats.uid,
              level_id: levelId,
              xp_earned: 50,
              coins_earned: 25,
              created_at: new Date().toISOString()
            });
          } catch (se) { console.warn("Supabase log failed", se); }
        } catch (e) { console.error("Quest completion update failed:", e); }
      }
    } else {
      setSelectedAnswer(null);
      setFeedback(null);
    }
  };

  if (isFinished) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-8 py-20">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="p-10 bg-emerald-100 rounded-[3rem] inline-block shadow-inner relative">
          <Sparkles className="text-emerald-600" size={80} />
          <motion.div 
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-emerald-400/20 blur-xl rounded-full"
          />
        </motion.div>
        <div className="space-y-2">
          <h2 className="text-4xl font-serif italic text-[#2D4F32]">{language === 'kk' ? 'Патшалық Жеңісі!' : "Kingdom Victory!"}</h2>
          <p className="text-[#5A6D5C]">{language === 'kk' ? 'Сіз бұл квестті сәтті аяқтадыңыз.' : "You have successfully navigated the terrain."}</p>
        </div>
        <div className="flex justify-center gap-4">
          <div className="bg-white/60 px-6 py-3 rounded-2xl border border-emerald-100 flex items-center gap-2 shadow-sm">
            <span className="font-bold text-emerald-700">+50 XP</span>
          </div>
          <div className="bg-white/60 px-6 py-3 rounded-2xl border border-emerald-100 flex items-center gap-2 shadow-sm">
            <span className="font-bold text-yellow-600">+25 Gold</span>
          </div>
        </div>
        <button onClick={onExit} className="w-full bg-[#2D4F32] text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-[#1f3823] transition-colors uppercase tracking-widest">
          {t('continue')}
        </button>
      </div>
    );
  }

  if (stats.mana <= 0) {
    return (
      <div className="max-w-md mx-auto p-12 text-center space-y-8 bg-white/60 backdrop-blur rounded-[3rem] border border-white mt-12">
        <div className="p-8 bg-red-50 rounded-full inline-block">
           <X className="text-red-500" size={64} />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif italic text-[#2D4F32]">{language === 'kk' ? 'Күш сарқылды...' : 'Will Faltering...'}</h2>
          <p className="text-[#5A6D5C]">{language === 'kk' ? 'Сіздің манаңыз бітті. Демалыңыз немесе дүкеннен эликсир алыңыз.' : 'Your spirit is weary. Rest in the map or drink an elixir from the shop to regain your strength.'}</p>
        </div>
        <button onClick={onExit} className="w-full bg-slate-800 text-white py-4 rounded-2xl font-bold uppercase tracking-widest shadow-lg">
          {language === 'kk' ? 'Демалысқа шегіну' : 'Retreat to Rest'}
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-6 space-y-8 pb-40">
      <div className="flex items-center gap-4">
        <button onClick={onExit} className="text-[#5A6D5C] hover:text-[#2D4F32]"><X size={24} /></button>
        <div className="flex-1 h-3 bg-white/40 rounded-full overflow-hidden border border-white/50">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={currentQuestion.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          className="bg-white/80 backdrop-blur-md rounded-[3rem] p-10 border border-white shadow-xl space-y-10 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl pointer-events-none">📜</div>
          
          <div className="space-y-4 relative z-10">
            <span className="text-[10px] font-black text-emerald-600 tracking-[0.3em] uppercase">{language === 'kk' ? 'Ағымдағы мақсат' : 'Current Objective'}</span>
            <h2 className="text-3xl font-serif italic text-[#2D4F32] leading-tight max-w-[90%]">
              {currentQuestion.text}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
            {currentQuestion.options?.map((option) => (
              <button
                key={option}
                onClick={() => !feedback && setSelectedAnswer(option)}
                className={cn(
                  "p-5 rounded-2xl border-2 text-lg font-bold transition-all text-center",
                  selectedAnswer === option 
                    ? "border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-200" 
                    : "border-emerald-50 bg-white/50 hover:border-emerald-200 text-[#2D4F32]"
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-white/40 backdrop-blur-xl border-t border-white/50 z-40">
        <div className="max-w-2xl mx-auto">
          {!feedback ? (
            <button
              onClick={handleCheck}
              disabled={!selectedAnswer}
              className={cn(
                "w-full py-5 rounded-2xl font-black text-xl shadow-2xl transition-all uppercase tracking-[0.1em] transform active:scale-95",
                selectedAnswer 
                  ? "bg-[#2D4F32] text-white hover:bg-[#1f3823]" 
                  : "bg-emerald-100 text-emerald-300 cursor-not-allowed border border-emerald-200"
              )}
            >
              {language === 'kk' ? 'Шындықты тексеру' : 'Examine Truth'}
            </button>
          ) : (
            <motion.div 
              initial={{ y: 100 }} 
              animate={{ y: 0 }}
              className={cn(
                "w-full p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl",
                feedback.type === 'correct' ? "bg-emerald-600 text-white" : "bg-[#FDF5E6] border-2 border-orange-200"
              )}
            >
              <div className="flex items-center gap-6 text-left">
                <div className={cn("p-4 rounded-full shadow-inner", feedback.type === 'correct' ? "bg-white/20" : "bg-orange-500")}>
                  {feedback.type === 'correct' ? <Check className="text-white" size={32} /> : <MessageCircleCode className="text-white" size={32} />}
                </div>
                <div>
                  <h4 className={cn("font-black text-xl mb-1", feedback.type === 'correct' ? "text-emerald-50" : "text-orange-800 uppercase tracking-tighter")}>
                    {feedback.type === 'correct' ? (language === 'kk' ? "Керемет жаңалық!" : "Brilliant Discovery!") : (language === 'kk' ? "Ақылманның кеңесі..." : "The Sage Advises...")}
                  </h4>
                  <p className={cn("text-base leading-relaxed max-w-md italic", feedback.type === 'correct' ? "text-emerald-100" : "text-orange-700")}>
                    "{feedback.message}"
                  </p>
                </div>
              </div>
              <button
                onClick={handleNext}
                className={cn(
                  "px-10 py-5 rounded-2xl font-black flex items-center gap-3 shadow-xl transform hover:scale-105 active:scale-95 transition-all text-lg uppercase tracking-widest shrink-0",
                  feedback.type === 'correct' ? "bg-white text-emerald-700" : "bg-orange-500 text-white"
                )}
              >
                {feedback.type === 'correct' ? (language === 'kk' ? 'Алға' : "Forward") : (language === 'kk' ? 'Талдау' : "Reflect")}
                <ArrowRight size={24} />
              </button>
            </motion.div>
          )}
          {aiLoading && (
             <div className="flex items-center justify-center gap-3 mt-4 text-emerald-800/40 animate-pulse">
                <Sparkles size={16} />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] italic">Communing with Ancient Spirits...</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
