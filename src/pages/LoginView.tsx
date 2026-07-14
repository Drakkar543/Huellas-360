import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Network, Lock, Mail, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function LoginView() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Sesión iniciada correctamente');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-indigo-950 p-4 relative overflow-hidden">
      {/* Decorative Blur Circles */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 dark:bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="w-full max-w-md bg-white/70 dark:bg-slate-900/70 backdrop-blur-3xl rounded-[40px] p-10 lg:p-12 shadow-2xl border border-white/50 dark:border-white/5 relative z-10 animate-fade-in text-center">
        
        <div className="w-20 h-20 bg-gradient-to-tr from-brand-blue to-blue-400 dark:from-blue-600 dark:to-blue-400 rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl mb-8 transform rotate-3">
          <Network size={40} className="drop-shadow-md -rotate-3" />
        </div>

        <h1 className="text-3xl font-black text-brand-blue dark:text-white mb-2 tracking-tight">Huellas 360°</h1>
        <p className="text-sm font-medium text-muted dark:text-slate-400 mb-8">Gestión Estratégica de Talento Humano</p>

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          
          <div>
            <label className="block text-[13px] font-bold text-text dark:text-slate-200 mb-2">Correo Electrónico</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted dark:text-slate-400" size={18} />
              <input
                type="email"
                required
                className="w-full bg-white dark:bg-slate-800 border border-border dark:border-slate-700 text-text dark:text-white rounded-[16px] pl-12 pr-4 py-3.5 text-sm outline-none focus:border-brand-blue dark:focus:border-blue-500 focus:ring-2 focus:ring-brand-blue/20 dark:focus:ring-blue-500/20 transition-all font-medium"
                placeholder="talento@semillero.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-bold text-text dark:text-slate-200 mb-2">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted dark:text-slate-400" size={18} />
              <input
                type="password"
                required
                className="w-full bg-white dark:bg-slate-800 border border-border dark:border-slate-700 text-text dark:text-white rounded-[16px] pl-12 pr-4 py-3.5 text-sm outline-none focus:border-brand-blue dark:focus:border-blue-500 focus:ring-2 focus:ring-brand-blue/20 dark:focus:ring-blue-500/20 transition-all font-medium"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-blue hover:bg-blue-800 dark:bg-brand-blue dark:hover:bg-blue-600 text-white font-bold py-3.5 rounded-[16px] mt-6 transition-all shadow-lg hover:shadow-brand-blue/30 active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : 'Acceder al Tablero'}
          </button>
        </form>

      </div>
    </div>
  );
}
