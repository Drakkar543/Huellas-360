import { useAppStore } from '../store/useAppStore';
import { PageHeader } from '../components/PageHeader';
import { BarChart3, Activity, Users, Star, Target, Trophy, AlertTriangle } from 'lucide-react';
import { calcFinal, scoreColor } from '../utils/scoring';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export function Dashboard() {
  const members = useAppStore((state) => state.members);
  
  if (!members.length) {
    return (
      <div className="animate-fade-in">
      <PageHeader 
        title="Dashboard General" 
        subtitle="Vista consolidada del semillero · Calculado en tiempo real" 
        color="brand-blue"
        icon={<BarChart3 size={32} />}
      />
        <div className="card text-center p-8 lg:p-12">
          <div className="text-4xl mb-3">📊</div>
          <div className="font-semibold mb-1">Sin datos registrados</div>
          <div className="text-[13px] text-muted">Ve al Panel de Administración para crear áreas y registrar personal.</div>
        </div>
      </div>
    );
  }

  const scores = members.map(m => ({ ...m, final: calcFinal(m) }));
  const evaluados = members.filter(m => m.evaluado);
  const avg = evaluados.length ? evaluados.reduce((a, m) => a + calcFinal(m), 0) / evaluados.length : 0;
  const countCoord = members.filter(m => m.role !== 'Miembro').length;

  const kpis = [
    { val: avg > 0 ? avg.toFixed(2) : '—', label: 'Promedio', color: 'text-orange-600 dark:text-orange-400', bg: 'bg-[#FFF4E5] dark:bg-[#332211]', icon: <Activity className="w-10 h-10" /> },
    { val: members.length, label: 'Miembros', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-[#EBF5FB] dark:bg-[#112233]', icon: <Users className="w-10 h-10" /> },
    { val: countCoord, label: 'Líderes', color: 'text-green-600 dark:text-green-400', bg: 'bg-[#E8F8F5] dark:bg-[#113322]', icon: <Target className="w-10 h-10" /> },
    { val: evaluados.length, label: 'Evaluados', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-[#FEF9E7] dark:bg-[#332A00]', icon: <Star className="w-10 h-10" /> },
  ];

  const sorted = [...scores].filter(m => m.evaluado).sort((a, b) => b.final - a.final);
  const top3 = sorted.slice(0, 3);
  const bot3 = [...sorted].reverse().slice(0, 3);
  const medals = ['🥇', '🥈', '🥉'];

  // Area bars calculations
  const areaList = [...new Set(members.map(m => m.area))];
  const areaAvgs = areaList.map(a => {
    const ms = scores.filter(m => m.area === a && m.evaluado);
    if (!ms.length) return { area: a, avg: 0, n: members.filter(m => m.area === a).length };
    return { area: a, avg: ms.reduce((s, m) => s + m.final, 0) / ms.length, n: members.filter(m => m.area === a).length };
  }).sort((a, b) => b.avg - a.avg);
  const areaColors = ['#C0392B', 'var(--color-brand-blue)', 'var(--color-brand-green)', 'var(--color-brand-yellow)', 'var(--color-brand-red)'];

  // Chart data
  const bins = [0, 0, 0, 0];
  evaluados.forEach(m => {
    const f = calcFinal(m);
    if (f < 2) bins[0]++;
    else if (f < 3) bins[1]++;
    else if (f < 4) bins[2]++;
    else bins[3]++;
  });

  return (
    <div className="animate-fade-in pb-10">
      <PageHeader 
        title="Dashboard General" 
        subtitle="Vista consolidada del semillero · Calculado en tiempo real" 
        color="brand-blue"
        icon={<BarChart3 size={32} />}
      />
      
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
        {kpis.map((k, i) => (
          <div key={i} className={`rounded-[32px] p-6 lg:p-8 flex flex-col items-center justify-center text-center transition-transform hover:-translate-y-1 duration-300 ${k.bg}`}>
            <div className={`mb-4 animate-float ${k.color} drop-shadow-sm`}>{k.icon}</div>
            <div className={`font-mono text-4xl lg:text-5xl font-black leading-none mb-2 ${k.color}`}>{k.val}</div>
            <div className={`text-[12px] font-black uppercase tracking-[0.15em] opacity-80 ${k.color}`}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Top/Bottom */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-8">
        <div className="card !bg-gradient-to-br from-[#fcfcfa] to-[#f4f6f8] dark:from-[#1E293B] dark:to-[#0F172A] !border-none">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-yellow-100 text-yellow-600 flex items-center justify-center animate-bounce shadow-[0_8px_20px_rgba(202,138,4,0.2)]"><Trophy size={30} className="drop-shadow-md"/></div>
            <div>
              <div className="text-[17px] font-black text-[var(--theme-txt)] tracking-tight">Podio de Excelencia</div>
              <div className="text-[13px] font-semibold text-[var(--theme-muted)]">Top 3 mayor puntaje final</div>
            </div>
          </div>
          <div className="space-y-3">
            {top3.length ? top3.map((m, i) => (
              <div key={m.id} className="bg-white dark:bg-white/5 rounded-2xl p-4 shadow-sm flex items-center justify-between hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-4">
                  <span className="text-2xl drop-shadow-sm">{medals[i]}</span>
                  <div>
                    <div className="text-[14px] font-bold text-[var(--theme-txt)]">{m.name}</div>
                    <div className="text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider">{m.area}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-black" style={{ color: scoreColor(m.final) }}>
                    {m.final.toFixed(2)}
                  </div>
                </div>
              </div>
            )) : <div className="text-center py-8 text-[var(--theme-muted)] text-[13px] font-semibold">Aún no hay evaluaciones</div>}
          </div>
        </div>
        
        <div className="card !bg-gradient-to-br from-[#fff4f4] to-[#ffeded] dark:from-[#3a2020] dark:to-[#1f0f0f] !border-none">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center animate-pulse-soft shadow-[0_8px_20px_rgba(220,38,38,0.2)]"><AlertTriangle size={30} className="drop-shadow-md"/></div>
            <div>
              <div className="text-[17px] font-black text-[var(--theme-txt)] tracking-tight">Zona de Riesgo</div>
              <div className="text-[13px] font-semibold text-[var(--theme-muted)]">Requieren seguimiento</div>
            </div>
          </div>
          <div className="space-y-3">
            {bot3.length ? bot3.map((m) => (
              <div key={m.id} className="bg-white dark:bg-white/5 rounded-2xl p-4 shadow-sm flex items-center justify-between hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">!</div>
                  <div>
                    <div className="text-[14px] font-bold text-[var(--theme-txt)]">{m.name}</div>
                    <div className="text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider">{m.area}</div>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <div className="font-mono text-lg font-black" style={{ color: scoreColor(m.final) }}>
                    {m.final.toFixed(2)}
                  </div>
                </div>
              </div>
            )) : <div className="text-center py-8 text-[var(--theme-muted)] text-[13px] font-semibold">Aún no hay evaluaciones</div>}
          </div>
        </div>
      </div>

      {/* Areas Bar */}
      <div className="card mb-6 !bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-blue-900/20 !border-none shadow-sm">
        <div className="text-[15px] font-black mb-1 text-[var(--theme-txt)] tracking-tight">Rendimiento comparativo por área</div>
        <div className="text-xs text-[var(--theme-muted)] font-medium mb-5">Promedio de nota final (escala 1–5) por área del semillero</div>
        <div className="space-y-3">
          {areaAvgs.length ? areaAvgs.map((a, i) => (
            <div key={a.area} className="flex items-center gap-3">
              <div className="w-[130px] text-[13px] font-medium text-right shrink-0 truncate" title={a.area}>{a.area}</div>
              <div className="flex-1 bg-[var(--theme-bdr)] rounded h-7 overflow-hidden">
                <div 
                  className="h-full flex items-center justify-end pr-2 transition-all duration-500 min-w-fit"
                  style={{ 
                    width: `${a.avg > 0 ? (a.avg / 5 * 100) : 0}%`, 
                    backgroundColor: areaColors[i % areaColors.length] 
                  }}
                >
                  {a.avg > 0 && <span className="text-xs font-semibold text-white font-mono">{a.avg.toFixed(2)}</span>}
                </div>
              </div>
              <div className="w-[70px] text-xs text-muted">{a.n} miembro{a.n !== 1 ? 's' : ''}</div>
            </div>
          )) : <div className="text-[13px] text-muted text-center py-5">Sin áreas creadas</div>}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="card md:col-span-3 !bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-900/20 !border-none shadow-sm">
          <div className="text-[15px] font-black mb-1 text-[var(--theme-txt)] tracking-tight">Distribución de puntajes finales</div>
          <div className="text-xs text-[var(--theme-muted)] font-medium mb-4">Todos los miembros del semillero</div>
          <div className="h-[220px]">
            <Bar 
              data={{
                labels: ['1.0–2.0', '2.0–3.0', '3.0–4.0', '4.0–5.0'],
                datasets: [{ 
                  data: bins, 
                  backgroundColor: ['#e74c3c', '#f39c12', '#3498db', '#27ae60'], 
                  borderRadius: 6 
                }]
              }}
              options={{ maintainAspectRatio: false, plugins: { legend: { display: false } },
                         scales: { y: { ticks: { stepSize: 1 } }, x: { grid: { display: false } } }
              }}
            />
          </div>
        </div>
        <div className="card md:col-span-2 !bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-900/20 !border-none shadow-sm">
          <div className="text-[15px] font-black mb-1 text-[var(--theme-txt)] tracking-tight">Participación en evaluación</div>
          <div className="text-xs text-[var(--theme-muted)] font-medium mb-4">Porcentaje de completitud 360°</div>
          <div className="h-[220px] relative flex items-center justify-center">
             <Doughnut 
              data={{
                labels: ['Evaluados', 'Pendientes'],
                datasets: [{ 
                  data: [evaluados.length, members.length - evaluados.length], 
                  backgroundColor: ['var(--theme-txt)', 'rgba(156, 163, 175, 0.2)'], borderWidth: 0 
                }]
              }}
              options={{ maintainAspectRatio: false, cutout: '72%', plugins: { legend: { display: false } } }}
             />
             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <div className="font-mono text-2xl font-semibold leading-none">{evaluados.length}/{members.length}</div>
               <div className="text-xs text-muted mt-1">evaluados</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
