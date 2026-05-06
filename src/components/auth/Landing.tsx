import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { motion, AnimatePresence } from 'motion/react';
import { Sword, Shield, Sparkles, Wand2, Mail, Lock, User as UserIcon, LogIn, ChevronRight, UserPlus } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Landing() {
  const [mode, setMode] = useState<'landing' | 'login' | 'signup'>('landing');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    try {
      const { error: sbError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (sbError) throw sbError;
    } catch (err) {
      console.error("Login failed:", err);
      setError("Портал тұрақсыз. Кейінірек көріңіз.");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (mode === 'signup' && password !== confirmPassword) {
      setError("The magic keys do not match. Check your password repetition.");
      setLoading(false);
      return;
    }

    try {
      if (mode === 'signup') {
        const { error: sbError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: username,
            }
          }
        });

        if (sbError) throw sbError;
      } else {
        const { error: sbError } = await supabase.auth.signInWithPassword({ email, password });
        if (sbError) throw sbError;
      }
    } catch (err: any) {
      setError(err.message.includes('Invalid login credentials') 
        ? "This key does not fit the castle gates. Check your password." 
        : "The spell failed. Check your coordinates (email).");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0A0F1E] flex items-center justify-center p-6 font-sans">
      {/* Magic Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[140px]" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30" />
        
        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full"
              initial={{ 
                x: Math.random() * 100 + "%", 
                y: Math.random() * 100 + "%", 
                opacity: Math.random() 
              }}
              animate={{ 
                y: [null, "-20px", "20px"], 
                opacity: [0.2, 0.6, 0.2] 
              }}
              transition={{ 
                duration: 3 + Math.random() * 5, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              style={{ left: Math.random() * 100 + "%", top: Math.random() * 100 + "%" }}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'landing' ? (
          <motion.div 
            key="landing"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-10 glass max-w-2xl w-full rounded-[4rem] p-12 border border-white/10 shadow-2xl space-y-12 text-center backdrop-blur-xl"
          >
            <div className="space-y-6">
              <motion.div 
                animate={{ rotate: [0, 5, -5, 0], y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity }}
                className="w-24 h-24 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.3)] border-2 border-white/20"
              >
                <Sparkles className="text-white" size={48} />
              </motion.div>
              <div className="space-y-2">
                <h1 className="text-6xl font-serif italic text-white tracking-tight">Math Kingdom</h1>
                <p className="text-emerald-100/60 uppercase tracking-[0.4em] font-black text-xs">Knowledge & Magic</p>
              </div>
              <p className="text-blue-100/70 text-lg leading-relaxed max-w-md mx-auto italic font-medium">
                "Сенің саяхатың осы жерден басталады! Математика әлемінің құпияларын меңгеріп, ұлы данышпанға айнал."
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <button
                onClick={() => setMode('signup')}
                className="group relative h-20 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-white rounded-[2rem] font-black text-xl transition-all shadow-xl hover:shadow-orange-500/20 active:translate-y-1 border-b-8 border-orange-700 flex items-center justify-center gap-3 uppercase tracking-widest"
              >
                <UserPlus size={24} className="group-hover:scale-110 transition-transform" />
                Қатарға қосылу!
              </button>
              <button
                onClick={() => setMode('login')}
                className="h-20 bg-white/5 hover:bg-white/10 text-white rounded-[2rem] font-black text-xl border border-white/10 transition-all flex items-center justify-center gap-3 uppercase tracking-widest backdrop-blur-md"
              >
                <LogIn size={24} />
                Қамалға кіру
              </button>
            </div>
            
            <button 
              onClick={handleGoogleLogin}
              className="w-full h-16 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl font-bold flex items-center justify-center gap-3 transition-colors"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 grayscale" />
              Google арқылы кіру
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="auth"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="relative z-10 glass max-w-[450px] w-full rounded-[3rem] p-10 border border-yellow-500/20 shadow-2xl space-y-8 backdrop-blur-2xl"
          >
            <button 
              onClick={() => setMode('landing')}
              className="text-yellow-400 hover:text-yellow-300 text-xs font-black uppercase tracking-widest flex items-center gap-1 group"
            >
              <ChevronRight size={14} className="rotate-180 group-hover:-translate-x-1 transition-transform" /> Артқа
            </button>

            <div className="flex justify-between items-end">
              <div className="space-y-2">
                <h2 className="text-3xl font-serif italic text-white">
                  {mode === 'signup' ? 'Батырлар тізімі' : 'Қамал есігі'}
                </h2>
                <p className="text-blue-100/50 text-sm italic">
                  {mode === 'signup' ? '"Сенің есімің тарихта қалады."' : '"Қош келдің, Батыр!"'}
                </p>
              </div>
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-3xl border border-white/10">
                {mode === 'signup' ? '⚔️' : '🏰'}
              </div>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <AnimatePresence>
                {mode === 'signup' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-1"
                  >
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400/50" size={18} />
                      <input 
                        type="text" 
                        placeholder="Сенің есімің (лақап атың)"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-yellow-500/50 focus:outline-none transition-colors"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-1">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400/50" size={18} />
                  <input 
                    type="email" 
                    placeholder="Сиқырлы поштаң"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-yellow-500/50 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400/50" size={18} />
                  <input 
                    type="password" 
                    placeholder="Сиқырлы кілт (Password)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-yellow-500/50 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <AnimatePresence>
                {mode === 'signup' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-1"
                  >
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-400/50" size={18} />
                      <input 
                        type="password" 
                        placeholder="Кілтті қайтала"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-yellow-500/50 focus:outline-none transition-colors"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-xs font-bold bg-red-400/10 p-3 rounded-xl border border-red-400/20 italic"
                >
                  "{error}"
                </motion.p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-16 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl hover:shadow-orange-500/20 active:translate-y-1 border-b-8 border-orange-700 transition-all text-sm relative overflow-hidden"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                ) : (
                  <span>{mode === 'signup' ? 'Тіркелу' : 'Саяхатты жалғастыру'}</span>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-white/30">
              {mode === 'signup' ? 'Тіркеліп қойдың ба?' : 'Аккаунтың жоқ па?'}
              <button 
                onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
                className="ml-2 text-yellow-400 font-bold hover:underline"
              >
                {mode === 'signup' ? 'Кіру' : 'Тіркелу'}
              </button>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
