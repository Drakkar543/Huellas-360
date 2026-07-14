import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PageHeader } from '../components/PageHeader';
import { Network } from 'lucide-react';
import { calcFinal, calcQuant, calcQual, scoreColor, scoreLabel, roleBadgeClass } from '../utils/scoring';

export function AreasView() {
  const members = useAppStore((state) => state.members);
  const areas = [...new Set(members.map(m => m.area))].filter(Boolean);
  const [activeArea, setActiveArea] = useState(areas[0] || '');

  if (!areas.length) {
    return (
      <div className="animate-fade-in pb-10">
        <PageHeader 
          title="Vista por Área" 
          subtitle="Selecciona un área para ver el detalle de sus miembros"
          color="brand-green"
          icon={<Network size={32} />} 
        />
        <div className="card text-center p-14 lg:p-24 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-none shadow-inner">
          <div className="w-28 h-28 bg-green-100 dark:bg-green-900/30 rounded-[40px] mx-auto flex items-center justify-center text-green-600 mb-6 animate-pulse-soft shadow-[0_10px_30px_rgba(34,197,94,0.3)]"><Network size={54} className="drop-shadow-md"/></div>
          <div className="text-2xl font-black mb-2 text-[var(--theme-txt)]">Sin áreas o personal registrado</div>
          <div className="text-[14px] font-semibold text-[var(--theme-muted)] max-w-sm mx-auto">Crea áreas y agrega miembros desde el Panel de Administración para comenzar a medir.</div>
        </div>
      </div>
    );
  }

  const areaMembers = members.filter(m => m.area === activeArea).map(m => ({
    ...m, final: calcFinal(m), quant: calcQuant(m), qualScore: calcQual(m)
  }));
  const alerts = areaMembers.filter(m => m.evaluado && (m.asist < 75 || m.entr < 70));

  return (
    <div className="animate-fade-in pb-10">
      <PageHeader 
        title="Vista por Área" 
        subtitle="Selecciona un área para ver el detalle de sus miembros" 
        color="brand-green"
        icon={<Network size={32} />}
      />
      
      <div className="flex flex-wrap gap-2 mb-6">
        {areas.map(a => (
          <button
            key={a}
            onClick={() => setActiveArea(a)}
            className={`py-1.5 px-4 rounded-md text-[13px] font-medium transition-all ${
              activeArea === a ? 'bg-[var(--theme-txt)] text-[var(--color-bg)] drop-shadow-md' : 'bg-transparent text-[var(--theme-muted)] hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            {a}
          </button>
        ))}
      </div>

      {alerts.length > 0 && (
        <div className="mb-4 space-y-2">
          {alerts.map(m => (
            <div key={m.id} className={`flex items-center gap-3 px-5 py-3 rounded-[16px] text-[13px] font-bold shadow-sm ${m.asist < 60 ? 'bg-[#ffebee] dark:bg-[#3a1c1c] border border-[#f5c6cb] dark:border-[#5c2a2a] text-[#c0392b] dark:text-[#ff8a80]' : 'bg-[#fff9e6] dark:bg-[#332a11] border border-[#ffe082] dark:border-[#55461c] text-[#b7950b] dark:text-[#ffd54f]'}`}>
              <span className="text-lg">⚠️</span> 
              <span><strong>{m.name}</strong>: 
              {m.asist < 75 && ` Asistencia baja (${m.asist}%) `}
              {m.asist < 75 && m.entr < 70 && ` · `}
              {m.entr < 70 && ` Entregas incompletas (${m.entr}%)`}
              </span>
            </div>
          ))}
        </div>
      )}

      {!areaMembers.length ? (
        <div className="card text-center p-14 lg:p-20 text-[13px] text-[var(--theme-muted)] bg-gradient-to-br from-green-50/50 to-transparent dark:from-green-950/20 border-dashed">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-[28px] mx-auto flex items-center justify-center text-green-600 mb-5 animate-float shadow-md"><Network size={36} /></div>
          <div className="font-black text-xl text-[var(--theme-txt)] mb-1">Área vacía</div>
          <div className="font-semibold text-[14px]">No hay miembros asignados a esta área aún.</div>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead className="bg-[var(--theme-bg)]">
              <tr>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Nombre</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Rol</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Asistencia</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Entregas</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Aportes</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Cuanti.</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Cuali.</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Final</th>
                <th className="py-3 px-4 text-[11px] font-semibold text-[var(--theme-muted)] uppercase tracking-wider border-b border-[var(--theme-bdr)]">Estado</th>
              </tr>
            </thead>
            <tbody>
              {areaMembers.sort((a, b) => b.final - a.final).map(m => {
                const sl = scoreLabel(m.final);
                return (
                  <tr key={m.id} className="hover:bg-[var(--theme-bg)] border-b border-[var(--theme-bdr)] last:border-0 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[var(--theme-txt)]">{m.name}</div>
                      <div className="text-[11px] text-[var(--theme-muted)] mt-0.5">{m.email || '—'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide ${roleBadgeClass(m.role)}`}>{m.role}</span>
                    </td>
                    <td className="py-3 px-4">
                      {m.evaluado ? (
                        <div className="flex items-center gap-2">
                          <div className="w-14 h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${m.asist}%`, backgroundColor: m.asist >= 80 ? 'var(--color-brand-green)' : m.asist >= 65 ? 'var(--color-brand-yellow)' : '#C0392B' }} />
                          </div>
                          <span className="font-mono text-xs">{m.asist}%</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      {m.evaluado ? (
                        <div className="flex items-center gap-2">
                          <div className="w-14 h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${m.entr}%`, backgroundColor: m.entr >= 80 ? 'var(--color-brand-green)' : m.entr >= 65 ? 'var(--color-brand-yellow)' : '#C0392B' }} />
                          </div>
                          <span className="font-mono text-xs">{m.entr}%</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{m.evaluado ? m.aportes : '—'}</td>
                    <td className="py-3 px-4 font-mono text-sm text-[var(--color-brand-blue)]">{m.evaluado ? m.quant.toFixed(2) : '—'}</td>
                    <td className="py-3 px-4 font-mono text-sm text-[var(--color-brand-red)]">{m.evaluado ? m.qualScore.toFixed(2) : '—'}</td>
                    <td className="py-3 px-4 font-mono text-base font-semibold" style={{ color: scoreColor(m.final) }}>{m.evaluado ? m.final.toFixed(2) : '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide ${sl.cls}`}>{sl.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
