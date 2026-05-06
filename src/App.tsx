/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { Landing } from './components/auth/Landing';
import { Dashboard } from './components/game/Dashboard';
import { Quest } from './components/game/Quest';
import { Shop } from './components/shop/Shop';
import { Profile } from './components/profile/Profile';
import { BottomNav } from './components/layout/BottomNav';
import { Header } from './components/layout/Header';

export type Page = 'dashboard' | 'quest' | 'shop' | 'profile';

export interface UserStats {
  uid: string;
  displayName: string;
  streak: number;
  mana: number;
  maxMana: number;
  xp: number;
  coins: number;
  currentWorldId: string;
  currentLevelId: string;
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [activeLevelId, setActiveLevelId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setStats(null);
      return;
    }

    let statsChannel: any = null;

    async function fetchAndSubscribe() {
      try {
        const { data: statsData, error: statsError } = await supabase
          .from('user_stats')
          .select('*')
          .eq('id', user.id)
          .single();

        if (statsError && statsError.code === 'PGRST116') {
          // Stats not found, initialize new user
          const initialStats: UserStats = {
            uid: user.id,
            displayName: user.user_metadata?.display_name || 'Brave Knight',
            streak: 0,
            mana: 5,
            maxMana: 5,
            xp: 0,
            coins: 100,
            currentWorldId: 'world-1',
            currentLevelId: 'l1',
          };
          
          const { error: insertError } = await supabase
            .from('user_stats')
            .insert({
              id: user.id,
              display_name: initialStats.displayName,
              streak: initialStats.streak,
              mana: initialStats.mana,
              max_mana: initialStats.maxMana,
              xp: initialStats.xp,
              coins: initialStats.coins,
              current_world_id: initialStats.currentWorldId,
              current_level_id: initialStats.currentLevelId
            });

          if (insertError) throw insertError;
          setStats(initialStats);
        } else if (statsData) {
          setStats({
            uid: statsData.id,
            displayName: statsData.display_name,
            streak: statsData.streak,
            mana: statsData.mana,
            maxMana: statsData.max_mana,
            xp: statsData.xp,
            coins: statsData.coins,
            currentWorldId: statsData.current_world_id,
            currentLevelId: statsData.current_level_id
          });
        }

        // Set up Supabase real-time listener
        statsChannel = supabase
          .channel(`user_stats_sync:${user.id}`)
          .on('postgres_changes', { 
            event: 'UPDATE', 
            schema: 'public', 
            table: 'user_stats',
            filter: `id=eq.${user.id}`
          }, payload => {
            const updated = payload.new;
            setStats(curr => curr ? {
              ...curr,
              displayName: updated.display_name,
              streak: updated.streak,
              mana: updated.mana,
              maxMana: updated.max_mana,
              xp: updated.xp,
              coins: updated.coins,
              currentWorldId: updated.current_world_id,
              currentLevelId: updated.current_level_id
            } : null);
          })
          .subscribe();

      } catch (err) {
        console.error("Stats fetch/subscribe error:", err);
      }
    }

    fetchAndSubscribe();

    return () => {
      if (statsChannel) {
        supabase.removeChannel(statsChannel);
      }
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !stats) {
    return <Landing />;
  }

  const navigateToQuest = (levelId: string) => {
    setActiveLevelId(levelId);
    setCurrentPage('quest');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header stats={stats} onNavigate={setCurrentPage} />
      
      <main className="flex-1 overflow-y-auto pt-24 pb-32">
        {currentPage === 'dashboard' && <Dashboard stats={stats} onStartQuest={navigateToQuest} />}
        {currentPage === 'quest' && activeLevelId && (
          <Quest 
            levelId={activeLevelId} 
            stats={stats} 
            onExit={() => setCurrentPage('dashboard')} 
          />
        )}
        {currentPage === 'shop' && <Shop stats={stats} />}
        {currentPage === 'profile' && <Profile stats={stats} />}
      </main>

      {currentPage !== 'quest' && (
        <BottomNav currentPage={currentPage} onNavigate={setCurrentPage} />
      )}
    </div>
  );
}

