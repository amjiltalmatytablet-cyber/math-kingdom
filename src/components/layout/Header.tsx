import { Flame, Heart, Coins, Star, User } from 'lucide-react';
import { motion } from 'motion/react';
import type { UserStats, Page } from '../../App';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../lib/i18n';

interface HeaderProps {
  stats: UserStats;
  onNavigate: (page: Page) => void;
}

export function Header({ stats, onNavigate }: HeaderProps) {
  const { t, language } = useLanguage();
  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-8 py-4 flex items-center justify-between pointer-events-none">
      <div className="flex items-center gap-4 pointer-events-auto">
        <button 
          onClick={() => onNavigate('dashboard')}
          className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-emerald-100 transform hover:scale-110 transition-transform"
        >
          <span className="text-2xl">🏰</span>
        </button>
        <h1 className="text-[#2D4F32] font-bold text-xl tracking-tight uppercase hidden sm:block">{t('landingTitle')}</h1>
      </div>

      <div className="flex items-center gap-4 pointer-events-auto">
        {/* Streak */}
        <div className="bg-white/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/50 flex items-center gap-2 shadow-sm">
          <Flame className={cn("w-5 h-5", stats.streak > 0 ? "text-orange-500" : "text-slate-300")} />
          <span className="font-bold text-[#2D4F32]">{stats.streak} {language === 'kk' ? 'Күн' : 'Days'}</span>
        </div>

        {/* Mana */}
        <div className="bg-white/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/50 flex flex-col gap-1 shadow-sm w-32 hidden md:flex">
          <div className="flex justify-between text-[10px] uppercase font-bold text-blue-600 tracking-wider">
            <span>{t('mana')}</span>
            <span>{stats.mana} / {stats.maxMana}</span>
          </div>
          <div className="mana-bar">
            <div 
              className="mana-fill" 
              style={{ width: `${(stats.mana / stats.maxMana) * 100}%` }} 
            />
          </div>
        </div>

        {/* Coins */}
        <div className="bg-white/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/50 flex items-center gap-2 shadow-sm">
          <span className="text-yellow-600 text-lg">🪙</span>
          <span className="font-bold text-[#2D4F32]">{stats.coins.toLocaleString()}</span>
        </div>

        {/* XP/Level Info */}
        <div className="bg-[#2D4F32] px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg">
          <Star className="w-4 h-4 text-secondary fill-secondary" />
          <span className="text-xs font-black text-white">{stats.xp} XP</span>
        </div>
      </div>
    </header>
  );
}
