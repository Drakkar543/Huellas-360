import { LayoutDashboard, Users, User, Settings, ClipboardList, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import LogoLight from '../assets/LogoHuellas.png';
import LogoDark from '../assets/LogoHuellas-BlancoNegro.png';

export function Sidebar({ activePage, setActivePage }: { activePage: string, setActivePage: (p: string) => void }) {
  const { theme, setTheme } = useAppStore();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, group: 'Visualización' },
    { id: 'areas', label: 'Vista por Área', icon: <Users size={20} />, group: 'Visualización' },
    { id: 'individual', label: 'Vista Individual', icon: <User size={20} />, group: 'Visualización' },
    { id: 'admin', label: 'Administración', icon: <Settings size={20} />, group: 'Gestión' },
    { id: 'evaluacion', label: 'Evaluación 360', icon: <ClipboardList size={20} />, group: 'Gestión' },
  ];

  return (
    <aside className="fixed left-4 md:left-6 top-4 md:top-6 bottom-4 md:bottom-6 w-[250px] bg-[#0F172A] rounded-[40px] p-5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.2)] flex flex-col z-20 overflow-hidden border border-white/5">
      <div className="flex flex-col items-center gap-3 mb-8 px-3 mt-4 select-none">
        <div className="w-20 h-20 bg-white/10 rounded-[22px] flex items-center justify-center p-2.5 shrink-0 backdrop-blur-md shadow-xl border border-white/10 transition-transform hover:scale-105 duration-300">
           <img src={theme === 'dark' ? LogoDark : LogoLight} alt="Huellas Industriales" className="w-full h-full object-contain drop-shadow-md" />
        </div>
        <div className="text-center mt-2">
          <div className="font-extrabold text-[16px] leading-tight tracking-[0.02em] uppercase text-white/95">Huellas</div>
          <div className="font-bold text-[11px] leading-tight tracking-[0.1em] text-[#E03030] uppercase mt-1">App 360</div>
        </div>
      </div>
      
      <nav className="flex-1 space-y-8 overflow-y-auto pr-2 custom-scroll">
        {['Visualización', 'Gestión'].map(group => (
          <div key={group}>
            <div className="text-[10px] font-extrabold text-white/30 uppercase tracking-widest pl-4 mb-3">{group}</div>
            <div className="space-y-1.5">
              {navItems.filter(i => i.group === group).map(item => {
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    className={`nav-btn w-full flex items-center gap-3.5 px-4 py-3.5 rounded-[20px] transition-all text-[13.5px] ${
                      active 
                        ? 'bg-white text-[#0F172A] font-bold shadow-[0_4px_20px_rgba(255,255,255,0.15)] scale-[1.02]' 
                        : 'text-white/60 hover:bg-white/10 hover:text-white font-medium hover:scale-[1.02]'
                    }`}
                  >
                    <span className={active ? 'text-[#1756A9]' : 'text-white/60'}>{item.icon}</span>
                    {item.label}
                    {active && <span className="ml-auto w-2 h-2 rounded-full bg-[#1756A9] drop-shadow-sm"></span>}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
      
      <div className="mt-4 pt-5 border-t border-white/10 px-2 flex items-center justify-between">
         <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Modo Visual</span>
         <button 
           onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
           className="bg-white/10 hover:bg-white/20 text-white p-2.5 rounded-[12px] transition-all hover:scale-105 active:scale-95 flex items-center justify-center shrink-0"
         >
           {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
         </button>
      </div>
    </aside>
  );
}
