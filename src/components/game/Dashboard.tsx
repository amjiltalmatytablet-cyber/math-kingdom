import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Sparkles, ChevronRight, Lock, Map as MapIcon } from 'lucide-react';
import { getWelcomeMessage } from '../../lib/gemini';
import { cn } from '../../lib/utils';
import { WORLDS, World } from '../../data/worlds';
import type { UserStats } from '../../App';
import { useLanguage } from '../../lib/i18n';

interface DashboardProps {
  stats: UserStats;
  onStartQuest: (levelId: string) => void;
}

export function Dashboard({ stats, onStartQuest }: DashboardProps) {
  const { t, language } = useLanguage();
  const [welcome, setWelcome] = useState("Preparing your arrival...");
  const [currentWorld, setCurrentWorld] = useState<World>(
    WORLDS.find(w => w.id === stats.currentWorldId) || WORLDS[0]
  );
  
  useEffect(() => {
    const name = stats.displayName.split(' ')[0] || 'Knight';
    getWelcomeMessage(name).then(setWelcome);
  }, [stats.displayName]);

  const handleWorldChange = (world: World) => {
    const isWorldLocked = world.id === 'world-2' && stats.xp < 300; // Example: World 2 requires 300 XP
    if (!isWorldLocked || world.id === 'world-1') {
      setCurrentWorld(world);
    }
  };

  const currentLevelIndex = currentWorld.levels.findIndex(l => l.id === stats.currentLevelId);

  return (
    <div className="max-w-[1200px] mx-auto px-8 flex flex-col lg:flex-row gap-8 pb-24">
      {/* LEFT SIDE: Adventure Map */}
      <section className={cn(
        "flex-1 relative rounded-[3rem] border border-white/30 backdrop-blur-sm min-h-[700px] p-10 overflow-hidden transition-colors duration-1000 bg-white/20",
      )}>
        {/* World Selector Tabs */}
        <div className="flex gap-2 mb-10 overflow-x-auto pb-4 scrollbar-hide">
          {WORLDS.map((w) => {
            const isWorldLocked = w.id === 'world-2' && stats.xp < 300;
            return (
              <button
                key={w.id}
                onClick={() => handleWorldChange(w)}
                className={cn(
                  "px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap flex items-center gap-2",
                  currentWorld.id === w.id 
                    ? "bg-[#2D4F32] text-white shadow-xl scale-105" 
                    : "bg-white/40 text-[#2D4F32] hover:bg-white/60",
                  isWorldLocked && "opacity-50 cursor-not-allowed"
                )}
              >
                {isWorldLocked && <Lock size={12} />}
                {w.name[language]}
              </button>
            );
          })}
        </div>

        {/* World Header */}
        <div className="mb-12">
          <motion.div
            key={currentWorld.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-2"
          >
            <h2 className="text-5xl font-serif italic text-[#2D4F32]">{currentWorld.name[language]}</h2>
            <p className="text-[#5A6D5C] text-sm font-semibold tracking-widest uppercase opacity-70">
              {currentWorld.description[language]}
            </p>
          </motion.div>
        </div>

        <div className="relative min-h-[500px]">
          <div className="path-line opacity-20" />
          
          <div className="flex flex-col gap-20 py-8">
            {currentWorld.levels.map((level, index) => {
              const xOffset = Math.sin(index * 1.5) * 100;
              // Level is unlocked if:
              // 1. User has reached this level in sequence AND is in this world
              // 2. OR User has enough XP for this level
              const isWorldActive = currentWorld.id === stats.currentWorldId;
              const isUnlockedBySequence = isWorldActive && index <= (currentLevelIndex !== -1 ? currentLevelIndex : 0);
              const isUnlockedByXp = stats.xp >= level.minXp;
              
              const isLocked = !isUnlockedBySequence && !isUnlockedByXp;
              const isCompleted = (isWorldActive && index < currentLevelIndex) || stats.xp > level.minXp + 50;

              return (
                <div 
                  key={level.id} 
                  className="relative flex justify-center w-full"
                  style={{ transform: `translateX(${xOffset}px)` }}
                >
                  <div className="flex flex-col items-center group">
                    <motion.button
                      whileHover={!isLocked ? { scale: 1.15 } : {}}
                      whileTap={!isLocked ? { scale: 0.9 } : {}}
                      onClick={() => !isLocked && onStartQuest(level.id)}
                      className={cn(
                        "w-24 h-24 rounded-[2rem] border-[6px] flex items-center justify-center transition-all shadow-2xl z-20 relative",
                        isLocked 
                          ? "bg-slate-200 border-slate-300 text-slate-400 grayscale cursor-not-allowed"
                          : level.type === 'boss' 
                          ? "bg-[#2D4F32] border-emerald-400 text-white" 
                          : level.type === 'quiz'
                          ? "bg-emerald-100 border-white text-emerald-600"
                          : "bg-white border-emerald-100 text-[#2D4F32]"
                      )}
                    >
                      {isLocked ? (
                        <Lock size={32} />
                      ) : isCompleted ? (
                        <Sparkles size={32} className="text-yellow-500" />
                      ) : (
                        <span className="text-4xl font-black">{index + 1}</span>
                      )}

                      {/* Sparkle effect for active level */}
                      {!isLocked && !isCompleted && (
                        <motion.div 
                          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute inset-0 bg-emerald-400/20 blur-xl rounded-full"
                        />
                      )}
                    </motion.button>
                    
                    <p className={cn(
                      "mt-4 text-xs font-black uppercase tracking-widest transition-transform text-center",
                      isLocked ? "text-slate-400" : "text-[#2D4F32]"
                    )}>
                      {level.name[language]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT SIDE: Sidebar Widgets */}
      <aside className="w-full lg:w-[380px] flex flex-col gap-8">
        {/* Character Widget */}
        <div className="bg-white rounded-[3rem] p-8 shadow-xl border border-emerald-50 space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 text-9xl pointer-events-none">🛡️</div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-20 h-20 bg-[#FDF5E6] rounded-3xl flex items-center justify-center text-5xl border-2 border-emerald-100 shadow-inner">
               🏰
            </div>
            <div>
              <h3 className="font-serif italic text-[#2D4F32] text-2xl">{stats.displayName}</h3>
              <p className="text-[10px] text-[#5A6D5C] uppercase tracking-[0.3em] font-black">{t('xp')} {Math.floor(stats.xp / 100) + 1} Knight</p>
            </div>
          </div>
          <div className="space-y-4 relative z-10">
            <div className="flex justify-between text-[10px] font-black tracking-widest uppercase">
              <span className="text-[#5A6D5C]">Experience Point</span>
              <span className="text-emerald-700">{stats.xp % 100}%</span>
            </div>
            <div className="h-4 w-full bg-emerald-50 rounded-full overflow-hidden border border-emerald-100/50">
              <div 
                className="h-full bg-emerald-500 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.4)]" 
                style={{ width: `${stats.xp % 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Gemini Advice Widget */}
        <div className="bg-[#2D4F32] rounded-[3rem] p-10 shadow-2xl text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-[10rem] group-hover:scale-110 transition-transform font-serif italic shrink-0">S</div>
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center text-xs font-black">ORC</div>
            <span className="text-xs font-black uppercase tracking-[0.3em] text-emerald-200">{language === 'kk' ? 'Көріпкел шиыршығы' : "The Oracle's Scroll"}</span>
          </div>
          <p className="text-xl italic leading-relaxed text-emerald-50 relative z-10 mb-8 font-medium">
            "{welcome}"
          </p>
          <button 
            onClick={() => onStartQuest(currentWorld.levels[0].id)}
            className="w-full py-5 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black text-sm transition-all uppercase tracking-[0.2em] shadow-xl shadow-emerald-900/40 active:scale-95"
          >
            {language === 'kk' ? 'Кіру' : 'Enter'} {currentWorld.name[language]}
          </button>
        </div>

        {/* Achievement Preview */}
        <div className="bg-white/40 backdrop-blur-md rounded-[3rem] p-8 border border-white/50 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-xs uppercase tracking-widest text-[#2D4F32]">{language === 'kk' ? 'Соңғы трофейлер' : 'Latest Trophies'}</h3>
            <span className="text-[10px] text-emerald-700 font-bold uppercase underline cursor-pointer hover:text-emerald-500">{language === 'kk' ? 'Даңқ залы' : 'Hall of Fame'}</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-emerald-50 text-center shadow-sm hover:scale-105 transition-transform">
               <span className="text-3xl block mb-2">🏅</span>
               <span className="text-[10px] font-black block uppercase tracking-tighter">Pathfinder</span>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-emerald-50 text-center shadow-sm hover:scale-105 transition-transform opacity-40">
               <span className="text-3xl block mb-2">⚔️</span>
               <span className="text-[10px] font-black block uppercase tracking-tighter">Boss Slayer</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
