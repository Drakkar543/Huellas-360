import { useState, useMemo, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PageHeader } from '../components/PageHeader';
import { ClipboardList } from 'lucide-react';
import { calcFinal, calcQuant, calcQual, scoreColor, scoreLabel, getCriteria } from '../utils/scoring';
import { Radar } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);
import toast from 'react-hot-toast';

export function EvaluacionView() {
  const members = useAppStore((state) => state.members);
  const updateMember = useAppStore((state) => state.updateMember);

  const [selectedId, setSelectedId] = useState('');
  
  // Form State
  const [asist, setAsist] = useState<number | ''>('');
  const [entr, setEntr] = useState<number | ''>('');
  const [aportes, setAportes] = useState<number | ''>('');
  const [periodo, setPeriodo] = useState('');
  const [fortalezas, setFortalezas] = useState('');
  const [plan, setPlan] = useState('');
  
  // qual[group][crit_id] = number (1-5)
  const [qual, setQual] = useState<import('../types').QualScore>({ lider: {}, pares: {}, auto: {} });

  const selectedMember = useMemo(() => members.find(m => m.id === selectedId), [members, selectedId]);
  const crit = useMemo(() => selectedMember ? getCriteria(selectedMember.role) : [], [selectedMember]);

  useEffect(() => {
    if (selectedMember) {
      if (selectedMember.evaluado) {
        setAsist(selectedMember.asist);
        setEntr(selectedMember.entr);
        setAportes(selectedMember.aportes);
        setPeriodo(selectedMember.periodo || '');
        setFortalezas(selectedMember.fortalezas?.join(', ') || '');
        setPlan(selectedMember.plan || '');
        setQual(selectedMember.qual || { lider: {}, pares: {}, auto: {} });
      } else {
        setAsist(''); setEntr(''); setAportes(''); setPeriodo(''); setFortalezas(''); setPlan('');
        const blankQual = { lider: {}, pares: {}, auto: {} } as import('../types').QualScore;
        crit.forEach(c => { blankQual.lider[c.id]=3; blankQual.pares[c.id]=3; blankQual.auto[c.id]=3; });
        setQual(blankQual);
      }
    }
  }, [selectedMember, crit]);

  const handleQualChange = (group: keyof import('../types').QualScore, id: string, val: number) => {
    setQual(prev => ({ ...prev, [group]: { ...prev[group], [id]: val }}));
  };

  const handleSave = () => {
    if (!selectedMember) return;
    const a = Number(asist);
    const e = Number(entr);
    const ap = Number(aportes);
    
    if (asist === '' || isNaN(a) || a < 0 || a > 100) { toast.error('% Asistencia debe ser 0–100'); return; }
    if (entr === '' || isNaN(e) || e < 0 || e > 100) { toast.error('% Tareas debe ser 0–100'); return; }

    const fList = fortalezas.trim() ? fortalezas.split(',').map(f => f.trim()).filter(Boolean) : [];
    
    updateMember(selectedId, {
      asist: a, entr: e, aportes: isNaN(ap) ? 0 : ap,
      qual,
      fortalezas: fList,
      plan: plan.trim(),
      periodo: periodo.trim(),
      evaluado: true
    });

    toast.success(`Evaluación guardada para ${selectedMember.name}. Dashboard actualizado.`);
    setSelectedId('');
  };

  // Preview Calculations
  const previewScore = useMemo(() => {
    if (!selectedMember) return null;
    const tmp = {
      ...selectedMember,
      evaluado: true,
      asist: Number(asist) || 0,
      entr: Number(entr) || 0,
      aportes: Number(aportes) || 0,
      qual
    };
    return {
      quant: calcQuant(tmp),
      qualScore: calcQual(tmp),
      final: calcFinal(tmp)
    };
  }, [selectedMember, asist, entr, aportes, qual]);

  return (
    <div className="animate-fade-in pb-10">
      <PageHeader 
        title="Captura de Evaluaciones" 
        subtitle="Ingresa los datos del periodo para cualquier miembro. Al guardar, el Dashboard se actualiza automáticamente." 
        color="brand-blue"
        icon={<ClipboardList size={32} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="card mb-5 !bg-gradient-to-br from-blue-50 to-sky-50 dark:from-blue-950/20 dark:to-sky-900/20 !border-none shadow-sm">
            <div className="text-[15px] font-black mb-3 text-[var(--theme-txt)] tracking-tight">Selección de Miembro y Periodo</div>
            <div className="space-y-3">
              <div>
                <label className="form-label">Miembro a Evaluar *</label>
                <select className="w-full p-2.5 border rounded-lg text-sm outline-none" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                  <option value="">— Seleccionar —</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name} · {m.area} · {m.role}</option>)}
                </select>
              </div>
              <div className="pb-2">
                <label className="form-label">Periodo (Mes/Año)</label>
                <input type="text" className="w-full p-2.5 border rounded-lg text-sm outline-none" placeholder="Ej: Septiembre 2026" value={periodo} onChange={e => setPeriodo(e.target.value)} disabled={!selectedMember} />
              </div>
            </div>
          </div>

          {selectedMember && (
            <div className="card animate-fade-in !bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-900/20 !border-none shadow-sm">
              <div className="text-[15px] font-black mb-1 text-[var(--theme-txt)] tracking-tight">Datos Cuantitativos</div>
              <div className="text-xs text-[var(--theme-muted)] mb-4 font-medium">Métricas objetivas del periodo evaluado</div>
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div>
                  <label className="form-label">% Asistencia</label>
                  <input type="number" min="0" max="100" className="w-full p-2 border rounded-lg text-sm" placeholder="0–100" value={asist} onChange={e => setAsist(e.target.value === '' ? '' : Number(e.target.value))} />
                </div>
                <div>
                  <label className="form-label">% Tareas</label>
                  <input type="number" min="0" max="100" className="w-full p-2 border rounded-lg text-sm" placeholder="0–100" value={entr} onChange={e => setEntr(e.target.value === '' ? '' : Number(e.target.value))} />
                </div>
                <div>
                  <label className="form-label">Aportes</label>
                  <input type="number" min="0" max="99" className="w-full p-2 border rounded-lg text-sm" placeholder="0–20" value={aportes} onChange={e => setAportes(e.target.value === '' ? '' : Number(e.target.value))} />
                </div>
              </div>

              <div className="border-t border-[var(--theme-bdr)] pt-5 mb-5">
                <div className="text-sm font-semibold mb-1">Datos Cualitativos — Escala 1 a 5</div>
                <div className="text-xs text-muted mb-4">Ingresa las calificaciones para cada bloque de evaluación</div>
                
                {[
                  { key: 'auto', label: 'Autoevaluación (el propio miembro)', color: 'var(--color-brand-green)', emoji: '✨' },
                  { key: 'pares', label: 'Evaluación Promedio de Pares', color: 'var(--color-brand-blue)', emoji: '❄️' },
                  { key: 'lider', label: selectedMember.role === 'Miembro' ? 'Evaluación del Coordinador de Área' : 'Evaluación de la Directora / Superior', color: 'var(--color-brand-red)', emoji: '🔥' },
                ].map(block => (
                  <div key={block.key} className="bg-[var(--theme-bg)] border border-[var(--theme-bdr)] rounded-[20px] p-5 mb-3 shadow-sm hover:border-[var(--color-brand-blue)] transition-colors">
                    <div className="text-[13px] font-black uppercase tracking-[0.1em] text-[var(--theme-muted)] mb-4 flex items-center gap-2">
                       <span style={{color: block.color, fontSize: '18px'}}>{block.emoji}</span> {block.label}
                    </div>
                    {crit.map(c => (
                      <div key={`${block.key}-${c.id}`} className="flex items-center gap-3 mb-3 last:mb-0">
                        <label className="text-[14px] font-semibold text-[var(--theme-txt)] flex-1 truncate pr-2">{c.label}</label>
                        <input type="range" min="1" max="5" step="1" className="w-24 shrink-0 accent-[#C0392B]" 
                          value={qual[block.key as keyof import('../types').QualScore]?.[c.id] || 3} 
                          onChange={e => handleQualChange(block.key as keyof import('../types').QualScore, c.id, Number(e.target.value))} 
                        />
                        <span className="font-mono text-[16px] font-black w-6 text-center shrink-0 drop-shadow-sm" style={{ color: block.color }}>
                          {qual[block.key as keyof import('../types').QualScore]?.[c.id] || 3}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="mb-4">
                <label className="form-label">Fortalezas identificadas (separadas por coma)</label>
                <input type="text" className="w-full p-2.5 border rounded-lg text-sm" placeholder="Ej: Liderazgo, Puntualidad" value={fortalezas} onChange={e => setFortalezas(e.target.value)} />
              </div>
              <div className="mb-6">
                <label className="form-label">Plan de Mejora Continua</label>
                <textarea rows={3} className="w-full p-2.5 border rounded-lg text-sm resize-y" placeholder="Describe el plan de mejora..." value={plan} onChange={e => setPlan(e.target.value)}></textarea>
              </div>

              <div className="flex gap-3">
                <button className="btn-success flex-1 justify-center" onClick={handleSave}>💾 Guardar Evaluación</button>
                <button className="btn-outline shrink-0" onClick={() => setSelectedId('')}>✕ Limpiar</button>
              </div>
            </div>
          )}
        </div>

        <div>
           {selectedMember && previewScore ? (
             <div className="card sticky top-6">
               <div className="text-sm font-semibold mb-4">Vista previa en tiempo real</div>
               <div className="text-center py-5 border-b border-[var(--theme-bdr)] mb-5">
                 <div className="text-[11px] font-semibold uppercase tracking-wider text-muted mb-2">Nota Final Proyectada</div>
                 <div className="font-mono text-6xl font-semibold leading-none mb-2 transition-colors" style={{ color: scoreColor(previewScore.final) }}>
                   {previewScore.final.toFixed(2)}
                 </div>
                 <div className="text-[13px] text-muted">{scoreLabel(previewScore.final).label}</div>
                 <div className="flex gap-2 justify-center mt-4">
                   <div className="bg-[#f5f5f3] rounded-lg p-2.5 px-4 min-w-[90px]">
                     <div className="font-mono text-lg font-semibold">{previewScore.quant.toFixed(2)}</div>
                     <div className="text-[11px] text-muted">Cuantitativo</div>
                   </div>
                   <div className="bg-[#f5f5f3] rounded-lg p-2.5 px-4 min-w-[90px]">
                     <div className="font-mono text-lg font-semibold">{previewScore.qualScore.toFixed(2)}</div>
                     <div className="text-[11px] text-muted">Cualitativo</div>
                   </div>
                 </div>
               </div>
               
               <div className="h-[270px] relative">
                  <Radar 
                    data={{
                      labels: crit.map(c => c.label.split(' ').slice(0,2).join(' ')),
                      datasets: [
                        { label:'Líder', data:crit.map(c => qual.lider?.[c.id] || 1), borderColor:'#C0392B', backgroundColor:'rgba(192,57,43,.1)', pointBackgroundColor:'#C0392B', borderWidth:2 },
                        { label:'Pares', data:crit.map(c => qual.pares?.[c.id] || 1), borderColor:'var(--color-brand-blue)', backgroundColor:'rgba(26,82,118,.08)', pointBackgroundColor:'var(--color-brand-blue)', borderWidth:2 },
                        { label:'Auto', data:crit.map(c => qual.auto?.[c.id] || 1), borderColor:'var(--color-brand-green)', backgroundColor:'rgba(30,132,73,.06)', pointBackgroundColor:'var(--color-brand-green)', borderWidth:2 },
                      ]
                    }}
                    options={{ maintainAspectRatio: false, scales: { r: { min: 0, max: 5, ticks:{stepSize:1,font:{size:10}},pointLabels:{font:{size:10}} } }, plugins:{legend:{labels:{font:{size:11},boxWidth:10}}} }}
                  />
               </div>
               
               <div className="mt-4 pt-4 border-t border-[var(--theme-bdr)] text-[13px] text-muted text-center">
                 <strong>{selectedMember.name}</strong> · {selectedMember.area} · {selectedMember.role}
                 {selectedMember.evaluado ? <span className="text-[var(--color-brand-green)] ml-2">Ya tiene evaluación (Editando)</span> : <span className="text-brand-yellow ml-2">Sin evaluación</span>}
               </div>
             </div>
           ) : (
             <div className="card text-center p-14 lg:p-20 text-[var(--theme-muted)] col-span-1 sticky top-6 flex flex-col items-center bg-gradient-to-br from-indigo-50/50 to-transparent dark:from-indigo-950/20 border-dashed">
                <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-950/80 rounded-[32px] flex items-center justify-center text-indigo-500 mb-6 animate-pulse-soft shadow-lg"><ClipboardList size={48} className="drop-shadow-sm"/></div>
                <div className="text-lg font-black mb-2 text-[var(--theme-txt)]">Calculadora en tiempo real</div>
                <div className="text-[13px] font-medium max-w-[200px] mx-auto opacity-80">Selecciona un miembro e ingresa los datos en el formulario para proyectar su puntaje.</div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
