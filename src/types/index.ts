export interface QualScore {
  lider: Record<string, number>;
  pares: Record<string, number>;
  auto: Record<string, number>;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  area: string;
  role: 'Directora' | 'Coordinador General' | 'Coordinador de Área' | 'Miembro' | string;
  evaluado: boolean;
  asist: number;
  entr: number;
  aportes: number;
  qual: QualScore;
  fortalezas: string[];
  debilidades?: string[];
  plan: string;
  periodo?: string;
}

export interface Criteria {
  id: string;
  label: string;
}
