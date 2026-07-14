import type { Member, Criteria } from '../types';

export const CRITERIA_COORD: Criteria[] = [
  { id: 'c1', label: 'Liderazgo y gestión' },
  { id: 'c2', label: 'Planificación y organización' },
  { id: 'c3', label: 'Comunicación' },
  { id: 'c4', label: 'Desempeño personal' },
  { id: 'c5', label: 'Desarrollo del área' },
];

export const CRITERIA_MIEMBRO: Criteria[] = [
  { id: 'c1', label: 'Compromiso y asistencia' },
  { id: 'c2', label: 'Desempeño y productividad' },
  { id: 'c3', label: 'Colaboración y trabajo en equipo' },
  { id: 'c4', label: 'Desarrollo personal y aprendizaje' },
  { id: 'c5', label: 'Valores y cultura del semillero' },
];

export function getCriteria(role: string): Criteria[] {
  return (role === 'Coordinador de Área' || role === 'Coordinador General' || role === 'Directora')
    ? CRITERIA_COORD
    : CRITERIA_MIEMBRO;
}

export function calcQuant(m: Member): number {
  if (!m.evaluado) return 0;
  const aS = (m.asist / 100) * 5;
  const eS = (m.entr / 100) * 5;
  const aportS = Math.min((m.aportes || 0) / 20, 1) * 5;
  return (aS + eS + aportS) / 3;
}

function avgCriteria(obj: Record<string, number>): number {
  if (!obj) return 1;
  const vals = Object.values(obj);
  if (!vals.length) return 1;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function calcQual(m: Pick<Member, "qual" | "evaluado">): number {
  if (!m.evaluado || !m.qual || !m.qual.lider) return 1;
  const lS = avgCriteria(m.qual.lider);
  const pS = avgCriteria(m.qual.pares);
  const aS = avgCriteria(m.qual.auto);
  return (lS * 0.375) + (pS * 0.375) + (aS * 0.25);
}

export function calcFinal(m: Member): number {
  if (!m.evaluado) return 0;
  return calcQuant(m) * 0.6 + calcQual(m) * 0.4;
}

export function scoreLabel(s: number): { label: string; cls: string } {
  if (s >= 4.5) return { label: 'Excelente', cls: 'badge-green' };
  if (s >= 3.5) return { label: 'Bueno', cls: 'badge-blue' };
  if (s >= 2.5) return { label: 'Aceptable', cls: 'badge-yellow' };
  if (s >= 1.5) return { label: 'Deficiente', cls: 'badge-red' };
  if (s > 0) return { label: 'Muy deficiente', cls: 'badge-red' };
  return { label: 'Sin evaluar', cls: 'badge-gray' };
}

export function scoreColor(s: number): string {
  if (s <= 0) return '#aaa';
  if (s >= 4) return '#1E8449';
  if (s >= 3) return '#1A5276';
  if (s >= 2) return '#D4AC0D';
  return '#C0392B';
}

export function roleBadgeClass(r: string): string {
  if (r === 'Directora') return 'text-brand-red bg-brand-red/15';
  if (r === 'Coordinador General') return 'text-[#9A7D0A] bg-brand-yellow/25';
  if (r === 'Coordinador de Área') return 'text-brand-blue bg-brand-blue/15';
  return 'text-brand-green bg-brand-green/15';
}

export function stars(s: number): string {
  const full = Math.round(s);
  return '★'.repeat(Math.max(0, full)) + '☆'.repeat(Math.max(0, 5 - full));
}