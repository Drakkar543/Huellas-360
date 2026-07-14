import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PageHeader } from '../components/PageHeader';
import { UserCircle2, Search } from 'lucide-react';
import { calcFinal, calcQuant, calcQual, scoreColor, scoreLabel, roleBadgeClass, getCriteria } from '../utils/scoring';
import { Radar } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export function IndividualView() {
  const members = useAppStore((state) => state.members);
  const [selectedId, setSelectedId] = useState<string>('');

  if (!members.length) {
    return (
      <div className="animate-fade-in pb-10">
        <PageHeader 
          title="Vista Individual" 
          subtitle="Perfil de desempeño detallado de cada miembro" 
          color="brand-yellow"
          icon={<UserCircle2 size={32} />}
        />
        <div className="card text-center p-8 lg:p-12">
          <div className="text-4xl mb-3">👤</div>
          <div className="font-semibold mb-1">Sin personal registrado</div>
          <div className="text-[13px] text-muted">Agrega miembros desde el Panel de Administración.</div>
        </div>
      </div>
    );
  }

  const m = members.find(x => x.id === selectedId);

  return (
    <div className="animate-fade-in pb-10">
      <PageHeader 
        title="Vista Individual" 
        subtitle="Perfil de desempeño detallado de cada miembro" 
        color="brand-yellow"
        icon={<UserCircle2 size={32} />}
      />
      
      <div className="mb-6 max-w-sm">
        <label className="form-label">Seleccionar Miembro</label>
        <select 
          className="w-full p-2.5 border border-[var(--theme-bdr)] rounded-lg text-sm bg-surface outline-none focus:border-[#999] transition-colors"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          <option value="">— Seleccionar —</option>
          {members.map(x => (
            <option key={x.id} value={x.id}>{x.name} ({x.area})</option>
          ))}
        </select>
      </div>

      {!m ? (
        <div className="card text-center p-14 lg:p-24 flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-900/20 border-none shadow-inner overflow-hidden relative">
           <div className="relative mb-8 animate-float">
             <div className="w-48 h-48 bg-indigo-400/20 rounded-[40px] rotate-45 absolute -top-4 -left-4 mix-blend-multiply dark:mix-blend-lighten filter blur-2xl"></div>
             <div className="w-40 h-40 bg-purple-400/20 rounded-full absolute -bottom-8 -right-8 mix-blend-multiply dark:mix-blend-lighten filter blur-2xl animate-pulse-soft"></div>
             <div className="relative bg-white dark:bg-[#1E293B] w-32 h-32 rounded-[32px] shadow-2xl flex items-center justify-center border border-white/50 dark:border-white/10 z-10 hover:scale-105 transition-transform">
                <Search size={56} className="text-indigo-500 opacity-90" />
             </div>
           </div>
           <h3 className="text-3xl font-black text-[var(--theme-txt)] mb-3 tracking-tight z-10">Descubre el talento</h3>
           <p className="text-[var(--theme-muted)] text-[16px] max-w-sm leading-relaxed z-10 font-bold">Selecciona el perfil de un integrante arriba para visualizar todas sus estadísticas al instante.</p>
        </div>
      ) : !m.evaluado ? (
        <div className="card text-center py-16 flex flex-col items-center bg-white dark:bg-[#1E293B]">
          <div className="w-24 h-24 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center text-4xl mb-6">📋</div>
          <div className="text-2xl font-black text-[var(--theme-txt)] mb-2">{m.name}</div>
          <div className="text-[14px] font-bold text-[var(--theme-muted)] mb-6 uppercase tracking-wider">{m.area} · {m.role}</div>
          <div className="inline-flex bg-brand-blue/10 text-brand-blue font-bold px-6 py-4 rounded-[20px] text-[14px] shadow-sm">
            Este miembro aún no tiene evaluación registrada. Ve a <strong className="mx-1.5">Captura de Evaluaciones</strong> para ingresarla.
          </div>
        </div>
      ) : (() => {
        const final = calcFinal(m);
        const quant = calcQuant(m);
        const qual = calcQual(m);
        const crit = getCriteria(m.role);
        const sl = scoreLabel(final);
        const col = scoreColor(final);
        const liderVals = crit.map(c => m.qual.lider[c.id] || 1);
        const paresVals = crit.map(c => m.qual.pares[c.id] || 1);
        const autoVals = crit.map(c => m.qual.auto[c.id] || 1);

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="card !bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-900/20 !border-none shadow-sm">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-full bg-[var(--theme-txt)] flex items-center justify-center text-xl font-semibold text-white shrink-0">
                    {m.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-base font-semibold">{m.name}</div>
                    <div className="text-[13px] text-muted mt-0.5">{m.area} · <span className={`ml-1 ${roleBadgeClass(m.role)} text-[10px] px-2 py-0.5 rounded-full`}>{m.role}</span></div>
                    {m.email && <div className="text-[12px] text-muted mt-1">{m.email}</div>}
                    {m.periodo && <div className="text-[12px] text-muted mt-0.5">Periodo: {m.periodo}</div>}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-5">
                  <div className="bg-white/60 dark:bg-[#0F172A]/40 rounded-lg p-3 text-center shadow-sm">
                    <div className="font-mono text-xl font-semibold text-[var(--theme-txt)]">{m.asist}%</div>
                    <div className="text-[11px] text-[var(--theme-muted)] mt-0.5 font-medium">Asistencia</div>
                  </div>
                  <div className="bg-white/60 dark:bg-[#0F172A]/40 rounded-lg p-3 text-center shadow-sm">
                    <div className="font-mono text-xl font-semibold text-[var(--theme-txt)]">{m.entr}%</div>
                    <div className="text-[11px] text-[var(--theme-muted)] mt-0.5 font-medium">Tareas a tiempo</div>
                  </div>
                  <div className="bg-white/60 dark:bg-[#0F172A]/40 rounded-lg p-3 text-center shadow-sm">
                    <div className="font-mono text-xl font-semibold text-[var(--theme-txt)]">{m.aportes}</div>
                    <div className="text-[11px] text-[var(--theme-muted)] mt-0.5 font-medium">Aportes</div>
                  </div>
                </div>

                <div className="border-t border-[var(--theme-bdr)] pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] font-semibold">Nota Final</span>
                    <span className="font-mono text-3xl font-semibold" style={{ color: col }}>{final.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted">Cuantitativo (60%): <span className="font-mono font-semibold text-[var(--color-brand-blue)]">{quant.toFixed(2)}</span></div>
                      <div className="text-xs text-muted">Cualitativo (40%): <span className="font-mono font-semibold text-[var(--color-brand-red)]">{qual.toFixed(2)}</span></div>
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${sl.cls}`}>{sl.label}</span>
                  </div>
                </div>
              </div>

              <div className="card !bg-gradient-to-br from-purple-50 to-fuchsia-50 dark:from-purple-950/20 dark:to-fuchsia-900/20 !border-none shadow-sm">
                <div className="text-[15px] font-black mb-2 text-[var(--theme-txt)] tracking-tight">Evaluación 360° por criterio</div>
                <div className="flex flex-wrap gap-3 mb-3 text-[11px]">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#C0392B]"></span>Líder</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[var(--color-brand-blue)]"></span>Pares</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[var(--color-brand-green)]"></span>Autoevaluación</span>
                </div>
                <div className="h-[230px] relative">
                  <Radar 
                    data={{
                      labels: crit.map(c => c.label.split(' ').slice(0,2).join(' ')),
                      datasets: [
                        { label:'Líder', data:liderVals, borderColor:'#C0392B', backgroundColor:'rgba(192,57,43,.1)', pointBackgroundColor:'#C0392B', borderWidth:2 },
                        { label:'Pares', data:paresVals, borderColor:'var(--color-brand-blue)', backgroundColor:'rgba(26,82,118,.08)', pointBackgroundColor:'var(--color-brand-blue)', borderWidth:2 },
                        { label:'Auto', data:autoVals, borderColor:'var(--color-brand-green)', backgroundColor:'rgba(30,132,73,.06)', pointBackgroundColor:'var(--color-brand-green)', borderWidth:2 },
                      ]
                    }}
                    options={{ maintainAspectRatio: false, scales: { r: { min: 0, max: 5, ticks:{stepSize:1,font:{size:10}},pointLabels:{font:{size:10}} } }, plugins:{legend:{display:false}} }}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="card lg:col-span-2 !bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-900/20 !border-none shadow-sm">
                <div className="text-[15px] font-black mb-3 text-[var(--theme-txt)] tracking-tight">Desglose por criterio</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead className="bg-[var(--theme-bg)]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Criterio</th>
                        <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Líder</th>
                        <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Pares</th>
                        <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Auto</th>
                        <th className="py-2.5 px-3 font-semibold text-muted border-b border-[var(--theme-bdr)]">Promedio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--theme-bdr)]">
                      {crit.map(c => {
                        const l = m.qual.lider[c.id] || 0;
                        const p = m.qual.pares[c.id] || 0;
                        const a = m.qual.auto[c.id] || 0;
                        const avg = (l+p+a)/3;
                        return (
                          <tr key={c.id}>
                            <td className="py-2.5 px-3">{c.label}</td>
                            <td className="py-2.5 px-3 font-mono">{l}</td>
                            <td className="py-2.5 px-3 font-mono">{p}</td>
                            <td className="py-2.5 px-3 font-mono">{a}</td>
                            <td className="py-2.5 px-3">
                              <span className="font-mono font-semibold" style={{ color: scoreColor(avg) }}>{avg.toFixed(1)}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card !bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-green-900/20 !border-none shadow-sm">
                <div className="text-[15px] font-black mb-3 text-[var(--theme-txt)] tracking-tight">Fortalezas identificadas</div>
                {m.fortalezas?.length ? m.fortalezas.map((f, i) => (
                  <div key={i} className="flex items-start gap-2 text-[13px] mb-2">
                    <span className="text-[var(--color-brand-green)] font-bold">✓</span> {f}
                  </div>
                )) : <div className="text-[13px] text-muted">Sin fortalezas registradas</div>}
                <div className="mt-4 pt-4 border-t border-[var(--theme-bdr)]">
                  <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Plan de Mejora Continua</div>
                  <div className="text-[13px] leading-relaxed">{m.plan || 'Sin plan definido aún.'}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
