import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, TrendingUp, Sparkles, Brain, History, Globe } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { UserStats } from '../../App';
import { getProfileAnalysis } from '../../lib/gemini';
import { supabase } from '../../lib/supabase';
import { useLanguage } from '../../lib/i18n';
import { cn } from '../../lib/utils';

const MOCK_CHART_DATA = [
  { day: 'Mon', xp: 120 },
  { day: 'Tue', xp: 300 },
  { day: 'Wed', xp: 250 },
  { day: 'Thu', xp: 450 },
  { day: 'Fri', xp: 600 },
  { day: 'Sat', xp: 550 },
  { day: 'Sun', xp: 800 },
];

interface ProfileProps {
  stats: UserStats;
}

export function Profile({ stats }: ProfileProps) {
  const { t, language, setLanguage } = useLanguage();
  const [analysis, setAnalysis] = useState("The scrolls are being decoded...");
  const [mistakes, setMistakes] = useState<{ type: string, count: number }[]>([]);

  useEffect(() => {
    // Fetch mistakes for analysis
    const fetchMistakes = async () => {
      const { data, error } = await supabase
        .from('mistakes')
        .select('*')
        .eq('user_id', stats.uid)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (error) {
        console.error("Fetch mistakes error:", error);
        return;
      }
      
      // Simple aggregation
      const agg = data && data.length > 0 ? [{ type: 'Calculation', count: data.length }] : [];
      setMistakes(agg);
      
      const analysisText = await getProfileAnalysis({ mistakes: agg, xp: stats.xp });
      setAnalysis(analysisText);
    };

    fetchMistakes();
  }, [stats.uid, stats.xp]);

  return (
    <div className="max-w-6xl mx-auto px-8 space-y-12 py-10">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row gap-10 items-center bg-[#2D4F32] text-white p-12 rounded-[3.5rem] relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-emerald-500/10 rounded-full -mr-64 -mt-64 blur-3xl" />
        
        <div className="w-32 h-32 bg-white/10 backdrop-blur rounded-[2.5rem] flex items-center justify-center text-5xl font-black shadow-inner shrink-0 border border-white/10">
          {stats.displayName[0]}
        </div>
        
        <div className="text-center md:text-left space-y-4 relative z-10">
          <div className="space-y-1">
             <span className="text-[10px] font-black tracking-[0.5em] uppercase text-emerald-300/60">{language === 'kk' ? 'Патшалық батыры' : 'Knight of the Realm'}</span>
             <h2 className="text-5xl font-serif italic tracking-tight">{stats.displayName}</h2>
          </div>
          <div className="flex flex-wrap justify-center md:justify-start gap-6">
            <div className="flex items-center gap-2 text-emerald-100/70 font-bold text-sm">
              <Trophy size={18} className="text-secondary" />
              <span>Rank: {language === 'kk' ? 'Математика зерттеушісі' : 'Math Explorer'}</span>
            </div>
          </div>
        </div>

        {/* Language Selection in Profile */}
        <div className="absolute top-8 right-8 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-white/50 mb-2">
            <Globe size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">{t('language')}</span>
          </div>
          <div className="flex gap-2">
            {['en', 'kk'].map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang as any)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-black uppercase transition-all backdrop-blur-md border",
                  language === lang 
                    ? "bg-white text-[#2D4F32] border-white shadow-xl shadow-white/10" 
                    : "bg-white/5 text-white/50 border-white/10 hover:bg-white/10"
                )}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Weekly Progress Chart */}
        <div className="bg-white/40 backdrop-blur rounded-[3rem] p-10 lg:col-span-2 border border-white/50 space-y-10 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
               <h3 className="text-2xl font-serif italic text-[#2D4F32] flex items-center gap-3">
                 <TrendingUp size={24} className="text-emerald-500" />
                 {language === 'kk' ? 'Даму траекториясы' : 'Growth Trajectory'}
               </h3>
               <p className="text-xs text-[#5A6D5C] font-bold uppercase tracking-widest">{language === 'kk' ? 'Уақыт бойынша машықтану' : 'Experience mastery over time'}</p>
            </div>
            <div className="bg-emerald-50 px-4 py-2 rounded-xl">
               <span className="text-sm font-black text-emerald-700 uppercase tracking-tighter">Total XP: {stats.xp}</span>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_CHART_DATA}>
                <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#d1e7d3" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#5A6D5C', fontSize: 13, fontWeight: 'bold' }} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '24px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    backgroundColor: '#fff',
                    padding: '16px'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="xp" 
                  stroke="#10b981" 
                  strokeWidth={6} 
                  dot={{ fill: '#2D4F32', strokeWidth: 4, r: 6, stroke: '#fff' }}
                  activeDot={{ r: 10, strokeWidth: 0, fill: '#10b981' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Analysis Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#2D4F32] rounded-[3rem] p-10 space-y-8 relative overflow-hidden"
        >
          <div className="absolute -bottom-10 -right-10 text-[12rem] text-white/5 font-serif italic">Sage</div>
          
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-3 text-emerald-300">
              <Brain size={32} />
              <h3 className="text-xl font-black uppercase tracking-widest">{t('learningAnalysis')}</h3>
            </div>
            <p className="text-emerald-50 text-lg italic leading-relaxed font-medium">
              "{analysis}"
            </p>
          </div>

          <div className="pt-8 border-t border-white/10 space-y-6 relative z-10">
            <h4 className="font-black text-xs text-white/50 uppercase tracking-[0.3em]">{language === 'kk' ? 'Шеберлік үйлесімі' : 'Skill Attunement'}</h4>
            <div className="space-y-3">
               {mistakes.length > 0 ? (
                 mistakes.map(m => (
                    <div key={m.type} className="flex items-center justify-between bg-white/5 px-4 py-3 rounded-2xl border border-white/50">
                       <span className="text-white font-bold">{m.type}</span>
                       <span className="text-red-400 font-black text-xs uppercase tracking-tighter">{m.count} {language === 'kk' ? 'Қателіктер' : 'Blunders'}</span>
                    </div>
                 ))
               ) : (
                 <p className="text-xs text-emerald-200/40 italic">{language === 'kk' ? 'Сіздің логикаңыз керемет!' : 'Your logic is unflappable, explorer.'}</p>
               )}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-12">
        {['Pathfinder', 'Gold Hoarder', 'Number Sage', 'Guardian'].map((title, i) => (
          <div key={title} className="bg-white/40 backdrop-blur rounded-3xl p-8 flex flex-col items-center justify-center text-center gap-4 group hover:bg-[#2D4F32] hover:scale-105 transition-all cursor-pointer border border-white shadow-sm">
            <div className="p-4 bg-emerald-100 rounded-2xl group-hover:bg-emerald-500 transition-colors shadow-inner">
               <Sparkles className="text-emerald-600 group-hover:text-white" size={32} />
            </div>
            <span className="text-sm font-black text-[#2D4F32] group-hover:text-white uppercase tracking-widest">{title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
