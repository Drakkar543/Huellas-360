-- huellas_schema.sql
-- Ejecuta este código en el "SQL Editor" de tu panel de Supabase.

-- 1. Crear tabla de miembros
CREATE TABLE public.members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT,
    area TEXT NOT NULL,
    role TEXT NOT NULL,
    asist INT NOT NULL DEFAULT 0,
    entr INT NOT NULL DEFAULT 0,
    aportes INT NOT NULL DEFAULT 0,
    evaluado BOOLEAN NOT NULL DEFAULT FALSE,
    fortalezas TEXT[] DEFAULT '{}',
    debilidades TEXT[] DEFAULT '{}',
    notasCriterios JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Habilitar Seguridad de Nivel de Fila (RLS)
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

-- 3. Crear Políticas de Seguridad
-- Permite que CUALQUIER usuario autenticado pueda registrar, ver, actualizar y eliminar miembros.
CREATE POLICY "Permitir todo a usuarios autenticados" 
ON public.members 
FOR ALL TO authenticated 
USING (true) WITH CHECK (true);
