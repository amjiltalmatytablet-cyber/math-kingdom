import React from 'react';
import { ShoppingBag, Zap, Shield, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import type { UserStats } from '../../App';
import { supabase } from '../../lib/supabase';
import { cn } from '../../lib/utils';

interface Item {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: React.ReactNode;
  color: string;
  effect: () => void;
}

interface ShopProps {
  stats: UserStats;
}

export function Shop({ stats }: ShopProps) {
  const handlePurchase = async (itemId: string, price: number, action: () => Promise<void>) => {
    if (stats.coins < price) return;
    
    try {
      await action();
    } catch (error) {
      console.error("Purchase failed:", error);
    }
  };

  const items: Item[] = [
    { 
      id: 'mana-potion', 
      name: 'Mana Elixir', 
      description: 'Restores the spirit of a tired knight (+1 Heart).', 
      price: 50, 
      color: 'bg-emerald-500',
      icon: <Zap size={24} />,
      effect: () => handlePurchase('mana-potion', 50, async () => {
        if (stats.mana < stats.maxMana) {
          const { error } = await supabase
            .from('user_stats')
            .update({ 
              coins: stats.coins - 50, 
              mana: stats.mana + 1 
            })
            .eq('id', stats.uid);
          if (error) throw error;
        }
      })
    },
    { 
      id: 'shield', 
      name: 'Oak Shield', 
      description: 'Permanent increase to your maximum health.', 
      price: 500, 
      color: 'bg-emerald-800',
      icon: <Shield size={24} />,
      effect: () => handlePurchase('shield', 500, async () => {
        const { error } = await supabase
          .from('user_stats')
          .update({ 
            coins: stats.coins - 500, 
            max_mana: stats.maxMana + 1,
            mana: stats.mana + 1
          })
          .eq('id', stats.uid);
        if (error) throw error;
      })
    },
    { 
      id: 'skin-knight', 
      name: 'Altyn Adam', 
      description: 'The golden armor of legendary Kazakh kings.', 
      price: 800, 
      color: 'bg-yellow-500',
      icon: <Sparkles size={24} />,
      effect: () => handlePurchase('skin-knight', 800, async () => {
        const { error } = await supabase
          .from('user_stats')
          .update({ coins: stats.coins - 800 })
          .eq('id', stats.uid);
        if (error) throw error;
      })
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-8 space-y-12 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
                <ShoppingBag size={20} />
             </div>
             <span className="text-[10px] font-black tracking-[0.4em] uppercase text-emerald-700">Mercantile District</span>
          </div>
          <h2 className="text-5xl font-serif italic text-[#2D4F32]">Alchemist's Haven</h2>
          <p className="text-[#5A6D5C] max-w-lg">Acquire magical relics and ancient elixirs to aid you in your quest for mathematical mastery.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {items.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ y: -8 }}
            className="group glass rounded-[2.5rem] p-8 flex flex-col justify-between space-y-6 relative overflow-hidden"
          >
            <div className={cn("absolute right-0 top-0 w-32 h-32 opacity-5 rounded-full -mr-12 -mt-12 group-hover:scale-125 transition-transform", item.color)} />
            
            <div className="space-y-6 relative z-10">
              <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg", item.color)}>
                {item.icon}
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-[#2D4F32]">{item.name}</h3>
                <p className="text-[#5A6D5C] text-sm leading-relaxed">{item.description}</p>
              </div>
            </div>

            <button
              onClick={item.effect}
              disabled={stats.coins < item.price || (item.id === 'mana-potion' && stats.mana >= stats.maxMana)}
              className={cn(
                "w-full py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-sm shadow-xl",
                stats.coins >= item.price && !(item.id === 'mana-potion' && stats.mana >= stats.maxMana)
                  ? "bg-[#2D4F32] text-white hover:bg-[#1f3823]" 
                  : "bg-emerald-50 text-emerald-200 cursor-not-allowed border border-emerald-100"
              )}
            >
              {item.id === 'mana-potion' && stats.mana >= stats.maxMana ? (
                <span>Full Energy</span>
              ) : (
                <>
                  <span className="text-yellow-400">🪙</span>
                  <span>{item.price}</span>
                  <span className="opacity-40 ml-1">Trade</span>
                </>
              )}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
